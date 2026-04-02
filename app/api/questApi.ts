import { supabase } from "./supabase";
import { API_BASE_URL } from "../constants";
import { Quest, AvailableProcess } from "../types";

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

export const questApi = {
  generate: (input: string) =>
    apiFetch<Quest>("/quests/generate", {
      method: "POST",
      body: JSON.stringify({ input }),
    }),

  list: () => apiFetch<Quest[]>("/quests"),

  get: (id: string) => apiFetch<Quest>(`/quests/${id}`),

  available: () => apiFetch<AvailableProcess[]>("/quests/available"),

  delete: (id: string) =>
    apiFetch<void>(`/quests/${id}`, { method: "DELETE" }),
};
