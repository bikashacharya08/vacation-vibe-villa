import { formatMoney } from "./booking";

const ultraMsgInstanceId = process.env.ULTRAMSG_INSTANCE_ID;
const ultraMsgToken = process.env.ULTRAMSG_TOKEN || process.env.WHATSAPP_API_KEY;
const adminWhatsAppNumber = process.env.WHATSAPP_ADMIN_NUMBER;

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
  if (!ultraMsgInstanceId || !ultraMsgToken || !adminWhatsAppNumber) {
    console.log(
      "WhatsApp notification skipped: set ULTRAMSG_INSTANCE_ID, ULTRAMSG_TOKEN (or WHATSAPP_API_KEY), and WHATSAPP_ADMIN_NUMBER"
    );
    return;
  }

  const total =
    data.totalPrice != null && data.currency
      ? formatMoney(data.totalPrice, data.currency)
      : "—";

  const text = [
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

  const url = `https://api.ultramsg.com/${ultraMsgInstanceId}/messages/chat`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        token: ultraMsgToken,
        to: adminWhatsAppNumber.replace(/\+/g, "").replace(/-/g, ""),
        body: text,
      }),
    });

    if (!res.ok) {
      const body = await res.text().catch(() => "unknown");
      throw new Error(`UltraMsg failed: ${res.status} ${body}`);
    }
  } catch (err) {
    console.error("Failed to send WhatsApp notification:", err);
    throw err;
  }
}
