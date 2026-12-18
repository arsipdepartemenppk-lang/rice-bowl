import { useEffect, useRef } from 'react';
import L from 'leaflet';

interface StoreMapProps {
  lat: number;
  lng: number;
  storeAddress: string;
  gmapsUrl: string;
}

function escapePopupHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function StoreMap({ lat, lng, storeAddress, gmapsUrl }: StoreMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const safeLat = Number.isFinite(Number(lat)) ? Number(lat) : -6.6957929;
  const safeLng = Number.isFinite(Number(lng)) ? Number(lng) : 108.4284848;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const popupHtml = `<strong>Rice bowl Syifaudin</strong><br>${escapePopupHtml(
      storeAddress || 'Pegagan, Palimanan, Cirebon'
    )}<br><a href="${escapePopupHtml(
      gmapsUrl
    )}" target="_blank" rel="noopener noreferrer" style="color:#C85A27;font-weight:700">Buka di Google Maps &rarr;</a>`;

    const pinIcon = L.divIcon({
      className: 'custom-store-pin',
      html: `<div style="width:30px;height:30px;border-radius:9999px 9999px 9999px 0;background:#C85A27;border:2.5px solid #FFF8EE;transform:rotate(-45deg);box-shadow:0 4px 10px rgba(62,39,35,0.35);display:flex;align-items:center;justify-content:center;"><div style="width:10px;height:10px;border-radius:9999px;background:#FFF8EE;transform:rotate(45deg);"></div></div>`,
      iconSize: [30, 30],
      iconAnchor: [15, 30],
      popupAnchor: [0, -28],
    });

    try {
      if (!mapRef.current) {
        const map = L.map(el, { scrollWheelZoom: false }).setView([safeLat, safeLng], 15);
        L.tileLayer(
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
          {
            attribution: 'Tiles &copy; Esri',
            maxZoom: 18,
          }
        ).addTo(map);

        const marker = L.marker([safeLat, safeLng], { icon: pinIcon })
          .addTo(map)
          .bindPopup(popupHtml);

        mapRef.current = map;
        markerRef.current = marker;
      } else {
        mapRef.current.setView([safeLat, safeLng], 15);
        if (markerRef.current) {
          markerRef.current.setLatLng([safeLat, safeLng]).setPopupContent(popupHtml);
        }
      }
    } catch {
      // ignore map init errors if offline
    }
  }, [safeLat, safeLng, storeAddress, gmapsUrl]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  return <div ref={containerRef} id="store-map" className="relative isolate w-full h-56 z-10" />;
}
