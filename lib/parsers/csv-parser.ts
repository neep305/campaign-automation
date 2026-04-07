import Papa from "papaparse";
import type { WeeklyStatus, WeeklyDetail, OwnedCampaignRow } from "@/types";

// ----------------------------------------------------------------
// Bi-Weekly Status CSV parser
// Maps reference/bi-weekly-report/status_2026.csv format
// ----------------------------------------------------------------
export function parseBiWeeklyStatusCSV(csvText: string): WeeklyStatus[] {
  const result = Papa.parse<string[]>(csvText, { skipEmptyLines: false });
  const rows = result.data as string[][];

  // Row 0~6 are headers / initial values — real data starts at row 7
  // Row 7+ format: [blank, week, start, end, offUsed, offRemaining, onUsed, onRemaining, cheilUsed, cheilRemaining, jpUsed, jpRemaining, note]
  const DATA_START = 7;

  return rows
    .slice(DATA_START)
    .filter((r) => r[1] && r[1].match(/^W\d/))
    .map((r) => ({
      week: r[1]?.trim() ?? "",
      start: r[2]?.trim().split(" ")[0] ?? "",
      end: r[3]?.trim().split(" ")[0] ?? "",
      adobe: {
        offshore: {
          used: parseFloat(r[4]) || 0,
          remaining: parseFloat(r[5]) || 0,
        },
        onshore: {
          used: parseFloat(r[6]) || 0,
          remaining: parseFloat(r[7]) || 0,
        },
      },
      cheilHQ: {
        used: parseFloat(r[8]) || 0,
        remaining: parseFloat(r[9]) || 0,
      },
      japan: {
        used: parseFloat(r[10]) || 0,
        remaining: parseFloat(r[11]) || 0,
      },
      note: r[12]?.trim() || undefined,
    }));
}

// ----------------------------------------------------------------
// Bi-Weekly Details CSV parser
// Maps reference/bi-weekly-report/details.csv format
// ----------------------------------------------------------------
export function parseBiWeeklyDetailsCSV(csvText: string): WeeklyDetail[] {
  const result = Papa.parse<string[]>(csvText, { skipEmptyLines: false });
  const rows = result.data as string[][];

  // Row 0~4: headers — data starts at row 5
  const DATA_START = 5;

  return rows
    .slice(DATA_START)
    .filter((r) => r[1] && r[1].match(/^W\d/))
    .map((r) => ({
      week: r[1]?.trim() ?? "",
      start: r[2]?.trim().split(" ")[0] ?? "",
      end: r[3]?.trim().split(" ")[0] ?? "",
      adobeOffshore: r[4]?.trim() ?? "",
      adobeOnshore: r[5]?.trim() ?? "",
      additionalProject: r[6]?.trim() || undefined,
      cheilHQ: r[7]?.trim() || undefined,
      japan: r[8]?.trim() || undefined,
    }));
}

// ----------------------------------------------------------------
// Owned CRM Performance CSV parser
// Maps reference/performance-report/Owned_CRM_*.csv format
// ----------------------------------------------------------------
export function parseOwnedCRMCSV(csvText: string): OwnedCampaignRow[] {
  const result = Papa.parse<string[]>(csvText, { skipEmptyLines: false });
  const rows = result.data as string[][];

  // Row 1 is the actual header row; rows 0 is title
  // Find the header row dynamically (contains "Campaign Name")
  let headerRowIdx = 1;
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].some((cell) => cell?.includes("Campaign Name"))) {
      headerRowIdx = i;
      break;
    }
  }

  const headers = rows[headerRowIdx].map((h) => h?.trim().toLowerCase() ?? "");

  function colIdx(keywords: string[]): number {
    return headers.findIndex((h) => keywords.some((kw) => h.includes(kw)));
  }

  const idxCampaignName = colIdx(["campaign name"]);
  const idxCreative = colIdx(["creative"]);
  const idxCid = colIdx(["cid"]);
  const idxLaunched = colIdx(["launched"]);
  const idxAsOf = colIdx(["as of"]);
  const idxTarget = colIdx(["target"]);
  const idxDelivery = colIdx(["delivery"]);
  const idxOpen = headers.findIndex(
    (h, i) => h.includes("open") && !h.includes("rate") && i > idxDelivery
  );
  const idxOpenRate = headers.findIndex(
    (h, i) => h.includes("open") && h.includes("rate")
  );
  const idxClick = headers.findIndex(
    (h, i) => h.includes("click") && !h.includes("rate") && !h.includes("unique") && !h.includes("opt") && i > idxOpen
  );
  const idxClickRate = headers.findIndex(
    (h, i) =>
      (h.includes("ctr") || (h.includes("click") && h.includes("rate"))) &&
      !h.includes("unique")
  );
  const idxOptOutClick = headers.findIndex((h) => h.includes("opt-out") && h.includes("click") || (h.includes("opt") && h.includes("click")));
  const idxOptOutUser = headers.findIndex((h) => h.includes("opt-out") && h.includes("user") || (h.includes("opt") && h.includes("user")));

  const parsed: OwnedCampaignRow[] = [];

  for (let i = headerRowIdx + 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.every((c) => !c?.trim())) {
      // Empty row — skip
      continue;
    }

    const campaignName = r[idxCampaignName]?.trim() ?? "";
    const cid = idxCid >= 0 ? r[idxCid]?.trim() : undefined;
    const creative = idxCreative >= 0 ? r[idxCreative]?.trim() : undefined;

    // Section header: campaignName present, but no numeric data
    const hasNumeric =
      r[idxTarget]?.trim() || r[idxDelivery]?.trim() || r[idxLaunched]?.trim();

    if (campaignName && !hasNumeric && !cid) {
      parsed.push({
        isSectionHeader: true,
        isTotal: false,
        isSubTotal: false,
        campaignName,
      });
      continue;
    }

    const isTotal = cid?.toLowerCase() === "total";
    const isSubTotal = cid?.toLowerCase() === "sub total";

    parsed.push({
      isSectionHeader: false,
      isTotal,
      isSubTotal,
      campaignName,
      creative: creative || undefined,
      cid: cid || undefined,
      campaignLaunched:
        idxLaunched >= 0 ? r[idxLaunched]?.trim() || undefined : undefined,
      asOf: idxAsOf >= 0 ? r[idxAsOf]?.trim() || undefined : undefined,
      target: idxTarget >= 0 ? parseFloat(r[idxTarget]) || undefined : undefined,
      delivery: idxDelivery >= 0 ? parseFloat(r[idxDelivery]) || undefined : undefined,
      open: idxOpen >= 0 ? parseFloat(r[idxOpen]) || undefined : undefined,
      openRate: idxOpenRate >= 0 ? parseFloat(r[idxOpenRate]) || undefined : undefined,
      click: idxClick >= 0 ? parseFloat(r[idxClick]) || undefined : undefined,
      clickRate: idxClickRate >= 0 ? parseFloat(r[idxClickRate]) || undefined : undefined,
      optOutClick: idxOptOutClick >= 0 ? parseFloat(r[idxOptOutClick]) || undefined : undefined,
      optOutUser: idxOptOutUser >= 0 ? parseFloat(r[idxOptOutUser]) || undefined : undefined,
    });
  }

  return parsed;
}
