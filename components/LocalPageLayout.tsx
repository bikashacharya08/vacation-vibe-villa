import Link from "next/link";
import type { ReactNode } from "react";
import { GuideFooter, GuideHeader } from "@/components/GuideChrome";
import { localLandingPages, site } from "@/lib/site";

type Props = {
  children: ReactNode;
  breadcrumbName: string;
  path: string;
};

export function LocalPageLayout({ children, breadcrumbName, path }: Props) {
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: site.baseUrl },
      {
        "@type": "ListItem",
        position: 2,
        name: breadcrumbName,
        item: `${site.baseUrl}${path}`,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-cream">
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
            <span className="text-charcoal">{breadcrumbName}</span>
          </nav>
          {children}
          <StayCta />
          <RelatedLocalPages currentPath={path} />
          <NapBlock />
        </article>
      </main>
      <GuideFooter />
    </div>
  );
}

function StayCta() {
  return (
    <aside className="mt-14 p-6 md:p-8 rounded-2xl bg-charcoal text-white">
      <h2 className="font-display text-2xl md:text-3xl mb-3">
        Book Vacation Vibe Villa
      </h2>
      <p className="text-white/80 font-light leading-relaxed mb-6">
        2-bedroom private villa in Sauraha — kitchen, WiFi, balcony, free parking,
        and help arranging ethical safaris. Up to 4 guests. Book direct for the
        best rates.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          href="/#booking"
          className="inline-flex items-center bg-gold hover:bg-gold-light text-charcoal px-6 py-3 text-xs font-semibold tracking-[0.2em] uppercase transition-colors min-h-[48px]"
        >
          Check Availability
        </Link>
        <a
          href={site.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center border border-white/30 hover:border-gold text-white px-6 py-3 text-xs font-semibold tracking-[0.2em] uppercase transition-colors min-h-[48px]"
        >
          WhatsApp
        </a>
        <Link
          href="/#location"
          className="inline-flex items-center border border-white/30 hover:border-gold text-white px-6 py-3 text-xs font-semibold tracking-[0.2em] uppercase transition-colors min-h-[48px]"
        >
          View Map
        </Link>
      </div>
    </aside>
  );
}

function RelatedLocalPages({ currentPath }: { currentPath: string }) {
  const others = localLandingPages.filter((p) => p.path !== currentPath);
  return (
    <div className="mt-12">
      <h2 className="font-display text-2xl text-charcoal mb-4">
        More about staying in Sauraha
      </h2>
      <ul className="space-y-3">
        {others.map((p) => (
          <li key={p.path}>
            <Link href={p.path} className="text-charcoal hover:text-gold font-medium transition-colors">
              {p.title}
            </Link>
          </li>
        ))}
        <li>
          <Link href="/guides" className="text-charcoal hover:text-gold font-medium transition-colors">
            Chitwan travel guides
          </Link>
        </li>
        <li>
          <Link href="/birds_of_cnp/" className="text-charcoal hover:text-gold font-medium transition-colors">
            Bird Book of Chitwan
          </Link>
        </li>
      </ul>
    </div>
  );
}

function NapBlock() {
  return (
    <address className="mt-12 not-italic p-6 rounded-2xl bg-white border border-sand text-sm text-stone leading-relaxed">
      <p className="font-display text-charcoal text-lg mb-2">{site.name}</p>
      <p>
        <a href={site.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
          {site.fullAddress}
        </a>
      </p>
      <p className="mt-2">
        Phone:{" "}
        <a href={`tel:${site.phoneE164}`} className="hover:text-gold">
          {site.phoneDisplay}
        </a>
      </p>
      <p>
        Email:{" "}
        <a href={`mailto:${site.email}`} className="hover:text-gold">
          {site.email}
        </a>
      </p>
      <p className="mt-2">
        <a href={site.airbnbUrl} target="_blank" rel="noopener noreferrer" className="hover:text-gold">
          Airbnb listing
        </a>
        {" · "}
        <a href={site.baseUrl} className="hover:text-gold">
          Official website
        </a>
      </p>
    </address>
  );
}
