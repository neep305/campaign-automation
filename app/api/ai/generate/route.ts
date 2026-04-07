import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { AIGenerateRequest } from "@/types";

const SYSTEM_PROMPTS: Record<string, string> = {
  "bi-weekly": `You are an expert Adobe Campaign operations manager.
Given raw CSV/text metadata about man-hour usage, extract and return a JSON object
matching this structure:
{
  "contractBudget": { "adobeOffshore": number, "adobeOnshore": number, "cheilHQ": number, "japan": number },
  "weeks": [
    {
      "week": "W11-W12",
      "start": "2026-03-09",
      "end": "2026-03-20",
      "adobe": { "offshore": { "used": number, "remaining": number }, "onshore": { "used": number, "remaining": number } },
      "cheilHQ": { "used": number, "remaining": number },
      "japan": { "used": number, "remaining": number },
      "note": "string or null",
      "adobeOffshoreDetail": "string",
      "adobeOnshoreDetail": "string"
    }
  ]
}
Return ONLY valid JSON. Fill missing values with null.`,

  "campaign-brief": `You are an expert Adobe Campaign specialist.
Given raw metadata about a campaign, extract and return a JSON object matching
the CampaignBrief structure with fields: overview, deliveries (with segments).
Infer delivery channel (Email/Push/SMP) from context.
Return ONLY valid JSON. Fill missing values with empty strings.`,

  performance: `You are an expert CRM analytics specialist.
Given raw CSV performance data, extract campaign rows and return a JSON array
of campaign performance objects with fields:
campaignName, creative, cid, campaignLaunched, asOf, target, delivery, open,
openRate (0-1 decimal), click, clickRate, uniqueClick, uniqueClickRate,
optOutClick, optOutUser, hardBounce, softBounce, isTotal, isSubTotal, isSectionHeader.
Return ONLY valid JSON array.`,
};

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: "OPENAI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const openai = new OpenAI({ apiKey });

    const body: AIGenerateRequest = await req.json();
    const { type, metadata, existingData } = body;

    if (!type || !metadata) {
      return NextResponse.json(
        { success: false, error: "type and metadata are required" },
        { status: 400 }
      );
    }

    const systemPrompt = SYSTEM_PROMPTS[type];
    if (!systemPrompt) {
      return NextResponse.json(
        { success: false, error: `Unknown report type: ${type}` },
        { status: 400 }
      );
    }

    const userContent = existingData
      ? `Metadata:\n${metadata}\n\nExisting data to merge/update:\n${JSON.stringify(existingData, null, 2)}`
      : `Metadata:\n${metadata}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
      temperature: 0.2,
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        { success: false, error: "LLM returned invalid JSON", raw },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: parsed });
  } catch (err) {
    console.error("[AI generate]", err);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
