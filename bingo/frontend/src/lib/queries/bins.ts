import supabase from "../../supabaseClient";
import type { NearbyBins, BinsBboxArgs } from "../types";
import CONSTANTS from "../constants";
import type { LatLng } from "../geo";

export async function fetchNearbyBins(
  lat: number,
  lng: number,
  radiusMeters: number = 500,
  pageSize: number = 10,
  pageNumber: number = 0,
): Promise<NearbyBins> {
  try {
    const { data, error } = await supabase.rpc("nearby_bins_paged", {
      in_lat: lat,
      in_long: lng,
      max_distance_m: radiusMeters,
      page_size: pageSize,
      page_number: pageNumber,
    });
    console.log(data)

    if (error) throw error;
    return data as NearbyBins;
  } catch (err) {
    console.error("Failed to fetch nearby bins:", err);
    return [] as NearbyBins;
  }
}

export async function fetchBinSuggestions(query: string) {
  if (!query || query.trim().length < 2) return [];

  try {
    const { data, error } = await supabase
      .from("bins_bin") // 
      .select("id, name, address_building_name, address_street_name, latitude, longitude")
      .or(`name.ilike.%${query}%,address_building_name.ilike.%${query}%,address_street_name.ilike.%${query}%`)
      .limit(10);

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error("Failed to fetch bin suggestions:", err);
    return [];
  }
}

export async function searchBinsByName(query: string, limit = 5) {
  if (!query || query.trim() === "") return [];

  try {
    const { data, error } = await supabase
      .from("bins_bin")
      .select("id, name, latitude, longitude, address_building_name, address_street_name")
      .ilike("name", `%${query}%`)
      .limit(limit);

    if (error) throw error;
    return data;
  } catch (err) {
    console.error("Failed to fetch search results:", err);
    return [];
  }
}

export const nearbyBinsQuery = (
  userLoc: LatLng | null,
  radiusMeters = CONSTANTS.MAX_DISTANCE_M,
  pageSize = 10,
  pageNumber = 0,
) => ({
  queryKey: ["nearbyBins", userLoc?.lat, userLoc?.lng, radiusMeters, pageSize, pageNumber],
  queryFn: () => fetchNearbyBins(userLoc!.lat, userLoc!.lng, radiusMeters, pageSize, pageNumber),
  enabled: !!userLoc,
  staleTime: 60_000, // 1 minute
});

export async function fetchBinsInBounds(bounds: BinsBboxArgs, userLoc: LatLng | null): Promise<NearbyBins> {
  try {
    const { data, error } = await supabase.rpc("bins_in_bbox", { ...bounds, user_lat: userLoc?.lat, user_long: userLoc?.lng });
    if (error) throw error;
    return data as NearbyBins;
  } catch (err) {
    console.error("Failed to fetch bins in bounds:", err);
    return [] as NearbyBins;
  }
}

export const binsInBoundsQuery = (bounds: BinsBboxArgs, userLoc: LatLng | null) => ({
  queryKey: ["binsInBounds", bounds, userLoc],
  queryFn: () => fetchBinsInBounds(bounds, userLoc),
  enabled: bounds !== null,
  staleTime: 1 * 60 * 1000, // 1 minute
});
