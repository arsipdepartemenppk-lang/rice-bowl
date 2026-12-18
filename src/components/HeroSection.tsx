import { HERO_IMAGE, LOGO_IMAGE, WA_NUMBER } from '../data/store';

interface HeroSectionProps {
  isOpenNow: boolean;
  heroLabel: string;
}

export function HeroSection({ isOpenNow, heroLabel }: HeroSectionProps) {
  return (
    <>
      <section id="beranda" className="hero-grain relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-14 md:pt-14 md:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Copy */}
            <div className="lg:col-span-5 text-center lg:text-left">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mb-4">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-leaf/10 text-leaf border border-leaf/25 text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-leaf" />
                  <span>Pesan Antar • Sistem PO</span>
                </div>
                <div
                  id="hero-open-status"
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold ${
                    isOpenNow
                      ? 'bg-leaf/10 border-leaf/30 text-leaf'
                      : 'bg-terracotta/10 border-terracotta/25 text-terracotta'
                  }`}
                >
                  <span
                    id="hero-open-dot"
                    className={`w-2 h-2 rounded-full ${isOpenNow ? 'bg-leaf' : 'bg-terracotta'}`}
                  />
                  <span id="hero-open-text">{heroLabel}</span>
                </div>
              </div>

              <h1 className="font-heading font-extrabold text-3xl sm:text-4xl lg:text-[2.65rem] leading-[1.15] text-roast tracking-tight">
                Rice Bowl Rumahan Hangat untuk Makan Harianmu
              </h1>

              <p className="mt-4 text-sm sm:text-base text-roast/80 leading-relaxed max-w-xl mx-auto lg:mx-0">
                Halo tetangga di Pegagan, Palimanan, Kabupaten Cirebon! Kami menyajikan{' '}
                <strong>rice bowl</strong> rumahan dalam kemasan paper bowl putih polos 650 ml
                dengan lauk segar, telur dadar iris, dan irisan timun. Yuk cek jadwal PO terbaru dan
                pesan langsung lewat WhatsApp.
              </p>

              <div className="mt-6 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3">
                <a
                  href="#menu"
                  className="w-full sm:w-auto whitespace-nowrap inline-flex items-center justify-center gap-2 bg-terracotta hover:bg-terracotta-dark text-white font-bold text-sm px-5 py-3 rounded-full shadow-warm transition-all active:scale-[0.98]"
                >
                  <span>Lihat Menu &amp; Pesan</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.3" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </a>
                <a
                  href={`https://wa.me/${WA_NUMBER}?text=Halo%20Rise%20bowl%20Syifaudin%2C%20saya%20mau%20tanya%20jadwal%20PO%20terbaru%20dong.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:w-auto whitespace-nowrap inline-flex items-center justify-center gap-2 bg-cream-soft hover:bg-white text-roast border border-cream-border hover:border-leaf/60 font-bold text-sm px-5 py-3 rounded-full transition-colors"
                >
                  <svg className="w-4 h-4 text-leaf" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12.04 2a9.9 9.9 0 00-8.44 15.07L2.5 21.5l4.56-1.08A9.9 9.9 0 1012.04 2zm0 18.08a8.12 8.12 0 01-4.14-1.13l-.3-.18-2.71.64.66-2.64-.2-.31a8.15 8.15 0 116.69 3.62zm4.47-6.11c-.24-.12-1.45-.72-1.67-.8s-.39-.12-.55.12-.63.8-.78.96-.29.18-.53.06a6.65 6.65 0 01-1.95-1.2 7.3 7.3 0 01-1.35-1.68c-.14-.24-.01-.37.1-.49s.24-.29.36-.43a1.6 1.6 0 00.24-.4.45.45 0 00-.02-.43c-.06-.12-.55-1.32-.75-1.81-.2-.48-.4-.41-.55-.42h-.47a.9.9 0 00-.65.31 2.74 2.74 0 00-.85 2.04 4.77 4.77 0 001 2.53 10.9 10.9 0 004.18 3.7c.58.25 1.04.4 1.39.51a3.35 3.35 0 001.53.1 2.5 2.5 0 001.64-1.16 2 2 0 00.14-1.16c-.06-.1-.22-.16-.47-.28z" />
                  </svg>
                  <span>Tanya Jadwal PO</span>
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs font-semibold text-roast/75">
                <span className="inline-flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-gold" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Harga mulai Rp 15.000
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-gold" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Paper bowl putih 650 ml
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-gold" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  WA: 0838-5654-7027
                </span>
              </div>
            </div>

            {/* Hero Image */}
            <div className="lg:col-span-7">
              <div className="relative rounded-3xl overflow-hidden shadow-warm border border-cream-border bg-cream-soft">
                <img
                  src={HERO_IMAGE}
                  alt="Dua rice bowl Rise bowl Syifaudin di atas meja kayu alami dengan cahaya pagi: Ayam Teriyaki dan Ayam Suwir Pedas Manis"
                  className="w-full h-auto aspect-[16/9] object-cover block"
                />
                <img
                  src={LOGO_IMAGE}
                  alt="Logo lencana bundar Rise bowl Syifaudin"
                  className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 w-14 h-14 sm:w-16 sm:h-16 rounded-full shadow-md border-2 border-cream"
                />
                <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-cream/95 backdrop-blur-sm text-roast text-xs font-bold px-3 py-1.5 rounded-full border border-cream-border shadow-sm">
                  Ayam Teriyaki &amp; Ayam Suwir Pedas Manis
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Highlights */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          <div className="bg-cream-soft rounded-2xl p-5 border border-cream-border shadow-warm-sm flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-terracotta/10 text-terracotta flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" />
              </svg>
            </div>
            <div>
              <h2 className="font-heading font-bold text-base text-roast">Dibuat Fresh Sistem PO</h2>
              <p className="mt-1 text-sm text-roast/75 leading-relaxed">
                Pesanan rice bowl dimasak hangat sesuai daftar Pre-Order agar rasa dan kesegaran lauk
                selalu terjaga.
              </p>
            </div>
          </div>

          <div className="bg-cream-soft rounded-2xl p-5 border border-cream-border shadow-warm-sm flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-gold/15 text-[#B4771A] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 12h16a8 8 0 01-16 0zm3-4c0-1 1-2 1-3m4 3c0-1 1-2 1-3m4 3c0-1 1-2 1-3"
                />
              </svg>
            </div>
            <div>
              <h2 className="font-heading font-bold text-base text-roast">Kemasan Praktis 650 ml</h2>
              <p className="mt-1 text-sm text-roast/75 leading-relaxed">
                Disajikan dalam paper bowl putih polos 650 ml lengkap dengan tutup bening dan sendok
                plastik putih.
              </p>
            </div>
          </div>

          <div className="bg-cream-soft rounded-2xl p-5 border border-cream-border shadow-warm-sm flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-leaf/12 text-leaf flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"
                />
                <circle cx="12" cy="11" r="3" />
              </svg>
            </div>
            <div>
              <h2 className="font-heading font-bold text-base text-roast">
                Antar Area Pegagan &amp; Palimanan
              </h2>
              <p className="mt-1 text-sm text-roast/75 leading-relaxed">
                Layanan pesan antar area Pegagan &amp; Palimanan. Ongkir otomatis dihitung sesuai
                jarak, jumlah pesanan, dan promo.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
