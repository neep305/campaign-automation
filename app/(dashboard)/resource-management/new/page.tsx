"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createBiWeeklyReport } from "@/lib/firestore/bi-weekly";
import { toast } from "sonner";

export default function NewBiWeeklyReportPage() {
  const router = useRouter();
  const [title, setTitle] = useState("SEJ CRM Operations 2026");
  const [year, setYear] = useState(new Date().getFullYear());
  const [saving, setSaving] = useState(false);

  async function handleCreate() {
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const id = await createBiWeeklyReport({
        title,
        year,
        status: "draft",
        createdBy: "system",
        createdAt: now,
        updatedAt: now,
        contractBudget: {
          adobeOffshore: 1000,
          adobeOnshore: 400,
          cheilHQ: 715,
          japan: 300,
        },
      });
      toast.success("Report created");
      router.push(`/resource-management/${id}`);
    } catch {
      toast.error("Failed to create report");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold">New Resource Management Report</h2>
        <p className="text-sm text-muted-foreground">Create bi-weekly report shell.</p>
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
          <Button onClick={handleCreate} disabled={saving} className="w-full">
            {saving ? "Creating..." : "Create Report"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
