import {
  DAY_DISPLAY_ORDER,
  DAY_NAMES,
  LOGO_IMAGE,
  WA_DISPLAY,
  WA_NUMBER,
  getGmapsSearchUrl,
  type StoreHours,
  type StoreSettings,
} from '../data/store';
import { StoreMap } from './StoreMap';

interface LocationPaymentSectionProps {
  settings: StoreSettings;
  hours: StoreHours;
  wibStatus: {
    isOpenNow: boolean;
    heroLabel: string;
    cardBadge: string;
    todayDay: number;
  };
  onCopy: (text: string, successMsg: string) => void;
}

export function LocationPaymentSection({
  settings,
  hours,
  wibStatus,
  onCopy,
}: LocationPaymentSectionProps) {
  const gmapsUrl = getGmapsSearchUrl(settings);
  const hasDana = Boolean((settings.danaNumber || '').trim());
  const hasBank = Boolean((settings.bankNumber || '').trim());

  return (
    <section id="lokasi" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16">
      <div className="bg-cream-soft rounded-3xl border border-cream-border shadow-warm overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 sm:p-8 md:p-10 flex flex-col justify-center">
            <span className="text-xs font-extrabold uppercase tracking-wider text-leaf">
              Lokasi &amp; Layanan
            </span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-roast mt-1">
              Pesan Antar Area Pegagan, Palimanan
            </h2>
            <p className="mt-3 text-sm sm:text-base text-roast/80 leading-relaxed">
              Rise bowl Syifaudin adalah usaha kuliner rumahan di{' '}
              <strong>Pegagan, Palimanan, Kabupaten Cirebon</strong>. Karena menggunakan sistem{' '}
              <strong>Pre-Order (PO)</strong>, silakan chat terlebih dahulu untuk memastikan jadwal
              pengiriman yang tersedia hari ini atau minggu ini.
            </p>

            <div className="mt-6 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-terracotta/10 text-terracotta flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"
                    />
                    <circle cx="12" cy="11" r="3" />
                  </svg>
                </div>
                <div>
                  <span className="inline-flex items-center gap-1.5 font-bold text-roast">
                    Alamat Toko di Google Maps{' '}
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-leaf/12 text-leaf">
                      Terhubung
                    </span>
                  </span>
                  <span className="block text-roast/75">
                    {settings.storeAddress ||
                      'gang tajug Abah Thohir No.depan, Pegagan, Kec. Palimanan, Kabupaten Cirebon, Jawa Barat 45171'}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-leaf/12 text-leaf flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.95.68l1.5 4.49a1 1 0 01-.5 1.21l-2.26 1.13a11.04 11.04 0 005.52 5.52l1.13-2.26a1 1 0 011.21-.5l4.49 1.5a1 1 0 01.68.95V19a2 2 0 01-2 2h-1C9.72 21 3 14.28 3 6V5z"
                    />
                  </svg>
                </div>
                <div>
                  <span className="block font-bold text-roast">WhatsApp Pemesanan</span>
                  <span className="text-roast/75">0838-5654-7027 (wa.me/6283856547027)</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <a
                href={`https://wa.me/${WA_NUMBER}?text=Halo%20Rise%20bowl%20Syifaudin%2C%20saya%20mau%20cek%20jadwal%20PO%20dan%20pesan%20rice%20bowl.`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-leaf hover:bg-[#4E7727] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full transition-colors"
              >
                <span>Chat WhatsApp</span>
              </a>
              <a
                id="btn-open-gmaps"
                href={gmapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 bg-terracotta hover:bg-terracotta-dark text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-full transition-colors"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"
                  />
                  <circle cx="12" cy="11" r="3" />
                </svg>
                <span>Buka di Google Maps</span>
              </a>
              <button
                id="btn-copy-phone"
                type="button"
                onClick={() => onCopy(WA_DISPLAY, 'Nomor WA 0838-5654-7027 disalin!')}
                className="inline-flex items-center justify-center gap-1.5 bg-cream hover:bg-white text-roast border border-cream-border hover:border-terracotta/50 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-full transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </svg>
                <span>Salin Nomor WA</span>
              </button>
            </div>

            {/* Interactive Leaflet Map */}
            <div className="mt-6 rounded-2xl overflow-hidden border border-cream-border bg-cream">
              <StoreMap
                lat={settings.lat}
                lng={settings.lng}
                storeAddress={settings.storeAddress}
                gmapsUrl={gmapsUrl}
              />
              <div className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-roast/70 bg-cream-soft border-t border-cream-border">
                <span id="store-address-display">
                  {settings.storeAddress || 'Pegagan, Palimanan, Kabupaten Cirebon'}
                </span>
                <a
                  id="btn-directions-gmaps"
                  href={gmapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-terracotta hover:underline whitespace-nowrap"
                >
                  Petunjuk Arah &rarr;
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-cream p-6 sm:p-8 flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-cream-border">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2.5">
                <img
                  src={LOGO_IMAGE}
                  alt="Logo bundar resmi Rise bowl Syifaudin"
                  className="w-11 h-11 rounded-full shadow-sm border border-cream-border shrink-0"
                />
                <div>
                  <h3 className="font-heading font-extrabold text-base text-roast leading-tight">
                    Jam Buka &amp; Tutup
                  </h3>
                  <p className="text-[11px] text-roast/65">Zona waktu WIB (Asia/Jakarta)</p>
                </div>
              </div>
              <span
                id="hours-card-badge"
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                  wibStatus.isOpenNow
                    ? 'bg-leaf/15 text-leaf'
                    : 'bg-terracotta/12 text-terracotta'
                }`}
              >
                {wibStatus.cardBadge}
              </span>
            </div>

            {hours.forceClosed && (
              <div
                id="hours-override-banner"
                className="mb-3 px-3 py-2 rounded-xl bg-terracotta/10 border border-terracotta/25 text-xs font-semibold text-terracotta"
              >
                {hours.overrideNote?.trim() ||
                  'Toko di Google Maps tercatat Tutup Sementara. Silakan chat WA untuk ikut jadwal PO berikutnya.'}
              </div>
            )}

            <ul id="public-hours-list" className="space-y-1.5 text-xs sm:text-sm">
              {DAY_DISPLAY_ORDER.map((d) => {
                const cfg = hours.days?.[d] || { open: false, start: '07:00', end: '12:00' };
                const isToday = d === wibStatus.todayDay;
                const timeText = hours.forceClosed
                  ? 'Tutup Sementara'
                  : !cfg.open
                    ? 'Tutup'
                    : cfg.start2 && cfg.end2
                      ? `${cfg.start}–${cfg.end} & ${cfg.start2}–${cfg.end2} WIB`
                      : `${cfg.start} – ${cfg.end} WIB`;

                return (
                  <li
                    key={d}
                    className={`flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl ${
                      isToday
                        ? 'bg-cream-soft border border-cream-border font-bold text-roast'
                        : 'text-roast/75'
                    }`}
                  >
                    <span className="shrink-0">
                      {DAY_NAMES[d]}
                      {isToday && (
                        <span className="text-[10px] text-terracotta ml-1">(Hari ini)</span>
                      )}
                    </span>
                    <span
                      className={`text-right ${
                        !hours.forceClosed && cfg.open
                          ? isToday
                            ? 'text-leaf'
                            : 'text-roast/85'
                          : 'text-terracotta'
                      }`}
                    >
                      {timeText}
                    </span>
                  </li>
                );
              })}
            </ul>

            {hours.forceClosed && (
              <div className="mt-3 px-3 py-2 rounded-xl bg-gold/15 border border-gold/30 text-[11px] text-roast/85 leading-relaxed">
                <strong>Info Google Maps:</strong> Listing toko saat ini berstatus{' '}
                <em>Tutup Sementara</em> dan jadwal harian belum dicantumkan di Google Maps. Info PO
                terbaru di Google Maps: pengantaran{' '}
                <strong>Selasa, 22 Des 2026 (11.30–13.00 WIB)</strong>, tutup PO{' '}
                <strong>Senin, 21 Des 2026 pukul 20.00 WIB</strong>. Jika ingin buka reguler,
                matikan <em>Mode Tutup Sementara</em> di <strong>Panel Pemilik &rarr; Jam Buka</strong>.
              </div>
            )}
            <p className="mt-2.5 text-[11px] text-roast/60 leading-relaxed">
              Pemesanan Pre-Order (PO) tetap dilayani lewat WhatsApp 0838-5654-7027.
            </p>
          </div>
        </div>
      </div>

      {/* Public Payment Info Strip */}
      <div className="mt-6 bg-cream-soft rounded-3xl border border-cream-border shadow-warm-sm p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-terracotta">
              Opsi Pembayaran
            </span>
            <h3 className="font-heading font-extrabold text-xl text-roast">
              Bayar di Tempat, DANA &amp; Rekening BCA
            </h3>
          </div>
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-terracotta/12 text-terracotta text-xs font-extrabold">
            Khusus PO Wajib DP 45% Dulu
          </span>
        </div>

        <div id="public-payment-cards" className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* DANA Card */}
          <div className="bg-cream rounded-2xl p-4 border border-cream-border flex flex-col justify-between gap-2.5">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#118EEA]/10 text-[#0B6FB8] text-[11px] font-extrabold mb-1.5">
                DANA
              </span>
              <p className="font-heading font-extrabold text-sm sm:text-base text-roast">
                {hasDana ? settings.danaNumber : 'Belum diatur'}
              </p>
              <p className="text-[11px] text-roast/70">
                {hasDana && settings.danaName
                  ? `a.n. ${settings.danaName}`
                  : 'Atur nomor DANA di Panel Pemilik atau tanya WA'}
              </p>
            </div>
            {hasDana && (
              <button
                type="button"
                onClick={() => onCopy(settings.danaNumber, 'Nomor DANA disalin!')}
                className="self-start text-xs font-bold text-terracotta hover:underline"
              >
                Salin Nomor
              </button>
            )}
          </div>

          {/* Bank BCA Card */}
          <div className="bg-cream rounded-2xl p-4 border border-cream-border flex flex-col justify-between gap-2.5">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#005E9D]/12 text-[#005E9D] text-[11px] font-extrabold mb-1.5">
                Rekening {settings.bankName || 'BCA'}
              </span>
              <p className="font-heading font-extrabold text-sm sm:text-base text-roast">
                {hasBank ? settings.bankNumber : 'Belum diatur'}
              </p>
              <p className="text-[11px] text-roast/70">
                {hasBank && settings.bankHolder
                  ? `a.n. ${settings.bankHolder}`
                  : 'Atur rekening BCA di Panel Pemilik atau tanya WA'}
              </p>
            </div>
            {hasBank && (
              <button
                type="button"
                onClick={() =>
                  onCopy(
                    settings.bankNumber.replace(/[\s-]+/g, ''),
                    'No. Rekening BCA disalin!'
                  )
                }
                className="self-start text-xs font-bold text-terracotta hover:underline"
              >
                Salin No. Rek
              </button>
            )}
          </div>

          {/* COD Card */}
          <div className="bg-cream rounded-2xl p-4 border border-cream-border flex flex-col justify-between gap-2.5">
            <div>
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-leaf/12 text-leaf text-[11px] font-extrabold mb-1.5">
                Bayar di Tempat (COD)
              </span>
              <p className="font-heading font-extrabold text-sm sm:text-base text-roast">
                Pelunasan 55% Saat Diantar
              </p>
              <p className="text-[11px] text-roast/70">
                Untuk PO wajib bayar dulu DP 45% via DANA, Rekening BCA, atau Duitku; sisanya
                dibayar tunai saat pesanan tiba.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
