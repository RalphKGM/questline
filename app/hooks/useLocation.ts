import { useState, useEffect } from "react";
import * as Location from "expo-location";

interface LocationState {
  lat: number | null;
  lng: number | null;
  error: string | null;
  loading: boolean;
}

export function useLocation() {
  const [state, setState] = useState<LocationState>({
    lat: null,
    lng: null,
    error: null,
    loading: true,
  });

  useEffect(() => {
    let mounted = true;

    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        if (mounted) setState((s) => ({ ...s, error: "Location permission denied", loading: false }));
        return;
      }

      try {
        const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (mounted) {
          setState({
            lat: location.coords.latitude,
            lng: location.coords.longitude,
            error: null,
            loading: false,
          });
        }
      } catch (e: any) {
        if (mounted) setState((s) => ({ ...s, error: e.message, loading: false }));
      }
    })();

    return () => { mounted = false; };
  }, []);

  return state;
}
