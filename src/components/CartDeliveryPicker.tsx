import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  DELIVERY_AREAS,
  formatRupiah,
  getFirstMonthPromoStatus,
  haversineKm,
  type CustomerForm,
  type OrderPricing,
  type StoreSettings,
} from '../data/store';

interface CartDeliveryPickerProps {
  customer: CustomerForm;
  onCustomerChange: (next: CustomerForm) => void;
  settings: StoreSettings;
  pricing: OrderPricing;
  onShowToast: (message: string, isSuccess?: boolean) => void;
}

export function CartDeliveryPicker({
  customer,
  onCustomerChange,
  settings,
  pricing,
  onShowToast,
}: CartDeliveryPickerProps) {
  const [gpsLoading, setGpsLoading] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const destMarkerRef = useRef<L.Marker | null>(null);
  const lineRef = useRef<L.Polyline | null>(null);
  const customerRef = useRef<CustomerForm>(customer);
  const onCustomerChangeRef = useRef(onCustomerChange);

  customerRef.current = customer;
  onCustomerChangeRef.current = onCustomerChange;

  const storeLat = Number.isFinite(Number(settings.lat)) ? Number(settings.lat) : -6.6957929;
  const storeLng = Number.isFinite(Number(settings.lng)) ? Number(settings.lng) : 108.4284848;
  const destLat = customer.lat ?? DELIVERY_AREAS[0].lat;
  const destLng = customer.lng ?? DELIVERY_AREAS[0].lng;

  function handleUseGps() {
    if (!navigator.geolocation) {
      setGpsStatus('Browser tidak mendukung GPS. Pilih area terdekat atau tandai di peta.');
      return;
    }
    setGpsLoading(true);
    setGpsStatus('Mengambil titik lokasi GPS...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const km = haversineKm(storeLat, storeLng, latitude, longitude);
        onCustomerChange({
          ...customer,
          lat: latitude,
          lng: longitude,
          distanceKm: km,
          areaLabel: 'Titik GPS Pelanggan',
        });
        setGpsLoading(false);
        setGpsStatus(`Lokasi ditemukan! Estimasi jarak ±${km.toFixed(1)} km dari dapur.`);
        onShowToast(`Jarak pengiriman dihitung: ${km.toFixed(1)} km`);
      },
      () => {
        setGpsLoading(false);
        setGpsStatus('Izin lokasi ditolak/tidak aktif. Pilih area di bawah atau klik di peta.');
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  }

  function handleSelectArea(area: (typeof DELIVERY_AREAS)[number]) {
    setGpsStatus(null);
    onCustomerChange({
      ...customer,
      lat: area.lat,
      lng: area.lng,
      distanceKm: area.km,
      areaLabel: area.label,
    });
  }

  useEffect(() => {
    if (!showMap) {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        destMarkerRef.current = null;
        lineRef.current = null;
      }
      return;
    }

    const el = mapContainerRef.current;
    if (!el) return;

    const storeIcon = L.divIcon({
      className: 'cart-store-pin',
      html: `<div style="width:22px;height:22px;border-radius:9999px;background:#C85A27;border:2px solid #FFF8EE;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });

    const destIcon = L.divIcon({
      className: 'cart-dest-pin',
      html: `<div style="width:22px;height:22px;border-radius:9999px;background:#5F8D37;border:2px solid #FFF8EE;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });

    if (!mapRef.current) {
      const map = L.map(el, { scrollWheelZoom: false }).setView([destLat, destLng], 14);
      L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Esri',
          maxZoom: 18,
        }
      ).addTo(map);

      L.marker([storeLat, storeLng], { icon: storeIcon })
        .addTo(map)
        .bindTooltip('Dapur Syifaudin', { direction: 'top' });

      const destMarker = L.marker([destLat, destLng], { icon: destIcon })
        .addTo(map)
        .bindTooltip('Tujuan Antar', { direction: 'top' });

      const line = L.polyline(
        [
          [storeLat, storeLng],
          [destLat, destLng],
        ],
        { color: '#C85A27', weight: 2.5, dashArray: '5, 6' }
      ).addTo(map);

      map.on('click', (ev: L.LeafletMouseEvent) => {
        const { lat, lng } = ev.latlng;
        const km = haversineKm(storeLat, storeLng, lat, lng);
        setGpsStatus(`Titik peta dipilih • Estimasi jarak ±${km.toFixed(1)} km`);
        onCustomerChangeRef.current({
          ...customerRef.current,
          lat,
          lng,
          distanceKm: km,
          areaLabel: 'Titik Peta Dipilih',
        });
      });

      mapRef.current = map;
      destMarkerRef.current = destMarker;
      lineRef.current = line;
      setTimeout(() => {
        map.invalidateSize();
      }, 120);
    } else {
      if (destMarkerRef.current) {
        destMarkerRef.current.setLatLng([destLat, destLng]);
      }
      if (lineRef.current) {
        lineRef.current.setLatLngs([
          [storeLat, storeLng],
          [destLat, destLng],
        ]);
      }
      mapRef.current.panTo([destLat, destLng], { animate: true });
    }
  }, [showMap, storeLat, storeLng, destLat, destLng]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        destMarkerRef.current = null;
        lineRef.current = null;
      }
    };
  }, []);

  const firstMonthPromo = getFirstMonthPromoStatus(settings);

  return (
    <div
      id="cart-shipping-wrap"
      className="bg-cream-soft rounded-2xl p-3.5 border border-cream-border space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold text-roast">Lokasi &amp; Ongkir Otomatis</p>
          <p className="text-[11px] text-roast/65">
            Tarif dihitung dari jarak antar, jumlah pesanan, &amp; promo.
          </p>
        </div>
        <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-terracotta/12 text-terracotta text-[11px] font-extrabold">
          {customer.distanceKm.toFixed(1)} km
        </span>
      </div>

      {firstMonthPromo.active && (
        <div
          id="cart-first-month-promo-banner"
          className="bg-leaf/12 border border-leaf/30 rounded-xl px-3 py-2 text-[11px] text-roast flex items-center justify-between gap-2"
        >
          <div>
            <p className="font-extrabold text-leaf">
              {firstMonthPromo.fee === 0
                ? 'Promo 1 Bulan Pertama: Bebas Ongkir!'
                : `Promo 1 Bulan Pertama: Ongkir Cuma ${formatRupiah(firstMonthPromo.fee)}!`}
            </p>
            <p className="text-[10px] text-roast/75">
              Berlaku s/d {firstMonthPromo.endDateLabel} ({firstMonthPromo.remainingDays} hari tersisa)
            </p>
          </div>
          <span className="shrink-0 px-2 py-0.5 rounded-full bg-leaf text-white text-[10px] font-extrabold">
            {firstMonthPromo.fee === 0 ? 'Rp 0' : formatRupiah(firstMonthPromo.fee)}
          </span>
        </div>
      )}

      {/* GPS & Map Action Buttons */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          id="btn-use-gps"
          type="button"
          disabled={gpsLoading}
          onClick={handleUseGps}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-leaf text-white hover:bg-[#4E7727] text-[11px] font-bold transition-colors disabled:opacity-60"
        >
          <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 2v2m0 16v2M2 12h2m16 0h2m-5.636-6.364L15 7m-6 10l-1.364 1.364M7 9l-1.364-1.364M17 15l1.364 1.364" />
            <circle cx="12" cy="12" r="3.5" />
          </svg>
          <span>{gpsLoading ? 'Mencari GPS...' : 'Ambil Lokasi GPS'}</span>
        </button>

        <button
          id="btn-toggle-cart-map"
          type="button"
          onClick={() => setShowMap((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-bold transition-colors ${
            showMap
              ? 'bg-terracotta text-white border-terracotta'
              : 'bg-cream text-roast border-cream-border hover:border-terracotta/60'
          }`}
        >
          <span>{showMap ? 'Tutup Peta' : 'Pilih Titik di Peta'}</span>
        </button>
      </div>

      {gpsStatus && (
        <p className="text-[11px] font-semibold text-roast/80 bg-cream px-2.5 py-1.5 rounded-xl border border-cream-border">
          {gpsStatus}
        </p>
      )}

      {showMap && (
        <div className="space-y-1">
          <div
            ref={mapContainerRef}
            id="cart-delivery-map"
            className="relative isolate w-full h-40 rounded-xl overflow-hidden border border-cream-border z-10"
          />
          <p className="text-[10px] text-roast/65">
            Klik langsung di peta untuk menaruh pin tujuan antar (hijau).
          </p>
        </div>
      )}

      {/* Area Presets */}
      <div>
        <p className="text-[11px] font-semibold text-roast/75 mb-1.5">Atau pilih area cepat:</p>
        <div className="grid grid-cols-2 gap-1.5">
          {DELIVERY_AREAS.map((area) => {
            const active =
              customer.areaLabel === area.label &&
              Math.abs(customer.distanceKm - area.km) < 0.05;
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => handleSelectArea(area)}
                className={`text-left px-2.5 py-1.5 rounded-xl border text-[11px] transition-colors ${
                  active
                    ? 'bg-terracotta/12 border-terracotta font-bold text-roast'
                    : 'bg-cream border-cream-border text-roast/80 hover:border-terracotta/50'
                }`}
              >
                <span className="block truncate">{area.label}</span>
                <span className="text-[10px] text-roast/60">±{area.km} km</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fine-tune Distance Slider */}
      <div className="pt-1">
        <div className="flex items-center justify-between text-[11px] font-semibold text-roast/75 mb-1">
          <label htmlFor="input-distance-km">Sesuaikan jarak (km):</label>
          <span className="font-bold text-roast">{customer.distanceKm.toFixed(1)} km</span>
        </div>
        <input
          id="input-distance-km"
          type="range"
          min={0.5}
          max={15}
          step={0.5}
          value={Math.min(15, Math.max(0.5, customer.distanceKm))}
          onChange={(e) => {
            const val = parseFloat(e.target.value) || 0.5;
            onCustomerChange({
              ...customer,
              distanceKm: val,
              areaLabel: 'Jarak Disesuaikan Manual',
            });
          }}
          className="w-full accent-[#C85A27] cursor-pointer"
        />
      </div>

      {/* Shipping Fee Summary Pill Inside Card */}
      {pricing.totalQty > 0 && (
        <div className="bg-cream rounded-xl p-2.5 border border-cream-border space-y-1 text-[11px]">
          <div className="flex items-center justify-between text-roast/80">
            <span>Tarif jarak ({pricing.distanceKm.toFixed(1)} km)</span>
            <span className="font-semibold">{formatRupiah(pricing.baseShippingFee)}</span>
          </div>
          {pricing.firstMonthShippingDiscount > 0 && pricing.firstMonthPromoLabel && (
            <div className="flex items-center justify-between text-leaf font-semibold">
              <span>{pricing.firstMonthPromoLabel}</span>
              <span>-{formatRupiah(pricing.firstMonthShippingDiscount)}</span>
            </div>
          )}
          {pricing.qtyShippingDiscount > 0 && pricing.qtyShippingLabel && (
            <div className="flex items-center justify-between text-leaf font-semibold">
              <span>{pricing.qtyShippingLabel}</span>
              <span>-{formatRupiah(pricing.qtyShippingDiscount)}</span>
            </div>
          )}
          {pricing.promoShippingDiscount > 0 && (
            <div className="flex items-center justify-between text-leaf font-semibold">
              <span>Potongan Promo Ongkir</span>
              <span>-{formatRupiah(pricing.promoShippingDiscount)}</span>
            </div>
          )}
          <div className="flex items-center justify-between pt-1 border-t border-cream-border font-bold text-roast">
            <span>Ongkir Akhir</span>
            <span className={pricing.finalShippingFee === 0 ? 'text-leaf' : 'text-terracotta'}>
              {pricing.finalShippingFee === 0 ? 'GRATIS (Rp 0)' : formatRupiah(pricing.finalShippingFee)}
            </span>
          </div>
          {pricing.nextTierHint && (
            <p className="text-[10px] font-semibold text-[#9C610C] pt-0.5">{pricing.nextTierHint}</p>
          )}
        </div>
      )}
    </div>
  );
}
