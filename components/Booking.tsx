"use client";

import { useState, FormEvent, useMemo } from "react";
import Image from "next/image";
import Reveal from "./Reveal";

const whatsappLink =
  "https://wa.me/9779865345753?text=Namaste!%20I%27d%20like%20to%20book%20Vacation%20Vibe%20Villa.";

interface FormState {
  name: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  website: string;
}

const initialForm: FormState = {
  name: "",
  phone: "",
  checkIn: "",
  checkOut: "",
  guests: 2,
  website: "",
};

export default function Booking() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const today = useMemo(() => new Date().toISOString().split("T")[0], []);

  const set =
    (field: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const value = field === "guests" ? Number(e.target.value) || 1 : e.target.value;
      setForm((prev) => ({ ...prev, [field]: value }));
      setError("");
    };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;

    if (!form.name.trim() || form.name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (!form.phone.trim()) {
      setError("Please enter your phone or WhatsApp number.");
      return;
    }
    if (!form.checkIn || !form.checkOut) {
      setError("Please choose check-in and check-out dates.");
      return;
    }
    if (form.checkOut <= form.checkIn) {
      setError("Check-out must be after check-in.");
      return;
    }

    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: "guest@direct.booking",
          checkIn: form.checkIn,
          checkOut: form.checkOut,
          guests: form.guests,
          message: "",
          website: form.website,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setDone(true);
        setForm(initialForm);
      } else {
        setError(data.error || "Something went wrong. Please try WhatsApp.");
      }
    } catch {
      setError("Connection error. Please book via WhatsApp.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="booking" className="relative py-24 md:py-32 px-6 overflow-hidden">
      <Image
        src="/images/bishajar.jpg"
        alt=""
        fill
        sizes="100vw"
        className="object-cover"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-charcoal/80" />

      <div className="relative z-10 max-w-lg mx-auto text-center">
        <p className="text-gold-light font-medium text-sm tracking-[0.25em] uppercase mb-4">
          Book your stay
        </p>
        <h2 className="font-display text-3xl md:text-4xl text-white leading-tight mb-3">
          Request your stay
        </h2>
        <p className="text-white/70 text-base mb-10 font-light">
          Send your dates — we confirm availability and message you back.
        </p>

        <Reveal delay={150}>
          {done ? (
            <div className="bg-black/40 backdrop-blur-sm border border-white/20 rounded-xl p-8 text-white">
              <p className="font-display text-2xl text-gold mb-3">Request received</p>
              <p className="text-white/80 font-light leading-relaxed mb-6">
                Thanks — your stay is pending confirmation. We&apos;ll check availability and contact you shortly on the number you provided.
              </p>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-8 bg-[#25D366] hover:bg-[#1ebe57] text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <WhatsAppIcon />
                Chat on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => setDone(false)}
                className="block mx-auto mt-5 text-sm text-white/60 hover:text-white underline underline-offset-4"
              >
                Submit another request
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Preferred: WhatsApp */}
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-3 w-full min-h-[56px] bg-[#25D366] hover:bg-[#1ebe57] text-white text-sm font-semibold tracking-wide rounded-lg transition-colors shadow-lg"
              >
                <WhatsAppIcon />
                Book on WhatsApp — fastest
              </a>

              <div className="flex items-center gap-4 py-1">
                <div className="flex-1 h-px bg-white/20" />
                <span className="text-white/40 text-xs uppercase tracking-widest">or</span>
                <div className="flex-1 h-px bg-white/20" />
              </div>

              <form onSubmit={handleSubmit} className="text-left space-y-4" noValidate>
                {error && (
                  <p className="bg-red-500/20 text-red-100 text-sm text-center rounded-lg border border-red-500/40 px-4 py-3" role="alert">
                    {error}
                  </p>
                )}

                <input
                  type="text"
                  placeholder="Your name *"
                  value={form.name}
                  onChange={set("name")}
                  autoComplete="name"
                  className="w-full min-h-[48px] px-4 bg-white/10 border border-white/25 rounded-lg text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
                />

                <input
                  type="tel"
                  placeholder="Phone / WhatsApp *"
                  value={form.phone}
                  onChange={set("phone")}
                  autoComplete="tel"
                  inputMode="tel"
                  className="w-full min-h-[48px] px-4 bg-white/10 border border-white/25 rounded-lg text-white placeholder:text-white/50 focus:border-gold focus:outline-none"
                />

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bk-in" className="block text-white/50 text-[11px] uppercase tracking-wider mb-1.5 px-0.5">
                      Check-in
                    </label>
                    <input
                      id="bk-in"
                      type="date"
                      value={form.checkIn}
                      min={today}
                      onChange={set("checkIn")}
                      className="w-full min-h-[48px] px-3 bg-white/10 border border-white/25 rounded-lg text-white focus:border-gold focus:outline-none [&::-webkit-calendar-picker-indicator]:invert"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-out" className="block text-white/50 text-[11px] uppercase tracking-wider mb-1.5 px-0.5">
                      Check-out
                    </label>
                    <input
                      id="bk-out"
                      type="date"
                      value={form.checkOut}
                      min={form.checkIn || today}
                      onChange={set("checkOut")}
                      className="w-full min-h-[48px] px-3 bg-white/10 border border-white/25 rounded-lg text-white focus:border-gold focus:outline-none [&::-webkit-calendar-picker-indicator]:invert"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bk-guests" className="block text-white/50 text-[11px] uppercase tracking-wider mb-1.5 px-0.5">
                    Guests
                  </label>
                  <select
                    id="bk-guests"
                    value={form.guests}
                    onChange={set("guests")}
                    className="w-full min-h-[48px] px-4 bg-white/10 border border-white/25 rounded-lg text-white focus:border-gold focus:outline-none appearance-none"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n} className="bg-charcoal text-white">
                        {n} guest{n > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={set("website")}
                  />
                </div>

                <button
                  type="submit"
                  disabled={sending}
                  className="w-full min-h-[52px] bg-white hover:bg-gold text-charcoal hover:text-white text-xs font-semibold tracking-[0.2em] uppercase rounded-lg transition-colors disabled:opacity-50"
                >
                  {sending ? "Sending…" : "Send booking request"}
                </button>
              </form>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

function WhatsAppIcon() {
  return (
    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}
