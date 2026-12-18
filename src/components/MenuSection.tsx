import { formatRupiah, type MenuFilter, type MenuItem } from '../data/store';

interface MenuSectionProps {
  menuItems: MenuItem[];
  activeFilter: MenuFilter;
  onFilterChange: (filter: MenuFilter) => void;
  cart: Record<string, number>;
  cartCount: number;
  cartTotal: number;
  onUpdateQty: (id: string, delta: number, addToastName?: string) => void;
  onOpenCart: () => void;
}

const FILTER_TABS: { key: MenuFilter; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  { key: 'utama', label: 'Menu Utama' },
  { key: 'tambahan', label: 'Tambahan' },
  { key: 'minuman', label: 'Minuman' },
  { key: 'penutup', label: 'Makanan Penutup' },
];

export function MenuSection({
  menuItems,
  activeFilter,
  onFilterChange,
  cart,
  cartCount,
  cartTotal,
  onUpdateQty,
  onOpenCart,
}: MenuSectionProps) {
  const filtered =
    activeFilter === 'semua'
      ? menuItems
      : menuItems.filter((item) => item.category === activeFilter);

  return (
    <section id="menu" className="max-w-6xl mx-auto px-4 sm:px-6 py-10 md:py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-terracotta">
            Menu Andalan Kami
          </span>
          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-roast mt-1">
            Pilih Rice Bowl Favoritmu
          </h2>
          <p className="text-sm sm:text-base text-roast/75 mt-1.5 max-w-xl">
            Pilih rice bowl hangat (lengkap dengan telur dadar iris &amp; timun segar), tambahan
            telur ceplok, minuman segar, hingga makanan penutup rumahan.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-cream-soft border border-cream-border rounded-2xl sm:rounded-full"
            role="tablist"
            aria-label="Filter menu"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onFilterChange(tab.key)}
                  className={`filter-btn whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all ${
                    isActive
                      ? 'bg-terracotta text-white shadow-sm'
                      : 'text-roast/80 hover:text-terracotta'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Menu Cards Grid */}
      <div id="menu-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item) => {
          const qty = cart[item.id] || 0;
          const isAddon = item.category === 'tambahan';
          const isDrink = item.category === 'minuman';
          const isDessert = item.category === 'penutup';
          const defaultBadge = isAddon
            ? 'Tambahan'
            : isDrink
              ? 'Minuman'
              : isDessert
                ? 'Penutup'
                : 'Menu';
          const defaultMeta = isAddon
            ? 'Harga per porsi'
            : isDrink
              ? 'Cup bening • Siap minum dingin'
              : isDessert
                ? 'Porsi rumahan • Makanan penutup'
                : 'Paper bowl 650 ml • Tutup bening & sendok putih';

          const badgeLabel = item.badge || defaultBadge;
          const metaLabel = item.meta || defaultMeta;

          return (
            <article
              key={item.id}
              className="bg-cream-soft rounded-3xl overflow-hidden border border-cream-border shadow-warm-sm hover:shadow-warm transition-shadow flex flex-col"
            >
              {item.image ? (
                <div className="relative overflow-hidden bg-cream">
                  <img
                    src={item.image}
                    alt={item.alt || item.name}
                    className="w-full h-auto aspect-[4/3] object-cover block"
                  />
                  <span
                    className={`absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-extrabold shadow-sm ${
                      item.id === 'suwir-pedas'
                        ? 'bg-terracotta text-white'
                        : 'bg-cream/95 text-roast border border-cream-border'
                    }`}
                  >
                    {badgeLabel}
                  </span>
                </div>
              ) : (
                <div className="relative aspect-[4/3] bg-gradient-to-br from-[#FFF3DC] via-[#FFF8EE] to-[#F6E6CF] flex flex-col items-center justify-center p-6 text-center border-b border-cream-border">
                  <div className="w-24 h-24 rounded-full bg-white shadow-warm-sm border border-cream-border flex items-center justify-center mb-3">
                    {isAddon ? (
                      <svg className="w-16 h-16" viewBox="0 0 80 80" fill="none" aria-hidden="true">
                        <path
                          d="M16 44c-3-11 7-24 21-26 11-1 22 4 27 14 5 11 1 25-11 29-9 3-17 1-24-2-7-3-11-7-13-15z"
                          fill="#FFFDF8"
                          stroke="#E8D8C2"
                          strokeWidth="2.5"
                        />
                        <circle cx="41" cy="40" r="12" fill="#E09F3E" />
                        <circle cx="37" cy="36" r="3" fill="#FFF5D6" fillOpacity="0.75" />
                      </svg>
                    ) : (
                      <svg className="w-16 h-16" viewBox="0 0 80 80" fill="none" aria-hidden="true">
                        <path
                          d="M26 24c0-4 2-6 2-10M40 22c0-4 2-6 2-10M54 24c0-4 2-6 2-10"
                          stroke="#E09F3E"
                          strokeWidth="3"
                          strokeLinecap="round"
                        />
                        <path
                          d="M14 40c0-8 11-13 26-13s26 5 26 13H14z"
                          fill="#FFFDF8"
                          stroke="#E8D8C2"
                          strokeWidth="2.5"
                        />
                        <path
                          d="M12 40h56c0 16-12 26-28 26S12 56 12 40z"
                          fill="#C85A27"
                          stroke="#3E2723"
                          strokeWidth="2.5"
                        />
                      </svg>
                    )}
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                      isAddon
                        ? 'bg-gold/20 text-roast border border-gold/40'
                        : 'bg-cream text-terracotta border border-cream-border'
                    }`}
                  >
                    {badgeLabel}
                  </span>
                </div>
              )}

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-heading font-extrabold text-lg text-roast leading-snug">
                    {item.name}
                  </h3>
                </div>
                <p className="mt-2 text-sm text-roast/75 leading-relaxed flex-1">
                  {item.description}
                </p>
                <p className="mt-3 text-[11px] font-semibold text-leaf">{metaLabel}</p>
                <div className="mt-4 pt-3.5 border-t border-cream-border/80 flex items-center justify-between gap-3 mb-3">
                  <span className="text-xs font-semibold text-roast/60">Harga</span>
                  <span className="font-heading font-extrabold text-xl text-terracotta">
                    {formatRupiah(item.price)}
                  </span>
                </div>

                {qty === 0 ? (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateQty(item.id, 1, `${item.name} ditambahkan ke keranjang PO`)
                    }
                    className={`w-full inline-flex items-center justify-center gap-2 ${
                      isAddon
                        ? 'bg-gold hover:bg-[#cf8e2d] text-roast'
                        : 'bg-terracotta hover:bg-terracotta-dark text-white'
                    } font-bold text-sm py-2.5 px-4 rounded-full transition-colors active:scale-[0.98]`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
                    </svg>
                    <span>Tambah ke Keranjang</span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between gap-3 bg-cream rounded-full p-1 border border-cream-border">
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, -1)}
                      className="w-9 h-9 rounded-full bg-white hover:bg-terracotta hover:text-white text-roast font-extrabold text-lg flex items-center justify-center border border-cream-border transition-colors"
                      aria-label={`Kurangi jumlah ${item.name}`}
                    >
                      −
                    </button>
                    <span className="font-heading font-extrabold text-base text-roast min-w-[2.5rem] text-center">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateQty(item.id, 1)}
                      className="w-9 h-9 rounded-full bg-terracotta hover:bg-terracotta-dark text-white font-extrabold text-lg flex items-center justify-center transition-colors"
                      aria-label={`Tambah jumlah ${item.name}`}
                    >
                      +
                    </button>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Order Summary Hint Bar */}
      {cartCount > 0 && (
        <div
          id="inline-cart-bar"
          className="mt-8 bg-roast text-cream rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-warm"
        >
          <div className="flex items-center gap-3 text-center sm:text-left">
            <div className="w-10 h-10 rounded-full bg-gold/20 text-gold flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="font-heading font-bold text-base">
                <span id="inline-cart-count">{cartCount}</span> item dipilih di Keranjang PO
              </p>
              <p className="text-xs sm:text-sm text-cream/80">
                Perkiraan total:{' '}
                <strong id="inline-cart-total" className="text-gold">
                  {formatRupiah(cartTotal)}
                </strong>{' '}
                (sudah termasuk estimasi ongkir &amp; promo)
              </p>
            </div>
          </div>
          <button
            id="btn-inline-checkout"
            type="button"
            onClick={onOpenCart}
            className="w-full sm:w-auto bg-terracotta hover:bg-terracotta-dark text-white font-bold text-sm px-6 py-2.5 rounded-full transition-colors shrink-0"
          >
            Lanjut Pesan ke WhatsApp
          </button>
        </div>
      )}
    </section>
  );
}
