"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createPerformanceReport } from "@/lib/firestore/performance-report";
import { toast } from "sonner";

export default function NewPerformanceReportPage() {
  const router = useRouter();
  const [title, setTitle] = useState("Owned CRM");
  const [year, setYear] = useState(new Date().getFullYear());
  const [type, setType] = useState<"owned" | "paid">("owned");
  const [saving, setSaving] = useState(false);

  async function handleCreate() {
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const id = await createPerformanceReport({
        title,
        type,
        year,
        asOfDate: now,
        status: "draft",
        createdBy: "system",
        createdAt: now,
        updatedAt: now,
      });
      toast.success("Performance report created");
      router.push(`/performance-report/${id}`);
    } catch {
      toast.error("Failed to create report");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold">New Performance Report</h2>
        <p className="text-sm text-muted-foreground">Create report shell for Owned or Paid CRM.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Report Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label>Title</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label>Year</Label>
            <Input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} />
          </div>
          <div className="space-y-1">
            <Label>Type</Label>
            <Select
              value={type}
              onValueChange={(value) => setType(value as "owned" | "paid")}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select report type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="owned">Owned</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleCreate} disabled={saving} className="w-full">
            {saving ? "Creating..." : "Create Report"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
