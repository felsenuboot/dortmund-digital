import { runWasteReminders } from '@/lib/waste-reminders';
import { isAuthorizedCron } from '@/lib/cron-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 300;

/**
 * Evening cron — emails reminders for next-day collections. Authorised with
 * `CRON_SECRET` (fail-closed in production — see `lib/cron-auth`).
 */
export async function GET(req: Request) {
  if (!isAuthorizedCron(req)) {
    return new Response('Unauthorized', { status: 401 });
  }
  try {
    const result = await runWasteReminders();
    console.log('[cron] waste reminders:', JSON.stringify(result));
    return Response.json({ ok: true, ...result });
  } catch (err) {
    console.error('[cron] waste failed:', (err as Error).message);
    // Don't echo internal error detail to the caller.
    return Response.json({ ok: false }, { status: 500 });
  }
}
