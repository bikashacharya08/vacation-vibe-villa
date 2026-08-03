"use client";

import { useEffect, useState, useCallback, FormEvent } from "react";
import { useRouter } from "next/navigation";

type Message = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  message: string;
  read: boolean;
  createdAt: string;
};

type Booking = {
  id: number;
  name: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  message: string;
  status: string;
  nights: number;
  nightlyRate: number;
  cleaningFee: number;
  totalPrice: number;
  currency: string;
  paymentStatus: string;
  paymentMethod: string;
  source: string;
  createdAt: string;
};

type Block = {
  id: number;
  startDate: string;
  endDate: string;
  reason: string;
  createdAt: string;
};

type Property = {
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

type Tab = "bookings" | "calendar" | "settings" | "messages";

function Spinner() {
  return (
    <div className="flex items-center justify-center py-16" role="status">
      <div className="w-8 h-8 border-4 border-gold border-t-transparent rounded-full animate-spin" />
      <span className="sr-only">Loading...</span>
    </div>
  );
}

function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-NP", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${Number(amount || 0).toLocaleString()}`;
  }
}

function statusBadge(status: string) {
  if (status === "confirmed") return "bg-green-100 text-green-700";
  if (status === "cancelled") return "bg-red-100 text-red-700";
  return "bg-amber-100 text-amber-700";
}

function paymentBadge(status: string) {
  if (status === "paid") return "bg-green-100 text-green-700";
  if (status === "waived") return "bg-blue-100 text-blue-700";
  if (status === "refunded") return "bg-stone/20 text-stone";
  return "bg-amber-100 text-amber-700";
}

export default function AdminDashboard() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [property, setProperty] = useState<Property | null>(null);
  const [tab, setTab] = useState<Tab>("bookings");
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [blockForm, setBlockForm] = useState({ startDate: "", endDate: "", reason: "" });
  const [manualForm, setManualForm] = useState({
    name: "",
    email: "",
    phone: "",
    checkIn: "",
    checkOut: "",
    guests: 2,
    message: "",
    paymentStatus: "paid",
  });
  const router = useRouter();

  const flash = (msg: string) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(null), 3500);
  };

  const fetchData = useCallback(async () => {
    try {
      const [msgsRes, bksRes, blocksRes, propRes] = await Promise.all([
        fetch("/api/admin/messages"),
        fetch("/api/admin/bookings"),
        fetch("/api/admin/blocks"),
        fetch("/api/admin/property"),
      ]);
      if ([msgsRes, bksRes, blocksRes, propRes].some((r) => r.status === 401)) {
        throw new Error("unauth");
      }
      const [msgs, bks, blks, prop] = await Promise.all([
        msgsRes.json(),
        bksRes.json(),
        blocksRes.json(),
        propRes.json(),
      ]);
      setMessages(msgs);
      setBookings(bks);
      setBlocks(blks);
      setProperty(prop);
      setAuthed(true);
    } catch {
      setAuthed(false);
      router.push("/admin/login");
    }
  }, [router]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const markRead = async (id: number) => {
    await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));
  };

  const updateBooking = async (
    id: number,
    patch: { status?: string; paymentStatus?: string }
  ) => {
    const res = await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      flash(data.error || "Update failed");
      return;
    }
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, ...data } : b)));
    if (patch.status) flash(`Booking #${id} ${patch.status}`);
    else if (patch.paymentStatus) flash(`Booking #${id} payment: ${patch.paymentStatus}`);
  };

  const deleteMessage = async (id: number) => {
    if (!confirm("Delete this message?")) return;
    const res = await fetch(`/api/admin/messages?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      flash("Message deleted");
    }
  };

  const deleteBooking = async (id: number) => {
    if (!confirm("Delete this booking? This frees the dates if it was active.")) return;
    const res = await fetch(`/api/admin/bookings?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setBookings((prev) => prev.filter((b) => b.id !== id));
      flash("Booking deleted");
    }
  };

  const addBlock = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/blocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(blockForm),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      flash(data.error || "Could not block dates");
      return;
    }
    setBlocks((prev) => [...prev, data].sort((a, b) => a.startDate.localeCompare(b.startDate)));
    setBlockForm({ startDate: "", endDate: "", reason: "" });
    flash("Dates blocked");
  };

  const deleteBlock = async (id: number) => {
    if (!confirm("Remove this block?")) return;
    const res = await fetch(`/api/admin/blocks?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setBlocks((prev) => prev.filter((b) => b.id !== id));
      flash("Block removed");
    }
  };

  const saveSettings = async (e: FormEvent) => {
    e.preventDefault();
    if (!property) return;
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/property", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: property.name,
          nightlyRate: Number(property.nightlyRate),
          cleaningFee: Number(property.cleaningFee),
          currency: property.currency,
          maxGuests: Number(property.maxGuests),
          minStay: Number(property.minStay),
          bankName: property.bankName,
          bankAccountName: property.bankAccountName,
          bankAccountNumber: property.bankAccountNumber,
          bankBranch: property.bankBranch,
          bankSwift: property.bankSwift,
          paymentInstructions: property.paymentInstructions,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        flash(data.error || "Could not save settings");
        return;
      }
      setProperty(data);
      flash("Settings saved");
    } finally {
      setSavingSettings(false);
    }
  };

  const addManualBooking = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...manualForm,
        guests: Number(manualForm.guests),
        status: "confirmed",
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      flash(data.error || "Could not create booking");
      return;
    }
    setBookings((prev) => [data, ...prev]);
    setManualForm({
      name: "",
      email: "",
      phone: "",
      checkIn: "",
      checkOut: "",
      guests: 2,
      message: "",
      paymentStatus: "paid",
    });
    flash(`Manual booking #${data.id} created`);
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
  };

  if (authed === null) return <Spinner />;
  if (!authed) return null;

  const activeBookings = bookings.filter((b) => b.status === "confirmed" || b.status === "pending");
  const awaitingPay = bookings.filter(
    (b) => b.status === "confirmed" && b.paymentStatus === "awaiting_transfer"
  ).length;
  const revenue = bookings
    .filter((b) => b.status === "confirmed" && b.paymentStatus === "paid")
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  const currency = property?.currency || bookings[0]?.currency || "NPR";

  const tabs: { id: Tab; label: string }[] = [
    { id: "bookings", label: `Bookings (${bookings.length})` },
    { id: "calendar", label: `Calendar (${blocks.length})` },
    { id: "settings", label: "Rates & Bank" },
    { id: "messages", label: `Messages (${messages.length})` },
  ];

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-white border-b border-sand px-4 md:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="font-display text-xl text-charcoal">Villa PMS</h1>
        <div className="flex gap-2 items-center flex-wrap">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              aria-pressed={tab === t.id}
              className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
                tab === t.id ? "bg-gold text-white" : "text-stone hover:text-charcoal"
              }`}
            >
              {t.label}
            </button>
          ))}
          <button onClick={logout} className="text-sm text-stone hover:text-red-500 transition-colors ml-1">
            Logout
          </button>
        </div>
      </header>

      {actionMsg && (
        <div className="max-w-6xl mx-auto px-6 pt-4" role="status">
          <p className="bg-green-50 text-green-700 text-sm rounded-lg px-4 py-2">{actionMsg}</p>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-sand">
            <p className="text-sm text-stone mb-1">Active stays</p>
            <p className="text-2xl font-display text-charcoal">{activeBookings.length}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-sand">
            <p className="text-sm text-stone mb-1">Awaiting transfer</p>
            <p className="text-2xl font-display text-amber-600">{awaitingPay}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-sand">
            <p className="text-sm text-stone mb-1">Paid revenue</p>
            <p className="text-2xl font-display text-charcoal">{formatMoney(revenue, currency)}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-sand">
            <p className="text-sm text-stone mb-1">Nightly rate</p>
            <p className="text-2xl font-display text-gold">
              {property ? formatMoney(property.nightlyRate, property.currency) : "—"}
            </p>
          </div>
        </div>

        {tab === "bookings" && (
          <div className="space-y-6">
            <form onSubmit={addManualBooking} className="bg-white rounded-xl p-5 shadow-sm border border-sand space-y-3">
              <h2 className="font-display text-lg text-charcoal">Add manual booking</h2>
              <p className="text-xs text-stone">For Airbnb / phone bookings so the calendar stays accurate.</p>
              <div className="grid sm:grid-cols-3 gap-3">
                <input required placeholder="Guest name" value={manualForm.name}
                  onChange={(e) => setManualForm({ ...manualForm, name: e.target.value })}
                  className="border border-sand rounded-lg px-3 py-2 text-sm" />
                <input required type="email" placeholder="Email" value={manualForm.email}
                  onChange={(e) => setManualForm({ ...manualForm, email: e.target.value })}
                  className="border border-sand rounded-lg px-3 py-2 text-sm" />
                <input placeholder="Phone" value={manualForm.phone}
                  onChange={(e) => setManualForm({ ...manualForm, phone: e.target.value })}
                  className="border border-sand rounded-lg px-3 py-2 text-sm" />
                <input required type="date" value={manualForm.checkIn}
                  onChange={(e) => setManualForm({ ...manualForm, checkIn: e.target.value })}
                  className="border border-sand rounded-lg px-3 py-2 text-sm" />
                <input required type="date" value={manualForm.checkOut}
                  onChange={(e) => setManualForm({ ...manualForm, checkOut: e.target.value })}
                  className="border border-sand rounded-lg px-3 py-2 text-sm" />
                <input required type="number" min={1} max={20} value={manualForm.guests}
                  onChange={(e) => setManualForm({ ...manualForm, guests: Number(e.target.value) })}
                  className="border border-sand rounded-lg px-3 py-2 text-sm" />
              </div>
              <div className="flex flex-wrap gap-3 items-center">
                <select
                  value={manualForm.paymentStatus}
                  onChange={(e) => setManualForm({ ...manualForm, paymentStatus: e.target.value })}
                  className="border border-sand rounded-lg px-3 py-2 text-sm"
                >
                  <option value="paid">Paid</option>
                  <option value="awaiting_transfer">Awaiting transfer</option>
                  <option value="waived">Waived</option>
                </select>
                <button type="submit" className="px-4 py-2 bg-gold text-white rounded-lg text-sm font-medium hover:bg-gold/90">
                  Create booking
                </button>
              </div>
            </form>

            {bookings.length === 0 && <p className="text-stone text-center py-12">No bookings yet.</p>}
            {bookings.map((b) => (
              <div key={b.id} className="bg-white rounded-xl p-6 shadow-sm border border-sand/50 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3 gap-3 flex-wrap">
                  <div>
                    <p className="font-semibold text-charcoal text-lg">
                      {b.name} <span className="text-stone font-normal text-sm">#{b.id}</span>
                    </p>
                    <p className="text-sm text-stone">
                      {b.email} {b.phone && `· ${b.phone}`}
                      {b.source && ` · via ${b.source}`}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${statusBadge(b.status)}`}>
                      {b.status}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${paymentBadge(b.paymentStatus || "awaiting_transfer")}`}>
                      {(b.paymentStatus || "awaiting_transfer").replace("_", " ")}
                    </span>
                  </div>
                </div>
                <div className="bg-sand/30 rounded-lg p-4 grid sm:grid-cols-3 md:grid-cols-6 gap-3 text-sm text-stone mb-4">
                  <div><span className="font-medium text-charcoal block mb-0.5">Check-in</span><time>{b.checkIn}</time></div>
                  <div><span className="font-medium text-charcoal block mb-0.5">Check-out</span><time>{b.checkOut}</time></div>
                  <div><span className="font-medium text-charcoal block mb-0.5">Guests</span>{b.guests}</div>
                  <div><span className="font-medium text-charcoal block mb-0.5">Nights</span>{b.nights ?? "—"}</div>
                  <div><span className="font-medium text-charcoal block mb-0.5">Total</span>{formatMoney(b.totalPrice || 0, b.currency || currency)}</div>
                  <div><span className="font-medium text-charcoal block mb-0.5">Received</span>{new Date(b.createdAt).toLocaleDateString()}</div>
                </div>
                {b.message && <p className="text-stone text-sm mb-4 italic">&ldquo;{b.message}&rdquo;</p>}

                <div className="flex gap-2 flex-wrap items-center">
                  <a
                    href={`mailto:${b.email}?subject=Vacation Vibe Villa - Booking %23${b.id}`}
                    className="px-4 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-xs font-medium hover:bg-blue-100 transition-colors"
                  >
                    Email guest
                  </a>
                  {b.status !== "cancelled" && b.paymentStatus !== "paid" && (
                    <button
                      onClick={() => updateBooking(b.id, { paymentStatus: "paid" })}
                      className="px-4 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700 transition-colors shadow-sm"
                    >
                      Mark paid
                    </button>
                  )}
                  {b.status === "pending" && (
                    <button
                      onClick={() => updateBooking(b.id, { status: "confirmed" })}
                      className="px-4 py-1.5 bg-green-600 text-white rounded-lg text-xs font-medium hover:bg-green-700"
                    >
                      Confirm
                    </button>
                  )}
                  {b.status !== "cancelled" && (
                    <button
                      onClick={() => updateBooking(b.id, { status: "cancelled" })}
                      className="px-4 py-1.5 bg-red-50 text-red-600 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors"
                    >
                      Cancel
                    </button>
                  )}
                  {b.status === "cancelled" && (
                    <button
                      onClick={() => updateBooking(b.id, { status: "confirmed" })}
                      className="px-4 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium hover:bg-green-100"
                    >
                      Restore
                    </button>
                  )}
                  <button
                    onClick={() => deleteBooking(b.id)}
                    className="ml-auto px-4 py-1.5 border border-red-200 text-red-500 rounded-lg text-xs font-medium hover:bg-red-50 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "calendar" && (
          <div className="space-y-6">
            <form onSubmit={addBlock} className="bg-white rounded-xl p-5 shadow-sm border border-sand space-y-3">
              <h2 className="font-display text-lg text-charcoal">Block dates</h2>
              <p className="text-xs text-stone">Blocks remove nights from guest booking (end date is checkout day — free for next guest).</p>
              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs text-stone block mb-1">Start (unavailable from)</label>
                  <input required type="date" value={blockForm.startDate}
                    onChange={(e) => setBlockForm({ ...blockForm, startDate: e.target.value })}
                    className="w-full border border-sand rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-stone block mb-1">End (available again)</label>
                  <input required type="date" value={blockForm.endDate}
                    onChange={(e) => setBlockForm({ ...blockForm, endDate: e.target.value })}
                    className="w-full border border-sand rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs text-stone block mb-1">Reason (optional)</label>
                  <input placeholder="Owner stay, maintenance…" value={blockForm.reason}
                    onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })}
                    className="w-full border border-sand rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
              <button type="submit" className="px-4 py-2 bg-gold text-white rounded-lg text-sm font-medium hover:bg-gold/90">
                Block dates
              </button>
            </form>

            <div className="bg-white rounded-xl p-5 shadow-sm border border-sand">
              <h2 className="font-display text-lg text-charcoal mb-4">Upcoming confirmed bookings</h2>
              <div className="space-y-2">
                {activeBookings
                  .slice()
                  .sort((a, b) => a.checkIn.localeCompare(b.checkIn))
                  .map((b) => (
                    <div key={b.id} className="flex flex-wrap justify-between gap-2 text-sm border-b border-sand/60 py-2">
                      <span className="font-medium text-charcoal">{b.checkIn} → {b.checkOut}</span>
                      <span className="text-stone">{b.name} · {b.guests} guests · {formatMoney(b.totalPrice || 0, b.currency || currency)}</span>
                    </div>
                  ))}
                {activeBookings.length === 0 && <p className="text-stone text-sm">No active bookings.</p>}
              </div>
            </div>

            <div className="bg-white rounded-xl p-5 shadow-sm border border-sand">
              <h2 className="font-display text-lg text-charcoal mb-4">Blocked ranges</h2>
              <div className="space-y-2">
                {blocks.map((bl) => (
                  <div key={bl.id} className="flex flex-wrap items-center justify-between gap-2 text-sm border-b border-sand/60 py-2">
                    <div>
                      <span className="font-medium text-charcoal">{bl.startDate} → {bl.endDate}</span>
                      {bl.reason && <span className="text-stone ml-2">({bl.reason})</span>}
                    </div>
                    <button onClick={() => deleteBlock(bl.id)} className="text-red-500 text-xs hover:underline">
                      Remove
                    </button>
                  </div>
                ))}
                {blocks.length === 0 && <p className="text-stone text-sm">No manual blocks.</p>}
              </div>
            </div>
          </div>
        )}

        {tab === "settings" && property && (
          <form onSubmit={saveSettings} className="bg-white rounded-xl p-6 shadow-sm border border-sand space-y-6 max-w-2xl">
            <div>
              <h2 className="font-display text-lg text-charcoal mb-1">Rates & capacity</h2>
              <p className="text-xs text-stone mb-4">Shown on the public booking form and used for instant quotes.</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="text-sm text-stone block">
                  Property name
                  <input value={property.name} onChange={(e) => setProperty({ ...property, name: e.target.value })}
                    className="mt-1 w-full border border-sand rounded-lg px-3 py-2 text-charcoal" />
                </label>
                <label className="text-sm text-stone block">
                  Currency (ISO)
                  <input value={property.currency} maxLength={3}
                    onChange={(e) => setProperty({ ...property, currency: e.target.value.toUpperCase() })}
                    className="mt-1 w-full border border-sand rounded-lg px-3 py-2 text-charcoal" />
                </label>
                <label className="text-sm text-stone block">
                  Nightly rate
                  <input type="number" min={0} step={1} value={property.nightlyRate}
                    onChange={(e) => setProperty({ ...property, nightlyRate: Number(e.target.value) })}
                    className="mt-1 w-full border border-sand rounded-lg px-3 py-2 text-charcoal" />
                </label>
                <label className="text-sm text-stone block">
                  Cleaning fee
                  <input type="number" min={0} step={1} value={property.cleaningFee}
                    onChange={(e) => setProperty({ ...property, cleaningFee: Number(e.target.value) })}
                    className="mt-1 w-full border border-sand rounded-lg px-3 py-2 text-charcoal" />
                </label>
                <label className="text-sm text-stone block">
                  Max guests
                  <input type="number" min={1} max={20} value={property.maxGuests}
                    onChange={(e) => setProperty({ ...property, maxGuests: Number(e.target.value) })}
                    className="mt-1 w-full border border-sand rounded-lg px-3 py-2 text-charcoal" />
                </label>
                <label className="text-sm text-stone block">
                  Minimum stay (nights)
                  <input type="number" min={1} max={30} value={property.minStay}
                    onChange={(e) => setProperty({ ...property, minStay: Number(e.target.value) })}
                    className="mt-1 w-full border border-sand rounded-lg px-3 py-2 text-charcoal" />
                </label>
              </div>
            </div>

            <div>
              <h2 className="font-display text-lg text-charcoal mb-1">Bank transfer details</h2>
              <p className="text-xs text-stone mb-4">Shown to guests after booking and in confirmation emails.</p>
              <div className="grid sm:grid-cols-2 gap-4">
                <label className="text-sm text-stone block">
                  Bank name
                  <input value={property.bankName}
                    onChange={(e) => setProperty({ ...property, bankName: e.target.value })}
                    className="mt-1 w-full border border-sand rounded-lg px-3 py-2 text-charcoal" />
                </label>
                <label className="text-sm text-stone block">
                  Account name
                  <input value={property.bankAccountName}
                    onChange={(e) => setProperty({ ...property, bankAccountName: e.target.value })}
                    className="mt-1 w-full border border-sand rounded-lg px-3 py-2 text-charcoal" />
                </label>
                <label className="text-sm text-stone block">
                  Account number
                  <input value={property.bankAccountNumber}
                    onChange={(e) => setProperty({ ...property, bankAccountNumber: e.target.value })}
                    className="mt-1 w-full border border-sand rounded-lg px-3 py-2 text-charcoal" />
                </label>
                <label className="text-sm text-stone block">
                  Branch
                  <input value={property.bankBranch}
                    onChange={(e) => setProperty({ ...property, bankBranch: e.target.value })}
                    className="mt-1 w-full border border-sand rounded-lg px-3 py-2 text-charcoal" />
                </label>
                <label className="text-sm text-stone block sm:col-span-2">
                  SWIFT / BIC
                  <input value={property.bankSwift}
                    onChange={(e) => setProperty({ ...property, bankSwift: e.target.value })}
                    className="mt-1 w-full border border-sand rounded-lg px-3 py-2 text-charcoal" />
                </label>
                <label className="text-sm text-stone block sm:col-span-2">
                  Payment instructions
                  <textarea rows={3} value={property.paymentInstructions}
                    onChange={(e) => setProperty({ ...property, paymentInstructions: e.target.value })}
                    className="mt-1 w-full border border-sand rounded-lg px-3 py-2 text-charcoal" />
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="px-6 py-2.5 bg-gold text-white rounded-lg text-sm font-medium hover:bg-gold/90 disabled:opacity-50"
            >
              {savingSettings ? "Saving…" : "Save settings"}
            </button>
          </form>
        )}

        {tab === "messages" && (
          <div className="space-y-4">
            {messages.length === 0 && <p className="text-stone text-center py-12">No messages yet.</p>}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`bg-white rounded-xl p-6 shadow-sm border-l-4 ${msg.read ? "border-transparent" : "border-gold"}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold text-charcoal">
                      {msg.firstName} {msg.lastName}
                    </p>
                    <a href={`mailto:${msg.email}`} className="text-sm text-gold hover:underline">
                      {msg.email}
                    </a>
                  </div>
                  <span className="text-xs text-stone">{new Date(msg.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="text-stone mt-3 whitespace-pre-wrap">{msg.message}</p>
                <div className="mt-4 flex items-center gap-4">
                  {!msg.read && (
                    <button onClick={() => markRead(msg.id)} className="text-xs text-gold hover:underline font-medium">
                      Mark as read
                    </button>
                  )}
                  <button onClick={() => deleteMessage(msg.id)} className="text-xs text-red-500 hover:underline font-medium">
                    Delete message
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
