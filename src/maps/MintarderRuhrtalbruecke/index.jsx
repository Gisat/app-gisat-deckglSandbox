import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DeckGL } from 'deck.gl';
import { COORDINATE_SYSTEM } from '@deck.gl/core';
import { TileLayer } from '@deck.gl/geo-layers';
import { BitmapLayer } from '@deck.gl/layers';
import { SimpleMeshLayer } from '@deck.gl/mesh-layers';
import { _TerrainExtension as TerrainExtension } from '@deck.gl/extensions';
import { CogBitmapLayer, CogTerrainLayer } from '@gisatcz/deckgl-geolib';
import { useTerrainZRange } from '@gisatcz/deckgl-geolib/react';
import { OBJLoader } from '@loaders.gl/obj';
import { load } from '@loaders.gl/core';
import { ParquetArrowLoader } from '@loaders.gl/parquet';
import { cartoLightBasemapUrl } from '../basemaps';
import { ColorScaleLegend } from '../../components/MapSymbols/ColorScaleLegend';
import { isTimelineKey } from '../../components/FeatureSpaceChart3D/timelineGeometry';
import {
    build3dLosArrowLayers,
    computeArrowRaiseMeters,
} from '../../layers/factory/build3dLosArrowLayers';
import { build3dLosSphereLayer } from '../../layers/factory/build3dLosSphereLayer';
import {
    build3dLosTrackSymbolLayer,
    getTrackSymbolSizeMeters,
} from '../../layers/factory/build3dLosTrackSymbolLayer';
import {
    COLOR_ATTRIBUTE_BY_KEY,
    COLOR_ATTRIBUTE_KEYS,
    TRACK_COLOR_SCALE_BY_ID,
    buildTrackColorScale,
    computeTrackColorStats,
    readColorAttribute,
    resolveScaleIdForAttribute,
} from './trackColorScales';
import TrackColorSection from './TrackColorSection';
import { RELIABILITY_THRESHOLD_DEFAULT } from './trackClassification';
import { DEFAULT_OFFSET_FACTOR, fetchTrackWavelength } from './trackMetadata';
import { MANIFEST_URL, loadTracksManifest } from './tracksManifest';
import TimelineChart from './TimelineChart';
import { buildSelectionRingLayer } from './selectionRing';
import {
    AOI_GEOJSON_URL,
    PROFILE_GEOJSON_URL,
    buildAoiExtrusionLayer,
    buildAoiLayer,
    buildProfileLayer,
    loadAoiRings,
    loadProfilePaths,
} from './pilotOverlays';

// Values below are copied from the asset sidecar
// build/mintarder_ruhrtalbruecke.json (see 3DFLUS CCN/Mintarder Ruhrtalbrucke).
const ANCHOR = [6.9031544, 51.3799921]; // main-span midpoint, s = 1023 m
const DECK_MIDPOINT = [6.9018349, 51.3794818]; // s = 915 m, used for framing

// The OBJ is in local ENU metres (+X east, +Y north, +Z up) with its origin at
// ANCHOR, so no rotation is needed: getOrientation stays [0, 0, 0].
//
// Local copies live in public/assets/mintarder/ and are served by Vite as-is.
const ASSET_BASE = `${import.meta.env.BASE_URL}assets/mintarder`;
// Deployed alternative, matching the other sandbox assets:
// const ASSET_BASE = 'https://eu-central-1.linodeobjects.com/gisat-data/3DFlus_GST-22/app-gisat-deckglSandbox/assets/mintarder';

// One layer per material split; colours are the manifest `colors` values.
const PARTS = [
    { id: 'deck', file: 'mintarder_deck.obj', color: [111, 116, 124, 255] }, // #6f747c
    { id: 'steel', file: 'mintarder_steel.obj', color: [199, 204, 212, 255] }, // #c7ccd4
    { id: 'concrete', file: 'mintarder_concrete.obj', color: [185, 179, 167, 255] }, // #b9b3a7
    { id: 'guardrails', file: 'mintarder_guardrails.obj', color: [174, 182, 194, 255] }, // #aeb6c2
];

const MATERIAL = {
    ambient: 0.35,
    diffuse: 0.6,
    shininess: 32,
    specularColor: [60, 64, 70],
};

const WIKIPEDIA_URL = 'https://de.wikipedia.org/wiki/Mintarder_Ruhrtalbr%C3%BCcke';
const WIKIPEDIA_LICENSE_URL = 'https://creativecommons.org/licenses/by-sa/4.0/';
const OSM_COPYRIGHT_URL = 'https://www.openstreetmap.org/copyright';
const ODBL_URL = 'https://opendatacommons.org/licenses/odbl/1-0/';
const CARTO_ATTRIBUTION_URL = 'https://carto.com/attributions';

const ATTRIBUTION_LINK_STYLE = {
    color: '#1a4f8a',
    pointerEvents: 'auto',
};

const INFO_SECTION_TITLE_STYLE = {
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    color: '#666',
    marginBottom: 4,
    borderBottom: '1px solid #e5e5e5',
    paddingBottom: 3,
};

const INFO_FILE_LABEL_STYLE = {
    color: '#888',
    fontSize: 9.5,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
};

const INFO_FILE_VALUE_STYLE = {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    fontSize: 10.5,
    color: '#333',
    wordBreak: 'break-all',
};

const INITIAL_VIEW_STATE = {
    longitude: DECK_MIDPOINT[0],
    latitude: DECK_MIDPOINT[1],
    zoom: 14.8,
    pitch: 58,
    bearing: 33,
    minZoom: 12,
    maxZoom: 18,
};

// Local high-resolution DEM for the Mintarder valley. The Carto basemap is
// draped over this mesh and the bridge OBJ is offset to the sampled ground.
const TERRAIN_URL =
    'https://eu-central-1.linodeobjects.com/gisat-data/3DFlus_GST-22/app-gisat-deckglSandbox/rasters/Mintander_DEM_cog.tif';
const TERRAIN_OPTIONS = {
    type: 'terrain',
    useChannel: 1,
    noDataValue: 0,
    disableLighting: true,
    useSingleColor: true,
    color: [200, 200, 200, 255],
};

// ---------------------------------------------------------------------------
// InSAR point layers (track list comes from tracks_files.json)
// ---------------------------------------------------------------------------

// One entry per track from the runtime manifest. The GeoParquet files carry no
// orbit property, so the orbit is derived from the A/D ID suffix. Any
// combination of tracks may be visible at once, so point and layer ids are
// namespaced by track id.
const trackLabel = (track) => {
    if (track.orbit === 'A') return `${track.id} ↑`;
    if (track.orbit === 'D') return `${track.id} ↓`;
    return track.id;
};

const fileNameFromUrl = (url) => {
    try {
        const pathname = new URL(url, 'https://placeholder.invalid/').pathname;
        const name = pathname.split('/').filter(Boolean).pop();
        return name ? decodeURIComponent(name) : String(url ?? '');
    } catch {
        return String(url ?? '');
    }
};

// Shared access-failure detector. A direct browser tab is not a CORS request,
// so a URL can open normally while the same `fetch` is blocked by the bucket's
// missing Access-Control-Allow-Origin headers. 403s and network-level fetch
// failures get the same actionable permissions guidance.
function isAccessError(message) {
    // Include Safari's wording ("Load failed") and raw header names
    // ("Access-Control-Allow-Origin"), which do not contain "CORS".
    return /403|AccessDenied|CORS|Access-Control|Failed to fetch|Load failed|NetworkError|Network request failed/i
        .test(String(message ?? ''));
}

// Symbol views for the top-left Symbols row. Shape view draws one shape per
// track, coloured by its selected color attribute; arrow view keeps the
// near-zero sphere / 3D LOS arrow split.
const SYMBOL_VIEWS = [
    { id: 'shapes', label: 'Track shapes' },
    { id: 'arrows', label: 'Arrows + circles' },
];
const TRACK_SHAPE_RADIUS_METERS = 1.6;
// The cone's visual mass sits below its vertical mid-height, so the selection
// ring is lowered slightly to cross the cone body instead of its upper half.
const CONE_RING_CENTER_SCALE = 0.85;

// ParquetArrowLoader is the WASM-backed loader in @loaders.gl/parquet 4.5.x
// (loader id `parquet-wasm`, worker: false). Point it at the local wasm copy
// used by the other GeoParquet demos instead of the unpkg default.
const PARQUET_WASM_URL = `${import.meta.env.BASE_URL}esm/parquet_wasm_bg.wasm`;

const POINTS_LAYER_PREFIX = 'mintarder-insar';
// Same split as Poláky: |VEL_AVG| <= 0.5 mm/yr renders as a sphere, everything
// else keeps the 3D LOS arrow composite. The split stays VEL_AVG-driven even
// when the track is coloured by another attribute.
const NEAR_ZERO_VEL_AVG = 0.5;

const MISSING_VALUE_COLOR = [128, 128, 128, 255];
// Hover cyan and selection-ring cyan, same as Poláky Hradec v2.
const SELECTION_COLOR = [66, 212, 244, 255];

// Toggle button chrome for the Symbols view, mirroring the 3D chart's
// Timeline/Custom switch in Poláky Hradec v2.
function toggleButtonStyle(active, failed = false) {
    return {
        minHeight: 24,
        padding: '4px 8px',
        border: `1px solid ${failed ? '#a00000' : active ? '#0066cc' : '#ccc'}`,
        borderRadius: 4,
        background: active ? '#e6f0ff' : '#fff',
        color: failed ? '#a00000' : '#333',
        cursor: 'pointer',
        fontFamily: 'inherit',
        fontSize: 11,
        fontWeight: active ? 600 : 400,
    };
}

function parseOptionalNumber(value) {
    if (value == null || value === '') return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}

// Missing / non-finite VEL_AVG keeps the arrow behaviour in Poláky.
function isNearZeroVelocity(feature) {
    const raw = feature?.properties?.VEL_AVG;
    if (raw == null || raw === '') return false;
    const value = Number(raw);
    return Number.isFinite(value) && Math.abs(value) <= NEAR_ZERO_VEL_AVG;
}

function isPointLayer(layerId) {
    return typeof layerId === 'string' && layerId.startsWith(POINTS_LAYER_PREFIX);
}

function vectorFor(table, name) {
    try {
        return table.getChild(name);
    } catch {
        return null;
    }
}

// Some GeoParquet exports use lowercase column names; take the first spelling
// that exists. Feature properties stay canonical uppercase.
function vectorForAny(table, names) {
    for (const name of names) {
        const vector = vectorFor(table, name);
        if (vector) return vector;
    }
    return null;
}

function numberAt(vector, index) {
    const raw = vector ? vector.get(index) : null;
    if (raw == null || raw === '') return null;
    const number = typeof raw === 'bigint' ? Number(raw) : Number(raw);
    return Number.isFinite(number) ? number : null;
}

// GeoParquet geometry is a geoarrow.point struct {x, y} in this file. LON/LAT
// are preferred, but the geometry field keeps the layer working if they are
// dropped by a future export.
function geometryAt(vector, index) {
    const raw = vector ? vector.get(index) : null;
    if (!raw) return null;
    const lon = Number(raw.x ?? raw[0]);
    const lat = Number(raw.y ?? raw[1]);
    return Number.isFinite(lon) && Number.isFinite(lat) ? [lon, lat] : null;
}

function buildPointFeatures(table, track) {
    const columns = {
        ID: vectorFor(table, 'ID'),
        LON: vectorFor(table, 'LON'),
        LAT: vectorFor(table, 'LAT'),
        VEL_AVG: vectorForAny(table, ['VEL_AVG', 'vel_avg']),
        VEL_REL: vectorForAny(table, ['VEL_REL', 'vel_rel']),
        VEL_LAST: vectorForAny(table, ['VEL_LAST', 'vel_last']),
        K_TEMP: vectorForAny(table, ['K_TEMP', 'k_temp', 'KTEMP', 'ktemp']),
        REL_LEN: vectorFor(table, 'REL_LEN'),
        VEL_SD: vectorFor(table, 'VEL_SD'),
        H: vectorForAny(table, ['H', 'h']),
        H_REF: vectorForAny(table, ['H_REF', 'h_ref']),
        H_dem: vectorForAny(table, ['H_dem', 'h_dem']),
        COH: vectorForAny(table, ['COH', 'coh']),
        ACCEL: vectorFor(table, 'ACCEL'),
        geometry: vectorFor(table, 'geometry'),
    };
    // The timeline reads the d_YYYYMMDD samples from the feature properties, so
    // they are materialised here and the Arrow table can be released.
    const timelineColumns = table.schema.fields
        .map((field) => field.name)
        .filter(isTimelineKey)
        .map((name) => ({ name, vector: vectorFor(table, name) }));

    const features = [];
    for (let index = 0; index < table.numRows; index++) {
        const lon = numberAt(columns.LON, index);
        const lat = numberAt(columns.LAT, index);
        const coordinates = lon != null && lat != null
            ? [lon, lat]
            : geometryAt(columns.geometry, index);
        if (!coordinates) continue;

        const height = numberAt(columns.H, index);
        const properties = {
            ID: numberAt(columns.ID, index),
            LON: coordinates[0],
            LAT: coordinates[1],
            VEL_AVG: numberAt(columns.VEL_AVG, index),
            VEL_REL: numberAt(columns.VEL_REL, index),
            VEL_LAST: numberAt(columns.VEL_LAST, index),
            K_TEMP: numberAt(columns.K_TEMP, index),
            REL_LEN: numberAt(columns.REL_LEN, index),
            VEL_SD: numberAt(columns.VEL_SD, index),
            H: height,
            H_REF: numberAt(columns.H_REF, index),
            H_dem: numberAt(columns.H_dem, index),
            COH: numberAt(columns.COH, index),
            ACCEL: numberAt(columns.ACCEL, index),
        };
        for (const { name, vector } of timelineColumns) {
            const value = numberAt(vector, index);
            if (value != null) properties[name] = value;
        }

        features.push({
            type: 'Feature',
            // Selection/hover keys are namespaced by track: point ids repeat
            // across tracks.
            trackId: track.id,
            arrowIndex: index,
            geometry: {
                type: 'Point',
                coordinates: [coordinates[0], coordinates[1], height ?? 0],
            },
            properties,
        });
    }
    return features;
}

function errorMessage(error) {
    if (!error) return 'Unknown error';
    if (typeof error === 'string') return error;
    return error.message || String(error);
}

function sourceLabel(url) {
    try {
        const parsed = new URL(url);
        return `${parsed.origin}${parsed.pathname}`;
    } catch {
        return url;
    }
}

function describeLoadError(track, error) {
    const source = sourceLabel(track.url);
    // Keep the full URL out of the visible error message; the origin+path
    // identifies the object without repeating it for every track.
    const message = errorMessage(error).split(track.url).join(source);
    const base = `Could not load InSAR GeoParquet for track ${track.id} from ${source}. ${message}`;
    // The manifest can load while one track's parquet is still private or
    // CORS-blocked, so a track-level failure needs file-level guidance too.
    return isAccessError(message)
        ? `${base} Make this track file publicly readable and CORS-enabled.`
        : base;
}

// Compact inline warning for one pilot overlay. Same red block as the manifest
// error, kept small so a missing GeoJSON never takes over the panel.
function OverlayError({ id, url, error }) {
    return (
        <div
            id={id}
            style={{
                marginTop: 4,
                border: '1px solid #a00000',
                borderRadius: 4,
                padding: '4px 6px',
                background: '#fff5f5',
                color: '#a00000',
                lineHeight: 1.45,
            }}
        >
            <div style={{ wordBreak: 'break-all' }}>{url}</div>
            <div>{error}</div>
            {isAccessError(error) && (
                <div style={{ marginTop: 4 }}>
                    Make this GeoJSON publicly readable and CORS-enabled, then
                    reload this page.
                </div>
            )}
        </div>
    );
}

function MintarderRuhrtalbruecke() {
    const { zRange, onZRangeUpdate } = useTerrainZRange();
    // The manifest is fetched once per mount. Until it resolves there is no
    // track list, so no track loads and the panel shows a loading state.
    const [tracksConfig, setTracksConfig] = useState([]);
    const [manifestStatus, setManifestStatus] = useState('loading');
    const [manifestError, setManifestError] = useState(null);
    const [manifestWarnings, setManifestWarnings] = useState([]);
    // The manifest resolves after first render, so the default track is chosen
    // once in an effect. The ref keeps the seeding from re-adding a track the
    // user later disables.
    const firstTrackInitialised = useRef(false);
    // Multi-select: every enabled track is drawn. The first manifest track is
    // on by default; the others are fetched on first enable and cached.
    const [visibleTrackIds, setVisibleTrackIds] = useState(() => new Set());
    // Per-track cache: id -> { status, features, error }. Late responses for a
    // hidden track land here and never paint the visible layers.
    const [tracks, setTracks] = useState({});
    // In-flight loads live in a ref so deduping does not trigger renders.
    const inFlight = useRef(new Map());
    // Hover/selection are track-scoped because point ids repeat across tracks.
    const [hoveredPoint, setHoveredPoint] = useState(null);
    const [selectedPoint, setSelectedPoint] = useState(null);
    // Drive the 3D arrow/sphere size band; the map still starts from
    // INITIAL_VIEW_STATE.
    const [zoom, setZoom] = useState(INITIAL_VIEW_STATE.zoom);
    // The model/attribution card is collapsed to a single small button so it
    // does not cover the map by default.
    const [infoOpen, setInfoOpen] = useState(false);
    // Height reference for the 3D InSAR symbols. H_REF is relative to the DEM
    // and is the default; H places them at their absolute measured height.
    const [heightMode, setHeightMode] = useState('h_ref');
    // Per-track shapes (default) or the 3D LOS arrow / near-zero sphere split.
    const [symbolMode, setSymbolMode] = useState('shapes');
    // Per-track colour attribute and scale. Seeded from the manifest once it
    // resolves, then preserved across re-renders so user selections are not
    // reset. Session-only; a reload returns to VEL_AVG on every track.
    const [trackColorSettings, setTrackColorSettings] = useState({});
    // Opacity of the four bridge OBJ parts; 1 keeps the as-built look, 0 hides it.
    const [bridgeOpacity, setBridgeOpacity] = useState(1);
    // Reliability cutoff for the selected-point 2D chart dots. Session-only,
    // like the other map settings; changing it recolours the open chart.
    const [reliabilityThreshold, setReliabilityThreshold] = useState(
        RELIABILITY_THRESHOLD_DEFAULT
    );
    // Chart-only λ multipliers for the two turquoise offset series. Kept as
    // strings so intermediate input such as `0.` is allowed while typing.
    const [plusOffsetFactor, setPlusOffsetFactor] = useState(
        String(DEFAULT_OFFSET_FACTOR)
    );
    const [minusOffsetFactor, setMinusOffsetFactor] = useState(
        String(DEFAULT_OFFSET_FACTOR)
    );
    // Pilot overlays are display-only and independent of the InSAR tracks:
    // both are on by default and can be toggled without touching the layers.
    const [aoiVisible, setAoiVisible] = useState(true);
    const [profileVisible, setProfileVisible] = useState(true);
    // The AOI can be shown as a soft translucent prism to spot points that
    // fall inside the footprint; off by default.
    const [aoiExtruded, setAoiExtruded] = useState(false);
    const [aoi, setAoi] = useState({ status: 'loading', rings: [], error: null });
    const [profile, setProfile] = useState({
        status: 'loading',
        paths: [],
        error: null,
    });

    // Fetch the manifest once on mount. A failure is manifest-level: no tracks
    // are substituted, and the panel explains how to fix access.
    useEffect(() => {
        let cancelled = false;
        loadTracksManifest()
            .then(({ tracks: loadedTracks, warnings }) => {
                if (cancelled) return;
                setTracksConfig(loadedTracks);
                setManifestWarnings(warnings);
                setManifestStatus('ready');
                // Seed colour settings for every manifest track in the same
                // update so the first render with tracks already has them.
                setTrackColorSettings((previous) => {
                    const next = { ...previous };
                    for (const track of loadedTracks) {
                        if (!next[track.id]) {
                            next[track.id] = {
                                attribute: 'VEL_AVG',
                                scaleId: COLOR_ATTRIBUTE_BY_KEY.VEL_AVG.defaultScaleId,
                            };
                        }
                    }
                    return next;
                });
            })
            .catch((error) => {
                if (cancelled) return;
                setManifestError(errorMessage(error));
                setManifestStatus('error');
            });
        return () => {
            cancelled = true;
        };
    }, []);

    // Load the two pilot overlays in parallel once. They are separate from the
    // manifest flow above so one failing GeoJSON cannot block the other, and
    // unmount aborts are not reported as errors.
    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;

        loadAoiRings(signal)
            .then((rings) => {
                if (signal.aborted) return;
                setAoi({ status: 'ready', rings, error: null });
            })
            .catch((error) => {
                if (signal.aborted || error?.name === 'AbortError') return;
                setAoi({ status: 'error', rings: [], error: errorMessage(error) });
            });

        loadProfilePaths(signal)
            .then((paths) => {
                if (signal.aborted) return;
                setProfile({ status: 'ready', paths, error: null });
            })
            .catch((error) => {
                if (signal.aborted || error?.name === 'AbortError') return;
                setProfile({
                    status: 'error',
                    paths: [],
                    error: errorMessage(error),
                });
            });

        return () => controller.abort();
    }, []);

    // Load one track once and cache its features; re-enabling a ready track is
    // instant and never refetches. Disabling does not abort or evict.
    const loadTrack = useCallback((id) => {
        const track = tracksConfig.find((entry) => entry.id === id);
        if (!track || inFlight.current.has(id)) return;

        setTracks((previous) => (previous[id]?.status === 'ready'
            ? previous
            : {
                ...previous,
                [id]: {
                    status: 'loading',
                    features: null,
                    wavelength: null,
                    wavelengthError: null,
                    error: null,
                },
            }));

        const controller = new AbortController();
        // Started before the parquet load so both requests overlap. This helper
        // never rejects, so a metadata failure can never fail the track.
        const metadataPromise = fetchTrackWavelength(track.metadataUrl);
        const promise = (async () => {
            try {
                const result = await load(track.url, ParquetArrowLoader, {
                    worker: false,
                    parquet: { wasmUrl: PARQUET_WASM_URL },
                    fetch: { signal: controller.signal },
                });
                if (controller.signal.aborted) return;

                const table = result?.data;
                if (!table || typeof table.numRows !== 'number' || table.numRows === 0) {
                    throw new Error('The parquet response contained no rows.');
                }

                const features = buildPointFeatures(table, track);
                if (features.length === 0) {
                    throw new Error('No valid point coordinates found in LON/LAT or geometry.');
                }

                const colorStats = computeTrackColorStats(features);
                const { wavelength, error: wavelengthError } = await metadataPromise;
                setTracks((previous) => ({
                    ...previous,
                    [id]: {
                        status: 'ready',
                        features,
                        colorStats,
                        wavelength,
                        wavelengthError,
                        error: null,
                    },
                }));

                // A pre-load attribute selection may not exist in this dataset;
                // fall back to the first available attribute in declared order.
                setTrackColorSettings((previous) => {
                    const current = previous[id];
                    if (!current) return previous;
                    const fallback = colorStats[current.attribute]?.available
                        ? current.attribute
                        : (COLOR_ATTRIBUTE_KEYS.find(
                            (key) => colorStats[key]?.available
                        ) ?? 'VEL_AVG');
                    if (fallback === current.attribute) return previous;
                    return {
                        ...previous,
                        [id]: {
                            ...current,
                            attribute: fallback,
                            scaleId: resolveScaleIdForAttribute(
                                current.scaleId,
                                COLOR_ATTRIBUTE_BY_KEY[fallback]
                            ),
                        },
                    };
                });
            } catch (loadError) {
                // Unmount aborts in flight; not a track failure, no state to set.
                if (controller.signal.aborted) return;
                console.error(`❌ Failed to load Mintarder InSAR track ${id}:`, loadError);
                setTracks((previous) => ({
                    ...previous,
                    [id]: {
                        status: 'error',
                        features: null,
                        wavelength: null,
                        wavelengthError: null,
                        error: describeLoadError(track, loadError),
                    },
                }));
            } finally {
                inFlight.current.delete(id);
            }
        })();

        inFlight.current.set(id, { promise, controller });
    }, [tracksConfig]);

    // Pick the default visible track once the manifest has resolved. The ref
    // makes this a one-shot: a later render or manifest state update must not
    // re-enable a track the user disabled.
    useEffect(() => {
        if (tracksConfig.length === 0 || firstTrackInitialised.current) return;
        firstTrackInitialised.current = true;
        const firstTrackId = tracksConfig[0].id;
        setVisibleTrackIds(new Set([firstTrackId]));
        loadTrack(firstTrackId);
    }, [tracksConfig, loadTrack]);

    // Abort any pending track load when the map unmounts.
    useEffect(() => () => {
        for (const { controller } of inFlight.current.values()) controller.abort();
        inFlight.current.clear();
    }, []);

    const visibleTracks = tracksConfig.filter((track) => visibleTrackIds.has(track.id));
    const failedTracks = visibleTracks.filter((track) => tracks[track.id]?.status === 'error');
    const loadingTracks = visibleTracks.filter(
        (track) => !tracks[track.id] || tracks[track.id].status === 'loading'
    );

    const handleToggleTrack = useCallback((id) => {
        const state = tracks[id];
        if (visibleTrackIds.has(id)) {
            // A failed, still-enabled track is retried by clicking it again; an
            // error is the only state where the click does not hide the track.
            if (state?.status === 'error') {
                loadTrack(id);
                return;
            }
            setVisibleTrackIds((previous) => {
                const next = new Set(previous);
                next.delete(id);
                return next;
            });
            setHoveredPoint((previous) => (previous?.trackId === id ? null : previous));
            setSelectedPoint((previous) => (previous?.trackId === id ? null : previous));
            return;
        }

        setVisibleTrackIds((previous) => {
            const next = new Set(previous);
            next.add(id);
            return next;
        });
        if (state?.status !== 'ready') loadTrack(id);
    }, [visibleTrackIds, tracks, loadTrack]);

    // One resolved colour config per track. The effective attribute falls back
    // to the first available one when the stored selection is missing from the
    // loaded dataset, so the picker and the colours never disagree. Domains are
    // fixed per attribute so every track shares one scale range.
    const trackColorConfig = useMemo(() => {
        const configs = {};
        for (const track of tracksConfig) {
            const state = tracks[track.id];
            // The manifest and its colour seeds land in the same update, but a
            // fallback keeps the first render safe if they ever split.
            const settings = trackColorSettings[track.id] ?? {
                attribute: 'VEL_AVG',
                scaleId: COLOR_ATTRIBUTE_BY_KEY.VEL_AVG.defaultScaleId,
            };

            const attribute = state?.status === 'ready'
                && !state.colorStats?.[settings.attribute]?.available
                ? (COLOR_ATTRIBUTE_KEYS.find((key) => state.colorStats?.[key]?.available)
                    ?? 'VEL_AVG')
                : settings.attribute;

            const attributeDef = COLOR_ATTRIBUTE_BY_KEY[attribute];
            const scaleDef = TRACK_COLOR_SCALE_BY_ID[settings.scaleId]
                ?? TRACK_COLOR_SCALE_BY_ID[attributeDef.defaultScaleId];
            const domain = attributeDef.domain;

            configs[track.id] = {
                attribute,
                scaleDef,
                domain,
                scale: buildTrackColorScale(scaleDef, domain),
                // Retrigger only this track when its attribute or scale changes.
                colorKey: `${attribute}|${scaleDef.id}`,
            };
        }
        return configs;
    }, [tracks, trackColorSettings, tracksConfig]);

    const handleTrackAttributeChange = useCallback((id, attribute) => {
        setTrackColorSettings((previous) => {
            const current = previous[id];
            const attributeDef = COLOR_ATTRIBUTE_BY_KEY[attribute];
            if (!current || !attributeDef) return previous;
            return {
                ...previous,
                [id]: {
                    ...current,
                    attribute,
                    scaleId: resolveScaleIdForAttribute(current.scaleId, attributeDef),
                },
            };
        });
    }, []);

    const handleTrackScaleChange = useCallback((id, scaleId) => {
        setTrackColorSettings((previous) => ({
            ...previous,
            [id]: { ...previous[id], scaleId },
        }));
    }, []);

    // Selection carries its track already; the timeline reads the d_* samples
    // materialised at load time, so no Arrow table lookup is needed.
    const selectedFeature = selectedPoint;
    const selectedTrackState = selectedFeature
        ? tracks[selectedFeature.trackId]
        : null;

    // Hover tooltip: the value of the attribute currently driving the hovered
    // track's colour scale.
    const hoveredValue = useMemo(() => {
        if (!hoveredPoint) return null;
        const state = tracks[hoveredPoint.trackId];
        if (state?.status !== 'ready') return null;
        const feature = state.features.find(
            (entry) => entry.arrowIndex === hoveredPoint.arrowIndex
        );
        const colorConfig = trackColorConfig[hoveredPoint.trackId];
        if (!feature || !colorConfig) return null;
        const attributeDef = COLOR_ATTRIBUTE_BY_KEY[colorConfig.attribute];
        if (!attributeDef) return null;
        return {
            label: attributeDef.label,
            unit: attributeDef.unit,
            decimals: attributeDef.decimals ?? 2,
            value: readColorAttribute(feature, colorConfig.attribute),
        };
    }, [hoveredPoint, tracks, trackColorConfig]);

    const handleHover = useCallback((info) => {
        const next = isPointLayer(info.layer?.id) && info.object
            ? {
                trackId: info.object.trackId,
                arrowIndex: info.object.arrowIndex,
                x: info.x,
                y: info.y,
            }
            : null;
        setHoveredPoint((previous) => {
            if (!previous && !next) return previous;
            if (previous && next
                && previous.trackId === next.trackId
                && previous.arrowIndex === next.arrowIndex) {
                return previous;
            }
            return next;
        });
    }, []);

    const handleClick = useCallback((info) => {
        if (isPointLayer(info.layer?.id) && info.object) {
            setSelectedPoint(info.object);
        } else {
            setSelectedPoint(null);
        }
    }, []);

    // Tracks without an A/D orbit cannot orient an arrow. They stay available
    // in the shape view and are listed in the panel while arrows are active.
    const arrowHiddenTrackIds = useMemo(
        () => tracksConfig.filter((track) => track.orbit == null).map((track) => track.id),
        [tracksConfig]
    );

    // Switching into arrow mode may leave a selection on a now-hidden track.
    // Clear it so the cyan ring does not float around an invisible symbol.
    useEffect(() => {
        if (symbolMode !== 'arrows') return;
        const hasNoOrbit = (trackId) =>
            tracksConfig.find((track) => track.id === trackId)?.orbit == null;
        setSelectedPoint((previous) =>
            (previous && hasNoOrbit(previous.trackId) ? null : previous));
        setHoveredPoint((previous) =>
            (previous && hasNoOrbit(previous.trackId) ? null : previous));
    }, [symbolMode, tracksConfig]);

    // Shared anchor for the point symbols and the selection ring. H_REF is
    // measured above the local ground, H is absolute, and H_dem is the ground
    // elevation. Convert between the two datums when the selected value is
    // missing instead of swapping the raw value, which would shift the symbol by
    // the whole terrain height. Height mode is global: it applies to every
    // visible track.
    const getAnchorPosition = useCallback((feature) => {
        const properties = feature?.properties ?? {};
        const h = parseOptionalNumber(properties.H);
        const hRef = parseOptionalNumber(properties.H_REF);
        const hDem = parseOptionalNumber(properties.H_dem);
        const groundRelative = hRef ?? (h != null && hDem != null ? h - hDem : null);
        const absolute = h ?? (hRef != null && hDem != null ? hRef + hDem : null);
        const height = (heightMode === 'h_ref' ? groundRelative : absolute) ?? 0;
        return [properties.LON, properties.LAT, height];
    }, [heightMode]);

    // Half-height from the anchor to the rendered symbol's vertical centre, using
    // the same formulas as the meshes so the selection ring cannot drift.
    const getSymbolCenterOffsetMeters = useCallback((feature, track, kind) => {
        if (kind === 'arrow') {
            const relLen = parseOptionalNumber(
                feature?.properties?.REL_LEN ?? feature?.properties?.rel_len
            );
            return computeArrowRaiseMeters(relLen, zoom);
        }

        // Arrow mode renders near-zero points as spheres, not as the track shape.
        if (symbolMode === 'arrows') {
            return getTrackSymbolSizeMeters('sphere', TRACK_SHAPE_RADIUS_METERS, zoom);
        }

        const size = getTrackSymbolSizeMeters(track.symbol, TRACK_SHAPE_RADIUS_METERS, zoom);
        return track.symbol === 'cone' ? size * CONE_RING_CENTER_SCALE : size;
    }, [symbolMode, zoom]);

    const terrainLayer = useMemo(
        () =>
            new CogTerrainLayer({
                id: 'terrain-elevation',
                elevationData: TERRAIN_URL,
                isTiled: true,
                tileSize: 256,
                minZoom: 10,
                maxZoom: 15,
                // Glaze mode: the basemap and relief mask provide the visible
                // surface; the terrain pass only writes the height map.
                operation: 'terrain',
                onZRangeUpdate,
                pickable: false,
                terrainOptions: TERRAIN_OPTIONS,
            }),
        [onZRangeUpdate]
    );

    // zRange keeps the draped basemap tiles from being frustum-culled in the
    // pitched view; TerrainExtension drapes them onto the DEM mesh.
    const baseMapLayer = useMemo(
        () =>
            new TileLayer({
                id: 'base-map',
                data: cartoLightBasemapUrl,
                minZoom: 0,
                maxZoom: 19,
                tileSize: 256,
                zRange,
                extensions: [new TerrainExtension()],
                renderSubLayers: (props) => {
                    const { west, south, east, north } = props.tile.bbox;
                    return new BitmapLayer(props, {
                        data: null,
                        image: props.data,
                        bounds: [west, south, east, north],
                    });
                },
            }),
        [zRange]
    );

    // On-the-fly Swiss relief glaze: a transparent kernel-derived shade mask
    // composited over the draped basemap. Same options as the sandbox's
    // CogTerrainKernel/Tabqa glaze modes; clamped to the DEM mesh.
    const reliefGlazeLayer = useMemo(
        () =>
            new CogBitmapLayer({
                id: 'relief-glaze-overlay',
                rasterData: TERRAIN_URL,
                isTiled: true,
                tileSize: 256,
                minZoom: 10,
                maxZoom: 15,
                zRange,
                clampToTerrain: true,
                extensions: [new TerrainExtension()],
                cogBitmapOptions: {
                    type: 'image',
                    useReliefGlaze: true,
                    noDataValue: 0,
                    useChannel: 1,
                    swissSlopeWeight: 0.3,
                    zFactor: 10,
                    maxGlazeAlpha: 80,
                },
            }),
        // Recreate after the terrain height map is available so the clamped
        // relief overlay picks up the DEM instead of staying at z=0.
        [zRange]
    );

    const bridgeLayers = useMemo(
        () =>
            PARTS.map(
                (part) =>
                    new SimpleMeshLayer({
                        id: `mintarder-${part.id}`,
                        data: [{}],
                        mesh: `${ASSET_BASE}/${part.file}`,
                        loaders: [OBJLoader],
                        // LNGLAT keeps one anchor for the whole rigid mesh, so
                        // TerrainExtension offset samples the DEM at ANCHOR once
                        // instead of warping the deck to the terrain per vertex.
                        coordinateSystem: COORDINATE_SYSTEM.LNGLAT,
                        getPosition: () => [ANCHOR[0], ANCHOR[1], 0],
                        getScale: () => [1, 1, 1],
                        getOrientation: () => [0, 0, 0],
                        getColor: () => part.color,
                        getPolygonOffset: () => [0, 0],
                        material: MATERIAL,
                        // Re-run once the terrain height map is available.
                        updateTriggers: { getPosition: [zRange] },
                        // Offset mode lifts the local ENU mesh by the DEM
                        // height sampled under the ANCHOR.
                        extensions: [new TerrainExtension()],
                        terrainDrawMode: 'offset',
                        opacity: bridgeOpacity,
                        // Skip the draw entirely when fully transparent.
                        visible: bridgeOpacity > 0,
                        pickable: false,
                    })
            ),
        // Same reason as the glaze overlay: re-apply the terrain offset once
        // the height map exists.
        [zRange, bridgeOpacity]
    );

    // Same Poláky split, done once per ready track: |VEL_AVG| <= 0.5 mm/yr ->
    // sphere, everything else -> the seven-part 3D LOS arrow composite. The
    // split is cached against the track's feature array, so loading another
    // track does not recreate this track's data references and make deck.gl
    // re-upload its attributes. Shape view draws one mesh per track and does
    // not need the split at all.
    const symbolCache = useRef(new WeakMap());
    const trackSymbols = useMemo(() => {
        const symbols = {};
        if (symbolMode !== 'arrows') return symbols;
        for (const track of tracksConfig) {
            const state = tracks[track.id];
            if (state?.status !== 'ready') continue;
            let split = symbolCache.current.get(state.features);
            if (!split) {
                const arrows = [];
                const spheres = [];
                for (const feature of state.features) {
                    (isNearZeroVelocity(feature) ? spheres : arrows).push(feature);
                }
                split = { arrows, spheres };
                symbolCache.current.set(state.features, split);
            }
            symbols[track.id] = split;
        }
        return symbols;
    }, [tracks, symbolMode, tracksConfig]);

    const pointSymbolLayers = useMemo(() => {
        const hoveredTrackId = hoveredPoint?.trackId ?? null;
        const hoveredArrowIndex = hoveredPoint?.arrowIndex ?? null;

        const useTerrainOffset = heightMode === 'h_ref';
        // Extensions cannot be reliably added/removed on an existing layer id.
        // Give each height mode its own ids so switching remounts the layers
        // with/without TerrainExtension instead of reusing stale state.
        const terrainOffsetProps = useTerrainOffset
            ? {
                // Offset mode lifts each symbol by the DEM height at its own
                // lon/lat, then H_REF is the height above that ground.
                extensions: [new TerrainExtension()],
                terrainDrawMode: 'offset',
            }
            : {};

        const symbolLayers = [];
        for (const track of tracksConfig) {
            if (!visibleTrackIds.has(track.id)) continue;
            const state = tracks[track.id];
            if (state?.status !== 'ready') continue;
            // Arrow headings need a known A/D orbit; without one the track is
            // shown only in the shape view.
            if (symbolMode === 'arrows' && track.orbit == null) continue;
            const symbols = trackSymbols[track.id];
            const colorConfig = trackColorConfig[track.id];

            // Track-scoped hover highlight: only this track's matching point
            // flashes cyan. Selection is drawn by the ring layer instead, so the
            // selected symbol keeps its data-driven colour.
            const getSymbolColor = (feature) => {
                const isHovered = hoveredArrowIndex != null
                    && hoveredTrackId === track.id
                    && feature.arrowIndex === hoveredArrowIndex;
                if (isHovered) return SELECTION_COLOR;
                const value = readColorAttribute(feature, colorConfig.attribute);
                if (value == null) return MISSING_VALUE_COLOR;
                const [r, g, b] = colorConfig.scale(value).rgb();
                return [r, g, b, 255];
            };
            const updateTriggers = {
                // Track-scoped: only this track's hover or colour config can
                // change, so other tracks skip their colour update.
                getColor: [
                    hoveredTrackId === track.id ? hoveredArrowIndex : null,
                    colorConfig.colorKey,
                ],
                // Force the anchors to re-evaluate when the DEM height map arrives.
                getPosition: [zRange],
            };
            const pointLayerPrefix = `${POINTS_LAYER_PREFIX}-${track.id}-${heightMode}-${symbolMode}`;

            if (symbolMode === 'shapes') {
                symbolLayers.push(
                    build3dLosTrackSymbolLayer({
                        id: `${pointLayerPrefix}-shape`,
                        data: state.features,
                        shape: track.symbol,
                        zoom,
                        radiusMeters: TRACK_SHAPE_RADIUS_METERS,
                        pickable: true,
                        getPosition: getAnchorPosition,
                        ...terrainOffsetProps,
                        getColor: getSymbolColor,
                        updateTriggers,
                    })
                );
                continue;
            }

            if (!symbols) continue;

            symbolLayers.push(
                ...build3dLosArrowLayers({
                    idPrefix: pointLayerPrefix,
                    data: symbols.arrows,
                    zoom,
                    orbit: track.orbit,
                    pickable: true,
                    getPosition: getAnchorPosition,
                    ...terrainOffsetProps,
                    getColor: getSymbolColor,
                    updateTriggers,
                }),
                build3dLosSphereLayer({
                    id: `${pointLayerPrefix}-spheres`,
                    data: symbols.spheres,
                    zoom,
                    radiusMeters: TRACK_SHAPE_RADIUS_METERS,
                    pickable: true,
                    getPosition: getAnchorPosition,
                    ...terrainOffsetProps,
                    getColor: getSymbolColor,
                    updateTriggers,
                })
            );
        }
        return symbolLayers;
    }, [tracks, trackSymbols, visibleTrackIds, zoom, hoveredPoint, heightMode, symbolMode, zRange, trackColorConfig, getAnchorPosition, tracksConfig]);

    // Selection is drawn as a horizontal cyan ring at the symbol's vertical
    // centre, so the selected symbol keeps its data-driven colour.
    const selectionRingLayer = useMemo(() => {
        if (!selectedPoint) return null;
        if (tracks[selectedPoint.trackId]?.status !== 'ready') return null;

        const track = tracksConfig.find((entry) => entry.id === selectedPoint.trackId);
        if (!track) return null;

        // Match the rendered symbol: in arrow mode a non-near-zero point is the
        // 3D arrow composite; near-zero points are spheres in both modes.
        const kind = symbolMode === 'arrows' && !isNearZeroVelocity(selectedPoint)
            ? 'arrow'
            : 'shape';
        return buildSelectionRingLayer({
            id: `${POINTS_LAYER_PREFIX}-${selectedPoint.trackId}-${heightMode}-${symbolMode}-selection-ring`,
            feature: selectedPoint,
            getAnchorPosition,
            zoom,
            kind,
            centerOffsetMeters: getSymbolCenterOffsetMeters(selectedPoint, track, kind),
            useTerrainOffset: heightMode === 'h_ref',
            color: SELECTION_COLOR,
        });
    }, [
        selectedPoint,
        tracks,
        symbolMode,
        heightMode,
        zoom,
        getAnchorPosition,
        getSymbolCenterOffsetMeters,
        tracksConfig,
    ]);

    // Pilot overlays. Both follow the terrain so the profile line stays on the
    // AOI centreline in the pitched view; the profile is depth-tested so the
    // bridge geometry occludes it like any other ground feature.
    const aoiLayer = useMemo(() => (
        aoiVisible && aoi.status === 'ready' && aoi.rings.length > 0
            ? buildAoiLayer(aoi.rings, zRange)
            : null
    ), [aoiVisible, aoi, zRange]);

    const profileLayer = useMemo(() => (
        profileVisible && profile.status === 'ready' && profile.paths.length > 0
            ? buildProfileLayer(profile.paths, zRange)
            : null
    ), [profileVisible, profile, zRange]);

    const aoiExtrusionLayer = useMemo(() => (
        aoiVisible && aoiExtruded && aoi.status === 'ready' && aoi.rings.length > 0
            ? buildAoiExtrusionLayer(aoi.rings, zRange)
            : null
    ), [aoiVisible, aoiExtruded, aoi, zRange]);

    // One legend per visible ready track, showing that track's effective
    // attribute, scale and fixed attribute domain.
    const legendTracks = useMemo(
        () => tracksConfig
            .filter((track) => visibleTrackIds.has(track.id)
                && tracks[track.id]?.status === 'ready')
            .map((track) => ({
                track,
                config: trackColorConfig[track.id],
                points: tracks[track.id].features.length,
            })),
        [tracks, visibleTrackIds, trackColorConfig, tracksConfig]
    );

    // Every manifest track is listed in the info card, whether or not it has
    // been enabled yet. Counts and wavelength appear once the track is ready.
    const trackSummaries = useMemo(
        () => tracksConfig.map((track) => {
            const state = tracks[track.id];
            const isReady = state?.status === 'ready';
            const isArrowView = symbolMode === 'arrows';
            return {
                id: track.id,
                label: trackLabel(track),
                status: state?.status ?? 'idle',
                points: isReady ? state.features.length : null,
                spheres: isReady && isArrowView
                    ? (trackSymbols[track.id]?.spheres.length ?? 0)
                    : null,
                arrows: isReady && isArrowView
                    ? (trackSymbols[track.id]?.arrows.length ?? 0)
                    : null,
                symbolLabel: track.symbolLabel,
                wavelength: isReady ? state.wavelength : null,
                parquetFile: fileNameFromUrl(track.url),
                metadataFile: fileNameFromUrl(track.metadataUrl),
                classificationFile: fileNameFromUrl(track.classificationUrl),
            };
        }),
        [tracksConfig, tracks, trackSymbols, symbolMode]
    );

    const layers = useMemo(
        () => [
            terrainLayer,
            baseMapLayer,
            reliefGlazeLayer,
            // AOI sits on the terrain, below points and bridge.
            ...(aoiLayer ? [aoiLayer] : []),
            // Points first, bridge last: a faded bridge blends over the
            // symbols behind it, so they read as under the model instead of
            // on top of it. Opaque points still depth-cull the bridge.
            ...pointSymbolLayers,
            ...(selectionRingLayer ? [selectionRingLayer] : []),
            ...bridgeLayers,
            // After the opaque scene: depth testing then tints only what is
            // behind the translucent walls, so containment reads correctly.
            ...(aoiExtrusionLayer ? [aoiExtrusionLayer] : []),
            // Profile line last: always-on-top annotation over terrain/bridge.
            ...(profileLayer ? [profileLayer] : []),
        ],
        [
            terrainLayer,
            baseMapLayer,
            reliefGlazeLayer,
            aoiLayer,
            aoiExtrusionLayer,
            bridgeLayers,
            pointSymbolLayers,
            selectionRingLayer,
            profileLayer,
        ]
    );

    return (
        <div style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}>
            <DeckGL
                initialViewState={INITIAL_VIEW_STATE}
                controller={true}
                onViewStateChange={({ viewState }) => setZoom(viewState.zoom)}
                layers={layers}
                // The 3D symbols are small; widen picking a little so hover/click
                // land reliably.
                pickingRadius={6}
                onHover={handleHover}
                onClick={handleClick}
                getCursor={() => (hoveredPoint != null ? 'pointer' : 'grab')}
            />

            {hoveredValue && hoveredPoint?.x != null && (
                <div
                    style={{
                        position: 'absolute',
                        left: hoveredPoint.x + 14,
                        top: hoveredPoint.y + 14,
                        zIndex: 15,
                        pointerEvents: 'none',
                        padding: '3px 7px',
                        borderRadius: 4,
                        background: 'rgba(255, 255, 255, 0.95)',
                        border: '1px solid #ddd',
                        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.15)',
                        fontFamily: 'system-ui, sans-serif',
                        fontSize: 11,
                        color: '#333',
                        whiteSpace: 'nowrap',
                    }}
                >
                    <span style={{ color: '#888' }}>{hoveredValue.label}</span>{' '}
                    <b style={{ fontWeight: 600 }}>
                        {hoveredValue.value == null
                            ? '–'
                            : hoveredValue.value.toFixed(hoveredValue.decimals)}
                    </b>
                    {hoveredValue.unit
                        ? <span style={{ color: '#888' }}> {hoveredValue.unit}</span>
                        : null}
                </div>
            )}

            <div
                style={{
                    position: 'absolute',
                    top: 12,
                    left: 12,
                    zIndex: 10,
                    width: 320,
                    minWidth: 260,
                    maxWidth: 'min(340px, calc(100vw - 24px))',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'stretch',
                    gap: 6,
                    padding: '6px 10px',
                    borderRadius: 6,
                    background: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #ddd',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                    maxHeight: 'calc(100vh - 24px)',
                    overflowY: 'auto',
                    fontFamily: 'system-ui, sans-serif',
                    fontSize: 11,
                    color: '#333',
                }}
            >
                {manifestStatus === 'loading' && (
                    <div style={{ color: '#555', padding: '4px 0' }}>
                        Loading track manifest…
                    </div>
                )}

                {manifestStatus === 'error' && (
                    <div
                        style={{
                            border: '1px solid #a00000',
                            borderRadius: 4,
                            padding: '6px 8px',
                            background: '#fff5f5',
                            color: '#a00000',
                            lineHeight: 1.45,
                        }}
                    >
                        <div style={{ fontWeight: 600, marginBottom: 2 }}>
                            Track manifest unavailable
                        </div>
                        <div style={{ wordBreak: 'break-all' }}>{MANIFEST_URL}</div>
                        <div>{manifestError}</div>
                        {isAccessError(manifestError) && (
                            <div style={{ marginTop: 4 }}>
                                The URL may open in a browser tab and still fail
                                here: that is not a CORS request. Make
                                tracks_files.json and the individual track files
                                publicly readable and CORS-enabled, then reload
                                this page.
                            </div>
                        )}
                    </div>
                )}

                {manifestWarnings.length > 0 && (
                    <div
                        style={{
                            border: '1px solid #d9a300',
                            borderRadius: 4,
                            padding: '6px 8px',
                            background: '#fffbe6',
                            color: '#7a5a00',
                            lineHeight: 1.45,
                        }}
                    >
                        <div style={{ fontWeight: 600, marginBottom: 2 }}>
                            Track manifest warnings
                        </div>
                        {manifestWarnings.map((warning, index) => (
                            <div key={`${index}-${warning}`}>{warning}</div>
                        ))}
                    </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <label
                        htmlFor="mintarder-height-mode"
                        style={{ fontSize: 11, color: '#555', whiteSpace: 'nowrap' }}
                    >
                        Point height
                    </label>
                    <select
                        id="mintarder-height-mode"
                        value={heightMode}
                        onChange={(event) => setHeightMode(event.target.value)}
                        style={{
                            padding: '3px 6px',
                            border: '1px solid #bbb',
                            borderRadius: 4,
                            background: '#fff',
                            color: '#333',
                            fontFamily: 'inherit',
                            fontSize: 11,
                            cursor: 'pointer',
                        }}
                    >
                        <option value="h_ref">H_REF (above DEM)</option>
                        <option value="h">H (absolute)</option>
                    </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div
                        id="mintarder-symbols-label"
                        style={{ fontSize: 11, color: '#555', whiteSpace: 'nowrap' }}
                    >
                        Symbols
                    </div>
                    <div
                        role="group"
                        aria-labelledby="mintarder-symbols-label"
                        style={{ display: 'flex', gap: 4 }}
                    >
                        {SYMBOL_VIEWS.map((view) => {
                            const isActive = symbolMode === view.id;
                            return (
                                <button
                                    key={view.id}
                                    type="button"
                                    onClick={() => setSymbolMode(view.id)}
                                    aria-pressed={isActive}
                                    style={toggleButtonStyle(isActive)}
                                >
                                    {view.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {symbolMode === 'arrows' && arrowHiddenTrackIds.length > 0 && (
                    <div style={{ color: '#7a5a00', lineHeight: 1.45 }}>
                        Not shown in Arrows + circles:{' '}
                        {arrowHiddenTrackIds.join(', ')} (no A/D orbit suffix).
                    </div>
                )}

                <div
                    id="mintarder-tracks-label"
                    style={{ fontSize: 11, color: '#555', fontWeight: 600 }}
                >
                    Tracks
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {tracksConfig.map((track) => (
                        <TrackColorSection
                            key={track.id}
                            track={track}
                            enabled={visibleTrackIds.has(track.id)}
                            state={tracks[track.id]}
                            settings={trackColorSettings[track.id] ?? {
                                attribute: 'VEL_AVG',
                                scaleId: COLOR_ATTRIBUTE_BY_KEY.VEL_AVG.defaultScaleId,
                            }}
                            colorConfig={trackColorConfig[track.id]}
                            onToggle={handleToggleTrack}
                            onAttributeChange={handleTrackAttributeChange}
                            onScaleChange={handleTrackScaleChange}
                            showSymbol={symbolMode === 'shapes'}
                        />
                    ))}
                </div>

                <div
                    style={{
                        marginTop: 10,
                        paddingTop: 10,
                        borderTop: '1px solid #e2e2e2',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'baseline',
                            justifyContent: 'space-between',
                            marginBottom: 4,
                        }}
                    >
                        <label
                            htmlFor="mintarder-bridge-opacity"
                            style={{ fontSize: 11, color: '#555' }}
                        >
                            Bridge opacity
                        </label>
                        <span style={{ fontSize: 11, color: '#555', fontVariantNumeric: 'tabular-nums' }}>
                            {Math.round(bridgeOpacity * 100)}%
                        </span>
                    </div>
                    <input
                        id="mintarder-bridge-opacity"
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={Math.round(bridgeOpacity * 100)}
                        onChange={(event) => setBridgeOpacity(Number(event.target.value) / 100)}
                        style={{ width: '100%', cursor: 'pointer', margin: 0 }}
                    />

                    <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input
                            id="mintarder-aoi-toggle"
                            type="checkbox"
                            checked={aoiVisible}
                            onChange={(event) => setAoiVisible(event.target.checked)}
                            aria-describedby={aoi.status === 'error'
                                ? 'mintarder-aoi-error'
                                : undefined}
                        />
                        <label
                            htmlFor="mintarder-aoi-toggle"
                            style={{ fontSize: 11, color: '#555' }}
                        >
                            Study area
                        </label>
                        <span
                            aria-hidden="true"
                            style={{
                                width: 14,
                                height: 2,
                                background: '#0066cc',
                                borderRadius: 1,
                            }}
                        />
                        <span
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                            }}
                        >
                            <input
                                id="mintarder-aoi-extrude"
                                type="checkbox"
                                checked={aoiExtruded}
                                onChange={(event) => setAoiExtruded(event.target.checked)}
                                disabled={!aoiVisible}
                            />
                            <label
                                htmlFor="mintarder-aoi-extrude"
                                style={{ fontSize: 11, color: aoiVisible ? '#555' : '#aaa' }}
                            >
                                Extrude
                            </label>
                        </span>
                    </div>
                    {aoi.status === 'error' && (
                        <OverlayError
                            id="mintarder-aoi-error"
                            url={AOI_GEOJSON_URL}
                            error={aoi.error}
                        />
                    )}

                    <div style={{ marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <input
                            id="mintarder-profile-toggle"
                            type="checkbox"
                            checked={profileVisible}
                            onChange={(event) => setProfileVisible(event.target.checked)}
                            aria-describedby={profile.status === 'error'
                                ? 'mintarder-profile-error'
                                : undefined}
                        />
                        <label
                            htmlFor="mintarder-profile-toggle"
                            style={{ fontSize: 11, color: '#555' }}
                        >
                            Profile line
                        </label>
                        <span
                            aria-hidden="true"
                            style={{
                                width: 14,
                                height: 2,
                                background: '#e67800',
                                borderRadius: 1,
                            }}
                        />
                    </div>
                    {profile.status === 'error' && (
                        <OverlayError
                            id="mintarder-profile-error"
                            url={PROFILE_GEOJSON_URL}
                            error={profile.error}
                        />
                    )}
                </div>
            </div>

            {visibleTracks.length > 0 && loadingTracks.length === visibleTracks.length && (
                <div
                    style={{
                        position: 'absolute',
                        top: 10,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        zIndex: 20,
                        padding: '6px 12px',
                        borderRadius: 6,
                        background: 'rgba(255, 255, 255, 0.95)',
                        border: '1px solid #ddd',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
                        fontFamily: 'system-ui, sans-serif',
                        fontSize: 11,
                        color: '#333',
                    }}
                >
                    Loading InSAR points ({loadingTracks.map((track) => track.id).join(', ')})…
                </div>
            )}

            {failedTracks.length > 0 && (
                <div
                    style={{
                        position: 'absolute',
                        top: 10,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        zIndex: 20,
                        maxWidth: 'min(680px, calc(100% - 24px))',
                        padding: '8px 12px',
                        borderRadius: 6,
                        background: 'rgba(255, 255, 255, 0.98)',
                        border: '1px solid #a00000',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
                        fontFamily: 'system-ui, sans-serif',
                        fontSize: 11,
                        color: '#a00000',
                        pointerEvents: 'auto',
                    }}
                >
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>InSAR layer unavailable</div>
                    {failedTracks.map((track) => (
                        <div key={track.id} style={{ lineHeight: 1.45 }}>
                            {tracks[track.id].error}
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={() => failedTracks.forEach((track) => loadTrack(track.id))}
                        style={{
                            marginTop: 6,
                            padding: '3px 10px',
                            border: '1px solid #a00000',
                            borderRadius: 4,
                            background: '#fff',
                            color: '#a00000',
                            cursor: 'pointer',
                            fontFamily: 'inherit',
                            fontSize: 11,
                        }}
                    >
                        Retry failed
                    </button>
                </div>
            )}

            {legendTracks.length > 0 && (
                <div
                    style={{
                        position: 'absolute',
                        top: 12,
                        right: 12,
                        zIndex: 10,
                        pointerEvents: 'none',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'flex-end',
                        gap: 8,
                        maxHeight: 'calc(100vh - 24px)',
                        overflowY: 'auto',
                    }}
                >
                    {legendTracks.map(({ track, config, points }) => {
                        const attributeDef = COLOR_ATTRIBUTE_BY_KEY[config.attribute];
                        const [min, max] = config.domain;
                        // Ticks follow the attribute's fixed domain, not the
                        // selected scale (any scale can be used on any
                        // attribute). Diverging domains mark 0; sequential ones
                        // have no meaningful zero, so the middle tick is the
                        // midpoint.
                        const isDiverging = attributeDef.kind === 'diverging';
                        const domain = isDiverging
                            ? [min, 0, max]
                            : [min, (min + max) / 2, max];
                        const subtitle = attributeDef.unit
                            ? `${attributeDef.unit} · ${config.scaleDef.shortLabel}`
                            : config.scaleDef.shortLabel;
                        return (
                            <ColorScaleLegend
                                key={track.id}
                                width={128}
                                colorScale={(value) => {
                                    const [r, g, b] = config.scale(value).rgb();
                                    return [r, g, b];
                                }}
                                domain={domain}
                                title={`${trackLabel(track)} · ${config.attribute}`}
                                subtitle={subtitle}
                                tooltip={`${trackLabel(track)} · ${config.attribute} · ${config.scaleDef.label} · ${points.toLocaleString()} pts`}
                                signed={isDiverging}
                            />
                        );
                    })}
                </div>
            )}

            <button
                type="button"
                onClick={() => setInfoOpen((open) => !open)}
                aria-expanded={infoOpen}
                aria-controls="mintarder-map-info"
                aria-label={infoOpen ? 'Hide map information' : 'Show map information'}
                title={infoOpen ? 'Hide map information' : 'Show map information'}
                style={{
                    position: 'absolute',
                    bottom: 8,
                    left: 8,
                    zIndex: 12,
                    width: 28,
                    height: 28,
                    padding: 0,
                    borderRadius: '50%',
                    border: '1px solid #bbb',
                    background: 'rgba(255, 255, 255, 0.95)',
                    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.2)',
                    color: '#1a4f8a',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1,
                }}
            >
                <span
                    style={{
                        fontFamily: infoOpen ? 'system-ui, sans-serif' : 'Georgia, serif',
                        fontStyle: infoOpen ? 'normal' : 'italic',
                        fontWeight: infoOpen ? 400 : 700,
                        fontSize: infoOpen ? 16 : 15,
                    }}
                >
                    {infoOpen ? '×' : 'i'}
                </span>
            </button>

            {infoOpen && (
                <div
                    id="mintarder-map-info"
                    role="region"
                    aria-label="Map information"
                    style={{
                        position: 'absolute',
                        bottom: 44,
                        left: 8,
                        zIndex: 11,
                        width: 430,
                        maxWidth: 'min(430px, calc(100vw - 24px))',
                        maxHeight: 'min(620px, calc(100vh - 96px))',
                        overflowY: 'auto',
                        padding: '12px 14px',
                        borderRadius: 8,
                        border: '1px solid #d3d3d3',
                        background: 'rgba(255, 255, 255, 0.97)',
                        boxShadow: '0 6px 20px rgba(0, 0, 0, 0.22)',
                        fontFamily: 'system-ui, sans-serif',
                        fontSize: 12,
                        lineHeight: 1.5,
                        color: '#333',
                    }}
                >
                    <div style={{ marginBottom: 10 }}>
                        <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.25 }}>
                            Mintarder Ruhrtalbrücke
                        </div>
                        <div style={{ fontSize: 11, color: '#666' }}>
                            A52 · as-built 1966 · simplified LOD model
                        </div>
                    </div>

                    <div style={{ marginBottom: 12 }}>
                        <div style={INFO_SECTION_TITLE_STYLE}>
                            InSAR tracks · {trackSummaries.length} available
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {trackSummaries.map((summary, index) => (
                                <div
                                    key={summary.id}
                                    style={{
                                        paddingTop: index > 0 ? 8 : 0,
                                        marginTop: index > 0 ? 8 : 0,
                                        borderTop: index > 0 ? '1px solid #eee' : 'none',
                                    }}
                                >
                                    <div
                                        style={{
                                            display: 'flex',
                                            justifyContent: 'space-between',
                                            alignItems: 'baseline',
                                            gap: 8,
                                        }}
                                    >
                                        <span style={{ fontWeight: 600 }}>{summary.label}</span>
                                        <span
                                            style={{
                                                fontSize: 11,
                                                color: summary.status === 'error' ? '#a00000' : '#555',
                                                fontVariantNumeric: 'tabular-nums',
                                            }}
                                        >
                                            {summary.points != null
                                                ? `${summary.points.toLocaleString()} pts${summary.wavelength != null ? ` · λ ${summary.wavelength.toFixed(2)} mm` : ''}`
                                                : summary.status === 'loading'
                                                    ? 'loading…'
                                                    : summary.status === 'error'
                                                        ? 'failed'
                                                        : 'not loaded'}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: 11, color: '#555', marginBottom: 4 }}>
                                        {summary.spheres != null
                                            ? `${summary.spheres.toLocaleString()} spheres · ${summary.arrows.toLocaleString()} 3D arrows`
                                            : symbolMode === 'shapes'
                                                ? `one shape per track (${summary.symbolLabel})`
                                                : 'spheres / 3D LOS arrows by VEL_AVG'}
                                    </div>
                                    <div
                                        style={{
                                            display: 'grid',
                                            gridTemplateColumns: '58px minmax(0, 1fr)',
                                            gap: '2px 6px',
                                        }}
                                    >
                                        <span style={INFO_FILE_LABEL_STYLE}>Parquet</span>
                                        <span style={INFO_FILE_VALUE_STYLE}>{summary.parquetFile}</span>
                                        <span style={INFO_FILE_LABEL_STYLE}>Metadata</span>
                                        <span style={INFO_FILE_VALUE_STYLE}>{summary.metadataFile}</span>
                                        <span style={INFO_FILE_LABEL_STYLE}>Class CSV</span>
                                        <span style={INFO_FILE_VALUE_STYLE}>
                                            {summary.classificationFile}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div
                        style={{
                            borderTop: '1px solid #e5e5e5',
                            paddingTop: 8,
                            fontSize: 10,
                            color: '#666',
                        }}
                    >
                        <div>
                            Alignment/anchor:{' '}
                            <a href={OSM_COPYRIGHT_URL} target="_blank" rel="noreferrer" style={ATTRIBUTION_LINK_STYLE}>
                                © OpenStreetMap contributors
                            </a>
                            ,{' '}
                            <a href={ODBL_URL} target="_blank" rel="noreferrer" style={ATTRIBUTION_LINK_STYLE}>
                                ODbL
                            </a>
                            . Bridge dimensions:{' '}
                            <a href={WIKIPEDIA_URL} target="_blank" rel="noreferrer" style={ATTRIBUTION_LINK_STYLE}>
                                Wikipedia „Mintarder Ruhrtalbrücke”
                            </a>
                            ,{' '}
                            <a href={WIKIPEDIA_LICENSE_URL} target="_blank" rel="noreferrer" style={ATTRIBUTION_LINK_STYLE}>
                                CC BY-SA
                            </a>
                            .
                        </div>
                        <div style={{ marginTop: 2 }}>
                            Basemap:{' '}
                            <a href={CARTO_ATTRIBUTION_URL} target="_blank" rel="noreferrer" style={ATTRIBUTION_LINK_STYLE}>
                                © CARTO
                            </a>
                            ,{' '}
                            <a href={OSM_COPYRIGHT_URL} target="_blank" rel="noreferrer" style={ATTRIBUTION_LINK_STYLE}>
                                © OpenStreetMap contributors
                            </a>
                            .
                        </div>
                    </div>
                </div>
            )}

            {selectedFeature && (
                <div
                    style={{
                        position: 'absolute',
                        right: 12,
                        bottom: 12,
                        zIndex: 30,
                        width: 460,
                        maxWidth: 'calc(100% - 24px)',
                        height: 'min(380px, calc(100% - 24px))',
                    }}
                >
                    <TimelineChart
                        feature={selectedFeature}
                        trackLabel={selectedFeature.trackId}
                        onClose={() => setSelectedPoint(null)}
                        classificationUrl={tracksConfig.find(
                            (track) => track.id === selectedFeature.trackId
                        )?.classificationUrl}
                        reliabilityThreshold={reliabilityThreshold}
                        onReliabilityThresholdChange={setReliabilityThreshold}
                        wavelength={selectedTrackState?.wavelength ?? null}
                        wavelengthError={selectedTrackState?.wavelengthError ?? null}
                        plusOffsetFactor={plusOffsetFactor}
                        onPlusOffsetFactorChange={setPlusOffsetFactor}
                        minusOffsetFactor={minusOffsetFactor}
                        onMinusOffsetFactorChange={setMinusOffsetFactor}
                    />
                </div>
            )}
        </div>
    );
}

export default MintarderRuhrtalbruecke;
