import { supabase } from "./supabase";
import { API_BASE_URL } from "../constants";
import { UserProgress } from "../types";

async function getAuthHeader() {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Not authenticated");
  return { Authorization: `Bearer ${token}` };
}

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = await getAuthHeader();
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...headers, ...options.headers },
  });
  const json = await res.json();
  if (!json.success) throw new Error(json.error || "API error");
  return json.data as T;
}

export interface CompleteStepResult {
  completed_step_id: string;
  next_step_id: string | null;
  next_chapter_id: string | null;
  is_quest_complete: boolean;
  total_completed: number;
  total_steps: number;
}

export const progressApi = {
  get: (questId: string) =>
    apiFetch<UserProgress>(`/progress/${questId}`),

  completeStep: (questId: string, stepId: string, waitUntil?: string) =>
    apiFetch<CompleteStepResult>(`/progress/${questId}/complete-step`, {
      method: "POST",
      body: JSON.stringify({ step_id: stepId, wait_until: waitUntil }),
    }),
};
