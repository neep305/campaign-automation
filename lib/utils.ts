import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPercent(value: number | undefined, decimals = 2): string {
  if (value === undefined || value === null) return "-";
  return `${(value * 100).toFixed(decimals)}%`;
}

export function formatNumber(value: number | undefined): string {
  if (value === undefined || value === null) return "-";
  return value.toLocaleString();
}

export function formatDate(dateStr: string | undefined): string {
  if (!dateStr) return "-";
  try {
    return new Date(dateStr).toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  } catch {
    return dateStr;
  }
}
