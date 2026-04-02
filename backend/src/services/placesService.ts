import axios from "axios";

const PLACES_BASE = "https://maps.googleapis.com/maps/api/place";

export interface NearbyPlace {
  place_id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  rating?: number;
  opening_hours?: { open_now: boolean; weekday_text?: string[] };
  distance_meters?: number;
}

export async function findNearbyOffices(
  query: string,
  lat: number,
  lng: number,
  radiusMeters = 10000
): Promise<NearbyPlace[]> {
  const key = process.env.GOOGLE_PLACES_API_KEY;

  const response = await axios.get(`${PLACES_BASE}/textsearch/json`, {
    params: {
      query,
      location: `${lat},${lng}`,
      radius: radiusMeters,
      key,
    },
  });

  const results = response.data.results || [];

  return results.slice(0, 5).map((r: any) => ({
    place_id: r.place_id,
    name: r.name,
    address: r.formatted_address,
    lat: r.geometry.location.lat,
    lng: r.geometry.location.lng,
    rating: r.rating,
    opening_hours: r.opening_hours,
  }));
}

export async function getPlaceDetails(placeId: string): Promise<NearbyPlace | null> {
  const key = process.env.GOOGLE_PLACES_API_KEY;

  const response = await axios.get(`${PLACES_BASE}/details/json`, {
    params: {
      place_id: placeId,
      fields: "name,formatted_address,geometry,rating,opening_hours,formatted_phone_number",
      key,
    },
  });

  const result = response.data.result;
  if (!result) return null;

  return {
    place_id: placeId,
    name: result.name,
    address: result.formatted_address,
    lat: result.geometry.location.lat,
    lng: result.geometry.location.lng,
    rating: result.rating,
    opening_hours: result.opening_hours,
  };
}
