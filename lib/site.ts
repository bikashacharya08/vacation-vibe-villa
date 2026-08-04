export const site = {
  name: "Vacation Vibe Villa",
  legalName: "Vacation Vibe Villa",
  baseUrl: "https://www.vacationvibevilla.com.np",
  phoneDisplay: "+977-9865345753",
  phoneE164: "+9779865345753",
  email: "livewithbikki@gmail.com",
  streetAddress: "06 Bacchauli Road, Ratnanagar 44204",
  addressLocality: "Sauraha",
  addressRegion: "Chitwan",
  postalCode: "44204",
  addressCountry: "NP",
  addressCountryName: "Nepal",
  fullAddress:
    "06 Bacchauli Road, Ratnanagar 44204, Sauraha, Chitwan, Nepal",
  geo: {
    latitude: 27.5851955,
    longitude: 84.502559,
  },
  mapsUrl:
    "https://www.google.com/maps/place/Vacation+Vibe+Villa/@27.5851955,84.502559,17z",
  airbnbUrl: "https://airbnb.com/h/vacationvibevilla",
  whatsappUrl:
    "https://wa.me/9779865345753?text=Namaste!%20I'm%20interested%20in%20booking%20Vacation%20Vibe%20Villa.%20Is%20this%20place%20available%20for%20my%20dates%3F",
} as const;

export const localLandingPages = [
  {
    slug: "stay-in-sauraha",
    path: "/stay-in-sauraha",
    title: "Where to Stay in Sauraha",
    navLabel: "Stay in Sauraha",
    description:
      "Find the best place to stay in Sauraha, Chitwan — private villa & homestay 5 minutes from Chitwan National Park. Book Vacation Vibe Villa direct.",
  },
  {
    slug: "hotels-in-sauraha",
    path: "/hotels-in-sauraha",
    title: "Hotels & Homestays in Sauraha",
    navLabel: "Sauraha Hotels",
    description:
      "Compare hotels, villas, and homestays in Sauraha near Chitwan National Park. Stay at Vacation Vibe Villa — a quiet 2-bedroom private villa.",
  },
  {
    slug: "chitwan-national-park-stay",
    path: "/chitwan-national-park-stay",
    title: "Stay Near Chitwan National Park",
    navLabel: "Near the Park",
    description:
      "Stay near Chitwan National Park in Sauraha. Vacation Vibe Villa is a private villa & homestay minutes from jungle safari, canoeing, and bird watching.",
  },
] as const;
