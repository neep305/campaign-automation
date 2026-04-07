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
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Sparkles, Upload, Download } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { formatPercent, formatNumber } from "@/lib/utils";
import type { OwnedCampaignRow } from "@/types";
import {
  getPerformanceReport,
  getOwnedCampaignRows,
  upsertOwnedCampaignRow,
  updatePerformanceReport,
} from "@/lib/firestore/performance-report";
import { parseOwnedCRMCSV } from "@/lib/parsers/csv-parser";

// Sample data from reference/performance-report/Owned_CRM_2026.csv
const sampleRows: OwnedCampaignRow[] = [
  {
    isSectionHeader: true,
    isTotal: false,
    isSubTotal: false,
    campaignName: "January Newsletter",
    creative: undefined,
    cid: undefined,
  },
  {
    isSectionHeader: false,
    isTotal: true,
    isSubTotal: false,
    campaignName: "January Newsletter",
    cid: "Total",
    campaignLaunched: "2026-01-05 11:00",
    asOf: "2026-01-21 11:00",
    target: 14359919,
    delivery: 13893296,
    open: 1951841,
    openRate: 0.1405,
    click: 123011,
    clickRate: 0.063,
    optOutClick: 3659,
    optOutUser: 3521,
  },
  {
    isSectionHeader: false,
    isTotal: false,
    isSubTotal: true,
    campaignName: "",
    creative: "Jan 2026 Newsletter Galaxy",
    cid: "Sub Total",
    campaignLaunched: "2026-01-05 11:00",
    asOf: "2026-01-21 11:00",
    target: 4002101,
    delivery: 3868690,
    open: 432604,
    openRate: 0.1118,
    click: 59608,
    clickRate: 0.1378,
    optOutClick: 855,
    optOutUser: 818,
  },
  {
    isSectionHeader: false,
    isTotal: false,
    isSubTotal: true,
    campaignName: "",
    creative: "Jan 2026 Newsletter Non-Galaxy",
    cid: "Sub Total",
    campaignLaunched: "2026-01-05 11:00",
    asOf: "2026-01-21 11:00",
    target: 2351310,
    delivery: 2284755,
    open: 348547,
    openRate: 0.1526,
    click: 4302,
    clickRate: 0.0123,
    optOutClick: 999,
    optOutUser: 968,
  },
];

const OWNED_COLUMNS = [
  { key: "campaignName", label: "Campaign Name", width: "w-40" },
  { key: "creative", label: "Creative", width: "w-36" },
  { key: "cid", label: "CID", width: "w-28" },
  { key: "campaignLaunched", label: "Campaign Launched", width: "w-36" },
  { key: "asOf", label: "As of", width: "w-36" },
  { key: "target", label: "Target", width: "w-24", numeric: true },
  { key: "delivery", label: "Delivery", width: "w-24", numeric: true },
  { key: "open", label: "Open", width: "w-24", numeric: true },
  { key: "openRate", label: "Open Rate", width: "w-20", rate: true },
  { key: "click", label: "Click", width: "w-20", numeric: true },
  { key: "clickRate", label: "CTR", width: "w-20", rate: true },
  { key: "optOutClick", label: "Opt-Out Click", width: "w-24", numeric: true },
  { key: "optOutUser", label: "Opt-Out User", width: "w-24", numeric: true },
];

type EditingCell = { rowIdx: number; key: string } | null;

export default function PerformanceReportDetailPage() {
  const params = useParams();
  const reportId = params.id as string;

  const [rows, setRows] = useState<OwnedCampaignRow[]>(sampleRows);
  const [editingCell, setEditingCell] = useState<EditingCell>(null);
  const [editValue, setEditValue] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function load() {
      try {
        const [report, ownedRows] = await Promise.all([
          getPerformanceReport(reportId),
          getOwnedCampaignRows(reportId),
        ]);
        if (report?.type === "paid") {
          // Keep current tab behavior; paid editing is still pending.
        }
        if (ownedRows.length > 0) {
          setRows(ownedRows);
        }
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [reportId]);

  function startEdit(rowIdx: number, key: string, currentValue: string) {
    setEditingCell({ rowIdx, key });
    setEditValue(currentValue);
  }

  function commitEdit() {
    if (!editingCell) return;
    const { rowIdx, key } = editingCell;
    setRows((prev) =>
      prev.map((row, i) => {
        if (i !== rowIdx) return row;
        const numericCols = ["target", "delivery", "open", "click", "optOutClick", "optOutUser"];
        const rateCols = ["openRate", "clickRate"];
        if (numericCols.includes(key)) {
          return { ...row, [key]: Number(editValue.replace(/,/g, "")) || 0 };
        }
        if (rateCols.includes(key)) {
          // Accept input as percentage (e.g. "14.05") and store as decimal
          const val = parseFloat(editValue);
          return { ...row, [key]: isNaN(val) ? 0 : val / 100 };
        }
        return { ...row, [key]: editValue };
      })
    );
    setEditingCell(null);
  }

  function getCellDisplay(
    row: OwnedCampaignRow,
    col: (typeof OWNED_COLUMNS)[number]
  ) {
    const val = row[col.key as keyof OwnedCampaignRow];
    if (val === undefined || val === null || val === "") return "—";
    if (col.rate) return formatPercent(val as number);
    if (col.numeric) return formatNumber(val as number);
    return String(val);
  }

  function getRowClass(row: OwnedCampaignRow) {
    if (row.isSectionHeader)
      return "bg-muted/60 font-semibold text-foreground";
    if (row.isTotal) return "bg-blue-50 font-semibold";
    if (row.isSubTotal) return "bg-slate-50 font-medium";
    return "hover:bg-muted/30";
  }

  async function handleAIGenerate() {
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "performance",
          metadata: rows.map((r) => JSON.stringify(r)).join("\n"),
          existingData: rows,
        }),
      });
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setRows(json.data);
        toast.success("AI generated report rows");
      } else {
        toast.error("AI generation failed");
      }
    } catch {
      toast.error("AI generation failed");
    } finally {
      setAiLoading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      await updatePerformanceReport(reportId, {
        updatedAt: new Date().toISOString(),
      });
      await Promise.all(
        rows.map((row, idx) =>
          upsertOwnedCampaignRow(reportId, row.id || `${idx + 1}`, {
            ...row,
            type: "owned",
            order: idx + 1,
          })
        )
      );
      toast.success("Performance report saved");
    } catch {
      toast.error("Failed to save report");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          Loading performance report...
        </CardContent>
      </Card>
    );
  }

  function handleExportCSV() {
    const headers = OWNED_COLUMNS.map((c) => c.label).join(",");
    const lines = rows.map((row) =>
      OWNED_COLUMNS.map((col) => {
        const val = row[col.key as keyof OwnedCampaignRow];
        if (val === undefined || val === null) return "";
        if (col.rate) return formatPercent(val as number);
        return String(val);
      }).join(",")
    );
    const csv = [headers, ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `performance-report-${reportId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCSVUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseOwnedCRMCSV(text);
      if (parsed.length === 0) {
        toast.error("No campaign rows found in CSV");
      } else {
        setRows(parsed);
        toast.success(`Loaded ${parsed.length} rows from CSV`);
      }
    } catch {
      toast.error("Failed to parse performance CSV");
    } finally {
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">Performance Report</h2>
          <p className="text-sm text-muted-foreground">
            ID: {reportId} · Owned CRM
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => uploadInputRef.current?.click()}
          >
            <Upload className="h-4 w-4" />
            Upload CSV
          </Button>
          <input
            ref={uploadInputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={handleCSVUpload}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={handleAIGenerate}
            disabled={aiLoading}
          >
            <Sparkles className="h-4 w-4" />
            {aiLoading ? "Generating…" : "AI Generate"}
          </Button>
          <Button size="sm" onClick={handleExportCSV}>
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button size="sm" variant="outline" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      {/* Tabs: Owned / Paid */}
      <Tabs defaultValue="owned">
        <TabsList>
          <TabsTrigger value="owned">Owned CRM</TabsTrigger>
          <TabsTrigger value="paid">Paid CRM</TabsTrigger>
        </TabsList>

        <TabsContent value="owned" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Owned CRM Campaigns</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    {OWNED_COLUMNS.map((col) => (
                      <TableHead
                        key={col.key}
                        className={`${col.width} h-9 whitespace-nowrap px-3 py-2 text-xs`}
                      >
                        {col.label}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row, rowIdx) => (
                    <TableRow key={rowIdx} className={getRowClass(row)}>
                      {OWNED_COLUMNS.map((col) => {
                        const isEditing =
                          editingCell?.rowIdx === rowIdx &&
                          editingCell?.key === col.key;
                        const display = getCellDisplay(row, col);

                        if (row.isSectionHeader && col.key === "campaignName") {
                          return (
                            <TableCell
                              key={col.key}
                              colSpan={OWNED_COLUMNS.length}
                              className="px-3 py-2"
                            >
                              {row.campaignName}
                            </TableCell>
                          );
                        }
                        if (row.isSectionHeader && col.key !== "campaignName") {
                          return null;
                        }

                        return (
                          <TableCell
                            key={col.key}
                            className="px-3 py-1.5"
                            onDoubleClick={() =>
                              !row.isSectionHeader &&
                              startEdit(rowIdx, col.key, display === "—" ? "" : display)
                            }
                          >
                            {isEditing ? (
                              <Input
                                autoFocus
                                value={editValue}
                                onChange={(e) => setEditValue(e.target.value)}
                                onBlur={commitEdit}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") commitEdit();
                                  if (e.key === "Escape") setEditingCell(null);
                                }}
                                className="h-7 w-full min-w-[80px] p-1 text-xs"
                              />
                            ) : (
                              <span className={col.rate ? "font-mono tabular-nums" : ""}>
                                {display}
                              </span>
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <p className="mt-2 text-xs text-muted-foreground">
            Double-click any cell to edit. Rate columns accept % input (e.g.
            14.05).
          </p>
        </TabsContent>

        <TabsContent value="paid" className="mt-4">
          <Card>
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              Paid CRM data coming soon. Upload a CSV or use AI Generate.
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
