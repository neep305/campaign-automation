"use client";

export const dynamic = "force-dynamic";

import { ChangeEvent, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Sparkles, Upload } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { formatNumber } from "@/lib/utils";
import type { WeeklyStatus, ContractBudget, WeeklyDetail } from "@/types";
import {
  getBiWeeklyReport,
  getWeeklyStatuses,
  getWeeklyDetails,
  upsertWeeklyStatus,
  upsertWeeklyDetail,
  updateBiWeeklyReport,
} from "@/lib/firestore/bi-weekly";
import {
  parseBiWeeklyDetailsCSV,
  parseBiWeeklyStatusCSV,
} from "@/lib/parsers/csv-parser";

// ---- Sample data matching the reference CSV structure ----
const sampleBudget: ContractBudget = {
  adobeOffshore: 1000,
  adobeOnshore: 400,
  cheilHQ: 715,
  japan: 300,
};

const sampleWeeks: WeeklyStatus[] = [
  {
    week: "W1-W2",
    start: "2025-12-29",
    end: "2026-01-09",
    adobe: { offshore: { used: 33, remaining: 1043.5 }, onshore: { used: 20, remaining: 405.75 } },
    cheilHQ: { used: 0, remaining: 715 },
    japan: { used: 0, remaining: 300 },
  },
  {
    week: "W3-W4",
    start: "2026-01-12",
    end: "2026-01-23",
    adobe: { offshore: { used: 67, remaining: 976.5 }, onshore: { used: 19, remaining: 386.75 } },
    cheilHQ: { used: 0, remaining: 715 },
    japan: { used: 0, remaining: 300 },
  },
  {
    week: "W5-W6",
    start: "2026-01-26",
    end: "2026-02-06",
    adobe: { offshore: { used: 77, remaining: 899.5 }, onshore: { used: 33, remaining: 353.75 } },
    cheilHQ: { used: 0, remaining: 715 },
    japan: { used: 0, remaining: 300 },
  },
  {
    week: "W7-W8",
    start: "2026-02-09",
    end: "2026-02-20",
    adobe: { offshore: { used: 83, remaining: 816.5 }, onshore: { used: 37.5, remaining: 316.25 } },
    cheilHQ: { used: 0, remaining: 715 },
    japan: { used: 0, remaining: 300 },
  },
  {
    week: "W9-W10",
    start: "2026-02-23",
    end: "2026-03-06",
    adobe: { offshore: { used: 63, remaining: 753.5 }, onshore: { used: 18, remaining: 298.25 } },
    cheilHQ: { used: 0, remaining: 715 },
    japan: { used: 0, remaining: 300 },
  },
  {
    week: "W11-W12",
    start: "2026-03-09",
    end: "2026-03-20",
    adobe: { offshore: { used: 0, remaining: 753.5 }, onshore: { used: 0, remaining: 298.25 } },
    cheilHQ: { used: 0, remaining: 715 },
    japan: { used: 0, remaining: 300 },
  },
];

interface TeamSummaryProps {
  label: string;
  budget: number;
  remaining: number;
  color: string;
}

function TeamSummaryCard({ label, budget, remaining, color }: TeamSummaryProps) {
  const used = budget - remaining;
  const pct = budget > 0 ? Math.round((used / budget) * 100) : 0;
  return (
    <Card>
      <CardContent className="pt-4">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-medium">{label}</span>
          <span className="text-muted-foreground">
            {formatNumber(used)}h / {formatNumber(budget)}h used
          </span>
        </div>
        <Progress value={pct} className={`h-2 ${color}`} />
        <p className="mt-1 text-right text-xs text-muted-foreground">
          {formatNumber(remaining)}h remaining
        </p>
      </CardContent>
    </Card>
  );
}

export default function ResourceManagementDetailPage() {
  const params = useParams();
  const reportId = params.id as string;
  const [weeks, setWeeks] = useState<WeeklyStatus[]>(sampleWeeks);
  const [details, setDetails] = useState<WeeklyDetail[]>([]);
  const [budget, setBudget] = useState<ContractBudget>(sampleBudget);
  const [metaInput, setMetaInput] = useState("");
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const csvInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function load() {
      try {
        const [report, statusRows, detailRows] = await Promise.all([
          getBiWeeklyReport(reportId),
          getWeeklyStatuses(reportId),
          getWeeklyDetails(reportId),
        ]);
        if (report?.contractBudget) {
          setBudget(report.contractBudget);
        }
        if (statusRows.length > 0) {
          setWeeks(statusRows);
        }
        if (detailRows.length > 0) {
          setDetails(detailRows);
        } else {
          setDetails(
            (statusRows.length > 0 ? statusRows : sampleWeeks).map((w) => ({
              week: w.week,
              start: w.start,
              end: w.end,
              adobeOffshore: "",
              adobeOnshore: "",
              additionalProject: "",
              cheilHQ: "",
              japan: "",
            }))
          );
        }
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [reportId]);

  // Find latest remaining for summary cards
  const latest = weeks[weeks.length - 1] || sampleWeeks[sampleWeeks.length - 1];

  async function handleGenerate() {
    if (!metaInput.trim()) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "bi-weekly", metadata: metaInput }),
      });
      const json = await res.json();
      if (json.success && json.data?.weeks) {
        setWeeks(json.data.weeks);
      }
    } finally {
      setGenerating(false);
    }
  }

  function updateCell(
    weekIdx: number,
    team: "adobe.offshore" | "adobe.onshore" | "cheilHQ" | "japan",
    field: "used" | "remaining",
    value: number
  ) {
    setWeeks((prev) =>
      prev.map((w, i) => {
        if (i !== weekIdx) return w;
        const updated = { ...w };
        if (team === "adobe.offshore") {
          updated.adobe = {
            ...updated.adobe,
            offshore: { ...updated.adobe.offshore, [field]: value },
          };
        } else if (team === "adobe.onshore") {
          updated.adobe = {
            ...updated.adobe,
            onshore: { ...updated.adobe.onshore, [field]: value },
          };
        } else if (team === "cheilHQ") {
          updated.cheilHQ = { ...updated.cheilHQ, [field]: value };
        } else {
          updated.japan = { ...updated.japan, [field]: value };
        }
        return updated;
      })
    );
  }

  function updateDetailCell(
    week: string,
    field: keyof Pick<WeeklyDetail, "adobeOffshore" | "adobeOnshore" | "additionalProject" | "cheilHQ" | "japan">,
    value: string
  ) {
    setDetails((prev) => {
      const idx = prev.findIndex((d) => d.week === week);
      if (idx < 0) {
        return [
          ...prev,
          {
            week,
            start: "",
            end: "",
            adobeOffshore: "",
            adobeOnshore: "",
            additionalProject: "",
            cheilHQ: "",
            japan: "",
            [field]: value,
          },
        ];
      }
      return prev.map((d, i) => (i === idx ? { ...d, [field]: value } : d));
    });
  }

  function getDetailByWeek(week: string): WeeklyDetail {
    return (
      details.find((d) => d.week === week) || {
        week,
        start: "",
        end: "",
        adobeOffshore: "",
        adobeOnshore: "",
        additionalProject: "",
        cheilHQ: "",
        japan: "",
      }
    );
  }

  async function handleSave() {
    setSaving(true);
    try {
      await updateBiWeeklyReport(reportId, {
        contractBudget: budget,
        updatedAt: new Date().toISOString(),
      });

      await Promise.all(
        weeks.map((w) => upsertWeeklyStatus(reportId, w.week, w))
      );
      await Promise.all(
        details.map((d) => upsertWeeklyDetail(reportId, d.week, d))
      );

      toast.success("Resource management report saved");
    } catch {
      toast.error("Failed to save report");
    } finally {
      setSaving(false);
    }
  }

  async function handleCSVUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const lower = text.toLowerCase();

      if (lower.includes("operations detailed work") || lower.includes("off-shore,on-shore")) {
        const parsedDetails = parseBiWeeklyDetailsCSV(text);
        if (parsedDetails.length > 0) {
          setDetails(parsedDetails);
          toast.success(`Loaded ${parsedDetails.length} detail rows from CSV`);
        } else {
          toast.error("No detail rows found in CSV");
        }
      } else {
        const parsedStatus = parseBiWeeklyStatusCSV(text);
        if (parsedStatus.length > 0) {
          setWeeks(parsedStatus);
          toast.success(`Loaded ${parsedStatus.length} status rows from CSV`);
        } else {
          toast.error("No status rows found in CSV");
        }
      }
    } catch {
      toast.error("Failed to parse CSV file");
    } finally {
      e.target.value = "";
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          Loading resource report...
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">
            SEJ CRM Operations — {reportId}
          </h2>
          <p className="text-sm text-muted-foreground">
            Bi-Weekly Man-Hour Status
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={handleSave} disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </Button>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TeamSummaryCard
          label="Adobe Off-shore"
          budget={budget.adobeOffshore}
          remaining={latest.adobe.offshore.remaining}
          color="[&>div]:bg-blue-500"
        />
        <TeamSummaryCard
          label="Adobe On-shore"
          budget={budget.adobeOnshore}
          remaining={latest.adobe.onshore.remaining}
          color="[&>div]:bg-indigo-500"
        />
        <TeamSummaryCard
          label="Cheil HQ"
          budget={budget.cheilHQ}
          remaining={latest.cheilHQ.remaining}
          color="[&>div]:bg-violet-500"
        />
        <TeamSummaryCard
          label="Japan"
          budget={budget.japan}
          remaining={latest.japan.remaining}
          color="[&>div]:bg-purple-500"
        />
      </div>

      <Tabs defaultValue="status">
        <TabsList>
          <TabsTrigger value="status">Man-Hour Status</TabsTrigger>
          <TabsTrigger value="details">Work Details</TabsTrigger>
          <TabsTrigger value="ai">AI Generate</TabsTrigger>
        </TabsList>

        {/* ---- STATUS TAB ---- */}
        <TabsContent value="status" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                Bi-Weekly Hour Tracking
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="h-9 px-3 py-2">Period</TableHead>
                    <TableHead className="h-9 px-3 py-2 text-center" colSpan={2}>Adobe Off-shore</TableHead>
                    <TableHead className="h-9 px-3 py-2 text-center" colSpan={2}>Adobe On-shore</TableHead>
                    <TableHead className="h-9 px-3 py-2 text-center" colSpan={2}>Cheil HQ</TableHead>
                    <TableHead className="h-9 px-3 py-2 text-center" colSpan={2}>Japan</TableHead>
                  </TableRow>
                  <TableRow>
                    <TableHead className="h-8 px-3 py-1 text-xs" />
                    <TableHead className="h-8 px-3 py-1 text-center text-xs">Used</TableHead>
                    <TableHead className="h-8 px-3 py-1 text-center text-xs">Remaining</TableHead>
                    <TableHead className="h-8 px-3 py-1 text-center text-xs">Used</TableHead>
                    <TableHead className="h-8 px-3 py-1 text-center text-xs">Remaining</TableHead>
                    <TableHead className="h-8 px-3 py-1 text-center text-xs">Used</TableHead>
                    <TableHead className="h-8 px-3 py-1 text-center text-xs">Remaining</TableHead>
                    <TableHead className="h-8 px-3 py-1 text-center text-xs">Used</TableHead>
                    <TableHead className="h-8 px-3 py-1 text-center text-xs">Remaining</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {weeks.map((w, idx) => (
                    <TableRow key={w.week}>
                      <TableCell className="px-3 py-2 font-medium">
                        <div>{w.week}</div>
                        <div className="text-xs text-muted-foreground">{w.start} ~ {w.end}</div>
                      </TableCell>
                      <TableCell className="px-3 py-2 text-center">
                        <Input
                          type="number"
                          className="h-7 w-20 text-center text-xs"
                          value={w.adobe.offshore.used}
                          onChange={(e) =>
                            updateCell(idx, "adobe.offshore", "used", Number(e.target.value))
                          }
                        />
                      </TableCell>
                      <TableCell className="px-3 py-2 text-center text-muted-foreground">{w.adobe.offshore.remaining}</TableCell>
                      <TableCell className="px-3 py-2 text-center">
                        <Input
                          type="number"
                          className="h-7 w-20 text-center text-xs"
                          value={w.adobe.onshore.used}
                          onChange={(e) =>
                            updateCell(idx, "adobe.onshore", "used", Number(e.target.value))
                          }
                        />
                      </TableCell>
                      <TableCell className="px-3 py-2 text-center text-muted-foreground">{w.adobe.onshore.remaining}</TableCell>
                      <TableCell className="px-3 py-2 text-center">
                        <Input
                          type="number"
                          className="h-7 w-20 text-center text-xs"
                          value={w.cheilHQ.used}
                          onChange={(e) =>
                            updateCell(idx, "cheilHQ", "used", Number(e.target.value))
                          }
                        />
                      </TableCell>
                      <TableCell className="px-3 py-2 text-center text-muted-foreground">{w.cheilHQ.remaining}</TableCell>
                      <TableCell className="px-3 py-2 text-center">
                        <Input
                          type="number"
                          className="h-7 w-20 text-center text-xs"
                          value={w.japan.used}
                          onChange={(e) =>
                            updateCell(idx, "japan", "used", Number(e.target.value))
                          }
                        />
                      </TableCell>
                      <TableCell className="px-3 py-2 text-center text-muted-foreground">{w.japan.remaining}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---- DETAILS TAB ---- */}
        <TabsContent value="details" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Work Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {weeks.map((w) => (
                (() => {
                  const d = getDetailByWeek(w.week);
                  return (
                <div key={w.week} className="rounded-lg border p-4">
                  <p className="mb-3 font-medium text-sm">
                    {w.week}: {w.start} ~ {w.end}
                  </p>
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">
                        Adobe Off-shore
                      </Label>
                      <Textarea
                        className="min-h-[100px] text-xs"
                        placeholder="1) Campaign Operation&#10;- ...&#10;&#10;2) Operation Support&#10;- ..."
                        value={d.adobeOffshore}
                        onChange={(e) =>
                          updateDetailCell(w.week, "adobeOffshore", e.target.value)
                        }
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">
                        Adobe On-shore
                      </Label>
                      <Textarea
                        className="min-h-[100px] text-xs"
                        placeholder="1) Campaign Operation&#10;- ...&#10;&#10;2) Operation Support&#10;- ..."
                        value={d.adobeOnshore}
                        onChange={(e) =>
                          updateDetailCell(w.week, "adobeOnshore", e.target.value)
                        }
                      />
                    </div>
                  </div>
                </div>
                  );
                })()
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---- AI GENERATE TAB ---- */}
        <TabsContent value="ai" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">AI Generate from Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Paste CSV / plain-text metadata from the bi-weekly report, or
                drag-and-drop a file. GPT-4o will parse and fill in all fields.
              </p>
              <div className="rounded-lg border-2 border-dashed p-6 text-center">
                <Upload className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  Drag & drop CSV / YAML file here
                </p>
                <p className="text-xs text-muted-foreground">or</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => csvInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4" />
                  Upload CSV
                </Button>
                <input
                  ref={csvInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  className="hidden"
                  onChange={handleCSVUpload}
                />
              </div>
              <Textarea
                className="min-h-[160px] font-mono text-xs"
                placeholder="Paste raw metadata here…"
                value={metaInput}
                onChange={(e) => setMetaInput(e.target.value)}
              />
              <Button
                onClick={handleGenerate}
                disabled={generating || !metaInput.trim()}
                className="w-full"
              >
                <Sparkles className="h-4 w-4" />
                {generating ? "Generating…" : "Generate with AI"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
