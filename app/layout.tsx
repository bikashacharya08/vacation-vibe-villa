import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SpeedInsights } from "@vercel/speed-insights/next";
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

const baseUrl = "https://www.vacationvibevilla.com.np";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "Vacation Vibe Villa | Best Homestay & Hotel in Sauraha, Chitwan",
    template: "%s | Vacation Vibe Villa",
  },
  description:
    "Private villa & homestay in Sauraha, Chitwan — 5 min from Chitwan National Park. 2 bedrooms, kitchen & free WiFi. Book direct for the best rates.",
  icons: {
    icon: [{ url: "/images/favicon.png", sizes: "32x32", type: "image/png" }],
    apple: [{ url: "/images/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    siteName: "Vacation Vibe Villa",
    locale: "en_US",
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
    images: ["/images/og-cover.jpg"],
  },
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
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <head>
        <link rel="apple-touch-icon" href="/images/apple-icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="antialiased">
        <a href="#main-content" className="skip-to-content">
          Skip to content
        </a>
        {children}
        <WhatsAppFloating />
        <SpeedInsights />
      </body>
    </html>
  );
}
