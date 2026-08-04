import type { Metadata } from "next";
import Link from "next/link";
import { guides } from "@/lib/guides";
import { GuideFooter, GuideHeader } from "@/components/GuideChrome";

const baseUrl = "https://www.vacationvibevilla.com.np";

export const metadata: Metadata = {
  title: "Travel Guides for Chitwan & Sauraha",
  description:
    "Plan your Chitwan National Park trip: activities, wildlife safari tips, and the best time to visit Sauraha. From Vacation Vibe Villa.",
  alternates: { canonical: `${baseUrl}/guides` },
  openGraph: {
    title: "Travel Guides for Chitwan & Sauraha | Vacation Vibe Villa",
    description:
      "Activities, wildlife, and seasonal tips for visiting Chitwan National Park from Sauraha.",
    url: `${baseUrl}/guides`,
    images: [{ url: "/images/og-cover.jpg", width: 1200, height: 630 }],
  },
};

export default function GuidesIndexPage() {
  return (
    <div className="min-h-screen flex flex-col bg-cream">
      <GuideHeader />
      <main id="main-content" className="flex-1 px-6 py-12 md:py-20">
        <div className="max-w-3xl mx-auto">
          <p className="text-gold font-semibold text-xs tracking-[0.25em] uppercase mb-4">
            Plan Your Trip
          </p>
          <h1 className="font-display text-3xl md:text-5xl text-charcoal leading-tight mb-4">
            Travel Guides for Chitwan &amp; Sauraha
          </h1>
          <p className="text-stone text-base md:text-lg font-light leading-relaxed mb-12 max-w-2xl">
            Practical tips from Vacation Vibe Villa — your private homestay base
            five minutes from Chitwan National Park.
          </p>

          <ul className="space-y-6">
            {guides.map((guide) => (
              <li key={guide.slug}>
                <Link
                  href={`/guides/${guide.slug}`}
                  className="group block bg-white border border-sand hover:border-gold/30 rounded-2xl p-6 md:p-8 transition-all duration-300 hover:shadow-lg"
                >
                  <span className="inline-block text-xs font-semibold tracking-[0.15em] uppercase text-gold bg-gold/10 px-3 py-1.5 rounded-full mb-3">
                    {guide.category}
                  </span>
                  <h2 className="font-display text-xl md:text-2xl text-charcoal mb-2 group-hover:text-gold transition-colors">
                    {guide.title}
                  </h2>
                  <p className="text-stone text-sm md:text-base font-light leading-relaxed">
                    {guide.description}
                  </p>
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-12 grid sm:grid-cols-3 gap-4">
            <Link href="/stay-in-sauraha" className="p-5 rounded-2xl bg-white border border-sand hover:border-gold/40 transition-colors">
              <h2 className="font-display text-lg text-charcoal mb-1">Where to Stay in Sauraha</h2>
              <p className="text-stone text-sm font-light">Villa vs hotel tips for first-time visitors.</p>
            </Link>
            <Link href="/hotels-in-sauraha" className="p-5 rounded-2xl bg-white border border-sand hover:border-gold/40 transition-colors">
              <h2 className="font-display text-lg text-charcoal mb-1">Hotels in Sauraha</h2>
              <p className="text-stone text-sm font-light">Compare lodging types and our private villa.</p>
            </Link>
            <Link href="/chitwan-national-park-stay" className="p-5 rounded-2xl bg-white border border-sand hover:border-gold/40 transition-colors">
              <h2 className="font-display text-lg text-charcoal mb-1">Near the Park</h2>
              <p className="text-stone text-sm font-light">Base yourself for safari, canoe, and birds.</p>
            </Link>
          </div>

          <div className="mt-8 p-6 md:p-8 rounded-2xl bg-charcoal text-white">
            <h2 className="font-display text-2xl mb-3">Stay in Sauraha</h2>
            <p className="text-white/80 font-light mb-6">
              Book Vacation Vibe Villa for a quiet 2-bedroom base near the park —
              kitchen, WiFi, and local safari help included in the experience.
            </p>
            <Link
              href="/#booking"
              className="inline-flex items-center gap-2 bg-gold hover:bg-gold-light text-charcoal px-6 py-3 text-xs font-semibold tracking-[0.2em] uppercase transition-colors min-h-[48px]"
            >
              Check Availability
            </Link>
          </div>
        </div>
      </main>
      <GuideFooter />
    </div>
  );
}
