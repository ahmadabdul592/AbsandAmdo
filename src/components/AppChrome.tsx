"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import CartDrawer from "./CartDrawer";
import Footer from "./Footer";
import Header from "./Header";
import SupportWidget from "./SupportWidget";

export default function AppChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) return <>{children}</>;

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header />
      <main id="main" className="site-main">
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <SupportWidget />
    </>
  );
}
