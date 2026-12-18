import { useEffect, useRef, useState } from 'react';
import {
  DAY_DISPLAY_ORDER,
  DAY_NAMES,
  formatRupiah,
  type MenuCategory,
  type MenuItem,
  type PackageItem,
  type PaymentNotif,
  type PromoCode,
  type PromoType,
  type StoreHours,
  type StoreSettings,
} from '../data/store';

type OwnerTab = 'menu' | 'promo' | 'hours' | 'settings' | 'notifs' | 'security';

interface OwnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  isUnlocked: boolean;
  ownerPin: string;
  onUnlock: () => void;
  onLock: () => void;
  onUpdatePin: (newPin: string) => boolean;
  menuItems: MenuItem[];
  onSaveMenuItems: (items: MenuItem[]) => boolean;
  onResetMenuItems: () => void;
  onDeleteMenuItem: (id: string, name: string) => void;
  promos: PromoCode[];
  onSavePromos: (promos: PromoCode[], disableCode?: string) => void;
  packages: PackageItem[];
  onSavePackages: (packages: PackageItem[]) => void;
  hours: StoreHours;
  onSaveHours: (hours: StoreHours) => void;
  settings: StoreSettings;
  onSaveSettings: (settings: StoreSettings) => void;
  notifs: PaymentNotif[];
  pendingNotifCount: number;
  onUpdateNotifStatus: (notifId: string, status: 'verified' | 'rejected') => void;
  onDeleteNotif: (notifId: string) => void;
  onClearDoneNotifs: () => void;
  onShowToast: (message: string, isSuccess?: boolean) => void;
}

export function OwnerModal({
  isOpen,
  onClose,
  isUnlocked,
  ownerPin,
  onUnlock,
  onLock,
  onUpdatePin,
  menuItems,
  onSaveMenuItems,
  onResetMenuItems,
  onDeleteMenuItem,
  promos,
  onSavePromos,
  packages,
  onSavePackages,
  hours,
  onSaveHours,
  settings,
  onSaveSettings,
  notifs,
  pendingNotifCount,
  onUpdateNotifStatus,
  onDeleteNotif,
  onClearDoneNotifs,
  onShowToast,
}: OwnerModalProps) {
  const [activeTab, setActiveTab] = useState<OwnerTab>('menu');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const pinFieldRef = useRef<HTMLInputElement | null>(null);

  // Tab 1: Menu form state
  const [editItemId, setEditItemId] = useState('');
  const [menuName, setMenuName] = useState('');
  const [menuCategory, setMenuCategory] = useState<MenuCategory>('utama');
  const [menuPrice, setMenuPrice] = useState('');
  const [menuBadge, setMenuBadge] = useState('');
  const [menuMeta, setMenuMeta] = useState('');
  const [menuDesc, setMenuDesc] = useState('');
  const [pendingImageDataUrl, setPendingImageDataUrl] = useState<string | null>(null);
  const [menuError, setMenuError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmResetArmed, setConfirmResetArmed] = useState(false);
  const menuImageInputRef = useRef<HTMLInputElement | null>(null);
  const menuNameInputRef = useRef<HTMLInputElement | null>(null);

  // Tab 2: Promo & Packages state
  const [promoCode, setPromoCode] = useState('');
  const [promoType, setPromoType] = useState<PromoType>('fixed');
  const [promoValue, setPromoValue] = useState('');
  const [promoMin, setPromoMin] = useState('0');
  const [promoError, setPromoError] = useState('');
  const [pkgPriceDrafts, setPkgPriceDrafts] = useState<Record<string, string>>({});

  // Tab 3: Hours state
  const [hoursDraft, setHoursDraft] = useState<StoreHours>(hours);

  // Tab 4: Settings state
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);
  const [latDraft, setLatDraft] = useState(String(settings.lat));
  const [lngDraft, setLngDraft] = useState(String(settings.lng));
  const [shipNumDrafts, setShipNumDrafts] = useState({
    shippingBaseKm: String(settings.shippingBaseKm ?? 1),
    shippingBaseFee: String(settings.shippingBaseFee ?? 2000),
    shippingPerKmFee: String(settings.shippingPerKmFee ?? 2000),
    shippingHalfDiscQty: String(settings.shippingHalfDiscQty ?? 3),
    shippingFreeQty: String(settings.shippingFreeQty ?? 6),
    shippingFreeMinSubtotal: String(settings.shippingFreeMinSubtotal ?? 100000),
    firstMonthPromoDays: String(settings.firstMonthPromoDays ?? 30),
  });
  const [duitkuHealthText, setDuitkuHealthText] = useState('');
  const [duitkuHealthOk, setDuitkuHealthOk] = useState<boolean | null>(null);

  // Tab 6: Security PIN state
  const [pinOld, setPinOld] = useState('');
  const [pinNew, setPinNew] = useState('');
  const [pinConfirm, setPinConfirm] = useState('');
  const [pinChangeError, setPinChangeError] = useState('');

  useEffect(() => {
    if (isOpen && !isUnlocked) {
      setPinInput('');
      setPinError('');
      setConfirmDeleteId(null);
      setConfirmResetArmed(false);
      const t = setTimeout(() => pinFieldRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, [isOpen, isUnlocked]);

  useEffect(() => {
    const map: Record<string, string> = {};
    packages.forEach((p) => {
      map[p.id] = String(p.price);
    });
    setPkgPriceDrafts(map);
  }, [packages]);

  useEffect(() => {
    setHoursDraft(JSON.parse(JSON.stringify(hours)) as StoreHours);
  }, [hours]);

  useEffect(() => {
    setSettingsDraft(settings);
    setLatDraft(String(settings.lat ?? ''));
    setLngDraft(String(settings.lng ?? ''));
    setShipNumDrafts({
      shippingBaseKm: String(settings.shippingBaseKm ?? 1),
      shippingBaseFee: String(settings.shippingBaseFee ?? 2000),
      shippingPerKmFee: String(settings.shippingPerKmFee ?? 2000),
      shippingHalfDiscQty: String(settings.shippingHalfDiscQty ?? 3),
      shippingFreeQty: String(settings.shippingFreeQty ?? 6),
      shippingFreeMinSubtotal: String(settings.shippingFreeMinSubtotal ?? 100000),
      firstMonthPromoDays: String(settings.firstMonthPromoDays ?? 30),
    });
  }, [settings]);

  useEffect(() => {
    if (!confirmResetArmed) return;
    const t = setTimeout(() => setConfirmResetArmed(false), 4000);
    return () => clearTimeout(t);
  }, [confirmResetArmed]);

  function resetMenuForm() {
    setEditItemId('');
    setMenuName('');
    setMenuCategory('utama');
    setMenuPrice('');
    setMenuBadge('');
    setMenuMeta('');
    setMenuDesc('');
    setPendingImageDataUrl(null);
    setMenuError('');
    if (menuImageInputRef.current) menuImageInputRef.current.value = '';
  }

  function handleClose() {
    resetMenuForm();
    onClose();
  }

  function handlePinSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pinInput.trim() === ownerPin) {
      setPinError('');
      onUnlock();
      onShowToast('Berhasil masuk sebagai pemilik.');
    } else {
      setPinError('PIN salah. Coba periksa kembali PIN pemilik.');
    }
  }

  function handleMenuImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setMenuError('Pilih file gambar (JPG, PNG, atau WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) => {
      const result = ev.target?.result;
      if (typeof result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setPendingImageDataUrl(canvas.toDataURL('image/jpeg', 0.8));
          setMenuError('');
        }
      };
      img.onerror = () => setMenuError('Gagal membaca gambar. Coba pilih foto lain.');
      img.src = result;
    };
    reader.readAsDataURL(file);
  }

  function handleMenuSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = menuName.trim();
    const price = parseInt(menuPrice, 10);
    const defaultBadge =
      menuCategory === 'tambahan'
        ? 'Tambahan'
        : menuCategory === 'minuman'
          ? 'Minuman'
          : menuCategory === 'penutup'
            ? 'Penutup'
            : 'Baru';
    const defaultMeta =
      menuCategory === 'tambahan'
        ? 'Harga per porsi'
        : menuCategory === 'minuman'
          ? 'Cup bening • Siap minum dingin'
          : menuCategory === 'penutup'
            ? 'Porsi rumahan • Makanan penutup'
            : 'Paper bowl 650 ml • Tutup bening & sendok putih';
    const defaultDesc =
      menuCategory === 'tambahan'
        ? 'Tambahan lauk untuk melengkapi pesanan rice bowl.'
        : menuCategory === 'minuman'
          ? 'Minuman segar pendamping rice bowl rumahan.'
          : menuCategory === 'penutup'
            ? 'Makanan penutup manis rumahan untuk melengkapi makanmu.'
            : 'Rice bowl rumahan hangat dibuat segar sesuai jadwal Pre-Order.';

    const badge = menuBadge.trim() || defaultBadge;
    const meta = menuMeta.trim() || defaultMeta;
    const description = menuDesc.trim() || defaultDesc;

    if (!name) {
      setMenuError('Nama menu wajib diisi.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setMenuError('Masukkan harga yang valid (lebih dari 0).');
      return;
    }

    let nextItems: MenuItem[];
    if (editItemId) {
      nextItems = menuItems.map((m) =>
        m.id === editItemId
          ? {
              ...m,
              name,
              category: menuCategory,
              badge,
              price,
              meta,
              description,
              image: pendingImageDataUrl,
              alt: name,
            }
          : m
      );
    } else {
      const slug =
        name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 24) || 'menu';
      const newId = `${slug}-${Date.now().toString(36)}`;
      nextItems = [
        ...menuItems,
        {
          id: newId,
          name,
          category: menuCategory,
          badge,
          price,
          meta,
          description,
          image: pendingImageDataUrl,
          alt: name,
        },
      ];
    }

    if (!onSaveMenuItems(nextItems)) return;
    resetMenuForm();
    setConfirmResetArmed(false);
    onShowToast(editItemId ? `${name} berhasil diperbarui!` : `${name} berhasil ditambahkan!`);
  }

  function handlePopulateEdit(item: MenuItem) {
    setConfirmDeleteId(null);
    setEditItemId(item.id);
    setMenuName(item.name || '');
    setMenuCategory(item.category || 'utama');
    setMenuPrice(String(item.price || ''));
    setMenuBadge(item.badge || '');
    setMenuMeta(item.meta || '');
    setMenuDesc(item.description || '');
    setPendingImageDataUrl(item.image || null);
    setMenuError('');
    if (menuImageInputRef.current) menuImageInputRef.current.value = '';
    setTimeout(() => menuNameInputRef.current?.focus(), 20);
  }

  function handleAddPromo(e: React.FormEvent) {
    e.preventDefault();
    const code = promoCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const value = parseInt(promoValue, 10);
    const minOrder = Math.max(0, parseInt(promoMin || '0', 10) || 0);
    if (!code || !Number.isFinite(value) || value <= 0 || (promoType === 'percent' && value > 90)) {
      setPromoError('Isi kode promo (huruf/angka) dan nilai diskon yang valid (persen maks. 90%).');
      return;
    }
    setPromoError('');
    const entry: PromoCode = { code, type: promoType, value, minOrder, active: true };
    const idx = promos.findIndex((p) => p.code === code);
    const next = idx >= 0 ? promos.map((p, i) => (i === idx ? entry : p)) : [...promos, entry];
    onSavePromos(next);
    setPromoCode('');
    setPromoValue('');
    setPromoMin('0');
    onShowToast(`Kode promo ${code} disimpan!`);
  }

  async function handleTestDuitku() {
    const rawUrl = (settingsDraft.duitkuUrl || '').trim().replace(/\/+$/, '');
    if (
      rawUrl &&
      (!/^https:\/\//i.test(rawUrl) || /^https:\/\/(localhost|127\.0\.0\.1)/i.test(rawUrl))
    ) {
      setDuitkuHealthText(
        'Gunakan URL HTTPS publik server Duitku (atau kosongkan untuk memakai server bawaan).'
      );
      setDuitkuHealthOk(false);
      return;
    }
    setDuitkuHealthText('Mengecek...');
    setDuitkuHealthOk(null);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(`${rawUrl}/api/health`, { signal: controller.signal });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = (await res.json()) as {
        gateway?: string;
        mode?: string;
        configured?: boolean;
      };
      setDuitkuHealthText(
        `Terhubung (${data.gateway || 'duitku'} • ${data.mode || 'sandbox'}) • ${
          data.configured
            ? 'Kredensial siap'
            : 'DUITKU_MERCHANT_CODE / DUITKU_API_KEY belum diisi di Secrets'
        }`
      );
      setDuitkuHealthOk(true);
    } catch {
      setDuitkuHealthText('Tidak dapat terhubung ke server tersebut.');
      setDuitkuHealthOk(false);
    } finally {
      clearTimeout(timer);
    }
  }

  function handleSaveSettingsSubmit(e: React.FormEvent) {
    e.preventDefault();
    const latVal = parseFloat(latDraft);
    const lngVal = parseFloat(lngDraft);
    const baseKmVal = parseFloat(shipNumDrafts.shippingBaseKm);
    const baseFeeVal = parseInt(shipNumDrafts.shippingBaseFee, 10);
    const perKmVal = parseInt(shipNumDrafts.shippingPerKmFee, 10);
    const halfQtyVal = parseInt(shipNumDrafts.shippingHalfDiscQty, 10);
    const freeQtyVal = parseInt(shipNumDrafts.shippingFreeQty, 10);
    const freeMinSubVal = parseInt(shipNumDrafts.shippingFreeMinSubtotal, 10);
    const fmDaysVal = parseInt(shipNumDrafts.firstMonthPromoDays, 10);

    const safeHalfQty = Number.isFinite(halfQtyVal) ? Math.max(1, halfQtyVal) : 3;
    const safeFreeQty = Number.isFinite(freeQtyVal)
      ? Math.max(safeHalfQty, freeQtyVal)
      : Math.max(safeHalfQty, 6);

    onSaveSettings({
      ...settingsDraft,
      storeAddress: settingsDraft.storeAddress.trim() || settings.storeAddress,
      gmapsUrl: settingsDraft.gmapsUrl.trim(),
      lat: Number.isFinite(latVal) ? latVal : -6.6957929,
      lng: Number.isFinite(lngVal) ? lngVal : 108.4284848,
      danaNumber: settingsDraft.danaNumber.trim(),
      danaName: settingsDraft.danaName.trim(),
      bankName: settingsDraft.bankName.trim() || 'BCA',
      bankNumber: settingsDraft.bankNumber.trim(),
      bankHolder: settingsDraft.bankHolder.trim(),
      duitkuUrl: settingsDraft.duitkuUrl.trim().replace(/\/+$/, ''),
      shippingBaseKm: Number.isFinite(baseKmVal) ? Math.min(25, Math.max(0.5, baseKmVal)) : 1,
      shippingBaseFee: Number.isFinite(baseFeeVal) ? Math.max(0, baseFeeVal) : 2000,
      shippingPerKmFee: Number.isFinite(perKmVal) ? Math.max(0, perKmVal) : 2000,
      shippingHalfDiscQty: safeHalfQty,
      shippingFreeQty: safeFreeQty,
      shippingFreeMinSubtotal: Number.isFinite(freeMinSubVal) ? Math.max(0, freeMinSubVal) : 100000,
      firstMonthPromoEnabled: Boolean(settingsDraft.firstMonthPromoEnabled),
      firstMonthPromoFee: Math.max(0, Math.round(Number(settingsDraft.firstMonthPromoFee) || 0)),
      firstMonthPromoStart:
        /^\d{4}-\d{2}-\d{2}$/.test(settingsDraft.firstMonthPromoStart || '')
          ? settingsDraft.firstMonthPromoStart
          : '2026-12-18',
      firstMonthPromoDays: Number.isFinite(fmDaysVal) ? Math.min(365, Math.max(1, fmDaysVal)) : 30,
    });
    onShowToast('Pengaturan Maps, ongkir, pembayaran & Duitku berhasil disimpan!');
  }

  function handleChangePinSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (pinOld.trim() !== ownerPin) {
      setPinChangeError('PIN saat ini tidak sesuai.');
      return;
    }
    if (!/^\d{4,10}$/.test(pinNew.trim())) {
      setPinChangeError('PIN baru harus berupa 4–10 digit angka.');
      return;
    }
    if (pinNew.trim() !== pinConfirm.trim()) {
      setPinChangeError('Konfirmasi PIN baru tidak sama.');
      return;
    }
    setPinChangeError('');
    if (onUpdatePin(pinNew.trim())) {
      setPinOld('');
      setPinNew('');
      setPinConfirm('');
      onShowToast('PIN pemilik berhasil diperbarui!');
    }
  }

  if (!isOpen) return null;

  return (
    <>
      <div
        id="owner-backdrop"
        onClick={handleClose}
        className="fixed inset-0 z-50 bg-roast/50 backdrop-blur-[2px]"
        aria-hidden="true"
      />
      <div
        id="owner-modal"
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 pointer-events-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby="owner-modal-title"
      >
        <div className="pointer-events-auto bg-cream w-full max-w-2xl max-h-[92vh] rounded-3xl shadow-2xl border border-cream-border flex flex-col overflow-hidden">
          {/* Modal Header */}
          <div className="px-5 py-4 bg-cream-soft border-b border-cream-border flex items-center justify-between gap-3 shrink-0">
            <div>
              <h2 id="owner-modal-title" className="font-heading font-extrabold text-lg text-roast">
                Panel Pemilik Rise bowl Syifaudin
              </h2>
              <p id="owner-header-sub" className="text-xs text-roast/70">
                {isUnlocked
                  ? 'Kelola menu, paket & promo, jam buka tutup, serta PIN pemilik.'
                  : 'Khusus pemilik usaha — masukkan PIN untuk mengakses pengaturan.'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {isUnlocked && (
                <button
                  id="btn-owner-logout"
                  type="button"
                  onClick={() => {
                    onLock();
                    onShowToast('Panel pemilik dikunci kembali.');
                  }}
                  className="px-3 py-1.5 rounded-full bg-cream border border-cream-border hover:border-terracotta text-xs font-bold text-roast transition-colors"
                >
                  Kunci
                </button>
              )}
              <button
                id="btn-close-owner"
                type="button"
                onClick={handleClose}
                className="w-9 h-9 rounded-full hover:bg-cream flex items-center justify-center text-roast transition-colors"
                aria-label="Tutup panel pemilik"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          </div>

          {!isUnlocked ? (
            /* PIN Login View */
            <div id="owner-login-view" className="p-6 sm:p-8 flex flex-col items-center justify-center text-center">
              <div className="w-14 h-14 rounded-2xl bg-terracotta/10 text-terracotta flex items-center justify-center mb-4">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 11V7a4 4 0 018 0v4" />
                </svg>
              </div>
              <h3 className="font-heading font-extrabold text-xl text-roast">Masuk Sebagai Pemilik</h3>
              <p className="text-xs sm:text-sm text-roast/75 mt-1.5 max-w-sm">
                Hanya pemilik yang dapat menambah/mengubah menu, mengatur paket &amp; promo, serta
                mengubah jam buka tutup.
              </p>
              <form id="owner-pin-form" onSubmit={handlePinSubmit} className="mt-5 w-full max-w-xs space-y-3" noValidate>
                <input
                  ref={pinFieldRef}
                  id="owner-pin-input"
                  type="password"
                  inputMode="numeric"
                  maxLength={10}
                  autoComplete="off"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Masukkan PIN Pemilik"
                  className="w-full px-4 py-3 rounded-2xl bg-cream-soft border border-cream-border text-center text-lg font-extrabold tracking-[0.35em] text-roast placeholder:text-sm placeholder:font-normal placeholder:tracking-normal focus:outline-none focus:border-terracotta"
                />
                {pinError && (
                  <p id="owner-pin-error" className="text-xs font-semibold text-terracotta bg-terracotta/10 px-3 py-2 rounded-xl">
                    {pinError}
                  </p>
                )}
                <button
                  type="submit"
                  className="w-full bg-terracotta hover:bg-terracotta-dark text-white font-bold text-sm py-3 rounded-full transition-colors shadow-warm-sm"
                >
                  Buka Panel Pemilik
                </button>
              </form>
              <p className="text-[11px] text-roast/55 mt-4">
                PIN awal dapat diubah kapan saja di dalam tab <strong>Keamanan PIN</strong>.
              </p>
            </div>
          ) : (
            /* Unlocked Owner Dashboard View */
            <div id="owner-dashboard-view" className="flex-1 flex flex-col overflow-hidden">
              {/* Tabs */}
              <div className="px-4 sm:px-5 pt-3 pb-2 bg-cream-soft border-b border-cream-border flex items-center gap-1.5 overflow-x-auto shrink-0">
                {(
                  [
                    { key: 'menu', label: 'Menu' },
                    { key: 'promo', label: 'Paket & Promo' },
                    { key: 'hours', label: 'Jam Buka' },
                    { key: 'settings', label: 'Maps & Bayar' },
                    { key: 'notifs', label: 'Notifikasi Bayar' },
                    { key: 'security', label: 'Keamanan PIN' },
                  ] as const
                ).map((tab) => {
                  const active = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`owner-tab-btn whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors ${
                        tab.key === 'notifs' ? 'inline-flex items-center gap-1.5' : ''
                      } ${
                        active
                          ? 'bg-terracotta text-white'
                          : 'text-roast/75 hover:bg-cream'
                      }`}
                    >
                      <span>{tab.label}</span>
                      {tab.key === 'notifs' && pendingNotifCount > 0 && (
                        <span
                          id="owner-tab-notif-count"
                          className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-gold text-roast text-[10px] font-extrabold"
                        >
                          {pendingNotifCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Scrollable Tab Content */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
                {/* TAB 1: MENU */}
                {activeTab === 'menu' && (
                  <div id="owner-tab-menu" className="owner-tab-panel space-y-6">
                    <form
                      id="owner-menu-form"
                      onSubmit={handleMenuSubmit}
                      className="bg-cream-soft rounded-2xl p-4 sm:p-5 border border-cream-border space-y-3.5"
                      noValidate
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 id="owner-form-heading" className="font-heading font-extrabold text-base text-roast">
                          {editItemId ? 'Ubah Menu' : 'Tambah Menu Baru'}
                        </h3>
                        {editItemId && (
                          <button
                            id="btn-cancel-edit"
                            type="button"
                            onClick={resetMenuForm}
                            className="text-xs font-bold text-terracotta hover:underline"
                          >
                            Batal Edit
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="sm:col-span-2">
                          <label htmlFor="owner-input-name" className="block text-xs font-semibold text-roast/80 mb-1">
                            Nama Menu <span className="text-terracotta">*</span>
                          </label>
                          <input
                            ref={menuNameInputRef}
                            id="owner-input-name"
                            type="text"
                            value={menuName}
                            onChange={(e) => setMenuName(e.target.value)}
                            placeholder="Contoh: Rice Bowl Ayam Lada Hitam"
                            className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast placeholder:text-roast/40 focus:outline-none focus:border-terracotta"
                          />
                        </div>
                        <div>
                          <label htmlFor="owner-input-category" className="block text-xs font-semibold text-roast/80 mb-1">
                            Kategori
                          </label>
                          <select
                            id="owner-input-category"
                            value={menuCategory}
                            onChange={(e) => setMenuCategory(e.target.value as MenuCategory)}
                            className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                          >
                            <option value="utama">Menu Utama</option>
                            <option value="tambahan">Tambahan</option>
                            <option value="minuman">Minuman</option>
                            <option value="penutup">Makanan Penutup</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="owner-input-price" className="block text-xs font-semibold text-roast/80 mb-1">
                            Harga (Rp) <span className="text-terracotta">*</span>
                          </label>
                          <input
                            id="owner-input-price"
                            type="number"
                            min={500}
                            step={500}
                            value={menuPrice}
                            onChange={(e) => setMenuPrice(e.target.value)}
                            placeholder="Contoh: 16000"
                            className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast placeholder:text-roast/40 focus:outline-none focus:border-terracotta"
                          />
                        </div>
                        <div>
                          <label htmlFor="owner-input-badge" className="block text-xs font-semibold text-roast/80 mb-1">
                            Label Singkat (opsional)
                          </label>
                          <input
                            id="owner-input-badge"
                            type="text"
                            maxLength={20}
                            value={menuBadge}
                            onChange={(e) => setMenuBadge(e.target.value)}
                            placeholder="Contoh: Baru / Pedas / Favorit"
                            className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast placeholder:text-roast/40 focus:outline-none focus:border-terracotta"
                          />
                        </div>
                        <div>
                          <label htmlFor="owner-input-meta" className="block text-xs font-semibold text-roast/80 mb-1">
                            Info Kemasan (opsional)
                          </label>
                          <input
                            id="owner-input-meta"
                            type="text"
                            value={menuMeta}
                            onChange={(e) => setMenuMeta(e.target.value)}
                            placeholder="Contoh: Paper bowl 650 ml • Tutup bening"
                            className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast placeholder:text-roast/40 focus:outline-none focus:border-terracotta"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="owner-input-desc" className="block text-xs font-semibold text-roast/80 mb-1">
                            Deskripsi Menu
                          </label>
                          <textarea
                            id="owner-input-desc"
                            rows={2}
                            value={menuDesc}
                            onChange={(e) => setMenuDesc(e.target.value)}
                            placeholder="Ceritakan isi lauk, bumbu, dan pelengkapnya..."
                            className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast placeholder:text-roast/40 focus:outline-none focus:border-terracotta resize-none"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <label htmlFor="owner-input-image" className="block text-xs font-semibold text-roast/80 mb-1">
                            Foto Menu (opsional, dari galeri/file)
                          </label>
                          <div className="flex flex-wrap items-center gap-3">
                            <input
                              ref={menuImageInputRef}
                              id="owner-input-image"
                              type="file"
                              accept="image/*"
                              onChange={handleMenuImageChange}
                              className="text-xs text-roast/80 file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-gold/20 file:text-roast hover:file:bg-gold/30 cursor-pointer"
                            />
                            {pendingImageDataUrl && (
                              <button
                                id="btn-clear-image"
                                type="button"
                                onClick={() => {
                                  setPendingImageDataUrl(null);
                                  if (menuImageInputRef.current) menuImageInputRef.current.value = '';
                                }}
                                className="text-xs font-bold text-terracotta hover:underline"
                              >
                                Hapus Foto
                              </button>
                            )}
                          </div>
                          {pendingImageDataUrl && (
                            <div id="owner-image-preview-wrap" className="mt-2.5 flex items-center gap-3">
                              <img
                                id="owner-image-preview"
                                src={pendingImageDataUrl}
                                alt="Pratinjau foto menu"
                                className="w-24 aspect-[4/3] object-cover rounded-xl border border-cream-border"
                              />
                              <span className="text-[11px] text-roast/65">
                                Foto otomatis diperkecil agar penyimpanan ringan.
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {menuError && (
                        <p id="owner-form-error" className="text-xs font-semibold text-terracotta bg-terracotta/10 px-3 py-2 rounded-xl">
                          {menuError}
                        </p>
                      )}

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="submit"
                          id="btn-save-menu"
                          className="inline-flex items-center justify-center gap-1.5 bg-terracotta hover:bg-terracotta-dark text-white font-bold text-sm px-5 py-2.5 rounded-full transition-colors shadow-warm-sm"
                        >
                          <span>{editItemId ? 'Perbarui Menu' : 'Simpan Menu'}</span>
                        </button>
                      </div>
                    </form>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-heading font-extrabold text-base text-roast">
                          Daftar Menu Saat Ini (<span id="owner-menu-count">{menuItems.length}</span>)
                        </h3>
                        <button
                          id="btn-reset-menu"
                          type="button"
                          onClick={() => {
                            if (!confirmResetArmed) {
                              setConfirmResetArmed(true);
                              return;
                            }
                            setConfirmResetArmed(false);
                            setConfirmDeleteId(null);
                            resetMenuForm();
                            onResetMenuItems();
                          }}
                          className="text-xs font-bold text-roast/65 hover:text-terracotta transition-colors"
                        >
                          {confirmResetArmed ? 'Yakin Reset? Klik Lagi' : 'Reset ke Menu Bawaan'}
                        </button>
                      </div>

                      <div id="owner-menu-list" className="space-y-2.5">
                        {menuItems.length === 0 ? (
                          <div className="bg-cream-soft border border-dashed border-cream-border rounded-2xl p-4 text-center text-xs text-roast/70">
                            Belum ada menu. Tambahkan menu baru di form atas.
                          </div>
                        ) : (
                          menuItems.map((item) => {
                            const isConfirming = confirmDeleteId === item.id;
                            const catLabel =
                              item.category === 'tambahan'
                                ? 'Tambahan'
                                : item.category === 'minuman'
                                  ? 'Minuman'
                                  : item.category === 'penutup'
                                    ? 'Makanan Penutup'
                                    : 'Menu Utama';

                            return (
                              <div
                                key={item.id}
                                className="bg-cream-soft rounded-2xl p-3 border border-cream-border flex items-center justify-between gap-3"
                              >
                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                  {item.image ? (
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      className="w-14 h-11 rounded-xl object-cover border border-cream-border shrink-0"
                                    />
                                  ) : (
                                    <div className="w-14 h-11 rounded-xl bg-gold/15 border border-cream-border flex items-center justify-center shrink-0 text-[10px] font-bold text-roast/70">
                                      {item.category === 'tambahan' ? 'Add-on' : 'Bowl'}
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <p className="font-heading font-bold text-sm text-roast truncate">
                                      {item.name}
                                    </p>
                                    <p className="text-[11px] text-roast/70">
                                      {catLabel} •{' '}
                                      <strong className="text-terracotta">
                                        {formatRupiah(item.price)}
                                      </strong>
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handlePopulateEdit(item)}
                                    className="px-3 py-1.5 rounded-full bg-cream hover:bg-white border border-cream-border text-xs font-bold text-roast transition-colors"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (isConfirming) {
                                        if (editItemId === item.id) resetMenuForm();
                                        setConfirmDeleteId(null);
                                        onDeleteMenuItem(item.id, item.name);
                                      } else {
                                        setConfirmDeleteId(item.id);
                                      }
                                    }}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${
                                      isConfirming
                                        ? 'bg-terracotta text-white'
                                        : 'bg-terracotta/10 hover:bg-terracotta/20 text-terracotta'
                                    }`}
                                  >
                                    {isConfirming ? 'Yakin?' : 'Hapus'}
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: PAKET & PROMO */}
                {activeTab === 'promo' && (
                  <div id="owner-tab-promo" className="owner-tab-panel space-y-6">
                    <form
                      id="owner-promo-form"
                      onSubmit={handleAddPromo}
                      className="bg-cream-soft rounded-2xl p-4 sm:p-5 border border-cream-border space-y-3"
                      noValidate
                    >
                      <h3 className="font-heading font-extrabold text-base text-roast">
                        Tambah Kode Promo Baru
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="promo-input-code" className="block text-xs font-semibold text-roast/80 mb-1">
                            Kode Promo <span className="text-terracotta">*</span>
                          </label>
                          <input
                            id="promo-input-code"
                            type="text"
                            maxLength={16}
                            value={promoCode}
                            onChange={(e) => setPromoCode(e.target.value)}
                            placeholder="Contoh: JUMATBERKAH"
                            className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm uppercase text-roast focus:outline-none focus:border-terracotta"
                          />
                        </div>
                        <div>
                          <label htmlFor="promo-input-type" className="block text-xs font-semibold text-roast/80 mb-1">
                            Jenis Diskon
                          </label>
                          <select
                            id="promo-input-type"
                            value={promoType}
                            onChange={(e) => setPromoType(e.target.value as PromoType)}
                            className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                          >
                            <option value="fixed">Potongan Nominal Menu (Rp)</option>
                            <option value="percent">Potongan Persen Menu (%)</option>
                            <option value="shipping">Potongan / Gratis Ongkir (Rp)</option>
                          </select>
                        </div>
                        <div>
                          <label htmlFor="promo-input-value" className="block text-xs font-semibold text-roast/80 mb-1">
                            Nilai Diskon <span className="text-terracotta">*</span>
                          </label>
                          <input
                            id="promo-input-value"
                            type="number"
                            min={1}
                            value={promoValue}
                            onChange={(e) => setPromoValue(e.target.value)}
                            placeholder="Contoh: 3000 atau 10"
                            className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                          />
                        </div>
                        <div>
                          <label htmlFor="promo-input-min" className="block text-xs font-semibold text-roast/80 mb-1">
                            Minimal Belanja (Rp)
                          </label>
                          <input
                            id="promo-input-min"
                            type="number"
                            min={0}
                            step={1000}
                            value={promoMin}
                            onChange={(e) => setPromoMin(e.target.value)}
                            className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                          />
                        </div>
                      </div>
                      {promoError && (
                        <p id="promo-form-error" className="text-xs font-semibold text-terracotta bg-terracotta/10 px-3 py-2 rounded-xl">
                          {promoError}
                        </p>
                      )}
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="bg-terracotta hover:bg-terracotta-dark text-white font-bold text-xs sm:text-sm px-5 py-2 rounded-full transition-colors"
                        >
                          Tambah Kode Promo
                        </button>
                      </div>
                    </form>

                    <div className="space-y-2.5">
                      <h3 className="font-heading font-extrabold text-base text-roast">
                        Daftar Kode Promo
                      </h3>
                      <div id="owner-promo-list" className="space-y-2">
                        {promos.length === 0 ? (
                          <p className="text-xs text-roast/65 bg-cream-soft p-3 rounded-xl border border-dashed border-cream-border text-center">
                            Belum ada kode promo.
                          </p>
                        ) : (
                          promos.map((p, idx) => (
                            <div
                              key={p.code}
                              className="bg-cream-soft rounded-2xl p-3 border border-cream-border flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="font-heading font-bold text-sm text-roast">
                                  {p.code}{' '}
                                  <span
                                    className={`text-[11px] font-semibold ${
                                      p.active ? 'text-leaf' : 'text-roast/45'
                                    }`}
                                  >
                                    ({p.active ? 'Aktif' : 'Nonaktif'})
                                  </span>
                                </p>
                                <p className="text-[11px] text-roast/70">
                                  {p.type === 'percent'
                                    ? `Diskon ${p.value}%`
                                    : p.type === 'shipping'
                                      ? `Potongan Ongkir s/d ${formatRupiah(p.value)}`
                                      : `Potongan ${formatRupiah(p.value)}`}{' '}
                                  • Min. {formatRupiah(p.minOrder)}
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = promos.map((item, i) =>
                                      i === idx ? { ...item, active: !item.active } : item
                                    );
                                    const becomingInactive = p.active;
                                    onSavePromos(
                                      next,
                                      becomingInactive ? p.code : undefined
                                    );
                                  }}
                                  className="px-2.5 py-1 rounded-full bg-cream border border-cream-border text-[11px] font-bold text-roast hover:border-terracotta"
                                >
                                  {p.active ? 'Nonaktifkan' : 'Aktifkan'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const next = promos.filter((_, i) => i !== idx);
                                    onSavePromos(next, p.code);
                                    onShowToast(`Kode ${p.code} dihapus.`);
                                  }}
                                  className="px-2.5 py-1 rounded-full bg-terracotta/10 text-terracotta text-[11px] font-bold hover:bg-terracotta/20"
                                >
                                  Hapus
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-2 border-t border-cream-border">
                      <h3 className="font-heading font-extrabold text-base text-roast">
                        Paket Hemat (Ubah Harga / Status)
                      </h3>
                      <div id="owner-packages-list" className="space-y-2.5">
                        {packages.map((pkg, idx) => (
                          <div
                            key={pkg.id}
                            className="bg-cream-soft rounded-2xl p-3 border border-cream-border space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-heading font-bold text-sm text-roast">{pkg.name}</p>
                                <p className="text-[11px] text-roast/65 truncate">{pkg.itemsText}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = packages.map((item, i) =>
                                    i === idx ? { ...item, active: !item.active } : item
                                  );
                                  onSavePackages(next);
                                }}
                                className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                                  pkg.active
                                    ? 'bg-leaf/15 text-leaf'
                                    : 'bg-cream border border-cream-border text-roast/60'
                                }`}
                              >
                                {pkg.active ? 'Aktif' : 'Nonaktif'}
                              </button>
                            </div>
                            <div className="flex items-center gap-2">
                              <label className="text-[11px] font-semibold text-roast/70 shrink-0">
                                Harga Paket (Rp)
                              </label>
                              <input
                                type="number"
                                min={1000}
                                step={500}
                                value={pkgPriceDrafts[pkg.id] ?? String(pkg.price)}
                                onChange={(e) =>
                                  setPkgPriceDrafts((prev) => ({
                                    ...prev,
                                    [pkg.id]: e.target.value,
                                  }))
                                }
                                className="w-28 px-2.5 py-1 rounded-lg bg-cream border border-cream-border text-xs font-bold text-roast"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const val = parseInt(pkgPriceDrafts[pkg.id] || '', 10);
                                  if (Number.isFinite(val) && val > 0) {
                                    const saveAmt = Math.max(0, (pkg.normalPrice || 0) - val);
                                    const badge =
                                      saveAmt > 0 ? `Hemat ${formatRupiah(saveAmt)}` : 'Paket Hemat';
                                    const next = packages.map((item, i) =>
                                      i === idx ? { ...item, price: val, badge } : item
                                    );
                                    onSavePackages(next);
                                    onShowToast(`Harga ${pkg.name} diperbarui.`);
                                  }
                                }}
                                className="px-3 py-1 rounded-full bg-roast text-white text-[11px] font-bold hover:bg-terracotta transition-colors"
                              >
                                Simpan
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 3: JAM BUKA */}
                {activeTab === 'hours' && (
                  <div id="owner-tab-hours" className="owner-tab-panel space-y-5">
                    <div className="bg-cream-soft rounded-2xl p-4 border border-cream-border space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h3 className="font-heading font-extrabold text-sm text-roast">
                            Mode Tutup Sementara (Sesuai Google Maps)
                          </h3>
                          <p className="text-[11px] text-roast/70">
                            Aktifkan saat listing Google Maps masih Tutup Sementara / hanya melayani PO.
                          </p>
                        </div>
                        <label className="inline-flex items-center cursor-pointer shrink-0">
                          <input
                            id="hours-force-closed"
                            type="checkbox"
                            checked={hoursDraft.forceClosed}
                            onChange={(e) =>
                              setHoursDraft((prev) => ({
                                ...prev,
                                forceClosed: e.target.checked,
                              }))
                            }
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-cream-border peer-focus:outline-none rounded-full peer peer-checked:bg-terracotta relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
                        </label>
                      </div>
                      <input
                        id="hours-override-note"
                        type="text"
                        value={hoursDraft.overrideNote}
                        onChange={(e) =>
                          setHoursDraft((prev) => ({ ...prev, overrideNote: e.target.value }))
                        }
                        placeholder="Catatan status (opsional, contoh: Buka kembali Senin depan)"
                        className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-xs sm:text-sm text-roast focus:outline-none focus:border-terracotta"
                      />
                    </div>

                    <div id="owner-hours-rows" className="space-y-2.5">
                      {DAY_DISPLAY_ORDER.map((d) => {
                        const cfg = hoursDraft.days?.[d] || {
                          open: false,
                          start: '07:00',
                          end: '12:00',
                          start2: '15:30',
                          end2: '21:00',
                        };
                        return (
                          <div
                            key={d}
                            className="bg-cream-soft rounded-2xl p-3 border border-cream-border space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <label className="inline-flex items-center gap-2 min-w-[96px] text-sm font-bold text-roast cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={cfg.open}
                                  onChange={(e) =>
                                    setHoursDraft((prev) => ({
                                      ...prev,
                                      days: {
                                        ...prev.days,
                                        [d]: { ...cfg, open: e.target.checked },
                                      },
                                    }))
                                  }
                                  className="accent-[#C85A27] w-4 h-4"
                                />
                                <span>{DAY_NAMES[d]}</span>
                              </label>
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <div className="flex items-center gap-1">
                                  <span className="text-[10px] font-semibold text-roast/60">Sesi 1:</span>
                                  <input
                                    type="time"
                                    value={cfg.start}
                                    onChange={(e) =>
                                      setHoursDraft((prev) => ({
                                        ...prev,
                                        days: {
                                          ...prev.days,
                                          [d]: { ...cfg, start: e.target.value || '07:00' },
                                        },
                                      }))
                                    }
                                    className="px-2 py-1 rounded-lg bg-cream border border-cream-border text-roast font-semibold"
                                  />
                                  <span className="text-roast/50">–</span>
                                  <input
                                    type="time"
                                    value={cfg.end}
                                    onChange={(e) =>
                                      setHoursDraft((prev) => ({
                                        ...prev,
                                        days: {
                                          ...prev.days,
                                          [d]: { ...cfg, end: e.target.value || '12:00' },
                                        },
                                      }))
                                    }
                                    className="px-2 py-1 rounded-lg bg-cream border border-cream-border text-roast font-semibold"
                                  />
                                </div>
                                <div className="flex items-center gap-1">
                                  <span className="text-[10px] font-semibold text-roast/60">Sesi 2:</span>
                                  <input
                                    type="time"
                                    value={cfg.start2 || ''}
                                    onChange={(e) =>
                                      setHoursDraft((prev) => ({
                                        ...prev,
                                        days: {
                                          ...prev.days,
                                          [d]: { ...cfg, start2: e.target.value },
                                        },
                                      }))
                                    }
                                    className="px-2 py-1 rounded-lg bg-cream border border-cream-border text-roast font-semibold"
                                  />
                                  <span className="text-roast/50">–</span>
                                  <input
                                    type="time"
                                    value={cfg.end2 || ''}
                                    onChange={(e) =>
                                      setHoursDraft((prev) => ({
                                        ...prev,
                                        days: {
                                          ...prev.days,
                                          [d]: { ...cfg, end2: e.target.value },
                                        },
                                      }))
                                    }
                                    className="px-2 py-1 rounded-lg bg-cream border border-cream-border text-roast font-semibold"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex justify-end">
                      <button
                        id="btn-save-hours"
                        type="button"
                        onClick={() => {
                          onSaveHours({
                            ...hoursDraft,
                            overrideNote: hoursDraft.overrideNote.trim(),
                          });
                          onShowToast('Jam buka tutup berhasil disimpan!');
                        }}
                        className="bg-terracotta hover:bg-terracotta-dark text-white font-bold text-sm px-6 py-2.5 rounded-full transition-colors shadow-warm-sm"
                      >
                        Simpan Jam Buka
                      </button>
                    </div>
                  </div>
                )}

                {/* TAB 4: MAPS & BAYAR */}
                {activeTab === 'settings' && (
                  <div id="owner-tab-settings" className="owner-tab-panel space-y-5">
                    <form id="owner-settings-form" onSubmit={handleSaveSettingsSubmit} className="space-y-4" noValidate>
                      <div className="bg-cream-soft rounded-2xl p-4 border border-cream-border space-y-3">
                        <h3 className="font-heading font-extrabold text-sm text-roast">
                          Integrasi Toko Google Maps
                        </h3>
                        <div>
                          <label htmlFor="set-store-address" className="block text-xs font-semibold text-roast/80 mb-1">
                            Alamat Lengkap Toko
                          </label>
                          <input
                            id="set-store-address"
                            type="text"
                            value={settingsDraft.storeAddress}
                            onChange={(e) =>
                              setSettingsDraft((prev) => ({
                                ...prev,
                                storeAddress: e.target.value,
                              }))
                            }
                            placeholder="Contoh: Desa Pegagan, Kec. Palimanan, Kab. Cirebon"
                            className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                          />
                        </div>
                        <div>
                          <label htmlFor="set-gmaps-url" className="block text-xs font-semibold text-roast/80 mb-1">
                            Link Google Maps Toko (opsional)
                          </label>
                          <input
                            id="set-gmaps-url"
                            type="url"
                            value={settingsDraft.gmapsUrl}
                            onChange={(e) =>
                              setSettingsDraft((prev) => ({
                                ...prev,
                                gmapsUrl: e.target.value,
                              }))
                            }
                            placeholder="Tempel link dari Google Maps (Bagikan -> Salin link)"
                            className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="set-map-lat" className="block text-xs font-semibold text-roast/80 mb-1">
                              Latitude
                            </label>
                            <input
                              id="set-map-lat"
                              type="number"
                              step="any"
                              value={latDraft}
                              onChange={(e) => setLatDraft(e.target.value)}
                              placeholder="-6.699722"
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                            />
                          </div>
                          <div>
                            <label htmlFor="set-map-lng" className="block text-xs font-semibold text-roast/80 mb-1">
                              Longitude
                            </label>
                            <input
                              id="set-map-lng"
                              type="number"
                              step="any"
                              value={lngDraft}
                              onChange={(e) => setLngDraft(e.target.value)}
                              placeholder="108.426111"
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="bg-cream-soft rounded-2xl p-4 border border-cream-border space-y-3">
                        <h3 className="font-heading font-extrabold text-sm text-roast">
                          Rekening Transfer DANA
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label htmlFor="set-dana-number" className="block text-xs font-semibold text-roast/80 mb-1">
                              Nomor DANA
                            </label>
                            <input
                              id="set-dana-number"
                              type="text"
                              value={settingsDraft.danaNumber}
                              onChange={(e) =>
                                setSettingsDraft((prev) => ({
                                  ...prev,
                                  danaNumber: e.target.value,
                                }))
                              }
                              placeholder="Contoh: 0838-5654-7027"
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                            />
                          </div>
                          <div>
                            <label htmlFor="set-dana-name" className="block text-xs font-semibold text-roast/80 mb-1">
                              Atas Nama (DANA)
                            </label>
                            <input
                              id="set-dana-name"
                              type="text"
                              value={settingsDraft.danaName}
                              onChange={(e) =>
                                setSettingsDraft((prev) => ({
                                  ...prev,
                                  danaName: e.target.value,
                                }))
                              }
                              placeholder="Nama pemilik akun DANA"
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="bg-cream-soft rounded-2xl p-4 border border-cream-border space-y-3">
                        <h3 className="font-heading font-extrabold text-sm text-roast">
                          Rekening BCA (Transfer Bank)
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label htmlFor="set-bank-name" className="block text-xs font-semibold text-roast/80 mb-1">
                              Nama Bank
                            </label>
                            <input
                              id="set-bank-name"
                              type="text"
                              value={settingsDraft.bankName}
                              onChange={(e) =>
                                setSettingsDraft((prev) => ({
                                  ...prev,
                                  bankName: e.target.value,
                                }))
                              }
                              placeholder="BCA"
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                            />
                          </div>
                          <div>
                            <label htmlFor="set-bank-number" className="block text-xs font-semibold text-roast/80 mb-1">
                              No. Rekening
                            </label>
                            <input
                              id="set-bank-number"
                              type="text"
                              value={settingsDraft.bankNumber}
                              onChange={(e) =>
                                setSettingsDraft((prev) => ({
                                  ...prev,
                                  bankNumber: e.target.value,
                                }))
                              }
                              placeholder="Masukkan nomor rekening"
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                            />
                          </div>
                          <div>
                            <label htmlFor="set-bank-holder" className="block text-xs font-semibold text-roast/80 mb-1">
                              Atas Nama
                            </label>
                            <input
                              id="set-bank-holder"
                              type="text"
                              value={settingsDraft.bankHolder}
                              onChange={(e) =>
                                setSettingsDraft((prev) => ({
                                  ...prev,
                                  bankHolder: e.target.value,
                                }))
                              }
                              placeholder="Nama pemilik rekening"
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="bg-cream-soft rounded-2xl p-4 border border-cream-border space-y-3">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <h3 className="font-heading font-extrabold text-sm text-roast">
                              Payment Gateway Duitku (Otomatis)
                            </h3>
                            <p className="text-[11px] text-roast/70">
                              Aktifkan pembayaran otomatis via Duitku (QRIS, Virtual Account, &amp;
                              E-Wallet). Kosongkan URL untuk memakai server bawaan.
                            </p>
                          </div>
                          <label className="inline-flex items-center cursor-pointer shrink-0">
                            <input
                              id="set-duitku-enabled"
                              type="checkbox"
                              checked={settingsDraft.duitkuEnabled}
                              onChange={(e) =>
                                setSettingsDraft((prev) => ({
                                  ...prev,
                                  duitkuEnabled: e.target.checked,
                                }))
                              }
                              className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-cream-border peer-focus:outline-none rounded-full peer peer-checked:bg-leaf relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
                          </label>
                        </div>
                        <div>
                          <label htmlFor="set-duitku-url" className="block text-xs font-semibold text-roast/80 mb-1">
                            URL Server Duitku Eksternal (opsional, HTTPS)
                          </label>
                          <input
                            id="set-duitku-url"
                            type="url"
                            value={settingsDraft.duitkuUrl}
                            onChange={(e) =>
                              setSettingsDraft((prev) => ({
                                ...prev,
                                duitkuUrl: e.target.value,
                              }))
                            }
                            placeholder="Kosongkan untuk memakai server bawaan (/api/*)"
                            className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            id="btn-test-duitku"
                            type="button"
                            onClick={handleTestDuitku}
                            className="px-3.5 py-1.5 rounded-full bg-cream border border-cream-border hover:border-terracotta text-xs font-bold text-roast transition-colors"
                          >
                            Cek Koneksi Server
                          </button>
                          {duitkuHealthText && (
                            <span
                              id="duitku-health-status"
                              className={`text-[11px] font-semibold ${
                                duitkuHealthOk === true
                                  ? 'text-leaf'
                                  : duitkuHealthOk === false
                                    ? 'text-terracotta'
                                    : 'text-roast/70'
                              }`}
                            >
                              {duitkuHealthText}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="bg-cream-soft rounded-2xl p-4 border border-cream-border space-y-3">
                        <div>
                          <h3 className="font-heading font-extrabold text-sm text-roast">
                            Tarif Ongkir Otomatis (Jarak &amp; Jumlah Pesanan)
                          </h3>
                          <p className="text-[11px] text-roast/70">
                            Ongkir di keranjang otomatis dihitung berdasarkan jarak GPS/area dan
                            subsidi jumlah pesanan.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label htmlFor="set-ship-base-km" className="block text-xs font-semibold text-roast/80 mb-1">
                              Jarak Dasar (km)
                            </label>
                            <input
                              id="set-ship-base-km"
                              type="number"
                              min={0.5}
                              step={0.5}
                              value={shipNumDrafts.shippingBaseKm}
                              onChange={(e) =>
                                setShipNumDrafts((prev) => ({
                                  ...prev,
                                  shippingBaseKm: e.target.value,
                                }))
                              }
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                            />
                          </div>
                          <div>
                            <label htmlFor="set-ship-base-fee" className="block text-xs font-semibold text-roast/80 mb-1">
                              Tarif Dasar (Rp)
                            </label>
                            <input
                              id="set-ship-base-fee"
                              type="number"
                              min={0}
                              step={500}
                              value={shipNumDrafts.shippingBaseFee}
                              onChange={(e) =>
                                setShipNumDrafts((prev) => ({
                                  ...prev,
                                  shippingBaseFee: e.target.value,
                                }))
                              }
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                            />
                          </div>
                          <div>
                            <label htmlFor="set-ship-per-km" className="block text-xs font-semibold text-roast/80 mb-1">
                              Tarif / km Berikutnya (Rp)
                            </label>
                            <input
                              id="set-ship-per-km"
                              type="number"
                              min={0}
                              step={500}
                              value={shipNumDrafts.shippingPerKmFee}
                              onChange={(e) =>
                                setShipNumDrafts((prev) => ({
                                  ...prev,
                                  shippingPerKmFee: e.target.value,
                                }))
                              }
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                            />
                          </div>
                          <div>
                            <label htmlFor="set-ship-half-qty" className="block text-xs font-semibold text-roast/80 mb-1">
                              Min. Item Subsidi 50%
                            </label>
                            <input
                              id="set-ship-half-qty"
                              type="number"
                              min={1}
                              value={shipNumDrafts.shippingHalfDiscQty}
                              onChange={(e) =>
                                setShipNumDrafts((prev) => ({
                                  ...prev,
                                  shippingHalfDiscQty: e.target.value,
                                }))
                              }
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                            />
                          </div>
                          <div>
                            <label htmlFor="set-ship-free-qty" className="block text-xs font-semibold text-roast/80 mb-1">
                              Min. Item Gratis Ongkir
                            </label>
                            <input
                              id="set-ship-free-qty"
                              type="number"
                              min={1}
                              value={shipNumDrafts.shippingFreeQty}
                              onChange={(e) =>
                                setShipNumDrafts((prev) => ({
                                  ...prev,
                                  shippingFreeQty: e.target.value,
                                }))
                              }
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                            />
                          </div>
                          <div>
                            <label htmlFor="set-ship-free-sub" className="block text-xs font-semibold text-roast/80 mb-1">
                              Atau Min. Belanja Gratis (Rp)
                            </label>
                            <input
                              id="set-ship-free-sub"
                              type="number"
                              min={0}
                              step={5000}
                              value={shipNumDrafts.shippingFreeMinSubtotal}
                              onChange={(e) =>
                                setShipNumDrafts((prev) => ({
                                  ...prev,
                                  shippingFreeMinSubtotal: e.target.value,
                                }))
                              }
                              className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                            />
                          </div>
                        </div>

                        <div className="pt-3 border-t border-cream-border space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <h4 className="font-heading font-bold text-xs sm:text-sm text-roast">
                                Promo Ongkir 1 Bulan Pertama
                              </h4>
                              <p className="text-[11px] text-roast/70">
                                Atur bebas ongkir (Rp 0) atau tarif ongkir flat Rp 1.000 selama 30
                                hari pertama.
                              </p>
                            </div>
                            <label className="inline-flex items-center cursor-pointer shrink-0">
                              <input
                                id="set-first-month-enabled"
                                type="checkbox"
                                checked={settingsDraft.firstMonthPromoEnabled}
                                onChange={(e) =>
                                  setSettingsDraft((prev) => ({
                                    ...prev,
                                    firstMonthPromoEnabled: e.target.checked,
                                  }))
                                }
                                className="sr-only peer"
                              />
                              <div className="w-11 h-6 bg-cream-border peer-focus:outline-none rounded-full peer peer-checked:bg-leaf relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
                            </label>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label htmlFor="set-first-month-fee" className="block text-xs font-semibold text-roast/80 mb-1">
                                Tarif Promo 1 Bulan
                              </label>
                              <select
                                id="set-first-month-fee"
                                value={String(settingsDraft.firstMonthPromoFee)}
                                onChange={(e) =>
                                  setSettingsDraft((prev) => ({
                                    ...prev,
                                    firstMonthPromoFee: parseInt(e.target.value, 10) || 0,
                                  }))
                                }
                                className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                              >
                                <option value="0">Bebas Ongkir (Rp 0)</option>
                                <option value="1000">Ongkir Flat Rp 1.000</option>
                              </select>
                            </div>
                            <div>
                              <label htmlFor="set-first-month-start" className="block text-xs font-semibold text-roast/80 mb-1">
                                Mulai Tanggal
                              </label>
                              <input
                                id="set-first-month-start"
                                type="date"
                                value={settingsDraft.firstMonthPromoStart}
                                onChange={(e) =>
                                  setSettingsDraft((prev) => ({
                                    ...prev,
                                    firstMonthPromoStart: e.target.value,
                                  }))
                                }
                                className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                              />
                            </div>
                            <div>
                              <label htmlFor="set-first-month-days" className="block text-xs font-semibold text-roast/80 mb-1">
                                Durasi (Hari)
                              </label>
                              <input
                                id="set-first-month-days"
                                type="number"
                                min={1}
                                max={365}
                                value={shipNumDrafts.firstMonthPromoDays}
                                onChange={(e) =>
                                  setShipNumDrafts((prev) => ({
                                    ...prev,
                                    firstMonthPromoDays: e.target.value,
                                  }))
                                }
                                className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <button
                          type="submit"
                          className="bg-terracotta hover:bg-terracotta-dark text-white font-bold text-sm px-6 py-2.5 rounded-full transition-colors shadow-warm-sm"
                        >
                          Simpan Pengaturan
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* TAB 5: NOTIFIKASI PEMBAYARAN */}
                {activeTab === 'notifs' && (
                  <div id="owner-tab-notifs" className="owner-tab-panel space-y-4">
                    <div className="bg-gold/15 border border-gold/30 rounded-2xl p-3.5 text-[11px] text-roast/85 leading-relaxed">
                      <strong>Catatan Sistem Notifikasi:</strong> Konfirmasi transfer yang dikirim
                      pelanggan dari keranjang PO langsung masuk ke daftar ini di browser perangkatmu
                      (untuk mutasi pembayaran otomatis lintas metode QRIS, Virtual Account, &amp;
                      E-Wallet, sistem ini terhubung langsung ke server &amp; payment gateway{' '}
                      <strong>Duitku</strong>).
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading font-extrabold text-base text-roast">
                        Daftar Konfirmasi Bayar
                      </h3>
                      <button
                        id="btn-clear-done-notifs"
                        type="button"
                        onClick={() => {
                          onClearDoneNotifs();
                          onShowToast('Notifikasi selesai dibersihkan.');
                        }}
                        className="text-xs font-bold text-roast/65 hover:text-terracotta transition-colors"
                      >
                        Hapus yang Selesai
                      </button>
                    </div>
                    <div id="owner-notifs-list" className="space-y-3">
                      {notifs.length === 0 ? (
                        <div className="bg-cream-soft border border-dashed border-cream-border rounded-2xl p-6 text-center text-xs text-roast/70">
                          Belum ada notifikasi pembayaran yang masuk.
                        </div>
                      ) : (
                        notifs.map((n) => {
                          const badgeCls =
                            n.status === 'verified'
                              ? 'bg-leaf/15 text-leaf'
                              : n.status === 'rejected'
                                ? 'bg-terracotta/15 text-terracotta'
                                : 'bg-gold/25 text-roast';
                          const badgeTxt =
                            n.status === 'verified'
                              ? 'Lunas'
                              : n.status === 'rejected'
                                ? 'Ditolak'
                                : 'Menunggu Verifikasi';

                          return (
                            <div
                              key={n.id}
                              className="bg-cream-soft rounded-2xl p-3.5 border border-cream-border space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="font-heading font-extrabold text-sm text-roast">
                                    {n.id} • {n.customer}
                                  </p>
                                  <p className="text-[11px] text-roast/65">
                                    {n.time} • {n.method}
                                  </p>
                                </div>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${badgeCls}`}
                                >
                                  {badgeTxt}
                                </span>
                              </div>
                              <p className="text-xs text-roast/80 leading-relaxed">
                                {n.itemsSummary}
                              </p>
                              {n.address && (
                                <p className="text-[11px] text-roast/65">Alamat: {n.address}</p>
                              )}
                              <p className="text-sm font-heading font-extrabold text-terracotta">
                                {formatRupiah(n.total)}
                                {n.promo && (
                                  <span className="text-[11px] font-semibold text-leaf ml-1">
                                    (Promo {n.promo})
                                  </span>
                                )}
                              </p>
                              {n.proof && (
                                <div className="mt-2">
                                  <img
                                    src={n.proof}
                                    alt={`Bukti transfer ${n.id}`}
                                    className="max-h-36 rounded-xl border border-cream-border object-contain bg-white"
                                  />
                                </div>
                              )}
                              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                {n.status !== 'verified' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onUpdateNotifStatus(n.id, 'verified');
                                      onShowToast(`Pembayaran ${n.id} ditandai Lunas.`);
                                    }}
                                    className="px-3 py-1.5 rounded-full bg-leaf text-white text-[11px] font-bold hover:bg-[#4E7727] transition-colors"
                                  >
                                    Terima (Lunas)
                                  </button>
                                )}
                                {n.status === 'pending' && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onUpdateNotifStatus(n.id, 'rejected');
                                      onShowToast(`Pembayaran ${n.id} ditolak.`, false);
                                    }}
                                    className="px-3 py-1.5 rounded-full bg-terracotta/15 text-terracotta text-[11px] font-bold hover:bg-terracotta/25 transition-colors"
                                  >
                                    Tolak
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => onDeleteNotif(n.id)}
                                  className="px-3 py-1.5 rounded-full bg-cream border border-cream-border text-roast/70 text-[11px] font-bold hover:text-terracotta transition-colors"
                                >
                                  Hapus
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}

                {/* TAB 6: KEAMANAN PIN */}
                {activeTab === 'security' && (
                  <div id="owner-tab-security" className="owner-tab-panel space-y-4">
                    <form
                      id="owner-change-pin-form"
                      onSubmit={handleChangePinSubmit}
                      className="bg-cream-soft rounded-2xl p-4 sm:p-5 border border-cream-border space-y-3"
                      noValidate
                    >
                      <h3 className="font-heading font-extrabold text-base text-roast">
                        Ubah PIN Pemilik
                      </h3>
                      <p className="text-xs text-roast/70">
                        Gunakan 4–10 digit angka yang mudah kamu ingat tapi tidak mudah ditebak
                        pelanggan.
                      </p>
                      <div>
                        <label htmlFor="pin-old" className="block text-xs font-semibold text-roast/80 mb-1">
                          PIN Saat Ini
                        </label>
                        <input
                          id="pin-old"
                          type="password"
                          inputMode="numeric"
                          maxLength={10}
                          value={pinOld}
                          onChange={(e) => setPinOld(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                        />
                      </div>
                      <div>
                        <label htmlFor="pin-new" className="block text-xs font-semibold text-roast/80 mb-1">
                          PIN Baru (minimal 4 angka)
                        </label>
                        <input
                          id="pin-new"
                          type="password"
                          inputMode="numeric"
                          maxLength={10}
                          value={pinNew}
                          onChange={(e) => setPinNew(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                        />
                      </div>
                      <div>
                        <label htmlFor="pin-confirm" className="block text-xs font-semibold text-roast/80 mb-1">
                          Ulangi PIN Baru
                        </label>
                        <input
                          id="pin-confirm"
                          type="password"
                          inputMode="numeric"
                          maxLength={10}
                          value={pinConfirm}
                          onChange={(e) => setPinConfirm(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-cream border border-cream-border text-sm text-roast focus:outline-none focus:border-terracotta"
                        />
                      </div>
                      {pinChangeError && (
                        <p id="pin-change-error" className="text-xs font-semibold text-terracotta bg-terracotta/10 px-3 py-2 rounded-xl">
                          {pinChangeError}
                        </p>
                      )}
                      <div className="flex justify-end pt-1">
                        <button
                          type="submit"
                          className="bg-roast hover:bg-terracotta text-white font-bold text-sm px-5 py-2.5 rounded-full transition-colors"
                        >
                          Simpan PIN Baru
                        </button>
                      </div>
                    </form>
                    <p className="text-[11px] text-roast/60 leading-relaxed">
                      Catatan: PIN dan seluruh perubahan menu, promo, serta jam buka disimpan secara
                      lokal di browser perangkat ini.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
