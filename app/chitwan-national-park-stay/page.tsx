import type { Metadata } from "next";
import Link from "next/link";
import { LocalPageLayout } from "@/components/LocalPageLayout";
import { site } from "@/lib/site";

const path = "/chitwan-national-park-stay";
const title = "Stay Near Chitwan National Park in Sauraha";
const description =
  "Stay near Chitwan National Park â€” Vacation Vibe Villa in Sauraha is a private villa & homestay minutes from jeep safari, canoeing, and bird watching.";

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

export default function ChitwanParkStayPage() {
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
    <LocalPageLayout breadcrumbName="Near Chitwan National Park" path={path}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageLd) }}
      />
      <p className="text-gold font-semibold text-xs tracking-[0.25em] uppercase mb-4">
        Chitwan National Park
      </p>
      <h1 className="font-display text-3xl md:text-5xl text-charcoal leading-tight mb-6">
        Stay Near Chitwan National Park
      </h1>
      <p className="text-stone text-lg font-light leading-relaxed mb-10 border-l-4 border-gold pl-5">
        Chitwan National Park is Nepal&apos;s first national park and a UNESCO World
        Heritage Site. The most practical place to stay for most visitors is
        Sauraha â€” and Vacation Vibe Villa puts you minutes from the action.
      </p>

      <div className="space-y-10 text-stone font-light leading-relaxed text-base md:text-[1.05rem]">
        <section>
          <h2 className="font-display text-2xl md:text-3xl text-charcoal mb-4">
            Why base yourself in Sauraha for the park
          </h2>
          <p className="mb-4">
            Sauraha is the primary tourist hub on the park&apos;s edge. Jeep safaris,
            canoe rides on the Rapti, jungle walks, and cultural programs are
            organized from here daily. Staying close means earlier starts, less
            transit fatigue, and more time for wildlife and sunsets.
          </p>
          <p>
            Vacation Vibe Villa is on Bacchauli Road in Ratnanagar, Sauraha â€”
            roughly a five-minute connection to park activities. You return each
            evening to a private villa with kitchen, balcony, and quiet outdoor
            space.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl md:text-3xl text-charcoal mb-4">
            Wildlife experiences we help arrange
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>Jeep safari into Chitwan National Park</li>
            <li>Canoeing along the Rapti for crocodiles and birds</li>
            <li>Guided jungle walks with licensed local guides</li>
            <li>Tharu cultural evenings</li>
            <li>Bird watching â€” start with our free{" "}
              <a href="/birds_of_cnp" className="text-gold hover:underline">
                Bird Book of Chitwan
              </a>
            </li>
          </ul>
          <p className="mt-4">
            We promote <strong className="text-charcoal font-medium">ethical safaris</strong> â€”
            jeep and walking experiences that respect wildlife. Read more on our{" "}
            <Link href="/#ethical-safari" className="text-gold hover:underline">
              ethical safari
            </Link>{" "}
            section and{" "}
            <Link href="/guides/wildlife-safari-chitwan" className="text-gold hover:underline">
              wildlife guide
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl md:text-3xl text-charcoal mb-4">
            Getting here
          </h2>
          <p className="mb-4">
            Many guests fly or bus to Bharatpur, then continue to Sauraha by local
            transfer. Tourist buses from Kathmandu and Pokhara often stop in
            Sauraha â€” sometimes right near local homes, including near our gate.
            Tell us your arrival plan when you book and we can advise on timing and
            optional airport pickup.
          </p>
          <p>
            Full address: {site.fullAddress}.{" "}
            <a
              href={site.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gold hover:underline"
            >
              Open in Google Maps
            </a>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl md:text-3xl text-charcoal mb-4">
            When to visit Chitwan
          </h2>
          <p>
            Octoberâ€“March is the most popular window for comfortable safari weather.
            Spring is hotter; monsoon is greener and quieter. Details in our{" "}
            <Link href="/guides/best-time-to-visit-chitwan" className="text-gold hover:underline">
              best time to visit Chitwan
            </Link>{" "}
            guide. For broader lodging context, see{" "}
            <Link href="/stay-in-sauraha" className="text-gold hover:underline">
              where to stay in Sauraha
            </Link>{" "}
            and{" "}
            <Link href="/hotels-in-sauraha" className="text-gold hover:underline">
              hotels in Sauraha
            </Link>
            .
          </p>
        </section>
      </div>
    </LocalPageLayout>
  );
}
