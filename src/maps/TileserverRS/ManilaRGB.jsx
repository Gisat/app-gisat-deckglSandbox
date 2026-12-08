import TileserverTileMap from './shared/TileserverTileMap';

// Tileserver-RS alternative to the TiTiler "Manila RGB" demo: the SAME COG
// (Manila Sentinel-2 RGB composite, uint8 3-band, EPSG:3857, DEFLATE) is
// rendered by tileserver-rs instead of TiTiler. True RGB 3-band — no
// colormap needed (colormap applies only when band_count == 1) — so both
// demos render the same imagery and this one exercises tileserver-rs's
// server-side COG warp + PNG encode + in-process tile cache.
//
// The STAC demo that previously lived here (sentinel2-mosaic, Earth Search
// dynamic /search + mosaic) was removed: its low-zoom tiles were mostly
// black because `pixel_selection = "first"` picks by STAC order (newest
// scenes, 89-99 % cloud in this region) and the demo isn't trustworthy.
// A plain, proven COG is the reliable baseline for the Tileserver-RS
// category.
const SOURCE_ID = 'manila-rgb';

// Same initial camera as the TiTiler Manila RGB demo (Luzon, lon
// 118.13-123.75 / lat 11.13-16.58).
const INITIAL_VIEW_STATE = {
    longitude: 120.94,
    latitude: 13.86,
    zoom: 8,
    pitch: 0,
    bearing: 0
};

// In-bounds probe tile for the systemic-error gate. MUST land on actual
// imagery or the gate is meaningless: the COG is a 65536x65536 canvas whose
// alpha band covers only the middle ~25 %, so the TileJSON bounds/center
// describe the CANVAS, not the data. Tiles near the advertised center are
// legitimately 100 % transparent (constant 1909-byte PNG) — a perfectly valid
// 200 that proves nothing.
// Real data window: lon 119.795..121.201, lat 14.350..15.369.
// z8/213/117 -> bbox lon 119.53..120.94, lat 15.28..13.92. Its northern part is
// on the imagery (verified 87753 B, 55 % opaque, non-blank), and it sits
// up-left of the initial view centre, so the app renders it anyway.
// (The previous probe, z8 214/118, was the advertised canvas centre — a fully
// transparent tile: the gate passed while proving nothing about rendering.)
const PROBE_TILE = '8/213/117.png';

const ManilaRGB = () => (
    <TileserverTileMap
        sourceId={SOURCE_ID}
        initialViewState={INITIAL_VIEW_STATE}
        maxZoom={15} // COG native tiling zoom (Sentinel-2 10 m)
        probeTile={PROBE_TILE}
    />
);

export default ManilaRGB;
