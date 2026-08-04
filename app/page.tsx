import type { Metadata } from "next";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Activities from "@/components/Activities";
import EthicalSafari from "@/components/EthicalSafari";
import Amenities from "@/components/Amenities";
import Gallery from "@/components/Gallery";
import Booking from "@/components/Booking";
import Reviews from "@/components/Reviews";
import TravelGuides from "@/components/TravelGuides";
import Location from "@/components/Location";
import Footer from "@/components/Footer";
import HomeJsonLd from "@/components/HomeJsonLd";

const baseUrl = "https://www.vacationvibevilla.com.np";

export const metadata: Metadata = {
  title: {
    absolute: "Vacation Vibe Villa | Best Homestay & Hotel in Sauraha, Chitwan",
  },
  description:
    "Private villa & homestay in Sauraha, Chitwan — 5 min from Chitwan National Park. 2 bedrooms, kitchen & free WiFi. Book direct for the best rates.",
  alternates: {
    canonical: baseUrl,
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
  openGraph: {
    title: "Vacation Vibe Villa | Homestay & Hotel in Sauraha, Chitwan",
    description:
      "Private villa in Sauraha near Chitwan National Park. Jungle safari, bird watching & village life. Book direct.",
    url: baseUrl,
    type: "website",
    images: [
      {
        url: "/images/og-cover.jpg",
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
      "Private villa in Sauraha near Chitwan National Park. Book direct for the best rates.",
    images: ["/images/og-cover.jpg"],
  },
};

export default function Home() {
  return (
    <>
      <HomeJsonLd />
      <Header />
      <main id="main-content">
        <Hero />
        <About />
        <Activities />
        <EthicalSafari />
        <Amenities />
        <Gallery />
        <Booking />
        <Reviews />
        <TravelGuides />
        <Location />
      </main>
      <Footer />
    </>
  );
}
