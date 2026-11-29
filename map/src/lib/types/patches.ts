/**
 * Station patches, as api-server serves them (contract: patches-api.md).
 * Clients never draw patch art: every patch carries `artUrl` / `miniArtUrl`.
 */

export type PatchTier = 'bronze' | 'silver' | 'gold' | 'aurora' | 'legend';
export type PatchFamily = 'reception' | 'reliability' | 'rare' | 'coverage' | 'crew' | 'event';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary';

export interface EarnedPatch {
  /** 's:123' (station patch row) */
  key: string;
  /** PatchDef.id, e.g. 'over-the-horizon' */
  patch: string;
  variant: string | null;
  tier: PatchTier;
  /** Display name, with the variant ('First Light · VDL2') */
  name: string;
  /** Tier label ('300 nm') */
  label: string;
  family: PatchFamily;
  signal: string;
  special: boolean;
  legendary: boolean;
  earnedAt: string;
  evidence: Record<string, unknown> | null;
  rarity: { share: number; label: Rarity };
  artUrl: string;
  /** No text, for 96 px and smaller */
  miniArtUrl: string;
}

/** GET /stations/ident/:ident/patches */
export interface StationPatches {
  station: { id: number; ident: string };
  pinned: EarnedPatch[];
  patches: EarnedPatch[];
  count: number;
}

/** One station of GET /patches/stations (every station at once, for the map) */
export interface StationPatchSummary {
  stationId: number;
  ident: string;
  families: PatchFamily[];
  top: Pick<EarnedPatch, 'patch' | 'tier' | 'family' | 'name' | 'label' | 'miniArtUrl'> | null;
  pioneer: { tier: PatchTier; label: string; miniArtUrl: string } | null;
}

export interface StationPatchSummaries {
  generatedAt: string;
  stations: StationPatchSummary[];
}
