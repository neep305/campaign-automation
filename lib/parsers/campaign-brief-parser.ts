import type { CampaignBrief, DeliveryChannel, DeliveryStage, SegmentEntry } from "@/types";

function nextNonEmptyLine(lines: string[], fromIndex: number): string {
  for (let i = fromIndex; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (line) return line;
  }
  return "";
}

function parseTableRow(line: string): string[] {
  return line
    .split("|")
    .map((cell) => cell.trim())
    .filter((cell, idx, arr) => !(idx === 0 && cell === "") && !(idx === arr.length - 1 && cell === ""));
}

function isSeparatorRow(cells: string[]): boolean {
  return cells.every((cell) => /^:?-{2,}:?$/.test(cell));
}

export function parseCampaignBriefMarkdown(
  text: string,
  current: CampaignBrief
): Partial<CampaignBrief> {
  const normalized = text.replace(/\r\n/g, "\n");
  const lines = normalized.split("\n");

  const parsed: Partial<CampaignBrief> = {
    overview: { ...current.overview },
    deliveries: [],
  };

  const campaignNameBlock = normalized.match(/##\s*Campaign Name([\s\S]*?)\n##/i);
  if (campaignNameBlock) {
    const firstLine = campaignNameBlock[1]
      .split("\n")
      .map((line) => line.trim())
      .find((line) => line.length > 0 && !line.startsWith("("));
    if (firstLine && parsed.overview) parsed.overview.campaignName = firstLine;
  }

  const descriptionBlock = normalized.match(/##\s*Description([\s\S]*?)\n##/i);
  if (descriptionBlock && parsed.overview) {
    parsed.overview.description = descriptionBlock[1].trim();
  }

  let currentDelivery: DeliveryStage | null = null;

  function ensureDelivery(name: string) {
    if (currentDelivery) {
      (parsed.deliveries as DeliveryStage[]).push(currentDelivery);
    }
    currentDelivery = {
      id: `delivery-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      name,
      channel: "Email",
      validationDate: "",
      deliveryDate: "",
      segments: [],
      subjectLines: [],
      contentAssignment: [],
      monitoring: [],
    };
  }

  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i];
    const line = raw.trim();
    if (!line) continue;

    if (/^Launch(\s+\d+|\s+Special)?$/i.test(line)) {
      ensureDelivery(line);
      continue;
    }

    const deliveryNameMatch = line.match(/^Launch\s+\d+/i);
    if (deliveryNameMatch && line.split(" ").length <= 3) {
      ensureDelivery(line);
      continue;
    }

    const delivery = currentDelivery as DeliveryStage | null;
    if (!delivery) {
      continue;
    }

    const channelMatch = line.match(/^(Email|Push|SMP)\s+Delivery$/i);
    if (channelMatch) {
      delivery.channel = channelMatch[1] as DeliveryChannel;
      continue;
    }

    const validationMatch = line.match(/^Validation Date\s*:\s*(.+)$/i);
    if (validationMatch) {
      delivery.validationDate = validationMatch[1].trim();
      continue;
    }

    const deliveryMatch = line.match(/^(Delivery date|Share date)\s*:\s*(.+)$/i);
    if (deliveryMatch) {
      delivery.deliveryDate = deliveryMatch[2].trim();
      continue;
    }

    if (line.startsWith("|")) {
      const cells = parseTableRow(line);
      if (cells.length < 6 || isSeparatorRow(cells) || cells[0] === "#") {
        continue;
      }

      const orderValue = parseInt(cells[0], 10);
      const segment: SegmentEntry = {
        order: Number.isFinite(orderValue) ? orderValue : delivery.segments.length + 1,
        baseSegment: cells[1] || "",
        segmentCondition: cells[2] || "",
        deliveryLabel: cells[3] || "",
        analyticsSegment: cells[4] || "",
        priority: Number.isFinite(parseInt(cells[5], 10)) ? parseInt(cells[5], 10) : 1,
      };
      delivery.segments.push(segment);
    }
  }

  if (currentDelivery) {
    (parsed.deliveries as DeliveryStage[]).push(currentDelivery);
  }

  if ((parsed.deliveries as DeliveryStage[]).length === 0) {
    delete parsed.deliveries;
  }

  if (parsed.overview && !parsed.overview.campaignName) {
    const fallbackName = nextNonEmptyLine(lines, 0);
    if (fallbackName && !fallbackName.startsWith("#")) {
      parsed.overview.campaignName = fallbackName;
    }
  }

  return parsed;
}
