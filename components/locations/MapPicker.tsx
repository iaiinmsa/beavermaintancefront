'use client';

import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

const defaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

interface MapPickerProps {
  latitud: number | null;
  longitud: number | null;
  onChange: (lat: number, lng: number) => void;
}

function ClickHandler({ onChange }: { onChange: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function MapPicker({ latitud, longitud, onChange }: MapPickerProps) {
  const center: [number, number] = latitud && longitud
    ? [latitud, longitud]
    : [14.0818, -87.2068];

  return (
    <div className="rounded-xl overflow-hidden border border-[#2d313a] h-64 w-full">
      <MapContainer center={center} zoom={latitud ? 15 : 7} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onChange={onChange} />
        {latitud && longitud && (
          <Marker position={[latitud, longitud]} icon={defaultIcon} />
        )}
      </MapContainer>
    </div>
  );
}