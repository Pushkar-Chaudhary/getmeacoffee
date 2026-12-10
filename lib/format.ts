/**
 * Nepali currency & formatting utilities.
 * All amounts in the system are integer NPR (or paisa where gateway requires).
 */

/**
 * Formats an integer using Nepali / South Asian digit grouping (e.g. 1,25,000).
 */
function formatNepaliGrouping(integerAmount: number): string {
  const sign = integerAmount < 0 ? "-" : "";
  const digits = Math.abs(integerAmount).toString();
  if (digits.length <= 3) {
    return `${sign}${digits}`;
  }
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3);
  const groupedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return `${sign}${groupedRest},${lastThree}`;
}

export function formatNpr(amountNpr: number, options?: { compact?: boolean }): string {
  const safeAmount = Number.isFinite(amountNpr) ? Math.round(amountNpr) : 0;

  if (options?.compact && safeAmount >= 100000) {
    const lakhs = safeAmount / 100000;
    return `NPR ${lakhs.toFixed(1).replace(/\.0$/, "")}L`;
  }

  return `NPR ${formatNepaliGrouping(safeAmount)}`;
}

export function formatNprShort(amountNpr: number): string {
  const safeAmount = Number.isFinite(amountNpr) ? Math.round(amountNpr) : 0;
  return `Rs. ${formatNepaliGrouping(safeAmount)}`;
}

export function formatDateNp(dateInput: Date | string | number): string {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("en-NP", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatDateTimeNp(dateInput: Date | string | number): string {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("en-NP", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export const RESERVED_USERNAMES = new Set([
  "admin",
  "api",
  "auth",
  "login",
  "signup",
  "register",
  "logout",
  "forgot-password",
  "reset-password",
  "verify-email",
  "dashboard",
  "settings",
  "profile",
  "creators",
  "projects",
  "about",
  "donate",
  "payment",
  "payments",
  "checkout",
  "privacy",
  "terms",
  "support",
  "help",
  "esewa",
  "khalti",
  "fonepay",
  "connectips",
  "_next",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidUsernameFormat(username: string): boolean {
  if (username.length < 3 || username.length > 30) {
    return false;
  }
  if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(username)) {
    return false;
  }
  if (username.includes("--")) {
    return false;
  }
  return !RESERVED_USERNAMES.has(username);
}
