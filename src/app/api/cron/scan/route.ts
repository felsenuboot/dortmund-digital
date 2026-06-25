import { runScan } from '@/lib/alerts';
import { isAuthorizedCron } from '@/lib/cron-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

/**
 * Daily scan, triggered by Vercel Cron. Authorised with `CRON_SECRET`
 * (fail-closed in production — see `lib/cron-auth`). Configure the schedule in
 * `vercel.json` when enabling the e-mail features (see README).
 */
export async function GET(req: Request) {
  if (!isAuthorizedCron(req)) {
    return new Response('Unauthorized', { status: 401 });
  }

  try {
    const result = await runScan();
    console.log('[cron] scan complete:', JSON.stringify(result));
    return Response.json({ ok: true, ...result });
  } catch (err) {
    console.error('[cron] scan failed:', (err as Error).message);
    // Don't echo internal error detail to the caller.
    return Response.json({ ok: false }, { status: 500 });
  }
}
