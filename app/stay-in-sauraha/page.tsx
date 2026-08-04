import type { Metadata } from "next";
import Link from "next/link";
import { LocalPageLayout } from "@/components/LocalPageLayout";
import { site } from "@/lib/site";

const path = "/stay-in-sauraha";
const title = "Where to Stay in Sauraha, Chitwan";
const description =
  "Best place to stay in Sauraha near Chitwan National Park. Vacation Vibe Villa is a private 2-bedroom villa & homestay with kitchen, WiFi, and local safari help.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${site.baseUrl}${path}` },
  openGraph: {
    title: `${title} | Vacation Vibe Villa`,
    description,
    url: `${site.baseUrl}${path}`,
    images: [{ url: "/images/og-cover.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/images/og-cover.jpg"],
  },
};

export default function StayInSaurahaPage() {
  const webPageLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: title,
    description,
    url: `${site.baseUrl}${path}`,
    isPartOf: { "@type": "WebSite", name: site.name, url: site.baseUrl },
    about: { "@id": `${site.baseUrl}/#business` },
    primaryImageOfPage: `${site.baseUrl}/images/og-cover.jpg`,
  };

  return (
    <LocalPageLayout breadcrumbName="Stay in Sauraha" path={path}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd) }}
      />
      <p className="text-gold font-semibold text-xs tracking-[0.25em] uppercase mb-4">
        Sauraha accommodation
      </p>
      <h1 className="font-display text-3xl md:text-5xl text-charcoal leading-tight mb-6">
        Where to Stay in Sauraha, Chitwan
      </h1>
      <p className="text-stone text-lg font-light leading-relaxed mb-10 border-l-4 border-gold pl-5">
        Looking for a peaceful base for jungle safari, bird watching, and village
        life? Sauraha is the main gateway to Chitwan National Park — and choosing
        the right stay shapes your whole trip.
      </p>

      <div className="space-y-10 text-stone font-light leading-relaxed text-base md:text-[1.05rem]">
        <section>
          <h2 className="font-display text-2xl md:text-3xl text-charcoal mb-4">
            Why stay in Sauraha?
          </h2>
          <p className="mb-4">
            Sauraha sits on the edge of Chitwan National Park, a UNESCO World
            Heritage Site. From here you can join jeep safaris, canoe on the Rapti
            River, walk with licensed guides, and experience Tharu culture — without
            long daily transfers.
          </p>
          <p>
            Most visitors spend 2–3 nights. That is enough for a full safari day,
            a river evening, and a relaxed arrival or departure. Tourist buses from
            Kathmandu and Pokhara commonly stop in Sauraha, which makes logistics
            simple.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl md:text-3xl text-charcoal mb-4">
            Hotel vs homestay vs private villa
          </h2>
          <p className="mb-4">
            Sauraha has busy riverside hotels, mid-range lodges, and family
            homestays. Hotels can be convenient if you want a restaurant on-site
            every night. Homestays and private villas suit travelers who want quiet,
            space to cook, and a more local neighborhood feel.
          </p>
          <p>
            <strong className="text-charcoal font-medium">Vacation Vibe Villa</strong>{" "}
            is a private 2-bedroom villa and homestay on Bacchauli Road, Ratnanagar —
            about five minutes from the park area. You get a full kitchen, living
            room, balcony, free WiFi, free parking, and a calm yard with farm and
            fish pond. Up to four guests stay comfortably.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl md:text-3xl text-charcoal mb-4">
            What makes a good Sauraha base
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Short access to Chitwan National Park activities</li>
            <li>Reliable hot water, WiFi, and parking</li>
            <li>Help arranging ethical jeep safari and canoe trips</li>
            <li>Easy pickup points for tourist buses or airport transfers</li>
            <li>Honest host communication before you arrive</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl md:text-3xl text-charcoal mb-4">
            Suggested 2–3 day stay
          </h2>
          <p className="mb-4">
            <strong className="text-charcoal font-medium">Day 1:</strong> Arrive,
            settle in, sunset by the Rapti.{" "}
            <strong className="text-charcoal font-medium">Day 2:</strong> Jeep
            safari and optional evening canoe.{" "}
            <strong className="text-charcoal font-medium">Day 3:</strong> Easy
            morning and onward travel. Read our full{" "}
            <Link href="/guides/top-activities-chitwan-sauraha" className="text-gold hover:underline">
              activities guide
            </Link>{" "}
            and{" "}
            <Link href="/guides/best-time-to-visit-chitwan" className="text-gold hover:underline">
              best time to visit
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl md:text-3xl text-charcoal mb-4">
            Book direct in Sauraha
          </h2>
          <p>
            Booking direct with Vacation Vibe Villa keeps communication simple —
            dates, transfers, and safari plans in one place. See{" "}
            <Link href="/hotels-in-sauraha" className="text-gold hover:underline">
              hotels and homestays in Sauraha
            </Link>{" "}
            or{" "}
            <Link href="/chitwan-national-park-stay" className="text-gold hover:underline">
              stays near Chitwan National Park
            </Link>{" "}
            for more planning context.
          </p>
        </section>
      </div>
    </LocalPageLayout>
  );
}
