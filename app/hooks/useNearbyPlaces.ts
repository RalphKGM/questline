import { useState, useCallback } from "react";
import { locationsApi } from "../api/locationsApi";
import { NearbyPlace } from "../types";

export function useNearbyPlaces() {
  const [places, setPlaces] = useState<NearbyPlace[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (query: string, lat: number, lng: number) => {
    setLoading(true);
    setError(null);
    try {
      const results = await locationsApi.nearby(query, lat, lng);
      setPlaces(results);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setPlaces([]);
    setError(null);
  }, []);

  return { places, loading, error, search, reset };
}
