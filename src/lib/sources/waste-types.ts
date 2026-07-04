/**
 * Shared types for waste-collection ("Müll-Wecker") source adapters.
 *
 * Neutral owner so multiple adapters (AHE, EDG, ...) can depend on the same
 * contract without importing from one another.
 */

export interface Pickup {
  /** Waste type, e.g. "Restabfall", "Bioabfall", "Papier", "Gelber Sack". */
  type: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
}

export interface WasteResult {
  street: string;
  pickups: Pickup[];
  /** Set when the street was ambiguous/not found — candidates to choose from. */
  suggestions?: string[];
  error?: string;
}
