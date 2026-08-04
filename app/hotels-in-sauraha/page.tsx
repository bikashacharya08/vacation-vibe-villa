import type { Metadata } from "next";
import Link from "next/link";
import { LocalPageLayout } from "@/components/LocalPageLayout";
import { site } from "@/lib/site";

const path = "/hotels-in-sauraha";
const title = "Hotels & Homestays in Sauraha, Chitwan";
const description =
  "Hotels, villas, and homestays in Sauraha near Chitwan National Park. Compare options and stay at Vacation Vibe Villa — a quiet private 2-bedroom villa.";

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

export default function HotelsInSaurahaPage() {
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
    <LocalPageLayout breadcrumbName="Hotels in Sauraha" path={path}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd) }}
      />
      <p className="text-gold font-semibold text-xs tracking-[0.25em] uppercase mb-4">
        Sauraha lodging guide
      </p>
      <h1 className="font-display text-3xl md:text-5xl text-charcoal leading-tight mb-6">
        Hotels &amp; Homestays in Sauraha
      </h1>
      <p className="text-stone text-lg font-light leading-relaxed mb-10 border-l-4 border-gold pl-5">
        Searching for hotels in Sauraha? You will find riverside resorts, budget
        lodges, and family-run stays. This guide helps you choose the right type —
        and introduces Vacation Vibe Villa as a private villa alternative.
      </p>

      <div className="space-y-10 text-stone font-light leading-relaxed text-base md:text-[1.05rem]">
        <section>
          <h2 className="font-display text-2xl md:text-3xl text-charcoal mb-4">
            Types of places to stay in Sauraha
          </h2>
          <ul className="list-disc pl-5 space-y-3">
            <li>
              <strong className="text-charcoal font-medium">Riverside hotels:</strong>{" "}
              Close to cafes and the Rapti viewpoint strip. Lively, convenient, and
              sometimes noisier at peak season.
            </li>
            <li>
              <strong className="text-charcoal font-medium">Jungle lodges:</strong>{" "}
              Often package-oriented with meals and activities included. Good if you
              want everything arranged for you.
            </li>
            <li>
              <strong className="text-charcoal font-medium">Homestays & private villas:</strong>{" "}
              Quieter neighborhoods, more space, kitchen access, and host family
              hospitality. Ideal for couples, friends, and small families.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl md:text-3xl text-charcoal mb-4">
            Vacation Vibe Villa — a private villa in Sauraha
          </h2>
          <p className="mb-4">
            We are not a large hotel. Vacation Vibe Villa is a{" "}
            <strong className="text-charcoal font-medium">
              2-bedroom private villa and homestay
            </strong>{" "}
            at {site.streetAddress}, Sauraha, Chitwan. Guests book the home for
            privacy, a full kitchen, balcony, air conditioning in bedrooms, hot
            water, free WiFi, and free parking.
          </p>
          <p className="mb-4">
            Location matters: we are about five minutes from Chitwan National Park
            activities, with tourist coaches often stopping near the gate. Airport
            transfers from Bharatpur (or further afield) can be arranged when you
            book.
          </p>
          <p>
            Guest feedback on our site highlights friendly hosts, clean rooms, and
            help with safari bookings. See{" "}
            <Link href="/#reviews" className="text-gold hover:underline">
              guest reviews
            </Link>{" "}
            and our{" "}
            <a
              href={site.airbnbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold hover:underline"
            >
              Airbnb Superhost profile
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl md:text-3xl text-charcoal mb-4">
            How to choose among Sauraha hotels
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Do you want nightlife and restaurants next door, or quiet sleep?</li>
            <li>Will you cook some meals, or eat out every time?</li>
            <li>Are you traveling as a couple, family, or small group (up to 4)?</li>
            <li>Do you prefer booking activities yourself or with host help?</li>
            <li>Is ethical wildlife tourism important to you?</li>
          </ul>
          <p className="mt-4">
            If you want calm nights, space to spread out, and a host who can help
            with jeep safari and canoe plans, a private villa like ours is often a
            better fit than a packed hotel corridor.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl md:text-3xl text-charcoal mb-4">
            Plan the rest of your trip
          </h2>
          <p>
            Read{" "}
            <Link href="/stay-in-sauraha" className="text-gold hover:underline">
              where to stay in Sauraha
            </Link>
            ,{" "}
            <Link href="/chitwan-national-park-stay" className="text-gold hover:underline">
              staying near Chitwan National Park
            </Link>
            , and our{" "}
            <Link href="/guides/wildlife-safari-chitwan" className="text-gold hover:underline">
              wildlife safari guide
            </Link>
            . When you are ready,{" "}
            <Link href="/#booking" className="text-gold hover:underline">
              book your dates
            </Link>{" "}
            or message us on WhatsApp.
          </p>
        </section>
      </div>
    </LocalPageLayout>
  );
}
