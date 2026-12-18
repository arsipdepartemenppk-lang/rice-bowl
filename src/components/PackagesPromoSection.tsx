import {
  formatRupiah,
  getFirstMonthPromoStatus,
  type PackageItem,
  type PromoCode,
  type StoreSettings,
} from '../data/store';

interface PackagesPromoSectionProps {
  packages: PackageItem[];
  promos: PromoCode[];
  settings: StoreSettings;
  cart: Record<string, number>;
  onUpdateQty: (id: string, delta: number, addToastName?: string) => void;
  onApplyPromoChip: (code: string) => void;
}

export function PackagesPromoSection({
  packages,
  promos,
  settings,
  cart,
  onUpdateQty,
  onApplyPromoChip,
}: PackagesPromoSectionProps) {
  const activePromos = promos.filter((p) => p.active);
  const activePkgs = packages.filter((p) => p.active);
  const firstMonthPromo = getFirstMonthPromoStatus(settings);

  return (
    <section id="paket-promo" className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-8">
      <div className="bg-gradient-to-br from-[#FFF2DF] via-[#FFF8EE] to-[#F7E8D0] rounded-3xl border border-cream-border shadow-warm-sm p-5 sm:p-7 md:p-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-terracotta">
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              Paket Hemat &amp; Kode Promo
            </span>
            <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-roast mt-1">
              Lebih Hemat Pesan Sekaligus
            </h2>
            <p className="text-sm text-roast/75 mt-1 max-w-xl">
              Pilih paket kombinasi favorit atau pakai kode promo di Keranjang PO sebelum mengirim
              pesanan ke WhatsApp.
            </p>
            {firstMonthPromo.active && (
              <p className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-leaf/15 border border-leaf/30 text-xs font-extrabold text-leaf">
                <span>
                  {firstMonthPromo.fee === 0
                    ? `Promo 1 Bulan Pertama: Bebas Ongkir (Rp 0) s/d ${firstMonthPromo.endDateLabel}`
                    : `Promo 1 Bulan Pertama: Ongkir Cuma ${formatRupiah(firstMonthPromo.fee)} s/d ${firstMonthPromo.endDateLabel}`}
                </span>
              </p>
            )}
          </div>
          <div id="active-promo-chips" className="flex flex-wrap items-center gap-2">
            {activePromos.map((p) => {
              const label =
                p.type === 'percent'
                  ? `Diskon ${p.value}%`
                  : p.type === 'shipping'
                    ? `Potongan Ongkir ${formatRupiah(p.value)}`
                    : `Potongan ${formatRupiah(p.value)}`;
              return (
                <button
                  key={p.code}
                  type="button"
                  onClick={() => onApplyPromoChip(p.code)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cream-soft hover:bg-white border border-dashed border-terracotta/60 text-xs font-bold text-roast transition-colors"
                  title="Klik untuk pakai kode promo"
                >
                  <span className="text-terracotta">{p.code}</span>
                  <span className="text-roast/70">• {label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div id="packages-grid" className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {activePkgs.length === 0 ? (
            <p className="text-sm text-roast/70 col-span-full text-center py-4">
              Belum ada paket hemat aktif saat ini.
            </p>
          ) : (
            activePkgs.map((pkg) => {
              const qty = cart[pkg.id] || 0;
              const saveAmt = Math.max(0, (pkg.normalPrice || 0) - (pkg.price || 0));
              const badgeText =
                pkg.badge || (saveAmt > 0 ? `Hemat ${formatRupiah(saveAmt)}` : 'Paket Hemat');

              return (
                <div
                  key={pkg.id}
                  className="bg-cream-soft rounded-2xl p-5 border border-cream-border shadow-warm-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <span className="inline-block px-2.5 py-1 rounded-full bg-leaf/12 text-leaf text-[11px] font-extrabold mb-2.5">
                      {badgeText}
                    </span>
                    <h3 className="font-heading font-extrabold text-lg text-roast leading-snug">
                      {pkg.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-roast/75 mt-1 leading-relaxed">
                      {pkg.itemsText}
                    </p>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-baseline gap-2">
                      <span className="font-heading font-extrabold text-xl text-terracotta">
                        {formatRupiah(pkg.price)}
                      </span>
                      {pkg.normalPrice > pkg.price && (
                        <span className="text-xs text-roast/45 line-through">
                          {formatRupiah(pkg.normalPrice)}
                        </span>
                      )}
                    </div>
                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onUpdateQty(pkg.id, 1, `${pkg.name} ditambahkan ke Keranjang PO`)}
                        className="w-full bg-terracotta hover:bg-terracotta-dark text-white font-bold text-xs sm:text-sm py-2.5 px-4 rounded-full transition-colors"
                      >
                        Tambah Paket
                      </button>
                    ) : (
                      <div className="flex items-center justify-between gap-2 bg-cream rounded-full p-1 border border-cream-border">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(pkg.id, -1)}
                          className="w-8 h-8 rounded-full bg-white text-roast font-extrabold border border-cream-border hover:bg-terracotta hover:text-white transition-colors"
                          aria-label={`Kurangi ${pkg.name}`}
                        >
                          −
                        </button>
                        <span className="font-heading font-extrabold text-sm text-roast">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(pkg.id, 1)}
                          className="w-8 h-8 rounded-full bg-terracotta text-white font-extrabold hover:bg-terracotta-dark transition-colors"
                          aria-label={`Tambah ${pkg.name}`}
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
