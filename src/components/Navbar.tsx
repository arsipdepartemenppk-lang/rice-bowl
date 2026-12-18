import { useState } from 'react';
import { LOGO_IMAGE } from '../data/store';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
}

export function Navbar({ cartCount, onOpenCart }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md border-b border-cream-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <a href="#beranda" className="flex items-center gap-2.5 shrink-0 group">
          <img
            src={LOGO_IMAGE}
            alt="Logo Rise bowl Syifaudin"
            className="w-10 h-10 rounded-full object-cover border border-cream-border shadow-sm shrink-0"
          />
          <div className="leading-tight">
            <span className="block font-heading font-extrabold text-base sm:text-lg text-roast tracking-tight group-hover:text-terracotta transition-colors">
              Rise bowl Syifaudin
            </span>
            <span className="hidden sm:block text-[11px] font-medium text-roast/70">
              Pegagan, Palimanan • Sistem PO
            </span>
          </div>
        </a>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-roast/85">
          <a href="#paket-promo" className="hover:text-terracotta transition-colors whitespace-nowrap">
            Paket &amp; Promo
          </a>
          <a href="#menu" className="hover:text-terracotta transition-colors whitespace-nowrap">
            Menu
          </a>
          <a href="#cara-pesan" className="hover:text-terracotta transition-colors whitespace-nowrap">
            Cara Pesan
          </a>
          <a href="#lokasi" className="hover:text-terracotta transition-colors whitespace-nowrap">
            Area &amp; Kontak
          </a>
          <a href="#faq" className="hover:text-terracotta transition-colors whitespace-nowrap">
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            id="btn-open-cart"
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 bg-terracotta hover:bg-terracotta-dark text-white font-semibold text-sm px-3.5 sm:px-4 py-2 rounded-full shadow-warm-sm transition-all active:scale-[0.98]"
            aria-label="Buka keranjang pesanan PO"
          >
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 4h2l2.2 10.2a2 2 0 002 1.6h8.2a2 2 0 002-1.5L21 7H6.2"
              />
              <circle cx="9.5" cy="19.5" r="1.25" />
              <circle cx="17.5" cy="19.5" r="1.25" />
            </svg>
            <span className="hidden sm:inline">Keranjang PO</span>
            <span
              id="cart-badge"
              className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-cream text-terracotta text-xs font-extrabold"
            >
              {cartCount}
            </span>
          </button>

          <button
            id="btn-mobile-menu"
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-cream-border bg-cream-soft text-roast hover:border-terracotta/50 transition-colors"
            aria-label="Buka menu navigasi"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Nav */}
      {mobileOpen && (
        <div id="mobile-nav" className="md:hidden border-t border-cream-border bg-cream-soft">
          <nav className="px-4 py-3 flex flex-col gap-1 text-sm font-semibold text-roast">
            <a
              href="#paket-promo"
              onClick={() => setMobileOpen(false)}
              className="mobile-nav-link px-3 py-2.5 rounded-xl hover:bg-cream transition-colors"
            >
              Paket Hemat &amp; Promo
            </a>
            <a
              href="#menu"
              onClick={() => setMobileOpen(false)}
              className="mobile-nav-link px-3 py-2.5 rounded-xl hover:bg-cream transition-colors"
            >
              Menu Rice Bowl
            </a>
            <a
              href="#cara-pesan"
              onClick={() => setMobileOpen(false)}
              className="mobile-nav-link px-3 py-2.5 rounded-xl hover:bg-cream transition-colors"
            >
              Cara Pesan PO
            </a>
            <a
              href="#lokasi"
              onClick={() => setMobileOpen(false)}
              className="mobile-nav-link px-3 py-2.5 rounded-xl hover:bg-cream transition-colors"
            >
              Area &amp; Kontak
            </a>
            <a
              href="#faq"
              onClick={() => setMobileOpen(false)}
              className="mobile-nav-link px-3 py-2.5 rounded-xl hover:bg-cream transition-colors"
            >
              Pertanyaan Umum (FAQ)
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
