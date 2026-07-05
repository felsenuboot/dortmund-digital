/**
 * City configuration — the single place that makes this dashboard "Dortmund".
 *
 * To run the framework for another city you (almost) only change this object:
 * identity & branding, geography, the federal state, and the per-source provider
 * parameters. Operator/legal data deliberately stays in the environment (PII /
 * deployment-specific — see `src/lib/site.ts`), not here.
 */

export interface FlagStripes {
  /** Equal horizontal stripes, top → bottom (civil-flag colours; deliberately
   *  no coat of arms / protected municipal emblems). */
  stripes: string[];
}

export interface CityFlag extends FlagStripes {
  /** How the city flag is drawn. 'stripes' (default) = equal horizontal civil
   *  stripes. 'cross' = a centred cross on a field — for cities whose real flag
   *  is a cross (e.g. Dortmund: red cross on white) rather than plain bands. */
  design?: 'stripes' | 'cross';
  /** For 'cross': the field (background) colour. Defaults to '#FFFFFF'. */
  field?: string;
  /** For 'cross': the cross colour. Defaults to `stripes[0]`. */
  crossColor?: string;
}

export interface WasteLinks {
  provider: string;
  calendarUrl: string;
  /** Year-PDF export, if the provider has one — `''` otherwise. */
  pdfUrl: string;
  providerUrl: string;
}

export interface CityConfig {
  // ── Identity & branding ──
  slug: string;
  /** Display name of the city, e.g. "Dortmund". */
  name: string;
  /** Wordmark, rendered as `${prefix}.${suffix}` with the dot accented. */
  wordmark: { prefix: string; suffix: string };
  /** Public domain (share-link fallback), without protocol. */
  domain: string;
  /** Source repository — shown in the footer and sent as a contact in User-Agents. */
  repoUrl: string;
  /** Short app token for outbound User-Agent headers, e.g. "Digital.Dortmund/0.1". */
  userAgent: string;
  /** Single letter for the generated favicon. */
  faviconLetter: string;
  /** Favicon square colours. Defaults to `{ bg: flag.stripes[0], fg: '#FFFFFF' }`.
   *  Dortmund uses black-on-gold, echoing its coat of arms (black eagle / Or). */
  favicon?: { bg: string; fg: string };

  // ── Geography ──
  /** Town centre, for geo-located queries (weather, air, transit search). */
  center: { lat: number; lon: number };
  /** Amtlicher Gemeindeschlüssel (municipality key). */
  ags: string;
  /** Postal code(s) covering the municipality. */
  postalCodes: string[];
  /** Locality name used to filter the EFA stop search. */
  localityName: string;
  /** Federal state — scopes schools, holidays and the state flag. */
  state: { code: string; name: string } & FlagStripes;
  /** City flag. */
  flag: CityFlag;

  // ── Per-source provider parameters ──
  sources: {
    weather: { enabled: boolean };
    transit: {
      enabled: boolean;
      kind: 'efa';
      efaBaseUrl: string;
      defaultStop: { id: string; name: string };
      fallbackStops: { id: string; name: string }[];
      searchRadiusMeters: number;
    };
    pegel: {
      enabled: boolean;
      gaugeUuid: string;
      gaugeNumber: string;
      station: string;
      river: string;
      distanceKm: number;
    };
    air: { enabled: boolean; stationId: string };
    /** Waste-collection ("Müll-Wecker") backend — one adapter per `kind`, see
     *  `src/lib/providers/waste.ts`. `pdfUrl` may be `''` if the provider has
     *  no year-PDF export; renderers must not assume it's non-empty. */
    waste:
      | { enabled: boolean; kind: 'ahe'; links: WasteLinks }
      | { enabled: boolean; kind: 'edg'; links: WasteLinks };
    /** School directory — state-scoped via `state.code`. */
    schools: { enabled: boolean; kind: 'nrw' };
    /** School holidays — state-scoped via `state.code`. */
    holidays: { enabled: boolean };
    council: { enabled: boolean; kind: 'sessionnet'; baseUrl: string };
  };

  /** Optional SEO overrides. If unset, the page title suffix and meta
   *  description are derived from the active features (so a city without a
   *  river / council, with a differently-named river, or with more sources,
   *  gets correct metadata automatically). */
  seo?: { titleSuffix?: string; description?: string };
}

export const dortmund: CityConfig = {
  slug: 'dortmund',
  name: 'Dortmund',
  wordmark: { prefix: 'Digital', suffix: 'Dortmund' },
  domain: 'dortmund.felixschramm.eu',
  repoUrl: 'https://github.com/felsenuboot/dortmund-digital',
  userAgent: 'Digital.Dortmund/0.1',
  faviconLetter: 'D',
  // Black-on-gold echoes Dortmund's arms (black eagle on a golden field).
  favicon: { bg: '#F4B400', fg: '#141414' },

  // St. Reinoldi — the traditional centre of the Dortmund Altstadt.
  center: { lat: 51.5144, lon: 7.4674 },
  ags: '05913000',
  postalCodes: [
    '44135', '44137', '44139', '44141', '44143', '44145', '44147', '44149',
    '44225', '44227', '44229', '44263', '44265', '44267', '44269', '44287',
    '44289', '44309', '44319', '44328', '44329', '44339', '44357', '44359',
    '44369', '44379', '44388',
  ],
  localityName: 'Dortmund',
  state: { code: 'DE-NW', name: 'Nordrhein-Westfalen', stripes: ['#009A44', '#FFFFFF', '#DA121A'] },
  // Dortmund's real flag is a red cross on white (not the red/white bicolour that
  // would be indistinguishable from Herdecke). `stripes` stays as the civil
  // colours (favicon fallback / generic uses); `design: 'cross'` drives FlagStack.
  flag: { stripes: ['#D40000', '#FFFFFF'], design: 'cross', field: '#FFFFFF', crossColor: '#D40000' },

  sources: {
    weather: { enabled: true },
    transit: {
      enabled: true,
      kind: 'efa',
      efaBaseUrl: 'https://efa.vrr.de/vrr',
      defaultStop: { id: 'de:05913:131', name: 'Dortmund Hbf' },
      fallbackStops: [
        { id: 'de:05913:131', name: 'Dortmund Hbf' },
        { id: 'de:05913:526', name: 'Dortmund Stadtgarten' },
        { id: 'de:05913:264', name: 'Dortmund Kampstraße' },
        { id: 'de:05913:398', name: 'Dortmund Reinoldikirche' },
      ],
      // 14 km covers ~99% of Dortmund-parented stops while staying under the
      // EFA request's max=900 result cap (885/900 at this radius; foreign
      // localities past ~13 km are dropped by the localityName filter).
      searchRadiusMeters: 14000,
    },
    pegel: {
      // OFF: Dortmund has no meaningful city river — the Emscher is not in
      // PEGELONLINE, the Ruhr only touches the southern edge, and the nearest
      // live Ruhr gauge (Hattingen, Ruhrverband) is 24.6 km away. Values kept
      // in case a closer/relevant gauge ever appears.
      enabled: false,
      gaugeUuid: 'c0594fb5-77ff-4287-9b8d-7ff326afe9ff',
      gaugeNumber: '2790010',
      station: 'Hattingen',
      river: 'Ruhr',
      distanceKm: 24.6,
    },
    // UBA station Dortmund-Eving (DENW008, id 1063, Burgweg, ~2.7 km) — the
    // urban-BACKGROUND station, more representative for a city-wide reading
    // than the closer traffic station Brackeler Straße (DENW136, id 1180).
    air: { enabled: true, stationId: '1063' },
    waste: {
      // Dortmund household waste is EDG (not AHE) — ENABLED via the EDG adapter
      // (src/lib/sources/waste-edg.ts), which drives EDG's stateful Athos wizard
      // per-address and reads the resulting per-address ICS/webcal export.
      enabled: true,
      kind: 'edg',
      links: {
        provider: 'EDG Entsorgung Dortmund GmbH',
        calendarUrl: 'https://www.edg.de/abfallkalender',
        pdfUrl: '',
        providerUrl: 'https://www.edg.de/',
      },
    },
    schools: { enabled: true, kind: 'nrw' },
    holidays: { enabled: true },
    council: { enabled: true, kind: 'sessionnet', baseUrl: 'https://sessionnet.owl-it.de/dortmund/bi' },
  },
};

/** The active city. Later: select per deployment (env / `cities/<slug>.ts`). */
export const city = dortmund;

/** User-Agent for outbound open-data requests, with a contact URL. */
export const sourceUserAgent = `${city.userAgent} (open civic-tech; +${city.repoUrl})`;

/** Plain wordmark text, e.g. "Digital.Dortmund" (the accented dot is markup). */
export const wordmarkText = `${city.wordmark.prefix}.${city.wordmark.suffix}`;

const FEATURE_ORDER = ['weather', 'transit', 'pegel', 'air', 'waste', 'schools', 'council'] as const;

function featureLabel(key: (typeof FEATURE_ORDER)[number]): string {
  switch (key) {
    case 'weather':
      return 'Wetter & Warnungen';
    case 'transit':
      return 'Abfahrten';
    case 'pegel':
      return `${city.sources.pegel.river}-Pegel`;
    case 'air':
      return 'Luftqualität';
    case 'waste':
      return 'Müllabfuhr';
    case 'schools':
      return 'Schulen & Ferien';
    case 'council':
      return 'Stadtrat';
  }
}

/** Labels of the features this city actually has (enabled), in display order. */
export const activeFeatureLabels: string[] = FEATURE_ORDER.filter((k) => city.sources[k].enabled).map(featureLabel);

/** Page-title suffix + meta description — derived from the active features (or
 *  overridden per city via `city.seo`), so they adapt to each city's sources. */
export const metaTitleSuffix = city.seo?.titleSuffix ?? activeFeatureLabels.slice(0, 4).join(', ');
export const metaDescription =
  city.seo?.description ?? `Das Wichtigste aus ${city.name} auf einen Blick: ${activeFeatureLabels.join(', ')}.`;
