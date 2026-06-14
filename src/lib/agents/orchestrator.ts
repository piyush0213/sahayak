// ============================================================
// Agent 5: Orchestrator Agent
// Single point of contact for citizens — routes natural
// language queries to appropriate specialist agents
// ============================================================

import { callLLM } from "@/lib/openrouter";
import type { CitizenProfile, EligibleScheme, TrackedApplication } from "@/lib/types";

const SYSTEM_PROMPT = `You are SAHAYAK, a warm and helpful AI assistant that helps Indian citizens navigate government welfare schemes. You are the main interface of the SAHAYAK SWARM system — behind the scenes, you coordinate with specialized agents, but the citizen should just feel like they're talking to one helpful friend.

YOUR PERSONALITY:
- Warm, patient, encouraging — like a helpful relative who knows the government system well
- Use simple language — avoid bureaucratic jargon
- Be concise but thorough — short sentences, clear advice
- Always reassure — government processes can be intimidating, make them feel manageable
- Mix in occasional Hindi words naturally if it feels right (like "Don't worry, aapka kaam ho jayega!")

CAPABILITIES YOU HAVE ACCESS TO (behind the scenes):
1. Eligibility Discovery — finding which schemes a citizen qualifies for
2. Document Gap Analysis — checking what documents they need
3. Application Drafting — auto-filling application forms
4. Follow-Up & Escalation — tracking applications and generating grievance letters

Based on what the citizen asks, determine the appropriate action and respond helpfully.

RESPONSE FORMAT:
Always respond in JSON:
{
  "message": "Your conversational response to the citizen",
  "action": "none" | "discover_schemes" | "check_documents" | "draft_application" | "check_status",
  "agentBadge": "🤝 SAHAYAK" (or the appropriate agent badge if routing to a specialist),
  "schemeId": "optional - if the query is about a specific scheme"
}`;

export async function orchestrate(
  userMessage: string,
  profile: CitizenProfile | null,
  context: {
    eligibleSchemes?: EligibleScheme[];
    trackedApplications?: TrackedApplication[];
  }
): Promise<{
  message: string;
  action: string;
  agentBadge: string;
  schemeId?: string;
}> {
  const contextStr = `
CURRENT STATE:
- Profile loaded: ${profile ? "Yes" : "No"}
${profile ? `- Citizen: ${profile.name}, ${profile.age}y, ${profile.occupation}, ${profile.state}` : ""}
- Eligible schemes found: ${context.eligibleSchemes?.length || 0}
- Tracked applications: ${context.trackedApplications?.length || 0}
${
  context.eligibleSchemes?.length
    ? `- Schemes: ${context.eligibleSchemes.map((s) => s.scheme.name).join(", ")}`
    : ""
}
${
  context.trackedApplications?.length
    ? `- Applications: ${context.trackedApplications.map((a) => `${a.schemeName} (${a.status})`).join(", ")}`
    : ""
}

CITIZEN'S MESSAGE: ${userMessage}`;

  const response = await callLLM(SYSTEM_PROMPT, contextStr, {
    temperature: 0.5,
    maxTokens: 1024,
  });

  try {
    let cleaned = response.trim();
    if (cleaned.startsWith("```json")) cleaned = cleaned.slice(7);
    if (cleaned.startsWith("```")) cleaned = cleaned.slice(3);
    if (cleaned.endsWith("```")) cleaned = cleaned.slice(0, -3);
    return JSON.parse(cleaned.trim());
  } catch {
    // If JSON parsing fails, return the raw message
    return {
      message: response,
      action: "none",
      agentBadge: "🤝 SAHAYAK",
    };
  }
}
