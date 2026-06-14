// ============================================================
// Agent 3: Application Drafting Agent
// Auto-generates filled application forms using citizen
// profile data and scheme-specific templates
// ============================================================

import { callLLM } from "@/lib/openrouter";
import type { CitizenProfile, DraftedApplication, Scheme } from "@/lib/types";

const SYSTEM_PROMPT = `You are the Application Drafting Agent in the SAHAYAK SWARM system. Your job is to generate a complete, ready-to-submit application form for a specific government scheme, pre-filled with the citizen's personal data.

IMPORTANT GUIDELINES:
1. Generate a FORMAL application letter/form in a standard Indian government application format.
2. Include all standard sections: Subject line, applicant details, scheme-specific declarations, document list, and undertaking.
3. Use proper formal English suitable for government correspondence.
4. Include today's date, the correct addressing authority, and all relevant reference details.
5. The application should feel COMPLETE — like the citizen just needs to print, sign, and submit.
6. End with a standard declaration/undertaking that the information provided is true.

Return the application as a PLAIN TEXT formatted document (not JSON). Use proper spacing, line breaks, and formatting that would look good when printed or converted to PDF. Use clear section headers.

Start with "To," followed by the authority, then the subject line, then the body.`;

export async function draftApplication(
  profile: CitizenProfile,
  scheme: Scheme
): Promise<DraftedApplication> {
  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const userMessage = `
Generate a complete, formal application form for the following scheme:

SCHEME DETAILS:
- Name: ${scheme.name}
- Benefit: ${scheme.benefit}
- Required Documents: ${scheme.required_documents.join(", ")}
- Application Process: ${scheme.application_process}
- Responsible Authority: ${scheme.responsible_authority}

APPLICANT DETAILS:
- Full Name: ${profile.name}
- Age: ${profile.age}
- Gender: ${profile.gender}
- Father's/Guardian's Name: [To be filled by applicant]
- Address: ${profile.district}, ${profile.state}
- Occupation: ${profile.occupation}
- Annual Household Income: ₹${profile.annualIncome.toLocaleString("en-IN")}
- Category: ${profile.category}
- Family Size: ${profile.familySize}
- Land Ownership: ${profile.landOwnership ? `Yes, ${profile.landAcres} acres` : "No"}
- Aadhaar: [XXXX-XXXX-${Math.floor(1000 + Math.random() * 9000)}]
- Documents Available: ${profile.documents.join(", ")}

Today's Date: ${today}

Draft a complete, ready-to-sign application.`;

  const applicationContent = await callLLM(SYSTEM_PROMPT, userMessage, {
    temperature: 0.3,
    maxTokens: 3000,
  });

  return {
    schemeId: scheme.id,
    schemeName: scheme.name,
    applicationContent,
    citizenName: profile.name,
    generatedAt: new Date().toISOString(),
  };
}
