"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createCampaignBrief } from "@/lib/firestore/campaign-brief";
import { toast } from "sonner";

export default function NewCampaignBriefPage() {
  const router = useRouter();
  const [campaignName, setCampaignName] = useState("New Campaign");
  const [saving, setSaving] = useState(false);

  async function handleCreate() {
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const id = await createCampaignBrief({
        versionHistory: [],
        contacts: [],
        reviewers: [],
        overview: {
          campaignName,
          internalName: "",
          primaryKey: "",
          description: "",
          webApps: [],
          channels: [],
        },
        deliveries: [],
        status: "draft",
        createdBy: "system",
        createdAt: now,
        updatedAt: now,
      });
      toast.success("Brief created");
      router.push(`/campaign-brief/${id}`);
    } catch {
      toast.error("Failed to create brief");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h2 className="text-xl font-semibold">New Campaign Brief</h2>
        <p className="text-sm text-muted-foreground">Create campaign brief shell document.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Brief Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label>Campaign Name</Label>
            <Input value={campaignName} onChange={(e) => setCampaignName(e.target.value)} />
          </div>
          <Button onClick={handleCreate} disabled={saving} className="w-full">
            {saving ? "Creating..." : "Create Brief"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
