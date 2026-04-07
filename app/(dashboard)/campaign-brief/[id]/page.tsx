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
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Plus,
  Trash2,
  Sparkles,
  Download,
  Upload,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import {
  getCampaignBrief,
  updateCampaignBrief,
} from "@/lib/firestore/campaign-brief";
import { parseCampaignBriefMarkdown } from "@/lib/parsers/campaign-brief-parser";
import type { CampaignBrief, DeliveryStage, SegmentEntry } from "@/types";

// Sample data matching the reference document
const sampleBrief: CampaignBrief = {
  versionHistory: [
    { version: "1.0.0", date: "03.09.2026.", author: "Soohoon Oh", description: "Initial Draft" },
    { version: "1.1.0", date: "03.11.2026.", author: "Soohoon Oh", description: "Updated launch special and launch 2 details" },
  ],
  contacts: [{ name: "", role: "", company: "" }],
  reviewers: [{ name: "", role: "" }],
  overview: {
    campaignName: "S26 Launch",
    internalName: "",
    primaryKey: "",
    description:
      "Document for Handraiser webapp and campaign preparation\nWebApps for Handraiser Registration",
    webApps: ["One-click form", ".com web form", "General web form", "Softbank web form"],
    channels: ["EMAIL", "Push", "Social"],
    analytics: {
      label: "Adobe Analytics Connector JP",
      internalName: "analyticsConnectorJp",
      targetDomains: ["www.galaxymobile.jp", "www.samsung.com"],
      queryParams: [
        { key: "content_type", value: "image" },
        { key: "creative", value: "incremental" },
      ],
    },
  },
  deliveries: [
    {
      id: "launch-1",
      name: "Launch 1",
      channel: "Email",
      validationDate: "03.10.2026.",
      deliveryDate: "03.12.2026.",
      segments: [
        {
          order: 1,
          baseSegment: "F1H26 Handraiser 2026 1Q Main Segment",
          segmentCondition: "[Webform HR] Webform HR All",
          deliveryLabel: "f1h26_la1-all-wf",
          analyticsSegment: "la1-all",
          priority: 2,
        },
      ],
      subjectLines: [],
      contentAssignment: [],
      monitoring: [],
    },
  ],
  status: "in_review",
  createdBy: "Soohoon Oh",
  createdAt: "2026-03-09",
  updatedAt: "2026-03-16",
};

function SegmentTable({
  segments,
  onUpdate,
  onAdd,
  onRemove,
}: {
  segments: SegmentEntry[];
  onUpdate: (idx: number, field: keyof SegmentEntry, value: string | number) => void;
  onAdd: () => void;
  onRemove: (idx: number) => void;
}) {
  return (
    <div>
      <Table className="text-xs">
        <TableHeader>
          <TableRow>
            <TableHead className="h-9 w-8 px-2 py-2">#</TableHead>
            <TableHead className="h-9 min-w-[200px] px-2 py-2">Base Segment</TableHead>
            <TableHead className="h-9 min-w-[200px] px-2 py-2">Segment Details / Condition</TableHead>
            <TableHead className="h-9 min-w-[160px] px-2 py-2">Delivery Label</TableHead>
            <TableHead className="h-9 min-w-[120px] px-2 py-2">Analytics Segment</TableHead>
            <TableHead className="h-9 w-16 px-2 py-2">Priority</TableHead>
            <TableHead className="h-9 w-8 px-2 py-2" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {segments.map((seg, idx) => (
            <TableRow key={idx}>
              <TableCell className="px-2 py-1.5 text-muted-foreground">{seg.order}</TableCell>
              <TableCell className="px-2 py-1.5">
                <Textarea
                  className="min-h-[60px] text-xs"
                  value={seg.baseSegment}
                  onChange={(e) => onUpdate(idx, "baseSegment", e.target.value)}
                />
              </TableCell>
              <TableCell className="px-2 py-1.5">
                <Textarea
                  className="min-h-[60px] text-xs"
                  value={seg.segmentCondition}
                  onChange={(e) => onUpdate(idx, "segmentCondition", e.target.value)}
                />
              </TableCell>
              <TableCell className="px-2 py-1.5">
                <Input
                  className="text-xs h-7"
                  value={seg.deliveryLabel}
                  onChange={(e) => onUpdate(idx, "deliveryLabel", e.target.value)}
                />
              </TableCell>
              <TableCell className="px-2 py-1.5">
                <Input
                  className="text-xs h-7"
                  value={seg.analyticsSegment}
                  onChange={(e) => onUpdate(idx, "analyticsSegment", e.target.value)}
                />
              </TableCell>
              <TableCell className="px-2 py-1.5">
                <Input
                  type="number"
                  className="text-xs h-7 w-14"
                  value={seg.priority}
                  onChange={(e) => onUpdate(idx, "priority", Number(e.target.value))}
                />
              </TableCell>
              <TableCell className="px-2 py-1.5">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => onRemove(idx)}
                >
                  <Trash2 className="h-3 w-3 text-destructive" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Button variant="outline" size="sm" className="mt-2" onClick={onAdd}>
        <Plus className="h-3 w-3" />
        Add Segment Row
      </Button>
    </div>
  );
}

function DeliveryCard({
  delivery,
  index,
  onUpdate,
  onRemove,
}: {
  delivery: DeliveryStage;
  index: number;
  onUpdate: (updated: DeliveryStage) => void;
  onRemove: () => void;
}) {
  const [expanded, setExpanded] = useState(true);

  function updateSegment(idx: number, field: keyof SegmentEntry, value: string | number) {
    const segs = [...delivery.segments];
    segs[idx] = { ...segs[idx], [field]: value };
    onUpdate({ ...delivery, segments: segs });
  }

  function addSegment() {
    onUpdate({
      ...delivery,
      segments: [
        ...delivery.segments,
        { order: delivery.segments.length + 1, baseSegment: "", segmentCondition: "", deliveryLabel: "", analyticsSegment: "", priority: 1 },
      ],
    });
  }

  function removeSegment(idx: number) {
    onUpdate({ ...delivery, segments: delivery.segments.filter((_, i) => i !== idx) });
  }

  return (
    <Card className="border-l-4 border-l-primary">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              {delivery.channel}
            </span>
            <Input
              className="h-7 w-48 text-sm font-semibold"
              value={delivery.name}
              onChange={(e) => onUpdate({ ...delivery, name: e.target.value })}
            />
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={onRemove}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>
      </CardHeader>
      {expanded && (
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1">
              <Label className="text-xs">Channel</Label>
              <Select
                value={delivery.channel}
                onValueChange={(value) =>
                  onUpdate({
                    ...delivery,
                    channel: value as DeliveryStage["channel"],
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select channel" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Email">Email</SelectItem>
                  <SelectItem value="Push">Push</SelectItem>
                  <SelectItem value="SMP">SMP</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Validation Date</Label>
              <Input
                className="text-xs"
                placeholder="MM.DD.YYYY."
                value={delivery.validationDate}
                onChange={(e) =>
                  onUpdate({ ...delivery, validationDate: e.target.value })
                }
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Delivery / Share Date</Label>
              <Input
                className="text-xs"
                placeholder="MM.DD.YYYY."
                value={delivery.deliveryDate}
                onChange={(e) =>
                  onUpdate({ ...delivery, deliveryDate: e.target.value })
                }
              />
            </div>
          </div>

          <Separator />

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Segments
            </p>
            <SegmentTable
              segments={delivery.segments}
              onUpdate={updateSegment}
              onAdd={addSegment}
              onRemove={removeSegment}
            />
          </div>
        </CardContent>
      )}
    </Card>
  );
}

export default function CampaignBriefDetailPage() {
  const params = useParams();
  const briefId = params.id as string;
  const [brief, setBrief] = useState<CampaignBrief>(sampleBrief);
  const [metaInput, setMetaInput] = useState("");
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const metadataFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function load() {
      try {
        const data = await getCampaignBrief(briefId);
        if (data) {
          setBrief(data);
        }
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [briefId]);

  function updateDelivery(idx: number, updated: DeliveryStage) {
    setBrief((prev) => ({
      ...prev,
      deliveries: prev.deliveries.map((d, i) => (i === idx ? updated : d)),
    }));
  }

  function addDelivery() {
    const newDelivery: DeliveryStage = {
      id: `delivery-${Date.now()}`,
      name: `New Delivery`,
      channel: "Email",
      validationDate: "",
      deliveryDate: "",
      segments: [],
      subjectLines: [],
      contentAssignment: [],
      monitoring: [],
    };
    setBrief((prev) => ({ ...prev, deliveries: [...prev.deliveries, newDelivery] }));
  }

  function removeDelivery(idx: number) {
    setBrief((prev) => ({
      ...prev,
      deliveries: prev.deliveries.filter((_, i) => i !== idx),
    }));
  }

  async function handleGenerate() {
    if (!metaInput.trim()) return;
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "campaign-brief",
          metadata: metaInput,
          existingData: brief,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setBrief((prev) => ({ ...prev, ...json.data }));
        toast.success("Campaign brief generated from metadata");
      } else {
        const fallback = parseCampaignBriefMarkdown(metaInput, brief);
        setBrief((prev) => ({
          ...prev,
          ...fallback,
          overview: {
            ...prev.overview,
            ...(fallback.overview || {}),
          },
          deliveries:
            fallback.deliveries && fallback.deliveries.length > 0
              ? fallback.deliveries
              : prev.deliveries,
        }));
        toast.info("AI unavailable. Applied local markdown parser fallback.");
      }
    } catch {
      const fallback = parseCampaignBriefMarkdown(metaInput, brief);
      setBrief((prev) => ({
        ...prev,
        ...fallback,
        overview: {
          ...prev.overview,
          ...(fallback.overview || {}),
        },
        deliveries:
          fallback.deliveries && fallback.deliveries.length > 0
            ? fallback.deliveries
            : prev.deliveries,
      }));
      toast.info("AI request failed. Applied local markdown parser fallback.");
    } finally {
      setGenerating(false);
    }
  }

  async function handleMetadataFileUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setMetaInput(text);
      toast.success(`Loaded metadata file: ${file.name}`);
    } catch {
      toast.error("Failed to read metadata file");
    } finally {
      e.target.value = "";
    }
  }

  function handleDownload() {
    const html = generateBriefHTML(brief);
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `campaign-brief-${brief.overview.campaignName.replace(/\s+/g, "-")}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await updateCampaignBrief(briefId, {
        ...brief,
        updatedAt: new Date().toISOString(),
      });
      toast.success("Campaign brief saved");
    } catch {
      toast.error("Failed to save campaign brief");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          Loading campaign brief...
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">
            {brief.overview.campaignName || "Campaign Brief"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {brief.deliveries.length} delivery stages
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleDownload}>
            <Download className="h-4 w-4" />
            Download HTML
          </Button>
          <Button size="sm" onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="deliveries">
            Deliveries ({brief.deliveries.length})
          </TabsTrigger>
          <TabsTrigger value="ai">AI Generate</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        {/* ---- OVERVIEW TAB ---- */}
        <TabsContent value="overview" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Campaign Overview</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label className="text-xs">Campaign Name</Label>
                <Input
                  value={brief.overview.campaignName}
                  onChange={(e) =>
                    setBrief((p) => ({
                      ...p,
                      overview: { ...p.overview, campaignName: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Internal Name</Label>
                <Input
                  value={brief.overview.internalName}
                  onChange={(e) =>
                    setBrief((p) => ({
                      ...p,
                      overview: { ...p.overview, internalName: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <Label className="text-xs">Description</Label>
                <Textarea
                  className="min-h-[100px]"
                  value={brief.overview.description}
                  onChange={(e) =>
                    setBrief((p) => ({
                      ...p,
                      overview: { ...p.overview, description: e.target.value },
                    }))
                  }
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Version History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="h-9 px-3 py-2 text-xs">Version</TableHead>
                    <TableHead className="h-9 px-3 py-2 text-xs">Date</TableHead>
                    <TableHead className="h-9 px-3 py-2 text-xs">Author</TableHead>
                    <TableHead className="h-9 px-3 py-2 text-xs">Description</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {brief.versionHistory.map((v, i) => (
                    <TableRow key={i} className="text-xs">
                      <TableCell className="px-3 py-2">{v.version}</TableCell>
                      <TableCell className="px-3 py-2">{v.date}</TableCell>
                      <TableCell className="px-3 py-2">{v.author}</TableCell>
                      <TableCell className="px-3 py-2">{v.description}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ---- DELIVERIES TAB ---- */}
        <TabsContent value="deliveries" className="mt-4 space-y-4">
          {brief.deliveries.map((delivery, idx) => (
            <DeliveryCard
              key={delivery.id}
              delivery={delivery}
              index={idx}
              onUpdate={(updated) => updateDelivery(idx, updated)}
              onRemove={() => removeDelivery(idx)}
            />
          ))}
          <Button variant="outline" onClick={addDelivery} className="w-full">
            <Plus className="h-4 w-4" />
            Add Delivery Stage
          </Button>
        </TabsContent>

        {/* ---- AI GENERATE TAB ---- */}
        <TabsContent value="ai" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">AI Generate from Metadata</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Paste the campaign brief markdown / plain text or upload a file.
                GPT-4o will extract all fields including segment tables.
              </p>
              <div className="rounded-md border border-dashed p-4 text-center">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => metadataFileRef.current?.click()}
                >
                  <Upload className="h-4 w-4" />
                  Upload Metadata File
                </Button>
                <p className="mt-2 text-xs text-muted-foreground">
                  Supports .md, .txt, .csv, .json
                </p>
                <input
                  ref={metadataFileRef}
                  type="file"
                  accept=".md,.txt,.csv,.json,text/plain,text/markdown,text/csv,application/json"
                  className="hidden"
                  onChange={handleMetadataFileUpload}
                />
              </div>
              <Textarea
                className="min-h-[200px] font-mono text-xs"
                placeholder="Paste campaign brief content here…"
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

        {/* ---- PREVIEW TAB ---- */}
        <TabsContent value="preview" className="mt-4">
          <Card>
            <CardContent className="pt-6">
              <div
                className="prose max-w-none text-sm"
                dangerouslySetInnerHTML={{ __html: generateBriefHTML(brief) }}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ---- HTML generator for download / preview ----
function generateBriefHTML(brief: CampaignBrief): string {
  const deliveriesHTML = brief.deliveries
    .map(
      (d) => `
    <section style="margin-bottom:2rem">
      <h3 style="color:#1e40af">${d.name} — ${d.channel}</h3>
      <p><strong>Validation Date:</strong> ${d.validationDate} &nbsp; <strong>Delivery Date:</strong> ${d.deliveryDate}</p>
      <table border="1" cellpadding="6" cellspacing="0" style="width:100%;border-collapse:collapse;font-size:12px">
        <thead style="background:#f1f5f9">
          <tr><th>#</th><th>Base Segment</th><th>Segment Details / Condition</th><th>Delivery Label</th><th>Analytics Segment</th><th>Priority</th></tr>
        </thead>
        <tbody>
          ${d.segments.map((s) => `<tr><td>${s.order}</td><td>${s.baseSegment}</td><td>${s.segmentCondition}</td><td>${s.deliveryLabel}</td><td>${s.analyticsSegment}</td><td>${s.priority}</td></tr>`).join("")}
        </tbody>
      </table>
    </section>`
    )
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${brief.overview.campaignName} — Campaign Brief</title>
  <style>body{font-family:sans-serif;max-width:960px;margin:2rem auto;color:#1e293b}h1{color:#0f172a}h2{color:#334155;border-bottom:1px solid #e2e8f0;padding-bottom:.5rem}table{border-collapse:collapse}td,th{padding:6px 10px;border:1px solid #cbd5e1}th{background:#f8fafc;font-size:12px}</style>
</head>
<body>
  <h1>${brief.overview.campaignName}</h1>
  <p><em>${brief.overview.description}</em></p>
  <h2>Campaign Details</h2>
  ${deliveriesHTML}
</body>
</html>`;
}
