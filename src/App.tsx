import { useCallback, useEffect, useMemo, useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { FaqAndFooter } from './components/FaqAndFooter';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { HeroSection } from './components/HeroSection';
import { HowToOrderSection } from './components/HowToOrderSection';
import { LocationPaymentSection } from './components/LocationPaymentSection';
import { MenuSection } from './components/MenuSection';
import { Navbar } from './components/Navbar';
import { OwnerModal } from './components/OwnerModal';
import { PackagesPromoSection } from './components/PackagesPromoSection';
import {
  DEFAULT_HOURS,
  DEFAULT_MENU_ITEMS,
  DEFAULT_OWNER_PIN,
  DEFAULT_PACKAGES,
  DEFAULT_PROMOS,
  DEFAULT_SETTINGS,
  DELIVERY_AREAS,
  FIXED_PAYMENT_SETTINGS,
  STORAGE_KEYS,
  calculateOrderPricing,
  getAllOrderableItems,
  getMayarApiBase,
  getWibStatus,
  isMayarReady,
  loadStoredJson,
  saveStoredJson,
  type CustomerForm,
  type MenuFilter,
  type MenuItem,
  type PackageItem,
  type PayMethod,
  type PaymentNotif,
  type PaymentScheme,
  type PromoCode,
  type StoreHours,
  type StoreSettings,
} from './data/store';

interface ToastItem {
  id: number;
  message: string;
  isSuccess: boolean;
}

export default function App() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>(() => {
    const parsed = loadStoredJson<MenuItem[]>(STORAGE_KEYS.MENU, DEFAULT_MENU_ITEMS);
    if (Array.isArray(parsed) && parsed.length > 0) {
      const valid = parsed.filter((m) => m && m.id && m.name && Number(m.price) > 0);
      if (valid.length > 0) return valid;
    }
    return DEFAULT_MENU_ITEMS.map((item) => ({ ...item }));
  });

  const [packages, setPackages] = useState<PackageItem[]>(() => {
    const parsed = loadStoredJson<PackageItem[]>(STORAGE_KEYS.PACKAGES, DEFAULT_PACKAGES);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_PACKAGES.map((p) => ({ ...p }));
  });

  const [promos, setPromos] = useState<PromoCode[]>(() => {
    const parsed = loadStoredJson<PromoCode[]>(STORAGE_KEYS.PROMO, DEFAULT_PROMOS);
    return Array.isArray(parsed) ? parsed : DEFAULT_PROMOS.map((p) => ({ ...p }));
  });

  const [hours, setHours] = useState<StoreHours>(() => {
    const parsed = loadStoredJson<StoreHours>(STORAGE_KEYS.HOURS, DEFAULT_HOURS);
    return parsed && parsed.days
      ? parsed
      : (JSON.parse(JSON.stringify(DEFAULT_HOURS)) as StoreHours);
  });

  const [settings, setSettings] = useState<StoreSettings>(() => {
    const parsed = loadStoredJson<Partial<StoreSettings>>(STORAGE_KEYS.SETTINGS, {});
    return {
      ...DEFAULT_SETTINGS,
      ...(parsed || {}),
      mayarEnabled:
        typeof parsed?.mayarEnabled === 'boolean'
          ? parsed.mayarEnabled
          : DEFAULT_SETTINGS.mayarEnabled,
      mayarUrl: typeof parsed?.mayarUrl === 'string' ? parsed.mayarUrl : DEFAULT_SETTINGS.mayarUrl,
      ...FIXED_PAYMENT_SETTINGS,
    };
  });

  const [notifs, setNotifs] = useState<PaymentNotif[]>(() => {
    const parsed = loadStoredJson<PaymentNotif[]>(STORAGE_KEYS.NOTIFS, []);
    return Array.isArray(parsed) ? parsed : [];
  });

  const [ownerPin, setOwnerPin] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.PIN) || DEFAULT_OWNER_PIN;
    } catch {
      return DEFAULT_OWNER_PIN;
    }
  });

  const [cart, setCart] = useState<Record<string, number>>(() => {
    const parsed = loadStoredJson<Record<string, number>>(STORAGE_KEYS.CART, {});
    if (!parsed || typeof parsed !== 'object') return {};
    const validIds = new Set(
      getAllOrderableItems(
        loadStoredJson<MenuItem[]>(STORAGE_KEYS.MENU, DEFAULT_MENU_ITEMS),
        loadStoredJson<PackageItem[]>(STORAGE_KEYS.PACKAGES, DEFAULT_PACKAGES)
      ).map((m) => m.id)
    );
    const cleaned: Record<string, number> = {};
    Object.keys(parsed).forEach((k) => {
      const qty = parseInt(String(parsed[k]), 10);
      if (validIds.has(k) && qty > 0) cleaned[k] = qty;
    });
    return cleaned;
  });

  const [activeFilter, setActiveFilter] = useState<MenuFilter>('semua');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [selectedPayMethod, setSelectedPayMethod] = useState<PayMethod>('dana');
  const [paymentScheme, setPaymentScheme] = useState<PaymentScheme>('dp45');
  const [customer, setCustomer] = useState<CustomerForm>({
    nama: '',
    alamat: '',
    catatan: '',
    distanceKm: DELIVERY_AREAS[0].km,
    areaLabel: DELIVERY_AREAS[0].label,
    lat: DELIVERY_AREAS[0].lat,
    lng: DELIVERY_AREAS[0].lng,
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [ownerOpen, setOwnerOpen] = useState(false);
  const [isOwnerUnlocked, setIsOwnerUnlocked] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [, setTimeTick] = useState(0);

  const showToast = useCallback((message: string, isSuccess = true) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, isSuccess }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2400);
  }, []);

  const copyText = useCallback(
    (text: string, successMsg: string) => {
      const execCopy = () => {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
          showToast(successMsg);
        } catch {
          showToast('Gagal menyalin, silakan salin manual.', false);
        }
        ta.remove();
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => showToast(successMsg), execCopy);
      } else {
        execCopy();
      }
    },
    [showToast]
  );

  // Refresh WIB opening hours every 60 seconds
  useEffect(() => {
    const interval = setInterval(() => setTimeTick((t) => t + 1), 60000);
    return () => clearInterval(interval);
  }, []);

  const wibStatus = getWibStatus(hours);

  // Body scroll lock & Escape key handler
  useEffect(() => {
    document.body.style.overflow = cartOpen || ownerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [cartOpen, ownerOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCartOpen(false);
        setOwnerOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const upsertMayarNotif = useCallback(
    (payload: {
      order_id: string;
      payment_status?: string;
      payment_type?: string;
      gross_amount?: number;
      customer?: { name?: string; address?: string };
    }) => {
      if (!payload || !payload.order_id) return;
      const statusMap: Record<string, PaymentNotif['status']> = {
        paid: 'verified',
        deny: 'rejected',
        cancel: 'rejected',
        expire: 'rejected',
        pending: 'pending',
      };
      const mappedStatus = statusMap[payload.payment_status || 'pending'] || 'pending';
      const timeStr = new Date().toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
      const methodLbl = `Mayar (${payload.payment_type || 'Otomatis'})`;

      setNotifs((prev) => {
        const idx = prev.findIndex((n) => n.id === payload.order_id);
        let next: PaymentNotif[];
        if (idx >= 0) {
          next = prev.map((n, i) =>
            i === idx ? { ...n, status: mappedStatus, method: methodLbl, time: timeStr } : n
          );
        } else {
          next = [
            {
              id: payload.order_id,
              time: timeStr,
              customer: payload.customer?.name || 'Pelanggan',
              address: payload.customer?.address || '',
              method: methodLbl,
              total: Number(payload.gross_amount || 0),
              promo: null,
              itemsSummary: 'Transaksi Mayar otomatis',
              proof: null,
              status: mappedStatus,
            },
            ...prev,
          ];
        }
        saveStoredJson(STORAGE_KEYS.NOTIFS, next);
        return next;
      });
    },
    []
  );

  // Mayar SSE stream
  useEffect(() => {
    if (!isMayarReady(settings) || typeof EventSource === 'undefined') return;
    const base = getMayarApiBase(settings);
    let es: EventSource | null = null;
    try {
      es = new EventSource(`${base}/api/events`);
      es.addEventListener('payment_notification', (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data) as {
            order_id: string;
            payment_status?: string;
            payment_type?: string;
            gross_amount?: number;
            customer?: { name?: string; address?: string };
          };
          upsertMayarNotif(data);
          if (data.payment_status === 'paid') {
            showToast(`LUNAS! Pembayaran ${data.order_id} diterima via Mayar.`);
          } else {
            showToast(`Update pembayaran ${data.order_id}: ${data.payment_status || 'pending'}`);
          }
        } catch {
          // ignore parse errors
        }
      });
    } catch {
      // ignore SSE errors when offline
    }
    return () => {
      if (es) es.close();
    };
  }, [settings.mayarEnabled, settings.mayarUrl, upsertMayarNotif, showToast]);

  const allOrderable = useMemo(
    () => getAllOrderableItems(menuItems, packages),
    [menuItems, packages]
  );

  const cartCount = useMemo(
    () => Object.values(cart).reduce((sum, q) => sum + (q || 0), 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => allOrderable.reduce((sum, item) => sum + (cart[item.id] || 0) * item.price, 0),
    [allOrderable, cart]
  );

  const orderPricing = useMemo(
    () =>
      calculateOrderPricing({
        cart,
        allOrderable,
        appliedPromoCode,
        promos,
        settings,
        distanceKm: customer.distanceKm,
      }),
    [cart, allOrderable, appliedPromoCode, promos, settings, customer.distanceKm]
  );

  const cartTotal = orderPricing.grandTotal;

  const pendingNotifCount = useMemo(
    () => notifs.filter((n) => n.status === 'pending').length,
    [notifs]
  );

  function updateCartQty(id: string, delta: number, addToastMessage?: string) {
    setCart((prev) => {
      const current = prev[id] || 0;
      const nextQty = Math.max(0, current + delta);
      const next = { ...prev };
      if (nextQty === 0) {
        delete next[id];
      } else {
        next[id] = nextQty;
      }
      saveStoredJson(STORAGE_KEYS.CART, next);
      return next;
    });
    if (addToastMessage && delta > 0) {
      showToast(addToastMessage);
    }
  }

  function removeCartItem(id: string) {
    setCart((prev) => {
      const next = { ...prev };
      delete next[id];
      saveStoredJson(STORAGE_KEYS.CART, next);
      return next;
    });
    showToast('Item dihapus dari keranjang');
  }

  function handleSaveMenuItems(nextItems: MenuItem[]): boolean {
    const ok = saveStoredJson(STORAGE_KEYS.MENU, nextItems);
    if (!ok) {
      showToast('Penyimpanan penuh, coba pakai foto yang lebih kecil.', false);
      return false;
    }
    setMenuItems(nextItems);
    return true;
  }

  function handleDeleteMenuItem(id: string, name: string) {
    const next = menuItems.filter((m) => m.id !== id);
    if (handleSaveMenuItems(next)) {
      if (cart[id]) {
        setCart((prev) => {
          const nextCart = { ...prev };
          delete nextCart[id];
          saveStoredJson(STORAGE_KEYS.CART, nextCart);
          return nextCart;
        });
      }
      showToast(`${name} dihapus dari menu.`);
    }
  }

  function handleResetMenuItems() {
    const defaults = DEFAULT_MENU_ITEMS.map((item) => ({ ...item }));
    try {
      localStorage.removeItem(STORAGE_KEYS.MENU);
    } catch {
      // ignore
    }
    setMenuItems(defaults);
    const validIds = new Set(getAllOrderableItems(defaults, packages).map((m) => m.id));
    setCart((prev) => {
      const nextCart: Record<string, number> = {};
      Object.keys(prev).forEach((k) => {
        if (validIds.has(k)) nextCart[k] = prev[k];
      });
      saveStoredJson(STORAGE_KEYS.CART, nextCart);
      return nextCart;
    });
    showToast('Daftar menu dikembalikan ke menu bawaan.');
  }

  function handleSavePromos(nextPromos: PromoCode[], disabledOrRemovedCode?: string) {
    setPromos(nextPromos);
    saveStoredJson(STORAGE_KEYS.PROMO, nextPromos);
    if (disabledOrRemovedCode && appliedPromoCode === disabledOrRemovedCode) {
      setAppliedPromoCode(null);
    }
  }

  function handleSavePackages(nextPackages: PackageItem[]) {
    setPackages(nextPackages);
    saveStoredJson(STORAGE_KEYS.PACKAGES, nextPackages);
    const activePkgIds = new Set(nextPackages.filter((p) => p.active).map((p) => p.id));
    const allPkgIds = new Set(nextPackages.map((p) => p.id));
    setCart((prev) => {
      let changed = false;
      const nextCart = { ...prev };
      Object.keys(nextCart).forEach((id) => {
        if (allPkgIds.has(id) && !activePkgIds.has(id)) {
          delete nextCart[id];
          changed = true;
        }
      });
      if (changed) {
        saveStoredJson(STORAGE_KEYS.CART, nextCart);
        return nextCart;
      }
      return prev;
    });
  }

  function handleSaveHours(nextHours: StoreHours) {
    setHours(nextHours);
    saveStoredJson(STORAGE_KEYS.HOURS, nextHours);
  }

  function handleSaveSettings(nextSettings: StoreSettings) {
    const enforced: StoreSettings = {
      ...nextSettings,
      ...FIXED_PAYMENT_SETTINGS,
    };
    setSettings(enforced);
    saveStoredJson(STORAGE_KEYS.SETTINGS, enforced);
  }

  function handleAddPaymentNotif(notif: PaymentNotif) {
    setNotifs((prev) => {
      const next = [notif, ...prev];
      saveStoredJson(STORAGE_KEYS.NOTIFS, next);
      return next;
    });
  }

  function handleUpdateNotifStatus(notifId: string, status: 'verified' | 'rejected') {
    setNotifs((prev) => {
      const next = prev.map((n) => (n.id === notifId ? { ...n, status } : n));
      saveStoredJson(STORAGE_KEYS.NOTIFS, next);
      return next;
    });
  }

  function handleDeleteNotif(notifId: string) {
    setNotifs((prev) => {
      const next = prev.filter((n) => n.id !== notifId);
      saveStoredJson(STORAGE_KEYS.NOTIFS, next);
      return next;
    });
  }

  function handleClearDoneNotifs() {
    setNotifs((prev) => {
      const next = prev.filter((n) => n.status === 'pending');
      saveStoredJson(STORAGE_KEYS.NOTIFS, next);
      return next;
    });
  }

  function handleUpdatePin(newPin: string): boolean {
    try {
      localStorage.setItem(STORAGE_KEYS.PIN, newPin);
      setOwnerPin(newPin);
      return true;
    } catch {
      return false;
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

      <main className="flex-1">
        <HeroSection isOpenNow={wibStatus.isOpenNow} heroLabel={wibStatus.heroLabel} />

        <PackagesPromoSection
          packages={packages}
          promos={promos}
          settings={settings}
          cart={cart}
          onUpdateQty={updateCartQty}
          onApplyPromoChip={(code) => {
            setAppliedPromoCode(code);
            copyText(code, `Kode promo ${code} disalin & siap dipakai!`);
          }}
        />

        <MenuSection
          menuItems={menuItems}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          cart={cart}
          cartCount={cartCount}
          cartTotal={cartTotal}
          onUpdateQty={updateCartQty}
          onOpenCart={() => setCartOpen(true)}
        />

        <HowToOrderSection />

        <LocationPaymentSection
          settings={settings}
          hours={hours}
          wibStatus={wibStatus}
          onCopy={copyText}
        />

        <FaqAndFooter onOpenOwner={() => setOwnerOpen(true)} />
      </main>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        menuItems={menuItems}
        packages={packages}
        promos={promos}
        appliedPromoCode={appliedPromoCode}
        onApplyPromoCode={setAppliedPromoCode}
        selectedPayMethod={selectedPayMethod}
        onSelectPayMethod={setSelectedPayMethod}
        paymentScheme={paymentScheme}
        onSelectPaymentScheme={setPaymentScheme}
        settings={settings}
        customer={customer}
        onCustomerChange={setCustomer}
        onUpdateQty={(id, delta) => updateCartQty(id, delta)}
        onRemoveItem={removeCartItem}
        onAddPaymentNotif={handleAddPaymentNotif}
        onUpsertMayarNotif={upsertMayarNotif}
        onShowToast={showToast}
        onCopy={copyText}
      />

      <OwnerModal
        isOpen={ownerOpen}
        onClose={() => setOwnerOpen(false)}
        isUnlocked={isOwnerUnlocked}
        ownerPin={ownerPin}
        onUnlock={() => setIsOwnerUnlocked(true)}
        onLock={() => setIsOwnerUnlocked(false)}
        onUpdatePin={handleUpdatePin}
        menuItems={menuItems}
        onSaveMenuItems={handleSaveMenuItems}
        onResetMenuItems={handleResetMenuItems}
        onDeleteMenuItem={handleDeleteMenuItem}
        promos={promos}
        onSavePromos={handleSavePromos}
        packages={packages}
        onSavePackages={handleSavePackages}
        hours={hours}
        onSaveHours={handleSaveHours}
        settings={settings}
        onSaveSettings={handleSaveSettings}
        notifs={notifs}
        pendingNotifCount={pendingNotifCount}
        onUpdateNotifStatus={handleUpdateNotifStatus}
        onDeleteNotif={handleDeleteNotif}
        onClearDoneNotifs={handleClearDoneNotifs}
        onShowToast={showToast}
      />

      {/* Toast Container */}
      <div
        id="toast-container"
        className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[60] pointer-events-none flex flex-col items-center gap-2 px-4 w-full max-w-sm"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`toast-anim px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold shadow-lg text-center ${
              t.isSuccess
                ? 'bg-roast text-cream border border-cream/15'
                : 'bg-terracotta text-white'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>

      <FloatingWhatsApp />
    </div>
  );
}
