import type { Station } from '@/lib/types/coverage';
import type { StationPatches, StationPatchSummaries } from '@/lib/types/patches';
import { PATCHES_API_URL, patchesMock } from './config';
import { mockStationPatches, mockSummaries } from './mock';

/**
 * Patches of every station, for the map. Null when api-server does not serve
 * them (yet): the map then shows no patches at all.
 */
export async function fetchPatchSummaries(stations: Station[]): Promise<StationPatchSummaries | null> {
  if (patchesMock()) return mockSummaries(stations);
  try {
    const res = await fetch(`${PATCHES_API_URL}/patches/stations`);
    if (!res.ok) return null;
    const data = await res.json() as StationPatchSummaries;
    return Array.isArray(data.stations) ? data : null;
  } catch {
    return null;
  }
}

/** One station's patches, for its card. Null when it has none to show (404 for secret stations). */
export async function fetchStationPatches(station: Station, stations: Station[]): Promise<StationPatches | null> {
  if (patchesMock()) return mockStationPatches(station, stations);
  if (!station.ident) return null;
  try {
    const res = await fetch(`${PATCHES_API_URL}/stations/ident/${encodeURIComponent(station.ident)}/patches`);
    if (!res.ok) return null;
    return await res.json() as StationPatches;
  } catch {
    return null;
  }
}
