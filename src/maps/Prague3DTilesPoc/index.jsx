// Prague 3D buildings — the 16-sheet BD3_Prah_*_shp mosaic converted to a single
// OGC 3D Tiles 1.1 tileset with LoD by poc_pipeline/phase2_multisheet/build_multisheet.py
// in the "3D buildings Prague" working folder.
//
// Levels (refine REPLACE): empty root -> ~2.4 km prisms -> ~1.2 km prisms -> 600 m
// full-detail mesh. Source Z is Bpv metres, which is the same datum as the 1 m Prague
// DTM below, so the tiles are drawn untouched and simply sit on the terrain — no
// vertical offset and no runtime translation.
//
// Layer order matters: the CogTerrainLayer builds the height map and draws the ground
// surface, the Carto basemap is draped on it with TerrainExtension (needs the zRange
// reported by useTerrainZRange or its tiles are frustum-culled in tilted views), and the
// 3D Tiles layer draws on top. Putting the basemap before the terrain hides it.
import {useMemo, useState} from 'react';
import {DeckGL} from '@deck.gl/react';
import {AmbientLight, DirectionalLight, LightingEffect, MapView} from '@deck.gl/core';
import {Tile3DLayer, TileLayer} from '@deck.gl/geo-layers';
import {BitmapLayer} from '@deck.gl/layers';
import {_TerrainExtension as TerrainExtension} from '@deck.gl/extensions';
import {CogTerrainLayer} from '@gisatcz/deckgl-geolib';
import {useTerrainZRange} from '@gisatcz/deckgl-geolib/react';
import {cartoLightBasemapUrl} from '../basemaps';

const TILESET_LOCAL = '/data/prague_3dtiles_all/tileset.json';
const TILESET_REMOTE =
    'https://eu-central-1.linodeobjects.com/gisat-data/3DFlus_GST-22/app-gisat-deckglSandbox/3dtiles/prague_3dtiles_all/tileset.json';
const TILESET_URL =
    import.meta.env.VITE_PRAGUE_TILESET_URL ||
    (import.meta.env.VITE_PRAGUE_TILESET_SOURCE === 'local' ? TILESET_LOCAL : TILESET_REMOTE);

// 1 m Prague DTM COG in Bpv, the same raster the Buildings_3D view uses.
const DTM_URL =
    'https://eu-central-1.linodeobjects.com/gisat-data/3DFlus_GST-22/app-gisat-deckglSandbox/rasters/dtm1m_4326_cog_nodata.tif';

const TERRAIN_OPTIONS = {
    type: 'terrain',
    useChannel: 1,
    noDataValue: 0,
    multiplier: 1,
    terrainSkirtHeight: 1,
    disableLighting: true,
    useSingleColor: true,
    // 228 after the ambient 1.5 lighting rig, i.e. the same grey as the canvas.
    color: [152, 152, 152, 255],
};

// Mirror of root.extras in the built tileset; refreshed from the tileset on load.
const FALLBACK_EXTRAS = {
    origin: [14.427362935387555, 50.07919689609789],
    zStats: {min: 175.92, p01: 185.75, p05: 192.25, p50: 238.75, p99: 355.25, max: 475.19},
    groundBpv: {min: 175.92, p01: 183.08, p05: 187.35, p10: 191.29, p50: 234.28, p90: 295.68},
};

const INITIAL_VIEW_STATE = {
    longitude: FALLBACK_EXTRAS.origin[0],
    latitude: FALLBACK_EXTRAS.origin[1],
    zoom: 15,
    pitch: 55,
    bearing: -20,
    maxPitch: 75,
    minZoom: 9,
    maxZoom: 19,
};

// Shared chrome for the floating card, mirrored from PolakyHradecV2: opaque white on
// purpose so the map never shows through the controls.
const OVERLAY_CARD_STYLE = {
    position: 'absolute',
    zIndex: 10,
    padding: '8px 10px',
    background: '#fff',
    border: '1px solid #ddd',
    borderRadius: '6px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
    color: '#333',
    fontFamily: 'system-ui, sans-serif',
    fontSize: '11px',
};

const OVERLAY_TITLE_STYLE = {
    marginBottom: '4px',
    fontSize: '11px',
    fontWeight: 600,
};

const OVERLAY_TOGGLE_STYLE = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '2px 0',
    cursor: 'pointer',
};

// Bright, low-contrast rig: the buildings are pale, so a strong key light would clip
// the roofs and a weak ambient would sink the shaded walls.
const lightingEffect = new LightingEffect({
    ambientLight: new AmbientLight({color: [255, 255, 255], intensity: 1.5}),
    keyLight: new DirectionalLight({color: [255, 250, 245], intensity: 2.0, direction: [-1.5, -2, -3]}),
    fillLight: new DirectionalLight({color: [210, 225, 255], intensity: 0.9, direction: [2, 1, -1]}),
});

function Prague3DTilesPoc() {
    const [extras, setExtras] = useState(FALLBACK_EXTRAS);
    const [loadedTiles, setLoadedTiles] = useState(0);
    const [showTerrain, setShowTerrain] = useState(false);
    const {zRange, onZRangeUpdate} = useTerrainZRange();

    const layers = useMemo(() => {
        const result = [];

        if (showTerrain) {
            result.push(
                new CogTerrainLayer({
                    id: 'prague-dtm-terrain',
                    elevationData: DTM_URL,
                    isTiled: true,
                    tileSize: 256,
                    minZoom: 10,
                    maxZoom: 17,
                    operation: 'terrain+draw',
                    meshMaxError: 2,
                    onZRangeUpdate,
                    pickable: false,
                    terrainOptions: TERRAIN_OPTIONS,
                })
            );
        }

        // Draped after the terrain so it lands on the height map; zRange keeps the
        // tiles from being frustum-culled in tilted views.
        if (showTerrain) {
            result.push(
                new TileLayer({
                    id: 'carto-light-basemap',
                    data: cartoLightBasemapUrl,
                    minZoom: 0,
                    maxZoom: 19,
                    tileSize: 256,
                    tintColor: [170, 170, 170],
                    zRange,
                    extensions: [new TerrainExtension()],
                    renderSubLayers: (props) => {
                        const {west, south, east, north} = props.tile.bbox;
                        return new BitmapLayer(props, {
                            data: null,
                            image: props.data,
                            bounds: [west, south, east, north],
                        });
                    },
                })
            );
        }

        result.push(
            new Tile3DLayer({
                id: 'prague-3dtiles-all',
                data: TILESET_URL,
                loadOptions: {
                    '3d-tiles': {decodeQuantizedPositions: false},
                    tileset: {
                        maximumScreenSpaceError: 16,
                        maximumMemoryUsage: 512,
                    },
                },
                // Read zStats/groundBpv from the tileset the layer already loaded, so a
                // rebuild only needs a copy and the JSON is not fetched a second time.
                onTilesetLoad: (tileset) => {
                    const next = tileset.root?.extras;
                    if (next?.origin) {
                        setExtras({
                            origin: next.origin,
                            zStats: next.zStats || FALLBACK_EXTRAS.zStats,
                            groundBpv: next.groundBpv || FALLBACK_EXTRAS.groundBpv,
                        });
                    }
                    setLoadedTiles(0);
                },
                onTileLoad: () => setLoadedTiles((count) => count + 1),
                onTileError: (tile, message, url) => console.error('[prague3dtiles]', url, message),
            })
        );

        return result;
    }, [showTerrain, zRange, onZRangeUpdate]);

    return (
        <DeckGL
            initialViewState={INITIAL_VIEW_STATE}
            controller={true}
            views={new MapView({repeat: true})}
            layers={layers}
            effects={[lightingEffect]}
            className="deckgl-map"
            style={{background: '#e4e4e4'}}
        >
            <div style={{...OVERLAY_CARD_STYLE, left: 12, top: 12}}>
                <label style={OVERLAY_TOGGLE_STYLE}>
                    <input
                        type="checkbox"
                        checked={showTerrain}
                        onChange={(event) => setShowTerrain(event.target.checked)}
                    />
                    DEM + basemap
                </label>
            </div>
            <div
                style={{...OVERLAY_CARD_STYLE, left: 12, bottom: 12, maxWidth: '320px', pointerEvents: 'none'}}
            >
                <div style={OVERLAY_TITLE_STYLE}>BD3 Praha mosaic &middot; 3D Tiles 1.1</div>
                <div>16 sheets &middot; 58 082 buildings &middot; LoD 2.4 km &rarr; 1.2 km &rarr; 600 m</div>
                <div>Terrain: DTM 1 m Prague COG (Bpv) + Carto drape, optional</div>
                <div>Ground Bpv: p05 {extras.groundBpv.p05} m, p50 {extras.groundBpv.p50} m</div>
                <div>Source Z: {extras.zStats.min}&ndash;{extras.zStats.max} m (Bpv), no offset</div>
                <div>Tiles loaded: {loadedTiles}</div>
            </div>
        </DeckGL>
    );
}

export default Prague3DTilesPoc;
