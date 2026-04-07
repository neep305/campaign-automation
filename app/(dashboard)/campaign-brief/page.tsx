"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Plus, BookOpen } from "lucide-react";
import { getCampaignBriefs } from "@/lib/firestore/campaign-brief";
import type { CampaignBrief } from "@/types";

export default function CampaignBriefPage() {
  const [briefs, setBriefs] = useState<CampaignBrief[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getCampaignBriefs();
        setBriefs(data);
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Campaign Brief</h2>
          <p className="text-sm text-muted-foreground">
            Campaign planning documents with segment tables and delivery stages
          </p>
        </div>
        <Button asChild>
          <Link href="/campaign-brief/new">
            <Plus className="h-4 w-4" />
            New Brief
          </Link>
        </Button>
      </div>

      {loading ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Loading briefs...
          </CardContent>
        </Card>
      ) : briefs.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No campaign briefs yet. Create your first brief.
          </CardContent>
        </Card>
      ) : (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {briefs.map((b) => (
          <Card key={b.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-purple-50">
                  <BookOpen className="h-4 w-4 text-purple-500" />
                </div>
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                  {b.status.replace("_", " ")}
                </span>
              </div>
              <CardTitle className="text-base">{b.overview?.campaignName || "Untitled"}</CardTitle>
              <CardDescription>{b.overview?.description || "-"}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {b.deliveries?.length || 0} deliveries · Updated {String(b.updatedAt || "-")}
              </span>
              <Button asChild variant="ghost" size="sm">
                <Link href={`/campaign-brief/${b.id || ""}`}>Open →</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      )}
    </div>
  );
}
