import { useQuery } from "@tanstack/react-query";
import { useMap } from "react-leaflet";
import { binsInBoundsQuery, nearbyBinsQuery } from "../queries/bins";
import type { BinsBboxArgs, NearbyBins } from "../types";
import CONSTANTS from "../constants";
import type { LatLng } from "../geo";
import { useEffect, useRef, useState } from "react";

export function useNearbyBins(
  userLoc: LatLng | null,
  radiusMeters = CONSTANTS.MAX_DISTANCE_M, 
  pageSize = 10,
  pageNumber = 0,
): ReturnType<typeof useQuery<NearbyBins>> {
  return useQuery(nearbyBinsQuery(userLoc, radiusMeters, pageSize, pageNumber));
}

export function useBinsInBounds(
  bounds: BinsBboxArgs | null,
  userLoc: LatLng | null
): ReturnType<typeof useQuery<NearbyBins>> {
  return useQuery(binsInBoundsQuery(bounds!, userLoc));
}

export function extractBounds(map: ReturnType<typeof useMap>): BinsBboxArgs {
  const bounds = map.getBounds();
  return {
    min_lat: bounds.getSouth(),
    min_long: bounds.getWest(),
    max_lat: bounds.getNorth(),
    max_long: bounds.getEast(),
  };
}

export function useBinsInView(debounceMs = 300, userLoc: LatLng | null) {
  const map = useMap();
  const [bounds, setBounds] = useState<ReturnType<typeof extractBounds> | null>(
    null
  );
  const debounceRef = useRef<number | null>(null);

  // Listen for map changes
  useEffect(() => {
    const updateBounds = () => {
      const newBounds = extractBounds(map);
      setBounds((old) => {
        // optional: prevent updates if bounds barely changed
        const delta = Math.abs(newBounds.min_lat - (old?.min_lat ?? 0));
        return delta > 0.0001 ? newBounds : old;
      });
    };

    // Debounced wrapper
    const scheduleUpdate = () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = window.setTimeout(updateBounds, debounceMs);
    };

    // Attach events
    map.on("moveend", scheduleUpdate);
    map.on("zoomend", scheduleUpdate);

    // Fire immediately on mount
    updateBounds();

    return () => {
      map.off("moveend", scheduleUpdate);
      map.off("zoomend", scheduleUpdate);
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [map, debounceMs]);

  const query = useBinsInBounds(bounds, userLoc);

  return {
    ...query,
    bounds
  };
}
