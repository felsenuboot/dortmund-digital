/**
 * Same-origin guard for state-changing POST routes.
 *
 * Blocks cross-site request forgery / drive-by abuse of the subscribe endpoints:
 * a JSON `Content-Type` already forces a CORS preflight cross-origin (which these
 * routes never approve), and browsers always send `Origin`/`Sec-Fetch-Site` on
 * cross-site POSTs. Our own forms send same-origin `application/json`, so the
 * legitimate happy path is unaffected. Requests without an `Origin` header (e.g.
 * non-browser tools) are allowed through — they are not the CSRF threat model.
 */
export function isSameOriginJson(req: Request): boolean {
  const contentType = req.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) return false;

  const fetchSite = req.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite !== 'same-origin') return false;

  const origin = req.headers.get('origin');
  if (origin) {
    try {
      if (new URL(origin).host !== req.headers.get('host')) return false;
    } catch {
      return false;
    }
  }
  return true;
}
