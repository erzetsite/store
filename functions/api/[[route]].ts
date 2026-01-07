import { Hono } from 'hono';
import { handle } from 'hono/cloudflare-pages';
import { JWT } from 'google-auth-library';

type Bindings = {
  GOOGLE_SHEET_ID: string;
  GOOGLE_SERVICE_ACCOUNT_EMAIL: string;
  GOOGLE_PRIVATE_KEY: string;
};

type Product = {
  id: string; // generated or row index
  nama: string;
  kategori: string;
  url_image: string;
  harga: number;
  stok: number;
  deskripsi: string;
};

const app = new Hono<{ Bindings: Bindings }>({ Bindings }).basePath('/api');

// Helper to get authenticated Google Sheets client
async function getSheetsClient(env: Bindings) {
  const client = new JWT({
    email: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: env.GOOGLE_PRIVATE_KEY.replace(/\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'],
  });
  return client;
}

// Helper to fetch and parse products
async function fetchProducts(env: Bindings): Promise<Product[]> {
  const client = await getSheetsClient(env);
  const sheetId = env.GOOGLE_SHEET_ID;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/A2:F1000`; // Assuming headers in row 1

  const res = await client.request({ url });
  const data = res.data as any;
  const rows = data.values || [];

  return rows.map((row: any[], index: number) => ({
    id: String(index + 1), // Simple ID based on row index (1-based for humans)
    nama: row[0] || '',
    kategori: row[1] || '',
    url_image: row[2] || '',
    harga: Number(row[3]?.replace(/[^0-9.-]+/g, '')) || 0,
    stok: Number(row[4]?.replace(/[^0-9.-]+/g, '')) || 0,
    deskripsi: row[5] || '',
  }));
}

// Middleware for error handling
app.onError((err, c) => {
  console.error(err);
  return c.json({ error: 'Internal Server Error', message: err.message }, 500);
});

// GET /products
app.get('/products', async (c) => {
  try {
    const products = await fetchProducts(c.env);
    
    // Cache for 60 seconds (browser) and 300 seconds (CDN/Shared)
    c.header('Cache-Control', 'public, max-age=60, s-maxage=300');
    
    // Filter/Search query params (can be done on frontend, but backend support is good)
    const query = c.req.query('q')?.toLowerCase();
    const category = c.req.query('category');
    
    let result = products;

    if (category) {
      result = result.filter(p => p.kategori === category);
    }
    if (query) {
      result = result.filter(p => p.nama.toLowerCase().includes(query) || p.deskripsi.toLowerCase().includes(query));
    }

    return c.json(result);
  } catch (e: any) {
    return c.json({ error: 'Failed to fetch products', details: e.message }, 500);
  }
});

// GET /products/:id
app.get('/products/:id', async (c) => {
  const id = c.req.param('id');
  try {
    const products = await fetchProducts(c.env);
    const product = products.find(p => p.id === id);

    if (!product) {
      return c.json({ error: 'Product not found' }, 404);
    }

    c.header('Cache-Control', 'public, max-age=60, s-maxage=300');
    return c.json(product);
  } catch (e: any) {
    return c.json({ error: 'Failed to fetch product', details: e.message }, 500);
  }
});

export const onRequest = handle(app);
