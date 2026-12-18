import { useState, type ReactNode } from 'react';
import { LOGO_IMAGE, WA_NUMBER } from '../data/store';

interface FaqItemData {
  question: string;
  answer: ReactNode;
}

const FAQ_ITEMS: FaqItemData[] = [
  {
    question: 'Bagaimana cara cek jadwal Pre-Order (PO) terbaru?',
    answer: (
      <>
        Kamu bisa langsung klik tombol <strong>Tanya Jadwal PO</strong> atau kirim pesan lewat
        WhatsApp <strong>0838-5654-7027</strong>. Kami akan menginfokan jadwal buka PO dan estimasi
        pengantaran berikutnya.
      </>
    ),
  },
  {
    question: 'Apa saja isi dalam satu porsi rice bowl?',
    answer: (
      <>
        Satu porsi rice bowl berisi nasi putih hangat, lauk pilihan (Ayam Teriyaki atau Ayam Suwir
        Pedas Manis), telur dadar iris, dan tiga iris timun segar. Disajikan dalam paper bowl
        putih polos 650 ml dengan tutup bening dan sendok plastik putih.
      </>
    ),
  },
  {
    question: 'Bisa tambah telur ceplok ekstra?',
    answer: (
      <>
        Bisa banget! Kamu bisa menambahkan <strong>Ekstra Telur Ceplok</strong> seharga{' '}
        <strong>Rp 3.000</strong> langsung dari daftar menu atau saat membuka keranjang PO.
      </>
    ),
  },
  {
    question: 'Bagaimana dengan ongkos kirim dan pembayaran?',
    answer: (
      <>
        Ongkos kirim otomatis terhitung di Keranjang PO berdasarkan jarak antar dari dapur Pegagan,
        subsidi jumlah pesanan, serta kode promo ongkir (termasuk promo 1 bulan pertama). Pelanggan
        bisa memilih opsi <strong>Bayar di Tempat (COD)</strong>, <strong>DANA</strong>,{' '}
        <strong>Rekening BCA</strong>, atau bayar otomatis via <strong>Duitku</strong> — khusus
        pesanan PO wajib bayar dulu <strong>DP sebesar 45%</strong> di awal.
      </>
    ),
  },
];

interface FaqAndFooterProps {
  onOpenOwner: () => void;
}

export function FaqAndFooter({ onOpenOwner }: FaqAndFooterProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <>
      {/* FAQ */}
      <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 pb-16">
        <div className="text-center mb-8">
          <span className="text-xs font-extrabold uppercase tracking-wider text-terracotta">
            Tanya Jawab
          </span>
          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-roast mt-1">
            Seputar Pemesanan PO
          </h2>
        </div>

        <div id="faq-list" className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="faq-item bg-cream-soft border border-cream-border rounded-2xl overflow-hidden"
                data-open={isOpen ? 'true' : 'false'}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="faq-trigger w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-heading font-bold text-roast hover:text-terracotta transition-colors"
                >
                  <span>{item.question}</span>
                  <svg
                    className="faq-chevron w-5 h-5 text-terracotta shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div className="faq-content">
                  <div className="faq-inner">
                    <p className="px-5 pb-4 text-sm text-roast/80 leading-relaxed">{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-roast text-cream/90 py-8 border-t border-roast">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <img
              src={LOGO_IMAGE}
              alt="Logo Rise bowl Syifaudin"
              className="w-10 h-10 rounded-full object-cover border border-cream/20"
            />
            <div>
              <p className="font-heading font-bold text-cream">Rise bowl Syifaudin</p>
              <p className="text-xs text-cream/70">
                Rice bowl rumahan sistem PO • Pegagan, Palimanan, Kab. Cirebon
              </p>
            </div>
          </div>

          <div className="text-xs text-cream/75 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <a
              href={`https://wa.me/${WA_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-gold transition-colors font-semibold"
            >
              WhatsApp: 0838-5654-7027
            </a>
            <span>•</span>
            <button
              id="btn-footer-owner"
              type="button"
              onClick={onOpenOwner}
              className="hover:text-gold transition-colors font-semibold underline decoration-cream/30 underline-offset-2"
            >
              Panel Pemilik (PIN)
            </button>
            <span>•</span>
            <span>&copy; 2026 Rise bowl Syifaudin</span>
          </div>
        </div>
      </footer>
    </>
  );
}
