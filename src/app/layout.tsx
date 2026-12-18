import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import AppChrome from "@/components/AppChrome";
import { StoreProvider } from "@/components/StoreProvider";
// @ts-ignore Next.js handles CSS imports during compilation.
import "./globals.css";

declare global {
  namespace JSX {
    interface IntrinsicElements {
      [elementName: string]: any;
    }
  }
}

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  title: {
    default: "ABS & AMDO London — Luxury Perfumes & Hand-Finished Jallabiyas",
    template: "%s | ABS & AMDO London",
  },
  description:
    "Discover opulent extrait de parfum and hand-finished jallabiyas from ABS & AMDO London. Complimentary UK delivery on orders over £150.",
  keywords: [
    "luxury perfume UK",
    "oud perfume London",
    "jallabiya",
    "kaftan",
    "ABS & AMDO",
  ],
  openGraph: {
    title: "ABS & AMDO London",
    description:
      "Eastern soul. London elegance. Luxury perfumes and hand-finished jallabiyas.",
    images: ["/images/hero.png"],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#070707",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Jost:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <StoreProvider children={<AppChrome children={children} />} />
      </body>
    </html>
  );
}
