// ============================================================
// SAHAYAK SWARM — Core TypeScript Types
// ============================================================

export interface Scheme {
  id: string;
  name: string;
  level: "central" | "state";
  category: string;
  benefit: string;
  description: string;
  eligibility_criteria: {
    occupation: string[] | null;
    land_ownership: boolean | null;
    max_income: number | null;
    min_age: number | null;
    max_age: number | null;
    category: string[] | null;
    gender: string | null;
    family_size: number | null;
    state: string[] | null;
    other: string;
  };
  required_documents: string[];
  application_process: string;
  sla_days: number;
  responsible_authority: string;
  urgency_score: number;
}

export interface CitizenProfile {
  id: string;
  name: string;
  age: number;
  gender: "male" | "female" | "other";
  state: string;
  district: string;
  occupation: string;
  annualIncome: number;
  familySize: number;
  category: "General" | "SC" | "ST" | "OBC";
  landOwnership: boolean;
  landAcres: number;
  documents: string[];
  createdAt: string;
}

export interface EligibleScheme {
  scheme: Scheme;
  matchScore: number;       // 1-5
  whyEligible: string;      // 1-2 sentence explanation
  urgencyScore: number;     // 1-5
}

export interface DocumentGap {
  schemeId: string;
  schemeName: string;
  missingDocuments: {
    document: string;
    issuingAuthority: string;
    processingTime: string;
    actionableStep: string;
  }[];
  heldDocuments: string[];
}

export interface DraftedApplication {
  schemeId: string;
  schemeName: string;
  applicationContent: string;    // Formatted text content
  citizenName: string;
  generatedAt: string;
}

export interface TrackedApplication {
  id: string;
  schemeId: string;
  schemeName: string;
  referenceNumber: string;
  status: "submitted" | "under_review" | "approved" | "rejected" | "escalated";
  submittedAt: string;
  elapsedDays: number;
  slaDays: number;
  escalationGenerated: boolean;
  escalationContent?: string;
  lastUpdated: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  agentBadge?: string;    // e.g., "🔍 Discovery Agent", "📋 Document Agent"
  timestamp: string;
}

export interface CaseFile {
  citizenProfile: CitizenProfile;
  eligibleSchemes: EligibleScheme[];
  documentGaps: DocumentGap[];
  draftedApplications: DraftedApplication[];
  trackedApplications: TrackedApplication[];
  chatHistory: ChatMessage[];
}

// Agent response types
export interface AgentResponse {
  success: boolean;
  data: unknown;
  agentName: string;
  error?: string;
}

export interface EligibilityResponse extends AgentResponse {
  data: EligibleScheme[];
}

export interface DocumentGapResponse extends AgentResponse {
  data: DocumentGap;
}

export interface DraftResponse extends AgentResponse {
  data: DraftedApplication;
}

export interface EscalationResponse extends AgentResponse {
  data: {
    escalationContent: string;
    updatedApplication: TrackedApplication;
  };
}

export interface ChatResponse extends AgentResponse {
  data: {
    message: string;
    agentBadge: string;
  };
}

// Fallback cache type
export interface FallbackCache {
  eligibility: EligibleScheme[];
  documentGaps: DocumentGap[];
  application: DraftedApplication;
  escalation: string;
}
