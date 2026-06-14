// ============================================================
// API Route: POST /api/documents
// Agent 2: Document Gap Analysis
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { analyzeDocumentGaps } from "@/lib/agents/documents";
import { FALLBACK_DOC_GAP } from "@/lib/fallback";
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
      const gaps = await analyzeDocumentGaps(profile, scheme);
      return NextResponse.json({
        success: true,
        data: gaps,
        agentName: "Document Gap Agent",
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error("Agent 2 error, using fallback:", errorMessage);

      // Simple fallback: compare lists directly
      const held = profile.documents.map((d) => d.toLowerCase());
      const missing = scheme.required_documents.filter(
        (doc) => !held.some((h) => doc.toLowerCase().includes(h.toLowerCase()) || h.includes(doc.toLowerCase()))
      );
      const heldDocs = scheme.required_documents.filter(
        (doc) => held.some((h) => doc.toLowerCase().includes(h.toLowerCase()) || h.includes(doc.toLowerCase()))
      );

      const fallbackGap = {
        schemeId: scheme.id,
        schemeName: scheme.name,
        missingDocuments: missing.map((doc) => ({
          document: doc,
          issuingAuthority: `Local Government Office, ${profile.district}`,
          processingTime: "7-15 working days",
          actionableStep: `Visit your local Tehsildar office or apply through your state's e-district portal to obtain ${doc}.`,
        })),
        heldDocuments: heldDocs,
      };

      return NextResponse.json({
        success: true,
        data: schemeId === "pm-kisan" ? FALLBACK_DOC_GAP : fallbackGap,
        agentName: "Document Gap Agent",
        fallback: true,
      });
    }
  } catch (error) {
    console.error("Documents API error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
