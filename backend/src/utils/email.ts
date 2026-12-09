import nodemailer from "nodemailer";

interface ConfirmationEmailInput {
  to: string;
  eventName: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  mode: "online" | "offline";
  venue: string;
  organizer: string;
  contactEmail: string;
  ticketCategoryName: string;
  registrationId: string;
  confirmationUrl: string;
}

function isSmtpConfigured(): boolean {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) return false;
  if (user === "your-smtp-username" || pass === "your-smtp-password") {
    return false;
  }
  return true;
}

export async function sendRegistrationConfirmationEmail(
  input: ConfirmationEmailInput
): Promise<boolean> {
  if (!input.to || !isSmtpConfigured()) {
    console.warn(
      `SMTP not configured; skipping confirmation email to ${input.to} for ${input.registrationId}.`
    );
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 2525,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const from =
    process.env.SMTP_FROM || `"Gatherly Events" <${process.env.SMTP_USER}>`;
  const locationText =
    input.mode === "online"
      ? input.venue || "Online event (details shared by organizer)"
      : input.venue || "Venue TBD";

  const text = [
    `Your registration for ${input.eventName} is confirmed!`,
    "",
    `Registration ID: ${input.registrationId}`,
    `Ticket Category: ${input.ticketCategoryName} (Free)`,
    `Date: ${input.eventDate}`,
    `Time: ${input.startTime} - ${input.endTime}`,
    `Location: ${locationText}`,
    `Organizer: ${input.organizer} (${input.contactEmail})`,
    "",
    `View confirmation: ${input.confirmationUrl}`,
  ].join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; color: #0f172a; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #dbe4e8; border-radius: 12px;">
      <p style="color: #0d9488; font-weight: 700; font-size: 13px; margin: 0 0 8px;">REGISTRATION CONFIRMED</p>
      <h1 style="font-size: 22px; margin: 0 0 12px;">${input.eventName}</h1>
      <p style="font-size: 14px; color: #475569; margin: 0 0 20px;">
        Thank you for registering. Keep your registration ID handy for event check-in.
      </p>
      <div style="background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 10px; padding: 14px 16px; margin-bottom: 20px;">
        <div style="font-size: 12px; color: #0f766e; font-weight: 600;">Registration ID</div>
        <div style="font-size: 20px; font-weight: 700; font-family: monospace; color: #0f172a; margin-top: 4px;">${input.registrationId}</div>
      </div>
      <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
        <tr><td style="padding: 6px 0; color: #64748b;">Ticket</td><td style="padding: 6px 0; font-weight: 600;">${input.ticketCategoryName} (Free)</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Date</td><td style="padding: 6px 0; font-weight: 600;">${input.eventDate}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Time</td><td style="padding: 6px 0; font-weight: 600;">${input.startTime} – ${input.endTime}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Location</td><td style="padding: 6px 0; font-weight: 600;">${locationText}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748b;">Organizer</td><td style="padding: 6px 0;">${input.organizer} (${input.contactEmail})</td></tr>
      </table>
      <p style="margin: 24px 0 0;">
        <a href="${input.confirmationUrl}" style="display: inline-block; background: #0d9488; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 10px 18px; border-radius: 8px;">View confirmation pass</a>
      </p>
    </div>
  `;

  await transporter.sendMail({
    from,
    to: input.to,
    subject: `Registration confirmed: ${input.eventName} (${input.registrationId})`,
    text,
    html,
  });

  return true;
}
