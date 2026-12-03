import { PathLayer, PolygonLayer } from '@deck.gl/layers';
import { _TerrainExtension as TerrainExtension } from '@deck.gl/extensions';

// Published GeoJSON derivatives of the pilot GPKG. These are display-only
// overlays, so the URLs are fixed here instead of going through
// tracks_files.json (which keeps its original GPKG/mount paths).
export const AOI_GEOJSON_URL =
  'https://eu-central-1.linodeobjects.com/gisat-data/3DFlus_GST-22/app-gisat-deckglSandbox/temp_insar/PILOT_kart/geojson/mintander_polygon.geojson';
export const PROFILE_GEOJSON_URL =
  'https://eu-central-1.linodeobjects.com/gisat-data/3DFlus_GST-22/app-gisat-deckglSandbox/temp_insar/PILOT_kart/geojson/mintander_profile.geojson';

// Both overlays are clamped onto the terrain. In TerrainExtension offset mode
// the height map is sampled at each vertex and the layer z is added on top, so
// z=0 puts them exactly on the ground surface with no artificial lift.
const OVERLAY_Z = 0;

// Optional translucent prism so points inside the narrow AOI footprint are
// easy to spot. Tall enough to enclose the bridge deck and the InSAR symbols.
const AOI_EXTRUSION_HEIGHT_METERS = 100;

function isPosition(value) {
  return Array.isArray(value)
    && value.length >= 2
    && Number.isFinite(value[0])
    && Number.isFinite(value[1]);
}

function ringToPath(ring) {
  if (!Array.isArray(ring) || ring.length < 3) return null;
  if (!ring.every(isPosition)) return null;

  const path = ring.map((position) => [position[0], position[1], OVERLAY_Z]);
  const first = path[0];
  const last = path[path.length - 1];
  // The source ring is already closed; this only guards against future exports.
  if (first[0] !== last[0] || first[1] !== last[1]) {
    path.push([first[0], first[1], first[2]]);
  }
  return path;
}

function lineToPath(line) {
  if (!Array.isArray(line) || line.length < 2) return null;
  if (!line.every(isPosition)) return null;

  return line.map((position) => [position[0], position[1], OVERLAY_Z]);
}

function collectPolygonRings(node, rings) {
  if (!node || typeof node !== 'object') return;

  switch (node.type) {
    case 'FeatureCollection':
      for (const feature of node.features ?? []) collectPolygonRings(feature, rings);
      break;
    case 'Feature':
      collectPolygonRings(node.geometry, rings);
      break;
    case 'GeometryCollection':
      for (const geometry of node.geometries ?? []) collectPolygonRings(geometry, rings);
      break;
    case 'Polygon':
      for (const ring of node.coordinates ?? []) {
        const path = ringToPath(ring);
        if (path) rings.push(path);
      }
      break;
    case 'MultiPolygon':
      for (const polygon of node.coordinates ?? []) {
        for (const ring of polygon ?? []) {
          const path = ringToPath(ring);
          if (path) rings.push(path);
        }
      }
      break;
    default:
      break;
  }
}

function collectLinePaths(node, paths) {
  if (!node || typeof node !== 'object') return;

  switch (node.type) {
    case 'FeatureCollection':
      for (const feature of node.features ?? []) collectLinePaths(feature, paths);
      break;
    case 'Feature':
      collectLinePaths(node.geometry, paths);
      break;
    case 'GeometryCollection':
      for (const geometry of node.geometries ?? []) collectLinePaths(geometry, paths);
      break;
    case 'LineString': {
      const path = lineToPath(node.coordinates);
      if (path) paths.push(path);
      break;
    }
    case 'MultiLineString':
      for (const line of node.coordinates ?? []) {
        const path = lineToPath(line);
        if (path) paths.push(path);
      }
      break;
    default:
      break;
  }
}

/**
 * Flatten every polygon ring (outer and holes) in a GeoJSON document to one
 * deck.gl path each. Invalid rings are skipped individually; `[]` means the
 * document carried no usable polygon.
 */
export function ringsFromGeoJson(json) {
  const rings = [];
  collectPolygonRings(json, rings);
  return rings;
}

/**
 * Flatten every LineString / MultiLineString in a GeoJSON document to one
 * deck.gl path each. Invalid lines are skipped individually.
 */
export function pathsFromGeoJson(json) {
  const paths = [];
  collectLinePaths(json, paths);
  return paths;
}

async function loadGeoJson(url, signal) {
  const requestUrl = new URL(url);
  requestUrl.searchParams.set('v', Date.now().toString(36));

  const response = await fetch(requestUrl.href, { cache: 'no-store', signal });
  if (!response.ok) {
    throw new Error(`Request failed with HTTP ${response.status}.`);
  }

  try {
    return await response.json();
  } catch {
    throw new Error('Response is not valid JSON.');
  }
}

export async function loadAoiRings(signal) {
  const json = await loadGeoJson(AOI_GEOJSON_URL, signal);
  const rings = ringsFromGeoJson(json);
  if (rings.length === 0) {
    throw new Error('The AOI GeoJSON contains no polygon rings.');
  }
  return rings;
}

export async function loadProfilePaths(signal) {
  const json = await loadGeoJson(PROFILE_GEOJSON_URL, signal);
  const paths = pathsFromGeoJson(json);
  if (paths.length === 0) {
    throw new Error('The profile GeoJSON contains no line paths.');
  }
  return paths;
}

export function buildAoiLayer(rings, zRange = 0) {
  return new PathLayer({
    id: 'mintarder-aoi-outline',
    data: rings,
    getPath: (path) => path,
    getColor: [0, 102, 204, 220], // #0066cc, matches the panel toggle swatch
    getWidth: 2,
    widthUnits: 'pixels',
    widthMinPixels: 1,
    capRounded: true,
    jointRounded: true,
    billboard: true,
    // Offset mode samples the DEM per vertex; redraw once the height map
    // exists so the outline is not left at z=0 from the first frame.
    updateTriggers: { getPath: [zRange] },
    extensions: [new TerrainExtension()],
    terrainDrawMode: 'offset',
    pickable: false,
  });
}

// Optional translucent prism on the AOI footprint. Each parsed ring is drawn
// as its own polygon (the pilot AOI has no holes), so points inside the narrow
// corridor stand out against the light blue volume. No outline is drawn: the
// shape is read from the fill alone.
export function buildAoiExtrusionLayer(rings, zRange = 0) {
  return new PolygonLayer({
    id: 'mintarder-aoi-extrusion',
    data: rings,
    getPolygon: (ring) => ring,
    extruded: true,
    filled: true,
    stroked: false,
    getElevation: () => AOI_EXTRUSION_HEIGHT_METERS,
    getFillColor: [0, 102, 204, 48], // very light transparent blue
    // Soft shading separates the lit top face from the darker side walls, so
    // the translucent prism reads as a 3D volume instead of a flat tint.
    material: {
      ambient: 0.7,
      diffuse: 0.3,
      shininess: 1,
      specularColor: [0, 0, 0],
    },
    // Base and top vertices both get the DEM height added in offset mode.
    updateTriggers: { getPolygon: [zRange] },
    extensions: [new TerrainExtension()],
    terrainDrawMode: 'offset',
    // Draw only the camera-facing surfaces: one blend layer per wall, with the
    // bottom face culled (it would z-fight the terrain). No depth writes, so
    // the prism never occludes later layers.
    parameters: { cullMode: 'back', depthWriteEnabled: false },
    pickable: false,
  });
}

export function buildProfileLayer(paths, zRange = 0) {
  return new PathLayer({
    id: 'mintarder-profile-line',
    data: paths,
    getPath: (path) => path,
    getColor: [230, 120, 0, 230], // #e67800, distinct from the blue AOI
    getWidth: 1.5,
    widthUnits: 'pixels',
    widthMinPixels: 1,
    capRounded: true,
    jointRounded: true,
    // Clamped to the ground trace; without the terrain offset a pitched view
    // pushes it sideways by tens of metres, well outside the narrow corridor.
    billboard: true,
    updateTriggers: { getPath: [zRange] },
    extensions: [new TerrainExtension()],
    terrainDrawMode: 'offset',
    // Depth-tested so the solid bridge (piers, and the deck where it is in
    // front of the ground trace) covers the line instead of the line cutting
    // through it. Depth writes are unnecessary because this layer is last.
    parameters: { depthWriteEnabled: false },
    pickable: false,
  });
}
