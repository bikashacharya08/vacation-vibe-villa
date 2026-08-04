import Link from "next/link";

export function GuideHeader() {
  return (
    <header className="bg-white border-b border-sand sticky top-0 z-50">
      <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="font-display text-lg sm:text-xl tracking-[0.12em] text-charcoal hover:text-gold transition-colors"
        >
          VACATION VIBE
        </Link>
        <nav className="flex items-center gap-4 sm:gap-6 text-xs font-semibold tracking-[0.15em] uppercase">
          <Link href="/guides" className="text-stone hover:text-gold transition-colors">
            Guides
          </Link>
          <Link href="/#booking" className="text-gold hover:text-charcoal transition-colors">
            Book
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function GuideFooter() {
  return (
    <footer className="bg-charcoal text-white/70 px-6 py-10 mt-auto">
      <div className="max-w-3xl mx-auto flex flex-col sm:flex-row justify-between gap-4 text-sm">
        <p>Vacation Vibe Villa — Sauraha, Chitwan, Nepal</p>
        <div className="flex flex-wrap gap-4">
          <Link href="/" className="hover:text-gold transition-colors">
            Home
          </Link>
          <Link href="/guides" className="hover:text-gold transition-colors">
            Travel Guides
          </Link>
          <Link href="/birds_of_cnp/" className="hover:text-gold transition-colors">
            Bird Book
          </Link>
          <Link href="/#booking" className="hover:text-gold transition-colors">
            Book Stay
          </Link>
        </div>
      </div>
    </footer>
  );
}
