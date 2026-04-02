import { supabase } from "./supabase";
import { API_BASE_URL } from "../constants";
import { NearbyPlace } from "../types";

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

export const locationsApi = {
  nearby: (query: string, lat: number, lng: number, radius?: number) => {
    const params = new URLSearchParams({
      q: query,
      lat: String(lat),
      lng: String(lng),
      ...(radius ? { radius: String(radius) } : {}),
    });
    return apiFetch<NearbyPlace[]>(`/locations/nearby?${params}`);
  },

  placeDetails: (placeId: string) =>
    apiFetch<NearbyPlace>(`/locations/place/${placeId}`),
};
