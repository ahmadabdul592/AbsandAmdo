# ABS & AMDO London

Luxury ecommerce storefront for **ABS & AMDO London** — perfumes and hand-finished jallabiyas — with checkout, payment gateway, an admin portal and a support concierge chat.

## Stack

- Next.js 15 (App Router), React 19, TypeScript
- SQLite via `better-sqlite3` (database auto-created and seeded on first run)
- Customer account authentication for checkout and order history
- Custom CSS in `src/app/globals.css` (no UI framework)
- Stripe Checkout (optional) or a built-in labelled test gateway

## Quick start

```bash
npm install
cp .env.example .env   # optional: works with defaults for local demo
npm run dev
```

Open http://localhost:3000.

| Area | URL | Credentials |
| --- | --- | --- |
| Storefront | `/` | — |
| Customer account | `/account` | Create an account or sign in |
| Admin portal | `/admin/login` | password `amdo-admin` (default; set `ADMIN_PASSWORD` to change) |
| Order tracking | `/track` | demo: order `AMDO-1002`, email `omar.sheikh@example.com` |

## Payments

- **Test gateway (default):** when `STRIPE_SECRET_KEY` is empty, checkout redirects to a hosted-style demo payment page at `/checkout/pay/[orderNumber]`. It is clearly marked **TEST MODE**, takes no real money, and is prefilled with demo card `4242 4242 4242 4242`, expiry `12/34`, CVC `123`.
- **Stripe:** set `STRIPE_SECRET_KEY` (and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`) in `.env` to use Stripe Checkout. Configure a webhook to `POST /api/webhooks/stripe` for `checkout.session.completed` and set `STRIPE_WEBHOOK_SECRET`. For local testing: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`.

## Customer accounts

- Checkout requires a customer account.
- Customer passwords are hashed with `scrypt`.
- Signed customer sessions are stored in an HTTP-only cookie.
- The `/account` page lists orders belonging to the signed-in customer email.

## Admin portal

- **Overview:** revenue, paid orders, average order value, live chat queue, 7-day sales chart, low stock and best sellers.
- **Products:** add/edit/delete products for the **Perfumes** and **Jallabiyas** categories. Upload JPG, PNG, WebP or AVIF images (max 6 MB, stored in `public/uploads/`), set size/volume variants and prices, stock, badge, featured/visible flags.
- **Orders:** filter by status, open an order, update fulfilment and payment status.
- **Live chats:** read bot conversations, reply to customers in real time (customer widget polls every 2.5 s, inbox every 3 s), close or reopen chats.
- **Customers & Discounts:** view customer history and create/pause/delete discount codes. Seeded codes: `WELCOME10` (10%), `GOLD15` (15%, min £150), `EID20` (20%, min £200).

## Support concierge

The chat widget answers product, sizing, delivery, returns, coupon and order questions from live store data. "Talk to a person" collects a name and optional email, queues the chat, and hands it to the admin Live chats inbox.

## Data model

The database is SQLite, created by `src/lib/db.ts` at `data/amdo.db`. A plain SQL dump of the tables and indexes is in [`schema.sql`](schema.sql). It has 8 tables:

| Table | Holds | Key points |
| --- | --- | --- |
| `products` | Perfumes and jallabiyas | `slug` is unique. `category` is `perfumes` or `jallabiyas`. `gallery`, `variants` and `details` hold JSON text. `featured` and `active` are 0/1 flags. |
| `orders` | Checkout orders | `order_number` is unique. Money is stored in pence as integers (`total` = `subtotal` − `discount_amount` + `shipping_amount`). `access_token` is the secret in the tracking and payment links. |
| `order_items` | Lines of each order | `order_id` points to `orders.id`. `name`, `variant`, `price` and `image` are copied at purchase time, so later product edits do not change old orders. |
| `coupons` | Discount codes | `code` is the primary key. `percent` is the discount, `min_spend` the minimum basket in pence, `active` a 0/1 flag. |
| `subscribers` | Newsletter sign-ups | `email` is unique. |
| `customer_accounts` | Customer sign-in accounts | Stores a salted `scrypt` password hash and account email. |
| `chat_sessions` | Support chats | `visitor_id` is unique per browser. `status` is `bot`, `waiting`, `live` or `closed`. |
| `chat_messages` | Messages in a chat | `session_id` points to `chat_sessions.id`. `sender` is `customer`, `bot`, `agent` or `system`. |

Notes:

- All money columns are integer pence (for example `8500` = £85.00).
- Timestamps are ISO-8601 text in UTC.
- The schema declares indexes on `orders(created_at)`, `order_items(order_id)` and `chat_messages(session_id)`. It does not declare foreign-key constraints; the links above are kept by the application code.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `ADMIN_PASSWORD` | Admin portal password (default `amdo-admin`) |
| `SESSION_SECRET` | Signs the admin session cookie |
| `STRIPE_SECRET_KEY` | Enables Stripe Checkout when set |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key |
| `STRIPE_WEBHOOK_SECRET` | Verifies Stripe webhook signatures |
| `NEXT_PUBLIC_SITE_URL` | Public base URL for Stripe return URLs |

## Scripts

```bash
npm run dev        # dev server on 0.0.0.0:3000
npm run build      # production build
npm run start      # production server on 0.0.0.0:3000
npm run typecheck  # TypeScript check
```

## Notes

- The SQLite database lives at `data/amdo.db` and is created/seeded automatically with 10 products, 3 coupons, 4 demo orders and a demo chat. Delete `data/amdo.db*` and restart to reset to seed data.
- Delivery is UK-only: standard £4.95, express £9.95, free standard delivery over £150 after discount.
- Uploaded images are saved to the local filesystem (`public/uploads/`), so use a persistent disk/volume in production.
- Transactional email is not configured; no page claims that an email was sent.
- Change `ADMIN_PASSWORD` and `SESSION_SECRET` before any public deployment.
