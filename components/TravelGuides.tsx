import Link from "next/link";
import Reveal from "./Reveal";
import { guides } from "@/lib/guides";
import { localLandingPages } from "@/lib/site";

export default function TravelGuides() {
  return (
    <section id="guides" className="py-16 md:py-24 lg:py-32 px-4 sm:px-6 bg-white overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <Reveal>
          <div className="text-center mb-10 md:mb-16">
            <p className="text-gold font-semibold text-xs tracking-[0.25em] uppercase mb-4">
              Plan Your Trip
            </p>
            <h2 className="font-display text-3xl md:text-5xl text-charcoal leading-tight mb-4">
              Travel Guides &amp; Blog
            </h2>
            <p className="text-stone text-base md:text-lg font-light max-w-2xl mx-auto">
              Tips, guides, and stories to help you make the most of your visit to Chitwan National Park and Sauraha.
            </p>
          </div>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-4 md:gap-6 max-w-5xl mx-auto mb-10 md:mb-14">
          {localLandingPages.map((page, index) => (
            <Reveal key={page.path} delay={index * 80}>
              <Link
                href={page.path}
                className="group block bg-charcoal text-white rounded-2xl p-5 md:p-6 h-full hover:bg-gold transition-colors duration-300"
              >
                <p className="text-xs font-semibold tracking-[0.15em] uppercase text-gold group-hover:text-charcoal mb-2">
                  Sauraha stay
                </p>
                <h3 className="font-display text-lg md:text-xl leading-snug">
                  {page.title}
                </h3>
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-6 md:gap-8 max-w-5xl mx-auto">
          {guides.map((post, index) => (
            <Reveal key={post.slug} delay={index * 100}>
              <Link
                href={`/guides/${post.slug}`}
                className="group block bg-cream border border-sand hover:border-gold/30 rounded-2xl p-6 md:p-8 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 h-full"
              >
                <span className="inline-block text-xs font-semibold tracking-[0.15em] uppercase text-gold bg-gold/10 px-3 py-1.5 rounded-full mb-4">
                  {post.category}
                </span>
                <h3 className="font-display text-lg md:text-xl text-charcoal mb-3 group-hover:text-gold transition-colors duration-300">
                  {post.title}
                </h3>
                <p className="text-stone text-sm md:text-base font-light leading-relaxed">
                  {post.description}
                </p>
                <span className="inline-flex items-center gap-2 mt-5 text-xs font-semibold tracking-[0.2em] uppercase text-gold group-hover:gap-3 transition-all duration-300">
                  Read More
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal delay={300}>
          <div className="text-center mt-10 md:mt-16 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/guides"
              className="inline-flex items-center gap-2 bg-charcoal hover:bg-gold text-white px-8 py-4 text-xs font-semibold tracking-[0.2em] uppercase transition-colors duration-500 min-h-[48px]"
            >
              All Travel Guides
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
            <Link
              href="/birds_of_cnp/"
              className="inline-flex items-center gap-2 border border-charcoal/20 hover:border-gold text-charcoal hover:text-gold px-8 py-4 text-xs font-semibold tracking-[0.2em] uppercase transition-colors duration-500 min-h-[48px]"
            >
              Bird Book of Chitwan
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
