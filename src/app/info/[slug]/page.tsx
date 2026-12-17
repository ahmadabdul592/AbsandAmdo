import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import OpenChatButton from "@/components/OpenChatButton";
import { ChatIcon, ChevronDownIcon } from "@/components/icons";
import { INFO_PAGES, getInfoPage } from "@/lib/content";

export function generateStaticParams() {
  return INFO_PAGES.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getInfoPage(slug);
  if (!page) return { title: "Page not found" };
  return { title: page.title, description: page.intro };
}

export default async function InfoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = getInfoPage(slug);
  if (!page) notFound();

  const navItems = INFO_PAGES.filter((p) =>
    ["about", "craft", "shipping", "returns", "sizing", "faq", "contact", "privacy", "terms"].includes(
      p.slug,
    ),
  );

  return (
    <>
      <section className="page-hero page-hero--compact page-hero--info">
        <div className="container">
          <nav className="breadcrumb breadcrumb--light" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>{page.title}</span>
          </nav>
          <span className="eyebrow eyebrow--light">{page.eyebrow}</span>
          <h1>{page.title}</h1>
          <p>{page.intro}</p>
        </div>
      </section>

      <section className="section info-section">
        <div className="container info-layout">
          <aside className="info-aside">
            <h3>Help &amp; information</h3>
            <nav aria-label="Information pages">
              {navItems.map((item) => (
                <Link
                  key={item.slug}
                  href={`/info/${item.slug}`}
                  className={item.slug === slug ? "is-active" : ""}
                >
                  {item.title}
                </Link>
              ))}
            </nav>
            <div className="info-aside-card">
              <ChatIcon size={20} />
              <strong>Need a hand?</strong>
              <p>Our concierge replies in seconds.</p>
              <OpenChatButton label="Start a chat" />
            </div>
          </aside>

          <div className="info-content">
            {page.faq && (
              <div className="faq-list">
                {page.faq.map((f, i) => (
                  <details className="faq-item" key={f.q} open={i === 0}>
                    <summary>
                      <span>{f.q}</span>
                      <ChevronDownIcon size={18} />
                    </summary>
                    <div className="faq-answer">
                      <p>{f.a}</p>
                    </div>
                  </details>
                ))}
              </div>
            )}

            {page.sections.map((section) => (
              <div className="info-block" key={section.heading}>
                <h2>{section.heading}</h2>
                {section.paragraphs?.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
                {section.bullets && (
                  <ul className="info-bullets">
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            {page.chatCta && (
              <div className="info-cta">
                <div>
                  <ChatIcon size={22} />
                  <h3>Prefer to ask a person?</h3>
                  <p>
                    Our concierge assistant answers instantly, and you can ask
                    for a stylist at any time. Monday–Saturday, 9:00–18:00 GMT.
                  </p>
                </div>
                <OpenChatButton label="Open live chat" />
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
