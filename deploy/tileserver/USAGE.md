# Tileserver-RS demo container — usage

This directory defines the **local-development tileserver-rs instance** backing
the `Tileserver-RS` demo category of the sandbox app. It mirrors the role
`deploy/titiler` plays for the TiTiler demos; the motivation here is to
demonstrate **server-side COG rendering and in-process caching** with a plain,
proven raster source.

## What it is

- **Image:** the official upstream multi-arch release,
  `ghcr.io/vinayakkulkarni/tileserver-rs:2.42.0`, pinned by digest. A
  single-binary Rust tile server (axum + GDAL) with the `stac` feature
  (implying `raster`/GDAL) enabled in its default feature set. **There is no
  local build, no fork release and no build args** — see
  [Why the official image](#why-the-official-image-not-a-local-build).
- **Two sources** (see `config.toml`): `manila-rgb`, a true-color RGB COG, and
  `io-lulc`, a STAC dynamic mosaic of Impact Observatory 10 m annual land cover.
  See [`DEMOS.md`](DEMOS.md) for what each source is, why it was chosen, and
  the asset verification notes.
- **Caching:** `[cache]` enabled (512 MB, TTL 3600 s). The rendered PNG of
  every canonical tile request is cached in-process — repeat requests (same
  source/z/x/y) are served from memory. This includes **canonical raster/COG**
  requests, not just vector ones: the fix that routes raster tiles through the
  global cache (upstream #1732) first appeared in v2.42.0.
- **Data:** the source is a **remote** COG (Gisat object storage, HTTP range
  reads via GDAL `/vsicurl/`) — no local data download is needed. Cold tiles
  are slower than local files (range reads across the network); the in-process
  cache makes repeats milliseconds.

The sandbox web app talks to this container over HTTP on port `8080` through
the Vite dev-server proxy `/tileserver-api` → `http://localhost:8080`
(COEP-safe, same-origin — same pattern as the TiTiler stacks).

## Quick start

The stack pulls the **official upstream release image** — no compilation, no
build context, nothing to publish. From the repository root:

```sh
docker compose -f deploy/tileserver/docker-compose.yml up -d

curl http://localhost:8080/health
```

First `up` pulls the image (~190 MB, multi-arch: amd64 and arm64 both
published). The binary inside is built against `ubuntu:24.04` and **bundles its
own GDAL** (`libgdal34t64`), so the container no longer depends on the host
distro's GDAL version.

To move to a newer release, edit the one `image:` line in
`docker-compose.yml` (tag **and** digest) and `up -d` again — see
[Updating the image](#updating-the-image).

Stop / restart / logs / teardown:

```sh
docker compose -f deploy/tileserver/docker-compose.yml stop     # stop (keep container)
docker compose -f deploy/tileserver/docker-compose.yml start    # start again
docker compose -f deploy/tileserver/docker-compose.yml restart  # restart
docker compose -f deploy/tileserver/docker-compose.yml logs -f  # follow logs
docker compose -f deploy/tileserver/docker-compose.yml down     # stop + remove container
```

## Using it from the CLI

### 1. Health check

```sh
curl http://localhost:8080/health
```

### 2. TileJSON (bounds/zoom derived from the source)

```sh
curl -s http://localhost:8080/data/manila-rgb.json | jq .
```

### 3. An in-bounds Manila tile (center lon 120.94, lat 13.86 → z8 214/118)

```sh
# Cold: GDAL /vsicurl/ range reads of the remote COG + warp + PNG encode.
# Repeat (within cache TTL): served from the in-process [cache] — watch
# %{time_total} drop.
curl -s -o /tmp/manila.png -w "%{http_code} %{content_type} %{size_download}B %{time_total}s\n" \
  "http://localhost:8080/data/manila-rgb/8/214/118.png"
file /tmp/manila.png   # -> PNG image data (true-color RGB imagery)
```

### 4. Demonstrate the cache (timing)

```sh
# Use a tile section 3 did NOT fetch, so req 1 is genuinely cold (remote COG
# reads + warp + PNG encode). Timing the section-3 tile instead makes req 1 a
# warm cache hit (sub-ms noise) — the classic confound. Pick an in-bounds
# neighbor (z8/214/118 = center of the Manila view).
TILE="http://localhost:8080/data/manila-rgb/8/214/118.png"
for i in 1 2 3; do curl -s -o /dev/null -w "req $i: %{time_total}s\n" "$TILE"; done
# req 1: hundreds of ms to seconds (cold render over HTTP range reads)
# req 2/3: sub-ms (in-process cache hit)
```

### 5. Built-in web UI

<http://localhost:8080/> — MapLibre viewer with the source dashboard.

## Configuration map

| Piece | Where |
| --- | --- |
| Manila RGB COG source | `config.toml` → `[[sources]]` `manila-rgb` |
| IO LULC STAC mosaic source + colormap | `config.toml` → `[[sources]]` `io-lulc` + `[sources.colormap]` |
| Global raster defaults (resampling, tile size) | `config.toml` → `[raster]` |
| In-process tile cache | `config.toml` → `[cache]` |
| Renderer pool (burst/load tuning) | `config.toml` → `[render]` |
| GDAL `/vsicurl/` tuning env (container) | baked into the upstream image (`ENV`) |
| GDAL `/vsicurl/` tuning env (no Docker) | `tileserver-rs/run-native.sh` → exports |

The GDAL tuning values are **identical across every surface** (64 MB
`CPL_VSIL_CURL_CACHE_SIZE`, `VSI_CACHE=FALSE`, `GDAL_CACHEMAX=200`, HTTP/2
multiplexing, `GTIFF_SRS_SOURCE=EPSG`). See
[`knowhow/Manila-RGBA-COG-Development-Summary.md`](knowhow/Manila-RGBA-COG-Development-Summary.md)
for why each is set that way.

## Running without Docker (`run-native.sh`)

On a host without Docker (as here), start the **same prebuilt binary** bare-metal:

```sh
cd tileserver-rs
./run-native.sh                # foreground (Ctrl-C stops)
./run-native.sh --daemon       # background, logs to ./run-native.log
./run-native.sh --stop         # stop the daemon
```

The script lives in the **tileserver-rs** repo (next to `build-native.sh`) and
locates this directory's `config.toml` automatically; override with
`CONFIG=/path/to/config.toml`. It bakes in the same GDAL `/vsicurl/` env as the
container, so tile output and timing match the binary-variant container.
## Why the official image (not a local build)

The stack used to run a locally built image whose runtime came from a fork
release (`gisat-v<ver>`, a Debian 12 tarball of the binary plus 114 shared
libs). **That is gone.** The upstream project now ships everything this demo
needs, so there is nothing left to build or publish.

What made the switch possible — every one of these is in `v2.42.0`
(`3b0e1380`), verified by `git merge-base --is-ancestor` against the tag:

| Upstream PR | What it fixed | Why the demo cared |
|---|---|---|
| [#1732](https://github.com/vinayakkulkarni/tileserver-rs/pull/1732) | route raster tiles through the global tile cache | the old fork patch. Without it, COG tiles bypassed `[cache]` and the "caching" demo was a lie |
| [#1731](https://github.com/vinayakkulkarni/tileserver-rs/pull/1731) | `mosaic_seam_fill` | sub-pixel seams at UTM-zone boundaries in the `io-lulc` STAC mosaic |
| [#1739](https://github.com/vinayakkulkarni/tileserver-rs/pull/1739) | pad the search bbox | under-reported STAC footprints left blank tiles near select edges |
| #1733 / #1734 / #1735 / #1737 / #1738 | pagination, retry, search coalescing, fan-out cap, href canonicalisation | STAC dynamic-path correctness under load |

The earlier rationale (avoid `ghcr.io/...:latest` because v2.38.0 had no raster
caching) is **stale** — that caveat was true of v2.38.0 and `#1732` landed in
v2.42.0.

**The image was verified, not assumed.** Its OCI layers were pulled and the
binary run through the image's own loader against this exact `config.toml`:

- `--version` → `tileserver-rs 2.42.0`;
- both sources load (`manila-rgb`, `io-lulc`);
- seam tiles `9/273/178` and `10/546/356` are **byte-identical (md5)** to the
  local main build that ran on `:8080`;
- the raster cache works: manila z12 `0.192 s` cold → `0.0005 s` warm.

### The config is still what makes the demo behave

The image supplies the *code paths*; `config.toml` turns them on. Three keys
are load-bearing and travel through the bind mount, not the image:

```toml
[server]
max_total_items = 256       # per-tile STAC asset cap

[[sources]]
id = "io-lulc"
search_bbox_pad = 0.02      # validated 0.0..=1.0 — outside that the config refuses to boot
mosaic_seam_fill = true     # closes the rotated-grid seams
```

Drop them and the seams come back regardless of which image runs.

## Updating the image

To move to a newer upstream release:

```sh
# confirm the release contains the fixes above, then take its index digest
NEW=2.43.0   # <- the tag you are moving to
curl -sI -H "Accept: application/vnd.oci.image.index.v1+json" \
  "https://ghcr.io/v2/vinayakkulkarni/tileserver-rs/manifests/$NEW" \
  | grep -i docker-content-digest
```

Then update the single `image:` line in `docker-compose.yml` (keep **both** the
tag and the digest — the tag alone can be re-pointed) and:

```sh
docker compose -f deploy/tileserver/docker-compose.yml pull
docker compose -f deploy/tileserver/docker-compose.yml up -d
```

No build step, no build args, no fork release. If a future regression breaks
the demo, prefer pinning back to a known-good digest over reintroducing a local
build.

## Performance notes

- **Manila COG (remote):** each cold tile = GDAL `/vsicurl/` range reads of
  the ~500 MB COG (overviews used at low zoom) + warp to WebMercator + PNG
  encode. The first request for a region pays the network cost; the
  in-process cache makes repeat requests milliseconds.
- **TTL:** `[cache] ttl_seconds = 3600` freezes rendered tiles for an hour;
  lower it (or restart the container) for fresher output.

## Notes & troubleshooting

- **Ports:** container publishes `8080:8080`. Change the left side if `8080`
  is taken (and update the vite proxy target + `endpoints.js` accordingly).
- **CORS:** `cors_origins = ["*"]` in `config.toml`; the app proxy is
  same-origin anyway.
- **Out-of-bounds tiles** return 404 — normal (per-tile errors for tiles
  outside the source bounds are expected and stay silent in the app).
- **maxzoom:** COG sources report metadata `maxzoom: 22` (tileserver-rs
  ignores `config.toml maxzoom` for TileJSON); the deck.gl demo layer caps its
  own `maxZoom` (15, near the COG's native ~z14-15 resolution). Use
  `src/maps/TileserverRS/ManilaRGB.jsx` for the client-side cap; `verify.sh`
  only checks in-bounds tiles at sane zooms.
- **No persistence:** the container is stateless; the `[cache]` is RAM-only
  (restart clears it — by design for this demo).
- **Updating:** change the `image:` tag+digest in `docker-compose.yml`, then
  `docker compose -f deploy/tileserver/docker-compose.yml pull && ... up -d`.
  See [Updating the image](#updating-the-image). There is no build step and no
  fork release to publish.
- **Sample data:** the upstream entrypoint downloads sample data into `/data`
  when it finds no `.pmtiles`/`.mbtiles` there. This stack serves everything
  from `config.toml`, so the download is useless — but `SAMPLE_DATA_VERSION` is
  pinned in the compose environment so it does not re-probe the `latest`
  redirect on every restart.
