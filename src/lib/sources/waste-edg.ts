/**
 * Müll-Wecker data source: EDG (Entsorgung Dortmund GmbH) Abfallkalender.
 *
 * EDG's customer portal (kundenportal.edg.de) is backed by "Athos", a stateful
 * Java servlet product (com.athos) that drives an address wizard via
 * JSESSIONID + a page's worth of hidden form fields echoed back on every
 * request. Flow (verified 2026-07-04):
 *   0. GET  WasteManagementServlet?SubmitAction=wasteDisposalServices
 *        → Set-Cookie: JSESSIONID + an HTML form with ~20 hidden inputs.
 *   1. POST WasteManagementServlet  SubmitAction=CITYCHANGED, Ort=<first
 *        letter of the street>            → JSON list of streets for that letter.
 *   2. POST WasteManagementServlet  SubmitAction=STREETCHANGED, Strasse=<exact
 *        street from step 1>              → JSON list of house numbers.
 *   3. POST WasteManagementServlet  SubmitAction=forward (multipart), Ort/
 *        Strasse/Hausnummer chosen        → results HTML containing the AboID
 *        *and* StandortID (both required — see step 4).
 *   4. GET  WasteManagementServiceServlet?SubmitAction=sync&StandortID=…&AboID=…
 *        &Fra=P;R;B;W                     → the actual ICS, stateless (no
 *        cookies), rolling ~4-week window. AboID alone 200s but returns a soft
 *        XML error ("Es ist ein technischer Fehler aufgetreten") — StandortID
 *        must be included too.
 *
 * Verified addresses: Ährenweg 1 (all 4 fractions); Friedensplatz 1, 44135 →
 * AboID 1506296 (Restabfall+Wertstoffe only); Fasanenweg 6, 44269 → AboID 1506297.
 */
import * as cheerio from 'cheerio';
import { sourceUserAgent } from '../../config/city';
import type { Pickup, WasteResult } from './waste-types';

const BASE = 'https://kundenportal.edg.de/WasteManagementDortmund';
const SERVLET = `${BASE}/WasteManagementServlet`;
const SERVICE_SERVLET = `${BASE}/WasteManagementServiceServlet`;
const UA = sourceUserAgent;
const TIMEOUT_MS = 15_000;
// The stateless ICS endpoint self-declares a rolling refresh; 6h keeps us well
// inside that window without hammering EDG on every dashboard load.
const ICS_REVALIDATE_SECONDS = 6 * 60 * 60;

interface Session {
  cookie: string;
  jsessionid: string;
}

interface AthosResponse {
  Response?: { values?: Array<{ name: string; items?: Array<{ item: string }> }> };
}

function captureCookie(res: Response, sess: Session): void {
  for (const c of res.headers.getSetCookie?.() ?? []) {
    const pair = c.split(';')[0] ?? '';
    if (pair.startsWith('JSESSIONID=')) {
      sess.cookie = pair;
      sess.jsessionid = pair.slice('JSESSIONID='.length);
    }
  }
}

function athosHeaders(sess: Session, extra: Record<string, string> = {}): Record<string, string> {
  return { 'User-Agent': UA, ...(sess.cookie ? { Cookie: sess.cookie } : {}), ...extra };
}

/** Generic hidden-input scrape — the wizard's hidden fields must be echoed
 *  verbatim on every later request (SessionId is overwritten with the live
 *  JSESSIONID; the rest — BuildNumber, PageName, ID, ... — travels as-is). */
function parseHiddenFields(html: string): Record<string, string> {
  const $ = cheerio.load(html);
  const fields: Record<string, string> = {};
  $('input[type="hidden"]').each((_, el) => {
    const name = $(el).attr('name');
    if (name) fields[name] = $(el).attr('value') ?? '';
  });
  return fields;
}

/** Athos parses its AJAX body as raw `k=v&k=v` pairs, NOT
 *  `application/x-www-form-urlencoded` — only a literal `&`/`=` *inside* a
 *  value is escaped (to %26/%3D); umlauts and spaces go out as plain UTF-8
 *  bytes. Running this through URLSearchParams/encodeURIComponent would
 *  percent-encode everything and the servlet would fail to match the street. */
function encodeAthosBody(fields: Record<string, string>): string {
  return Object.entries(fields)
    .map(([k, v]) => `${k}=${v.replace(/&/g, '%26').replace(/=/g, '%3D')}`)
    .join('&');
}

async function fetchWizardStart(sess: Session): Promise<Record<string, string>> {
  const res = await fetch(`${SERVLET}?SubmitAction=wasteDisposalServices&InFrameMode=TRUE`, {
    headers: athosHeaders(sess),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  captureCookie(res, sess);
  return parseHiddenFields(await res.text());
}

async function postAthos(sess: Session, fields: Record<string, string>): Promise<AthosResponse> {
  const res = await fetch(SERVLET, {
    method: 'POST',
    headers: athosHeaders(sess, { 'Content-Type': 'text/plain;charset=UTF-8' }),
    body: encodeAthosBody(fields),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  captureCookie(res, sess);
  return (await res.json()) as AthosResponse;
}

function athosItems(json: AthosResponse, name: string): string[] {
  return json.Response?.values?.find((v) => v.name === name)?.items?.map((i) => i.item) ?? [];
}

async function fetchStreets(sess: Session, hidden: Record<string, string>, letter: string): Promise<string[]> {
  const json = await postAthos(sess, {
    ...hidden,
    SubmitAction: 'CITYCHANGED',
    Ajax: 'TRUE',
    AjaxOnPage: 'false',
    Ort: letter,
    Strasse: '',
    Hausnummer: '',
    SessionId: sess.jsessionid,
  });
  return athosItems(json, 'Strasse');
}

async function fetchHouseNumbers(
  sess: Session,
  hidden: Record<string, string>,
  letter: string,
  street: string,
): Promise<string[]> {
  const json = await postAthos(sess, {
    ...hidden,
    SubmitAction: 'STREETCHANGED',
    Ajax: 'TRUE',
    AjaxOnPage: 'false',
    Ort: letter,
    Strasse: street,
    Hausnummer: '',
    SessionId: sess.jsessionid,
  });
  return athosItems(json, 'Hausnummer');
}

/** Lands on the results page and hands back the AboID + StandortID — the sync
 *  endpoint (fetchIcs) 404s/soft-errors ("technischer Fehler") on AboID alone,
 *  it requires both. */
async function fetchAboId(
  sess: Session,
  hidden: Record<string, string>,
  letter: string,
  street: string,
  hausnummer: string,
): Promise<{ aboId: string; standortId: string } | null> {
  const form = new FormData();
  const fields: Record<string, string> = {
    ...hidden,
    SubmitAction: 'forward',
    Ajax: 'false',
    AjaxOnPage: 'false',
    Ort: letter,
    Strasse: street,
    Hausnummer: hausnummer,
    SessionId: sess.jsessionid,
  };
  for (const [k, v] of Object.entries(fields)) form.append(k, v);
  const res = await fetch(SERVLET, {
    method: 'POST',
    headers: athosHeaders(sess),
    body: form,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  captureCookie(res, sess);
  const html = await res.text();
  const aboId = html.match(/AboID=(\d+)/)?.[1];
  const standortId = html.match(/StandortID=(\d+)/)?.[1];
  return aboId && standortId ? { aboId, standortId } : null;
}

/** Stateless payload fetch — no cookies, no session, just the AboID/StandortID. */
async function fetchIcs(aboId: string, standortId: string): Promise<string> {
  const url = `${SERVICE_SERVLET}?ApplicationName=Calendar&SubmitAction=sync&StandortID=${standortId}&AboID=${aboId}&Fra=P;R;B;W`;
  const res = await fetch(url, {
    headers: { 'User-Agent': UA },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    next: { revalidate: ICS_REVALIDATE_SECONDS },
  } as RequestInit);
  if (!res.ok) throw new Error(`GET ${url} → HTTP ${res.status}`);
  return res.text();
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function parseIcs(ics: string): Pickup[] {
  const out: Pickup[] = [];
  for (const block of ics.split('BEGIN:VEVENT').slice(1)) {
    // SUMMARY may carry a `;LANGUAGE=de` parameter before the colon.
    const summary = block.match(/SUMMARY(?:;[^:]*)?:(.+)/)?.[1]?.trim();
    const dt = block.match(/DTSTART[^:]*:(\d{8})/)?.[1];
    if (!summary || !dt) continue;
    const date = `${dt.slice(0, 4)}-${dt.slice(4, 6)}-${dt.slice(6, 8)}`;
    // SUMMARY is "<Fraktion> <liter> l <turnus>", e.g. "Restabfall 240 l
    // 02-wöchentl." — the leading word is the German fraction label, which is
    // exactly what fraction()/fractionClass() in the UI key their matchers on.
    const type = summary.split(/\s+/)[0] ?? summary;
    out.push({ type, date });
  }
  return out;
}

const UMLAUT_FOLD: Record<string, string> = { Ä: 'A', Ö: 'O', Ü: 'U' };

/** Candidate `Ort` letters for the street list, literal first letter first —
 *  which already buckets umlaut streets correctly (e.g. "Ährenweg" → "Ä") —
 *  falling back to the ASCII-folded letter if that bucket comes back empty. */
function letterCandidates(street: string): string[] {
  const raw = (street.trim().charAt(0) || 'A').toUpperCase();
  const folded = UMLAUT_FOLD[raw];
  return folded ? [raw, folded] : [raw];
}

const normStreet = (s: string): string =>
  s
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/strasse\b/g, 'str')
    .replace(/str\.$/, 'str')
    .replace(/\s+/g, '')
    .trim();

const normHnr = (s: string): string => s.toLowerCase().replace(/\s+/g, '');

/** Exact normalized match wins; otherwise only streets that START WITH the user's
 *  input (so "Fasanen" still finds "Fasanenweg"). We deliberately do NOT match the
 *  other direction (a listed street being a prefix of the input): that would let a
 *  mistyped/longer input silently resolve to an unrelated shorter real street. If
 *  the prefix hits several streets the caller surfaces them as suggestions. */
function matchStreet(input: string, items: string[]): string[] {
  const target = normStreet(input);
  if (!target) return [];
  const exact = items.filter((it) => normStreet(it) === target);
  if (exact.length) return exact;
  return items.filter((it) => normStreet(it).startsWith(target));
}

// AboID/StandortID never expire once resolved for an address, so cache them —
// repeat lookups (the homepage card re-checks on every load) skip the 4-step
// wizard entirely and go straight to the stateless ICS endpoint.
const aboIdCache = new Map<string, { aboId: string; standortId: string; street: string }>();

export async function getWastePickups(strasse: string, hnr: string | number, limit = 10): Promise<WasteResult> {
  const streetInput = strasse.trim();
  const hnrInput = String(hnr ?? '').trim();
  if (!streetInput) return { street: streetInput, pickups: [], error: 'Bitte gib eine Straße an.' };

  const cacheKey = `${normStreet(streetInput)}|${normHnr(hnrInput)}`;

  try {
    let entry = aboIdCache.get(cacheKey);

    if (!entry) {
      const sess: Session = { cookie: '', jsessionid: '' };
      const hidden = await fetchWizardStart(sess);
      if (!sess.jsessionid) return { street: streetInput, pickups: [], error: 'Abfuhrtermine derzeit nicht verfügbar.' };

      let letter = '';
      let streetItems: string[] = [];
      for (const candidate of letterCandidates(streetInput)) {
        streetItems = await fetchStreets(sess, hidden, candidate);
        if (streetItems.length) {
          letter = candidate;
          break;
        }
      }
      if (!streetItems.length) return { street: streetInput, pickups: [], error: 'Straße nicht gefunden.' };

      const streetMatches = matchStreet(streetInput, streetItems);
      if (streetMatches.length === 0) return { street: streetInput, pickups: [], error: 'Straße nicht gefunden.' };
      if (streetMatches.length > 1) {
        return { street: streetInput, pickups: [], suggestions: streetMatches.slice(0, 8) };
      }
      const matchedStreet = streetMatches[0]!;

      const hnrItems = await fetchHouseNumbers(sess, hidden, letter, matchedStreet);
      const matchedHnr = hnrItems.find((it) => normHnr(it) === normHnr(hnrInput));
      if (!matchedHnr) return { street: streetInput, pickups: [], error: 'Hausnummer nicht gefunden.' };

      const abo = await fetchAboId(sess, hidden, letter, matchedStreet, matchedHnr);
      if (!abo) return { street: streetInput, pickups: [], error: 'Abfuhrtermine derzeit nicht verfügbar.' };

      // Canonical street = the bare EDG street name (NO house number). Callers
      // (MuellForm, reminder emails) append `hnr` themselves, matching the AHE
      // adapter's contract — embedding it here would double it ("Fasanenweg 6 6").
      entry = { aboId: abo.aboId, standortId: abo.standortId, street: matchedStreet };
      aboIdCache.set(cacheKey, entry);
    }

    const ics = await fetchIcs(entry.aboId, entry.standortId);
    const today = todayIso();
    const pickups = parseIcs(ics)
      .filter((p) => p.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, limit);

    return { street: entry.street, pickups };
  } catch {
    return { street: String(strasse), pickups: [], error: 'Abfuhrtermine derzeit nicht verfügbar.' };
  }
}
