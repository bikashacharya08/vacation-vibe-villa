"use client";

import { useState, FormEvent, useMemo, useEffect, useCallback } from "react";
import Image from "next/image";
import Reveal from "./Reveal";

const whatsappLink =
  "https://wa.me/9779865345753?text=Namaste!%20I'm%20interested%20in%20booking%20Vacation%20Vibe%20Villa.";

interface FormState {
  name: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  message: string;
  website: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: string;
  message?: string;
  general?: string;
}

interface PropertyInfo {
  nightlyRate: number;
  cleaningFee: number;
  currency: string;
  maxGuests: number;
  minStay: number;
}

interface Quote {
  nights: number;
  nightlyRate: number;
  cleaningFee: number;
  subtotal: number;
  totalPrice: number;
  currency: string;
  available: boolean;
}

interface PaymentInfo {
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  bankBranch: string;
  bankSwift: string;
  paymentInstructions: string;
  totalPrice: number;
  currency: string;
}

interface BookingResult {
  id: number;
  checkIn: string;
  checkOut: string;
  guests: number;
  nights: number;
  totalPrice: number;
  currency: string;
}

const initialForm: FormState = {
  name: "",
  email: "",
  phone: "",
  checkIn: "",
  checkOut: "",
  guests: 2,
  message: "",
  website: "",
};

function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-NP", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString()}`;
  }
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function Booking() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [submittedName, setSubmittedName] = useState("");
  const [unavailable, setUnavailable] = useState<Set<string>>(new Set());
  const [property, setProperty] = useState<PropertyInfo | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [payment, setPayment] = useState<PaymentInfo | null>(null);
  const [bookingResult, setBookingResult] = useState<BookingResult | null>(null);

  const today = useMemo(() => new Date().toISOString().split("T")[0], []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/availability");
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        setUnavailable(new Set(data.unavailable || []));
        if (data.property) setProperty(data.property);
      } catch {
        /* availability is best-effort for UX; server still enforces */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const rangeHasUnavailable = useCallback(
    (checkIn: string, checkOut: string) => {
      if (!checkIn || !checkOut || checkOut <= checkIn) return false;
      let cursor = checkIn;
      while (cursor < checkOut) {
        if (unavailable.has(cursor)) return true;
        cursor = addDays(cursor, 1);
      }
      return false;
    },
    [unavailable]
  );

  useEffect(() => {
    if (!form.checkIn || !form.checkOut || form.checkOut <= form.checkIn) {
      setQuote(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setQuoteLoading(true);
      try {
        const res = await fetch(
          `/api/pricing?checkIn=${encodeURIComponent(form.checkIn)}&checkOut=${encodeURIComponent(form.checkOut)}`
        );
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (res.ok) {
          setQuote(data as Quote);
          setErrors((prev) => ({ ...prev, checkIn: undefined, checkOut: undefined, general: undefined }));
        } else {
          setQuote(null);
          setErrors((prev) => ({ ...prev, checkOut: data.error || "Unable to price these dates" }));
        }
      } catch {
        if (!cancelled) setQuote(null);
      } finally {
        if (!cancelled) setQuoteLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [form.checkIn, form.checkOut]);

  const maxGuests = property?.maxGuests ?? 4;
  const minStay = property?.minStay ?? 1;

  const validate = (): boolean => {
    const next: FormErrors = {};

    if (!form.name.trim()) {
      next.name = "Please enter your full name";
    } else if (form.name.trim().length < 2) {
      next.name = "Name must be at least 2 characters";
    }

    if (!form.email.trim()) {
      next.email = "Please enter your email address";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Please enter a valid email address";
    }

    if (!form.phone.trim()) {
      next.phone = "Please enter your phone or WhatsApp number";
    }

    if (!form.checkIn) {
      next.checkIn = "Please select a check-in date";
    } else if (unavailable.has(form.checkIn)) {
      next.checkIn = "Check-in date is not available";
    }

    if (!form.checkOut) {
      next.checkOut = "Please select a check-out date";
    } else if (form.checkIn && form.checkOut <= form.checkIn) {
      next.checkOut = "Check-out must be after check-in";
    } else if (form.checkIn && rangeHasUnavailable(form.checkIn, form.checkOut)) {
      next.checkOut = "Selected dates include unavailable nights";
    } else if (quote && !quote.available) {
      next.checkOut = "Those dates are not available";
    }

    if (!form.guests || form.guests < 1) {
      next.guests = "At least 1 guest is required";
    } else if (form.guests > maxGuests) {
      next.guests = `Maximum ${maxGuests} guests allowed`;
    }

    if (form.message.length > 2000) {
      next.message = "Message must be under 2000 characters";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field: keyof FormState, value: string | number) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "checkIn" && typeof value === "string") {
        const minOut = addDays(value, minStay);
        if (!next.checkOut || next.checkOut <= value || next.checkOut < minOut) {
          next.checkOut = minOut;
        }
      }
      return next;
    });
    setErrors((prev) => ({ ...prev, [field]: undefined, general: undefined }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate() || sending) return;

    setSending(true);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        setSubmittedName(form.name.trim());
        setBookingResult({
          id: data.id,
          checkIn: data.booking?.checkIn ?? form.checkIn,
          checkOut: data.booking?.checkOut ?? form.checkOut,
          guests: data.booking?.guests ?? form.guests,
          nights: data.booking?.nights ?? quote?.nights ?? 0,
          totalPrice: data.booking?.totalPrice ?? quote?.totalPrice ?? 0,
          currency: data.booking?.currency ?? quote?.currency ?? "NPR",
        });
        setPayment(data.payment ?? null);
        setDone(true);
        setForm(initialForm);
        setErrors({});
        setQuote(null);
        if (data.booking) {
          setUnavailable((prev) => {
            const next = new Set(prev);
            let cursor = data.booking.checkIn as string;
            while (cursor < data.booking.checkOut) {
              next.add(cursor);
              cursor = addDays(cursor, 1);
            }
            return next;
          });
        }
      } else {
        setErrors({ general: data.error || "Booking failed. Please try again." });
      }
    } catch {
      setErrors({ general: "Connection error. Please check your internet." });
    } finally {
      setSending(false);
    }
  };

  const checkoutMin = form.checkIn ? addDays(form.checkIn, minStay) : today;

  return (
    <section id="booking" className="relative py-24 md:py-32 lg:py-36 px-6 overflow-hidden">
      <Image
        src="/images/bishajar.jpg"
        alt=""
        fill
        sizes="100vw"
        className="object-cover"
        aria-hidden="true"
        priority={false}
      />
      <div className="absolute inset-0 bg-charcoal/80" />

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <p className="text-gold-light font-medium text-sm tracking-[0.25em] uppercase mb-4">
          Book Your Stay
        </p>
        <h2 className="font-display text-3xl md:text-4xl lg:text-5xl text-white leading-tight mb-6">
          Instant booking
          <br />
          <span className="text-gold">like the big platforms</span>
        </h2>
        <p className="text-white/80 text-base md:text-lg max-w-2xl mx-auto mb-4">
          Pick available dates, see the total price, and book instantly. Pay by bank transfer.
        </p>
        {property && (
          <p className="text-gold-light/90 text-sm mb-10">
            From {formatMoney(property.nightlyRate, property.currency)} / night
            {property.cleaningFee > 0 && ` · ${formatMoney(property.cleaningFee, property.currency)} cleaning fee`}
            {minStay > 1 && ` · min ${minStay} nights`}
          </p>
        )}

        <Reveal delay={200}>
          {errors.general && (
            <p
              className="bg-red-500/20 text-red-100 text-sm text-center rounded-md border border-red-500/50 px-4 py-3 mb-6"
              role="alert"
            >
              {errors.general}
            </p>
          )}

          {done && bookingResult ? (
            <div className="max-w-2xl mx-auto text-white text-sm bg-black/40 backdrop-blur-sm p-6 border border-white/20 text-left rounded-lg space-y-4">
              <div className="text-center">
                <p className="font-display text-2xl text-gold mb-2">You&apos;re booked, {submittedName}!</p>
                <p className="text-white/80 font-light">
                  Booking <span className="text-gold">#{bookingResult.id}</span> is confirmed. Your dates are held.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 bg-white/5 rounded-lg p-4 text-white/90">
                <div><span className="text-white/50 text-xs uppercase tracking-wider block">Check-in</span>{bookingResult.checkIn}</div>
                <div><span className="text-white/50 text-xs uppercase tracking-wider block">Check-out</span>{bookingResult.checkOut}</div>
                <div><span className="text-white/50 text-xs uppercase tracking-wider block">Guests</span>{bookingResult.guests}</div>
                <div><span className="text-white/50 text-xs uppercase tracking-wider block">Nights</span>{bookingResult.nights}</div>
                <div className="sm:col-span-2">
                  <span className="text-white/50 text-xs uppercase tracking-wider block">Total due</span>
                  <span className="text-gold text-xl font-medium">
                    {formatMoney(bookingResult.totalPrice, bookingResult.currency)}
                  </span>
                </div>
              </div>

              {payment && (
                <div className="border border-gold/30 rounded-lg p-4 space-y-2">
                  <p className="text-gold text-xs tracking-[0.2em] uppercase font-medium">Bank transfer</p>
                  {payment.bankName && <p><span className="text-white/50">Bank:</span> {payment.bankName}</p>}
                  {payment.bankAccountName && <p><span className="text-white/50">Account name:</span> {payment.bankAccountName}</p>}
                  {payment.bankAccountNumber && <p><span className="text-white/50">Account number:</span> {payment.bankAccountNumber}</p>}
                  {payment.bankBranch && <p><span className="text-white/50">Branch:</span> {payment.bankBranch}</p>}
                  {payment.bankSwift && <p><span className="text-white/50">SWIFT:</span> {payment.bankSwift}</p>}
                  {payment.paymentInstructions && (
                    <p className="text-white/70 pt-2 border-t border-white/10">{payment.paymentInstructions}</p>
                  )}
                  {!payment.bankAccountNumber && !payment.bankName && (
                    <p className="text-white/70">
                      Bank details will be in your confirmation email. Or message us on WhatsApp.
                    </p>
                  )}
                </div>
              )}

              <p className="text-center text-white/70 font-light">
                A confirmation email with payment details has been sent.
                <br />
                Questions?{" "}
                <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
                  WhatsApp +977-9865345753
                </a>
              </p>

              <div className="text-center pt-2">
                <button
                  onClick={() => {
                    setDone(false);
                    setSubmittedName("");
                    setPayment(null);
                    setBookingResult(null);
                    setForm(initialForm);
                  }}
                  className="px-6 py-2 border border-white/30 rounded-lg text-white hover:bg-white/10 transition-colors"
                >
                  Book another stay
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="max-w-2xl mx-auto text-left space-y-6 md:space-y-8"
              noValidate
            >
              <div className="grid sm:grid-cols-2 gap-6 md:gap-8">
                <div className="relative">
                  <label htmlFor="booking-name" className="sr-only">Full Name</label>
                  <input
                    id="booking-name"
                    type="text"
                    placeholder="Full Name *"
                    value={form.name}
                    onChange={(e) => handleChange("name", e.target.value)}
                    aria-invalid={!!errors.name}
                    className="min-h-[48px] w-full pb-3 pt-1 bg-transparent text-white placeholder:text-white/60 border-b border-white/30 focus:border-gold focus:outline-none transition-colors rounded-none text-base"
                  />
                  {errors.name && <p className="text-red-300 text-xs mt-1">{errors.name}</p>}
                </div>
                <div className="relative">
                  <label htmlFor="booking-email" className="sr-only">Email Address</label>
                  <input
                    id="booking-email"
                    type="email"
                    placeholder="Email Address *"
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    aria-invalid={!!errors.email}
                    className="min-h-[48px] w-full pb-3 pt-1 bg-transparent text-white placeholder:text-white/60 border-b border-white/30 focus:border-gold focus:outline-none transition-colors rounded-none text-base"
                  />
                  {errors.email && <p className="text-red-300 text-xs mt-1">{errors.email}</p>}
                </div>
              </div>

              <div className="relative">
                <label htmlFor="booking-phone" className="sr-only">Phone / WhatsApp</label>
                <input
                  id="booking-phone"
                  type="tel"
                  inputMode="tel"
                  placeholder="Phone / WhatsApp *"
                  value={form.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  aria-invalid={!!errors.phone}
                  className="min-h-[48px] w-full pb-3 pt-1 bg-transparent text-white placeholder:text-white/60 border-b border-white/30 focus:border-gold focus:outline-none transition-colors rounded-none text-base"
                />
                {errors.phone && <p className="text-red-300 text-xs mt-1">{errors.phone}</p>}
              </div>

              <div className="grid sm:grid-cols-3 gap-6 md:gap-8 items-end">
                <div className="relative">
                  <label htmlFor="booking-checkin" className="text-white/70 text-xs tracking-widest uppercase mb-1 block">
                    Check-in *
                  </label>
                  <input
                    id="booking-checkin"
                    type="date"
                    value={form.checkIn}
                    min={today}
                    onChange={(e) => handleChange("checkIn", e.target.value)}
                    aria-invalid={!!errors.checkIn}
                    className="min-h-[48px] w-full pb-2 pt-1 bg-transparent text-white border-b border-white/30 focus:border-gold focus:outline-none transition-colors rounded-none text-base [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert"
                  />
                  {errors.checkIn && <p className="text-red-300 text-xs mt-1">{errors.checkIn}</p>}
                </div>
                <div className="relative">
                  <label htmlFor="booking-checkout" className="text-white/70 text-xs tracking-widest uppercase mb-1 block">
                    Check-out *
                  </label>
                  <input
                    id="booking-checkout"
                    type="date"
                    value={form.checkOut}
                    min={checkoutMin}
                    onChange={(e) => handleChange("checkOut", e.target.value)}
                    aria-invalid={!!errors.checkOut}
                    className="min-h-[48px] w-full pb-2 pt-1 bg-transparent text-white border-b border-white/30 focus:border-gold focus:outline-none transition-colors rounded-none text-base [&::-webkit-calendar-picker-indicator]:filter [&::-webkit-calendar-picker-indicator]:invert"
                  />
                  {errors.checkOut && <p className="text-red-300 text-xs mt-1">{errors.checkOut}</p>}
                </div>
                <div className="relative">
                  <label htmlFor="booking-guests" className="text-white/70 text-xs tracking-widest uppercase mb-1 block">
                    Guests *
                  </label>
                  <input
                    id="booking-guests"
                    type="number"
                    min={1}
                    max={maxGuests}
                    value={form.guests}
                    onChange={(e) =>
                      handleChange("guests", Math.max(1, Math.min(maxGuests, Number(e.target.value) || 1)))
                    }
                    aria-invalid={!!errors.guests}
                    className="min-h-[48px] w-full pb-2 pt-1 bg-transparent text-white border-b border-white/30 focus:border-gold focus:outline-none transition-colors rounded-none text-base"
                  />
                  {errors.guests && <p className="text-red-300 text-xs mt-1">{errors.guests}</p>}
                </div>
              </div>

              {form.checkIn && form.checkOut && form.checkOut > form.checkIn && (
                <div className="bg-white/10 border border-white/15 rounded-lg p-4 text-white/90 text-sm">
                  {quoteLoading && <p className="text-white/60">Calculating price…</p>}
                  {!quoteLoading && quote && quote.available && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between">
                        <span>{formatMoney(quote.nightlyRate, quote.currency)} × {quote.nights} night{quote.nights > 1 ? "s" : ""}</span>
                        <span>{formatMoney(quote.subtotal, quote.currency)}</span>
                      </div>
                      {quote.cleaningFee > 0 && (
                        <div className="flex justify-between">
                          <span>Cleaning fee</span>
                          <span>{formatMoney(quote.cleaningFee, quote.currency)}</span>
                        </div>
                      )}
                      <div className="flex justify-between pt-2 border-t border-white/20 text-gold font-medium text-base">
                        <span>Total</span>
                        <span>{formatMoney(quote.totalPrice, quote.currency)}</span>
                      </div>
                      <p className="text-white/50 text-xs pt-1">Pay by bank transfer after booking · dates held instantly</p>
                    </div>
                  )}
                  {!quoteLoading && quote && !quote.available && (
                    <p className="text-red-200">Those dates are not available. Please choose other dates.</p>
                  )}
                </div>
              )}

              <div className="relative">
                <label htmlFor="booking-message" className="sr-only">Special Requests</label>
                <input
                  id="booking-message"
                  type="text"
                  placeholder="Special Requests (Optional)"
                  value={form.message}
                  onChange={(e) => handleChange("message", e.target.value)}
                  className="min-h-[48px] w-full pb-3 pt-1 bg-transparent text-white placeholder:text-white/60 border-b border-white/30 focus:border-gold focus:outline-none transition-colors rounded-none text-base"
                />
                {errors.message && <p className="text-red-300 text-xs mt-1">{errors.message}</p>}
              </div>

              <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                <label htmlFor="booking-website">Website</label>
                <input
                  id="booking-website"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => handleChange("website", e.target.value)}
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={sending || (quote != null && !quote.available)}
                  className="min-h-[56px] w-full bg-white hover:bg-gold text-charcoal hover:text-white px-10 py-4 text-xs font-semibold tracking-[0.2em] uppercase transition-colors duration-500 disabled:opacity-50"
                >
                  {sending
                    ? "Booking..."
                    : quote
                      ? `Book now · ${formatMoney(quote.totalPrice, quote.currency)}`
                      : "Book now"}
                </button>
              </div>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
