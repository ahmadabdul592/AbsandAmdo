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
  email: "absandamdolondon@gmail.com",
  phone: "07440 412082",
  address: "Unit A, 44 Myrtle Street, E1 1EU",
  whatsapp: "https://wa.me/447440412082",
  hours: "Monday – Saturday, 9:00 – 18:00 GMT",
  instagram: "https://www.instagram.com/absandamdolondon?fqnt=OGtiYTUxYW1id3dy",
  tiktok: "https://tiktok.com",
} as const;

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}
