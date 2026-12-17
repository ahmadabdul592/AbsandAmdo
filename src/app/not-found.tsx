import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import Logo from "@/components/Logo";

export default function NotFound() {
  return (
    <section className="section notfound">
      <div className="container container--narrow">
        <Logo />
        <span className="notfound-code">404</span>
        <span className="eyebrow">Page not found</span>
        <h1>
          This page has <em>slipped away.</em>
        </h1>
        <p>
          The link may be old, or the piece may have moved. Explore the
          collection or return to the home page.
        </p>
        <div className="notfound-actions">
          <Link href="/shop" className="btn btn--gold btn--lg">
            Explore the collection <ArrowRightIcon size={16} />
          </Link>
          <Link href="/" className="btn btn--outline-dark btn--lg">
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
