// ============================================================
// API Route: POST /api/draft
// Agent 3: Application Drafting
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { draftApplication } from "@/lib/agents/application";
import { FALLBACK_APPLICATION } from "@/lib/fallback";
import schemes from "@/data/schemes.json";
import type { CitizenProfile, Scheme } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const profile: CitizenProfile = body.profile;
    const schemeId: string = body.schemeId;

    if (!profile || !schemeId) {
      return NextResponse.json(
        { success: false, error: "Profile and schemeId are required" },
        { status: 400 }
      );
    }

    const scheme = (schemes as Scheme[]).find((s) => s.id === schemeId);
    if (!scheme) {
      return NextResponse.json(
        { success: false, error: "Scheme not found" },
        { status: 404 }
      );
    }

    try {
      const draft = await draftApplication(profile, scheme);
      return NextResponse.json({
        success: true,
        data: draft,
        agentName: "Application Drafting Agent",
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error("Agent 3 error, using fallback:", errorMessage);

      return NextResponse.json({
        success: true,
        data: {
          ...FALLBACK_APPLICATION,
          schemeId: scheme.id,
          schemeName: scheme.name,
          citizenName: profile.name,
        },
        agentName: "Application Drafting Agent",
        fallback: true,
      });
    }
  } catch (error) {
    console.error("Draft API error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
