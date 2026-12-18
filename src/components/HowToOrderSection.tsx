export function HowToOrderSection() {
  return (
    <section id="cara-pesan" className="bg-cream-soft border-y border-cream-border py-12 md:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-extrabold uppercase tracking-wider text-terracotta">
            Simpel &amp; Akrab
          </span>
          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-roast mt-1">
            Cara Pesan Sistem Pre-Order (PO)
          </h2>
          <p className="text-sm sm:text-base text-roast/75 mt-2">
            Cukup tiga langkah mudah dari HP untuk memesan rice bowl rumahan langsung ke dapur kami.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-cream rounded-2xl p-6 border border-cream-border relative">
            <div className="w-9 h-9 rounded-full bg-terracotta text-white font-heading font-extrabold text-base flex items-center justify-center mb-4">
              1
            </div>
            <h3 className="font-heading font-bold text-lg text-roast">Pilih Menu &amp; Jumlah</h3>
            <p className="mt-2 text-sm text-roast/75 leading-relaxed">
              Tambahkan Rice Bowl Ayam Teriyaki, Ayam Suwir Pedas Manis, dan opsional Ekstra Telur
              Ceplok ke keranjang PO.
            </p>
          </div>

          <div className="bg-cream rounded-2xl p-6 border border-cream-border relative">
            <div className="w-9 h-9 rounded-full bg-gold text-roast font-heading font-extrabold text-base flex items-center justify-center mb-4">
              2
            </div>
            <h3 className="font-heading font-bold text-lg text-roast">Kirim Pesanan via WA</h3>
            <p className="mt-2 text-sm text-roast/75 leading-relaxed">
              Isi nama dan patokan alamatmu, lalu klik tombol kirim. Format pesan otomatis siap
              masuk ke WhatsApp <strong>0838-5654-7027</strong>.
            </p>
          </div>

          <div className="bg-cream rounded-2xl p-6 border border-cream-border relative">
            <div className="w-9 h-9 rounded-full bg-leaf text-white font-heading font-extrabold text-base flex items-center justify-center mb-4">
              3
            </div>
            <h3 className="font-heading font-bold text-lg text-roast">
              Konfirmasi Jadwal &amp; Antar
            </h3>
            <p className="mt-2 text-sm text-roast/75 leading-relaxed">
              Ongkir otomatis terhitung sesuai jarak &amp; jumlah pesanan. Kami langsung konfirmasi
              jadwal PO dan antarkan hangat ke tempatmu.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
