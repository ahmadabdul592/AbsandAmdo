import Link from "next/link";
import { STORE } from "@/lib/config";
import {
  ArrowRightIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldIcon,
} from "./icons";
import Logo from "./Logo";
import NewsletterForm from "./NewsletterForm";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container-wide">
        <div className="footer-top">
          <div className="footer-brand">
            <Logo className="logo--footer" />
            <p>
              Opulent fragrances and hand-finished jallabiyas, created at the
              intersection of Eastern heritage and London elegance.
            </p>
            <ul className="footer-contact">
              <li>
                <MapPinIcon size={16} /> {STORE.address}
              </li>
              <li>
                <MailIcon size={16} /> <a href={`mailto:${STORE.email}`}>{STORE.email}</a>
              </li>
              <li>
                <PhoneIcon size={16} /> <a href={`tel:${STORE.phone.replace(/\s/g, "")}`}>{STORE.phone}</a>
              </li>
              <li>
                <InstagramIcon size={16} />
                <a href={STORE.instagram} target="_blank" rel="noopener noreferrer">
                  @absandamdolondon
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Shop</h4>
            <Link href="/shop?category=perfumes">Perfumes</Link>
            <Link href="/shop?category=jallabiyas">Jallabiyas</Link>
            <Link href="/shop">Shop all</Link>
            <Link href="/wishlist">Wishlist</Link>
            <Link href="/track">Track your order</Link>
          </div>

          <div className="footer-col">
            <h4>Client Care</h4>
            <Link href="/info/contact">Contact us</Link>
            <Link href="/info/shipping">Delivery &amp; shipping</Link>
            <Link href="/info/returns">Returns &amp; exchanges</Link>
            <Link href="/info/faq">FAQs</Link>
            <Link href="/info/sizing">Size guide</Link>
          </div>

          <div className="footer-col">
            <h4>The House</h4>
            <Link href="/info/about">Our story</Link>
            <Link href="/info/craft">Our craft</Link>
            <Link href="/info/privacy">Privacy policy</Link>
            <Link href="/info/terms">Terms &amp; conditions</Link>
            <Link href="/admin/login">Admin portal</Link>
          </div>

          <div className="footer-news">
            <h4>Join the inner circle</h4>
            <p>
              Private previews, new arrivals and 10% off your first order.
            </p>
            <NewsletterForm variant="footer" />
            <div className="footer-secure">
              <ShieldIcon size={16} />
              <span>Secure checkout · Stripe encrypted payments</span>
            </div>
            <div className="pay-chips" aria-label="Accepted payment methods">
              <span>VISA</span>
              <span>Mastercard</span>
              <span>AMEX</span>
              <span>Stripe</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} ABS &amp; AMDO London. All rights reserved.</p>
          <p className="footer-motto">
            Eastern soul. London elegance. <ArrowRightIcon size={14} />
          </p>
          <div className="footer-legal">
            <Link href="/info/privacy">Privacy</Link>
            <Link href="/info/terms">Terms</Link>
            <Link href="/info/faq">Help</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
