import { createHmac } from "node:crypto";

/**
 * The visitor's IP address as Vercel saw it. Vercel sets these headers itself
 * and replaces any a visitor sends, so they can't be faked from outside.
 */
export function clientIp(headers: Headers): string | null {
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  const first = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return first || null;
}

/**
 * A keyed hash of the IP address: the same visitor always gets the same id,
 * but without the secret the id can't be turned back into the address (a
 * plain hash could, by trying every address).
 */
export function visitorId(ip: string, secret: string): string {
  return createHmac("sha256", secret).update(ip).digest("base64url");
}
