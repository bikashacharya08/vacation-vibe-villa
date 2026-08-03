import Image from "next/image";
import Reveal from "./Reveal";

export default function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
    >
      <Image
        src="/images/luna.jpeg"
        alt="Vacation Vibe Villa — private villa and hotel in Sauraha, Chitwan Nepal"
        fill
        sizes="100vw"
        priority
        className="object-cover scale-105 z-0"
      />
      <div className="absolute inset-0 z-[1] bg-black/30" />
      <div className="absolute inset-0 z-[1] bg-gradient-to-b from-black/60 via-black/20 to-black/70" />

      <div className="relative z-10 text-center px-4 sm:px-6 max-w-5xl mx-auto flex flex-col items-center mt-12">
        <Reveal delay={100}>
          <p className="text-white font-medium text-xs md:text-sm tracking-[0.4em] uppercase mb-4 md:mb-6 opacity-90 drop-shadow-md">
            Sauraha, Chitwan — Nepal
          </p>
        </Reveal>

        <Reveal delay={300}>
          <h1 className="text-white font-display text-4xl sm:text-5xl md:text-7xl lg:text-8xl xl:text-9xl leading-[1.1] mb-6 md:mb-8 drop-shadow-2xl">
            Vacation Vibe
            <br />
            <span className="italic font-light">Villa</span>
          </h1>
        </Reveal>

        <Reveal delay={400}>
          <p className="text-white/90 text-sm md:text-base font-medium tracking-wide mb-4 drop-shadow-md">
            Private Villa &amp; Homestay in Sauraha, Chitwan
          </p>
        </Reveal>

        <Reveal delay={500}>
          <p className="text-white/95 text-base sm:text-lg md:text-xl font-light max-w-2xl mx-auto mb-6 md:mb-8 px-2 sm:px-0 drop-shadow-lg">
            One of the best places to stay in Sauraha — minutes from Chitwan
            National Park. Authentic Nepali village life, jungle safari, nature,
            and golden sunsets.
          </p>
        </Reveal>

        <Reveal delay={600}>
          <div className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8 md:mb-10 text-xs sm:text-sm">
            <span className="bg-white/15 backdrop-blur-sm border border-white/25 text-white rounded-full px-4 py-2">
              Instant book online
            </span>
            <span className="bg-gold/90 text-charcoal font-semibold rounded-full px-4 py-2">
              Live calendar &amp; pricing
            </span>
            <span className="bg-white/15 backdrop-blur-sm border border-white/25 text-white rounded-full px-4 py-2">
              Bank transfer
            </span>
          </div>
        </Reveal>

        <Reveal delay={700}>
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 justify-center w-full sm:w-auto">
            <a
              href="#booking"
              className="min-h-[48px] flex items-center justify-center bg-gold text-white px-8 sm:px-12 py-4 rounded-none text-xs font-semibold tracking-[0.2em] uppercase hover:bg-white hover:text-charcoal transition-colors duration-500 w-full sm:w-auto shadow-lg"
            >
              Book now
            </a>
            <a
              href="#gallery"
              className="min-h-[48px] flex items-center justify-center text-white border-b border-white/50 px-4 py-2 text-xs font-semibold tracking-[0.2em] uppercase hover:border-white transition-colors duration-500"
            >
              Explore the Villa
            </a>
          </div>
        </Reveal>
      </div>

      <div className="absolute bottom-8 md:bottom-12 left-1/2 -translate-x-1/2 z-10 opacity-70">
        <a
          href="#about"
          aria-label="Scroll down to learn more"
          className="block p-2"
        >
          <div className="w-[1px] h-12 md:h-16 bg-gradient-to-b from-white/0 via-white to-white/0 animate-pulse" />
        </a>
      </div>
    </section>
  );
}
