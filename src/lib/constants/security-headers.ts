/**
 * Security headers sent with every page. A full Content-Security-Policy for
 * scripts would need a nonce per request, which turns off static pages, so
 * the policy here only covers framing, forms, plugins and the base URL.
 * Vercel already sends Strict-Transport-Security (HTTPS only).
 */
export const SECURITY_HEADERS = [
  {
    key: "Content-Security-Policy",
    value:
      "frame-ancestors 'none'; form-action 'self'; base-uri 'self'; object-src 'none'",
  },
  // The older header for browsers that don't read frame-ancestors.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
];
