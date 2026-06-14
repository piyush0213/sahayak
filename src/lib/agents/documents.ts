// ============================================================
// Agent 2: Document Gap Analysis Agent
// Compares required documents per scheme against citizen's
// held documents and provides actionable guidance for gaps
// ============================================================

import { callLLM, parseJSONResponse } from "@/lib/openrouter";
import type { CitizenProfile, DocumentGap, Scheme } from "@/lib/types";

const SYSTEM_PROMPT = `You are the Document Gap Analysis Agent in the SAHAYAK SWARM system. Your job is to compare the documents a citizen currently holds against the documents required for a specific government scheme, and provide genuinely actionable guidance for obtaining any missing documents.

IMPORTANT GUIDELINES:
1. For EACH missing document, provide:
   - The official name of the document
   - The specific government office or portal that issues it
   - Realistic processing time (not generic — be specific, e.g., "3-7 working days" or "15-30 days")
   - A concrete, actionable next step — a real URL, office name, or process the citizen can follow immediately
2. Be specific to the citizen's STATE. Different states have different e-district portals and processes.
3. Your tone should be helpful and reassuring — missing documents shouldn't feel like a dead end.
4. If the citizen has ALL required documents, say so clearly.

You MUST respond with ONLY valid JSON. No explanations outside the JSON:
{
  "schemeId": "string",
  "schemeName": "string",
  "missingDocuments": [
    {
      "document": "string",
      "issuingAuthority": "string", 
      "processingTime": "string",
      "actionableStep": "string"
    }
  ],
  "heldDocuments": ["string"]
}`;

export async function analyzeDocumentGaps(
  profile: CitizenProfile,
  scheme: Scheme
): Promise<DocumentGap> {
  const userMessage = `
CITIZEN PROFILE:
- Name: ${profile.name}
- State: ${profile.state}
- District: ${profile.district}
- Documents Currently Held: ${profile.documents.join(", ") || "None"}

SCHEME TO CHECK:
- Name: ${scheme.name}
- Required Documents: ${scheme.required_documents.join(", ")}
- Application Process: ${scheme.application_process}

Analyze which required documents the citizen already has and which are missing. For each missing document, provide specific, actionable guidance for obtaining it in ${profile.state}.`;

  const response = await callLLM(SYSTEM_PROMPT, userMessage, {
    temperature: 0.2,
    maxTokens: 2048,
  });

  return parseJSONResponse<DocumentGap>(response);
}
