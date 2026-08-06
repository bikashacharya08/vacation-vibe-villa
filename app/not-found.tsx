import Link from "next/link";

const links = [
  { href: "/#about", label: "About the Villa" },
  { href: "/#booking", label: "Book Your Stay" },
  { href: "/stay-in-sauraha", label: "Where to Stay in Sauraha" },
  { href: "/hotels-in-sauraha", label: "Hotels in Sauraha" },
  { href: "/chitwan-national-park-stay", label: "Stay Near Chitwan National Park" },
  { href: "/guides", label: "Travel Guides" },
  { href: "/birds_of_cnp/", label: "Bird Book of Chitwan" },
];

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream px-6">
      <div className="text-center max-w-md">
        <p className="text-gold font-display text-8xl mb-4">404</p>
        <h1 className="font-display text-3xl text-charcoal mb-4">Page not found</h1>
        <p className="text-stone mb-8">
          The page you&rsquo;re looking for doesn&rsquo;t exist. Try one of these:
        </p>
        <Link
          href="/"
          className="inline-block bg-gold hover:bg-gold/90 text-white px-8 py-3 rounded-full font-semibold transition-all mb-8"
        >
          Back to Home
        </Link>
        <ul className="flex flex-col gap-3 text-sm">
          {links.map((link) => (
            <li key={link.href}>
              {link.href.startsWith("/birds_of_cnp") ? (
                <a href={link.href} className="text-charcoal hover:text-gold transition-colors underline-offset-4 hover:underline">
                  {link.label}
                </a>
              ) : (
                <Link href={link.href} className="text-charcoal hover:text-gold transition-colors underline-offset-4 hover:underline">
                  {link.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
