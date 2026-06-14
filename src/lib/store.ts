// ============================================================
// Zustand State Store — Client-side state management
// ============================================================

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  CitizenProfile,
  EligibleScheme,
  DocumentGap,
  DraftedApplication,
  TrackedApplication,
  ChatMessage,
} from "./types";

interface AppState {
  // Citizen profile
  profile: CitizenProfile | null;
  setProfile: (profile: CitizenProfile) => void;

  // Eligible schemes (Agent 1 output)
  eligibleSchemes: EligibleScheme[];
  setEligibleSchemes: (schemes: EligibleScheme[]) => void;

  // Document gaps (Agent 2 output)
  documentGaps: DocumentGap[];
  addDocumentGap: (gap: DocumentGap) => void;

  // Drafted applications (Agent 3 output)
  draftedApplications: DraftedApplication[];
  addDraftedApplication: (draft: DraftedApplication) => void;

  // Tracked applications (Agent 4 input)
  trackedApplications: TrackedApplication[];
  addTrackedApplication: (app: TrackedApplication) => void;
  updateTrackedApplication: (id: string, updates: Partial<TrackedApplication>) => void;

  // Chat history (Agent 5)
  chatHistory: ChatMessage[];
  addChatMessage: (msg: ChatMessage) => void;

  // Loading states
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
  loadingAgent: string;
  setLoadingAgent: (agent: string) => void;

  // Active tab
  activeTab: string;
  setActiveTab: (tab: string) => void;

  // Reset
  reset: () => void;
}

const initialState = {
  profile: null,
  eligibleSchemes: [],
  documentGaps: [],
  draftedApplications: [],
  trackedApplications: [],
  chatHistory: [],
  isLoading: false,
  loadingAgent: "",
  activeTab: "schemes",
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      ...initialState,

      setProfile: (profile) => set({ profile }),
      setEligibleSchemes: (schemes) => set({ eligibleSchemes: schemes }),

      addDocumentGap: (gap) =>
        set((state) => ({
          documentGaps: [
            ...state.documentGaps.filter((g) => g.schemeId !== gap.schemeId),
            gap,
          ],
        })),

      addDraftedApplication: (draft) =>
        set((state) => ({
          draftedApplications: [
            ...state.draftedApplications.filter(
              (d) => d.schemeId !== draft.schemeId
            ),
            draft,
          ],
        })),

      addTrackedApplication: (app) =>
        set((state) => ({
          trackedApplications: [...state.trackedApplications, app],
        })),

      updateTrackedApplication: (id, updates) =>
        set((state) => ({
          trackedApplications: state.trackedApplications.map((app) =>
            app.id === id ? { ...app, ...updates } : app
          ),
        })),

      addChatMessage: (msg) =>
        set((state) => ({
          chatHistory: [...state.chatHistory, msg],
        })),

      setLoading: (loading) => set({ isLoading: loading }),
      setLoadingAgent: (agent) => set({ loadingAgent: agent }),
      setActiveTab: (tab) => set({ activeTab: tab }),

      reset: () => set(initialState),
    }),
    {
      name: "sahayak-swarm-store",
    }
  )
);
