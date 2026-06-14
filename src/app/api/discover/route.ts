// ============================================================
// API Route: POST /api/discover
// Agent 1: Eligibility Discovery
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { discoverEligibility } from "@/lib/agents/eligibility";
import { FALLBACK_ELIGIBILITY } from "@/lib/fallback";
import schemes from "@/data/schemes.json";
import type { CitizenProfile, Scheme } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const profile: CitizenProfile = body.profile;

    if (!profile) {
      return NextResponse.json(
        { success: false, error: "Profile is required" },
        { status: 400 }
      );
    }

    try {
      const eligibleSchemes = await discoverEligibility(
        profile,
        schemes as Scheme[]
      );
      return NextResponse.json({
        success: true,
        data: eligibleSchemes,
        agentName: "Eligibility Discovery Agent",
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error("Agent 1 error, using fallback:", errorMessage);

      // Fallback to cached responses
      return NextResponse.json({
        success: true,
        data: FALLBACK_ELIGIBILITY,
        agentName: "Eligibility Discovery Agent",
        fallback: true,
      });
    }
  } catch (error) {
    console.error("Discover API error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
