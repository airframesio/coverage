import { config } from '../config.js';
import type { StationMeta } from '../types/events.js';
import { toStationId } from '../nats/parsers/station-id.js';
import { jobStatus } from '../metrics/job-status.js';

export const USER_AGENT = 'airframes-coverage/1 (+https://coverage.airframes.io)';

/** Headers for main API requests: who we are and, when set, the API key. */
export function mainApiHeaders(key: string = config.mainApiKey): Record<string, string> {
  const headers: Record<string, string> = { Accept: 'application/json', 'User-Agent': USER_AGENT };
  if (key) headers['X-API-Key'] = key;
  return headers;
}

/**
 * Periodically syncs station metadata from the main API.
 * Optionally enriches stations with coordinates from a production API
 * (for local dev where GeoIP data is missing due to relayed/private IPs).
 */
/** A station retired into another (main API `GET /stations/merges`). */
export interface StationMerge {
  sourceId: number;
  targetId: number;
}

export class StationSync {
  private timer: ReturnType<typeof setInterval> | null = null;
  private stationMap: Map<number, StationMeta>;
  /** Production stations indexed by ident for coordinate enrichment */
  private enrichMap: Map<string, { latitude: number; longitude: number }> | null = null;

  private onMerges?: (merges: StationMerge[]) => void;

  constructor(stationMap: Map<number, StationMeta>, onMerges?: (merges: StationMerge[]) => void) {
    this.stationMap = stationMap;
    this.onMerges = onMerges;
  }

  async start(): Promise<void> {
    // If enrich URL is configured, fetch production station coordinates first
    if (config.stationEnrichUrl) {
      await this.fetchEnrichData();
    }
    await this.sync();
    this.timer = setInterval(() => this.sync(), config.stationSyncInterval);
    console.log(`[StationSync] Started, syncing every ${config.stationSyncInterval / 1000}s`);
  }

  /** Fetch production station data for coordinate enrichment (by ident matching) */
  private async fetchEnrichData(): Promise<void> {
    try {
      const response = await fetch(`${config.stationEnrichUrl}/stations`, { headers: mainApiHeaders() });
      if (!response.ok) {
        console.error(`[StationSync] Enrich fetch failed: ${response.status}`);
        return;
      }

      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) {
        console.error(`[StationSync] Enrich: expected JSON, got ${contentType}`);
        return;
      }

      const stations = await response.json() as any[];
      this.enrichMap = new Map();
      let count = 0;

      for (const s of stations) {
        const ident = s.ident;
        if (!ident) continue;

        const lat = parseFloat(s.latitude) || parseFloat(s.fuzzedLatitude) || 0;
        const lon = parseFloat(s.longitude) || parseFloat(s.fuzzedLongitude) || 0;

        if (lat !== 0 || lon !== 0) {
          this.enrichMap.set(ident, { latitude: lat, longitude: lon });
          count++;
        }
      }

      console.log(`[StationSync] Loaded ${count} station coordinates from enrich source`);
    } catch (err) {
      console.error('[StationSync] Enrich fetch failed:', err instanceof Error ? err.message : err);
    }
  }

  async sync(): Promise<void> {
    try {
      const response = await fetch(`${config.mainApiUrl}/stations`, { headers: mainApiHeaders() });
      if (!response.ok) {
        console.error(`[StationSync] Failed to fetch stations: ${response.status}`);
        return;
      }

      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) {
        console.error(`[StationSync] Expected JSON, got ${contentType}`);
        return;
      }

      const stations = await response.json() as any[];
      const now = new Date();
      let updated = 0;
      let enriched = 0;

      for (const s of stations) {
        const id = toStationId(s.id);
        if (id === null) continue;

        let lat = parseFloat(s.latitude) || parseFloat(s.fuzzedLatitude) || 0;
        let lon = parseFloat(s.longitude) || parseFloat(s.fuzzedLongitude) || 0;

        // Enrich: if local station has no coordinates, look up by ident in production data
        if ((lat === 0 && lon === 0) && this.enrichMap && s.ident) {
          const enriched_coords = this.enrichMap.get(s.ident);
          if (enriched_coords) {
            lat = enriched_coords.latitude;
            lon = enriched_coords.longitude;
            enriched++;
          }
        }

        // Only an owner-entered location is taken as the antenna's position. Anything
        // else is a GeoIP guess, which the coverage store may replace with the centre
        // of what the station hears; that placement survives the sync.
        const ownerLocated = Number.isFinite(parseFloat(s.userLatitude))
          && Number.isFinite(parseFloat(s.userLongitude));
        const prev = this.stationMap.get(id);
        const keepHeard = !ownerLocated && prev?.locationSource === 'heard';

        this.stationMap.set(id, {
          id,
          uuid: s.uuid ?? '',
          ident: s.ident ?? '',
          latitude: keepHeard ? prev.latitude : lat,
          longitude: keepHeard ? prev.longitude : lon,
          registeredLatitude: lat,
          registeredLongitude: lon,
          ownerLocated,
          locationSource: keepHeard ? 'heard' : 'registered',
          sourceType: s.sourceType ?? '',
          status: s.status ?? 'unknown',
          flagged: s.flagged ?? false,
          blocked: s.blocked ?? false,
          trustScore: 0.5,
          lastSyncedAt: now,
        });
        updated++;
      }

      jobStatus.stationSyncLastSuccess = Date.now() / 1000;

      const withCoords = [...this.stationMap.values()].filter(
        s => s.latitude !== 0 || s.longitude !== 0
      ).length;

      console.log(
        `[StationSync] Synced ${updated} stations` +
        (enriched > 0 ? `, enriched ${enriched} with production coords` : '') +
        ` (${withCoords} have coordinates)`
      );
    } catch (err) {
      console.error('[StationSync] Sync failed:', err instanceof Error ? err.message : err);
    }
    if (this.onMerges) await this.syncMerges();
  }

  /**
   * Stations retired into another one. Deleted stations are left out of
   * /stations, so their coverage is folded into the station they became.
   * An API without the route (404) just means no merges.
   */
  private async syncMerges(): Promise<void> {
    try {
      const response = await fetch(`${config.mainApiUrl}/stations/merges`, { headers: mainApiHeaders() });
      if (!response.ok) {
        if (response.status !== 404) {
          console.error(`[StationSync] Failed to fetch station merges: ${response.status}`);
        }
        return;
      }
      const contentType = response.headers.get('content-type') ?? '';
      if (!contentType.includes('application/json')) return;
      const rows = await response.json() as any[];
      if (!Array.isArray(rows)) return;
      const merges: StationMerge[] = [];
      for (const r of rows) {
        const sourceId = toStationId(r?.sourceId);
        const targetId = toStationId(r?.targetId);
        if (sourceId === null || targetId === null || sourceId === targetId) continue;
        merges.push({ sourceId, targetId });
      }
      this.onMerges?.(merges);
    } catch (err) {
      console.error('[StationSync] Merge sync failed:', err instanceof Error ? err.message : err);
    }
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
