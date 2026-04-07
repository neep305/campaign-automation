"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  BarChart3,
  BookOpen,
  Clock,
  LayoutDashboard,
} from "lucide-react";

const navItems = [
  {
    href: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/resource-management",
    label: "Resource Management",
    description: "Bi-Weekly Man-Hour",
    icon: Clock,
  },
  {
    href: "/campaign-brief",
    label: "Campaign Brief",
    description: "Campaign Document",
    icon: BookOpen,
  },
  {
    href: "/performance-report",
    label: "Performance Report",
    description: "Owned & Paid CRM",
    icon: BarChart3,
  },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r bg-sidebar">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
          <span className="text-xs font-bold text-primary-foreground">AC</span>
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold leading-none text-sidebar-foreground">
            Campaign Reports
          </span>
          <span className="text-[10px] text-muted-foreground">
            Adobe Campaign
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
                    isActive
                      ? "bg-sidebar-primary text-sidebar-primary-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <div className="flex flex-col">
                    <span className="font-medium leading-none">
                      {item.label}
                    </span>
                    {item.description && (
                      <span
                        className={cn(
                          "mt-0.5 text-[10px]",
                          isActive
                            ? "text-sidebar-primary-foreground/70"
                            : "text-muted-foreground"
                        )}
                      >
                        {item.description}
                      </span>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t px-6 py-3">
        <p className="text-[10px] text-muted-foreground">SEJ CRM Operations</p>
      </div>
    </aside>
  );
}
