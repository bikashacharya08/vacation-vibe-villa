# Vacation Vibe Villa

A world-class, luxury front-end and admin dashboard for **Vacation Vibe Villa**, located in Chitwan, Nepal. The site is designed to mimic the ultra-premium aesthetic of top-tier 5-star hotels (like The Beverly Hills Hotel), featuring cinematic scroll animations, magazine-style layouts, a sophisticated booking experience, and an integrated Progressive Web App (PWA) field guide to local wildlife.

## 🌟 Features

- **Luxury Aesthetic:** Cream, Gold, and Charcoal palette with cinematic "Reveal" scroll animations across the entire site.
- **Concierge Booking:** Minimalist, high-end booking and contact forms that send email notifications directly to the admin via Resend, and encourage immediate WhatsApp contact.
- **Admin Dashboard:** Secure, JWT-authenticated dashboard (`/admin`) to view, manage, and delete booking requests and contact messages.
- **Ethical Safaris:** Dedicated to ethical wildlife experiences, avoiding elephant back safaris and promoting jeep and walking tours.
- **Digital Bird Book:** An integrated, fully offline-capable PWA field guide to the birds of Chitwan National Park (`/birds_of_cnp/index.html`), installable directly to a mobile device.
- **Performance Optimized:** Built on Next.js 15 App Router with Tailwind CSS v4, utilizing heavily optimized React Server Components and Edge-friendly static rendering where applicable.

## 🛠 Tech Stack

- **Framework:** [Next.js 15](https://nextjs.org/) (App Router)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Database:** PostgreSQL (hosted on [Neon](https://neon.tech))
- **ORM:** [Prisma](https://www.prisma.io/)
- **Email:** [Resend](https://resend.com/)
- **Deployment:** [Vercel](https://vercel.com)

## 📂 Project Structure

```text
├── app/
│   ├── api/             # Next.js API Routes (Bookings, Contact, Admin Auth)
│   ├── admin/           # Secure Admin Dashboard & Login pages
│   ├── globals.css      # Core luxury design system variables & animations
│   ├── layout.tsx       # Root layout and metadata
│   └── page.tsx         # Main single-page application (Home)
├── components/          # Reusable UI Components
│   ├── Reveal.tsx       # Core scroll-animation wrapper component
│   ├── Hero.tsx         # Cinematic Hero with text contrast optimization
│   ├── About.tsx        # Features the Namaste intro and Bird Book card
│   ├── EthicalSafari.tsx# Dedication to ethical safari experiences
│   ├── Booking.tsx      # Concierge-style booking form
│   └── Contact.tsx      # Concierge-style contact form
├── lib/
│   ├── db.ts            # Prisma database client singleton
│   ├── email.ts         # Resend email notification logic
│   └── auth.ts          # JWT authentication helpers
├── prisma/
│   └── schema.prisma    # Database schema for Booking and Contact models
└── public/
    ├── images/          # Optimized static images for the site
    └── birds_of_cnp/    # Standalone Digital Bird Book PWA
```

## 🚀 Getting Started Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Environment Variables (`.env`):**
   Copy `.env.example` to `.env` and fill in the values for your local environment. Leave the example blank.

3. **Database Setup:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. **Run Development Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the site.

## ☁️ Deployment

### Netlify (recommended)

This repo includes `netlify.toml` and uses `@netlify/plugin-nextjs`.

1. In Netlify, **Add new site** → **Import from Git** → select this GitHub repo.
2. Build settings (auto-detected from `netlify.toml`):
   - Build command: `npm run build`
   - Node version: `22`
3. Add environment variables in Netlify (Site configuration → Environment variables):
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `RESEND_API_KEY`
   - `OWNER_EMAIL`
   - `FROM_EMAIL` (optional, has default)
   - `WHATSAPP_ADMIN_NUMBER` (WhatsApp number that receives booking notifications)
   - `VILLA_WHATSAPP_PHONE` (public WhatsApp number shown to guests)
   - `VILLA_PHONE` (phone/call number)
   - `ADMIN_USERNAME` / `ADMIN_PASSWORD` are used by the local admin seed and reset scripts, not by the deployed login handler.
4. Deploy. After DNS is pointed to Netlify, verify:
   - `/api/health`
   - booking/contact forms
   - `/admin/login`

Notes:
- Keep the database on **Neon/Postgres** (`DATABASE_URL`); no localhost DB migration is needed.
- `next.config.ts` disables `output: "standalone"` automatically on Netlify (`NETLIFY` env var) while keeping it for Docker/Vercel.
- Netlify secret scanning stays enabled. The key-specific exceptions in `netlify.toml` cover the admin username (an account identifier, not a password), the default email sender, and notification addresses and numbers that currently match public site contacts. Remove the relevant exception before using a private contact value for any of those keys. Never add passwords, API tokens, or database URLs to the exceptions.
- Keep real values out of `.env.example` and out of Git. If an admin account was seeded with a previously committed password, rotate the stored password: privately configure the intended database, existing `ADMIN_USERNAME`, and a new unique `ADMIN_PASSWORD`, then run `npx tsx scripts/reset_admin.ts` from a trusted environment. Updating a Netlify variable alone does not change the stored password.

### Vercel

Also compatible with Vercel. Pushes to `master` can trigger a production build if the repo is connected.
