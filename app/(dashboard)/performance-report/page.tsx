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
import { Plus, BarChart3 } from "lucide-react";
import { getPerformanceReports } from "@/lib/firestore/performance-report";
import type { PerformanceReport } from "@/types";

export default function PerformanceReportPage() {
  const [reports, setReports] = useState<PerformanceReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getPerformanceReports();
        setReports(data);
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
          <h2 className="text-xl font-semibold">Performance Report</h2>
          <p className="text-sm text-muted-foreground">
            Owned &amp; Paid CRM campaign KPIs — Open rate · CTR · Bounce ·
            Adobe Analytics
          </p>
        </div>
        <Button asChild>
          <Link href="/performance-report/new">
            <Plus className="h-4 w-4" />
            New Report
          </Link>
        </Button>
      </div>

      {loading ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Loading reports...
          </CardContent>
        </Card>
      ) : reports.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            No performance reports yet. Create your first report.
          </CardContent>
        </Card>
      ) : (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reports.map((r) => (
          <Card key={r.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-green-50">
                  <BarChart3 className="h-4 w-4 text-green-500" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 uppercase">
                    {r.type}
                  </span>
                  <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-700">
                    {r.status}
                  </span>
                </div>
              </div>
              <CardTitle className="text-base">{r.title}</CardTitle>
              <CardDescription>FY {r.year}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Updated {String(r.updatedAt || "-")}
              </span>
              <Button asChild variant="ghost" size="sm">
                <Link href={`/performance-report/${r.id || ""}`}>Open →</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      )}
    </div>
  );
}
