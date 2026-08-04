const baseUrl = "https://www.vacationvibevilla.com.np";

export default function HomeJsonLd() {
  const lodgingLd = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    "@id": `${baseUrl}/#business`,
    name: "Vacation Vibe Villa",
    alternateName: ["Vacation Vibe Villa Sauraha", "VVV Sauraha"],
    image: [`${baseUrl}/images/luna.jpeg`, `${baseUrl}/images/lina.jpeg`],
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
    hasMap:
      "https://www.google.com/maps/place/Vacation+Vibe+Villa/@27.5851955,84.502559,17z",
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
    review: [
      {
        "@type": "Review",
        author: { "@type": "Person", name: "Krishna" },
        datePublished: "2026-06-01",
        reviewBody:
          "It is a very nice experience. We enjoyed their quick response. However as we were there during second fortnight of June, the weather in Sauraha was unbearable, further complicated by power fluctuations & breakdowns. Bikki was there to receive us and helped us in leaving Sauraha by Bus. His father was also smiling and polite.",
        reviewRating: { "@type": "Rating", ratingValue: "5", bestRating: "5" },
      },
      {
        "@type": "Review",
        author: { "@type": "Person", name: "Arif" },
        datePublished: "2026-04-01",
        reviewBody:
          "bikki is nice boy, always try to help u, great and peace place, rooms are neat and clean.. overall like, it is my home, and bikki father mother and sister also nice and friendly.",
        reviewRating: { "@type": "Rating", ratingValue: "5", bestRating: "5" },
      },
      {
        "@type": "Review",
        author: { "@type": "Person", name: "David" },
        datePublished: "2026-04-01",
        reviewBody:
          "it was a pleasure to meet this amazing Host and his family really enjoyed a lot discovering the area and the Safari was a big + and the nights and days with his lovely family. Come as Guest leave as Family member. Best stay in Sauraha and entire Nepal.",
        reviewRating: { "@type": "Rating", ratingValue: "5", bestRating: "5" },
      },
      {
        "@type": "Review",
        author: { "@type": "Person", name: "Anita" },
        datePublished: "2026-03-01",
        reviewBody:
          "Wonderful place, great location to stay. Biki was so helpful and friendly always there if you needed anything! His family were lovely too. We so enjoyed our stay, look forward to returning one day.",
        reviewRating: { "@type": "Rating", ratingValue: "5", bestRating: "5" },
      },
      {
        "@type": "Review",
        author: { "@type": "Person", name: "Di" },
        datePublished: "2026-02-01",
        reviewBody:
          "The host was very nice, helped with the luggage, took us to the town, helped with the safari booking, it was a very pleasant holiday. Bikki's photography skills were also great!",
        reviewRating: { "@type": "Rating", ratingValue: "5", bestRating: "5" },
      },
    ],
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
            "@type": "Accommodation",
            name: "2-Bedroom Private Villa",
            description:
              "Entire villa with kitchen, living room, balcony, and private outdoor space in Sauraha.",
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
          text: "Book direct on www.vacationvibevilla.com.np for the best rates, or contact via WhatsApp at +977-9865345753. Direct bookings are preferred.",
        },
      },
    ],
  };

  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Vacation Vibe Villa",
    url: baseUrl,
    description:
      "Official website of Vacation Vibe Villa — hotel and homestay in Sauraha, Chitwan, Nepal.",
    publisher: { "@id": `${baseUrl}/#business` },
    inLanguage: "en",
  };

  return (
    <>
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
      />
    </>
  );
}
