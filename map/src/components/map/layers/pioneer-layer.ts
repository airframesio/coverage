import { IconLayer, ScatterplotLayer } from '@deck.gl/layers';
import type { Station } from '@/lib/types/coverage';
import type { PatchTier, StationPatchSummary } from '@/lib/types/patches';
import { COVERAGE_ACCENT, COVERAGE_FIELD, COVERAGE_LIGHT, TIER_THREAD, pioneerRadiusKm } from '@/lib/patches/config';
import { hexToRgb } from '@/lib/constants/colors';

export interface PioneerMarker {
  station: Station;
  pioneer: NonNullable<StationPatchSummary['pioneer']>;
}

const ICON_PX = 64;

/**
 * The Pioneer patch reduced to a map marker: the coverage family's diamond in
 * its twill field, the tier's border thread, a dashed stitch line and the
 * pioneer flag. Drawn here rather than from the patch art, which has too much
 * detail below 30 px.
 */
function diamondSvg(tier: PatchTier, selected: boolean): string {
  const t = TIER_THREAD[tier];
  const d = 'M32 3 Q34.5 3 36.3 4.8 L59.2 27.7 Q61 29.5 61 32 Q61 34.5 59.2 36.3 L36.3 59.2 Q34.5 61 32 61 Q29.5 61 27.7 59.2 L4.8 36.3 Q3 34.5 3 32 Q3 29.5 4.8 27.7 L27.7 4.8 Q29.5 3 32 3 Z';
  const glow = selected
    ? `<path d="${d}" fill="none" stroke="#63FBD7" stroke-width="7" opacity=".55"/>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON_PX}" height="${ICON_PX}" viewBox="0 0 64 64">
${glow}
<path d="${d}" fill="${COVERAGE_FIELD}"/>
<path d="${d}" fill="none" stroke="${t.dark}" stroke-width="6.5"/>
<path d="${d}" fill="none" stroke="${t.main}" stroke-width="4.2"/>
<path d="${d}" fill="none" stroke="${t.main}" stroke-width="1.1" stroke-dasharray="2.2 1.8" transform="translate(32 32) scale(.74) translate(-32 -32)" opacity=".9"/>
<path d="M22 43 L32 25 L42 43 Z" fill="${COVERAGE_LIGHT}"/>
<line x1="32" y1="25" x2="32" y2="15.5" stroke="${COVERAGE_LIGHT}" stroke-width="2" stroke-linecap="round"/>
<path d="M32.6 15.5 L42 18 L32.6 20.8 Z" fill="${COVERAGE_ACCENT}"/>
</svg>`;
}

const iconCache = new Map<string, string>();
export function pioneerIconUrl(tier: PatchTier, selected = false): string {
  const key = `${tier}:${selected}`;
  let url = iconCache.get(key);
  if (!url) {
    url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(diamondSvg(tier, selected))}`;
    iconCache.set(key, url);
  }
  return url;
}

const TIER_SIZE: Partial<Record<PatchTier, number>> = { bronze: 0, silver: 2, gold: 4 };

/**
 * Pioneer diamonds, floating just above their station's marker.
 * @param zoom - whole map zoom, to grow the diamonds as the map zooms in
 */
export function createPioneerLayer(data: PioneerMarker[], highlightedId: number | null, zoom: number) {
  const base = zoom < 3 ? 15 : zoom < 5 ? 19 : 23;
  return new IconLayer<PioneerMarker>({
    id: 'pioneer-diamonds',
    data,
    pickable: true,
    sizeUnits: 'pixels',
    getPosition: (d) => [d.station.longitude, d.station.latitude, d.station.id === highlightedId ? 1300 : 0],
    getIcon: (d) => {
      const selected = d.station.id === highlightedId;
      return {
        id: `pioneer-${d.pioneer.tier}-${selected}`,
        url: pioneerIconUrl(d.pioneer.tier, selected),
        width: ICON_PX,
        height: ICON_PX,
        anchorY: ICON_PX,
        mask: false,
      };
    },
    getSize: (d) => base + (TIER_SIZE[d.pioneer.tier] ?? 4) + (d.station.id === highlightedId ? 4 : 0),
    // Its lower point sits just above the station's dot
    getPixelOffset: [0, -3],
    updateTriggers: {
      getIcon: [highlightedId],
      getSize: [highlightedId, base],
      getPosition: [highlightedId],
    },
  });
}

/** The selected Pioneer's radius: no other station of its type inside it */
export function createPioneerRadiusLayer(marker: PioneerMarker) {
  const km = pioneerRadiusKm(marker.pioneer.label);
  const [r, g, b] = hexToRgb(COVERAGE_ACCENT);
  return new ScatterplotLayer<PioneerMarker>({
    id: 'pioneer-radius',
    data: km ? [marker] : [],
    pickable: false,
    getPosition: (d) => [d.station.longitude, d.station.latitude],
    getRadius: (km ?? 0) * 1000,
    radiusUnits: 'meters',
    stroked: true,
    filled: true,
    getFillColor: [r, g, b, 16],
    getLineColor: [r, g, b, 190],
    lineWidthUnits: 'pixels',
    getLineWidth: 1.5,
  });
}
