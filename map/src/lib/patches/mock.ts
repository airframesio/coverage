/**
 * Mock patches (only with `patches=mock`, see config.ts). Built from the
 * stations the map already loaded so the markers line up: Pioneer goes to
 * stations that really have no station of the same type nearby, and the other
 * patches are spread over stations by a hash of their id.
 */
import type { Station } from '@/lib/types/coverage';
import type { EarnedPatch, PatchFamily, PatchTier, Rarity, StationPatches, StationPatchSummaries, StationPatchSummary } from '@/lib/types/patches';
import { sourceLabel } from '@/lib/constants/colors';

const ART = '/patches-mock';

interface MockDef {
  patch: string; art: string; name: string; label: string; family: PatchFamily; signal: string;
  tier: PatchTier; special?: boolean; share: number; rarity: Rarity;
}

const OTHERS: MockDef[] = [
  { patch: 'contract-holder', art: 'contract-holder', name: 'Contract Holder', label: 'ADS-C feeder', family: 'rare', signal: 'sat', tier: 'aurora', special: true, share: 0.004, rarity: 'legendary' },
  { patch: 'over-the-horizon', art: 'over-the-horizon', name: 'Over the Horizon', label: '300 nm VHF', family: 'reception', signal: 'aviation', tier: 'gold', share: 0.031, rarity: 'rare' },
  { patch: 'iron-feeder', art: 'iron-feeder', name: 'Iron Feeder', label: '365 days', family: 'reliability', signal: 'reliability', tier: 'gold', share: 0.087, rarity: 'uncommon' },
  { patch: 'first-contact', art: 'first-contact', name: 'First Contact', label: 'New airframe', family: 'rare', signal: 'aviation', tier: 'aurora', share: 0.009, rarity: 'legendary' },
  { patch: 'skywave', art: 'skywave', name: 'Skywave', label: '8,000 km HFDL', family: 'reception', signal: 'hf', tier: 'silver', share: 0.064, rarity: 'uncommon' },
  { patch: 'mission-log', art: 'mission-log', name: 'Mission Log', label: '10 missions', family: 'rare', signal: 'military', tier: 'silver', share: 0.042, rarity: 'rare' },
  { patch: 'polar-route', art: 'polar-route', name: 'Polar Route', label: 'North of 80°', family: 'rare', signal: 'hf', tier: 'gold', share: 0.018, rarity: 'rare' },
  { patch: 'logbook', art: 'logbook', name: 'Logbook', label: '1M messages', family: 'reception', signal: 'aviation', tier: 'silver', share: 0.21, rarity: 'uncommon' },
  { patch: 'polyglot', art: 'polyglot', name: 'Polyglot', label: '5 signal types', family: 'reception', signal: 'community', tier: 'gold', share: 0.027, rarity: 'rare' },
  { patch: 'blue-water', art: 'blue-water', name: 'Blue Water', label: '60 nm AIS', family: 'reception', signal: 'marine', tier: 'gold', share: 0.05, rarity: 'uncommon' },
  { patch: 'longest-night', art: 'longest-night', name: 'Longest Night', label: '21 Dec 2026', family: 'event', signal: 'season', tier: 'aurora', share: 0.33, rarity: 'common' },
  { patch: 'first-light', art: 'first-light', name: 'First Light · VDL2', label: 'First VDL2', family: 'reception', signal: 'aviation', tier: 'bronze', share: 0.71, rarity: 'common' },
];

const PIONEER: Record<'bronze' | 'silver' | 'gold', { label: string; share: number; rarity: Rarity }> = {
  bronze: { label: '50 km', share: 0.14, rarity: 'uncommon' },
  silver: { label: '100 km', share: 0.048, rarity: 'rare' },
  gold: { label: '250 km', share: 0.011, rarity: 'rare' },
};

function hash(n: number): number {
  let h = n | 0;
  h = Math.imul((h >>> 16) ^ h, 0x45d9f3b);
  h = Math.imul((h >>> 16) ^ h, 0x45d9f3b);
  return ((h >>> 16) ^ h) >>> 0;
}

function km(a: Station, b: Station): number {
  const r = Math.PI / 180;
  const dLat = (b.latitude - a.latitude) * r;
  const dLon = (b.longitude - a.longitude) * r;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * r) * Math.cos(b.latitude * r) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(s)));
}

const positioned = (s: Station) => s.latitude !== 0 || s.longitude !== 0;

/** Pioneer tier per station id: nearest station of the same type 50, 100 or 250+ km away */
function pioneers(stations: Station[]): Map<number, 'bronze' | 'silver' | 'gold'> {
  const byType = new Map<string, Station[]>();
  for (const s of stations.filter(positioned)) {
    const t = sourceLabel(s.sourceType);
    byType.set(t, [...(byType.get(t) ?? []), s]);
  }
  const out = new Map<number, 'bronze' | 'silver' | 'gold'>();
  for (const group of byType.values()) {
    if (group.length < 2) continue;
    for (const s of group) {
      let nearest = Infinity;
      for (const o of group) if (o.id !== s.id) nearest = Math.min(nearest, km(s, o));
      if (nearest >= 250) out.set(s.id, 'gold');
      else if (nearest >= 100) out.set(s.id, 'silver');
      else if (nearest >= 50) out.set(s.id, 'bronze');
    }
  }
  return out;
}

function earned(stationId: number, d: MockDef, i: number): EarnedPatch {
  return {
    key: `s:${stationId * 100 + i}`,
    patch: d.patch, variant: null, tier: d.tier, name: d.name, label: d.label,
    family: d.family, signal: d.signal, special: !!d.special, legendary: false,
    earnedAt: new Date(Date.UTC(2026, 10, 1 + (hash(stationId + i) % 28))).toISOString(),
    evidence: null,
    rarity: { share: d.share, label: d.rarity },
    artUrl: `${ART}/${d.art}.svg`,
    miniArtUrl: `${ART}/${d.art}-mini.svg`,
  };
}

const TIER_RANK: Record<PatchTier, number> = { legend: 5, aurora: 4, gold: 3, silver: 2, bronze: 1 };

/** Every patch of one station, best first (the API's order) */
function stationPatchList(station: Station, pioneer: 'bronze' | 'silver' | 'gold' | undefined): EarnedPatch[] {
  const h = hash(station.id);
  const list: EarnedPatch[] = [];
  // Rarer patches go to fewer stations
  OTHERS.forEach((d, i) => {
    const roll = (hash(station.id * 31 + i) % 1000) / 1000;
    if (roll < Math.min(0.9, d.share * 2.2)) list.push(earned(station.id, d, i));
  });
  if (pioneer) {
    const p = PIONEER[pioneer];
    list.push(earned(station.id, {
      patch: 'pioneer', art: `pioneer-${pioneer}`, name: 'Pioneer', label: p.label, family: 'coverage',
      signal: 'coverage', tier: pioneer, share: p.share, rarity: p.rarity,
    }, 99));
  }
  // Everyone feeding gets at least First Light
  if (list.length === 0) list.push(earned(station.id, OTHERS[OTHERS.length - 1], OTHERS.length - 1));
  // A few stations have more than the patches above, to show "+N more"
  if (h % 7 === 0) list.push(earned(station.id, { ...OTHERS[7], patch: 'logbook-2', name: 'Logbook', label: '100k messages', tier: 'bronze' }, 50));
  return list.sort((a, b) =>
    Number(b.special) - Number(a.special) || TIER_RANK[b.tier] - TIER_RANK[a.tier] || b.earnedAt.localeCompare(a.earnedAt));
}

export function mockSummaries(stations: Station[]): StationPatchSummaries {
  const pio = pioneers(stations);
  const out: StationPatchSummary[] = stations.filter(positioned).map((s) => {
    const list = stationPatchList(s, pio.get(s.id));
    const p = list.find((x) => x.patch === 'pioneer');
    const top = list[0];
    return {
      stationId: s.id,
      ident: s.ident,
      families: [...new Set(list.map((x) => x.family))],
      top: top ? { patch: top.patch, tier: top.tier, family: top.family, name: top.name, label: top.label, miniArtUrl: top.miniArtUrl } : null,
      pioneer: p ? { tier: p.tier, label: p.label, miniArtUrl: p.miniArtUrl } : null,
    };
  });
  return { generatedAt: new Date().toISOString(), stations: out };
}

export function mockStationPatches(station: Station, stations: Station[]): StationPatches {
  const list = stationPatchList(station, pioneers(stations).get(station.id));
  // Most owners pin something; some leave the default (the best ones)
  const pinned = hash(station.id) % 3 === 0 ? [] : list.slice(0, 3).reverse();
  return { station: { id: station.id, ident: station.ident }, pinned, patches: list, count: list.length };
}
