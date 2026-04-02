import { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Linking,
  Platform,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { Feather } from "@expo/vector-icons";
import { useLocation } from "../hooks/useLocation";
import { useNearbyPlaces } from "../hooks/useNearbyPlaces";
import { NearbyPlace } from "../types";
import { COLORS } from "../constants";

interface Props {
  query: string;
  onDone: () => void;
}

export function MapStep({ query, onDone }: Props) {
  const { lat, lng, loading: locationLoading } = useLocation();
  const { places, loading: placesLoading, search } = useNearbyPlaces();
  const [selected, setSelected] = useState<NearbyPlace | null>(null);

  useEffect(() => {
    if (lat && lng) search(query, lat, lng);
  }, [lat, lng, query]);

  const openDirections = (place: NearbyPlace) => {
    const url = Platform.select({
      ios: `maps:?daddr=${place.lat},${place.lng}`,
      android: `geo:${place.lat},${place.lng}?q=${encodeURIComponent(place.name)}`,
    });
    if (url) Linking.openURL(url);
  };

  if (locationLoading || placesLoading) {
    return (
      <View style={styles.loadingBox}>
        <ActivityIndicator color={COLORS.teal} />
        <Text style={styles.loadingText}>Finding nearby offices...</Text>
      </View>
    );
  }

  if (!lat || !lng) {
    return (
      <View style={styles.errorBox}>
        <Text style={styles.errorText}>Location access required to find nearby offices.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{ latitude: lat, longitude: lng, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
        showsUserLocation
      >
        {places.map((place) => (
          <Marker
            key={place.place_id}
            coordinate={{ latitude: place.lat, longitude: place.lng }}
            title={place.name}
            description={place.address}
            pinColor={selected?.place_id === place.place_id ? COLORS.gold : COLORS.teal}
            onPress={() => setSelected(place)}
          />
        ))}
      </MapView>

      <FlatList
        data={places}
        keyExtractor={(item) => item.place_id}
        style={styles.list}
        contentContainerStyle={{ padding: 12, gap: 8 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.placeCard, selected?.place_id === item.place_id && styles.selectedCard]}
            onPress={() => setSelected(item)}
            activeOpacity={0.75}
          >
            <View style={styles.placeInfo}>
              <Text style={styles.placeName}>{item.name}</Text>
              <Text style={styles.placeAddr} numberOfLines={1}>{item.address}</Text>
              {item.opening_hours && (
                <Text style={[
                  styles.openStatus,
                  { color: item.opening_hours.open_now ? COLORS.teal : COLORS.red }
                ]}>
                  {item.opening_hours.open_now ? "Open Now" : "Closed"}
                </Text>
              )}
            </View>
            <TouchableOpacity
              style={styles.directionsBtn}
              onPress={() => openDirections(item)}
            >
              <Feather name="navigation" size={14} color={COLORS.teal} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={styles.doneBtn} onPress={onDone} activeOpacity={0.8}>
        <Feather name="check" size={16} color={COLORS.bg} />
        <Text style={styles.doneBtnText}>I've Visited the Office</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 16, borderRadius: 14, overflow: "hidden", borderWidth: 1, borderColor: COLORS.border },
  map: { height: 200, width: "100%" },
  list: { maxHeight: 200, backgroundColor: COLORS.surface },
  loadingBox: { padding: 24, alignItems: "center", gap: 10, backgroundColor: COLORS.surface, borderRadius: 14 },
  loadingText: { color: COLORS.textSecondary, fontSize: 13 },
  errorBox: { padding: 20, backgroundColor: COLORS.surface, borderRadius: 14 },
  errorText: { color: COLORS.textSecondary, fontSize: 13 },
  placeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selectedCard: { borderColor: COLORS.gold },
  placeInfo: { flex: 1 },
  placeName: { fontSize: 13, fontWeight: "600", color: COLORS.textPrimary },
  placeAddr: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  openStatus: { fontSize: 11, fontWeight: "500", marginTop: 3 },
  directionsBtn: {
    padding: 8,
    backgroundColor: COLORS.tealDim,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.teal,
  },
  doneBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.teal,
    padding: 14,
  },
  doneBtnText: { fontSize: 14, fontWeight: "700", color: COLORS.bg },
});
