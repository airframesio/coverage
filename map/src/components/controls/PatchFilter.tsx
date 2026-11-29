'use client';

import { useMemo } from 'react';
import { useUIStore } from '@/lib/stores/ui-store';
import { useCoverageStore } from '@/lib/stores/coverage-store';
import { STATION_FAMILIES } from '@/lib/patches/config';
import { pioneerIconUrl } from '@/components/map/layers/pioneer-layer';
import type { PatchTier } from '@/lib/types/patches';

const TIER_ORDER: PatchTier[] = ['bronze', 'silver', 'gold', 'aurora', 'legend'];

/**
 * Patches on the map: Pioneer diamonds on or off, and stations filtered to
 * those holding a patch of one family. Hidden until api-server serves patches.
 */
export default function PatchFilter() {
  const summaries = useCoverageStore((s) => s.patchSummaries);
  const stations = useCoverageStore((s) => s.stations);
  const showPioneers = useUIStore((s) => s.showPioneers);
  const toggleShowPioneers = useUIStore((s) => s.toggleShowPioneers);
  const patchFamily = useUIStore((s) => s.patchFamily);
  const setPatchFamily = useUIStore((s) => s.setPatchFamily);

  // Counts follow the stations on the map (transport and mode filters)
  const { pioneerTiers, familyCounts } = useMemo(() => {
    const tiers = new Map<PatchTier, string>();
    const counts = new Map<string, number>();
    if (!summaries) return { pioneerTiers: [], familyCounts: counts };
    for (const st of stations) {
      const s = summaries.get(st.ident);
      if (!s) continue;
      if (s.pioneer && !tiers.has(s.pioneer.tier)) tiers.set(s.pioneer.tier, s.pioneer.label);
      for (const f of s.families) counts.set(f, (counts.get(f) ?? 0) + 1);
    }
    const ordered = TIER_ORDER.filter((t) => tiers.has(t)).map((t) => ({ tier: t, label: tiers.get(t)! }));
    return { pioneerTiers: ordered, familyCounts: counts };
  }, [summaries, stations]);

  const pioneerCount = useMemo(() => {
    if (!summaries) return 0;
    return stations.filter((st) => summaries.get(st.ident)?.pioneer).length;
  }, [summaries, stations]);

  if (!summaries) return null;

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Patches</span>

      <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
        <span className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pioneerIconUrl('gold')} alt="" width={18} height={18} className="flex-shrink-0" />
          <span className="flex flex-col">
            <span className="text-xs text-zinc-300">Pioneer diamonds</span>
            <span className="text-[10px] text-zinc-500">
              {pioneerCount > 0
                ? `${pioneerCount.toLocaleString()} station${pioneerCount !== 1 ? 's' : ''} with no neighbor of their type nearby`
                : 'No Pioneer stations in this filter'}
            </span>
          </span>
        </span>
        <button
          role="switch"
          aria-checked={showPioneers}
          aria-label="Pioneer diamonds"
          onClick={toggleShowPioneers}
          className={`relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors ${
            showPioneers ? 'bg-emerald-500' : 'bg-zinc-700'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
              showPioneers ? 'translate-x-[18px]' : 'translate-x-0.5'
            }`}
          />
        </button>
      </label>

      {showPioneers && pioneerTiers.length > 0 && (
        <div className="flex items-center gap-3 pl-[26px]">
          {pioneerTiers.map((t) => (
            <span key={t.tier} className="flex items-center gap-1 text-[10px] text-zinc-400 font-mono">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pioneerIconUrl(t.tier)} alt="" width={12} height={12} />
              {t.label}
            </span>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-1" role="group" aria-label="Stations with a patch of this family">
        <FamilyChip label="All stations" active={patchFamily === null} onClick={() => setPatchFamily(null)} />
        {STATION_FAMILIES.map((f) => {
          const n = familyCounts.get(f.key) ?? 0;
          return (
            <FamilyChip
              key={f.key}
              label={f.label}
              count={n}
              active={patchFamily === f.key}
              disabled={n === 0 && patchFamily !== f.key}
              onClick={() => setPatchFamily(patchFamily === f.key ? null : f.key)}
            />
          );
        })}
      </div>
    </div>
  );
}

function FamilyChip({ label, count, active, disabled = false, onClick }: {
  label: string; count?: number; active: boolean; disabled?: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      title={count !== undefined ? `Stations with a ${label.toLowerCase()} patch` : 'Every station'}
      className={`px-2 py-0.5 rounded-md text-[11px] font-medium transition-all disabled:opacity-40 disabled:cursor-default ${
        active
          ? 'bg-amber-900/40 text-amber-300 ring-1 ring-amber-500/30'
          : 'text-zinc-400 hover:text-zinc-300 bg-zinc-800/30'
      }`}
    >
      {label}
      {count !== undefined && <span className="ml-1 font-mono text-[10px] text-zinc-500">{count.toLocaleString()}</span>}
    </button>
  );
}
