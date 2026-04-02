import { create } from "zustand";
import { Quest, AvailableProcess } from "../types";
import { questApi } from "../api/questApi";

interface QuestStore {
  quests: Quest[];
  activeQuest: Quest | null;
  availableProcesses: AvailableProcess[];
  isLoading: boolean;
  isGenerating: boolean;
  error: string | null;

  fetchQuests: () => Promise<void>;
  fetchAvailable: () => Promise<void>;
  generateQuest: (input: string) => Promise<Quest>;
  setActiveQuest: (quest: Quest | null) => void;
  refreshQuest: (id: string) => Promise<void>;
  deleteQuest: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useQuestStore = create<QuestStore>((set, get) => ({
  quests: [],
  activeQuest: null,
  availableProcesses: [],
  isLoading: false,
  isGenerating: false,
  error: null,

  fetchQuests: async () => {
    set({ isLoading: true, error: null });
    try {
      const quests = await questApi.list();
      set({ quests, isLoading: false });
    } catch (e: any) {
      set({ error: e.message, isLoading: false });
    }
  },

  fetchAvailable: async () => {
    try {
      const availableProcesses = await questApi.available();
      set({ availableProcesses });
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  generateQuest: async (input: string) => {
    set({ isGenerating: true, error: null });
    try {
      const quest = await questApi.generate(input);
      set((state) => ({
        quests: [quest, ...state.quests],
        isGenerating: false,
      }));
      return quest;
    } catch (e: any) {
      set({ error: e.message, isGenerating: false });
      throw e;
    }
  },

  setActiveQuest: (quest) => set({ activeQuest: quest }),

  refreshQuest: async (id: string) => {
    try {
      const quest = await questApi.get(id);
      set((state) => ({
        quests: state.quests.map((q) => (q.id === id ? quest : q)),
        activeQuest: state.activeQuest?.id === id ? quest : state.activeQuest,
      }));
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  deleteQuest: async (id: string) => {
    try {
      await questApi.delete(id);
      set((state) => ({
        quests: state.quests.filter((q) => q.id !== id),
        activeQuest: state.activeQuest?.id === id ? null : state.activeQuest,
      }));
    } catch (e: any) {
      set({ error: e.message });
    }
  },

  clearError: () => set({ error: null }),
}));
