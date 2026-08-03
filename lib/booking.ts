import { withDb } from "./prisma";

export type PropertySettings = {
  id: number;
  name: string;
  nightlyRate: number;
  cleaningFee: number;
  currency: string;
  maxGuests: number;
  minStay: number;
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  bankBranch: string;
  bankSwift: string;
  paymentInstructions: string;
};

export type DateRange = { startDate: string; endDate: string };

export type PriceQuote = {
  nights: number;
  nightlyRate: number;
  cleaningFee: number;
  subtotal: number;
  totalPrice: number;
  currency: string;
  minStay: number;
  maxGuests: number;
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidDateString(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(value + "T00:00:00Z");
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function parseDateUTC(value: string): Date {
  return new Date(value + "T00:00:00Z");
}

export function formatDateUTC(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const start = parseDateUTC(checkIn).getTime();
  const end = parseDateUTC(checkOut).getTime();
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

export function eachNight(checkIn: string, checkOut: string): string[] {
  const nights: string[] = [];
  const cursor = parseDateUTC(checkIn);
  const end = parseDateUTC(checkOut);
  while (cursor < end) {
    nights.push(formatDateUTC(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return nights;
}

/** Inclusive start, exclusive end — checkout day is free. */
export function rangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export async function getOrCreateProperty(): Promise<PropertySettings> {
  return withDb(async (prisma) => {
    let property = await prisma.property.findFirst({ orderBy: { id: "asc" } });
    if (!property) {
      property = await prisma.property.create({ data: {} });
    }
    return property;
  });
}

export async function getBlockingRanges(excludeBookingId?: number): Promise<DateRange[]> {
  return withDb(async (prisma) => {
    const [blocks, bookings] = await Promise.all([
      prisma.blockedDate.findMany({ orderBy: { startDate: "asc" } }),
      prisma.booking.findMany({
        where: {
          status: { in: ["confirmed", "pending"] },
          ...(excludeBookingId ? { id: { not: excludeBookingId } } : {}),
        },
        select: { checkIn: true, checkOut: true },
      }),
    ]);

    return [
      ...blocks.map((b) => ({ startDate: b.startDate, endDate: b.endDate })),
      ...bookings.map((b) => ({ startDate: b.checkIn, endDate: b.checkOut })),
    ];
  });
}

export async function isRangeAvailable(
  checkIn: string,
  checkOut: string,
  excludeBookingId?: number
): Promise<boolean> {
  const ranges = await getBlockingRanges(excludeBookingId);
  return !ranges.some((r) => rangesOverlap(checkIn, checkOut, r.startDate, r.endDate));
}

export function buildQuote(
  property: PropertySettings,
  checkIn: string,
  checkOut: string
): PriceQuote | { error: string } {
  if (!isValidDateString(checkIn) || !isValidDateString(checkOut)) {
    return { error: "Invalid date format" };
  }

  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1) return { error: "Check-out must be after check-in" };
  if (nights < property.minStay) {
    return { error: `Minimum stay is ${property.minStay} night${property.minStay > 1 ? "s" : ""}` };
  }

  const today = formatDateUTC(new Date());
  if (checkIn < today) return { error: "Check-in cannot be in the past" };

  const subtotal = nights * property.nightlyRate;
  const totalPrice = subtotal + property.cleaningFee;

  return {
    nights,
    nightlyRate: property.nightlyRate,
    cleaningFee: property.cleaningFee,
    subtotal,
    totalPrice,
    currency: property.currency,
    minStay: property.minStay,
    maxGuests: property.maxGuests,
  };
}

export function formatMoney(amount: number, currency: string): string {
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

export async function getUnavailableNights(from: string, to: string): Promise<string[]> {
  const ranges = await getBlockingRanges();
  const nights = eachNight(from, to);
  return nights.filter((night) => {
    const next = formatDateUTC(new Date(parseDateUTC(night).getTime() + 86400000));
    return ranges.some((r) => rangesOverlap(night, next, r.startDate, r.endDate));
  });
}
