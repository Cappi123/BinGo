import { useEffect, useState } from "react";
import type { LatLng } from "../geo";

export function useUserLocation() {
  const [userLoc, setUserLoc] = useState<LatLng | null>(null);
  const [denied, setDenied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkPermission() {
      try {
        const status = await navigator.permissions.query({ name: "geolocation" as PermissionName });

        if (status.state === "denied") {
          setDenied(true);
          setUserLoc(null);
          setLoading(false);
          return;
        }

        // Get current position
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setUserLoc({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
            });
            setDenied(false);
            setLoading(false);
          },
          (err) => {
            console.warn("geolocation failed:", err);
            setDenied(true);
            setUserLoc(null);
            setLoading(false);
          },
          { enableHighAccuracy: false, timeout: 10000 }
        );

        // React to future permission changes
        status.onchange = () => {
          if (status.state === "denied") {
            setDenied(true);
            setUserLoc(null);
          } else if (status.state === "granted") {
            setDenied(false);
            navigator.geolocation.getCurrentPosition(
              (pos) =>
                setUserLoc({
                  lat: pos.coords.latitude,
                  lng: pos.coords.longitude,
                })
            );
          }
        };
      } catch (e) {
        console.warn("permissions check failed", e);
        setLoading(false);
      }
    }

    checkPermission();
  }, []);

  return { userLoc, loading, denied };
}
