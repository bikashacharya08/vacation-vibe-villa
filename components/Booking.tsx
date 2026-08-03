"use client";

import { useState, FormEvent, useMemo, useEffect, useCallback, useRef } from "react";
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

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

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

function formatDisplayDate(dateStr: string): string {
  if (!dateStr) return "Add date";
  const d = new Date(dateStr + "T12:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function monthLabel(year: number, month: number): string {
  return new Date(Date.UTC(year, month, 1)).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

type Step = "dates" | "details" | "success";

export default function Booking() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>("dates");
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [sending, setSending] = useState(false);
  const [submittedName, setSubmittedName] = useState("");
  const [unavailable, setUnavailable] = useState<Set<string>>(new Set());
  const [property, setProperty] = useState<PropertyInfo | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [payment, setPayment] = useState<PaymentInfo | null>(null);
  const [bookingResult, setBookingResult] = useState<BookingResult | null>(null);
  const [selecting, setSelecting] = useState<"checkIn" | "checkOut">("checkIn");
  const [viewYear, setViewYear] = useState(() => new Date().getUTCFullYear());
  const [viewMonth, setViewMonth] = useState(() => new Date().getUTCMonth());
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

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
        /* server enforces */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const openModal = useCallback(() => {
    setOpen(true);
    if (step !== "success") setStep("dates");
  }, [step]);

  const closeModal = useCallback(() => {
    setOpen(false);
    if (step === "success") {
      setStep("dates");
      setForm(initialForm);
      setQuote(null);
      setPayment(null);
      setBookingResult(null);
      setSubmittedName("");
      setErrors({});
      setSelecting("checkIn");
    }
  }, [step]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closeModal]);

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
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [form.checkIn, form.checkOut]);

  const maxGuests = property?.maxGuests ?? 4;
  const minStay = property?.minStay ?? 1;
  const nightlyRate = property?.nightlyRate ?? 0;
  const currency = property?.currency ?? "NPR";

  const isPast = (dateStr: string) => dateStr < today;
  const isUnavailable = (dateStr: string) => unavailable.has(dateStr);
  const isInRange = (dateStr: string) => {
    if (!form.checkIn || !form.checkOut) return false;
    return dateStr >= form.checkIn && dateStr < form.checkOut;
  };

  const onDayClick = (dateStr: string) => {
    if (isPast(dateStr) || isUnavailable(dateStr)) return;

    if (selecting === "checkIn" || !form.checkIn || (form.checkIn && form.checkOut)) {
      setForm((prev) => ({ ...prev, checkIn: dateStr, checkOut: addDays(dateStr, minStay) }));
      setSelecting("checkOut");
      setErrors((prev) => ({ ...prev, checkIn: undefined, checkOut: undefined }));
      return;
    }

    if (dateStr <= form.checkIn) {
      setForm((prev) => ({ ...prev, checkIn: dateStr, checkOut: addDays(dateStr, minStay) }));
      setSelecting("checkOut");
      return;
    }

    if (rangeHasUnavailable(form.checkIn, dateStr)) {
      setErrors((prev) => ({ ...prev, checkOut: "Selected range includes unavailable nights" }));
      return;
    }

    const nights = Math.round(
      (new Date(dateStr + "T00:00:00Z").getTime() - new Date(form.checkIn + "T00:00:00Z").getTime()) / 86400000
    );
    if (nights < minStay) {
      setErrors((prev) => ({
        ...prev,
        checkOut: `Minimum stay is ${minStay} night${minStay > 1 ? "s" : ""}`,
      }));
      return;
    }

    setForm((prev) => ({ ...prev, checkOut: dateStr }));
    setSelecting("checkIn");
    setErrors((prev) => ({ ...prev, checkOut: undefined }));
  };

  const calendarDays = useMemo(() => {
    const firstDow = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < firstDow; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(viewMonth + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      cells.push(`${viewYear}-${mm}-${dd}`);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else setViewMonth((m) => m - 1);
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else setViewMonth((m) => m + 1);
  };

  const goToDetails = () => {
    const next: FormErrors = {};
    if (!form.checkIn) next.checkIn = "Select check-in";
    if (!form.checkOut) next.checkOut = "Select check-out";
    else if (form.checkOut <= form.checkIn) next.checkOut = "Check-out must be after check-in";
    else if (rangeHasUnavailable(form.checkIn, form.checkOut)) {
      next.checkOut = "Range includes unavailable nights";
    } else if (quote && !quote.available) next.checkOut = "Dates not available";
    if (!form.guests || form.guests < 1) next.guests = "At least 1 guest";
    else if (form.guests > maxGuests) next.guests = `Max ${maxGuests} guests`;
    setErrors(next);
    if (Object.keys(next).length) return;
    setStep("details");
  };

  const handleChange = (field: keyof FormState, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined, general: undefined }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const next: FormErrors = {};
    if (!form.name.trim() || form.name.trim().length < 2) next.name = "Enter your full name";
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Enter a valid email";
    }
    if (!form.phone.trim()) next.phone = "Enter phone or WhatsApp";
    if (!form.checkIn || !form.checkOut) next.general = "Please select your dates";
    setErrors(next);
    if (Object.keys(next).length || sending) return;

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
        setStep("success");
        if (data.booking) {
          setUnavailable((prev) => {
            const n = new Set(prev);
            let cursor = data.booking.checkIn as string;
            while (cursor < data.booking.checkOut) {
              n.add(cursor);
              cursor = addDays(cursor, 1);
            }
            return n;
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

  const resetAndClose = () => {
    setStep("dates");
    setForm(initialForm);
    setQuote(null);
    setPayment(null);
    setBookingResult(null);
    setSubmittedName("");
    setErrors({});
    setSelecting("checkIn");
    setOpen(false);
  };

  return (
    <>
      {/* Landing teaser — no form exposed */}
      <section id="booking" className="relative py-24 md:py-32 px-4 sm:px-6 overflow-hidden">
        <Image
          src="/images/bishajar.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-charcoal/75" />

        <div className="relative z-10 max-w-5xl mx-auto">
          <Reveal delay={80}>
            <div className="text-center mb-10 md:mb-12">
              <p className="text-gold-light font-medium text-sm tracking-[0.25em] uppercase mb-4">
                Reserve your stay
              </p>
              <h2 className="font-display text-3xl md:text-4xl lg:text-5xl text-white leading-tight mb-5">
                Book your private villa
                <br />
                <span className="text-gold">in a few taps</span>
              </h2>
              <p className="text-white/75 text-base md:text-lg max-w-xl mx-auto font-light">
                Check live dates, see your total, and confirm instantly — just like the platforms you already know.
              </p>
            </div>
          </Reveal>

          <Reveal delay={160}>
            <div className="max-w-md mx-auto">
              <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
                <div className="relative h-40 sm:h-44">
                  <Image
                    src="/images/luna.jpeg"
                    alt="Vacation Vibe Villa"
                    fill
                    className="object-cover"
                    sizes="400px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <span className="absolute top-3 left-3 bg-white/95 text-charcoal text-[10px] font-semibold tracking-widest uppercase px-2.5 py-1 rounded-full">
                    Entire villa
                  </span>
                </div>

                <div className="p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <h3 className="font-display text-xl text-charcoal">Vacation Vibe Villa</h3>
                      <p className="text-stone text-sm mt-0.5">Sauraha, Chitwan · Nepal</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      {property ? (
                        <>
                          <p className="font-display text-xl text-charcoal">
                            {formatMoney(nightlyRate, currency)}
                          </p>
                          <p className="text-stone text-xs">per night</p>
                        </>
                      ) : (
                        <p className="text-stone text-sm">…</p>
                      )}
                    </div>
                  </div>

                  <ul className="flex flex-wrap gap-2 mb-5 text-[11px] text-stone">
                    <li className="inline-flex items-center gap-1.5 bg-cream rounded-full px-2.5 py-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      Instant confirmation
                    </li>
                    <li className="bg-cream rounded-full px-2.5 py-1">Live availability</li>
                    <li className="bg-cream rounded-full px-2.5 py-1">Max {maxGuests} guests</li>
                    <li className="bg-cream rounded-full px-2.5 py-1">Bank transfer</li>
                  </ul>

                  <button
                    type="button"
                    onClick={openModal}
                    className="w-full min-h-[52px] rounded-xl bg-gold hover:bg-charcoal text-white text-xs font-semibold tracking-[0.2em] uppercase transition-colors duration-300 shadow-md"
                  >
                    Book now
                  </button>
                  <p className="text-center text-[11px] text-stone mt-3">
                    Free to check dates · No card required online
                  </p>
                </div>
              </div>

              <p className="text-center text-white/60 text-sm mt-6">
                Prefer WhatsApp?{" "}
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold-light hover:underline"
                >
                  Message us
                </a>
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Sticky mobile CTA */}
      {!open && (
        <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden border-t border-sand bg-white/95 backdrop-blur-md px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_24px_rgba(0,0,0,0.1)]">
          <div className="flex items-center justify-between gap-3 max-w-lg mx-auto">
            <div className="min-w-0">
              {property ? (
                <p className="font-semibold text-charcoal">
                  {formatMoney(nightlyRate, currency)}
                  <span className="font-normal text-stone text-sm"> / night</span>
                </p>
              ) : (
                <p className="text-stone text-sm">Vacation Vibe Villa</p>
              )}
              <p className="text-xs text-stone">Instant book · Sauraha</p>
            </div>
            <button
              type="button"
              onClick={openModal}
              className="flex-shrink-0 min-h-[48px] px-7 rounded-xl bg-gold text-white text-xs font-semibold tracking-[0.15em] uppercase"
            >
              Book
            </button>
          </div>
        </div>
      )}

      {/* Booking modal */}
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-dialog-title"
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
            aria-label="Close booking"
            onClick={closeModal}
          />

          <div
            ref={dialogRef}
            className="relative w-full sm:max-w-lg md:max-w-2xl max-h-[92vh] sm:max-h-[90vh] bg-white sm:rounded-2xl rounded-t-2xl shadow-2xl flex flex-col overflow-hidden animate-in"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-sand flex-shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                {step === "details" && (
                  <button
                    type="button"
                    onClick={() => setStep("dates")}
                    className="w-9 h-9 rounded-full hover:bg-cream flex items-center justify-center text-charcoal text-lg"
                    aria-label="Back"
                  >
                    ←
                  </button>
                )}
                <div className="min-w-0">
                  <h2 id="booking-dialog-title" className="font-display text-lg text-charcoal truncate">
                    {step === "success"
                      ? "Booking confirmed"
                      : step === "details"
                        ? "Your details"
                        : "Select dates"}
                  </h2>
                  {step !== "success" && property && (
                    <p className="text-xs text-stone truncate">
                      {formatMoney(nightlyRate, currency)} / night
                      {quote?.available ? ` · ${quote.nights} night${quote.nights > 1 ? "s" : ""}` : ""}
                    </p>
                  )}
                </div>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeModal}
                className="w-9 h-9 rounded-full hover:bg-cream flex items-center justify-center text-charcoal text-xl leading-none"
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain">
              {step === "success" && bookingResult ? (
                <div className="p-6 space-y-5">
                  <div className="text-center">
                    <div className="inline-flex w-14 h-14 items-center justify-center rounded-full bg-green-100 text-green-700 text-2xl mb-3">
                      ✓
                    </div>
                    <p className="font-display text-2xl text-charcoal">You&apos;re booked, {submittedName}</p>
                    <p className="text-stone text-sm mt-1">
                      Confirmation <span className="text-gold font-semibold">#{bookingResult.id}</span> · dates held
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 bg-cream rounded-xl p-4 text-sm">
                    <div>
                      <span className="text-stone text-[10px] uppercase tracking-wider block">Check-in</span>
                      <span className="font-medium">{bookingResult.checkIn}</span>
                    </div>
                    <div>
                      <span className="text-stone text-[10px] uppercase tracking-wider block">Check-out</span>
                      <span className="font-medium">{bookingResult.checkOut}</span>
                    </div>
                    <div>
                      <span className="text-stone text-[10px] uppercase tracking-wider block">Guests</span>
                      <span className="font-medium">{bookingResult.guests}</span>
                    </div>
                    <div>
                      <span className="text-stone text-[10px] uppercase tracking-wider block">Nights</span>
                      <span className="font-medium">{bookingResult.nights}</span>
                    </div>
                    <div className="col-span-2 pt-2 border-t border-sand/80">
                      <span className="text-stone text-[10px] uppercase tracking-wider block">Total due</span>
                      <span className="font-display text-2xl text-gold">
                        {formatMoney(bookingResult.totalPrice, bookingResult.currency)}
                      </span>
                    </div>
                  </div>

                  {payment && (
                    <div className="rounded-xl border border-gold/40 bg-gold/5 p-4 space-y-1.5 text-sm">
                      <p className="text-gold text-[10px] tracking-[0.2em] uppercase font-semibold mb-2">
                        Bank transfer
                      </p>
                      {payment.bankName && (
                        <p>
                          <span className="text-stone">Bank:</span> {payment.bankName}
                        </p>
                      )}
                      {payment.bankAccountName && (
                        <p>
                          <span className="text-stone">Name:</span> {payment.bankAccountName}
                        </p>
                      )}
                      {payment.bankAccountNumber && (
                        <p>
                          <span className="text-stone">Account:</span> {payment.bankAccountNumber}
                        </p>
                      )}
                      {payment.bankBranch && (
                        <p>
                          <span className="text-stone">Branch:</span> {payment.bankBranch}
                        </p>
                      )}
                      {payment.bankSwift && (
                        <p>
                          <span className="text-stone">SWIFT:</span> {payment.bankSwift}
                        </p>
                      )}
                      {payment.paymentInstructions && (
                        <p className="text-stone pt-2 border-t border-gold/20 text-xs leading-relaxed">
                          {payment.paymentInstructions}
                        </p>
                      )}
                      {!payment.bankName && !payment.bankAccountNumber && (
                        <p className="text-stone text-xs">Details are in your confirmation email.</p>
                      )}
                    </div>
                  )}

                  <p className="text-center text-sm text-stone">
                    We emailed your confirmation.{" "}
                    <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
                      WhatsApp us
                    </a>{" "}
                    with your transfer screenshot.
                  </p>

                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="w-full min-h-[48px] rounded-xl border border-sand text-charcoal text-sm font-medium hover:bg-cream"
                  >
                    Done
                  </button>
                </div>
              ) : step === "dates" ? (
                <div className="p-5 sm:p-6 space-y-5">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelecting("checkIn")}
                      className={`text-left rounded-xl border p-3 transition-colors ${
                        selecting === "checkIn" ? "border-charcoal ring-1 ring-charcoal" : "border-sand"
                      }`}
                    >
                      <span className="block text-[10px] uppercase tracking-widest text-stone font-semibold">
                        Check-in
                      </span>
                      <span className="text-sm font-medium text-charcoal">{formatDisplayDate(form.checkIn)}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => form.checkIn && setSelecting("checkOut")}
                      className={`text-left rounded-xl border p-3 transition-colors ${
                        selecting === "checkOut" ? "border-charcoal ring-1 ring-charcoal" : "border-sand"
                      }`}
                    >
                      <span className="block text-[10px] uppercase tracking-widest text-stone font-semibold">
                        Check-out
                      </span>
                      <span className="text-sm font-medium text-charcoal">{formatDisplayDate(form.checkOut)}</span>
                    </button>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-medium text-charcoal text-sm">{monthLabel(viewYear, viewMonth)}</p>
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={prevMonth}
                          className="w-9 h-9 rounded-full hover:bg-cream text-charcoal"
                          aria-label="Previous month"
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          onClick={nextMonth}
                          className="w-9 h-9 rounded-full hover:bg-cream text-charcoal"
                          aria-label="Next month"
                        >
                          ›
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-7 gap-0.5 mb-0.5">
                      {WEEKDAYS.map((d) => (
                        <div key={d} className="text-center text-[10px] font-semibold text-stone py-1">
                          {d}
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-0.5">
                      {calendarDays.map((dateStr, i) => {
                        if (!dateStr) return <div key={`e-${i}`} className="aspect-square" />;
                        const past = isPast(dateStr);
                        const blocked = isUnavailable(dateStr);
                        const disabled = past || blocked;
                        const selected = dateStr === form.checkIn || dateStr === form.checkOut;
                        const inRange = isInRange(dateStr);
                        const dayNum = Number(dateStr.slice(8, 10));

                        return (
                          <button
                            key={dateStr}
                            type="button"
                            disabled={disabled}
                            onClick={() => onDayClick(dateStr)}
                            className={`
                              aspect-square rounded-full text-sm font-medium transition-colors
                              ${disabled ? "text-stone/25 line-through cursor-not-allowed" : "hover:bg-cream text-charcoal"}
                              ${selected ? "bg-charcoal text-white hover:bg-charcoal" : ""}
                              ${inRange && !selected ? "bg-gold/20 rounded-none" : ""}
                              ${dateStr === form.checkIn && form.checkOut ? "rounded-l-full rounded-r-none" : ""}
                              ${dateStr === form.checkOut && form.checkIn ? "rounded-r-full rounded-l-none" : ""}
                            `}
                          >
                            {dayNum}
                          </button>
                        );
                      })}
                    </div>
                    {(errors.checkIn || errors.checkOut) && (
                      <p className="text-red-600 text-xs mt-2" role="alert">
                        {errors.checkOut || errors.checkIn}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-stone font-semibold mb-2">Guests</p>
                    <div className="flex items-center gap-3 border border-sand rounded-xl px-3 py-2">
                      <button
                        type="button"
                        aria-label="Fewer guests"
                        disabled={form.guests <= 1}
                        onClick={() => handleChange("guests", Math.max(1, form.guests - 1))}
                        className="w-9 h-9 rounded-full border border-sand text-lg disabled:opacity-30"
                      >
                        −
                      </button>
                      <span className="flex-1 text-center text-sm font-medium">
                        {form.guests} guest{form.guests > 1 ? "s" : ""}
                        <span className="text-stone font-normal"> · max {maxGuests}</span>
                      </span>
                      <button
                        type="button"
                        aria-label="More guests"
                        disabled={form.guests >= maxGuests}
                        onClick={() => handleChange("guests", Math.min(maxGuests, form.guests + 1))}
                        className="w-9 h-9 rounded-full border border-sand text-lg disabled:opacity-30"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="rounded-xl bg-cream p-4 text-sm space-y-1.5">
                    {!form.checkIn || !form.checkOut ? (
                      <p className="text-stone text-center py-1">Select check-in and check-out</p>
                    ) : quoteLoading ? (
                      <p className="text-stone text-center py-1">Calculating…</p>
                    ) : quote?.available ? (
                      <>
                        <div className="flex justify-between">
                          <span className="text-stone">
                            {formatMoney(quote.nightlyRate, quote.currency)} × {quote.nights} night
                            {quote.nights > 1 ? "s" : ""}
                          </span>
                          <span>{formatMoney(quote.subtotal, quote.currency)}</span>
                        </div>
                        {quote.cleaningFee > 0 && (
                          <div className="flex justify-between">
                            <span className="text-stone">Cleaning fee</span>
                            <span>{formatMoney(quote.cleaningFee, quote.currency)}</span>
                          </div>
                        )}
                        <div className="flex justify-between pt-2 border-t border-sand font-semibold text-base">
                          <span>Total</span>
                          <span className="text-gold">{formatMoney(quote.totalPrice, quote.currency)}</span>
                        </div>
                      </>
                    ) : (
                      <p className="text-red-600 text-center py-1">Those dates aren&apos;t available</p>
                    )}
                  </div>
                </div>
              ) : (
                <form id="booking-details-form" onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4" noValidate>
                  {errors.general && (
                    <p className="bg-red-50 text-red-700 text-sm rounded-xl px-4 py-3" role="alert">
                      {errors.general}
                    </p>
                  )}

                  {quote?.available && (
                    <div className="rounded-xl bg-cream px-4 py-3 text-sm flex justify-between items-center">
                      <span className="text-stone">
                        {formatDisplayDate(form.checkIn)} – {formatDisplayDate(form.checkOut)} · {form.guests} guest
                        {form.guests > 1 ? "s" : ""}
                      </span>
                      <span className="font-semibold text-gold">{formatMoney(quote.totalPrice, quote.currency)}</span>
                    </div>
                  )}

                  <div>
                    <label htmlFor="bk-name" className="text-[10px] uppercase tracking-widest text-stone font-semibold block mb-1.5">
                      Full name *
                    </label>
                    <input
                      id="bk-name"
                      type="text"
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                      className="w-full min-h-[48px] px-4 rounded-xl border border-sand focus:border-charcoal focus:outline-none text-charcoal"
                      placeholder="As on your ID"
                    />
                    {errors.name && <p className="text-red-600 text-xs mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="bk-email" className="text-[10px] uppercase tracking-widest text-stone font-semibold block mb-1.5">
                      Email *
                    </label>
                    <input
                      id="bk-email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      className="w-full min-h-[48px] px-4 rounded-xl border border-sand focus:border-charcoal focus:outline-none text-charcoal"
                      placeholder="you@email.com"
                    />
                    {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="bk-phone" className="text-[10px] uppercase tracking-widest text-stone font-semibold block mb-1.5">
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="bk-phone"
                      type="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                      className="w-full min-h-[48px] px-4 rounded-xl border border-sand focus:border-charcoal focus:outline-none text-charcoal"
                      placeholder="+977…"
                    />
                    {errors.phone && <p className="text-red-600 text-xs mt-1">{errors.phone}</p>}
                  </div>

                  <div>
                    <label htmlFor="bk-msg" className="text-[10px] uppercase tracking-widest text-stone font-semibold block mb-1.5">
                      Special requests <span className="normal-case tracking-normal font-normal">(optional)</span>
                    </label>
                    <input
                      id="bk-msg"
                      type="text"
                      value={form.message}
                      onChange={(e) => handleChange("message", e.target.value)}
                      className="w-full min-h-[48px] px-4 rounded-xl border border-sand focus:border-charcoal focus:outline-none text-charcoal"
                      placeholder="Arrival time, diet, etc."
                    />
                  </div>

                  <div className="absolute -left-[9999px] overflow-hidden h-0 w-0" aria-hidden="true">
                    <input
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={(e) => handleChange("website", e.target.value)}
                    />
                  </div>

                  <p className="text-[11px] text-stone leading-relaxed">
                    You won&apos;t pay online. After booking we&apos;ll share bank transfer details. Your dates are held immediately.
                  </p>
                </form>
              )}
            </div>

            {/* Footer actions */}
            {step !== "success" && (
              <div className="flex-shrink-0 border-t border-sand px-5 py-4 bg-white pb-[max(1rem,env(safe-area-inset-bottom))]">
                {step === "dates" ? (
                  <button
                    type="button"
                    onClick={goToDetails}
                    disabled={!form.checkIn || !form.checkOut || (quote != null && !quote.available) || quoteLoading}
                    className="w-full min-h-[52px] rounded-xl bg-gold hover:bg-charcoal text-white text-xs font-semibold tracking-[0.15em] uppercase transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    {quote?.available
                      ? `Continue · ${formatMoney(quote.totalPrice, quote.currency)}`
                      : "Continue"}
                  </button>
                ) : (
                  <button
                    type="submit"
                    form="booking-details-form"
                    disabled={sending}
                    className="w-full min-h-[52px] rounded-xl bg-gold hover:bg-charcoal text-white text-xs font-semibold tracking-[0.15em] uppercase transition-colors disabled:opacity-50"
                  >
                    {sending
                      ? "Confirming…"
                      : quote
                        ? `Confirm booking · ${formatMoney(quote.totalPrice, quote.currency)}`
                        : "Confirm booking"}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
