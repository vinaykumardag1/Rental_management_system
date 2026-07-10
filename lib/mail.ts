import nodemailer from "nodemailer";

export interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
}

export async function sendMail({
  to,
  subject,
  html,
  smtpConfig,
}: {
  to: string;
  subject: string;
  html: string;
  smtpConfig?: SmtpConfig | null;
}) {
  const host = smtpConfig?.host || process.env.SMTP_HOST;
  const port = smtpConfig?.port || Number(process.env.SMTP_PORT) || 587;
  const user = smtpConfig?.user || process.env.SMTP_USER;
  const pass = smtpConfig?.pass || process.env.SMTP_PASS;
  const from = smtpConfig?.from || process.env.SMTP_FROM || `"StayHub CRM" <noreply@stayhub.com>`;

  if (!host || !user || !pass) {
    console.warn(
      `SMTP is not configured. Email to "${to}" was skipped. Details:\nSubject: ${subject}\nConfig sources:\n- env host: ${process.env.SMTP_HOST}\n- custom host: ${smtpConfig?.host}`
    );
    return { success: false, info: "SMTP not configured" };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // true for 465, false for other ports
      auth: {
        user,
        pass,
      },
    });

    const info = await transporter.sendMail({
      from,
      to,
      subject,
      html,
    });

    console.log(`Email successfully sent to ${to}: ${info.messageId}`);
    return { success: true, info };
  } catch (error) {
    console.error(`Failed to send email to ${to}:`, error);
    return { success: false, error };
  }
}
