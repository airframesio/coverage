export const config = {
  port: parseInt(process.env.PORT || '3002', 10),

  // NATS
  natsUrl: process.env.NATS_URL || 'nats://localhost:4222',
  natsJwt: process.env.NATS_JWT || '',
  natsNkeySeed: process.env.NATS_NKEY_SEED || '',

  // PostgreSQL (own database, separate from main API)
  databaseUrl: process.env.DATABASE_URL || 'postgresql://localhost:5432/airframes_coverage',

  // Main API (for station metadata sync)
  mainApiUrl: process.env.MAIN_API_URL || 'http://localhost:3001',
  // API key sent as X-API-Key to MAIN_API_URL (and STATION_ENRICH_URL): the
  // API refuses requests without one. Use an internal service key in production.
  mainApiKey: process.env.MAIN_API_KEY || '',

  // Station sync interval (ms)
  stationSyncInterval: 60_000,

  // Dev mode: when station sync fails, auto-trust stations from NATS payload
  // This is ONLY for local development — NEVER enable in production
  devAutoTrustStations: process.env.DEV_AUTO_TRUST_STATIONS === 'true',

  // Production API for enriching local stations with real coordinates.
  // In local dev, station IPs are relayed/private so GeoIP returns nothing.
  // Set this to the production API to match stations by ident and backfill coords.
  stationEnrichUrl: process.env.STATION_ENRICH_URL || '',

  // Marine (AIS) coverage. About 600 events a second in production; set
  // MARINE_COVERAGE_ENABLED=false to leave the marine subjects unsubscribed.
  marineCoverageEnabled: process.env.MARINE_COVERAGE_ENABLED !== 'false',

  // Stations that are not one receiver but a relayed area feed, such as a
  // coastal administration's national AIS network (NCT is the Norwegian one).
  // Their vessels can be any distance from the station's nominal location, so
  // positions are kept without a range limit and give the station no range or
  // direction of its own. Comma-separated station idents, case-insensitive.
  areaFeedStations: new Set(
    (process.env.AREA_FEED_STATIONS ?? 'NCT')
      .split(',').map(s => s.trim().toLowerCase()).filter(Boolean),
  ),

  // WebSocket push intervals (ms)
  wsCoverageInterval: 5_000,
  wsStationInterval: 30_000,
  wsStatsInterval: 10_000,
} as const;
