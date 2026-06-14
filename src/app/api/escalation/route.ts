// ============================================================
// API Route: POST /api/escalation
// Agent 4: Follow-Up & Escalation
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { generateEscalation } from "@/lib/agents/escalation";
import { FALLBACK_ESCALATION } from "@/lib/fallback";
import schemes from "@/data/schemes.json";
import type { CitizenProfile, TrackedApplication, Scheme } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const profile: CitizenProfile = body.profile;
    const application: TrackedApplication = body.application;

    if (!profile || !application) {
      return NextResponse.json(
        { success: false, error: "Profile and application are required" },
        { status: 400 }
      );
    }

    const scheme = (schemes as Scheme[]).find(
      (s) => s.id === application.schemeId
    );
    if (!scheme) {
      return NextResponse.json(
        { success: false, error: "Scheme not found" },
        { status: 404 }
      );
    }

    try {
      const escalationContent = await generateEscalation(
        profile,
        application,
        scheme
      );
      return NextResponse.json({
        success: true,
        data: {
          escalationContent,
          updatedApplication: {
            ...application,
            status: "escalated" as const,
            escalationGenerated: true,
            escalationContent,
          },
        },
        agentName: "Follow-Up & Escalation Agent",
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error("Agent 4 error, using fallback:", errorMessage);

      return NextResponse.json({
        success: true,
        data: {
          escalationContent: FALLBACK_ESCALATION,
          updatedApplication: {
            ...application,
            status: "escalated" as const,
            escalationGenerated: true,
            escalationContent: FALLBACK_ESCALATION,
          },
        },
        agentName: "Follow-Up & Escalation Agent",
        fallback: true,
      });
    }
  } catch (error) {
    console.error("Escalation API error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
