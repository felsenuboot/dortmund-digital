import { timingSafeEqual } from 'node:crypto';
import { config } from './config';

/**
 * Authorise a Vercel-cron request.
 *
 * Fails CLOSED: when `CRON_SECRET` is unset, production denies every request
 * (previously the auth check was skipped entirely, leaving `/api/cron/*` openly
 * invokable). In development the secret is optional so local runs still work.
 *
 * Vercel injects `Authorization: Bearer <CRON_SECRET>` into scheduled cron
 * invocations whenever `CRON_SECRET` exists in the project env. The comparison is
 * constant-time to avoid leaking the secret through response timing.
 */
export function isAuthorizedCron(req: Request): boolean {
  if (!config.cronSecret) {
    // No secret configured: open only outside production (local dev/testing).
    return process.env.NODE_ENV !== 'production';
  }
  const provided = Buffer.from(req.headers.get('authorization') ?? '');
  const expected = Buffer.from(`Bearer ${config.cronSecret}`);
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}
