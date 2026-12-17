import "server-only";
import nodemailer from "nodemailer";
import { getAppUrl, getEnv, getGmailCredentials, isGmailConfigured } from "./env";
import { formatNpr } from "./format";

interface SendMailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderBrandedEmailLayout(params: {
  eyebrow: string;
  heading: string;
  bodyHtml: string;
  otpCode?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote: string;
}): string {
  const otpBlock = params.otpCode
    ? `<div style="margin:24px 0;padding:18px 20px;background:#FAF8F4;border:1px solid #E9E3DC;border-radius:10px;text-align:center;">
         <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#81766E;">
           Your 6-digit verification code
         </p>
         <p style="margin:0;font-family:monospace;font-size:30px;font-weight:700;letter-spacing:0.25em;color:#563B2E;">
           ${escapeHtml(params.otpCode)}
         </p>
       </div>`
    : "";

  const ctaBlock =
    params.ctaLabel && params.ctaUrl
      ? `<p style="margin:24px 0;">
           <a href="${escapeHtml(params.ctaUrl)}" style="background:#563B2E;color:#FFFFFF;padding:12px 22px;border-radius:8px;text-decoration:none;display:inline-block;font-weight:600;font-size:14px;">
             ${escapeHtml(params.ctaLabel)}
           </a>
         </p>`
      : "";

  return `
    <div style="background:#FAF8F4;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#29231F;">
      <div style="max-width:540px;margin:0 auto;background:#FFFFFF;border:1px solid #E9E3DC;border-radius:12px;padding:32px;">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#A67C5B;font-weight:700;">
          SAJILO — GET ME A COFFEE · ${escapeHtml(params.eyebrow)}
        </p>
        <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#29231F;">
          ${escapeHtml(params.heading)}
        </h1>
        <div style="font-size:14px;line-height:1.65;color:#29231F;">
          ${params.bodyHtml}
        </div>
        ${otpBlock}
        ${ctaBlock}
        <hr style="border:none;border-top:1px solid #E9E3DC;margin:24px 0 16px;" />
        <p style="margin:0;font-size:12px;line-height:1.5;color:#81766E;">
          ${escapeHtml(params.footerNote)}
        </p>
      </div>
    </div>
  `;
}

export async function sendGmailMessage(
  options: SendMailOptions
): Promise<{ delivered: boolean; mode: "gmail-smtp" | "unconfigured" }> {
  const env = getEnv();
  if (!isGmailConfigured()) {
    console.error(
      `[gmail-smtp] GMAIL_USER and GMAIL_APP_PASSWORD are not configured (${env.NODE_ENV}). Email to ${options.to} was not sent.`
    );
    return { delivered: false, mode: "unconfigured" };
  }

  const creds = getGmailCredentials();
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: creds.user,
      pass: creds.appPassword,
    },
  });

  await transporter.sendMail({
    from: creds.from,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: options.html,
  });

  return { delivered: true, mode: "gmail-smtp" };
}

export async function sendVerificationOtpEmail(
  email: string,
  name: string,
  otpCode: string
) {
  return sendGmailMessage({
    to: email,
    subject: `${otpCode} is your GetMeChiya verification code`,
    text: `Namaste ${name},\n\nYour GetMeChiya email verification code is: ${otpCode}\n\nThis code expires in 5 minutes and can only be used once.\n`,
    html: renderBrandedEmailLayout({
      eyebrow: "Email Verification",
      heading: "Verify your email address",
      bodyHtml: `<p>Namaste ${escapeHtml(name)},</p><p>Enter the 6-digit code below on GetMeChiya to verify your Gmail address and activate your creator account.</p>`,
      otpCode,
      footerNote:
        "This code expires in 5 minutes and is single-use. Never share this code with anyone.",
    }),
  });
}

export async function sendGoogleWelcomeEmail(email: string, name: string) {
  return sendGmailMessage({
    to: email,
    subject: "Welcome to GetMeChiya",
    text: `Namaste ${name},\n\nWelcome to GetMeChiya! We're glad you're here. Discover Nepali creators, or set up your own page and share your work with the community.\n\nSee you at the counter,\nThe GetMeChiya team\n`,
    html: renderBrandedEmailLayout({
      eyebrow: "Welcome",
      heading: "Welcome to GetMeChiya",
      bodyHtml: `<p>Namaste ${escapeHtml(name)},</p><p>We're glad you're here. Discover Nepali creators, or set up your own page and share your work with the community.</p>`,
      ctaLabel: "Discover creators",
      ctaUrl: `${getAppUrl()}/creators`,
      footerNote: "A little chiya, a lot of good company. Made with care in Nepal.",
    }),
  });
}

export async function sendPasswordResetOtpEmail(
  email: string,
  name: string,
  otpCode: string
) {
  return sendGmailMessage({
    to: email,
    subject: `${otpCode} is your GetMeChiya password reset code`,
    text: `Namaste ${name},\n\nYour GetMeChiya password reset code is: ${otpCode}\n\nThis code expires in 5 minutes and can only be used once.\n`,
    html: renderBrandedEmailLayout({
      eyebrow: "Password Reset",
      heading: "Reset your password",
      bodyHtml: `<p>Namaste ${escapeHtml(name)},</p><p>Use the 6-digit verification code below to reset your GetMeChiya password.</p>`,
      otpCode,
      footerNote:
        "This code expires in 5 minutes and is single-use. If you did not request a password reset, you can safely ignore this email.",
    }),
  });
}

export async function sendSecurityNotificationEmail(
  email: string,
  name: string,
  eventTitle: string,
  eventDetail: string
) {
  return sendGmailMessage({
    to: email,
    subject: `Security alert: ${eventTitle} — GetMeChiya`,
    text: `Namaste ${name},\n\n${eventTitle}\n${eventDetail}\n\nIf you did not make this change, reset your password immediately.\n`,
    html: renderBrandedEmailLayout({
      eyebrow: "Account Security",
      heading: eventTitle,
      bodyHtml: `<p>Namaste ${escapeHtml(name)},</p><p>${escapeHtml(eventDetail)}</p><p>If you do not recognize this activity, please reset your password immediately.</p>`,
      ctaLabel: "Account Settings",
      ctaUrl: `${getAppUrl()}/dashboard/settings`,
      footerNote: "Sent by GetMeChiya security monitoring.",
    }),
  });
}

export async function sendDonationVerifiedEmails(params: {
  creatorEmail: string;
  creatorName: string;
  creatorUsername: string;
  supporterName: string;
  amountNpr: number;
  transactionRef: string;
  message?: string;
}) {
  const amountFormatted = formatNpr(params.amountNpr);
  await sendGmailMessage({
    to: params.creatorEmail,
    subject: `Verified ${amountFormatted} support recorded on GetMeChiya`,
    text: `Namaste ${params.creatorName},\n\nYou marked ${amountFormatted} from ${params.supporterName} (eSewa Ref: ${params.transactionRef}) as VERIFIED.\n`,
    html: renderBrandedEmailLayout({
      eyebrow: "Donation Verified",
      heading: `Verified ${amountFormatted} donation`,
      bodyHtml: `<p>Namaste ${escapeHtml(params.creatorName)},</p><p>You verified a contribution of <strong>${escapeHtml(amountFormatted)}</strong> from <strong>${escapeHtml(params.supporterName)}</strong> (eSewa Ref: <code>${escapeHtml(params.transactionRef)}</code>).</p>${params.message ? `<blockquote style="margin:16px 0;padding:12px 16px;background:#FAF8F4;border-left:3px solid #A67C5B;">${escapeHtml(params.message)}</blockquote>` : ""}`,
      ctaLabel: "View Dashboard",
      ctaUrl: `${getAppUrl()}/dashboard/contributions`,
      footerNote: `Public page: /creator/${params.creatorUsername}`,
    }),
  }).catch(() => {});
}
