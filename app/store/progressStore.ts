import { create } from "zustand";
import { UserProgress } from "../types";
import { progressApi, CompleteStepResult } from "../api/progressApi";

interface ProgressStore {
  progress: Record<string, UserProgress>;
  isLoading: boolean;
  error: string | null;

  fetchProgress: (questId: string) => Promise<void>;
  completeStep: (questId: string, stepId: string, waitUntil?: string) => Promise<CompleteStepResult>;
  clearError: () => void;
}

export const useProgressStore = create<ProgressStore>((set, get) => ({
  progress: {},
  isLoading: false,
  error: null,

  fetchProgress: async (questId: string) => {
    set({ isLoading: true, error: null });
    try {
      const progress = await progressApi.get(questId);
      set((state) => ({
        progress: { ...state.progress, [questId]: progress },
        isLoading: false,
      }));
    } catch (e: any) {
      set({ error: e.message, isLoading: false });
    }
  },

  completeStep: async (questId: string, stepId: string, waitUntil?: string) => {
    set({ error: null });
    try {
      const result = await progressApi.completeStep(questId, stepId, waitUntil);
      await get().fetchProgress(questId);
      return result;
    } catch (e: any) {
      set({ error: e.message });
      throw e;
    }
  },

  clearError: () => set({ error: null }),
}));
