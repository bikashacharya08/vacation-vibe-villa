import { Resend } from "resend";
import { formatMoney } from "./booking";
import { escapeHtml } from "./html";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const fromEmail = process.env.FROM_EMAIL || "noreply@vacationvibevilla.com.np";
const ownerEmail = process.env.OWNER_EMAIL;
const siteName = "Vacation Vibe Villa";

const villaAddress = process.env.VILLA_ADDRESS || "06 Bacchauli Road, Ratnanagar 44204";
const villaMapsLink =
  process.env.VILLA_MAPS_LINK ||
  "https://www.google.com/maps/search/?api=1&query=06+Bacchauli+Road%2C+Ratnanagar+44204";
const villaWifiSsid = process.env.VILLA_WIFI_SSID || "";
const villaWifiPassword = process.env.VILLA_WIFI_PASSWORD || "";
const villaPhone = process.env.VILLA_PHONE || "+977-9865345753";
const villaWhatsAppPhone = process.env.VILLA_WHATSAPP_PHONE || "+977-9713992974";
const villaEntryNotes =
  process.env.VILLA_ENTRY_NOTES ||
  `You will arrive right in front of our house, just 3 minutes before the Sauraha bus park, on the main tourist road. If you're on a tourist coach, simply call us at ${villaPhone} or tell the driver to drop you near "Gauri Gai Chowk," which is between street no. 6 and 7. Our location is just a short walk from there. You can also find us on Google by searching "Vacation Vibe Villa" for our exact location. If you're coming by car, follow the main road into Sauraha; we're easy to find, and free parking is available on-site.`;

type BookingEmailData = {
  name: string;
  email: string;
  phone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  message: string;
  nights?: number;
  totalPrice?: number;
  currency?: string;
  nightlyRate?: number;
  cleaningFee?: number;
  bankName?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
  bankBranch?: string;
  bankSwift?: string;
  paymentInstructions?: string;
  bookingId?: number;
};

function priceLines(data: BookingEmailData): string {
  if (data.totalPrice == null || !data.currency) return "";
  const total = formatMoney(data.totalPrice, data.currency);
  const nights = data.nights ?? "—";
  return `Nights: ${nights}\nQuoted total: ${total}`;
}

function bankLines(data: BookingEmailData): string {
  const parts: string[] = [];
  if (data.bankName) parts.push(`Bank: ${data.bankName}`);
  if (data.bankAccountName) parts.push(`Account name: ${data.bankAccountName}`);
  if (data.bankAccountNumber) parts.push(`Account number: ${data.bankAccountNumber}`);
  if (data.bankBranch) parts.push(`Branch: ${data.bankBranch}`);
  if (data.bankSwift) parts.push(`SWIFT: ${data.bankSwift}`);
  if (data.paymentInstructions) parts.push(`\n${data.paymentInstructions}`);
  return parts.join("\n");
}

function bankHtml(data: BookingEmailData): string {
  const rows: string[] = [];
  if (data.bankName)
    rows.push(
      `<tr><td style="padding: 8px 0; font-weight: bold;">Bank:</td><td style="padding: 8px 0;">${escapeHtml(data.bankName)}</td></tr>`
    );
  if (data.bankAccountName)
    rows.push(
      `<tr><td style="padding: 8px 0; font-weight: bold;">Account name:</td><td style="padding: 8px 0;">${escapeHtml(data.bankAccountName)}</td></tr>`
    );
  if (data.bankAccountNumber)
    rows.push(
      `<tr><td style="padding: 8px 0; font-weight: bold;">Account number:</td><td style="padding: 8px 0;">${escapeHtml(data.bankAccountNumber)}</td></tr>`
    );
  if (data.bankBranch)
    rows.push(
      `<tr><td style="padding: 8px 0; font-weight: bold;">Branch:</td><td style="padding: 8px 0;">${escapeHtml(data.bankBranch)}</td></tr>`
    );
  if (data.bankSwift)
    rows.push(
      `<tr><td style="padding: 8px 0; font-weight: bold;">SWIFT:</td><td style="padding: 8px 0;">${escapeHtml(data.bankSwift)}</td></tr>`
    );
  if (!rows.length && !data.paymentInstructions) return "";
  return `
    <h3 style="margin-top: 24px; font-size: 16px; color: #2c2c2c;">Bank Transfer Details</h3>
    <table style="width: 100%; border-collapse: collapse;">${rows.join("")}</table>
    ${
      data.paymentInstructions
        ? `<p style="margin-top: 12px;">${escapeHtml(data.paymentInstructions)}</p>`
        : ""
    }
  `;
}

function wifiSectionHtml(): string {
  if (!villaWifiSsid || !villaWifiPassword) return "";
  return `
      <h3 style="margin-top: 24px; font-size: 16px; color: #2c2c2c;">WiFi</h3>
      <p><strong>Network name (SSID):</strong> ${escapeHtml(villaWifiSsid)}</p>
      <p><strong>Password:</strong> ${escapeHtml(villaWifiPassword)}</p>
  `;
}

function wifiSectionText(): string {
  if (!villaWifiSsid || !villaWifiPassword) return "";
  return `
WiFi:
Network name (SSID): ${villaWifiSsid}
Password: ${villaWifiPassword}
`;
}

export async function sendBookingNotification(data: BookingEmailData) {
  if (!resend || !ownerEmail) {
    console.log("Email skipped: RESEND_API_KEY or OWNER_EMAIL not configured");
    return;
  }

  const total =
    data.totalPrice != null && data.currency
      ? formatMoney(data.totalPrice, data.currency)
      : "—";

  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safePhone = escapeHtml(data.phone);
  const safeMessage = escapeHtml(data.message || "None");

  const subject = `New booking request from ${data.name}${data.bookingId ? ` #${data.bookingId}` : ""}`;
  const text = `
New booking request at ${siteName}

Status: Pending confirmation
Name: ${data.name}
Email: ${data.email}
Phone: ${data.phone}
Check-in: ${data.checkIn}
Check-out: ${data.checkOut}
Guests: ${data.guests}
${priceLines(data)}
Message: ${data.message || "None"}

Please confirm or decline in the admin panel.
  `.trim();

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #2c2c2c;">
      <h2 style="color: #c9a96e;">New Booking Request</h2>
      <p>A guest requested dates at ${siteName}. Status is <strong>pending</strong> until you confirm in admin.</p>
      <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
        <tr><td style="padding: 8px 0; font-weight: bold;">Name:</td><td style="padding: 8px 0;">${safeName}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: bold;">Email:</td><td style="padding: 8px 0;">${safeEmail}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: bold;">Phone:</td><td style="padding: 8px 0;">${safePhone}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: bold;">Check-in:</td><td style="padding: 8px 0;">${escapeHtml(data.checkIn)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: bold;">Check-out:</td><td style="padding: 8px 0;">${escapeHtml(data.checkOut)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: bold;">Guests:</td><td style="padding: 8px 0;">${data.guests}</td></tr>
        ${data.nights != null ? `<tr><td style="padding: 8px 0; font-weight: bold;">Nights:</td><td style="padding: 8px 0;">${data.nights}</td></tr>` : ""}
        <tr><td style="padding: 8px 0; font-weight: bold;">Quoted total:</td><td style="padding: 8px 0;">${escapeHtml(total)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: bold;">Status:</td><td style="padding: 8px 0;">Pending confirmation</td></tr>
        <tr><td style="padding: 8px 0; font-weight: bold;">Message:</td><td style="padding: 8px 0;">${safeMessage}</td></tr>
      </table>
      <p style="margin-top: 24px; font-size: 14px; color: #6b6b6b;">Reply to this email to contact the guest directly.</p>
    </div>
  `;

  await resend.emails.send({
    from: `${siteName} <${fromEmail}>`,
    to: ownerEmail,
    replyTo: data.email.includes("@") ? data.email : undefined,
    subject,
    text,
    html,
  });
}

export async function sendBookingConfirmation(data: BookingEmailData) {
  if (!resend || !data.email || !data.email.includes("@") || data.email === "—") {
    console.log("Confirmation email skipped: RESEND_API_KEY or guest email not available");
    return;
  }

  const total =
    data.totalPrice != null && data.currency
      ? formatMoney(data.totalPrice, data.currency)
      : "—";
  const bank = bankLines(data);
  const safeName = escapeHtml(data.name);

  const subject = `We received your request — ${siteName}`;
  const text = `
Dear ${data.name},

Thank you for your booking request at ${siteName}.

Your request is pending — we will confirm availability and contact you shortly on the number you provided.

Request details:
${data.bookingId ? `Request ID: #${data.bookingId}\n` : ""}Name: ${data.name}
Email: ${data.email}
Phone: ${data.phone}
Check-in: ${data.checkIn}
Check-out: ${data.checkOut}
Guests: ${data.guests}
${priceLines(data)}
Special requests: ${data.message || "None"}

${bank ? `If confirmed, payment details:\n${bank}\n` : ""}
Questions? WhatsApp us at ${villaWhatsAppPhone}.

Warm regards,
${siteName} Team
  `.trim();

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #2c2c2c;">
      <h2 style="color: #c9a96e;">Request received</h2>
      <p>Dear ${safeName},</p>
      <p>Thank you for your booking request at ${siteName}. Your request is <strong>pending confirmation</strong> — we will check availability and contact you shortly.</p>
      <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
        ${data.bookingId ? `<tr><td style="padding: 8px 0; font-weight: bold;">Request ID:</td><td style="padding: 8px 0;">#${data.bookingId}</td></tr>` : ""}
        <tr><td style="padding: 8px 0; font-weight: bold;">Check-in:</td><td style="padding: 8px 0;">${escapeHtml(data.checkIn)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: bold;">Check-out:</td><td style="padding: 8px 0;">${escapeHtml(data.checkOut)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: bold;">Guests:</td><td style="padding: 8px 0;">${data.guests}</td></tr>
        ${data.nights != null ? `<tr><td style="padding: 8px 0; font-weight: bold;">Nights:</td><td style="padding: 8px 0;">${data.nights}</td></tr>` : ""}
        <tr><td style="padding: 8px 0; font-weight: bold;">Quoted total:</td><td style="padding: 8px 0; color: #c9a96e; font-weight: bold;">${escapeHtml(total)}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: bold;">Special requests:</td><td style="padding: 8px 0;">${escapeHtml(data.message || "None")}</td></tr>
      </table>
      ${bankHtml(data)}
      <p style="margin-top: 24px;">Questions? WhatsApp us at <a href="https://wa.me/${villaWhatsAppPhone.replace(/\+/g, "").replace(/-/g, "")}" style="color: #c9a96e;">${escapeHtml(villaWhatsAppPhone)}</a>.</p>
      <p style="margin-top: 24px; font-size: 14px; color: #6b6b6b;">Warm regards,<br/>${siteName} Team</p>
    </div>
  `;

  await resend.emails.send({
    from: `${siteName} <${fromEmail}>`,
    to: data.email,
    subject,
    text,
    html,
  });
}

export async function sendContactNotification(data: {
  firstName: string;
  lastName: string;
  email: string;
  message: string;
}) {
  if (!resend || !ownerEmail) {
    console.log("Email skipped: RESEND_API_KEY or OWNER_EMAIL not configured");
    return;
  }

  const safeFirst = escapeHtml(data.firstName);
  const safeLast = escapeHtml(data.lastName);
  const safeEmail = escapeHtml(data.email);
  const safeMessage = escapeHtml(data.message);

  const subject = `New Message from ${data.firstName} ${data.lastName}`;
  const text = `
New message at ${siteName}

Name: ${data.firstName} ${data.lastName}
Email: ${data.email}
Message: ${data.message}

Reply to this email to respond directly.
  `.trim();

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #2c2c2c;">
      <h2 style="color: #c9a96e;">New Message</h2>
      <p>You have a new message from the ${siteName} website.</p>
      <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
        <tr><td style="padding: 8px 0; font-weight: bold;">Name:</td><td style="padding: 8px 0;">${safeFirst} ${safeLast}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: bold;">Email:</td><td style="padding: 8px 0;">${safeEmail}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: bold;">Message:</td><td style="padding: 8px 0;">${safeMessage}</td></tr>
      </table>
      <p style="margin-top: 24px; font-size: 14px; color: #6b6b6b;">Reply to this email to respond directly.</p>
    </div>
  `;

  await resend.emails.send({
    from: `${siteName} <${fromEmail}>`,
    to: ownerEmail,
    replyTo: data.email,
    subject,
    text,
    html,
  });
}

export async function sendBookingStatusEmail(data: {
  name: string;
  email: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  status: "pending" | "confirmed" | "cancelled";
  totalPrice?: number;
  currency?: string;
  nights?: number;
}) {
  if (!resend || !data.email || !data.email.includes("@") || data.email === "—") {
    console.log("Status email skipped: RESEND_API_KEY or guest email not available");
    return;
  }

  const safeName = escapeHtml(data.name);
  const safeCheckIn = escapeHtml(data.checkIn);
  const safeCheckOut = escapeHtml(data.checkOut);
  const safePhone = escapeHtml(villaWhatsAppPhone);
  const safeAddress = escapeHtml(villaAddress);
  const safeEntry = escapeHtml(villaEntryNotes);
  const safeMaps = escapeHtml(villaMapsLink);

  if (data.status === "cancelled") {
    const subject = `Update on your ${siteName} booking`;
    const text = `
Dear ${data.name},

Your booking at ${siteName} has been cancelled and the dates have been released.

Booking Details:
Check-in: ${data.checkIn}
Check-out: ${data.checkOut}
Guests: ${data.guests}

Please feel free to reply to this email or contact us on WhatsApp at ${villaWhatsAppPhone} to explore alternative dates.

Warm regards,
${siteName} Team
    `.trim();

    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #2c2c2c;">
        <h2 style="color: #c9a96e;">Booking Cancelled</h2>
        <p>Dear ${safeName},</p>
        <p>Your booking at ${siteName} has been cancelled and the dates have been released.</p>
        <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
          <tr><td style="padding: 8px 0; font-weight: bold;">Check-in:</td><td style="padding: 8px 0;">${safeCheckIn}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold;">Check-out:</td><td style="padding: 8px 0;">${safeCheckOut}</td></tr>
          <tr><td style="padding: 8px 0; font-weight: bold;">Guests:</td><td style="padding: 8px 0;">${data.guests}</td></tr>
        </table>
        <p style="margin-top: 24px;">Please feel free to reply to this email or contact us on WhatsApp at <a href="https://wa.me/${villaWhatsAppPhone.replace(/\+/g, "").replace(/-/g, "")}" style="color: #c9a96e;">${safePhone}</a> to explore alternative dates.</p>
        <p style="margin-top: 24px; font-size: 14px; color: #6b6b6b;">Warm regards,<br/>${siteName} Team</p>
      </div>
    `;

    await resend.emails.send({
      from: `${siteName} <${fromEmail}>`,
      to: data.email,
      subject,
      text,
      html,
    });
    return;
  }

  if (data.status !== "confirmed") return;

  const total =
    data.totalPrice != null && data.currency
      ? formatMoney(data.totalPrice, data.currency)
      : null;
  const safeTotal = total ? escapeHtml(total) : null;

  const subject = `Your booking at ${siteName} is confirmed`;
  const text = `
Dear ${data.name},

Great news! Your booking at ${siteName} is confirmed.

Booking Details:
Check-in: ${data.checkIn}
Check-out: ${data.checkOut}
Guests: ${data.guests}
${data.nights != null ? `Nights: ${data.nights}\n` : ""}${total ? `Total: ${total}\n` : ""}
Location:
${villaAddress}
Google Maps: ${villaMapsLink}

How to find and enter the house:
${villaEntryNotes}
${wifiSectionText()}
Amenities on request:
- Washing machine
- Iron
Please let us know in advance if you would like to use any of these.

If you have any questions, reply to this email or contact us on WhatsApp at ${villaWhatsAppPhone}.

Looking forward to hosting you!

Warm regards,
${siteName} Team
  `.trim();

  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; color: #2c2c2c;">
      <h2 style="color: #c9a96e;">Booking Confirmed</h2>
      <p>Dear ${safeName},</p>
      <p>Great news! Your booking at ${siteName} is confirmed.</p>

      <h3 style="margin-top: 24px; font-size: 16px; color: #2c2c2c;">Booking Details</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr><td style="padding: 8px 0; font-weight: bold;">Check-in:</td><td style="padding: 8px 0;">${safeCheckIn}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: bold;">Check-out:</td><td style="padding: 8px 0;">${safeCheckOut}</td></tr>
        <tr><td style="padding: 8px 0; font-weight: bold;">Guests:</td><td style="padding: 8px 0;">${data.guests}</td></tr>
        ${data.nights != null ? `<tr><td style="padding: 8px 0; font-weight: bold;">Nights:</td><td style="padding: 8px 0;">${data.nights}</td></tr>` : ""}
        ${safeTotal ? `<tr><td style="padding: 8px 0; font-weight: bold;">Total:</td><td style="padding: 8px 0;">${safeTotal}</td></tr>` : ""}
      </table>

      <h3 style="margin-top: 24px; font-size: 16px; color: #2c2c2c;">Location</h3>
      <p>${safeAddress}</p>
      <p><a href="${safeMaps}" style="color: #c9a96e;">View on Google Maps</a></p>

      <h3 style="margin-top: 24px; font-size: 16px; color: #2c2c2c;">How to find and enter the house</h3>
      <p style="white-space: pre-line;">${safeEntry}</p>

      ${wifiSectionHtml()}

      <h3 style="margin-top: 24px; font-size: 16px; color: #2c2c2c;">Amenities available on request</h3>
      <ul>
        <li>Washing machine</li>
        <li>Iron</li>
      </ul>
      <p>Please reply to this email or message us on WhatsApp if you would like to use any of these.</p>

      <p style="margin-top: 24px;">If you have any questions, reply to this email or contact us on WhatsApp at <a href="https://wa.me/${villaWhatsAppPhone.replace(/\+/g, "").replace(/-/g, "")}" style="color: #c9a96e;">${safePhone}</a>.</p>
      <p style="margin-top: 24px; font-size: 14px; color: #6b6b6b;">Looking forward to hosting you!<br/>${siteName} Team</p>
    </div>
  `;

  await resend.emails.send({
    from: `${siteName} <${fromEmail}>`,
    to: data.email,
    subject,
    text,
    html,
  });
}
