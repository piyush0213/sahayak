// ============================================================
// Fallback Cache — Pre-cached responses for demo resilience
// Used when OPENROUTER_API_KEY is missing or API is down
// ============================================================

import type { EligibleScheme, DocumentGap, DraftedApplication } from "@/lib/types";
import schemes from "@/data/schemes.json";
import type { Scheme } from "@/lib/types";

const allSchemes = schemes as Scheme[];

export const DEMO_PROFILE = {
  id: "demo-ramesh",
  name: "Ramesh Kumar",
  age: 45,
  gender: "male" as const,
  state: "Uttar Pradesh",
  district: "Pratapgarh",
  occupation: "farmer",
  annualIncome: 120000,
  familySize: 4,
  category: "OBC" as const,
  landOwnership: true,
  landAcres: 2,
  documents: ["Aadhaar", "Bank account linked to Aadhaar"],
  createdAt: new Date().toISOString(),
};

export const FALLBACK_ELIGIBILITY: EligibleScheme[] = [
  {
    scheme: allSchemes.find((s) => s.id === "pm-kisan")!,
    matchScore: 5,
    whyEligible:
      "As a small farmer with 2 acres of land, you are fully eligible for PM-Kisan. You'll receive ₹6,000 per year directly in your bank account!",
    urgencyScore: 5,
  },
  {
    scheme: allSchemes.find((s) => s.id === "pmjay")!,
    matchScore: 4,
    whyEligible:
      "With your annual income of ₹1.2 lakh, your family qualifies for Ayushman Bharat — ₹5 lakh free health insurance for your whole family.",
    urgencyScore: 5,
  },
  {
    scheme: allSchemes.find((s) => s.id === "pm-awas-gramin")!,
    matchScore: 4,
    whyEligible:
      "As a farmer from a rural area with income below ₹2 lakh, you may qualify for a pucca house under PM Awas Yojana.",
    urgencyScore: 4,
  },
  {
    scheme: allSchemes.find((s) => s.id === "pmgkay")!,
    matchScore: 5,
    whyEligible:
      "Your family can get 5 kg free foodgrains per person per month — that's 20 kg total for your family of 4!",
    urgencyScore: 5,
  },
  {
    scheme: allSchemes.find((s) => s.id === "pm-ujjwala")!,
    matchScore: 3,
    whyEligible:
      "If your wife doesn't have an LPG connection, she can get a free one under Ujjwala Yojana.",
    urgencyScore: 4,
  },
  {
    scheme: allSchemes.find((s) => s.id === "atal-pension")!,
    matchScore: 4,
    whyEligible:
      "At 45, you still qualify for Atal Pension Yojana — guaranteed pension of up to ₹5,000/month after you turn 60.",
    urgencyScore: 3,
  },
  {
    scheme: allSchemes.find((s) => s.id === "up-kanya-sumangala")!,
    matchScore: 4,
    whyEligible:
      "Being in UP with income below ₹3 lakh, if you have a daughter, she can get ₹15,000 in installments under this special UP scheme!",
    urgencyScore: 4,
  },
  {
    scheme: allSchemes.find((s) => s.id === "pm-mudra")!,
    matchScore: 3,
    whyEligible:
      "If you want to start a side business or need a small loan, MUDRA gives collateral-free loans up to ₹10 lakh.",
    urgencyScore: 3,
  },
].filter((s) => s.scheme);

export const FALLBACK_DOC_GAP: DocumentGap = {
  schemeId: "pm-kisan",
  schemeName: "PM-Kisan Samman Nidhi",
  missingDocuments: [
    {
      document: "Land records (Khatauni/Khasra)",
      issuingAuthority: "Tehsildar Office / Revenue Department, Pratapgarh",
      processingTime: "7-15 working days",
      actionableStep:
        "Visit the Tehsildar Office in Pratapgarh or apply online at upbhulekh.gov.in. You can also request through your local Lekhpal/Patwari.",
    },
  ],
  heldDocuments: ["Aadhaar", "Bank account linked to Aadhaar"],
};

export const FALLBACK_APPLICATION: DraftedApplication = {
  schemeId: "pm-kisan",
  schemeName: "PM-Kisan Samman Nidhi",
  citizenName: "Ramesh Kumar",
  generatedAt: new Date().toISOString(),
  applicationContent: `To,
The District Agriculture Officer,
Department of Agriculture & Farmers Welfare,
District: Pratapgarh, State: Uttar Pradesh

Date: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}

Subject: Application for Registration under Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) Scheme

Respected Sir/Madam,

I, Ramesh Kumar, a resident of District Pratapgarh, Uttar Pradesh, hereby apply for registration under the Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) Scheme. My details are as follows:

APPLICANT DETAILS:
━━━━━━━━━━━━━━━━━━
1. Full Name: Ramesh Kumar
2. Age: 45 years
3. Gender: Male
4. Category: OBC
5. Address: Pratapgarh, Uttar Pradesh
6. Occupation: Farmer
7. Annual Household Income: ₹1,20,000
8. Family Size: 4 members
9. Aadhaar Number: XXXX-XXXX-XXXX
10. Bank Account: Linked to Aadhaar (for DBT)

LAND DETAILS:
━━━━━━━━━━━━━
1. Total Land Owned: 2 acres
2. Type: Agricultural land
3. Land Records: [Attached/To be attached]

DOCUMENTS ENCLOSED:
━━━━━━━━━━━━━━━━━━
1. Copy of Aadhaar Card
2. Bank Account Passbook (first page)
3. Land Records (Khatauni/Khasra) — [To be obtained from Tehsildar]

DECLARATION:
━━━━━━━━━━━
I hereby declare that the information provided above is true and correct to the best of my knowledge. I understand that any false information may lead to cancellation of my registration and recovery of benefits received.

I request you to kindly process my application at the earliest and register me under the PM-KISAN scheme so that I may receive the benefit of ₹6,000 per year as direct cash transfer.

Thanking you,

Yours faithfully,

_____________________
Ramesh Kumar
Date: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}
Place: Pratapgarh, Uttar Pradesh`,
};

export const FALLBACK_ESCALATION = `To,
The District Agriculture Officer,
Department of Agriculture & Farmers Welfare,
District: Pratapgarh, State: Uttar Pradesh

Date: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" })}

Subject: URGENT — Grievance Regarding Delayed Processing of PM-KISAN Application
Reference Number: SAH-2024-PM-KISAN-001

Respected Sir/Madam,

I, Ramesh Kumar, resident of District Pratapgarh, Uttar Pradesh, wish to bring to your urgent attention the inordinate delay in processing my application under the Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) Scheme.

APPLICATION DETAILS:
━━━━━━━━━━━━━━━━━━
• Reference Number: SAH-2024-PM-KISAN-001
• Scheme: PM-Kisan Samman Nidhi
• Date of Submission: [Submission Date]
• Days Elapsed: [X] days
• Stipulated SLA: 30 days
• SLA Exceeded By: [Y] days

As per the Service Level Agreement and the provisions of the Uttar Pradesh Janhit Guarantee Adhiniyam, 2011 (UP Public Service Guarantee Act), applications under PM-KISAN are required to be processed within 30 days of submission. My application has exceeded this timeline without any status update or communication.

I respectfully request:
1. Immediate review and processing of my application
2. Written acknowledgment of this grievance within 7 working days
3. A specific timeline for resolution

If no satisfactory response is received within 15 days of this letter, I shall be compelled to escalate this matter to:
• The State Nodal Officer for PM-KISAN
• The Grievance Redressal Portal (pgportal.gov.in)
• The District Magistrate's office

I trust that you will take prompt action on this matter.

Yours faithfully,

_____________________
Ramesh Kumar
Pratapgarh, Uttar Pradesh
Contact: [Phone Number]`;
