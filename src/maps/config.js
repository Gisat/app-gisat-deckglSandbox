// src/maps/config.js
import MVTPointCloudSpheres from './MVTPointCloudSpheres';
// import MetroD_Google3DTiles from "./MetroD_Google3DTiles/index.jsx";
import MetroD_DEM from "./MetroD_DEM/index.jsx";
import D8_iconArrows from "./D8_iconArrows/index.jsx";
import D8_filter from "./D8_filter/index.jsx";
import vertical_profile from "./vertical_profiles/index.jsx";
import building3D from './Buildings_3D/index.jsx';
import deck3DTiles from './Deck3DTiles/index.jsx';
import geoParquetGisat from './GeoParquetGisat/index.jsx';
import geoParquetDemo from './GeoParquetDemo/index.jsx';
import geoParquetLoaders from './GeoparquetLoaders/index.jsx';
import geoParquetLoadersBinary from './GeoparquetLoadersBinary/index.jsx';
import geoParquetDuckDB3D from './GeoParquetDuckDB_3D/Map3D.jsx';
import geoParquetDuckDB2D from './GeoParquetDuckDB_2D/Map2D.jsx';
import geoParquetDuckDBwasm from './GeoParquetDuckDBwasm/MinimalWasmMap.jsx';
import geoParquetTiled from './GeoParquetTiled/GeoParquetTiled.jsx';
import geoParquetVirtualTiles from './GeoParquetVirtualTile/VirtualTilesMap.jsx';
import MetroDarrows3D from "./MetroD_arrows_3D/index.jsx";
import devSeedCOG from "./DevSeedCOG/CogMap.jsx";
import CogTerrainKernel from './CogTerrainKernel';
import NepalMap from './Nepal';
import MisicuniDam from './Misicuni_dam/index.jsx';
import TabqaDam from './Tabqa_dam/index.jsx';
import ArrowGallery from './ArrowGallery/index.jsx';
import GisatDataService from './GisatDataService/index.jsx';
import SelectionDrawing3D from './SelectionDrawing3D/index.jsx';
import FeatureScatterChart3D from './FeatureScatterChart3D/index.jsx';
import ArrowLODStream3D from './ArrowLODStream_3D/Map3D.jsx';
import ArrowLODStream2D from './ArrowLODStream_2D/Map2D.jsx';
import UgandaLUC from './TiTilerDemo/UgandaLUC';
import ManilaRGB from './TiTilerDemo/ManilaRGB';
import WorldCereal from './TiTilerDemo/WorldCereal';
import GhsPop from './TiTilerDemo/GhsPop';
import MisicuniTerrain from './TiTilerDemo/MisicuniTerrain';
import TerrariumTerrain from './3dTerrain/TerrariumTerrain';
import Float32Terrain from './3dTerrain/Float32Terrain';
import Fehmarnsundbrucke from './Fehmarnsundbrucke/index.jsx';
import ManilaRGBTS from './TileserverRS/ManilaRGB';
import IoLulcTS from './TileserverRS/IoLulc';
import MintarderRuhrtalbruecke from './MintarderRuhrtalbruecke/index.jsx';
import PolakyHradec from './PolakyHradec/index.jsx';
import PolakyHradecV2 from './PolakyHradecV2/index.jsx';
import PolakyHradecV3 from './PolakyHradecV3/index.jsx';
import Prague3DTilesPoc from './Prague3DTilesPoc/index.jsx';

const mapApps = [
    { category: 'ČEPS', name: 'Poláky, Hradec', path: '/polaky-hradec', component: PolakyHradec, description: 'Poláky (Hradec) InSAR arrows / near-zero spheres coloured by VEL_AVG on satellite-draped 3D terrain with per-point displacement timelines; clickable 3D pylon meshes (kocka/dunaj/portal) group their linked InSAR points into a 3D feature-space chart' },
    { category: 'ČEPS', name: 'Poláky, Hradec v2', path: '/polaky-hradec-v2', component: PolakyHradecV2, description: 'Poláky (Hradec) v2 — work in progress; forked from v1 at 1.20.1' },
    { category: 'ČEPS', name: 'Poláky, Hradec v3', path: '/polaky-hradec-v3', component: PolakyHradecV3, description: 'Poláky (Hradec) v3 — forked from v2; the focused pylon shows three separated section stacks (base, mid-shaft, upper cross-arms), one bold horizontal ring per timestep: height is time 2014 → 2026, ring colour is a Viridis time key, and the ring centre shifts along the track toward-sensor bearing by the median LOS displacement (Smoothed 48 / Raw 120 rings, ×500–×2000). Dashed white rings mark 0 mm at each section floor and ceiling; hover shows date and median LOS, click opens the section median scatterer in both charts. COG-sampled ground anchor, focused point cloud hidden, subtractive basemap tint',},
    { category: '3DFLUS', name: 'P1 Metro D: buildings & DEM', path: '/metro-d-dem', component: MetroD_DEM },
    // { category: '3DFLUS', name: 'P1 Metro D: Google 3D Tiles', path: '/metro-d-google-3d-tiles', component: MetroD_Google3DTiles },
    { category: '3DFLUS', name: 'P1 Metro D: 3D arrows', path: '/metro-d-3d-arrows', component: MetroDarrows3D },
    { category: '3DFLUS', name: 'P3 D8: points as spheres', path: '/d8-mvt-point-cloud-spheres', component: MVTPointCloudSpheres },
    { category: '3DFLUS', name: 'P3 D8: 2D arrows', path: '/d8-icon-arrows', component: D8_iconArrows },
    { category: '3DFLUS', name: 'P3 D8: 3D arrows', path: '/d8-filter', component: D8_filter },
    { category: '3DFLUS', name: 'P3 D8: vertical profile', path: '/vertical_profile', component: vertical_profile },
    { category: 'InSAR Bridges', name: 'Mintarder Ruhrtalbrücke', path: '/mintarder-ruhrtalbruecke', component: MintarderRuhrtalbruecke, description: 'Mintarder Ruhrtalbrücke (A52, as-built 1966) 3D OBJ model — 1830 m arc, 18 piers — with InSAR tracks loaded from the runtime tracks_files.json manifest. Every manifest track gets a cycled 3D shape (sphere, cube, cone, cylinder, icosphere), switchable to 3D arrows with near-zero circles; arrow mode needs an A/D orbit suffix and lists tracks without one. Each track is coloured independently by VEL_AVG, VEL_REL, VEL_LAST, K_TEMP, H, H_REF or COH with a legacy velocity ramp or a ColorBrewer diverging / sequential scale over a fixed per-attribute domain, each with its own narrow gradient legend, on a Carto light basemap with a local DEM. Click a point for a cyan selection ring and its d_* displacement chart, coloured by the final-class CSV reliability, with one line per interval and two adjustable λ-offset series, plus toggleable pilot-AOI and profile-line overlays' },
    { category: 'InSAR Bridges', name: 'Fehmarnsundbrücke', path: '/fehmarnsundbrucke', component: Fehmarnsundbrucke, description: 'Fehmarnsundbrücke 3D OBJ model on a Carto light basemap' },
    { category: 'Other', name: 'Buildings 3D', path: '/buildings-3D', component: building3D },
    { category: 'Other', name: '3D Tiles Layer', path: '/deck-3d-tiles', component: deck3DTiles },
    { category: 'GeoParquet', name: 'GeoParquet Gisat', path: '/geo-parquet-gisat', component: geoParquetGisat },
    { category: 'GeoParquet', name: 'GeoParquet Demo', path: '/geo-parquet-demo', component: geoParquetDemo },
    { category: 'GeoParquet', name: 'GeoParquet Loaders', path: '/geo-parquet-loaders', component: geoParquetLoaders },
    { category: 'GeoParquet', name: 'GeoParquet Loaders v2', path: '/geo-parquet-loaders-binary', component: geoParquetLoadersBinary },
    // { name: 'GeoParquet DuckDB', path: '/geo-parquet-duckdb', component: geoParquetDuckDB },
    { category: 'GeoParquet', name: 'GeoParquet DuckDB 2D', path: '/geoparquet-duckdb-2d', component: geoParquetDuckDB2D },
    { category: 'GeoParquet', name: 'GeoParquet DuckDB 3D', path: '/geoparquet-duckdb-3d', component: geoParquetDuckDB3D },
    { category: 'GeoParquet', name: 'GeoParquet DuckDB Wasm', path: '/geoparquet-duckdb-wasm', component: geoParquetDuckDBwasm },
    { category: 'GeoParquet', name: 'GeoParquet Tiled', path: '/geoparquet-tiled', component: geoParquetTiled },
    { category: 'GeoParquet', name: 'GeoParquet Virtual Tiles', path: '/geoparquet-virtual-tiles', component: geoParquetVirtualTiles },
    { category: 'Other', name: 'Deck.gl-raster COG', path: '/deck.gl-raster', component: devSeedCOG },
    { category: 'Other', name: 'Nepal', path: '/nepal', component: NepalMap, description: 'Nepal COP30 terrain COG with satellite imagery overlay' },
    { category: 'Other', name: 'Arrow Gallery', path: '/arrow-gallery', component: ArrowGallery, description: '2D shader arrows and 3D split/single meshes with live pen and tail controls' },
    // { name: 'Test Gisat Geotiff', path: '/test-gisat-geotiff', component: GisatGeotiffMap, description: 'Testing Gisat Geotiff rendering' },
    { category: '3DFLUS CCN', name: 'COG Terrain Kernel', path: '/cog-kernel', component: CogTerrainKernel, description: 'Showcase kernel calculation and hover features with deck.gl-geotiff' },
    { category: '3DFLUS CCN', name: 'Gisat Data Service', path: '/gisat-data-service', component: GisatDataService },
    { category: '3DFLUS CCN', name: 'Arrow LOD Stream 2D', path: '/arrow-lod-stream-2d', component: ArrowLODStream2D },
    { category: '3DFLUS CCN', name: 'Arrow LOD Stream 3D', path: '/arrow-lod-stream-3d', component: ArrowLODStream3D },
    { category: '3DFLUS CCN', name: 'Terrain Interactive Slider', path: '/terrain-interactive-slider', component: MisicuniDam },
    { category: '3DFLUS CCN', name: 'Selection Drawing 3D', path: '/selection-drawing-3d', component: SelectionDrawing3D },
    { category: '3DFLUS CCN', name: 'Prague 3D buildings (16 sheets)', path: '/prague-3d-buildings', component: Prague3DTilesPoc, description: 'All 16 BD3_Prah_*_shp map sheets (10 x 8 km, S-JTSK PolygonZ, Bpv heights) merged into one OGC 3D Tiles 1.1 tileset by poc_pipeline/phase2_multisheet/build_multisheet.py: an empty root over 2.4 km extruded-footprint prisms, 1.2 km prisms and 600 m full-detail face tiles (refine REPLACE), class colours from TYP, drawn with no vertical offset because Bpv matches the terrain datum. Border buildings are whole and unique per sheet (surveyed). The optional "DEM + basemap" toggle adds the 1 m Prague DTM via CogTerrainLayer with a Carto light basemap draped on it; with the toggle off the buildings render on the plain canvas' },
    { category: '3DFLUS CCN', name: '3D Feature Charts', path: '/3d-feature-charts', component: FeatureScatterChart3D },
    { category: 'GDA Water', name: 'Misicuni Dam', path: '/misicuni-dam', component: MisicuniDam, description: 'Simple dam presentation map connected to GDA Water group' },
    { category: 'GDA Water', name: 'Tabqa Dam', path: '/tabqa', component: TabqaDam, description: 'Tabqa Dam, Syria - OSM basemap' },
    { category: 'TiTiler DEMO', name: 'RGB (Manila)', path: '/titiler-demo-manila', component: ManilaRGB },
    { category: 'TiTiler DEMO', name: 'Multiband (Uganda)', path: '/titiler-demo-uganda', component: UgandaLUC },
    { category: 'TiTiler DEMO', name: 'Large COG 6GB+ (Active Cropland)', path: '/titiler-demo-worldcereal', component: WorldCereal },
    { category: 'TiTiler DEMO', name: 'Large COG 6GB+ (Population Dens.)', path: '/titiler-demo-ghs-pop', component: GhsPop },
    { category: 'TiTiler DEMO', name: '3D Misicuni 8bit DEM (256 levels)', path: '/titiler-demo-misicuni-terrain', component: MisicuniTerrain, description: 'Native deck.gl TerrainLayer fed from TiTiler grayscale tiles of the Misicuni GLO-30+geoid DEM' },
    { category: '3d Terrain', name: 'Mapzen 24-bit RGB enc. PNG', path: '/titiler-demo-terrarium-terrain', component: TerrariumTerrain, description: 'True Mapzen-style Terrarium-packed elevation tiles from a separate GDAL/rasterio encoder behind the caching-stack nginx' },
    { category: '3d Terrain', name: 'Raw float32 binary + gzip', path: '/titiler-demo-float32-terrain', component: Float32Terrain, description: 'Raw headerless little-endian float32 elevation tiles (512×512 → 1,048,576 bytes, metres) from a separate GDAL/rasterio encoder — bypasses the browser image pipeline, no needles' },
    { category: 'Tileserver-RS', name: 'Manila RGB', path: '/tileserver-manila-rgb', component: ManilaRGBTS, description: 'Same true-color RGB COG as the TiTiler Manila demo, rendered by Rust-native tileserver-rs (server-side COG warp + PNG encode) with in-process tile caching' },
    { category: 'Tileserver-RS', name: 'STAC Mosaic (IO LULC)', path: '/tileserver-io-lulc', component: IoLulcTS, description: 'Dynamic STAC + mosaic: per-tile bbox search on the Impact Observatory STAC API (io-10m-annual-lulc land-cover supercells), adjacent UTM COGs composited server-side, 9-class colormap' },
];

export default mapApps;
