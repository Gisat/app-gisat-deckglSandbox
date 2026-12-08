# Running the tileserver-rs container manually (no compose)

Everything here is `docker run`. Compose is only a convenience wrapper around
the same three facts:

| Fact | Value |
| --- | --- |
| Image | `ghcr.io/vinayakkulkarni/tileserver-rs:2.42.0@sha256:c5c3f2bb732790f939bd5a89556832d45ee5a7507554b12fb45027b8d1aa411a` |
| Config (mounted) | this directory's `config.toml` → `/app/config.toml` |
| Port | container `8080`; the Vite proxy hard-codes `http://localhost:8080` |

The image's `WORKDIR` is `/app` and its `Cmd` is already
`./tileserver-rs --config /app/config.toml`, so **you never pass the config path
yourself** — you mount it where the Cmd expects it.

---

## 1. The one-liner

From the repository root (`app-gisat-deckglSandbox/`):

```sh
docker run -d --name tileserver-rs-demo \
  --restart unless-stopped \
  -p 8080:8080 \
  -v "$PWD/deploy/tileserver/config.toml:/app/config.toml:ro" \
  -e RUST_LOG=info \
  ghcr.io/vinayakkulkarni/tileserver-rs:2.42.0@sha256:c5c3f2bb732790f939bd5a89556832d45ee5a7507554b12fb45027b8d1aa411a

curl -s http://localhost:8080/health
```

If it answers, the Sandbox app already works — `vite.config.js` proxies
`/tileserver-api/*` → `http://localhost:8080/*`, so no app-side change is needed.

That is the exact equivalent of `docker compose up -d` **minus one thing**: the
image's entrypoint tries to download ~46 MB of demo sample data into `/data` on
every start (it looks for a `.pmtiles`/`.mbtiles` there and finds none). It
wastes bandwidth and then starts anyway. Section 2 kills it.

## 2. Recommended: the same command with the download defeated

Add one read-only symlink mount. `has_tile_data()` uses
`find /data -name '*.pmtiles' -o -name '*.mbtiles' | head -1 | grep -q .`,
which matches **any** file with that name — it never opens it:

```sh
docker run -d --name tileserver-rs-demo \
  --restart unless-stopped \
  -p 8080:8080 \
  -v "$PWD/deploy/tileserver/config.toml:/app/config.toml:ro" \
  -v /dev/null:/data/.skip.pmtiles:ro \
  -e RUST_LOG=info \
  ghcr.io/vinayakkulkarni/tileserver-rs:2.42.0@sha256:c5c3f2bb732790f939bd5a89556832d45ee5a7507554b12fb45027b8d1aa411a
```

The entrypoint sees `/data/.skip.pmtiles`, concludes `/data` is populated,
skips the download, and `exec`s the server. No network fetch, no 10 s stall on
restart. The symlink is never read, so pointing it at `/dev/null` is safe.

> Do **not** mount a plain empty file over `/data` itself — `docker run -v`
> creates a single-file mount, and the entrypoint's `find` would fail rather
> than cleanly skip.

## 3. No-download variant without extra mounts (CLI entrypoint override)

Bypasses the entrypoint entirely. You must then carry the env it sets, which
only matters if you use MBTiles/MapLibre styles (headless GL via Xvfb):

```sh
docker run -d --name tileserver-rs-demo \
  --restart unless-stopped \
  -p 8080:8080 \
  -v "$PWD/deploy/tileserver/config.toml:/app/config.toml:ro" \
  -e RUST_LOG=info \
  --entrypoint /app/tileserver-rs \
  ghcr.io/vinayakkulkarni/tileserver-rs:2.42.0@sha256:c5c3f2bb732790f939bd5a89556832d45ee5a7507554b12fb45027b8d1aa411a \
  --config /app/config.toml
```

For this demo (one COG + one STAC source, no `.mbtiles`, no styles) skipping
Xvfb is harmless. If you ever serve MBTiles with styles, **use section 2
instead** — the entrypoint is what starts Xvfb and sets `EGL_PLATFORM=x11`,
`LIBGL_ALWAYS_SOFTWARE=1`, `DISPLAY=:99`.

## 4. Port already taken

`config.toml` says `port = 8080`, so the container always listens on 8080
internally. To expose it elsewhere, change only the **host** side:

```sh
-p 8090:8080        # host 8090 -> container 8080
```

…and then point the proxy at it — `vite.config.js` line ~254:

```js
'/tileserver-api': { target: 'http://localhost:8090', ... }
```

Do not edit `port` in `config.toml` to work around a busy host port; that
changes the container's own listener and the proxy would need the same edit.

## 5. Operations

```sh
docker logs -f tileserver-rs-demo          # follow (expect "Starting tileserver on http://0.0.0.0:8080")
docker restart tileserver-rs-demo          # clears the RAM-only [cache]
docker stop tileserver-rs-demo
docker rm -f tileserver-rs-demo            # remove
docker pull ghcr.io/...:2.42.0@sha256:...  # re-fetch image
```

## 6. Smoke tests (the ones that actually prove it works)

```sh
# 1. health
curl -s http://localhost:8080/health

# 2. TileJSON — proves the source parsed and bounds/zoom were derived
curl -s http://localhost:8080/data/manila-rgb.json | head -c 300

# 3. a Manila tile that lands ON the imagery (see the warning below)
curl -s -o /tmp/t.png -w "%{http_code} %{size_download} bytes %{time_total}s\n" \
  http://localhost:8080/data/manila-rgb/11/1709/938.png

# 4. the STAC mosaic seam tile — the one that regressed historically
curl -s -o /tmp/seam.png -w "%{http_code} %{size_download} bytes\n" \
  http://localhost:8080/data/io-lulc/9/273/178.png

# 5. cache proof: an UNSEEN tile twice; second must be sub-millisecond
curl -s -o /dev/null -w "cold %{http_code} %{size_download}B %{time_total}s\n" \
  http://localhost:8080/data/manila-rgb/14/13674/7506.png
curl -s -o /dev/null -w "warm %{http_code} %{size_download}B %{time_total}s\n" \
  http://localhost:8080/data/manila-rgb/14/13674/7506.png
```

Reference results from a verified run of exactly this image/config:

| Probe | Expected |
| --- | --- |
| 3. `11/1709/938` | `200`, exactly `207459` bytes, fully opaque |
| 4. `9/273/178` | `200`, exactly `40648` bytes |
| 5. `14/13674/7506` | cold ~`0.31 s` / 136 KB, warm ~`0.0005 s`, **same byte count** |

> **Pick tiles that are actually on the imagery.** The Manila COG is a
> 65536×65536 canvas whose alpha covers only the middle ~25 % — the TileJSON
> `bounds`/`center` are the *canvas*, not the data. A perfectly valid request
> for the advertised center (`8/214/118`) returns `200` with a **fully
> transparent 256×256** (constant 1909 bytes). That is correct behaviour, not a
> fault: if a probe tile comes back 1909 bytes, you are off the imagery, not
> broken. The tiles above are known-good.

> **The cache probe needs a tile nobody has fetched.** tileserver-rs also keeps
> an **on-disk** cache (`~/.openclaw/workspace/.openclaw/tmp/tileserver-rs` by
> default, or `--cache-dir`), and that directory is **shared by every instance
> on the machine**. If a previous run warmed the tile, "cold" is ~1 ms and the
> check looks like a failure on a healthy stack. Either use a tile you have
> never requested, or restart the container: `docker restart tileserver-rs-demo`
> clears the in-process moka cache (the disk cache survives, which is why a
> *restart* is not a full cold start either).

If tile 4 comes back **empty rather than opaque**, the `mosaic_seam_fill` /
`search_bbox_pad` keys are missing from the mounted config.

Run the full suite (same checks, pass/fail counted):

```sh
./deploy/tileserver/verify.sh http://localhost:8080
```

## 7. Full stack, both containers

The app dev server must run on the **host** network namespace for
`localhost:8080` to resolve to the tileserver:

```sh
docker run -d --name tileserver-rs-demo --restart unless-stopped \
  -p 8080:8080 \
  -v "$PWD/deploy/tileserver/config.toml:/app/config.toml:ro" \
  -v /dev/null:/data/.skip.pmtiles:ro \
  ghcr.io/vinayakkulkarni/tileserver-rs:2.42.0@sha256:c5c3f2bb732790f939bd5a89556832d45ee5a7507554b12fb45027b8d1aa411a

npm ci && npm run dev     # Vite on :5173, proxies /tileserver-api -> :8080
```

Open the Tileserver-RS demo route in the app; tiles should stream from the
container. To confirm the proxy (not a direct container hit) is being used,
watch `docker logs -f tileserver-rs-demo` while panning — you should see
requests arriving for the tiles you move over.
