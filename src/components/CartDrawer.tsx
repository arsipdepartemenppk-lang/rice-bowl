import { useEffect, useRef, useState } from 'react';
import {
  WA_NUMBER,
  buildWhatsAppMessage,
  calculateOrderPricing,
  formatRupiah,
  getAllOrderableItems,
  getMayarApiBase,
  isMayarReady,
  type CustomerForm,
  type MenuItem,
  type PackageItem,
  type PayMethod,
  type PaymentNotif,
  type PaymentScheme,
  type PromoCode,
  type StoreSettings,
} from '../data/store';
import { CartDeliveryPicker } from './CartDeliveryPicker';

interface MayarPaymentInfo {
  orderId: string;
  invoiceId: string;
  paymentUrl: string;
  grossAmount: number;
  status: 'pending' | 'paid' | 'cancel';
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cart: Record<string, number>;
  menuItems: MenuItem[];
  packages: PackageItem[];
  promos: PromoCode[];
  appliedPromoCode: string | null;
  onApplyPromoCode: (code: string | null) => void;
  selectedPayMethod: PayMethod;
  onSelectPayMethod: (method: PayMethod) => void;
  paymentScheme: PaymentScheme;
  onSelectPaymentScheme: (scheme: PaymentScheme) => void;
  settings: StoreSettings;
  customer: CustomerForm;
  onCustomerChange: (next: CustomerForm) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onAddPaymentNotif: (notif: PaymentNotif) => void;
  onUpsertMayarNotif: (payload: {
    order_id: string;
    payment_status?: string;
    payment_type?: string;
    gross_amount?: number;
    customer?: { name?: string; address?: string };
  }) => void;
  onShowToast: (message: string, isSuccess?: boolean) => void;
  onCopy: (text: string, successMsg: string) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  cart,
  menuItems,
  packages,
  promos,
  appliedPromoCode,
  onApplyPromoCode,
  selectedPayMethod,
  onSelectPayMethod,
  paymentScheme,
  onSelectPaymentScheme,
  settings,
  customer,
  onCustomerChange,
  onUpdateQty,
  onRemoveItem,
  onAddPaymentNotif,
  onUpsertMayarNotif,
  onShowToast,
  onCopy,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState(appliedPromoCode || '');
  const [promoManualError, setPromoManualError] = useState<string | null>(null);
  const [pendingProofDataUrl, setPendingProofDataUrl] = useState<string | null>(null);
  const [confirmPaidMessage, setConfirmPaidMessage] = useState<string | null>(null);
  const [mayarBusy, setMayarBusy] = useState(false);
  const [mayarChecking, setMayarChecking] = useState(false);
  const [mayarPaymentInfo, setMayarPaymentInfo] = useState<MayarPaymentInfo | null>(null);
  const proofInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (appliedPromoCode) {
      setPromoInput(appliedPromoCode);
      setPromoManualError(null);
    }
  }, [appliedPromoCode]);

  const allOrderable = getAllOrderableItems(menuItems, packages);
  const itemsInCart = allOrderable.filter((item) => (cart[item.id] || 0) > 0);
  const count = itemsInCart.reduce((s, it) => s + (cart[it.id] || 0), 0);
  const hasMainBowl = itemsInCart.some((it) => it.category === 'utama');
  const hasEgg = (cart['telur-ceplok'] || 0) > 0;

  const pricing = calculateOrderPricing({
    cart,
    allOrderable,
    appliedPromoCode,
    promos,
    settings,
    distanceKm: customer.distanceKm,
  });
  const subtotal = pricing.subtotal;
  const discount = pricing.menuDiscount;
  const shippingDiscountTotal =
    pricing.firstMonthShippingDiscount +
    pricing.qtyShippingDiscount +
    pricing.promoShippingDiscount;
  const total = pricing.grandTotal;
  const chargeAmount = paymentScheme === 'full' ? total : pricing.dpAmount;
  const remainingAmount = paymentScheme === 'full' ? 0 : pricing.remainingAmount;
  const bankLabel = (settings.bankName || 'BCA').trim() || 'BCA';

  useEffect(() => {
    setMayarPaymentInfo(null);
    setConfirmPaidMessage(null);
  }, [chargeAmount, count, selectedPayMethod, paymentScheme]);

  const waMsg = buildWhatsAppMessage({
    cart,
    allOrderable,
    appliedPromoCode,
    promos,
    selectedPayMethod,
    paymentScheme,
    settings,
    customer,
  });

  const activeAppliedPromoObj = appliedPromoCode
    ? promos.find((p) => p.code === appliedPromoCode && p.active)
    : undefined;

  let promoStatusText: string | null = promoManualError;
  let promoStatusIsError = Boolean(promoManualError);
  if (!promoManualError && appliedPromoCode && activeAppliedPromoObj) {
    if (subtotal < activeAppliedPromoObj.minOrder) {
      promoStatusText = `Tambah ${formatRupiah(activeAppliedPromoObj.minOrder - subtotal)} lagi untuk memakai ${appliedPromoCode}.`;
      promoStatusIsError = true;
    } else if (activeAppliedPromoObj.type === 'shipping') {
      promoStatusText =
        pricing.promoShippingDiscount > 0
          ? `Promo ongkir ${appliedPromoCode} aktif! Hemat ongkir ${formatRupiah(pricing.promoShippingDiscount)}.`
          : `Kode ${appliedPromoCode} aktif (ongkir sudah Rp 0 dari subsidi jumlah pesanan).`;
      promoStatusIsError = false;
    } else if (discount > 0) {
      promoStatusText = `Kode ${appliedPromoCode} aktif! Hemat ${formatRupiah(discount)}.`;
      promoStatusIsError = false;
    }
  }

  function handleApplyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoManualError('Masukkan kode promo terlebih dahulu.');
      return;
    }
    const promo = promos.find((p) => p.code === code && p.active);
    if (!promo) {
      onApplyPromoCode(null);
      setPromoManualError('Kode promo tidak ditemukan atau sedang nonaktif.');
      return;
    }
    setPromoManualError(null);
    onApplyPromoCode(promo.code);
    if (subtotal >= promo.minOrder) {
      onShowToast(`Kode ${promo.code} berhasil dipakai!`);
    } else {
      onShowToast(
        `Kode ${promo.code} terpasang (min. belanja ${formatRupiah(promo.minOrder)}).`,
        false
      );
    }
  }

  function handleRemovePromo() {
    onApplyPromoCode(null);
    setPromoInput('');
    setPromoManualError(null);
    onShowToast('Kode promo dilepas.');
  }

  function handleProofFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const maxW = 540;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setPendingProofDataUrl(canvas.toDataURL('image/jpeg', 0.72));
        }
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  }

  function handleClearProof() {
    setPendingProofDataUrl(null);
    if (proofInputRef.current) proofInputRef.current.value = '';
  }

  function handleConfirmPaid() {
    if (itemsInCart.length === 0) {
      onShowToast('Keranjang masih kosong.', false);
      return;
    }
    const orderId =
      'RBS-' +
      Date.now().toString(36).toUpperCase().slice(-4) +
      String(Math.floor(10 + Math.random() * 90));
    const methodLabel =
      selectedPayMethod === 'dana'
        ? 'Transfer DANA'
        : selectedPayMethod === 'bank'
          ? `Rekening ${bankLabel}`
          : 'DP PO (Sisa COD di Tempat)';
    const schemeTag =
      paymentScheme === 'dp45'
        ? `DP 45% (${formatRupiah(chargeAmount)} dari ${formatRupiah(total)})`
        : `Lunas 100% (${formatRupiah(total)})`;
    const timeStr = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    onAddPaymentNotif({
      id: orderId,
      time: timeStr,
      customer: customer.nama.trim() || 'Pelanggan',
      address: customer.alamat.trim(),
      method: methodLabel,
      total: chargeAmount,
      promo:
        (discount > 0 || pricing.promoShippingDiscount > 0) && appliedPromoCode
          ? appliedPromoCode
          : null,
      itemsSummary: `${itemsInCart
        .map((it) => `${it.name} x${cart[it.id]}`)
        .join(', ')} • Ongkir ${pricing.distanceKm.toFixed(1)} km (${
        pricing.finalShippingFee === 0 ? 'Gratis' : formatRupiah(pricing.finalShippingFee)
      }) • ${schemeTag}`,
      proof: pendingProofDataUrl,
      status: 'pending',
    });

    setConfirmPaidMessage(
      `Notifikasi ${paymentScheme === 'dp45' ? 'DP 45%' : 'pembayaran'} ${orderId} terkirim ke Panel Pemilik! Jangan lupa lanjut kirim pesan WhatsApp.`
    );
    handleClearProof();
    onShowToast(`Konfirmasi ${paymentScheme === 'dp45' ? 'DP 45%' : 'bayar'} ${orderId} masuk ke Notifikasi Pemilik!`);
  }

  async function checkMayarStatus(info: MayarPaymentInfo, silent = false) {
    if (!isMayarReady(settings)) return;
    const base = getMayarApiBase(settings);
    if (!silent) setMayarChecking(true);
    try {
      const res = await fetch(
        `${base}/api/mayar/status?invoiceId=${encodeURIComponent(info.invoiceId)}&orderId=${encodeURIComponent(info.orderId)}`
      );
      if (!res.ok) {
        if (!silent) onShowToast('Gagal memeriksa status pembayaran Mayar.', false);
        return;
      }
      const data = (await res.json()) as {
        order_id?: string;
        payment_status?: 'paid' | 'pending' | 'cancel';
        payment_type?: string;
        gross_amount?: number;
      };
      const nextStatus = data.payment_status || 'pending';
      setMayarPaymentInfo((prev) =>
        prev && prev.invoiceId === info.invoiceId ? { ...prev, status: nextStatus } : prev
      );
      onUpsertMayarNotif({
        order_id: info.orderId,
        payment_status: nextStatus,
        payment_type: data.payment_type || 'Mayar',
        gross_amount: data.gross_amount ?? info.grossAmount,
        customer: {
          name: customer.nama.trim() || 'Pelanggan',
          address: customer.alamat.trim(),
        },
      });
      if (nextStatus === 'paid') {
        onShowToast(`LUNAS! Pembayaran ${info.orderId} diterima via Mayar.`);
      } else if (nextStatus === 'cancel') {
        onShowToast(`Tagihan Mayar ${info.orderId} kadaluarsa atau dibatalkan.`, false);
      } else if (!silent) {
        onShowToast(`Menunggu pembayaran Mayar untuk ${info.orderId}.`);
      }
    } catch {
      if (!silent) onShowToast('Tidak dapat memeriksa status tagihan Mayar.', false);
    } finally {
      if (!silent) setMayarChecking(false);
    }
  }

  useEffect(() => {
    if (!isOpen || !mayarPaymentInfo || mayarPaymentInfo.status !== 'pending') return;
    const interval = setInterval(() => {
      void checkMayarStatus(mayarPaymentInfo, true);
    }, 6000);
    return () => clearInterval(interval);
  }, [isOpen, mayarPaymentInfo?.invoiceId, mayarPaymentInfo?.status]);

  async function handleMayarPay() {
    if (itemsInCart.length === 0) {
      onShowToast('Keranjang masih kosong.', false);
      return;
    }
    if (!isMayarReady(settings)) {
      onShowToast('Aktifkan atau periksa URL HTTPS server Mayar di Panel Pemilik.', false);
      return;
    }
    const base = getMayarApiBase(settings);
    setMayarBusy(true);
    setMayarPaymentInfo(null);
    try {
      const cfgRes = await fetch(`${base}/api/mayar/config`);
      if (!cfgRes.ok) throw new Error('Gagal membaca konfigurasi Mayar');
      let cfg: { env?: string; configured?: boolean } = {};
      try {
        cfg = (await cfgRes.json()) as typeof cfg;
      } catch {
        throw new Error('Respons konfigurasi Mayar tidak valid.');
      }
      if (!cfg.configured) {
        onShowToast(
          'Server Mayar belum dikonfigurasi. Isi MAYAR_API_KEY di Secrets.',
          false
        );
        return;
      }

      const txRes = await fetch(`${base}/api/mayar/create-transaction`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: itemsInCart.map((it) => ({
            id: it.id,
            name: it.name,
            price: it.price,
            qty: cart[it.id],
          })),
          customer: {
            name: customer.nama.trim() || 'Pelanggan',
            address: customer.alamat.trim(),
          },
          promoCode: discount > 0 || pricing.promoShippingDiscount > 0 ? appliedPromoCode : null,
          discount,
          shippingFee: pricing.finalShippingFee,
          distanceKm: pricing.distanceKm,
          paymentScheme,
          note: customer.catatan.trim(),
        }),
      });
      let tx: {
        order_id?: string;
        invoice_id?: string;
        paymentUrl?: string;
        gross_amount?: number;
        error?: string;
      } = {};
      try {
        tx = (await txRes.json()) as typeof tx;
      } catch {
        tx = {};
      }
      if (
        !txRes.ok ||
        !tx.order_id ||
        !tx.invoice_id ||
        !tx.paymentUrl ||
        !/^https:\/\//i.test(tx.paymentUrl)
      ) {
        throw new Error(tx.error || 'Gagal membuat tagihan pembayaran Mayar');
      }

      const info: MayarPaymentInfo = {
        orderId: tx.order_id,
        invoiceId: tx.invoice_id,
        paymentUrl: tx.paymentUrl,
        grossAmount: Number(tx.gross_amount || chargeAmount),
        status: 'pending',
      };
      setMayarPaymentInfo(info);

      onUpsertMayarNotif({
        order_id: info.orderId,
        payment_status: 'pending',
        payment_type: 'Mayar Invoice',
        gross_amount: info.grossAmount,
        customer: {
          name: customer.nama.trim() || 'Pelanggan',
          address: customer.alamat.trim(),
        },
      });
      onShowToast(`Tagihan Mayar ${info.orderId} siap! Klik link bayar di keranjang.`);
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Tidak dapat membuat tagihan Mayar. Cek koneksi server di Panel Pemilik.';
      onShowToast(msg, false);
    } finally {
      setMayarBusy(false);
    }
  }

  const mayarReady = isMayarReady(settings) && count > 0;

  return (
    <>
      {/* Backdrop */}
      <div
        id="cart-backdrop"
        onClick={onClose}
        aria-hidden={!isOpen}
        className={`fixed inset-0 z-50 bg-roast/45 backdrop-blur-[2px] transition-opacity duration-250 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Slide-Over Drawer */}
      <aside
        id="cart-drawer"
        aria-label="Keranjang Pesanan PO"
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-md bg-cream flex flex-col shadow-2xl border-l border-cream-border transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-cream-soft border-b border-cream-border flex items-center justify-between">
          <div>
            <h2 className="font-heading font-extrabold text-lg text-roast">Keranjang Pesanan PO</h2>
            <p className="text-xs text-roast/70">Pesan langsung lewat WhatsApp 0838-5654-7027</p>
          </div>
          <button
            id="btn-close-cart"
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-cream flex items-center justify-center text-roast transition-colors"
            aria-label="Tutup keranjang"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Items */}
          <div id="cart-items-container" className="space-y-3">
            {itemsInCart.length === 0 ? (
              <div className="bg-cream-soft border border-dashed border-cream-border rounded-2xl p-6 text-center">
                <p className="font-heading font-bold text-roast text-base">
                  Keranjang PO masih kosong
                </p>
                <p className="text-xs text-roast/70 mt-1 mb-4">
                  Yuk pilih menu rice bowl favoritmu terlebih dahulu.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="bg-terracotta hover:bg-terracotta-dark text-white font-bold text-xs px-5 py-2 rounded-full transition-colors"
                >
                  Pilih Menu
                </button>
              </div>
            ) : (
              itemsInCart.map((item) => {
                const qty = cart[item.id] || 0;
                return (
                  <div
                    key={item.id}
                    className="bg-cream-soft rounded-2xl p-3.5 border border-cream-border flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-heading font-bold text-sm text-roast leading-snug">
                        {item.name}
                      </p>
                      <p className="text-xs text-roast/65 mt-0.5">
                        {formatRupiah(item.price)} / porsi
                      </p>
                      <p className="text-xs font-bold text-terracotta mt-1">
                        {formatRupiah(item.price * qty)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, -1)}
                        className="w-7 h-7 rounded-full bg-cream border border-cream-border text-roast font-extrabold text-sm hover:bg-terracotta hover:text-white transition-colors"
                        aria-label={`Kurangi ${item.name}`}
                      >
                        −
                      </button>
                      <span className="font-heading font-bold text-sm text-roast w-6 text-center">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, 1)}
                        className="w-7 h-7 rounded-full bg-terracotta text-white font-extrabold text-sm hover:bg-terracotta-dark transition-colors"
                        aria-label={`Tambah ${item.name}`}
                      >
                        +
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="ml-1 w-7 h-7 rounded-full text-roast/50 hover:text-terracotta hover:bg-terracotta/10 flex items-center justify-center transition-colors"
                        aria-label={`Hapus ${item.name}`}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Quick Add-on Prompt */}
          {hasMainBowl && !hasEgg && (
            <div
              id="cart-addon-prompt"
              className="bg-gold/10 border border-gold/30 rounded-2xl p-3.5 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs font-bold text-roast">Mau tambah Ekstra Telur Ceplok?</p>
                <p className="text-[11px] text-roast/75">Cuma +Rp 3.000 biar makin mantap!</p>
              </div>
              <button
                type="button"
                id="btn-quick-egg"
                onClick={() => {
                  onUpdateQty('telur-ceplok', 1);
                  onShowToast('Ekstra Telur Ceplok ditambahkan!');
                }}
                className="shrink-0 bg-gold hover:bg-[#cf8e2d] text-roast font-bold text-xs px-3 py-1.5 rounded-full transition-colors"
              >
                + Tambah
              </button>
            </div>
          )}

          {/* Delivery Distance & Automatic Ongkir */}
          <CartDeliveryPicker
            customer={customer}
            onCustomerChange={onCustomerChange}
            settings={settings}
            pricing={pricing}
            onShowToast={onShowToast}
          />

          {/* Promo Code Input */}
          <div id="cart-promo-wrap" className="bg-cream-soft rounded-2xl p-3.5 border border-cream-border space-y-2">
            <label htmlFor="input-promo-code" className="block text-xs font-bold text-roast">
              Punya Kode Promo? (Diskon Menu / Ongkir)
            </label>
            <div className="flex items-center gap-2">
              <input
                id="input-promo-code"
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleApplyPromo();
                  }
                }}
                placeholder="Contoh: POHEMAT / ONGKIRGRATIS"
                className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-cream border border-cream-border text-xs sm:text-sm font-semibold uppercase text-roast placeholder:font-normal placeholder:normal-case placeholder:text-roast/40 focus:outline-none focus:border-terracotta"
              />
              <button
                id="btn-apply-promo"
                type="button"
                onClick={handleApplyPromo}
                className="shrink-0 bg-roast hover:bg-terracotta text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors"
              >
                Pakai
              </button>
              {appliedPromoCode && (
                <button
                  id="btn-remove-promo"
                  type="button"
                  onClick={handleRemovePromo}
                  className="shrink-0 bg-terracotta/10 hover:bg-terracotta/20 text-terracotta font-bold text-xs px-3 py-2 rounded-xl transition-colors"
                >
                  Hapus
                </button>
              )}
            </div>
            {promoStatusText && (
              <p
                id="promo-feedback"
                className={`text-[11px] font-semibold ${
                  promoStatusIsError ? 'text-terracotta' : 'text-leaf'
                }`}
              >
                {promoStatusText}
              </p>
            )}
          </div>

          {/* Payment Method & Mandatory 45% DP Selector */}
          <div id="cart-payment-wrap" className="bg-cream-soft rounded-2xl p-3.5 border border-cream-border space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-roast">Pilih Opsi Pembayaran</p>
              <span className="px-2 py-0.5 rounded-full bg-terracotta/12 text-terracotta text-[10px] font-extrabold">
                PO Wajib DP 45%
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Metode pembayaran">
              {(
                [
                  { id: 'dana', label: 'DANA' },
                  { id: 'bank', label: `Rekening ${bankLabel}` },
                  { id: 'cod', label: 'Bayar di Tempat' },
                ] as const
              ).map((m) => {
                const active = selectedPayMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onSelectPayMethod(m.id)}
                    className={`pay-method-btn px-2 py-2 rounded-xl text-[11px] sm:text-xs font-bold border transition-colors ${
                      active
                        ? 'bg-terracotta text-white border-terracotta'
                        : 'bg-cream text-roast border-cream-border hover:border-terracotta/50'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            {count > 0 && (
              <div
                id="cart-dp-box"
                className="bg-terracotta/8 border border-terracotta/25 rounded-xl p-2.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-extrabold text-terracotta">
                    Skema Bayar Pre-Order (Wajib DP 45% dulu)
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    id="btn-scheme-dp45"
                    type="button"
                    onClick={() => onSelectPaymentScheme('dp45')}
                    className={`px-2.5 py-1.5 rounded-lg border text-left transition-colors ${
                      paymentScheme === 'dp45'
                        ? 'bg-terracotta text-white border-terracotta'
                        : 'bg-cream text-roast border-cream-border'
                    }`}
                  >
                    <span className="block text-[10px] font-bold opacity-90">Wajib DP 45% Dulu</span>
                    <span className="block text-xs font-extrabold">{formatRupiah(pricing.dpAmount)}</span>
                  </button>
                  <button
                    id="btn-scheme-full"
                    type="button"
                    onClick={() => onSelectPaymentScheme('full')}
                    className={`px-2.5 py-1.5 rounded-lg border text-left transition-colors ${
                      paymentScheme === 'full'
                        ? 'bg-leaf text-white border-leaf'
                        : 'bg-cream text-roast border-cream-border'
                    }`}
                  >
                    <span className="block text-[10px] font-bold opacity-90">Bayar Penuh 100%</span>
                    <span className="block text-xs font-extrabold">{formatRupiah(total)}</span>
                  </button>
                </div>
                <div className="flex items-center justify-between text-[11px] text-roast/85 pt-0.5">
                  <span>
                    Bayar sekarang:{' '}
                    <strong className="text-terracotta">{formatRupiah(chargeAmount)}</strong>
                  </span>
                  <span>
                    Sisa saat diantar:{' '}
                    <strong className="text-roast">{formatRupiah(remainingAmount)}</strong>
                  </span>
                </div>
              </div>
            )}

            <div id="cart-payment-detail" className="text-[11px] text-roast/80 bg-cream rounded-xl p-2.5 border border-cream-border space-y-1.5">
              {selectedPayMethod === 'dana' &&
                (settings.danaNumber ? (
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <strong className="text-roast">DANA: {settings.danaNumber}</strong>
                      {settings.danaName && (
                        <>
                          <br />
                          <span className="text-roast/70">a.n. {settings.danaName}</span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onCopy(settings.danaNumber, 'Nomor DANA disalin!')}
                      className="shrink-0 text-terracotta font-bold hover:underline"
                    >
                      Salin
                    </button>
                  </div>
                ) : (
                  'Nomor DANA akan diinfokan lewat WhatsApp (atau atur dulu di Panel Pemilik).'
                ))}

              {selectedPayMethod === 'bank' &&
                (settings.bankNumber ? (
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <strong className="text-roast">
                        Rekening {bankLabel}: {settings.bankNumber}
                      </strong>
                      {settings.bankHolder && (
                        <>
                          <br />
                          <span className="text-roast/70">a.n. {settings.bankHolder}</span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onCopy(
                          settings.bankNumber.replace(/[\s-]+/g, ''),
                          `No. Rekening ${bankLabel} disalin!`
                        )
                      }
                      className="shrink-0 text-terracotta font-bold hover:underline"
                    >
                      Salin
                    </button>
                  </div>
                ) : (
                  `Nomor Rekening ${bankLabel} akan diinfokan lewat WhatsApp (atau atur dulu di Panel Pemilik).`
                ))}

              {selectedPayMethod === 'cod' && (
                <div className="space-y-1">
                  <p>
                    <strong className="text-roast">Bayar di Tempat (COD):</strong> Pelunasan sisa{' '}
                    <strong>{count > 0 ? formatRupiah(remainingAmount) : '55%'}</strong> dibayar
                    tunai saat pesanan rice bowl tiba.
                  </p>
                  <p className="text-[10px] text-terracotta font-semibold">
                    Khusus PO wajib bayar dulu DP 45% ({count > 0 ? formatRupiah(pricing.dpAmount) : '45%'}) via DANA, Rekening {bankLabel}, atau tombol Mayar di bawah untuk mengunci pesanan.
                  </p>
                </div>
              )}
            </div>

            {count > 0 && (
              <div id="cart-transfer-proof-box" className="space-y-2 pt-1">
                <label htmlFor="input-transfer-proof" className="block text-[11px] font-semibold text-roast/75">
                  Bukti Transfer {paymentScheme === 'dp45' ? `DP 45% (${formatRupiah(chargeAmount)})` : 'Pembayaran'} via DANA / {bankLabel} (opsional)
                </label>
                <input
                  ref={proofInputRef}
                  id="input-transfer-proof"
                  type="file"
                  accept="image/*"
                  onChange={handleProofFileChange}
                  className="w-full text-[11px] text-roast/80 file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-[11px] file:font-bold file:bg-gold/20 file:text-roast hover:file:bg-gold/30 cursor-pointer"
                />
                {pendingProofDataUrl && (
                  <div id="transfer-proof-preview-wrap" className="flex items-center gap-2">
                    <img
                      id="transfer-proof-preview"
                      src={pendingProofDataUrl}
                      alt="Bukti transfer"
                      className="w-12 h-12 rounded-lg object-cover border border-cream-border"
                    />
                    <button
                      id="btn-clear-proof"
                      type="button"
                      onClick={handleClearProof}
                      className="text-[11px] font-bold text-terracotta hover:underline"
                    >
                      Hapus bukti
                    </button>
                  </div>
                )}
                <button
                  id="btn-confirm-paid"
                  type="button"
                  onClick={handleConfirmPaid}
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-gold/25 hover:bg-gold/40 border border-gold/50 text-roast font-bold text-xs py-2 px-3 rounded-xl transition-colors"
                >
                  <svg
                    className="w-3.5 h-3.5 text-leaf shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  <span>
                    Saya Sudah Transfer {paymentScheme === 'dp45' ? 'DP 45%' : 'Lunas'} (Kirim Notifikasi)
                  </span>
                </button>
                {confirmPaidMessage && (
                  <p
                    id="confirm-paid-status"
                    className="text-[11px] font-semibold text-leaf bg-leaf/10 px-2.5 py-1.5 rounded-lg"
                  >
                    {confirmPaidMessage}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Customer Form */}
          <form
            id="order-form"
            onSubmit={(e) => e.preventDefault()}
            className="space-y-3 pt-2 border-t border-cream-border"
          >
            <p className="font-heading font-bold text-sm text-roast">
              Data Pengantaran (untuk pesan WA)
            </p>
            <div>
              <label htmlFor="input-nama" className="block text-xs font-semibold text-roast/80 mb-1">
                Nama Pemesan
              </label>
              <input
                id="input-nama"
                type="text"
                value={customer.nama}
                onChange={(e) => onCustomerChange({ ...customer, nama: e.target.value })}
                placeholder="Contoh: Rina"
                className="w-full px-3.5 py-2 rounded-xl bg-cream-soft border border-cream-border text-sm text-roast placeholder:text-roast/40 focus:outline-none focus:border-terracotta"
              />
            </div>
            <div>
              <label htmlFor="input-alamat" className="block text-xs font-semibold text-roast/80 mb-1">
                Alamat / Patokan di Pegagan atau Palimanan
              </label>
              <textarea
                id="input-alamat"
                rows={2}
                value={customer.alamat}
                onChange={(e) => onCustomerChange({ ...customer, alamat: e.target.value })}
                placeholder="Contoh: Blok ..., dekat masjid/warung ..."
                className="w-full px-3.5 py-2 rounded-xl bg-cream-soft border border-cream-border text-sm text-roast placeholder:text-roast/40 focus:outline-none focus:border-terracotta resize-none"
              />
            </div>
            <div>
              <label htmlFor="input-catatan" className="block text-xs font-semibold text-roast/80 mb-1">
                Catatan (opsional)
              </label>
              <input
                id="input-catatan"
                type="text"
                value={customer.catatan}
                onChange={(e) => onCustomerChange({ ...customer, catatan: e.target.value })}
                placeholder="Contoh: jadwal PO hari Sabtu / tidak terlalu pedas"
                className="w-full px-3.5 py-2 rounded-xl bg-cream-soft border border-cream-border text-sm text-roast placeholder:text-roast/40 focus:outline-none focus:border-terracotta"
              />
            </div>
          </form>

          {/* Live WA Preview */}
          {itemsInCart.length > 0 && (
            <div id="wa-preview-box" className="bg-cream-soft rounded-2xl p-3.5 border border-cream-border">
              <p className="text-[11px] font-bold uppercase tracking-wide text-roast/60 mb-1.5">
                Pratinjau Pesan WhatsApp
              </p>
              <pre
                id="wa-preview-text"
                className="text-xs text-roast/85 whitespace-pre-wrap font-body leading-relaxed"
              >
                {waMsg}
              </pre>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="px-5 py-4 bg-cream-soft border-t border-cream-border space-y-2.5">
          {count > 0 && (
            <div className="space-y-1 text-xs">
              <div className="flex items-center justify-between text-roast/75">
                <span>Subtotal Menu ({pricing.totalQty} item)</span>
                <span className="font-semibold text-roast">{formatRupiah(subtotal)}</span>
              </div>
              {discount > 0 && appliedPromoCode && (
                <div id="cart-discount-row" className="flex items-center justify-between font-semibold text-leaf">
                  <span>
                    Diskon Promo (<span id="cart-discount-code">{appliedPromoCode}</span>)
                  </span>
                  <span id="cart-discount-amount">-{formatRupiah(discount)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-roast/75">
                <span>
                  Ongkir ({pricing.distanceKm.toFixed(1)} km)
                  {shippingDiscountTotal > 0 && (
                    <span className="text-leaf font-semibold ml-1">
                      (Hemat {formatRupiah(shippingDiscountTotal)})
                    </span>
                  )}
                </span>
                <span className={`font-bold ${pricing.finalShippingFee === 0 ? 'text-leaf' : 'text-roast'}`}>
                  {pricing.finalShippingFee === 0
                    ? 'Gratis (Rp 0)'
                    : formatRupiah(pricing.finalShippingFee)}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-1 border-t border-cream-border">
            <span className="text-sm font-bold text-roast">Total Pesanan</span>
            <span id="cart-total-price" className="font-heading font-extrabold text-xl text-terracotta">
              {formatRupiah(total)}
            </span>
          </div>
          {count > 0 && (
            <div className="flex items-center justify-between text-xs font-bold bg-terracotta/10 text-terracotta px-3 py-1.5 rounded-xl">
              <span>{paymentScheme === 'dp45' ? 'Wajib DP PO 45% (Bayar Dulu)' : 'Bayar Penuh 100%'}</span>
              <span>{formatRupiah(chargeAmount)}</span>
            </div>
          )}
          <p className="text-[11px] text-roast/60 -mt-0.5">
            {count > 0
              ? paymentScheme === 'dp45'
                ? `Sisa ${formatRupiah(remainingAmount)} dibayar saat diantar • Ongkir (${pricing.distanceKm.toFixed(1)} km) sudah masuk.`
                : `Sudah termasuk ongkir otomatis (${pricing.distanceKm.toFixed(1)} km) & promo.`
              : 'Khusus PO wajib DP 45% di awal • Ongkir otomatis sesuai jarak, jumlah pesanan, & promo.'}
          </p>

          {mayarReady && (
            <button
              id="btn-pay-mayar"
              type="button"
              disabled={mayarBusy}
              onClick={handleMayarPay}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#0B4F8A] hover:bg-[#083C69] text-white font-bold text-xs sm:text-sm py-2.5 px-4 rounded-full transition-colors shadow-sm disabled:opacity-60"
            >
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                />
              </svg>
              <span>
                {mayarBusy
                  ? 'Menyiapkan pembayaran Mayar...'
                  : paymentScheme === 'dp45'
                    ? `Bayar DP 45% via Mayar (${formatRupiah(chargeAmount)})`
                    : `Bayar Lunas via Mayar (${formatRupiah(chargeAmount)})`}
              </span>
            </button>
          )}

          {mayarPaymentInfo && (
            <div className="bg-cream-soft border border-[#0B4F8A]/25 rounded-2xl p-3 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-roast">Tagihan {mayarPaymentInfo.orderId}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    mayarPaymentInfo.status === 'paid'
                      ? 'bg-leaf/15 text-leaf'
                      : mayarPaymentInfo.status === 'cancel'
                        ? 'bg-terracotta/15 text-terracotta'
                        : 'bg-gold/25 text-roast'
                  }`}
                >
                  {mayarPaymentInfo.status === 'paid'
                    ? 'Lunas'
                    : mayarPaymentInfo.status === 'cancel'
                      ? 'Kadaluarsa'
                      : 'Menunggu Bayar'}
                </span>
              </div>
              {mayarPaymentInfo.status === 'pending' && (
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={mayarPaymentInfo.paymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 text-center bg-[#0B4F8A] hover:bg-[#083C69] text-white font-bold text-xs py-2 px-3 rounded-full transition-colors"
                  >
                    Buka Halaman Pembayaran Mayar &rarr;
                  </a>
                  <button
                    type="button"
                    disabled={mayarChecking}
                    onClick={() => void checkMayarStatus(mayarPaymentInfo, false)}
                    className="px-3 py-2 rounded-full bg-cream border border-cream-border hover:border-terracotta text-xs font-bold text-roast transition-colors disabled:opacity-60"
                  >
                    {mayarChecking ? 'Mengecek...' : 'Cek Status'}
                  </button>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            <button
              id="btn-copy-order"
              type="button"
              disabled={itemsInCart.length === 0}
              onClick={() => {
                if (itemsInCart.length > 0) {
                  onCopy(waMsg, 'Format pesanan berhasil disalin!');
                }
              }}
              className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 bg-cream hover:bg-white text-roast border border-cream-border font-bold text-xs sm:text-sm py-2.5 px-3 rounded-full transition-colors disabled:opacity-50"
            >
              <span>Salin Pesan</span>
            </button>
            <a
              id="btn-send-wa"
              href={`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waMsg)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="sm:col-span-3 inline-flex items-center justify-center gap-2 bg-leaf hover:bg-[#4E7727] text-white font-bold text-xs sm:text-sm py-2.5 px-4 rounded-full transition-colors shadow-sm"
            >
              <span>
                {itemsInCart.length > 0 ? 'Kirim Pesanan via WA' : 'Tanya Jadwal PO via WA'}
              </span>
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}
