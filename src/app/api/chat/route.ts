// ============================================================
// API Route: POST /api/chat
// Agent 5: Orchestrator (Conversational Interface)
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { orchestrate } from "@/lib/agents/orchestrator";
import type { CitizenProfile, EligibleScheme, TrackedApplication } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const message: string = body.message;
    const profile: CitizenProfile | null = body.profile;
    const eligibleSchemes: EligibleScheme[] = body.eligibleSchemes || [];
    const trackedApplications: TrackedApplication[] =
      body.trackedApplications || [];

    if (!message) {
      return NextResponse.json(
        { success: false, error: "Message is required" },
        { status: 400 }
      );
    }

    try {
      const result = await orchestrate(message, profile, {
        eligibleSchemes,
        trackedApplications,
      });

      return NextResponse.json({
        success: true,
        data: result,
        agentName: "Orchestrator Agent",
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error("Agent 5 error, using fallback:", errorMessage);

      // Simple fallback responses
      const lowerMsg = message.toLowerCase();
      let fallbackMessage =
        "Namaste! I'm SAHAYAK, your welfare scheme assistant. I'm having some trouble connecting right now, but I'm here to help. Could you try again in a moment?";
      let action = "none";

      if (
        lowerMsg.includes("scheme") ||
        lowerMsg.includes("eligible") ||
        lowerMsg.includes("yojana")
      ) {
        fallbackMessage =
          "I'd love to help you find eligible schemes! Please make sure your profile is set up first — go to the onboarding page to enter your details, and I'll find the best schemes for you.";
        action = "discover_schemes";
      } else if (
        lowerMsg.includes("document") ||
        lowerMsg.includes("paper") ||
        lowerMsg.includes("kagaz")
      ) {
        fallbackMessage =
          "For document-related queries, please select a scheme from your dashboard and click 'Check Documents'. I'll tell you exactly what you need and where to get it!";
        action = "check_documents";
      } else if (
        lowerMsg.includes("apply") ||
        lowerMsg.includes("application") ||
        lowerMsg.includes("form")
      ) {
        fallbackMessage =
          "To start an application, go to your scheme dashboard and click 'Apply Now' on any scheme. I'll auto-fill the form for you!";
        action = "draft_application";
      } else if (
        lowerMsg.includes("status") ||
        lowerMsg.includes("track") ||
        lowerMsg.includes("follow")
      ) {
        fallbackMessage =
          "Check the 'My Applications' tab to see your application status. You can simulate time passing to see how the follow-up system works!";
        action = "check_status";
      }

      return NextResponse.json({
        success: true,
        data: {
          message: fallbackMessage,
          action,
          agentBadge: "🤝 SAHAYAK",
        },
        agentName: "Orchestrator Agent",
        fallback: true,
      });
    }
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
