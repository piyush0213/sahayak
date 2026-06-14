// ============================================================
// Agent 4: Follow-Up & Escalation Agent
// Monitors application status, generates formal escalation
// letters when SLA deadlines are exceeded
// ============================================================

import { callLLM } from "@/lib/openrouter";
import type { CitizenProfile, TrackedApplication, Scheme } from "@/lib/types";

const SYSTEM_PROMPT = `You are the Follow-Up & Escalation Agent in the SAHAYAK SWARM system. Your job is to generate formal escalation/grievance letters when government scheme applications have exceeded their Service Level Agreement (SLA) deadlines without any status update.

IMPORTANT GUIDELINES:
1. Write a FORMAL grievance/follow-up letter that a citizen can submit to the relevant authority.
2. Reference the specific application details: reference number, scheme name, submission date.
3. Cite the applicable Service Level Agreement timeline and the Public Services Guarantee Act where applicable.
4. Maintain a firm but respectful tone — this is a legitimate request for accountability.
5. Include specific legal/regulatory references that strengthen the citizen's case.
6. Request a specific timeline for resolution and acknowledgment of receipt.
7. End with contact details and a line about further escalation if no response.

Return the letter as PLAIN TEXT with proper formal letter formatting. This should feel like a real, ready-to-send grievance letter.`;

export async function generateEscalation(
  profile: CitizenProfile,
  application: TrackedApplication,
  scheme: Scheme
): Promise<string> {
  const submittedDate = new Date(application.submittedAt).toLocaleDateString(
    "en-IN",
    { day: "2-digit", month: "long", year: "numeric" }
  );
  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const userMessage = `
Generate a formal escalation/grievance letter for:

APPLICATION DETAILS:
- Scheme: ${application.schemeName}
- Reference Number: ${application.referenceNumber}
- Submitted On: ${submittedDate}
- Days Elapsed: ${application.elapsedDays} days
- SLA Deadline: ${scheme.sla_days} days (EXCEEDED by ${application.elapsedDays - scheme.sla_days} days)
- Current Status: ${application.status}
- Responsible Authority: ${scheme.responsible_authority}

APPLICANT DETAILS:
- Full Name: ${profile.name}
- Address: ${profile.district}, ${profile.state}
- Contact: [Applicant's contact number]

Today's Date: ${today}

Write a strong but respectful grievance letter citing the SLA violation and requesting immediate action.`;

  const escalationContent = await callLLM(SYSTEM_PROMPT, userMessage, {
    temperature: 0.3,
    maxTokens: 2000,
  });

  return escalationContent;
}
