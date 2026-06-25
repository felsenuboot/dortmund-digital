import type { NextConfig } from 'next';

/**
 * Content-Security-Policy.
 *
 * `script-src` intentionally allows `'unsafe-inline'`: Next.js streams ~13 inline
 * bootstrap/flight scripts per page and this app sets a static no-flash theme
 * script in `layout.tsx`; a hash- or nonce-free strict policy would block them.
 * There is deliberately NO `'unsafe-eval'` — the production client bundle contains
 * no `eval()` / `new Function()` (verified), so script execution is still limited
 * to bundled + inline code from this origin. Every OTHER directive is locked down.
 *
 * Future upgrade path to a strict nonce-based `script-src`: move CSP generation
 * into a Next 16 `proxy.ts` that emits a per-request nonce and thread that nonce
 * onto the theme `<script nonce=…>`. Not done here — for a one-inline-script app
 * the extra per-request dynamic rendering and maintenance isn't worth it.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  // React `style={{…}}` attributes and KERN UI rely on inline styles (no script risk).
  "style-src 'self' 'unsafe-inline'",
  // KERN renders its icons as inline `data:image/svg+xml` URLs.
  "img-src 'self' data:",
  "font-src 'self'",
  // Every client-side fetch targets same-origin `/api/*`; upstreams are server-side only.
  "connect-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  'upgrade-insecure-requests',
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    // `geolocation=(self)` — the Müll-Wecker uses the browser location API on this
    // origin. Everything else is denied.
    value: 'geolocation=(self), camera=(), microphone=(), payment=(), usb=(), interest-cohort=()',
  },
  // HSTS kept in code so it is reviewable/version-controlled. `preload` is omitted
  // on purpose — submitting to the HSTS preload list is a deliberate, hard-to-undo
  // step. If you also set HSTS in the Vercel dashboard, remove it there so this is
  // the single source of truth.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
];

const nextConfig: NextConfig = {
  // cheerio is a server-only dependency; keep it out of any client bundle.
  serverExternalPackages: ['cheerio', 'postgres'],
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
};

export default nextConfig;
