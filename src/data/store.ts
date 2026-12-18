export type MenuCategory = 'utama' | 'tambahan' | 'minuman' | 'penutup';
export type MenuFilter = 'semua' | MenuCategory;
export type PayMethod = 'dana' | 'bank' | 'cod';
export type PaymentScheme = 'dp45' | 'full';
export type PromoType = 'fixed' | 'percent' | 'shipping';
export type NotifStatus = 'pending' | 'verified' | 'rejected';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  badge: string;
  price: number;
  description: string;
  meta: string;
  image: string | null;
  alt: string;
}

export interface PackageItem {
  id: string;
  name: string;
  itemsText: string;
  normalPrice: number;
  price: number;
  badge: string;
  active: boolean;
}

export interface PromoCode {
  code: string;
  type: PromoType;
  value: number;
  minOrder: number;
  active: boolean;
}

export interface DayHours {
  open: boolean;
  start: string;
  end: string;
  start2?: string;
  end2?: string;
}

export interface StoreHours {
  forceClosed: boolean;
  overrideNote: string;
  days: Record<number, DayHours>;
}

export interface StoreSettings {
  storeAddress: string;
  gmapsUrl: string;
  lat: number;
  lng: number;
  danaNumber: string;
  danaName: string;
  bankName: string;
  bankNumber: string;
  bankHolder: string;
  duitkuEnabled: boolean;
  duitkuUrl: string;
  shippingBaseKm: number;
  shippingBaseFee: number;
  shippingPerKmFee: number;
  shippingHalfDiscQty: number;
  shippingFreeQty: number;
  shippingFreeMinSubtotal: number;
  firstMonthPromoEnabled: boolean;
  firstMonthPromoFee: number;
  firstMonthPromoStart: string;
  firstMonthPromoDays: number;
}

export interface PaymentNotif {
  id: string;
  time: string;
  customer: string;
  address: string;
  method: string;
  total: number;
  promo: string | null;
  itemsSummary: string;
  proof: string | null;
  status: NotifStatus;
}

export interface CustomerForm {
  nama: string;
  alamat: string;
  catatan: string;
  distanceKm: number;
  areaLabel: string;
  lat?: number;
  lng?: number;
}

export interface OrderPricing {
  subtotal: number;
  totalQty: number;
  menuDiscount: number;
  distanceKm: number;
  baseShippingFee: number;
  firstMonthShippingDiscount: number;
  firstMonthPromoLabel: string | null;
  qtyShippingDiscount: number;
  qtyShippingLabel: string | null;
  promoShippingDiscount: number;
  finalShippingFee: number;
  grandTotal: number;
  dpPercent: number;
  dpAmount: number;
  remainingAmount: number;
  nextTierHint: string | null;
}

export interface OrderableItem {
  id: string;
  name: string;
  price: number;
  category: MenuCategory | 'paket';
}

export const WA_NUMBER = '6283856547027';
export const WA_DISPLAY = '0838-5654-7027';

export const STORAGE_KEYS = {
  CART: 'rise_bowl_syifaudin_cart_v1',
  MENU: 'rise_bowl_syifaudin_menu_v2',
  PROMO: 'rise_bowl_syifaudin_promos_v2',
  PACKAGES: 'rise_bowl_syifaudin_packages_v1',
  HOURS: 'rise_bowl_syifaudin_hours_v2',
  PIN: 'rise_bowl_syifaudin_pin_v1',
  SETTINGS: 'rise_bowl_syifaudin_settings_v3',
  NOTIFS: 'rise_bowl_syifaudin_notifs_v1',
} as const;

export const DEFAULT_OWNER_PIN = '1234';

export const LOGO_IMAGE = '/src/assets/images/logo.jpg';
export const HERO_IMAGE = '/src/assets/images/hero_bowls.jpg';

export const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as const;
export const DAY_DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;

export const FIXED_PAYMENT_SETTINGS = {
  danaNumber: '083856547027',
  danaName: 'AHMAD SYIFAUDIN',
  bankName: 'BCA',
  bankNumber: '774 - 656 - 1210',
  bankHolder: "AHMAD SYIFA'UDIN",
} as const;

export const DEFAULT_SETTINGS: StoreSettings = {
  storeAddress:
    'gang tajug Abah Thohir No.depan, Pegagan, Kec. Palimanan, Kabupaten Cirebon, Jawa Barat 45171',
  gmapsUrl: 'https://maps.app.goo.gl/JY3sJ6vQeSPJ3dpY9',
  lat: -6.6957929,
  lng: 108.4284848,
  ...FIXED_PAYMENT_SETTINGS,
  duitkuEnabled: true,
  duitkuUrl: '',
  shippingBaseKm: 1,
  shippingBaseFee: 2000,
  shippingPerKmFee: 2000,
  shippingHalfDiscQty: 3,
  shippingFreeQty: 6,
  shippingFreeMinSubtotal: 100000,
  firstMonthPromoEnabled: true,
  firstMonthPromoFee: 1000,
  firstMonthPromoStart: '2026-12-18',
  firstMonthPromoDays: 30,
};

export const DELIVERY_AREAS = [
  { id: 'pegagan', label: 'Pegagan (Sekitar Tajug)', km: 0.5, lat: -6.6962, lng: 108.4292 },
  { id: 'palimanan', label: 'Palimanan Timur / Barat', km: 1.8, lat: -6.7065, lng: 108.4368 },
  { id: 'lungbenda', label: 'Lungbenda / Cengkuak / Beberan', km: 2.8, lat: -6.6875, lng: 108.4455 },
  { id: 'gempol', label: 'Gempol / Balerante / Panongan', km: 4.2, lat: -6.7165, lng: 108.3995 },
  { id: 'plumbon', label: 'Ciwaringin / Plumbon / Tegalkarang', km: 6.0, lat: -6.7068, lng: 108.4735 },
  { id: 'sumber', label: 'Sumber / Weru / Kedawung', km: 9.5, lat: -6.7225, lng: 108.4965 },
] as const;

export const DEFAULT_PACKAGES: PackageItem[] = [
  {
    id: 'pkg-kenyang',
    name: 'Paket Kenyang',
    itemsText: '1 Rice Bowl Ayam Teriyaki + 1 Es Teh Manis Segar',
    normalPrice: 20000,
    price: 18000,
    badge: 'Hemat Rp 2.000',
    active: true,
  },
  {
    id: 'pkg-komplit',
    name: 'Paket Komplit Pedas',
    itemsText: '1 Ayam Suwir Pedas Manis + Ekstra Telur Ceplok + Es Jeruk Peras',
    normalPrice: 24000,
    price: 21000,
    badge: 'Hemat Rp 3.000',
    active: true,
  },
  {
    id: 'pkg-manis',
    name: 'Paket Makan & Manis',
    itemsText: '1 Ayam Teriyaki + Puding Cokelat Vla + Es Kopi Susu Gula Aren',
    normalPrice: 33000,
    price: 29000,
    badge: 'Hemat Rp 4.000',
    active: true,
  },
];

export const DEFAULT_PROMOS: PromoCode[] = [
  { code: 'POHEMAT', type: 'fixed', value: 2000, minOrder: 25000, active: true },
  { code: 'RAME10', type: 'percent', value: 10, minOrder: 50000, active: true },
  { code: 'ONGKIRGRATIS', type: 'shipping', value: 10000, minOrder: 30000, active: true },
];

export const DEFAULT_HOURS: StoreHours = {
  forceClosed: true,
  overrideNote:
    'Di Google Maps, toko tercatat Tutup Sementara & jadwal harian belum dicantumkan. Pemesanan tetap dibuka dengan sistem Pre-Order (PO) lewat WhatsApp.',
  days: {
    0: { open: true, start: '07:00', end: '12:00', start2: '15:30', end2: '21:00' },
    1: { open: true, start: '07:00', end: '12:00', start2: '15:30', end2: '21:00' },
    2: { open: true, start: '07:00', end: '12:00', start2: '15:30', end2: '21:00' },
    3: { open: true, start: '07:00', end: '12:00', start2: '15:30', end2: '21:00' },
    4: { open: true, start: '07:00', end: '12:00', start2: '15:30', end2: '21:00' },
    5: { open: true, start: '07:00', end: '11:30', start2: '15:30', end2: '21:00' },
    6: { open: true, start: '07:00', end: '12:00', start2: '15:30', end2: '21:00' },
  },
};

export const DEFAULT_MENU_ITEMS: MenuItem[] = [
  {
    id: 'teriyaki',
    name: 'Rice Bowl Ayam Teriyaki',
    category: 'utama',
    badge: 'Favorit',
    price: 15000,
    description:
      'Nasi putih hangat dengan potongan ayam teriyaki saus cokelat mengkilap, irisan bawang bombay, taburan wijen dan daun bawang, telur dadar iris, serta tiga iris timun segar.',
    meta: 'Paper bowl 650 ml • Tutup bening & sendok putih',
    image: '/src/assets/images/menu_teriyaki.jpg',
    alt: 'Rice Bowl Ayam Teriyaki dalam paper bowl putih polos 650 ml di meja kayu',
  },
  {
    id: 'suwir-pedas',
    name: 'Rice Bowl Ayam Suwir Pedas Manis',
    category: 'utama',
    badge: 'Pedas Manis',
    price: 15000,
    description:
      'Nasi putih hangat dengan ayam suwir pedas manis kemerahan, potongan cabai dan wangi daun jeruk, ditemani telur dadar iris serta tiga iris timun segar.',
    meta: 'Paper bowl 650 ml • Tutup bening & sendok putih',
    image: '/src/assets/images/menu_suwir_pedas.jpg',
    alt: 'Rice Bowl Ayam Suwir Pedas Manis dalam paper bowl putih polos 650 ml di meja kayu',
  },
  {
    id: 'telur-ceplok',
    name: 'Ekstra Telur Ceplok',
    category: 'tambahan',
    badge: 'Tambahan',
    price: 3000,
    description:
      'Tambahan lauk telur ceplok gurih hangat untuk melengkapi pesanan rice bowl pilihanmu biar makin kenyang dan nikmat.',
    meta: 'Harga per butir • Cocok untuk semua varian',
    image: null,
    alt: 'Tambahan Ekstra Telur Ceplok',
  },
  {
    id: 'es-teh-manis',
    name: 'Es Teh Manis Segar',
    category: 'minuman',
    badge: 'Minuman',
    price: 5000,
    description:
      'Seduhan teh melati rumahan manis pas dengan es batu segar, teman paling cocok untuk menyantap rice bowl hangat.',
    meta: 'Cup bening • Siap minum dingin',
    image: '/src/assets/images/menu_es_teh.jpg',
    alt: 'Es Teh Manis Segar dalam cup bening dengan es batu di meja kayu',
  },
  {
    id: 'es-jeruk-peras',
    name: 'Es Jeruk Peras',
    category: 'minuman',
    badge: 'Segar',
    price: 6000,
    description:
      'Perasan jeruk segar asli dengan rasa asam manis alami dan irisan jeruk tipis yang bikin makan siang makin segar.',
    meta: 'Cup bening • Jeruk peras segar',
    image: '/src/assets/images/menu_es_jeruk.jpg',
    alt: 'Es Jeruk Peras segar dengan irisan jeruk di meja kayu',
  },
  {
    id: 'es-kopi-susu',
    name: 'Es Kopi Susu Gula Aren',
    category: 'minuman',
    badge: 'Favorit',
    price: 10000,
    description:
      'Perpaduan kopi rumahan, susu creamy, dan lelehan gula aren wangi yang pas dinikmati dingin kapan saja.',
    meta: 'Cup bening • Racikan gula aren',
    image: '/src/assets/images/menu_es_kopi.jpg',
    alt: 'Es Kopi Susu Gula Aren dingin dalam cup bening di meja kayu',
  },
  {
    id: 'puding-cokelat-vla',
    name: 'Puding Cokelat Vla',
    category: 'penutup',
    badge: 'Penutup',
    price: 8000,
    description:
      'Puding cokelat lembut manis pas dengan siraman vla susu vanila dingin yang lumer di mulut.',
    meta: 'Cup dessert • Lengkap dengan sendok kecil',
    image: '/src/assets/images/menu_puding_vla.jpg',
    alt: 'Puding Cokelat Vla dalam cup bening dengan sendok kecil di meja kayu',
  },
  {
    id: 'pisang-cokelat-lumer',
    name: 'Pisang Cokelat Lumer',
    category: 'penutup',
    badge: 'Manis',
    price: 10000,
    description:
      'Pisang goreng gulung renyah keemasan dengan siraman cokelat lumer dan taburan keju parut gurih.',
    meta: 'Box kertas putih • Camilan & penutup hangat',
    image: '/src/assets/images/menu_piscok.jpg',
    alt: 'Pisang Cokelat Lumer dengan taburan keju dalam box kertas putih di meja kayu',
  },
  {
    id: 'salad-buah-segar',
    name: 'Salad Buah Segar',
    category: 'penutup',
    badge: 'Segar',
    price: 12000,
    description:
      'Potongan buah segar (melon, apel, anggur, mangga, stroberi) dengan saus yogurt creamy dan keju parut.',
    meta: 'Cup bening • Lengkap dengan sendok kecil',
    image: '/src/assets/images/menu_salad_buah.jpg',
    alt: 'Salad Buah Segar dengan keju parut dan sendok putih di meja kayu',
  },
];

export function formatRupiah(num: number): string {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

export function getAllOrderableItems(
  menuItems: MenuItem[],
  packages: PackageItem[]
): OrderableItem[] {
  const pkgItems: OrderableItem[] = packages
    .filter((p) => p.active)
    .map((p) => ({
      id: p.id,
      name: `${p.name} (${p.itemsText})`,
      price: p.price,
      category: 'paket',
    }));
  return [
    ...menuItems.map((m) => ({
      id: m.id,
      name: m.name,
      price: m.price,
      category: m.category,
    })),
    ...pkgItems,
  ];
}

export function getPromoDiscount(
  subtotal: number,
  appliedPromoCode: string | null,
  promos: PromoCode[]
): number {
  if (!appliedPromoCode) return 0;
  const promo = promos.find((p) => p.code === appliedPromoCode && p.active);
  if (!promo || subtotal < promo.minOrder || promo.type === 'shipping') return 0;
  const disc =
    promo.type === 'percent' ? Math.round(subtotal * (promo.value / 100)) : promo.value;
  return Math.min(subtotal, Math.max(0, disc));
}

function safeNum(val: unknown, fallback: number, min = -Infinity, max = Infinity): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  if (
    !Number.isFinite(lat1) ||
    !Number.isFinite(lng1) ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lng2)
  ) {
    return 0.5;
  }
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  const roadEstimate = R * c * 1.25;
  return Math.min(25, Math.max(0.2, Math.round(roadEstimate * 10) / 10));
}

function getWibDateIso(): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const map: Record<string, string> = {};
    parts.forEach((p) => {
      map[p.type] = p.value;
    });
    if (map.year && map.month && map.day) {
      return `${map.year}-${map.month}-${map.day}`;
    }
  } catch {
    // fallback below
  }
  return new Date().toISOString().slice(0, 10);
}

export function getFirstMonthPromoStatus(settings: StoreSettings): {
  active: boolean;
  fee: number;
  startDate: string;
  endDate: string;
  endDateLabel: string;
  remainingDays: number;
} {
  const rawStart = /^\d{4}-\d{2}-\d{2}$/.test(settings.firstMonthPromoStart || '')
    ? settings.firstMonthPromoStart
    : '2026-12-18';
  const parsedStart = Date.parse(`${rawStart}T00:00:00Z`);
  const startStr = Number.isFinite(parsedStart) ? rawStart : '2026-12-18';
  const startMs = Number.isFinite(parsedStart) ? parsedStart : Date.parse('2026-12-18T00:00:00Z');

  const days = Math.round(safeNum(settings.firstMonthPromoDays, 30, 1, 365));
  const fee = Math.round(safeNum(settings.firstMonthPromoFee, 1000, 0, 500000));

  const endMs = startMs + (days - 1) * 86400000;
  const todayStr = getWibDateIso();
  const todayMs = Date.parse(`${todayStr}T00:00:00Z`);

  const endDateObj = new Date(endMs);
  const endDate = endDateObj.toISOString().slice(0, 10);
  const endDateLabel = endDateObj.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const active =
    Boolean(settings.firstMonthPromoEnabled) &&
    Number.isFinite(todayMs) &&
    todayMs >= startMs &&
    todayMs <= endMs;
  const remainingDays = active ? Math.max(1, Math.floor((endMs - todayMs) / 86400000) + 1) : 0;

  return { active, fee, startDate: startStr, endDate, endDateLabel, remainingDays };
}

export function calculateOrderPricing(params: {
  cart: Record<string, number>;
  allOrderable: OrderableItem[];
  appliedPromoCode: string | null;
  promos: PromoCode[];
  settings: StoreSettings;
  distanceKm: number;
}): OrderPricing {
  const { cart, allOrderable, appliedPromoCode, promos, settings, distanceKm } = params;
  const itemsInCart = allOrderable.filter((item) => (cart[item.id] || 0) > 0);
  const totalQty = itemsInCart.reduce((sum, item) => sum + (cart[item.id] || 0), 0);
  const subtotal = itemsInCart.reduce(
    (sum, item) => sum + (cart[item.id] || 0) * item.price,
    0
  );
  const safeDistanceKm = safeNum(distanceKm, 0.5, 0.2, 25);

  if (totalQty === 0 || subtotal <= 0) {
    return {
      subtotal: 0,
      totalQty: 0,
      menuDiscount: 0,
      distanceKm: safeDistanceKm,
      baseShippingFee: 0,
      firstMonthShippingDiscount: 0,
      firstMonthPromoLabel: null,
      qtyShippingDiscount: 0,
      qtyShippingLabel: null,
      promoShippingDiscount: 0,
      finalShippingFee: 0,
      grandTotal: 0,
      dpPercent: 45,
      dpAmount: 0,
      remainingAmount: 0,
      nextTierHint: null,
    };
  }

  const menuDiscount = getPromoDiscount(subtotal, appliedPromoCode, promos);

  const baseKm = safeNum(settings.shippingBaseKm, 1, 0.5, 25);
  const baseFee = Math.round(safeNum(settings.shippingBaseFee, 2000, 0, 500000));
  const perKmFee = Math.round(safeNum(settings.shippingPerKmFee, 2000, 0, 500000));
  const halfStepsBeyond = Math.ceil(Math.max(0, safeDistanceKm - baseKm) * 2);
  const baseShippingFee = baseFee + halfStepsBeyond * Math.round(perKmFee / 2);

  const firstMonthStatus = getFirstMonthPromoStatus(settings);
  let firstMonthShippingDiscount = 0;
  let firstMonthPromoLabel: string | null = null;
  if (firstMonthStatus.active && baseShippingFee > firstMonthStatus.fee) {
    firstMonthShippingDiscount = baseShippingFee - firstMonthStatus.fee;
    firstMonthPromoLabel =
      firstMonthStatus.fee === 0
        ? 'Promo 1 Bulan Pertama (Bebas Ongkir)'
        : `Promo 1 Bulan Pertama (Ongkir ${formatRupiah(firstMonthStatus.fee)})`;
  }

  const afterFirstMonth = Math.max(0, baseShippingFee - firstMonthShippingDiscount);

  const halfQty = Math.round(safeNum(settings.shippingHalfDiscQty, 3, 1, 100));
  const freeQty = Math.max(halfQty, Math.round(safeNum(settings.shippingFreeQty, 6, 1, 200)));
  const freeMinSub = Math.round(safeNum(settings.shippingFreeMinSubtotal, 100000, 0, 100000000));

  let qtyShippingDiscount = 0;
  let qtyShippingLabel: string | null = null;
  if (afterFirstMonth > 0) {
    if (totalQty >= freeQty || (freeMinSub > 0 && subtotal >= freeMinSub)) {
      qtyShippingDiscount = Math.min(afterFirstMonth, 15000);
      qtyShippingLabel =
        totalQty >= freeQty
          ? `Gratis Ongkir (${totalQty} item ≥ ${freeQty})`
          : `Gratis Ongkir (Belanja ≥ ${formatRupiah(freeMinSub)})`;
    } else if (totalQty >= halfQty) {
      qtyShippingDiscount = Math.min(
        afterFirstMonth,
        Math.round((afterFirstMonth * 0.5) / 500) * 500
      );
      qtyShippingLabel = `Subsidi Ongkir 50% (${totalQty} item ≥ ${halfQty})`;
    }
  }

  let promoShippingDiscount = 0;
  if (appliedPromoCode) {
    const promo = promos.find((p) => p.code === appliedPromoCode && p.active);
    if (promo && promo.type === 'shipping' && subtotal >= promo.minOrder) {
      const remaining = Math.max(0, afterFirstMonth - qtyShippingDiscount);
      promoShippingDiscount = Math.min(remaining, Math.max(0, promo.value));
    }
  }

  const finalShippingFee = Math.max(
    0,
    afterFirstMonth - qtyShippingDiscount - promoShippingDiscount
  );
  const grandTotal = Math.max(0, subtotal - menuDiscount + finalShippingFee);
  const dpPercent = 45;
  const dpAmount = Math.round(grandTotal * 0.45);
  const remainingAmount = Math.max(0, grandTotal - dpAmount);

  let nextTierHint: string | null = null;
  if (finalShippingFee > 0) {
    if (totalQty < halfQty) {
      nextTierHint = `Tambah ${halfQty - totalQty} item lagi untuk Subsidi Ongkir 50%!`;
    } else if (totalQty < freeQty && (freeMinSub <= 0 || subtotal < freeMinSub)) {
      nextTierHint = `Tambah ${freeQty - totalQty} item lagi untuk Gratis Ongkir!`;
    }
  }

  return {
    subtotal,
    totalQty,
    menuDiscount,
    distanceKm: safeDistanceKm,
    baseShippingFee,
    firstMonthShippingDiscount,
    firstMonthPromoLabel,
    qtyShippingDiscount,
    qtyShippingLabel,
    promoShippingDiscount,
    finalShippingFee,
    grandTotal,
    dpPercent,
    dpAmount,
    remainingAmount,
    nextTierHint,
  };
}

export function getGmapsSearchUrl(settings: StoreSettings): string {
  if (settings.gmapsUrl && /^https?:\/\//i.test(settings.gmapsUrl.trim())) {
    return settings.gmapsUrl.trim();
  }
  const query = settings.storeAddress?.trim() || 'Pegagan, Palimanan, Kabupaten Cirebon';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function getDuitkuApiBase(settings: StoreSettings): string {
  const raw = (settings.duitkuUrl || '').trim().replace(/\/+$/, '');
  if (!raw) return '';
  if (!/^https:\/\//i.test(raw)) return '';
  if (/^https:\/\/(localhost|127\.0\.0\.1)/i.test(raw)) return '';
  return raw;
}

export function isDuitkuReady(settings: StoreSettings): boolean {
  if (!settings.duitkuEnabled) return false;
  const raw = (settings.duitkuUrl || '').trim();
  if (!raw) return true;
  return Boolean(getDuitkuApiBase(settings));
}

export function getWibNow(): { day: number; minutes: number } {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Jakarta',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const map: Record<string, string> = {};
    parts.forEach((p) => {
      map[p.type] = p.value;
    });
    const wdMap: Record<string, number> = {
      Sun: 0,
      Mon: 1,
      Tue: 2,
      Wed: 3,
      Thu: 4,
      Fri: 5,
      Sat: 6,
    };
    const h = parseInt(map.hour || '0', 10) % 24;
    const m = parseInt(map.minute || '0', 10) || 0;
    return { day: wdMap[map.weekday] ?? new Date().getDay(), minutes: h * 60 + m };
  } catch {
    const d = new Date();
    return { day: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
  }
}

function timeToMin(str: string): number {
  const [h, m] = String(str || '08:00')
    .split(':')
    .map((n) => parseInt(n, 10) || 0);
  return h * 60 + m;
}

export function getWibStatus(hours: StoreHours): {
  isOpenNow: boolean;
  heroLabel: string;
  cardBadge: string;
  todayDay: number;
} {
  const now = getWibNow();
  const todayCfg = hours.days?.[now.day] || { open: false, start: '07:00', end: '12:00' };
  const hasSecond = Boolean(todayCfg.start2 && todayCfg.end2);
  let isOpenNow = false;
  let heroLabel = '';

  if (hours.forceClosed) {
    isOpenNow = false;
    heroLabel = 'Tutup Sementara • Sistem PO';
  } else if (
    todayCfg.open &&
    now.minutes >= timeToMin(todayCfg.start) &&
    now.minutes < timeToMin(todayCfg.end)
  ) {
    isOpenNow = true;
    heroLabel = `Buka • s/d ${todayCfg.end} WIB`;
  } else if (
    todayCfg.open &&
    hasSecond &&
    now.minutes >= timeToMin(todayCfg.start2!) &&
    now.minutes < timeToMin(todayCfg.end2!)
  ) {
    isOpenNow = true;
    heroLabel = `Buka • s/d ${todayCfg.end2} WIB`;
  } else {
    isOpenNow = false;
    if (todayCfg.open && now.minutes < timeToMin(todayCfg.start)) {
      heroLabel = `Tutup • Buka ${todayCfg.start} WIB`;
    } else if (todayCfg.open && hasSecond && now.minutes < timeToMin(todayCfg.start2!)) {
      heroLabel = `Istirahat • Buka lagi ${todayCfg.start2} WIB`;
    } else {
      heroLabel = 'Sedang Tutup';
    }
  }

  const cardBadge = isOpenNow
    ? 'Buka Sekarang'
    : hours.forceClosed
      ? 'Tutup Sementara'
      : 'Tutup';

  return { isOpenNow, heroLabel, cardBadge, todayDay: now.day };
}

export function buildWhatsAppMessage(params: {
  cart: Record<string, number>;
  allOrderable: OrderableItem[];
  appliedPromoCode: string | null;
  promos: PromoCode[];
  selectedPayMethod: PayMethod;
  paymentScheme?: PaymentScheme;
  settings: StoreSettings;
  customer: CustomerForm;
}): string {
  const {
    cart,
    allOrderable,
    appliedPromoCode,
    promos,
    selectedPayMethod,
    paymentScheme = 'dp45',
    settings,
    customer,
  } = params;
  const nama = customer.nama.trim();
  const alamat = customer.alamat.trim();
  const catatan = customer.catatan.trim();
  const itemsInCart = allOrderable.filter((item) => (cart[item.id] || 0) > 0);

  if (itemsInCart.length === 0) {
    return 'Halo Rise bowl Syifaudin, saya mau tanya jadwal PO terbaru dan pesan rice bowl.';
  }

  const pricing = calculateOrderPricing({
    cart,
    allOrderable,
    appliedPromoCode,
    promos,
    settings,
    distanceKm: customer.distanceKm,
  });

  const lines: string[] = ['Halo Rise bowl Syifaudin, saya mau ikut PO rice bowl:', ''];
  itemsInCart.forEach((item) => {
    const qty = cart[item.id] || 0;
    lines.push(`- ${item.name} x${qty} (${formatRupiah(item.price * qty)})`);
  });
  lines.push('');

  lines.push(`Subtotal Menu: ${formatRupiah(pricing.subtotal)}`);
  if (pricing.menuDiscount > 0 && appliedPromoCode) {
    lines.push(`Diskon Promo (${appliedPromoCode}): -${formatRupiah(pricing.menuDiscount)}`);
  }

  const areaPart = customer.areaLabel ? ` • ${customer.areaLabel}` : '';
  lines.push(
    `Ongkos Kirim (${pricing.distanceKm.toFixed(1)} km${areaPart}): ${formatRupiah(
      pricing.baseShippingFee
    )}`
  );
  if (pricing.firstMonthShippingDiscount > 0 && pricing.firstMonthPromoLabel) {
    lines.push(
      `${pricing.firstMonthPromoLabel}: -${formatRupiah(pricing.firstMonthShippingDiscount)}`
    );
  }
  if (pricing.qtyShippingDiscount > 0 && pricing.qtyShippingLabel) {
    lines.push(`${pricing.qtyShippingLabel}: -${formatRupiah(pricing.qtyShippingDiscount)}`);
  }
  if (pricing.promoShippingDiscount > 0 && appliedPromoCode) {
    lines.push(`Promo Ongkir (${appliedPromoCode}): -${formatRupiah(pricing.promoShippingDiscount)}`);
  }
  lines.push(
    `Ongkir Akhir: ${
      pricing.finalShippingFee === 0 ? 'GRATIS (Rp 0)' : formatRupiah(pricing.finalShippingFee)
    }`
  );
  lines.push(`Total Pesanan (Termasuk Ongkir): ${formatRupiah(pricing.grandTotal)}`);

  if (paymentScheme === 'full') {
    lines.push(`Pembayaran PO: Bayar Penuh 100% (${formatRupiah(pricing.grandTotal)})`);
  } else {
    lines.push(`Wajib DP PO (45% dibayar dulu): ${formatRupiah(pricing.dpAmount)}`);
    lines.push(`Sisa Pelunasan (55% saat diantar): ${formatRupiah(pricing.remainingAmount)}`);
  }

  const bankLabel = (settings.bankName || 'BCA').trim() || 'BCA';
  const payLabel =
    selectedPayMethod === 'dana'
      ? settings.danaNumber
        ? `DANA (${settings.danaNumber})`
        : 'DANA (mohon info nomornya)'
      : selectedPayMethod === 'bank'
        ? settings.bankNumber
          ? `Rekening ${bankLabel} (${settings.bankNumber})`
          : `Rekening ${bankLabel} (mohon info nomor rekeningnya)`
        : 'Bayar di Tempat (COD — sisa 55% saat diantar, DP 45% dibayar di awal via DANA/BCA/Duitku)';

  lines.push(`Opsi Pembayaran: ${payLabel}`);
  if (nama) lines.push(`Nama: ${nama}`);
  if (alamat) lines.push(`Alamat/Patokan: ${alamat}`);
  if (catatan) lines.push(`Catatan: ${catatan}`);

  lines.push('');
  lines.push('Saya siap kirim DP 45% untuk mengunci jadwal PO. Mohon konfirmasinya ya. Terima kasih!');
  return lines.join('\n');
}

export function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveStoredJson(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
