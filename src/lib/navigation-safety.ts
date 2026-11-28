const INTERNAL_ORIGIN = "https://internal.invalid";
const CHECKOUT_ORIGINS = new Set([
  "https://checkout.paystack.com",
  "https://checkout.flutterwave.com",
]);
const TELEGRAM_ORIGINS = new Set(["https://t.me", "https://telegram.me"]);

export function loginDestination(value: string | null): string {
  if (!value?.startsWith("/") || value.startsWith("//") || /[\\\s\p{Cc}]/u.test(value)) {
    return "/dashboard";
  }
  const url = new URL(value, INTERNAL_ORIGIN);
  if (url.origin !== INTERNAL_ORIGIN || !/^\/(dashboard|admin)(\/|$)/.test(url.pathname)) {
    return "/dashboard";
  }
  return url.pathname + url.search + url.hash;
}

export function httpsDestination(value: unknown, allowedOrigins?: ReadonlySet<string>): string | null {
  if (typeof value !== "string") return null;
  const address = value.trim();
  if (!/^https:\/\//i.test(address) || /[\\\s\p{Cc}]/u.test(address)) return null;

  try {
    const url = new URL(address);
    if (url.protocol !== "https:" || url.username || url.password ||
        (allowedOrigins && !allowedOrigins.has(url.origin))) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

export function checkoutDestination(value: unknown): string | null {
  return httpsDestination(value, CHECKOUT_ORIGINS);
}

export function telegramDestination(value: unknown): string | null {
  return httpsDestination(value, TELEGRAM_ORIGINS);
}
