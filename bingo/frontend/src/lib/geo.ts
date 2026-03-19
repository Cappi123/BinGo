// frontend/src/lib/geo.ts
export type LatLng = { lat: number; lng: number };

// Haversine distance in meters
export function distanceMeters(a: LatLng, b: LatLng): number {
  const R = 6371e3;
  const φ1 = (a.lat * Math.PI) / 180;
  const φ2 = (b.lat * Math.PI) / 180;
  const Δφ = ((b.lat - a.lat) * Math.PI) / 180;
  const Δλ = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

// lightweight LS helpers (mock backend)
export function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function writeLS<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

// Default bin if user didn’t come from map (Prime North Spine Hub)
export const DEFAULT_BIN: { name: string; coords: LatLng } = {
  name: "Prime North Spine Hub",
  coords: { lat: 1.34843, lng: 103.68303 },
};

// keys used across pages
export const LS_KEYS = {
  logs: "bingo.logs",
  pointsMonthly: "bingo.points.month",
  pointsYearly: "bingo.points.year",
  pointsAll: "bingo.points.all",
  lastValidatedBin: "bingo.lastValidatedBin", // {name, coords}
};
