import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import type {
  ChatMessage,
  ChatSender,
  ChatSession,
  ChatSessionSummary,
  ChatStatus,
  Coupon,
  CustomerAccount,
  DashboardStats,
  Order,
  OrderItem,
  OrderStatus,
  OrderWithItems,
  PaymentProvider,
  PaymentStatus,
  Product,
  ShippingMethod,
} from "./types";

declare global {
  // eslint-disable-next-line no-var
  var __amdoDb: Database.Database | undefined;
}

function dataDir(): string {
  return path.join(process.cwd(), "data");
}

function dbFile(): string {
  return path.join(dataDir(), "amdo.db");
}

function parseJson<T>(value: unknown, fallback: T): T {
  if (typeof value !== "string" || !value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

const PRODUCT_COLS = `
  id, name, slug, category, price,
  compare_at_price AS compareAtPrice,
  short_description AS shortDescription, description, image, gallery,
  variants, details, badge, stock, rating,
  review_count AS reviewCount, featured, active,
  created_at AS createdAt
`;

function mapProduct(row: Record<string, unknown>): Product {
  return {
    id: Number(row.id),
    name: String(row.name),
    slug: String(row.slug),
    category: row.category as Product["category"],
    price: Number(row.price),
    compareAtPrice:
      row.compareAtPrice === null || row.compareAtPrice === undefined
        ? null
        : Number(row.compareAtPrice),
    shortDescription: String(row.shortDescription || ""),
    description: String(row.description || ""),
    image: String(row.image || ""),
    gallery: parseJson<string[]>(row.gallery, []),
    variants: parseJson<Product["variants"]>(row.variants, []),
    details: parseJson<Product["details"]>(row.details, []),
    badge: row.badge ? String(row.badge) : null,
    stock: Number(row.stock),
    rating: Number(row.rating || 0),
    reviewCount: Number(row.reviewCount || 0),
    featured: Boolean(row.featured),
    active: Boolean(row.active),
    createdAt: String(row.createdAt),
  };
}

const ORDER_COLS = `
  id, order_number AS orderNumber, customer_name AS customerName, email, phone,
  address1, address2, city, postcode, country, notes, subtotal,
  discount_code AS discountCode, discount_amount AS discountAmount,
  shipping_method AS shippingMethod, shipping_amount AS shippingAmount, total,
  status, payment_status AS paymentStatus, payment_provider AS paymentProvider,
  payment_ref AS paymentRef, access_token AS accessToken,
  created_at AS createdAt, updated_at AS updatedAt
`;

function mapOrder(row: Record<string, unknown>): Order {
  return {
    id: Number(row.id),
    orderNumber: String(row.orderNumber),
    customerName: String(row.customerName || ""),
    email: String(row.email || ""),
    phone: String(row.phone || ""),
    address1: String(row.address1 || ""),
    address2: String(row.address2 || ""),
    city: String(row.city || ""),
    postcode: String(row.postcode || ""),
    country: String(row.country || "United Kingdom"),
    notes: String(row.notes || ""),
    subtotal: Number(row.subtotal || 0),
    discountCode: String(row.discountCode || ""),
    discountAmount: Number(row.discountAmount || 0),
    shippingMethod: (row.shippingMethod as ShippingMethod) || "standard",
    shippingAmount: Number(row.shippingAmount || 0),
    total: Number(row.total || 0),
    status: row.status as OrderStatus,
    paymentStatus: row.paymentStatus as PaymentStatus,
    paymentProvider: row.paymentProvider as PaymentProvider,
    paymentRef: String(row.paymentRef || ""),
    accessToken: String(row.accessToken || ""),
    createdAt: String(row.createdAt),
    updatedAt: String(row.updatedAt),
  };
}

function mapChatSession(row: Record<string, unknown>): ChatSession {
  return {
    id: Number(row.id),
    visitorId: String(row.visitorId),
    name: String(row.name || ""),
    email: String(row.email || ""),
    status: row.status as ChatStatus,
    createdAt: String(row.createdAt),
    updatedAt: String(row.updatedAt),
  };
}

const CHAT_SESSION_COLS = `
  id, visitor_id AS visitorId, name, email, status,
  created_at AS createdAt, updated_at AS updatedAt
`;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  price INTEGER NOT NULL,
  compare_at_price INTEGER,
  short_description TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  image TEXT NOT NULL DEFAULT '',
  gallery TEXT NOT NULL DEFAULT '[]',
  variants TEXT NOT NULL DEFAULT '[]',
  details TEXT NOT NULL DEFAULT '[]',
  badge TEXT,
  stock INTEGER NOT NULL DEFAULT 0,
  rating REAL NOT NULL DEFAULT 5,
  review_count INTEGER NOT NULL DEFAULT 0,
  featured INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  address1 TEXT NOT NULL,
  address2 TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL,
  postcode TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT 'United Kingdom',
  notes TEXT NOT NULL DEFAULT '',
  subtotal INTEGER NOT NULL,
  discount_code TEXT NOT NULL DEFAULT '',
  discount_amount INTEGER NOT NULL DEFAULT 0,
  shipping_method TEXT NOT NULL DEFAULT 'standard',
  shipping_amount INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  payment_status TEXT NOT NULL DEFAULT 'unpaid',
  payment_provider TEXT NOT NULL DEFAULT 'test',
  payment_ref TEXT NOT NULL DEFAULT '',
  access_token TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  variant TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  image TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS coupons (
  code TEXT PRIMARY KEY,
  percent INTEGER NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  min_spend INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS customer_accounts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS chat_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visitor_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'bot',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL,
  sender TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_created ON orders(created_at);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id);
`;

function isoDaysAgo(days: number, hours = 0): string {
  return new Date(
    Date.now() - days * 86400000 - hours * 3600000,
  ).toISOString();
}

const SEED_PRODUCTS: Omit<Product, "id" | "createdAt">[] = [
  {
    name: "Oud Noir Royale",
    slug: "oud-noir-royale",
    category: "perfumes",
    price: 8500,
    compareAtPrice: 9500,
    shortDescription:
      "A smoky, regal extrait of rare Cambodian oud, saffron and golden amber.",
    description:
      "Oud Noir Royale is an unapologetically opulent extrait de parfum. It opens with a whisper of saffron and pink pepper before settling into a deep, resinous heart of Cambodian oud and patchouli. As the hours pass, warm amber, smoked leather and a touch of vanilla leave a trail that lingers long after you leave the room.",
    image: "/images/oud-noir.png",
    gallery: ["/images/amber-oud.png", "/images/hero.png"],
    variants: [
      { label: "50 ml", price: 8500 },
      { label: "100 ml", price: 14500 },
    ],
    details: [
      { label: "Fragrance family", value: "Woody oriental" },
      { label: "Top notes", value: "Saffron, pink pepper, bergamot" },
      { label: "Heart notes", value: "Cambodian oud, patchouli, rose" },
      { label: "Base notes", value: "Amber, smoked leather, vanilla" },
      { label: "Longevity", value: "10–12 hours" },
      { label: "Concentration", value: "Extrait de parfum, 30%" },
    ],
    badge: "Bestseller",
    stock: 24,
    rating: 4.9,
    reviewCount: 128,
    featured: true,
    active: true,
  },
  {
    name: "Rose Damascena Elixir",
    slug: "rose-damascena-elixir",
    category: "perfumes",
    price: 6500,
    compareAtPrice: 7500,
    shortDescription:
      "Velvety Damask rose, juicy lychee and soft musk — romantic and luminous.",
    description:
      "A modern tribute to the queen of flowers. Rose Damascena Elixir pairs hand-picked Damask rose absolute with sparkling lychee and a soft blush of pink pepper. Creamy sandalwood and white musk keep the composition close to the skin, making it an effortless signature for day or evening.",
    image: "/images/rose-damascena.png",
    gallery: ["/images/musk-al-layl.png"],
    variants: [
      { label: "50 ml", price: 6500 },
      { label: "100 ml", price: 9500 },
    ],
    details: [
      { label: "Fragrance family", value: "Floral fruity musk" },
      { label: "Top notes", value: "Lychee, pink pepper, pear" },
      { label: "Heart notes", value: "Damask rose, peony, violet" },
      { label: "Base notes", value: "White musk, sandalwood, cedar" },
      { label: "Longevity", value: "7–9 hours" },
      { label: "Concentration", value: "Eau de parfum, 22%" },
    ],
    badge: "New",
    stock: 32,
    rating: 4.8,
    reviewCount: 86,
    featured: true,
    active: true,
  },
  {
    name: "Amber Oud Intense",
    slug: "amber-oud-intense",
    category: "perfumes",
    price: 7200,
    compareAtPrice: null,
    shortDescription:
      "Glowing amber and dark oud wrapped in warm vanilla and tonka bean.",
    description:
      "Amber Oud Intense is liquid gold. Labdanum and golden amber create a warm, enveloping glow, while a measured dose of oud adds depth and mystery. Vanilla and tonka bean round the base, leaving a rich, comforting trail that is especially beautiful in cooler months.",
    image: "/images/amber-oud.png",
    gallery: ["/images/oud-noir.png"],
    variants: [
      { label: "50 ml", price: 7200 },
      { label: "100 ml", price: 12000 },
    ],
    details: [
      { label: "Fragrance family", value: "Amber woody" },
      { label: "Top notes", value: "Bergamot, cardamom, orange" },
      { label: "Heart notes", value: "Golden amber, oud, labdanum" },
      { label: "Base notes", value: "Vanilla, tonka bean, benzoin" },
      { label: "Longevity", value: "9–11 hours" },
      { label: "Concentration", value: "Extrait de parfum, 28%" },
    ],
    badge: null,
    stock: 18,
    rating: 4.7,
    reviewCount: 64,
    featured: true,
    active: true,
  },
  {
    name: "Musk Al Layl",
    slug: "musk-al-layl",
    category: "perfumes",
    price: 5200,
    compareAtPrice: null,
    shortDescription:
      "A clean, luminous white musk with jasmine petals and creamy sandalwood.",
    description:
      "Musk Al Layl — 'night musk' — is soft, intimate and endlessly wearable. Airy white musk and jasmine petals melt into cashmere woods and a drop of vanilla. It is the fragrance you reach for when you want to smell effortlessly polished, fresh from morning to midnight.",
    image: "/images/musk-al-layl.png",
    gallery: ["/images/rose-damascena.png"],
    variants: [
      { label: "50 ml", price: 5200 },
      { label: "100 ml", price: 7800 },
    ],
    details: [
      { label: "Fragrance family", value: "Floral white musk" },
      { label: "Top notes", value: "Bergamot, pear, freesia" },
      { label: "Heart notes", value: "Jasmine, white flowers, orris" },
      { label: "Base notes", value: "White musk, cashmere wood, vanilla" },
      { label: "Longevity", value: "6–8 hours" },
      { label: "Concentration", value: "Eau de parfum, 20%" },
    ],
    badge: "Editor's Pick",
    stock: 28,
    rating: 4.8,
    reviewCount: 52,
    featured: true,
    active: true,
  },
  {
    name: "Saffron & Cedar",
    slug: "saffron-cedar",
    category: "perfumes",
    price: 6800,
    compareAtPrice: null,
    shortDescription:
      "Spiced saffron, green cardamom and Atlas cedar — refined and quietly bold.",
    description:
      "Saffron & Cedar is a study in contrast: luminous spice against dry, elegant woods. Saffron threads and green cardamom open the scent with a golden warmth, while Atlas cedar, vetiver and soft suede give it a tailored, unisex finish. A limited small-batch release.",
    image: "/images/saffron-cedar.png",
    gallery: ["/images/oud-noir.png"],
    variants: [
      { label: "50 ml", price: 6800 },
      { label: "100 ml", price: 11000 },
    ],
    details: [
      { label: "Fragrance family", value: "Spicy woody" },
      { label: "Top notes", value: "Saffron, cardamom, green mandarin" },
      { label: "Heart notes", value: "Cedar, cypress, geranium" },
      { label: "Base notes", value: "Vetiver, suede, ambroxan" },
      { label: "Longevity", value: "8–10 hours" },
      { label: "Concentration", value: "Eau de parfum, 24%" },
    ],
    badge: "Limited",
    stock: 14,
    rating: 4.9,
    reviewCount: 41,
    featured: false,
    active: true,
  },
  {
    name: "Noir Empress Embellished Jallabiya",
    slug: "noir-empress-embellished-jallabiya",
    category: "jallabiyas",
    price: 16500,
    compareAtPrice: 19500,
    shortDescription:
      "Floor-length black chiffon with hand-finished crystal and bead embroidery.",
    description:
      "The Noir Empress is crafted from feather-light premium chiffon and finished by hand with shimmering bead and crystal embroidery across the neckline, bodice and cuffs. Its flowing, floor-sweeping silhouette moves beautifully with every step — made for grand entrances and late celebrations.",
    image: "/images/jallabiya-noir.jpg",
    gallery: ["/images/jallabiya-navy.jpg", "/images/jallabiya-rose.jpg"],
    variants: [
      { label: "S", price: 16500 },
      { label: "M", price: 16500 },
      { label: "L", price: 16500 },
      { label: "XL", price: 16500 },
      { label: "XXL", price: 16500 },
    ],
    details: [
      { label: "Fabric", value: "Premium chiffon with soft lining" },
      { label: "Embroidery", value: "Hand-finished bead and crystal work" },
      { label: "Length", value: "Floor-length, approx. 57 inches" },
      { label: "Sleeves", value: "Long, relaxed sleeves" },
      { label: "Fit", value: "Relaxed — true to size" },
      { label: "Care", value: "Dry clean only" },
    ],
    badge: "Bestseller",
    stock: 16,
    rating: 4.9,
    reviewCount: 73,
    featured: true,
    active: true,
  },
  {
    name: "Navy Gold Embroidered Jallabiya",
    slug: "navy-gold-embroidered-jallabiya",
    category: "jallabiyas",
    price: 18500,
    compareAtPrice: null,
    shortDescription:
      "Deep navy georgette with rich gold thread work on the bodice and sleeves.",
    description:
      "Quietly majestic. The Navy Gold Jallabiya is cut from fluid navy georgette and adorned with intricate gold thread embroidery along the neckline, front panel and cuffs. The deep colour flatters every complexion and transitions effortlessly from intimate iftars to evening gatherings.",
    image: "/images/jallabiya-navy.jpg",
    gallery: ["/images/jallabiya-noir.jpg", "/images/jallabiya-maroon.jpg"],
    variants: [
      { label: "S", price: 18500 },
      { label: "M", price: 18500 },
      { label: "L", price: 18500 },
      { label: "XL", price: 18500 },
      { label: "XXL", price: 18500 },
    ],
    details: [
      { label: "Fabric", value: "Premium georgette with soft lining" },
      { label: "Embroidery", value: "Gold metallic thread, hand-guided" },
      { label: "Length", value: "Floor-length, approx. 57 inches" },
      { label: "Sleeves", value: "Long sleeves with embroidered cuffs" },
      { label: "Fit", value: "Relaxed — true to size" },
      { label: "Care", value: "Dry clean only" },
    ],
    badge: "New",
    stock: 12,
    rating: 4.8,
    reviewCount: 38,
    featured: true,
    active: true,
  },
  {
    name: "Rose Dawn Embroidered Jallabiya",
    slug: "rose-dawn-embroidered-jallabiya",
    category: "jallabiyas",
    price: 14500,
    compareAtPrice: 16500,
    shortDescription:
      "Dusty rose flowing crepe with delicate gold leaf embroidery on the sleeves.",
    description:
      "Soft as the first light of morning. Rose Dawn is crafted from dusty-rose crepe with a beautifully draped, floor-length cut. Tonal and gold leaf embroidery details the wide sleeves, giving a romantic, contemporary finish that works beautifully for Eid brunches, engagements and garden parties.",
    image: "/images/jallabiya-rose.jpg",
    gallery: ["/images/jallabiya-sapphire.jpg", "/images/lantern.jpg"],
    variants: [
      { label: "S", price: 14500 },
      { label: "M", price: 14500 },
      { label: "L", price: 14500 },
      { label: "XL", price: 14500 },
      { label: "XXL", price: 14500 },
    ],
    details: [
      { label: "Fabric", value: "Soft crepe with lining" },
      { label: "Embroidery", value: "Gold leaf motif on sleeves" },
      { label: "Length", value: "Floor-length, approx. 56 inches" },
      { label: "Sleeves", value: "Wide, flowing sleeves" },
      { label: "Fit", value: "Relaxed and flowing" },
      { label: "Care", value: "Dry clean or gentle hand wash" },
    ],
    badge: null,
    stock: 20,
    rating: 4.8,
    reviewCount: 45,
    featured: true,
    active: true,
  },
  {
    name: "Maroon Velvet Gold Jallabiya",
    slug: "maroon-velvet-gold-jallabiya",
    category: "jallabiyas",
    price: 19500,
    compareAtPrice: null,
    shortDescription:
      "Luxurious maroon velvet with ornate gold trim and a statement centrepiece.",
    description:
      "Our most decadent piece. The Maroon Velvet Jallabiya is made from plush, rich velvet with intricate gold braid detailing along the neckline, sleeves and front panel. An ornate gold centrepiece at the chest adds a regal finish — simply made for winter weddings and celebratory evenings.",
    image: "/images/jallabiya-maroon.jpg",
    gallery: ["/images/jallabiya-noir.jpg", "/images/jallabiya-navy.jpg"],
    variants: [
      { label: "S", price: 19500 },
      { label: "M", price: 19500 },
      { label: "L", price: 19500 },
      { label: "XL", price: 19500 },
      { label: "XXL", price: 19500 },
    ],
    details: [
      { label: "Fabric", value: "Premium plush velvet" },
      { label: "Embroidery", value: "Gold braid work and statement brooch" },
      { label: "Length", value: "Floor-length, approx. 57 inches" },
      { label: "Sleeves", value: "Long, relaxed sleeves" },
      { label: "Fit", value: "Relaxed — true to size" },
      { label: "Care", value: "Dry clean only" },
    ],
    badge: "Limited",
    stock: 9,
    rating: 4.9,
    reviewCount: 29,
    featured: true,
    active: true,
  },
  {
    name: "Sapphire Eid Embroidered Jallabiya",
    slug: "sapphire-eid-embroidered-jallabiya",
    category: "jallabiyas",
    price: 15500,
    compareAtPrice: null,
    shortDescription:
      "Pearl-white crepe with blue and ruby embroidery for a festive statement.",
    description:
      "A celebration of colour. The Sapphire Eid Jallabiya pairs a luminous pearl-white crepe base with vibrant sapphire-blue and ruby-red embroidery on the bodice and cuffs. Elegant, light and joyful, it is a beautiful choice for Eid gatherings and family occasions.",
    image: "/images/jallabiya-sapphire.jpg",
    gallery: ["/images/jallabiya-rose.jpg", "/images/lantern.jpg"],
    variants: [
      { label: "S", price: 15500 },
      { label: "M", price: 15500 },
      { label: "L", price: 15500 },
      { label: "XL", price: 15500 },
      { label: "XXL", price: 15500 },
    ],
    details: [
      { label: "Fabric", value: "Pearl-white crepe with lining" },
      { label: "Embroidery", value: "Sapphire and ruby thread work" },
      { label: "Length", value: "Floor-length, approx. 57 inches" },
      { label: "Sleeves", value: "Long sleeves with embroidered cuffs" },
      { label: "Fit", value: "Relaxed — true to size" },
      { label: "Care", value: "Dry clean only" },
    ],
    badge: null,
    stock: 15,
    rating: 4.7,
    reviewCount: 22,
    featured: false,
    active: true,
  },
];

function seedOrders(db: Database.Database): void {
  const count = db.prepare("SELECT COUNT(*) AS n FROM orders").get() as {
    n: number;
  };
  if (count.n > 0) return;

  const productBySlug = (slug: string) =>
    db
      .prepare("SELECT id, name, image FROM products WHERE slug = ?")
      .get(slug) as { id: number; name: string; image: string };

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_number, customer_name, email, phone, address1, address2, city,
      postcode, country, notes, subtotal, discount_code, discount_amount,
      shipping_method, shipping_amount, total, status, payment_status,
      payment_provider, payment_ref, access_token, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertItem = db.prepare(`
    INSERT INTO order_items (order_id, product_id, name, variant, price, quantity, image)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const seeds = [
    {
      orderNumber: "AMDO-1001",
      customerName: "Aisha Rahman",
      email: "aisha.rahman@example.com",
      phone: "+44 7700 900123",
      address1: "18 Eaton Place",
      address2: "Flat 4",
      city: "London",
      postcode: "SW1X 8AL",
      country: "United Kingdom",
      notes: "",
      items: [
        { slug: "oud-noir-royale", variant: "100 ml", price: 14500, quantity: 1 },
        { slug: "rose-damascena-elixir", variant: "50 ml", price: 6500, quantity: 1 },
      ],
      shippingMethod: "standard" as const,
      shippingAmount: 0,
      status: "delivered" as const,
      paymentStatus: "paid" as const,
      daysAgo: 12,
    },
    {
      orderNumber: "AMDO-1002",
      customerName: "Omar Sheikh",
      email: "omar.sheikh@example.com",
      phone: "+44 7700 900456",
      address1: "42 Deansgate",
      address2: "",
      city: "Manchester",
      postcode: "M3 2AY",
      country: "United Kingdom",
      notes: "Please gift wrap if possible.",
      items: [
        { slug: "noir-empress-embellished-jallabiya", variant: "L", price: 16500, quantity: 1 },
        { slug: "amber-oud-intense", variant: "50 ml", price: 7200, quantity: 1 },
      ],
      shippingMethod: "express" as const,
      shippingAmount: 995,
      status: "shipped" as const,
      paymentStatus: "paid" as const,
      daysAgo: 3,
    },
    {
      orderNumber: "AMDO-1003",
      customerName: "Zainab Ali",
      email: "zainab.ali@example.com",
      phone: "+44 7700 900789",
      address1: "7 Park Row",
      address2: "",
      city: "Leeds",
      postcode: "LS1 5HD",
      country: "United Kingdom",
      notes: "",
      items: [
        { slug: "rose-dawn-embroidered-jallabiya", variant: "M", price: 14500, quantity: 1 },
        { slug: "rose-damascena-elixir", variant: "100 ml", price: 9500, quantity: 1 },
      ],
      shippingMethod: "standard" as const,
      shippingAmount: 0,
      status: "processing" as const,
      paymentStatus: "paid" as const,
      daysAgo: 1,
    },
    {
      orderNumber: "AMDO-1004",
      customerName: "James Whitfield",
      email: "james.whitfield@example.com",
      phone: "+44 7700 900321",
      address1: "3 Queen Square",
      address2: "",
      city: "Bristol",
      postcode: "BS1 4JQ",
      country: "United Kingdom",
      notes: "",
      items: [
        { slug: "musk-al-layl", variant: "50 ml", price: 5200, quantity: 1 },
      ],
      shippingMethod: "standard" as const,
      shippingAmount: 495,
      status: "pending" as const,
      paymentStatus: "unpaid" as const,
      daysAgo: 0,
    },
  ];

  for (const seed of seeds) {
    const items = seed.items.map((item) => {
      const p = productBySlug(item.slug);
      return { ...item, product: p };
    });
    const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const total = subtotal + seed.shippingAmount;
    const createdAt = isoDaysAgo(seed.daysAgo, seed.daysAgo === 0 ? 2 : 0);
    const info = insertOrder.run(
      seed.orderNumber,
      seed.customerName,
      seed.email,
      seed.phone,
      seed.address1,
      seed.address2,
      seed.city,
      seed.postcode,
      seed.country,
      seed.notes,
      subtotal,
      "",
      0,
      seed.shippingMethod,
      seed.shippingAmount,
      total,
      seed.status,
      seed.paymentStatus,
      "test",
      seed.paymentStatus === "paid" ? `test_seed_${seed.orderNumber}` : "",
      `seedtoken-${seed.orderNumber}`,
      createdAt,
      createdAt,
    );
    const orderId = Number(info.lastInsertRowid);
    for (const item of items) {
      insertItem.run(
        orderId,
        item.product.id,
        item.product.name,
        item.variant,
        item.price,
        item.quantity,
        item.product.image,
      );
    }
  }
}

function seedChats(db: Database.Database): void {
  const count = db.prepare("SELECT COUNT(*) AS n FROM chat_sessions").get() as {
    n: number;
  };
  if (count.n > 0) return;

  const session = db
    .prepare(
      `INSERT INTO chat_sessions (visitor_id, name, email, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      "demo-visitor-fatima",
      "Fatima Noor",
      "fatima.noor@example.com",
      "waiting",
      isoDaysAgo(0, 0.4),
      isoDaysAgo(0, 0.05),
    );
  const sessionId = Number(session.lastInsertRowid);
  const msg = db.prepare(
    "INSERT INTO chat_messages (session_id, sender, body, created_at) VALUES (?, ?, ?, ?)",
  );
  msg.run(
    sessionId,
    "bot",
    "Hello, and welcome to ABS & AMDO London. I can help with orders, delivery, sizing and recommendations. How can I help you today?",
    isoDaysAgo(0, 0.4),
  );
  msg.run(
    sessionId,
    "customer",
    "Hi, I love the Navy Gold Jallabiya. I am between sizes — should I take M or L?",
    isoDaysAgo(0, 0.3),
  );
  msg.run(
    sessionId,
    "bot",
    "The Navy Gold Jallabiya has a relaxed fit and runs true to size. Our size guide: S = UK 8–10, M = UK 12–14, L = UK 16–18, XL = UK 20–22, XXL = UK 24–26. If you are between sizes, we suggest sizing down for a closer fit or staying true to size for a flowing look.",
    isoDaysAgo(0, 0.3),
  );
  msg.run(
    sessionId,
    "system",
    "Fatima asked to speak with a stylist. A team member will join shortly.",
    isoDaysAgo(0, 0.05),
  );
}

function seed(db: Database.Database): void {
  const productCount = db
    .prepare("SELECT COUNT(*) AS n FROM products")
    .get() as { n: number };
  if (productCount.n === 0) {
    const insert = db.prepare(`
      INSERT INTO products (
        name, slug, category, price, compare_at_price, short_description,
        description, image, gallery, variants, details, badge, stock, rating,
        review_count, featured, active, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    SEED_PRODUCTS.forEach((p, index) => {
      insert.run(
        p.name,
        p.slug,
        p.category,
        p.price,
        p.compareAtPrice,
        p.shortDescription,
        p.description,
        p.image,
        JSON.stringify(p.gallery),
        JSON.stringify(p.variants),
        JSON.stringify(p.details),
        p.badge,
        p.stock,
        p.rating,
        p.reviewCount,
        p.featured ? 1 : 0,
        p.active ? 1 : 0,
        isoDaysAgo(40 - index * 3),
      );
    });
  }

  const couponInsert = db.prepare(
    "INSERT OR IGNORE INTO coupons (code, percent, active, min_spend) VALUES (?, ?, ?, ?)",
  );
  couponInsert.run("WELCOME10", 10, 1, 0);
  couponInsert.run("GOLD15", 15, 1, 15000);
  couponInsert.run("EID20", 20, 1, 20000);

  seedOrders(db);
  seedChats(db);
}

export function getDb(): Database.Database {
  if (global.__amdoDb) return global.__amdoDb;
  fs.mkdirSync(dataDir(), { recursive: true });
  const db = new Database(dbFile());
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SCHEMA);
  seed(db);
  global.__amdoDb = db;
  return db;
}

/* ---------------------------------- Products --------------------------------- */

export function getAllProducts(includeInactive = false): Product[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT ${PRODUCT_COLS} FROM products
       ${includeInactive ? "" : "WHERE active = 1"}
       ORDER BY featured DESC, id ASC`,
    )
    .all() as Record<string, unknown>[];
  return rows.map(mapProduct);
}

export function getProductBySlug(
  slug: string,
  includeInactive = false,
): Product | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT ${PRODUCT_COLS} FROM products WHERE slug = ?${
        includeInactive ? "" : " AND active = 1"
      }`,
    )
    .get(slug) as Record<string, unknown> | undefined;
  return row ? mapProduct(row) : null;
}

export function getProductById(
  id: number,
  includeInactive = false,
): Product | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT ${PRODUCT_COLS} FROM products WHERE id = ?${
        includeInactive ? "" : " AND active = 1"
      }`,
    )
    .get(id) as Record<string, unknown> | undefined;
  return row ? mapProduct(row) : null;
}

export function getCategories(): { slug: string; name: string; count: number }[] {
  const db = getDb();
  const rows = db
    .prepare(
      "SELECT category AS slug, COUNT(*) AS count FROM products WHERE active = 1 GROUP BY category",
    )
    .all() as { slug: string; count: number }[];
  const labels: Record<string, string> = {
    perfumes: "Perfumes",
    jallabiyas: "Jallabiyas",
  };
  return rows.map((r) => ({
    slug: r.slug,
    name: labels[r.slug] || r.slug,
    count: r.count,
  }));
}

/* ----------------------------------- Orders ---------------------------------- */

function getOrderItems(orderId: number): OrderItem[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, order_id AS orderId, product_id AS productId, name, variant,
              price, quantity, image
       FROM order_items WHERE order_id = ? ORDER BY id ASC`,
    )
    .all(orderId) as OrderItem[];
  return rows.map((r) => ({ ...r }));
}

function withItems(order: Order): OrderWithItems {
  return { ...order, items: getOrderItems(order.id) };
}

export function getOrders(status?: string): OrderWithItems[] {
  const db = getDb();
  const rows = (
    status && status !== "all"
      ? db
          .prepare(
            `SELECT ${ORDER_COLS} FROM orders WHERE status = ? ORDER BY created_at DESC`,
          )
          .all(status)
      : db
          .prepare(`SELECT ${ORDER_COLS} FROM orders ORDER BY created_at DESC`)
          .all()
  ) as Record<string, unknown>[];
  return rows.map((r) => withItems(mapOrder(r)));
}

export function getOrdersByEmail(email: string): OrderWithItems[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT ${ORDER_COLS} FROM orders
       WHERE lower(email) = lower(?) ORDER BY created_at DESC`,
    )
    .all(email) as Record<string, unknown>[];
  return rows.map((r) => withItems(mapOrder(r)));
}

export function getCustomerAccountByEmail(
  email: string,
): CustomerAccount | null {
  const row = getDb()
    .prepare(
      `SELECT id, name, email, password_hash AS passwordHash,
              created_at AS createdAt
       FROM customer_accounts WHERE lower(email) = lower(?)`,
    )
    .get(email) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    passwordHash: String(row.passwordHash),
    createdAt: String(row.createdAt),
  };
}

export function createCustomerAccount(
  name: string,
  email: string,
  passwordHash: string,
): CustomerAccount {
  const info = getDb()
    .prepare(
      `INSERT INTO customer_accounts (name, email, password_hash, created_at)
       VALUES (?, ?, ?, ?)`,
    )
    .run(name, email, passwordHash, new Date().toISOString());
  return getCustomerAccountByEmail(email)!;
}

export function getOrderByNumber(orderNumber: string): OrderWithItems | null {
  const db = getDb();
  const row = db
    .prepare(`SELECT ${ORDER_COLS} FROM orders WHERE order_number = ?`)
    .get(orderNumber) as Record<string, unknown> | undefined;
  return row ? withItems(mapOrder(row)) : null;
}

export function getOrderById(id: number): OrderWithItems | null {
  const db = getDb();
  const row = db
    .prepare(`SELECT ${ORDER_COLS} FROM orders WHERE id = ?`)
    .get(id) as Record<string, unknown> | undefined;
  return row ? withItems(mapOrder(row)) : null;
}

export function generateOrderNumber(): string {
  const db = getDb();
  for (let i = 0; i < 20; i++) {
    const num = `AMDO-${Math.floor(100000 + Math.random() * 900000)}`;
    const exists = db
      .prepare("SELECT 1 FROM orders WHERE order_number = ?")
      .get(num);
    if (!exists) return num;
  }
  return `AMDO-${Date.now()}`;
}

export function markOrderPaid(
  orderNumber: string,
  provider: PaymentProvider,
  paymentRef: string,
): OrderWithItems | null {
  const db = getDb();
  const tx = db.transaction(() => {
    const row = db
      .prepare(`SELECT ${ORDER_COLS} FROM orders WHERE order_number = ?`)
      .get(orderNumber) as Record<string, unknown> | undefined;
    if (!row) return null;
    const order = mapOrder(row);
    if (order.paymentStatus === "paid") return withItems(order);
    const items = getOrderItems(order.id);
    const updateStock = db.prepare(
      "UPDATE products SET stock = MAX(stock - ?, 0) WHERE id = ?",
    );
    for (const item of items) {
      updateStock.run(item.quantity, item.productId);
    }
    db.prepare(
      `UPDATE orders
       SET payment_status = 'paid',
           status = CASE WHEN status = 'pending' THEN 'processing' ELSE status END,
           payment_provider = ?, payment_ref = ?, updated_at = ?
       WHERE id = ?`,
    ).run(provider, paymentRef, new Date().toISOString(), order.id);
    return getOrderById(order.id);
  });
  return tx();
}

/* ---------------------------------- Coupons ---------------------------------- */

export function getCoupons(activeOnly = false): Coupon[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT code, percent, active, min_spend AS minSpend FROM coupons
       ${activeOnly ? "WHERE active = 1" : ""} ORDER BY percent DESC`,
    )
    .all() as Record<string, unknown>[];
  return rows.map((r) => ({
    code: String(r.code),
    percent: Number(r.percent),
    active: Boolean(r.active),
    minSpend: Number(r.minSpend),
  }));
}

export function getCoupon(code: string): Coupon | null {
  const db = getDb();
  const row = db
    .prepare(
      "SELECT code, percent, active, min_spend AS minSpend FROM coupons WHERE code = ?",
    )
    .get(code.trim().toUpperCase()) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    code: String(row.code),
    percent: Number(row.percent),
    active: Boolean(row.active),
    minSpend: Number(row.minSpend),
  };
}

/* ----------------------------------- Chats ----------------------------------- */

export function getChatSession(id: number): ChatSession | null {
  const db = getDb();
  const row = db
    .prepare(`SELECT ${CHAT_SESSION_COLS} FROM chat_sessions WHERE id = ?`)
    .get(id) as Record<string, unknown> | undefined;
  return row ? mapChatSession(row) : null;
}

export function getChatSessionByVisitor(
  visitorId: string,
): ChatSession | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT ${CHAT_SESSION_COLS} FROM chat_sessions WHERE visitor_id = ?`,
    )
    .get(visitorId) as Record<string, unknown> | undefined;
  return row ? mapChatSession(row) : null;
}

export function getChatSummary(sessionId: number): ChatSessionSummary | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT ${CHAT_SESSION_COLS},
        (SELECT body FROM chat_messages m WHERE m.session_id = chat_sessions.id ORDER BY m.id DESC LIMIT 1) AS lastMessage,
        (SELECT sender FROM chat_messages m WHERE m.session_id = chat_sessions.id ORDER BY m.id DESC LIMIT 1) AS lastSender,
        (SELECT COUNT(*) FROM chat_messages m WHERE m.session_id = chat_sessions.id) AS messageCount
       FROM chat_sessions WHERE id = ?`,
    )
    .get(sessionId) as Record<string, unknown> | undefined;
  return row ? mapChatSummary(row) : null;
}

function mapChatSummary(row: Record<string, unknown>): ChatSessionSummary {
  return {
    ...mapChatSession(row),
    lastMessage: String(row.lastMessage || ""),
    lastSender: (row.lastSender as ChatSender | null) || null,
    messageCount: Number(row.messageCount || 0),
  };
}

export function getChatSessions(): ChatSessionSummary[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT ${CHAT_SESSION_COLS},
        (SELECT body FROM chat_messages m WHERE m.session_id = chat_sessions.id ORDER BY m.id DESC LIMIT 1) AS lastMessage,
        (SELECT sender FROM chat_messages m WHERE m.session_id = chat_sessions.id ORDER BY m.id DESC LIMIT 1) AS lastSender,
        (SELECT COUNT(*) FROM chat_messages m WHERE m.session_id = chat_sessions.id) AS messageCount
       FROM chat_sessions
       ORDER BY CASE status WHEN 'waiting' THEN 0 WHEN 'live' THEN 1 WHEN 'bot' THEN 2 ELSE 3 END,
                updated_at DESC`,
    )
    .all() as Record<string, unknown>[];
  return rows.map(mapChatSummary);
}

export function getChatMessages(sessionId: number, afterId = 0): ChatMessage[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT id, session_id AS sessionId, sender, body, created_at AS createdAt
       FROM chat_messages WHERE session_id = ? AND id > ? ORDER BY id ASC`,
    )
    .all(sessionId, afterId) as Record<string, unknown>[];
  return rows.map((r) => ({
    id: Number(r.id),
    sessionId: Number(r.sessionId),
    sender: r.sender as ChatSender,
    body: String(r.body),
    createdAt: String(r.createdAt),
  }));
}

/* --------------------------------- Dashboard --------------------------------- */

export function getDashboardStats(): DashboardStats {
  const orders = getOrders();
  const products = getAllProducts(true);
  const chats = getChatSessions();

  const paidOrders = orders.filter(
    (o) => o.paymentStatus === "paid" && o.status !== "cancelled",
  );
  const revenue = paidOrders.reduce((sum, o) => sum + o.total, 0);

  const productStats = new Map<
    string,
    { name: string; image: string; units: number; revenue: number }
  >();
  for (const order of paidOrders) {
    for (const item of order.items) {
      const current = productStats.get(item.name) || {
        name: item.name,
        image: item.image,
        units: 0,
        revenue: 0,
      };
      current.units += item.quantity;
      current.revenue += item.price * item.quantity;
      productStats.set(item.name, current);
    }
  }

  const salesByDay: { day: string; total: number }[] = [];
  const dayFmt = new Intl.DateTimeFormat("en-GB", { weekday: "short" });
  for (let i = 6; i >= 0; i--) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - i);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    const total = paidOrders
      .filter((o) => {
        const t = new Date(o.createdAt).getTime();
        return t >= start.getTime() && t < end.getTime();
      })
      .reduce((sum, o) => sum + o.total, 0);
    salesByDay.push({ day: dayFmt.format(start), total });
  }

  return {
    revenue,
    paidOrders: paidOrders.length,
    totalOrders: orders.length,
    avgOrderValue: paidOrders.length ? Math.round(revenue / paidOrders.length) : 0,
    activeProducts: products.filter((p) => p.active).length,
    lowStock: products
      .filter((p) => p.active && p.stock <= 10)
      .sort((a, b) => a.stock - b.stock),
    waitingChats: chats.filter((c) => c.status === "waiting" || c.status === "live")
      .length,
    recentOrders: orders.slice(0, 5),
    topProducts: Array.from(productStats.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5),
    salesByDay,
  };
}
