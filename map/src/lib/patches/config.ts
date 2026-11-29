import type { PatchFamily, PatchTier } from '@/lib/types/patches';

/** api-server, which owns patches (the coverage service knows nothing of them) */
export const PATCHES_API_URL = (process.env.NEXT_PUBLIC_PATCHES_API_URL || 'https://api.airframes.io').replace(/\/$/, '');

/** Public station page on the main site */
export const STATION_PAGE_URL = (process.env.NEXT_PUBLIC_STATION_PAGE_URL || 'https://app.airframes.io/stations').replace(/\/$/, '');

/**
 * Mock patches, for development and screenshots until the API is live:
 * NEXT_PUBLIC_PATCHES_MOCK=1 at build time, or `patches=mock` in the link
 * (`/#patches=mock`). Never on otherwise: production shows real patches or none.
 */
export function patchesMock(): boolean {
  if (process.env.NEXT_PUBLIC_PATCHES_MOCK === '1') return true;
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.hash.slice(1)).get('patches') === 'mock';
}

/** Families a station can hold (crew patches belong to users) */
export const STATION_FAMILIES: { key: PatchFamily; label: string }[] = [
  { key: 'reception', label: 'Reception' },
  { key: 'reliability', label: 'Reliability' },
  { key: 'rare', label: 'Rare catch' },
  { key: 'coverage', label: 'Coverage' },
  { key: 'event', label: 'Event' },
];

/** Border thread per tier, as in the patch art */
export const TIER_THREAD: Record<PatchTier, { main: string; dark: string; name: string }> = {
  bronze: { main: '#C98A55', dark: '#7A4A26', name: 'Bronze' },
  silver: { main: '#CFD8E0', dark: '#6E7C88', name: 'Silver' },
  gold: { main: '#EDC15A', dark: '#8C6516', name: 'Gold' },
  aurora: { main: '#9D8CFF', dark: '#3B2A63', name: 'Aurora' },
  legend: { main: '#FF6FAE', dark: '#3B2A63', name: 'Legend' },
};

/** Coverage patches' twill field and accent thread (coverage yellow) */
export const COVERAGE_FIELD = '#2A2410';
export const COVERAGE_ACCENT = '#F2D04B';
export const COVERAGE_LIGHT = '#FBF4D2';

const RARITY_LABEL = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', legendary: 'Legendary' } as const;

/** 'Rare · 3% of stations' */
export function rarityText(rarity: { share: number; label: keyof typeof RARITY_LABEL }): string {
  const pct = rarity.share * 100;
  const shown = pct < 1 ? (pct < 0.1 ? '<0.1' : pct.toFixed(1)) : pct.toFixed(0);
  return `${RARITY_LABEL[rarity.label]} · ${shown}% of stations`;
}

/** Pioneer radius in km from its tier label ('100 km'), for the circle on the map */
export function pioneerRadiusKm(label: string): number | null {
  const m = /([\d,.]+)\s*km/i.exec(label);
  if (!m) return null;
  const km = parseFloat(m[1].replace(/,/g, ''));
  return Number.isFinite(km) && km > 0 ? km : null;
}
