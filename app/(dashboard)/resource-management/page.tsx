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
import { Plus, Clock } from "lucide-react";
import { getBiWeeklyReports } from "@/lib/firestore/bi-weekly";
import type { BiWeeklyReport } from "@/types";

export default function ResourceManagementPage() {
  const [reports, setReports] = useState<BiWeeklyReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await getBiWeeklyReports();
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
          <h2 className="text-xl font-semibold">Resource Management</h2>
          <p className="text-sm text-muted-foreground">
            Bi-Weekly Man-Hour tracker — Adobe Off/On-shore · Cheil HQ · Japan
          </p>
        </div>
        <Button asChild>
          <Link href="/resource-management/new">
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
            No reports yet. Create your first bi-weekly report.
          </CardContent>
        </Card>
      ) : (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {reports.map((r) => (
          <Card key={r.id}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-50">
                  <Clock className="h-4 w-4 text-blue-500" />
                </div>
                <span className="rounded-full bg-yellow-100 px-2 py-0.5 text-xs font-medium text-yellow-700">
                  {r.status}
                </span>
              </div>
              <CardTitle className="text-base">{r.title}</CardTitle>
              <CardDescription>FY {r.year}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                Updated {String(r.updatedAt || "-")}
              </span>
              <Button asChild variant="ghost" size="sm">
                <Link href={`/resource-management/${r.id || ""}`}>Open →</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      )}
    </div>
  );
}
