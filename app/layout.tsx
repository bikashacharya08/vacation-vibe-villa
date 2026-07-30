import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import WhatsAppFloating from "@/components/WhatsAppFloating";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const baseUrl = "https://vacationvibevilla.com.np";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Vacation Vibe Villa | Best Homestay & Hotel in Sauraha, Chitwan",
    template: "%s | Vacation Vibe Villa",
  },
  description:
    "Stay at Vacation Vibe Villa — a top-rated private villa & homestay in Sauraha, Chitwan. 5 min from Chitwan National Park. Hotels, villas & safari stays near Sauraha. 2 bedrooms, kitchen, farm & fish pond. Book direct.",
  alternates: {
    canonical: baseUrl,
  },
  icons: {
    icon: [{ url: "/images/favicon.png", sizes: "32x32", type: "image/png" }],
    apple: [{ url: "/images/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Vacation Vibe Villa | Homestay & Hotel in Sauraha, Chitwan",
    description:
      "Top-rated villa in Sauraha near Chitwan National Park. Perfect for jungle safari, bird watching & authentic Nepali village life. Book direct for best rates.",
    url: baseUrl,
    siteName: "Vacation Vibe Villa",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/images/luna.jpeg",
        width: 1200,
        height: 630,
        alt: "Vacation Vibe Villa hotel and homestay in Sauraha, Chitwan Nepal",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vacation Vibe Villa | Homestay & Hotel in Sauraha, Chitwan",
    description:
      "Top-rated villa in Sauraha near Chitwan National Park. Book direct for best rates.",
    images: ["/images/luna.jpeg"],
  },
  keywords: [
    "Vacation Vibe Villa",
    "vacation vibe villa sauraha",
    "hotels in Sauraha",
    "hotel in Sauraha Chitwan",
    "Sauraha hotels",
    "Sauraha homestay",
    "homestay Sauraha",
    "villa Sauraha",
    "Chitwan hotels",
    "hotels near Chitwan National Park",
    "accommodation Sauraha",
    "where to stay in Sauraha",
    "best hotel Sauraha",
    "Chitwan National Park stay",
    "jungle safari Sauraha",
    "Sauraha Nepal accommodation",
    "family villa Chitwan",
    "vacation rental Sauraha",
    "Nepali village stay",
    "ethical safari Chitwan",
  ],
  authors: [{ name: "Vacation Vibe Villa", url: baseUrl }],
  creator: "Vacation Vibe Villa",
  publisher: "Vacation Vibe Villa",
  category: "travel",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "geo.region": "NP-3",
    "geo.placename": "Sauraha, Chitwan, Nepal",
    "geo.position": "27.5851955;84.502559",
    ICBM: "27.5851955, 84.502559",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const lodgingLd = {
    "@context": "https://schema.org",
    "@type": ["LodgingBusiness", "Hotel", "VacationRental"],
    "@id": `${baseUrl}/#business`,
    name: "Vacation Vibe Villa",
    alternateName: ["Vacation Vibe Villa Sauraha", "VVV Sauraha"],
    image: [
      `${baseUrl}/images/luna.jpeg`,
      `${baseUrl}/images/lina.jpeg`,
    ],
    logo: `${baseUrl}/images/logo.png`,
    description:
      "Vacation Vibe Villa is a cozy 2-bedroom private villa and homestay in Sauraha, Chitwan, Nepal — 5 minutes from Chitwan National Park. Ideal for jungle safari, bird watching, and authentic Nepali village life.",
    url: baseUrl,
    telephone: "+977-9865345753",
    email: "livewithbikki@gmail.com",
    priceRange: "$$",
    currenciesAccepted: "NPR, USD",
    paymentAccepted: "Cash, Bank Transfer",
    checkinTime: "14:00",
    checkoutTime: "11:00",
    petsAllowed: false,
    address: {
      "@type": "PostalAddress",
      streetAddress: "06 Bacchauli Road, Ratnanagar 44204",
      addressLocality: "Sauraha",
      addressRegion: "Chitwan",
      postalCode: "44204",
      addressCountry: "NP",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 27.5851955,
      longitude: 84.502559,
    },
    hasMap: "https://www.google.com/maps/place/Vacation+Vibe+Villa/@27.5851955,84.502559,17z",
    areaServed: {
      "@type": "Place",
      name: "Sauraha, Chitwan, Nepal",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "4.86",
      bestRating: "5",
      worstRating: "1",
      reviewCount: "23",
    },
    starRating: {
      "@type": "Rating",
      ratingValue: "5",
    },
    amenityFeature: [
      { "@type": "LocationFeatureSpecification", name: "Free WiFi", value: true },
      { "@type": "LocationFeatureSpecification", name: "Free Parking", value: true },
      { "@type": "LocationFeatureSpecification", name: "Kitchen", value: true },
      { "@type": "LocationFeatureSpecification", name: "Air Conditioning", value: true },
      { "@type": "LocationFeatureSpecification", name: "Private Balcony", value: true },
      { "@type": "LocationFeatureSpecification", name: "Airport Shuttle", value: true },
      { "@type": "LocationFeatureSpecification", name: "Hot Water", value: true },
      { "@type": "LocationFeatureSpecification", name: "Farm & Fish Pond", value: true },
    ],
    numberOfRooms: 2,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Stay Options",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "HotelRoom",
            name: "2-Bedroom Private Villa",
            description: "Entire villa with kitchen, living room, balcony, and private outdoor space in Sauraha.",
            occupancy: { "@type": "QuantitativeValue", maxValue: 6 },
          },
        },
      ],
    },
    sameAs: [
      "https://airbnb.com/h/vacationvibevilla",
      "https://www.google.com/maps/place/Vacation+Vibe+Villa/@27.5851955,84.502559,17z",
    ],
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Where is Vacation Vibe Villa located?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Vacation Vibe Villa is at 06 Bacchauli Road, Ratnanagar 44204, Sauraha, Chitwan, Nepal — about 5 minutes from Chitwan National Park.",
        },
      },
      {
        "@type": "Question",
        name: "Is Vacation Vibe Villa a good hotel or homestay in Sauraha?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Yes. Vacation Vibe Villa is a top-rated private villa and homestay in Sauraha with a 4.86 rating from 23 guest reviews. Guests love the location, family hospitality, and easy access to jungle safari and Chitwan National Park.",
        },
      },
      {
        "@type": "Question",
        name: "How far is Vacation Vibe Villa from Chitwan National Park?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The villa is only about 5 minutes from Chitwan National Park in Sauraha, making it ideal for jungle safari, canoeing, and bird watching.",
        },
      },
      {
        "@type": "Question",
        name: "What amenities does Vacation Vibe Villa offer?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "2 bedrooms, fully equipped kitchen, living room, private balcony, free WiFi, free parking, air conditioning, hot water 24/7, farm and fish pond, and optional airport transfers from Bharatpur or Kathmandu.",
        },
      },
      {
        "@type": "Question",
        name: "How do I book Vacation Vibe Villa in Sauraha?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Book direct on vacationvibevilla.com.np for the best rates, or contact via WhatsApp at +977-9865345753. Direct bookings are preferred.",
        },
      },
    ],
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: baseUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Hotels in Sauraha",
        item: `${baseUrl}/#location`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: "Vacation Vibe Villa",
        item: baseUrl,
      },
    ],
  };

  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Vacation Vibe Villa",
    url: baseUrl,
    description: "Official website of Vacation Vibe Villa — hotel and homestay in Sauraha, Chitwan, Nepal.",
    publisher: { "@id": `${baseUrl}/#business` },
    inLanguage: "en",
  };

  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <head>
        <link rel="preload" href="/images/luna.jpeg" as="image" />
        <link rel="apple-touch-icon" href="/images/apple-icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(lodgingLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
        />
      </head>
      <body className="antialiased">
        <a href="#main-content" className="skip-to-content">
          Skip to content
        </a>
        {children}
        <WhatsAppFloating />
      </body>
    </html>
  );
}
