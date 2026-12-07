"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const navLinksLeft = [
  { label: "About", href: "/#about" },
  { label: "Activities", href: "/#activities" },
  { label: "Amenities", href: "/#amenities" },
  { label: "Gallery", href: "/#gallery" },
];

const navLinksRight = [
  { label: "Safari", href: "/#ethical-safari" },
  { label: "Sauraha", href: "/stay-in-sauraha" },
  { label: "Guides", href: "/guides" },
  { label: "Birds", href: "/birds_of_cnp" },
  { label: "Book", href: "/#booking" },
];

const phoneNumber = "+977-9865345753";
const whatsappNumber = "+977-9713992974";
const whatsappLink =
  "https://wa.me/9779713992974?text=Namaste!%20I'm%20interested%20in%20booking%20Vacation%20Vibe%20Villa.%20Is%20this%20place%20available%20for%20my%20dates%3F";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <>
      <div className="bg-charcoal text-white/90 text-xs md:text-sm hidden lg:block relative z-[60]">
        <div className="max-w-7xl mx-auto px-6 py-2.5 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <a
              href="https://www.google.com/maps/place/Vacation+Vibe+Villa/@27.5851955,84.502559,17z"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-gold transition-colors focus-visible:outline-offset-2"
              aria-label="View our location on Google Maps"
            >
              <svg className="w-4 h-4 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              06 Bacchauli Road, Sauraha, Chitwan
            </a>
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-gold transition-colors focus-visible:outline-offset-2"
              aria-label="Contact us on WhatsApp"
            >
              <svg className="w-4 h-4 text-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              {whatsappNumber}
            </a>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold tracking-[0.15em] uppercase">
            <span>Sauraha, Chitwan</span>
          </div>
        </div>
      </div>

      <header
        className={`fixed left-0 right-0 z-50 transition-all duration-700 ${
          scrolled ? "top-0 bg-white shadow-sm py-3" : "top-0 lg:top-[38px] bg-transparent py-6"
        }`}
      >
        <div className="max-w-[1400px] mx-auto flex items-center justify-between px-6 md:px-12 relative">
          <nav className="hidden lg:flex items-center gap-8 flex-1" aria-label="Main navigation">
            {navLinksLeft.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`min-h-[44px] flex items-center text-xs font-semibold tracking-[0.15em] uppercase transition-colors duration-300 hover:text-gold ${
                  scrolled ? "text-charcoal" : "text-white"
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex-shrink-0 flex justify-center flex-1 lg:flex-none">
            <Link
              href="/"
              className="group flex items-center focus-visible:outline-offset-4"
              aria-label="Vacation Vibe Villa - Home"
            >
              <span className={`font-display text-xl sm:text-2xl lg:text-3xl tracking-[0.15em] transition-all duration-500 ${
                scrolled ? "text-charcoal" : "text-white"
              }`}>
                VACATION VIBE
              </span>
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-8 flex-1 justify-end" aria-label="Secondary navigation">
            {navLinksRight.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`min-h-[44px] flex items-center text-xs font-semibold tracking-[0.15em] uppercase transition-colors duration-300 hover:text-gold ${
                  scrolled ? "text-charcoal" : "text-white"
                }`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <button
            className="lg:hidden flex flex-col gap-1.5 p-2 absolute right-4 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] items-center justify-center z-50"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <span
              className={`block w-6 h-[2px] transition-all duration-300 ${
                scrolled ? "bg-charcoal" : "bg-white"
              } ${menuOpen ? "rotate-45 translate-y-[7px]" : ""}`}
            />
            <span
              className={`block w-6 h-[2px] transition-all duration-300 ${
                scrolled ? "bg-charcoal" : "bg-white"
              } ${menuOpen ? "opacity-0" : ""}`}
            />
            <span
              className={`block w-6 h-[2px] transition-all duration-300 ${
                scrolled ? "bg-charcoal" : "bg-white"
              } ${menuOpen ? "-rotate-45 -translate-y-[7px]" : ""}`}
            />
          </button>
        </div>

        <div
          id="mobile-menu"
          className={`lg:hidden absolute left-0 right-0 top-full bg-white shadow-xl transition-all duration-500 overflow-hidden overflow-y-auto z-40 ${
            menuOpen ? "max-h-[calc(100vh-80px)] py-8 border-t border-gray-100" : "max-h-0"
          }`}
        >
          <nav className="flex flex-col items-center gap-6 px-6" aria-label="Mobile navigation">
            {[...navLinksLeft, ...navLinksRight].map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="min-h-[44px] flex items-center text-sm font-semibold tracking-[0.2em] uppercase text-charcoal hover:text-gold transition-colors"
              >
                {link.label}
              </a>
            ))}
            <div className="w-full h-px bg-charcoal/10 my-2" />
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="min-h-[44px] flex items-center gap-2 text-sm font-semibold tracking-wide text-charcoal hover:text-gold transition-colors"
              aria-label="Chat with us on WhatsApp"
            >
              WhatsApp: {whatsappNumber}
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}
