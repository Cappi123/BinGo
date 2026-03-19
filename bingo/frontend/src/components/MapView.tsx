import { MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import type { LatLng } from "../lib/geo";
import { BinMarkers } from "./BinMarkers";
import type { BinsBboxArgs } from "../lib/types";
import { useEffect } from "react";
import { extractBounds } from "../lib/hooks";

type MapViewProps = {
  setRef: (map: ReturnType<typeof useMap> | null) => void;
  center: LatLng | null;
  selectedFilters: string[];
  userPosition: LatLng | null;
  onBoundsChange: (b: BinsBboxArgs) => void;
  onDropPin?: (newPos: LatLng) => void;
};

// New component to handle double-clicks
function ClickHandler({ onClick }: { onClick: (latlng: LatLng) => void }) {
  useMapEvents({
    dblclick(e) {
      const newPos = { lat: e.latlng.lat, lng: e.latlng.lng };
      onClick(newPos);
    },
  });
  return null;
}

function BoundsWatcher({ onBoundsChange }: { onBoundsChange: (b: BinsBboxArgs) => void }) {
  const map = useMap();

  useEffect(() => {
    function handleMove() {
      onBoundsChange(extractBounds(map));
    }

    // initial
    handleMove();

    map.on("moveend", handleMove);
    map.on("zoomend", handleMove);

    return () => {
      map.off("moveend", handleMove);
      map.off("zoomend", handleMove);
    };
  }, [map, onBoundsChange]);

  return null;
}


export default function MapView({ setRef, center, selectedFilters, onDropPin, onBoundsChange }: MapViewProps) {
  const defaultCenter: [number, number] = [1.2812, 103.8503]; // default SG center

  return (
    <MapContainer
      center={center ? [center.lat, center.lng] : defaultCenter}
      zoom={15}
      preferCanvas={true}
      zoomControl={true}
      scrollWheelZoom={true}
      doubleClickZoom={false} // important: disable zoom so double-click sets marker
      style={{ height: "100%", width: "100%" }}
      ref={setRef}
    >
      <TileLayer
        attribution='© <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Handle double-click events */}
      {onDropPin && <ClickHandler onClick={onDropPin} />}

      <BoundsWatcher onBoundsChange={onBoundsChange} />

      <BinMarkers selectedFilters={selectedFilters} />
    </MapContainer>
  );
}
