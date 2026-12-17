export const SHIPPING = {
  standard: 495,
  express: 995,
  freeThreshold: 15000, // £150
} as const;

export const SHIPPING_LABELS = {
  standard: "Standard UK delivery (2–4 working days)",
  express: "Express UK delivery (next working day)",
} as const;

export const COUNTRIES = ["United Kingdom"] as const;

export const STORE = {
  name: "ABS & AMDO London",
  shortName: "ABS & AMDO",
  email: "concierge@absandamdo.co.uk",
  phone: "+44 (0)20 7946 0826",
  address: "Mayfair, London, United Kingdom",
  hours: "Monday – Saturday, 9:00 – 18:00 GMT",
  instagram: "https://instagram.com",
  tiktok: "https://tiktok.com",
} as const;

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}
