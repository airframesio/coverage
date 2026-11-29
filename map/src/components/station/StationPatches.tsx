'use client';

import { useEffect, useState } from 'react';
import type { Station } from '@/lib/types/coverage';
import type { EarnedPatch, StationPatches as StationPatchesData } from '@/lib/types/patches';
import { useCoverageStore } from '@/lib/stores/coverage-store';
import { fetchStationPatches } from '@/lib/patches/api';
import { STATION_PAGE_URL, TIER_THREAD, rarityText } from '@/lib/patches/config';

const MORE_SHOWN = 6;

/**
 * A station's patches in its card: the three it pinned (or its best three)
 * large, then the rest small. Nothing at all when it has none, or when
 * api-server serves no patches.
 */
export default function StationPatches({ station }: { station: Station }) {
  const [data, setData] = useState<{ ident: string; patches: StationPatchesData | null } | null>(null);
  // Only ask for stations the map knows hold patches (one request per card)
  const hasPatches = useCoverageStore((s) => !!s.patchSummaries?.get(station.ident));
  const { id, ident } = station;

  // Once per station: the station objects are replaced on every poll
  useEffect(() => {
    if (!hasPatches) return;
    const { stations } = useCoverageStore.getState();
    const current = stations.find((s) => s.id === id);
    if (!current) return;
    let cancelled = false;
    fetchStationPatches(current, stations).then((patches) => {
      if (!cancelled) setData({ ident, patches });
    });
    return () => { cancelled = true; };
  }, [id, ident, hasPatches]);

  const patches = data?.ident === station.ident ? data.patches : null;
  if (!hasPatches || !patches || patches.patches.length === 0) return null;

  const pinned = patches.pinned.length > 0 ? patches.pinned : patches.patches.slice(0, 3);
  const pinnedKeys = new Set(pinned.map((p) => p.key));
  const rest = patches.patches.filter((p) => !pinnedKeys.has(p.key));
  const shown = rest.slice(0, MORE_SHOWN);
  const more = patches.count - pinned.length - shown.length;
  const page = `${STATION_PAGE_URL}/${encodeURIComponent(station.ident)}#patches`;

  return (
    <div className="mt-3 pt-3 border-t border-zinc-800/50">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
          Patches
          <span className="ml-1.5 font-mono text-zinc-600">{patches.count}</span>
        </span>
        <a
          href={page}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[10px] text-zinc-500 hover:text-emerald-400 transition-colors"
        >
          See all on Airframes ↗
        </a>
      </div>

      <div className="flex items-start justify-around gap-2">
        {pinned.map((p) => (
          <a key={p.key} href={page} target="_blank" rel="noopener noreferrer"
            className="group flex flex-col items-center gap-1 w-[30%] min-w-0 text-center" title={patchTitle(p)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.artUrl} alt={`${p.name}, ${p.label}`} width={64} height={64}
              className="w-14 h-14 sm:w-16 sm:h-16 transition-transform group-hover:-translate-y-0.5 group-hover:scale-105" />
            <span className="text-[10px] leading-tight text-zinc-300 font-medium truncate w-full">{p.name}</span>
            <span className="text-[9px] leading-tight font-mono truncate w-full" style={{ color: TIER_THREAD[p.tier].main }}>
              {p.label}
            </span>
          </a>
        ))}
      </div>

      {shown.length > 0 && (
        // Left out on phones, where the card would cover most of the map
        <div className="mt-2 flex items-center gap-1 flex-wrap max-sm:hidden">
          {shown.map((p) => (
            <a key={p.key} href={page} target="_blank" rel="noopener noreferrer" title={patchTitle(p)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.miniArtUrl} alt={`${p.name}, ${p.label}`} width={28} height={28}
                className="w-7 h-7 transition-transform hover:scale-110" />
            </a>
          ))}
          {more > 0 && (
            <a href={page} target="_blank" rel="noopener noreferrer"
              className="ml-1 text-[10px] font-mono text-zinc-500 hover:text-zinc-300">
              +{more} more
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function patchTitle(p: EarnedPatch): string {
  const earned = new Date(p.earnedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
  return `${p.name} · ${p.label}\n${TIER_THREAD[p.tier].name} · ${rarityText(p.rarity)}\nEarned ${earned}`;
}
