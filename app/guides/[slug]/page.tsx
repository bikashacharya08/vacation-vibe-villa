import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllGuideSlugs, getGuide, guides } from "@/lib/guides";
import { GuideFooter, GuideHeader } from "@/components/GuideChrome";

const baseUrl = "https://www.vacationvibevilla.com.np";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllGuideSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};

  const url = `${baseUrl}/guides/${guide.slug}`;
  return {
    title: guide.title,
    description: guide.description,
    alternates: { canonical: url },
    openGraph: {
      title: `${guide.title} | Vacation Vibe Villa`,
      description: guide.description,
      url,
      type: "article",
      images: [{ url: "/images/og-cover.jpg", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: guide.title,
      description: guide.description,
      images: ["/images/og-cover.jpg"],
    },
  };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const others = guides.filter((g) => g.slug !== guide.slug);
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    datePublished: guide.datePublished,
    dateModified: guide.dateModified,
    author: {
      "@type": "Organization",
      name: "Vacation Vibe Villa",
      url: baseUrl,
    },
    publisher: {
      "@type": "Organization",
      name: "Vacation Vibe Villa",
      url: baseUrl,
      logo: { "@type": "ImageObject", url: `${baseUrl}/images/logo.png` },
    },
    mainEntityOfPage: `${baseUrl}/guides/${guide.slug}`,
    image: `${baseUrl}/images/og-cover.jpg`,
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
      { "@type": "ListItem", position: 2, name: "Guides", item: `${baseUrl}/guides` },
      {
        "@type": "ListItem",
        position: 3,
        name: guide.title,
        item: `${baseUrl}/guides/${guide.slug}`,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <GuideHeader />
      <main id="main-content" className="flex-1 px-6 py-12 md:py-16">
        <article className="max-w-3xl mx-auto">
          <nav className="text-xs text-stone mb-8 flex flex-wrap gap-2" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-gold">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/guides" className="hover:text-gold">
              Guides
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-charcoal">{guide.category}</span>
          </nav>

          <p className="text-gold font-semibold text-xs tracking-[0.25em] uppercase mb-4">
            {guide.category}
          </p>
          <h1 className="font-display text-3xl md:text-5xl text-charcoal leading-tight mb-6">
            {guide.title}
          </h1>
          <p className="text-stone text-lg font-light leading-relaxed mb-10 border-l-4 border-gold pl-5">
            {guide.description}
          </p>

          <div className="space-y-10">
            {guide.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-2xl md:text-3xl text-charcoal mb-4">
                  {section.heading}
                </h2>
                {section.paragraphs.map((p) => (
                  <p
                    key={p.slice(0, 48)}
                    className="text-stone text-base md:text-[1.05rem] font-light leading-relaxed mb-4"
                  >
                    {p}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="list-disc pl-5 space-y-2 text-stone font-light">
                    {section.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          <aside className="mt-14 p-6 md:p-8 rounded-2xl bg-white border border-sand">
            <h2 className="font-display text-2xl text-charcoal mb-3">
              Stay at Vacation Vibe Villa
            </h2>
            <p className="text-stone font-light leading-relaxed mb-6">{guide.ctaNote}</p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/#booking"
                className="inline-flex items-center bg-gold hover:bg-gold/90 text-white px-6 py-3 text-xs font-semibold tracking-[0.2em] uppercase transition-colors min-h-[48px]"
              >
                Book Your Stay
              </Link>
              <Link
                href="/#location"
                className="inline-flex items-center border border-charcoal/15 hover:border-gold text-charcoal px-6 py-3 text-xs font-semibold tracking-[0.2em] uppercase transition-colors min-h-[48px]"
              >
                View Location
              </Link>
              <Link
                href="/birds_of_cnp/"
                className="inline-flex items-center border border-charcoal/15 hover:border-gold text-charcoal px-6 py-3 text-xs font-semibold tracking-[0.2em] uppercase transition-colors min-h-[48px]"
              >
                Bird Book
              </Link>
            </div>
          </aside>

          {others.length > 0 && (
            <div className="mt-14">
              <h2 className="font-display text-2xl text-charcoal mb-6">More guides</h2>
              <ul className="space-y-4">
                {others.map((g) => (
                  <li key={g.slug}>
                    <Link
                      href={`/guides/${g.slug}`}
                      className="text-charcoal hover:text-gold font-medium transition-colors"
                    >
                      {g.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>
      </main>
      <GuideFooter />
    </div>
  );
}
