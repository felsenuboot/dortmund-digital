import { NextResponse } from 'next/server';
import { getWasteProvider } from '@/lib/providers/waste';
import { city } from '@/config/city';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  if (!city.sources.waste.enabled) {
    return NextResponse.json({ error: `Diese Funktion ist für ${city.name} nicht verfügbar.` }, { status: 404 });
  }
  const url = new URL(req.url);
  const strasse = (url.searchParams.get('strasse') ?? '').slice(0, 80).trim();
  const hnr = (url.searchParams.get('hnr') ?? '').slice(0, 10).trim();
  if (!strasse) return NextResponse.json({ error: 'Bitte gib eine Straße an.' }, { status: 400 });

  const result = await getWasteProvider().getPickups(strasse, hnr);
  return NextResponse.json(result);
}
