const ultraMsgInstanceId = process.env.ULTRAMSG_INSTANCE_ID;
const ultraMsgToken = process.env.ULTRAMSG_TOKEN;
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
}) {
  if (!ultraMsgInstanceId || !ultraMsgToken || !adminWhatsAppNumber) {
    console.log("WhatsApp notification skipped: ULTRAMSG_INSTANCE_ID, ULTRAMSG_TOKEN or WHATSAPP_ADMIN_NUMBER not configured");
    return;
  }

  const text = [
    "🔔 *New Booking Request at Vacation Vibe Villa*",
    "",
    `*Name:* ${data.name}`,
    `*Email:* ${data.email}`,
    `*Phone:* ${data.phone}`,
    `*Check-in:* ${data.checkIn}`,
    `*Check-out:* ${data.checkOut}`,
    `*Guests:* ${data.guests}`,
    `*Message:* ${data.message || "None"}`,
    "",
    `View booking in admin: https://vacationvibevilla.com.np/admin`,
  ].join("\n");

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
