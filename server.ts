import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);

interface SseClient {
  id: number;
  res: Response;
}

interface OrderItemInput {
  id?: unknown;
  name?: unknown;
  price?: unknown;
  qty?: unknown;
}

interface TrackedMayarOrder {
  orderId: string;
  invoiceId: string;
  transactionId: string;
  grossAmount: number;
  customerName: string;
  customerAddress: string;
  paymentScheme: 'dp45' | 'full';
  status: 'pending' | 'paid' | 'cancel';
  createdAt: number;
}

const sseClients = new Set<SseClient>();
const trackedOrdersByOrderId = new Map<string, TrackedMayarOrder>();
const trackedOrdersByInvoiceId = new Map<string, TrackedMayarOrder>();
const trackedOrdersByTransactionId = new Map<string, TrackedMayarOrder>();
let nextClientId = 1;

function getMayarSettings() {
  const apiKey = (process.env.MAYAR_API_KEY || '').trim();
  const webhookSecret = (process.env.MAYAR_WEBHOOK_SECRET || '').trim();
  const envRaw = (process.env.MAYAR_ENV || 'sandbox').trim().toLowerCase();
  const isProduction = envRaw === 'production' || envRaw === 'prod';
  const apiBase = isProduction ? 'https://api.mayar.id' : 'https://api.mayar.io';

  return {
    apiKey,
    webhookSecret,
    env: isProduction ? 'production' : 'sandbox',
    configured: Boolean(apiKey),
    webhookConfigured: Boolean(webhookSecret),
    apiBase,
  };
}

function resolvePublicAppUrl(req: Request): string {
  const envUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (/^https:\/\//i.test(envUrl)) {
    return envUrl;
  }
  const host = req.get('host');
  if (host && /^[a-zA-Z0-9.-]+(:\d+)?$/.test(host)) {
    const proto = req.get('x-forwarded-proto') === 'https' ? 'https' : req.protocol;
    return `${proto}://${host}`;
  }
  return `http://localhost:${PORT}`;
}

function timingSafeSecretEqual(expected: string, actual: string): boolean {
  const hashA = crypto.createHash('sha256').update(expected, 'utf8').digest();
  const hashB = crypto.createHash('sha256').update(actual, 'utf8').digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function rememberOrder(order: TrackedMayarOrder) {
  // Keep bounded in-memory map to prevent unbounded growth
  if (trackedOrdersByOrderId.size > 500) {
    const oldestKey = trackedOrdersByOrderId.keys().next().value;
    if (oldestKey) {
      const old = trackedOrdersByOrderId.get(oldestKey);
      trackedOrdersByOrderId.delete(oldestKey);
      if (old?.invoiceId) trackedOrdersByInvoiceId.delete(old.invoiceId);
      if (old?.transactionId) trackedOrdersByTransactionId.delete(old.transactionId);
    }
  }
  trackedOrdersByOrderId.set(order.orderId, order);
  if (order.invoiceId) trackedOrdersByInvoiceId.set(order.invoiceId, order);
  if (order.transactionId) trackedOrdersByTransactionId.set(order.transactionId, order);
}

function mapMayarStatus(rawStatus: string, eventName = ''): 'paid' | 'pending' | 'cancel' {
  const s = rawStatus.trim().toUpperCase();
  const ev = eventName.trim().toLowerCase();
  if (
    s === 'SUCCESS' ||
    s === 'PAID' ||
    s === 'SETTLED' ||
    s === 'COMPLETED' ||
    (ev === 'payment.received' && (!s || s === 'SUCCESS' || s === 'PAID'))
  ) {
    return 'paid';
  }
  if (s === 'EXPIRED' || s === 'FAILED' || s === 'CANCELLED' || s === 'CANCELED' || s === 'CLOSED') {
    return 'cancel';
  }
  return 'pending';
}

function broadcastPaymentEvent(payload: Record<string, unknown>) {
  const serialized = `event: payment_notification\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of sseClients) {
    try {
      client.res.write(serialized);
    } catch {
      sseClients.delete(client);
    }
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));
  app.use(express.urlencoded({ extended: false, limit: '64kb' }));
  app.use((err: unknown, _req: Request, res: Response, next: express.NextFunction) => {
    if (err instanceof SyntaxError && 'body' in (err as object)) {
      res.status(400).json({ error: 'Format JSON tidak valid.' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req, res) => {
    const cfg = getMayarSettings();
    res.json({
      ok: true,
      gateway: 'mayar',
      mode: cfg.env,
      configured: cfg.configured,
      webhookConfigured: cfg.webhookConfigured,
    });
  });

  app.get('/api/mayar/config', (_req, res) => {
    const cfg = getMayarSettings();
    res.json({
      gateway: 'mayar',
      env: cfg.env,
      configured: cfg.configured,
      webhookConfigured: cfg.webhookConfigured,
    });
  });

  app.get('/api/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const client: SseClient = { id: nextClientId++, res };
    sseClients.add(client);
    res.write(': connected\n\n');

    const heartbeat = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(heartbeat);
        sseClients.delete(client);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(client);
    });
  });

  app.post('/api/mayar/create-transaction', async (req, res) => {
    const cfg = getMayarSettings();
    if (!cfg.configured) {
      res.status(503).json({
        error: 'Mayar belum dikonfigurasi di server. Tambahkan MAYAR_API_KEY di Secrets.',
      });
      return;
    }

    const body = req.body as {
      items?: unknown;
      customer?: { name?: unknown; address?: unknown; email?: unknown; mobile?: unknown };
      promoCode?: unknown;
      discount?: unknown;
      shippingFee?: unknown;
      distanceKm?: unknown;
      paymentScheme?: unknown;
      note?: unknown;
    };

    if (!Array.isArray(body?.items) || body.items.length === 0 || body.items.length > 50) {
      res.status(400).json({ error: 'Daftar pesanan tidak valid.' });
      return;
    }

    const sanitizedItems: Array<{ name: string; price: number; quantity: number }> = [];
    let subtotal = 0;

    for (const rawItem of body.items as OrderItemInput[]) {
      const name = String(rawItem?.name || '').trim().slice(0, 120);
      const price = Math.round(Number(rawItem?.price));
      const qty = Math.round(Number(rawItem?.qty));
      if (
        !name ||
        !Number.isFinite(price) ||
        price <= 0 ||
        !Number.isFinite(qty) ||
        qty <= 0 ||
        qty > 500
      ) {
        res.status(400).json({ error: 'Item pesanan memiliki harga atau jumlah tidak valid.' });
        return;
      }
      sanitizedItems.push({ name, price, quantity: qty });
      subtotal += price * qty;
    }

    const rawDiscount = Number(body.discount ?? 0);
    const discount = Number.isFinite(rawDiscount)
      ? Math.min(subtotal, Math.max(0, Math.round(rawDiscount)))
      : 0;
    const rawShippingFee = Number(body.shippingFee ?? 0);
    const shippingFee = Number.isFinite(rawShippingFee)
      ? Math.min(500000, Math.max(0, Math.round(rawShippingFee)))
      : 0;
    const distanceKm = Number(body.distanceKm);
    const fullTotal = Math.max(0, subtotal - discount + shippingFee);
    const paymentScheme: 'dp45' | 'full' = body.paymentScheme === 'full' ? 'full' : 'dp45';
    const grossAmount = paymentScheme === 'full' ? fullTotal : Math.round(fullTotal * 0.45);
    if (!Number.isFinite(grossAmount) || grossAmount < 1000) {
      res.status(400).json({
        error:
          paymentScheme === 'dp45'
            ? 'Nominal DP 45% minimal Rp 1.000.'
            : 'Nominal transaksi minimal Rp 1.000.',
      });
      return;
    }

    const customerName =
      String(body.customer?.name || 'Pelanggan')
        .replace(/[^\w\s.,'-]/g, '')
        .trim()
        .slice(0, 60) || 'Pelanggan';
    const customerAddress = String(body.customer?.address || '').trim().slice(0, 200);
    const rawEmail = String(body.customer?.email || '').trim().slice(0, 100);
    const customerEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)
      ? rawEmail
      : 'pelanggan@risebowlsyifaudin.id';
    const rawMobile = String(body.customer?.mobile || '').replace(/[^\d+]/g, '').slice(0, 20);
    const customerMobile = rawMobile.length >= 9 ? rawMobile : '083856547027';

    const orderId = `RBS-${Date.now()}-${crypto.randomInt(100, 999)}`;
    const promoLabel = body.promoCode ? ` (Promo ${String(body.promoCode).slice(0, 20)})` : '';
    const distPart =
      Number.isFinite(distanceKm) && distanceKm > 0 ? ` (${distanceKm.toFixed(1)} km)` : '';
    const shippingPart =
      shippingFee > 0
        ? ` + Ongkir${distPart} Rp ${shippingFee.toLocaleString('id-ID')}`
        : ` + Gratis Ongkir${distPart}`;
    const dpPrefix = paymentScheme === 'dp45' ? '[DP 45% PO] ' : '[Lunas 100%] ';
    const productDetails = `${dpPrefix}${sanitizedItems
      .map((it) => `${it.name} x${it.quantity}`)
      .join(', ')}${promoLabel}${shippingPart}`.slice(0, 250);

    const invoiceItems =
      paymentScheme === 'dp45'
        ? [
            {
              quantity: 1,
              rate: grossAmount,
              description: `DP 45% PO (Total Rp ${fullTotal.toLocaleString('id-ID')})`.slice(0, 120),
            },
          ]
        : discount > 0
          ? [
              {
                quantity: 1,
                rate: grossAmount,
                description: productDetails.slice(0, 120),
              },
            ]
          : [
              ...sanitizedItems.map((it) => ({
                quantity: it.quantity,
                rate: it.price,
                description: it.name.slice(0, 120),
              })),
              ...(shippingFee > 0
                ? [
                    {
                      quantity: 1,
                      rate: shippingFee,
                      description: `Ongkos Kirim${distPart}`.slice(0, 120),
                    },
                  ]
                : []),
            ];

    const appBaseUrl = resolvePublicAppUrl(req);
    const expiredAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    const mayarPayload = {
      name: customerName,
      email: customerEmail,
      mobile: customerMobile,
      redirectUrl: `${appBaseUrl}/?mayar_order=${encodeURIComponent(orderId)}`,
      description: productDetails,
      expiredAt,
      items: invoiceItems,
      extraData: {
        orderId,
        noCustomer: orderId,
        idProd: paymentScheme,
      },
    };

    try {
      const response = await fetch(`${cfg.apiBase}/hl/v1/invoice/create`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cfg.apiKey}`,
        },
        body: JSON.stringify(mayarPayload),
      });

      const rawText = await response.text();
      let parsed: {
        statusCode?: number;
        messages?: string;
        message?: string;
        data?: {
          id?: string;
          transactionId?: string;
          link?: string;
          expiredAt?: number;
        };
      } = {};
      try {
        parsed = rawText ? (JSON.parse(rawText) as typeof parsed) : {};
      } catch {
        parsed = {};
      }

      const invoiceId = parsed.data?.id ? String(parsed.data.id) : '';
      const transactionId = parsed.data?.transactionId ? String(parsed.data.transactionId) : '';
      const paymentUrl =
        typeof parsed.data?.link === 'string' && /^https:\/\//i.test(parsed.data.link)
          ? parsed.data.link
          : undefined;

      if (!response.ok || !paymentUrl || !invoiceId) {
        res.status(502).json({
          error: parsed.messages || parsed.message || 'Gagal membuat tagihan ke Mayar.',
        });
        return;
      }

      rememberOrder({
        orderId,
        invoiceId,
        transactionId,
        grossAmount,
        customerName,
        customerAddress,
        paymentScheme,
        status: 'pending',
        createdAt: Date.now(),
      });

      res.json({
        order_id: orderId,
        invoice_id: invoiceId,
        transaction_id: transactionId,
        paymentUrl,
        gross_amount: grossAmount,
      });
    } catch {
      res.status(502).json({ error: 'Tidak dapat menghubungi server Mayar.' });
    }
  });

  app.get('/api/mayar/status', async (req, res) => {
    const cfg = getMayarSettings();
    if (!cfg.configured) {
      res.status(503).json({
        error: 'Mayar belum dikonfigurasi di server. Tambahkan MAYAR_API_KEY di Secrets.',
      });
      return;
    }

    const invoiceId = String(req.query.invoiceId || '').trim();
    const orderId = String(req.query.orderId || '').trim();
    const tracked =
      (invoiceId && trackedOrdersByInvoiceId.get(invoiceId)) ||
      (orderId && trackedOrdersByOrderId.get(orderId)) ||
      undefined;

    const targetInvoiceId = invoiceId || tracked?.invoiceId || '';
    if (!targetInvoiceId || !/^[a-zA-Z0-9-]+$/.test(targetInvoiceId)) {
      res.status(400).json({ error: 'ID tagihan Mayar tidak valid.' });
      return;
    }

    try {
      const response = await fetch(
        `${cfg.apiBase}/hl/v1/invoice/${encodeURIComponent(targetInvoiceId)}`,
        {
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${cfg.apiKey}`,
          },
        }
      );

      const rawText = await response.text();
      let parsed: {
        data?: {
          id?: string;
          transactionId?: string;
          status?: string;
          amount?: number;
          paymentMethod?: string;
        };
      } = {};
      try {
        parsed = rawText ? (JSON.parse(rawText) as typeof parsed) : {};
      } catch {
        parsed = {};
      }

      if (!response.ok || !parsed.data) {
        res.status(502).json({ error: 'Gagal memeriksa status tagihan Mayar.' });
        return;
      }

      const rawStatus = String(parsed.data.status || 'UNPAID');
      const paymentStatus = mapMayarStatus(rawStatus);
      const resolvedOrderId = tracked?.orderId || orderId || targetInvoiceId;

      if (tracked && paymentStatus !== tracked.status) {
        tracked.status = paymentStatus;
        broadcastPaymentEvent({
          order_id: resolvedOrderId,
          invoice_id: targetInvoiceId,
          payment_status: paymentStatus,
          payment_type: parsed.data.paymentMethod || 'Mayar',
          gross_amount: Number(parsed.data.amount || tracked.grossAmount || 0),
          customer: {
            name: tracked.customerName,
            address: tracked.customerAddress,
          },
        });
      }

      res.json({
        order_id: resolvedOrderId,
        invoice_id: targetInvoiceId,
        payment_status: paymentStatus,
        raw_status: rawStatus,
        payment_type: parsed.data.paymentMethod || 'Mayar',
        gross_amount: Number(parsed.data.amount || tracked?.grossAmount || 0),
      });
    } catch {
      res.status(502).json({ error: 'Tidak dapat menghubungi server Mayar.' });
    }
  });

  app.post('/api/mayar/webhook', (req, res) => {
    const cfg = getMayarSettings();
    if (!cfg.webhookConfigured) {
      res.status(503).json({ error: 'MAYAR_WEBHOOK_SECRET not configured' });
      return;
    }

    const tokenFromQuery = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    const tokenFromHeader = String(
      req.get('x-callback-token') || req.get('x-mayar-token') || ''
    ).trim();
    const providedToken = tokenFromQuery || tokenFromHeader;

    if (!providedToken || !timingSafeSecretEqual(cfg.webhookSecret, providedToken)) {
      res.status(401).json({ error: 'Invalid webhook token' });
      return;
    }

    const body = req.body as {
      event?: unknown;
      data?: {
        id?: unknown;
        transactionId?: unknown;
        productId?: unknown;
        status?: unknown;
        amount?: unknown;
        paymentMethod?: unknown;
        customerName?: unknown;
        extraData?: {
          orderId?: unknown;
          noCustomer?: unknown;
        };
      };
    };

    const eventName = String(body?.event || '');
    const data = body?.data;
    if (!data || typeof data !== 'object') {
      res.status(400).json({ error: 'Invalid webhook payload' });
      return;
    }

    const txId = String(data.transactionId || '');
    const productId = String(data.productId || data.id || '');
    const extraOrderId = String(data.extraData?.orderId || data.extraData?.noCustomer || '');

    const tracked =
      (extraOrderId && trackedOrdersByOrderId.get(extraOrderId)) ||
      (txId && trackedOrdersByTransactionId.get(txId)) ||
      (productId && trackedOrdersByInvoiceId.get(productId)) ||
      undefined;

    const resolvedOrderId = extraOrderId || tracked?.orderId || txId || productId;
    if (!resolvedOrderId) {
      res.status(400).json({ error: 'Missing transaction identifier' });
      return;
    }

    const paymentStatus = mapMayarStatus(String(data.status || ''), eventName);
    if (tracked) {
      tracked.status = paymentStatus;
    }

    broadcastPaymentEvent({
      order_id: resolvedOrderId,
      invoice_id: tracked?.invoiceId || productId || undefined,
      payment_status: paymentStatus,
      payment_type: String(data.paymentMethod || 'Mayar'),
      gross_amount: Number(data.amount || tracked?.grossAmount || 0),
      customer: {
        name: String(data.customerName || tracked?.customerName || 'Pelanggan'),
        address: tracked?.customerAddress || '',
      },
    });

    res.status(200).json({ ok: true });
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
