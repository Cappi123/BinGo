import { Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { useUserLocation } from "../lib/hooks/userLocation";
import { useBinsInView } from "../lib/hooks";
import { useEffect, useMemo } from "react";

const userIcon = new L.Icon({
  iconUrl:
    "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const binIcon = new L.Icon.Default();

type BinMarkersProps = {
  selectedFilters: string[];
};

export function BinMarkers({ selectedFilters }: BinMarkersProps) {
  const { userLoc } = useUserLocation();

  const {
    data: binsToRender = [],
    isLoading: isLoading,
  } = useBinsInView(300, userLoc);

  const map = useMap();
  useEffect(() => {
    if (userLoc) {
      map.flyTo([userLoc.lat, userLoc.lng], 15, { duration: 0.5 });
    }
  }, [userLoc, map]);

  const filteredBins = useMemo(() => {
    if (!selectedFilters || selectedFilters.length === 0) return binsToRender;

    return binsToRender.filter((bin) =>
      bin.waste_types?.some((type) => selectedFilters.includes(type))
    );
  }, [binsToRender, selectedFilters]);

  return (
    <>
      {userLoc && (
        <>
          <Marker position={userLoc} icon={userIcon}>
            <Popup>You Are Here</Popup>
          </Marker>
        </>
      )}

      {filteredBins.map((bin) => (
        <Marker
          key={bin.id}
          position={[bin.lat, bin.long]}
          icon={binIcon}
        >
        <Popup>
          <strong>{bin.name}</strong>
          <br />
          {userLoc && bin.dist_meters != null && (
            <>Distance: {Math.round(bin.dist_meters)} m</>
          )}
        </Popup>

        </Marker>
      ))}

      {isLoading && (
        <div
          style={{
            position: "absolute",
            top: "1rem",
            right: "1rem",
            background: "rgba(0,0,0,0.6)",
            color: "white",
            padding: "0.5rem 0.75rem",
            borderRadius: "0.5rem",
            fontSize: "0.8rem",
            pointerEvents: "none",
          }}
        >
          Loading…
        </div>
      )}
    </>
  );
}