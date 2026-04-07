import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, BookOpen, Clock, ArrowRight } from "lucide-react";

const reportCards = [
  {
    href: "/resource-management",
    icon: Clock,
    title: "Resource Management",
    description: "Bi-Weekly Man-Hour Status",
    detail:
      "Track Adobe Off/On-shore, Cheil HQ, and Japan team capacity usage per bi-weekly period.",
    color: "text-blue-500",
    bg: "bg-blue-50",
  },
  {
    href: "/campaign-brief",
    icon: BookOpen,
    title: "Campaign Brief",
    description: "Campaign Planning Document",
    detail:
      "Manage campaign overviews, delivery stages, segment tables, and monitoring data.",
    color: "text-purple-500",
    bg: "bg-purple-50",
  },
  {
    href: "/performance-report",
    icon: BarChart3,
    title: "Performance Report",
    description: "Owned & Paid CRM KPIs",
    detail:
      "View email campaign performance with open rates, CTR, bounce data, and Analytics integration.",
    color: "text-green-500",
    bg: "bg-green-50",
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          SEJ CRM Operations
        </h2>
        <p className="text-muted-foreground">
          Adobe Campaign report management platform. Select a report to get
          started.
        </p>
      </div>

      {/* Report Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        {reportCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.href} className="flex flex-col">
              <CardHeader>
                <div
                  className={`mb-2 inline-flex h-10 w-10 items-center justify-center rounded-lg ${card.bg}`}
                >
                  <Icon className={`h-5 w-5 ${card.color}`} />
                </div>
                <CardTitle className="text-lg">{card.title}</CardTitle>
                <CardDescription>{card.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-between gap-4">
                <p className="text-sm text-muted-foreground">{card.detail}</p>
                <Button asChild variant="outline" className="w-full">
                  <Link href={card.href}>
                    Open
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick info */}
      <div className="rounded-lg border bg-muted/30 p-4">
        <p className="text-sm text-muted-foreground">
          <strong>How it works:</strong> Upload a CSV / YAML metadata file (or
          fill in the form), then click <em>Generate with AI</em> to
          automatically populate the report using GPT-4o. All fields can be
          edited inline after generation.
        </p>
      </div>
    </div>
  );
}
