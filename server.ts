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

const sseClients = new Set<SseClient>();
let nextClientId = 1;

function getDuitkuSettings() {
  const merchantCode = (process.env.DUITKU_MERCHANT_CODE || '').trim();
  const apiKey = (process.env.DUITKU_API_KEY || '').trim();
  const envRaw = (process.env.DUITKU_ENV || 'sandbox').trim().toLowerCase();
  const isProduction = envRaw === 'production' || envRaw === 'prod';
  const apiBase = isProduction
    ? 'https://api-prod.duitku.com'
    : 'https://api-sandbox.duitku.com';
  const popJsUrl = isProduction
    ? 'https://app-prod.duitku.com/lib/js/duitku.js'
    : 'https://app-sandbox.duitku.com/lib/js/duitku.js';

  return {
    merchantCode,
    apiKey,
    env: isProduction ? 'production' : 'sandbox',
    configured: Boolean(merchantCode && apiKey),
    apiBase,
    popJsUrl,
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

function timingSafeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a.toLowerCase(), 'utf8');
  const bufB = Buffer.from(b.toLowerCase(), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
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
    const cfg = getDuitkuSettings();
    res.json({
      ok: true,
      gateway: 'duitku',
      mode: cfg.env,
      configured: cfg.configured,
    });
  });

  app.get('/api/duitku/config', (_req, res) => {
    const cfg = getDuitkuSettings();
    res.json({
      popJsUrl: cfg.popJsUrl,
      env: cfg.env,
      configured: cfg.configured,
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

  app.post('/api/duitku/create-transaction', async (req, res) => {
    const cfg = getDuitkuSettings();
    if (!cfg.configured) {
      res.status(503).json({
        error:
          'Duitku belum dikonfigurasi di server. Tambahkan DUITKU_MERCHANT_CODE dan DUITKU_API_KEY di Secrets.',
      });
      return;
    }

    const body = req.body as {
      items?: unknown;
      customer?: { name?: unknown; address?: unknown; email?: unknown };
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
      if (!name || !Number.isFinite(price) || price <= 0 || !Number.isFinite(qty) || qty <= 0 || qty > 500) {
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
    const paymentScheme = body.paymentScheme === 'full' ? 'full' : 'dp45';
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

    const orderId = `RBS-${Date.now()}-${crypto.randomInt(100, 999)}`;
    const timestamp = String(Date.now());
    const signature = crypto
      .createHash('sha256')
      .update(`${cfg.merchantCode}${timestamp}${cfg.apiKey}`)
      .digest('hex');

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

    const appBaseUrl = resolvePublicAppUrl(req);
    const duitkuPayload: Record<string, unknown> = {
      paymentAmount: grossAmount,
      merchantOrderId: orderId,
      productDetails,
      additionalParam: customerAddress.slice(0, 200),
      merchantUserInfo: customerName,
      customerVaName: customerName,
      email: customerEmail,
      callbackUrl: `${appBaseUrl}/api/duitku/callback`,
      returnUrl: `${appBaseUrl}/`,
      expiryPeriod: 60,
    };

    if (paymentScheme === 'dp45') {
      duitkuPayload.itemDetails = [
        {
          name: `DP 45% PO (Total Rp ${fullTotal.toLocaleString('id-ID')})`.slice(0, 100),
          price: grossAmount,
          quantity: 1,
        },
      ];
    } else if (discount === 0) {
      duitkuPayload.itemDetails =
        shippingFee > 0
          ? [...sanitizedItems, { name: `Ongkos Kirim${distPart}`, price: shippingFee, quantity: 1 }]
          : sanitizedItems;
    }

    try {
      const response = await fetch(`${cfg.apiBase}/api/merchant/createInvoice`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'x-duitku-signature': signature,
          'x-duitku-timestamp': timestamp,
          'x-duitku-merchantcode': cfg.merchantCode,
        },
        body: JSON.stringify(duitkuPayload),
      });

      const rawText = await response.text();
      let data: {
        reference?: string;
        paymentUrl?: string;
        statusCode?: string;
        statusMessage?: string;
        Message?: string;
      } = {};
      try {
        data = rawText ? (JSON.parse(rawText) as typeof data) : {};
      } catch {
        data = {};
      }

      if (!response.ok || !data.reference) {
        res.status(502).json({
          error: data.statusMessage || data.Message || 'Gagal membuat transaksi ke Duitku.',
        });
        return;
      }

      const safePaymentUrl =
        typeof data.paymentUrl === 'string' && /^https:\/\//i.test(data.paymentUrl)
          ? data.paymentUrl
          : undefined;

      res.json({
        order_id: orderId,
        reference: data.reference,
        paymentUrl: safePaymentUrl,
        gross_amount: grossAmount,
      });
    } catch {
      res.status(502).json({ error: 'Tidak dapat menghubungi server Duitku.' });
    }
  });

  app.post('/api/duitku/callback', (req, res) => {
    const cfg = getDuitkuSettings();
    if (!cfg.configured) {
      res.status(503).send('Duitku not configured');
      return;
    }

    const body = req.body as {
      merchantCode?: unknown;
      amount?: unknown;
      merchantOrderId?: unknown;
      signature?: unknown;
      resultCode?: unknown;
      paymentCode?: unknown;
    };

    const merchantCode = String(body?.merchantCode || '');
    const amount = String(body?.amount || '');
    const merchantOrderId = String(body?.merchantOrderId || '');
    const incomingSig = String(body?.signature || '');
    const resultCode = String(body?.resultCode || '');
    const paymentCode = String(body?.paymentCode || 'duitku');

    if (!merchantCode || !amount || !merchantOrderId || !incomingSig) {
      res.status(400).send('Invalid callback payload');
      return;
    }

    if (merchantCode !== cfg.merchantCode) {
      res.status(403).send('Invalid merchantCode');
      return;
    }

    const expectedSig = crypto
      .createHash('md5')
      .update(`${cfg.merchantCode}${amount}${merchantOrderId}${cfg.apiKey}`)
      .digest('hex');

    if (!timingSafeHexEqual(expectedSig, incomingSig)) {
      res.status(403).send('Invalid signature');
      return;
    }

    const paymentStatus =
      resultCode === '00' ? 'paid' : resultCode === '01' ? 'pending' : 'cancel';

    broadcastPaymentEvent({
      order_id: merchantOrderId,
      payment_status: paymentStatus,
      payment_type: paymentCode,
      gross_amount: Number(amount) || 0,
    });

    res.status(200).send('OK');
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
