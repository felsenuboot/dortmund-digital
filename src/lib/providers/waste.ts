/**
 * Waste-collection provider (the "Müll-Wecker").
 *
 * Germany has dozens of incompatible municipal waste backends — each becomes an
 * adapter behind this interface, selected by `city.sources.waste.kind`. Relative
 * imports for tsx/cron resolvability.
 */
import { city } from '../../config/city';
import * as ahe from '../sources/waste-ahe';
import * as edg from '../sources/waste-edg';
import { wasteInfo } from '../sources/waste';
import type { Pickup, WasteResult } from '../sources/waste-types';

export type { Pickup, WasteResult };

export interface WasteProvider {
  /** Static provider name + official calendar/PDF links. */
  readonly info: typeof wasteInfo;
  getPickups(strasse: string, hnr: string | number, limit?: number): Promise<WasteResult>;
}

/** Adapter: AHE Ennepe-Ruhr (atino backend), in src/lib/sources/waste-ahe.ts. */
const aheProvider: WasteProvider = {
  info: wasteInfo,
  getPickups: ahe.getWastePickups,
};

/** Adapter: EDG Dortmund (Athos/com.athos servlet backend), in src/lib/sources/waste-edg.ts. */
const edgProvider: WasteProvider = {
  info: wasteInfo,
  getPickups: edg.getWastePickups,
};

export function getWasteProvider(): WasteProvider {
  const waste = city.sources.waste;
  switch (waste.kind) {
    case 'ahe':
      return aheProvider;
    case 'edg':
      return edgProvider;
    default: {
      // Exhaustiveness check: a new `kind` added to CityConfig without a matching
      // provider here fails the build instead of throwing at runtime.
      const exhaustive: never = waste;
      throw new Error(`Unknown waste provider kind: ${JSON.stringify(exhaustive)}`);
    }
  }
}
