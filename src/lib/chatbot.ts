import { getCoupons, getAllProducts } from "./db";
import type { Product } from "./types";
import { formatMoney } from "./utils";

export const WELCOME_MESSAGE =
  "Hello, and welcome to ABS & AMDO London. I can help with orders, delivery, sizing and recommendations. How can I help you today?";

export interface BotResult {
  reply: string;
  suggestHandoff: boolean;
}

const GREETING = /^(hi|hello|hey|salam|salaam|assalam|as-salam|good (morning|afternoon|evening))\b/i;
const STOP_WORDS = new Set([
  "the",
  "and",
  "with",
  "for",
  "from",
  "that",
  "this",
  "have",
  "does",
  "what",
  "your",
  "you",
  "are",
  "can",
  "how",
  "much",
  "price",
  "size",
  "colour",
  "color",
  "jallabiya",
  "jalabiya",
  "jallabiyas",
  "perfume",
  "perfumes",
  "fragrance",
  "scent",
]);

function productLink(p: Product): string {
  return `/product/${p.slug}`;
}

function productSummary(p: Product): string {
  const variants =
    p.variants.length > 1
      ? `Available in ${p.variants.map((v) => v.label).join(", ")}.`
      : "";
  const stock =
    p.stock > 0
      ? `In stock now (${p.stock} left).`
      : "Currently sold out — message our concierge for the restock date.";
  return `${p.name} — from ${formatMoney(p.price)}. ${p.shortDescription} ${variants} ${stock}\nView it here: ${productLink(p)}`;
}

function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3);
}

function findMentionedProduct(text: string, products: Product[]): Product | null {
  const queryTokens = tokens(text).filter((w) => !STOP_WORDS.has(w));
  if (queryTokens.length === 0) return null;
  let best: { product: Product; score: number } | null = null;
  for (const product of products) {
    const nameTokens = tokens(product.name).filter((w) => !STOP_WORDS.has(w));
    const score = nameTokens.filter((t) => queryTokens.includes(t)).length;
    if (score > 0 && (!best || score > best.score)) {
      best = { product, score };
    }
  }
  if (!best) return null;
  // One generic word can match several products. Only treat it as a specific
  // product question when at least two name words match or the match is unique.
  if (best.score >= 2) return best.product;
  const bestTokens = tokens(best.product.name).filter((w) => !STOP_WORDS.has(w));
  const matchingProductCount = products.filter((p) => {
    const pt = tokens(p.name).filter((w) => !STOP_WORDS.has(w));
    return bestTokens.some((t) => queryTokens.includes(t) && pt.includes(t));
  }).length;
  return matchingProductCount === 1 ? best.product : null;
}

const SIZE_GUIDE =
  "Our jallabiya size guide:\n• S — UK 8–10\n• M — UK 12–14\n• L — UK 16–18\n• XL — UK 20–22\n• XXL — UK 24–26\n\nAll jallabiyas have a relaxed, true-to-size fit and are approx. 56–58 inches long. If you are between sizes, we suggest sizing down for a closer fit or taking your usual size for a flowing look.";

function recommendProducts(text: string, products: Product[]): string {
  const t = text.toLowerCase();
  const words = tokens(text);
  const scored = products
    .filter((p) => p.active && p.stock > 0)
    .map((p) => {
      const haystack = `${p.name} ${p.category} ${p.shortDescription} ${p.description} ${p.details
        .map((d) => `${d.label} ${d.value}`)
        .join(" ")}`.toLowerCase();
      let score = words.reduce((sum, w) => sum + (haystack.includes(w) ? 1 : 0), 0);
      if (t.includes("gift") || t.includes("present")) score += p.featured ? 1 : 0;
      return { p, score };
    })
    .sort((a, b) => b.score - a.score || b.p.rating - a.p.rating);

  const wantsPerfume =
    /perfume|fragrance|scent|smell|oud|rose|amber|musk|saffron|cedar|long.?last|gift/i.test(
      t,
    );
  const wantsJallabiya =
    /jallabiya|jalabiya|kaftan|abaya|dress|eid|wedding|party|occasion|outfit|wear/i.test(
      t,
    );

  let picks: Product[];
  if (wantsPerfume && wantsJallabiya) {
    picks = [
      ...scored.filter((s) => s.p.category === "perfumes").slice(0, 2),
      ...scored.filter((s) => s.p.category === "jallabiyas").slice(0, 2),
    ].map((s) => s.p);
  } else if (wantsPerfume) {
    picks = scored.filter((s) => s.p.category === "perfumes").slice(0, 3).map((s) => s.p);
  } else if (wantsJallabiya) {
    picks = scored.filter((s) => s.p.category === "jallabiyas").slice(0, 3).map((s) => s.p);
  } else {
    picks = scored.slice(0, 3).map((s) => s.p);
  }

  const intro =
    picks.length === 1
      ? "Here is my recommendation:"
      : "Here are a few pieces I would recommend:";
  return `${intro}\n\n${picks.map(productSummary).join("\n\n")}\n\nWould you like help choosing a size, or a gift suggestion?`;
}

export function generateBotReply(input: string): BotResult {
  const text = input.trim();
  const t = text.toLowerCase();
  const products = getAllProducts();

  if (!text) {
    return { reply: WELCOME_MESSAGE, suggestHandoff: false };
  }

  // 1. Product-specific questions (e.g. "Does the Navy Gold Jallabiya come in XL?")
  const mentioned = findMentionedProduct(text, products);
  if (mentioned) {
    const asksSize = /size|fit|xl|xxl|small|medium|large|measurement|length/i.test(t);
    const asksPrice = /price|cost|how much|£|\$/i.test(t);
    let reply = productSummary(mentioned);
    if (asksSize) {
      reply += `\n\n${SIZE_GUIDE}`;
    } else if (asksPrice) {
      reply += `\n\n${mentioned.variants
        .map((v) => `• ${v.label} — ${formatMoney(v.price)}`)
        .join("\n")}`;
    }
    if (mentioned.category === "perfumes") {
      const notes = mentioned.details.find((d) => d.label === "Top notes");
      const longevity = mentioned.details.find((d) => d.label === "Longevity");
      if (notes) reply += `\n\nTop notes: ${notes.value}.`;
      if (longevity) reply += ` Longevity: ${longevity.value}.`;
    }
    return { reply, suggestHandoff: false };
  }

  // 2. Explicit request for a human
  if (/\b(human|agent|person|stylist|someone|representative|real person|live chat|speak to|talk to)\b/i.test(t)) {
    return {
      reply:
        "Of course — I can connect you with a member of our team. Tap “Talk to a person” below, share your name and email, and a stylist will join this chat as soon as possible. Our team is online Monday to Saturday, 9:00–18:00 GMT.",
      suggestHandoff: true,
    };
  }

  // 3. Greeting
  if (GREETING.test(t) && t.split(/\s+/).length <= 6) {
    return {
      reply:
        "Hello and welcome to ABS & AMDO London. I can help you find a fragrance or jallabiya, check sizing, or answer questions about delivery, returns and orders. What would you like to know?",
      suggestHandoff: false,
    };
  }

  if (/thank|thanks|shukran|jazak/i.test(t)) {
    return {
      reply:
        "You are very welcome. If you need anything else, I am here — and our team is available for personal styling advice any time.",
      suggestHandoff: false,
    };
  }

  // 4. Order tracking
  if (/\b(order|track|tracking|parcel|package|delivery status|where is my|dispatched|shipped)\b/i.test(t) && !/delivery (cost|time|charge|option)|how long|shipping (cost|time|option)/i.test(t)) {
    return {
      reply:
        "I can help you track an order. Open our Track Order page and enter your order number (it starts with AMDO-) together with the email address used at checkout. You will see the latest status and items.\n\nTrack here: /track\n\nIf the tracking has not updated or you need to change an address, tap “Talk to a person” and our team will look into it.",
      suggestHandoff: false,
    };
  }

  // 5. Delivery and shipping
  if (/\b(deliver|delivery|shipping|ship|postage|courier|arrive|international|abroad|europe|uae|saudi|usa|worldwide)\b/i.test(t)) {
    return {
      reply:
        "Delivery options:\n• Standard UK — £4.95, 2–4 working days. Free on standard UK delivery when your order is £150 or more.\n• Express UK — £9.95, next working day for orders placed before 2pm.\n\nWe currently ship within the United Kingdom. For international orders, email concierge@absandamdo.co.uk and our team will arrange a quote.\n\nAll orders are packed in signature ABS & AMDO gift packaging. You can follow your order on our Track Order page.",
      suggestHandoff: false,
    };
  }

  // 6. Returns and refunds
  if (/\b(return|refund|exchange|send back|money back|faulty|damaged)\b/i.test(t)) {
    return {
      reply:
        "We accept returns within 14 days of delivery on unworn jallabiyas with tags attached and in original packaging. For hygiene reasons, perfumes can only be returned if the outer cellophane is still sealed. Sale items are final sale.\n\nStart a return by emailing concierge@absandamdo.co.uk with your order number. Refunds are issued to the original payment method within 5–7 working days of us receiving the item. Faulty or damaged items are replaced at no cost — just send us a photo.",
      suggestHandoff: false,
    };
  }

  // 7. Sizing and fit
  if (/\b(size|sizing|fit|measurement|length|xl|xxl|petite|tall)\b/i.test(t)) {
    return { reply: SIZE_GUIDE, suggestHandoff: false };
  }

  // 8. Payments
  if (/\b(pay|payment|card|visa|mastercard|amex|paypal|apple pay|secure|safe|checkout|currency|cod|cash)\b/i.test(t)) {
    return {
      reply:
        "Checkout is fully secure and encrypted. We accept Visa, Mastercard and American Express through our payment partner, Stripe. All prices are shown in GBP (£). We do not offer cash on delivery. If your card is declined, please check your details with your bank or try another card — and I can connect you to our team if you need help.",
      suggestHandoff: false,
    };
  }

  // 9. Discounts
  if (/\b(discount|promo|promotion|coupon|voucher|offer|code)\b/i.test(t)) {
    const coupons = getCoupons(true);
    const lines = coupons.map(
      (c) =>
        `• ${c.code} — ${c.percent}% off${
          c.minSpend > 0 ? ` on orders over ${formatMoney(c.minSpend)}` : ""
        }`,
    );
    return {
      reply: `Here are our current offers:\n${lines.join("\n")}\n\nEnter your code at checkout in the “Discount code” box. Only one code can be used per order.`,
      suggestHandoff: false,
    };
  }

  // 10. Contact and hours
  if (/\b(contact|email|phone|call|whatsapp|hours|open|location|address|where are you|shop)\b/i.test(t)) {
    return {
      reply:
        "Our concierge team is here Monday–Saturday, 9:00–18:00 GMT.\n• Email: concierge@absandamdo.co.uk\n• Phone: +44 (0)20 7946 0826\n• Studio: Mayfair, London\n\nYou can also use our Contact page at /info/contact or ask to talk to a person here in chat.",
      suggestHandoff: false,
    };
  }

  // 11. Wholesale, bridal and bulk
  if (/\b(wholesale|bulk|bridal|wedding party|bridesmaid|large order|styling|personal shopper)\b/i.test(t)) {
    return {
      reply:
        "We would love to help with bridal parties, special occasions and bulk orders. Our stylists can suggest coordinating jallabiyas, sizes and gift sets, and arrange express delivery for your date. Tap “Talk to a person” below and share a few details — or email concierge@absandamdo.co.uk.",
      suggestHandoff: true,
    };
  }

  // 12. Product / recommendation questions
  if (/\b(recommend|suggest|best|bestseller|new|gift|present|perfume|fragrance|scent|oud|rose|amber|musk|saffron|cedar|jallabiya|jalabiya|kaftan|abaya|eid|wedding|party|occasion|outfit|wear|collection|shop|buy)\b/i.test(t)) {
    return { reply: recommendProducts(text, products), suggestHandoff: false };
  }

  return {
    reply:
      "I do not want to guess, so I will let a member of our team give you a precise answer. Tap “Talk to a person” below and a stylist will join this chat shortly. You can also browse our full collection at /shop.",
    suggestHandoff: true,
  };
}
