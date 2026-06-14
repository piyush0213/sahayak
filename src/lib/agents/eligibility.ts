// ============================================================
// Agent 1: Eligibility Discovery Agent
// Cross-references citizen profile against scheme database
// using LLM reasoning for nuanced eligibility matching
// ============================================================

import { callLLM, parseJSONResponse } from "@/lib/openrouter";
import type { CitizenProfile, EligibleScheme, Scheme } from "@/lib/types";

const SYSTEM_PROMPT = `You are the Eligibility Discovery Agent in the SAHAYAK SWARM system. Your job is to carefully analyze a citizen's profile against a database of Indian government welfare schemes and determine which schemes they are eligible for.

IMPORTANT GUIDELINES:
1. Evaluate each scheme's eligibility criteria against the citizen's profile with nuanced reasoning — not just simple if-else matching.
2. Consider edge cases: "small/marginal farmer" means less than 2 hectares (≈5 acres), "BPL family" typically means income below ₹2 lakh/year.
3. For state-level schemes, only include them if the citizen's state matches.
4. Rank schemes by a combination of: monetary benefit value, urgency/need, and likelihood of approval.
5. Surface at least 2-3 lesser-known state-level schemes alongside well-known central schemes when applicable.
6. Provide a brief, warm "why you qualify" explanation for each scheme in simple language.

You MUST respond with ONLY a valid JSON array. No explanations outside the JSON. Each element must have:
{
  "schemeId": "string",
  "matchScore": number (1-5),
  "whyEligible": "string (1-2 sentences, warm and encouraging tone)",
  "urgencyScore": number (1-5)
}`;

export async function discoverEligibility(
  profile: CitizenProfile,
  schemes: Scheme[]
): Promise<EligibleScheme[]> {
  const userMessage = `
CITIZEN PROFILE:
- Name: ${profile.name}
- Age: ${profile.age}
- Gender: ${profile.gender}
- State: ${profile.state}
- District: ${profile.district}
- Occupation: ${profile.occupation}
- Annual Household Income: ₹${profile.annualIncome.toLocaleString("en-IN")}
- Family Size: ${profile.familySize}
- Category: ${profile.category}
- Land Ownership: ${profile.landOwnership ? `Yes, ${profile.landAcres} acres` : "No"}
- Documents Held: ${profile.documents.join(", ") || "None"}

SCHEME DATABASE:
${JSON.stringify(schemes, null, 2)}

Analyze this citizen's eligibility for EACH scheme and return ONLY the ones they are likely eligible for, ranked by urgency and impact.`;

  const response = await callLLM(SYSTEM_PROMPT, userMessage, {
    temperature: 0.2,
    maxTokens: 4096,
  });

  const results = parseJSONResponse<
    {
      schemeId: string;
      matchScore: number;
      whyEligible: string;
      urgencyScore: number;
    }[]
  >(response);

  // Map results back to full scheme data
  const eligibleSchemes: EligibleScheme[] = results
    .map((result) => {
      const scheme = schemes.find((s) => s.id === result.schemeId);
      if (!scheme) return null;
      return {
        scheme,
        matchScore: result.matchScore,
        whyEligible: result.whyEligible,
        urgencyScore: result.urgencyScore,
      };
    })
    .filter((s): s is EligibleScheme => s !== null)
    .sort((a, b) => b.urgencyScore - a.urgencyScore);

  return eligibleSchemes;
}
