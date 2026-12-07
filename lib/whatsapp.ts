import { formatMoney } from "./booking";

const ultraMsgInstanceId = process.env.ULTRAMSG_INSTANCE_ID;
const ultraMsgToken = process.env.ULTRAMSG_TOKEN;
const callMeBotKey = process.env.WHATSAPP_API_KEY;
const adminWhatsAppNumber = process.env.WHATSAPP_ADMIN_NUMBER;

function buildBookingText(data: {
  name: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  message: string;
  id: number;
  nights?: number;
  totalPrice?: number;
  currency?: string;
}): string {
  const total =
    data.totalPrice != null && data.currency
      ? formatMoney(data.totalPrice, data.currency)
      : "—";

  return [
    "🏡 *New Booking Request — Vacation Vibe Villa*",
    "",
    `*ID:* #${data.id}`,
    `*Status:* Pending confirmation`,
    `*Name:* ${data.name}`,
    `*Email:* ${data.email}`,
    `*Phone:* ${data.phone}`,
    `*Check-in:* ${data.checkIn}`,
    `*Check-out:* ${data.checkOut}`,
    `*Guests:* ${data.guests}`,
    data.nights != null ? `*Nights:* ${data.nights}` : "",
    `*Quoted total:* ${total}`,
    `*Message:* ${data.message || "None"}`,
    "",
    `Admin: https://www.vacationvibevilla.com.np/admin`,
  ]
    .filter(Boolean)
    .join("\n");
}

function normalizePhone(value: string): string {
  return value.replace(/\+/g, "").replace(/-/g, "").replace(/\s/g, "");
}

async function sendViaUltraMsg(to: string, body: string) {
  if (!ultraMsgInstanceId || !ultraMsgToken) return false;

  const url = `https://api.ultramsg.com/${ultraMsgInstanceId}/messages/chat`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      token: ultraMsgToken,
      to,
      body,
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "unknown");
    throw new Error(`UltraMsg failed: ${res.status} ${text}`);
  }
  return true;
}

async function sendViaCallMeBot(to: string, body: string) {
  if (!callMeBotKey || callMeBotKey.startsWith("YOUR_")) return false;

  const url = new URL("https://api.callmebot.com/whatsapp.php");
  url.searchParams.set("phone", to);
  url.searchParams.set("text", body);
  url.searchParams.set("apikey", callMeBotKey);

  const res = await fetch(url.toString());
  if (!res.ok) {
    const text = await res.text().catch(() => "unknown");
    throw new Error(`CallMeBot failed: ${res.status} ${text}`);
  }
  return true;
}

export async function sendWhatsAppBookingNotification(data: {
  name: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  message: string;
  id: number;
  nights?: number;
  totalPrice?: number;
  currency?: string;
}) {
  if (!adminWhatsAppNumber) {
    console.log("WhatsApp notification skipped: WHATSAPP_ADMIN_NUMBER not configured");
    return;
  }

  const to = normalizePhone(adminWhatsAppNumber);
  const body = buildBookingText(data);

  try {
    if (await sendViaUltraMsg(to, body)) return;
    if (await sendViaCallMeBot(to, body)) return;

    console.log(
      "WhatsApp notification skipped: configure ULTRAMSG_INSTANCE_ID + ULTRAMSG_TOKEN, or a valid WHATSAPP_API_KEY (CallMeBot)"
    );
  } catch (err) {
    console.error("Failed to send WhatsApp notification:", err);
    throw err;
  }
}
