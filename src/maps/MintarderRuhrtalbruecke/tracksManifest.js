/**
 * Runtime InSAR track list for Mintarder Ruhrtalbrücke.
 *
 * The fixed CloudFerro `tracks_files.json` manifest is the single source of
 * truth for which tracks exist and where their three data files live. The
 * manifest itself is fetched with `cache: 'no-store'` and a cache-buster; every
 * resolved data URL also gets a per-load `v` token so a reload picks up new
 * bytes even when the archive reuses the same object paths.
 *
 * Parsing is kept separate from fetching so the validation rules can be
 * exercised without the network.
 */

import { LOS_TRACK_SYMBOL_SHAPES } from '../../layers/factory/losTrackSymbolShapes';

// Temporary CORS-enabled mirror of the pilot data. The manifest still contains
// processing-host paths such as /mnt/insar_archive/Insar4AIT/PILOT_kart/..., so
// that mount prefix maps onto the mirror root (which drops Insar4AIT).
//
// Original CloudFerro endpoint, to restore once it serves CORS headers:
//   MANIFEST_URL        = 'https://s3.waw4-1.cloudferro.com/archive/Insar4AIT/PILOT_kart/tracks_files.json'
//   PUBLIC_ARCHIVE_ROOT = 'https://s3.waw4-1.cloudferro.com/archive/'
//   MOUNTED_ARCHIVE_ROOT = '/mnt/insar_archive/'
export const MANIFEST_URL =
  'https://eu-central-1.linodeobjects.com/gisat-data/3DFlus_GST-22/app-gisat-deckglSandbox/temp_insar/PILOT_kart/tracks_files.json';

export const PUBLIC_ARCHIVE_ROOT =
  'https://eu-central-1.linodeobjects.com/gisat-data/3DFlus_GST-22/app-gisat-deckglSandbox/temp_insar/';
export const MOUNTED_ARCHIVE_ROOT = '/mnt/insar_archive/Insar4AIT/';

// Shapes are assigned by manifest order and cycle after the fifth track, so the
// list order alone controls the visual identity of every track. The list is
// shared with the mesh builder to keep the cycle and rendered meshes in sync.
export const SHAPE_CYCLE = LOS_TRACK_SYMBOL_SHAPES;

const HTTP_URL_RE = /^https?:\/\//i;
const ORBIT_SUFFIX_RE = /([AD])$/i;

/**
 * Resolve one manifest data path to a browser-fetchable URL.
 *
 * - Absolute `http(s)` URLs pass through unchanged.
 * - Processing-host mount paths are mapped onto the configured archive mirror.
 * - Any other absolute path is unsupported and rejected.
 * - Relative paths resolve against the manifest URL.
 *
 * The per-load cache token is merged with `URL.searchParams`, so paths that
 * already carry a query string keep it.
 *
 * @param {unknown} path
 * @param {string} manifestUrl
 * @param {string} cacheToken
 * @returns {string}
 */
export function resolveDataUrl(path, manifestUrl, cacheToken) {
  if (typeof path !== 'string' || path.trim() === '') {
    throw new Error('Missing data path.');
  }

  const value = path.trim();
  let resolved;

  if (HTTP_URL_RE.test(value)) {
    resolved = value;
  } else if (value.startsWith(MOUNTED_ARCHIVE_ROOT)) {
    resolved = PUBLIC_ARCHIVE_ROOT + value.slice(MOUNTED_ARCHIVE_ROOT.length);
  } else if (value.startsWith('/')) {
    throw new Error(`Unsupported absolute data path: ${value}`);
  } else {
    resolved = new URL(value, manifestUrl).href;
  }

  const url = new URL(resolved);
  url.searchParams.set('v', cacheToken);
  return url.href;
}

function readTrackId(entry, index) {
  const id = typeof entry?.id === 'string' ? entry.id.trim() : '';
  if (!id) {
    throw new Error(`Track entry ${index + 1} has no id.`);
  }
  return id;
}

function readDataPath(entry, key) {
  const value = entry?.[key];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`missing ${key}.`);
  }
  return value;
}

/**
 * Derive the orbit from the track ID suffix. IDs without an A/D suffix still
 * load; they are simply omitted from the arrow view.
 *
 * @param {string} id
 * @returns {'A'|'D'|null}
 */
export function orbitFromTrackId(id) {
  const match = ORBIT_SUFFIX_RE.exec(id);
  return match ? match[1].toUpperCase() : null;
}

/**
 * Validate and normalise a parsed manifest.
 *
 * Malformed entries are skipped with a warning so one bad track cannot hide a
 * whole dataset. A missing/empty `tracks` array is a manifest-level error.
 * Shapes use the original manifest index, so skipping an invalid entry does not
 * shift the shape of every following track.
 *
 * @param {any} raw
 * @param {string} manifestUrl
 * @param {string} cacheToken
 * @returns {{ tracks: Array<Object>, warnings: string[] }}
 */
export function parseTracksManifest(raw, manifestUrl, cacheToken) {
  if (!raw || !Array.isArray(raw.tracks) || raw.tracks.length === 0) {
    throw new Error('Manifest has no non-empty "tracks" array.');
  }

  const tracks = [];
  const warnings = [];
  const seenIds = new Set();

  raw.tracks.forEach((entry, index) => {
    let id;
    try {
      id = readTrackId(entry, index);
    } catch (error) {
      warnings.push(error.message);
      return;
    }

    if (seenIds.has(id)) {
      warnings.push(`Track "${id}" skipped: duplicate id.`);
      return;
    }

    try {
      const geoparquet = readDataPath(entry, 'geoparquet');
      const metadata = readDataPath(entry, 'metadata');
      const classification = readDataPath(entry, 'classification');

      const symbol = SHAPE_CYCLE[index % SHAPE_CYCLE.length];
      const url = resolveDataUrl(geoparquet, manifestUrl, cacheToken);
      const classificationUrl = resolveDataUrl(classification, manifestUrl, cacheToken);
      const metadataUrl = resolveDataUrl(metadata, manifestUrl, cacheToken);

      // Reserve the ID only after every URL resolves. Reserving it earlier
      // would let a malformed first entry block a later valid duplicate.
      seenIds.add(id);
      tracks.push({
        id,
        orbit: orbitFromTrackId(id),
        symbol,
        symbolLabel: symbol,
        url,
        classificationUrl,
        metadataUrl,
      });
    } catch (error) {
      warnings.push(`Track "${id}" skipped: ${error.message}`);
    }
  });

  if (tracks.length === 0) {
    warnings.push('The manifest produced no usable tracks.');
  }

  return { tracks, warnings };
}

function manifestUrlWithCacheBuster(cacheToken) {
  const url = new URL(MANIFEST_URL);
  url.searchParams.set('t', cacheToken);
  return url.href;
}

/**
 * Fetch and parse the fixed track manifest once per page load.
 *
 * @returns {Promise<{ tracks: Array<Object>, warnings: string[] }>}
 */
export async function loadTracksManifest() {
  // One token per manifest read, shared by every resolved data URL from that
  // read. A module-level token would be reused across reloads.
  const cacheToken = Date.now().toString(36);

  let response;
  try {
    response = await fetch(manifestUrlWithCacheBuster(cacheToken), {
      cache: 'no-store',
    });
  } catch (error) {
    throw new Error(
      `Could not fetch the track manifest: ${error?.message || String(error)}`
    );
  }

  if (!response.ok) {
    throw new Error(`Track manifest request failed with HTTP ${response.status}.`);
  }

  let raw;
  try {
    raw = await response.json();
  } catch {
    throw new Error('Track manifest is not valid JSON.');
  }

  return parseTracksManifest(raw, MANIFEST_URL, cacheToken);
}
