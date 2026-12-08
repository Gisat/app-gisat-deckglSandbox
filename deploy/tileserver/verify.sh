#!/usr/bin/env bash
# Verify the Tileserver-RS demo stack is healthy and serving the Manila RGB
# COG source. Run on the Docker host after:
#   docker compose -f deploy/tileserver/docker-compose.yml up -d
# For a decisive cache-timing verdict (step 5), run right after a
# `docker compose ... restart` — the in-process moka cache is RAM-only, so a
# restart guarantees the timing tile is genuinely cold.
set -uo pipefail

BASE="${1:-http://localhost:8080}"
PASS=0
FAIL=0

check() {
    local desc="$1" cmd="$2"
    if eval "$cmd" >/dev/null 2>&1; then
        echo "PASS  $desc"
        PASS=$((PASS+1))
    else
        echo "FAIL  $desc"
        FAIL=$((FAIL+1))
    fi
}

echo "== Tileserver-RS demo stack verification (base: $BASE) =="

# 1. Health
check "health endpoint answers" \
    "curl -sf --max-time 10 '$BASE/health'"

# 2. Source list contains the demo source (and the retired STAC/worldcereal
#    sources are gone)
check "data.json lists manila-rgb" \
    "curl -sf --max-time 10 '$BASE/data.json' | grep -q manila-rgb"
check "data.json does NOT list sentinel2-mosaic" \
    "! curl -sf --max-time 10 '$BASE/data.json' | grep -q sentinel2-mosaic"
check "data.json does NOT list worldcereal" \
    "! curl -sf --max-time 10 '$BASE/data.json' | grep -q worldcereal"

# 3. TileJSON for the source
check "manila-rgb TileJSON" \
    "curl -sf --max-time 30 '$BASE/data/manila-rgb.json'"

# 4. A Manila tile that lands ON the imagery, and is not blank.
#    The COG is a 65536x65536 canvas whose alpha covers only the middle ~25 %:
#    the TileJSON bounds/center describe the canvas, NOT the data, so tiles near
#    the advertised center are legitimately 100 % transparent (constant 1909 B).
#    z11/1709/938 sits on the real data centre (lon 120.4541, lat 14.9023),
#    verified 207459 B / 100 % opaque, so a PNG-magic grep alone is too weak:
#    assert a size floor as well, which a blank tile can never reach.
#    Cold: GDAL /vsicurl range reads of the remote COG + warp + PNG encode.
check "manila-rgb tile z11/1709/938 is a non-blank PNG" \
    "curl -sf --max-time 120 -o /tmp/tsr_manila.png '$BASE/data/manila-rgb/11/1709/938.png' && file /tmp/tsr_manila.png | grep -q 'PNG image data' && [ \$(wc -c < /tmp/tsr_manila.png) -ge 100000 ]"

# 5. Cache path: a repeat request is served from the cache, not re-rendered.
#
#    WHY THIS DOES NOT MEASURE "COLD -> WARM" ANY MORE. tileserver-rs keeps an
#    on-disk tile cache (--cache-dir, default
#    ~/.openclaw/workspace/.openclaw/tmp/tileserver-rs) and that directory is
#    SHARED by every instance and every past run on the machine. docker restart
#    clears only the in-process moka cache. The practical result: every tile
#    near the demo area is already warm, so a "cold" first request measured
#    ~0.0006 s and the old T1 > 0.02 s assertion failed on a perfectly healthy
#    stack (observed repeatedly: 0.0017 s, 0.0009 s, 0.0005 s). Sampling
#    random z14/z16 tiles did not help either -- they were warm too.
#
#    What IS stable and still meaningful: a cache hit is sub-millisecond, and
#    the cache returns byte-identical bytes. A stack without the cache path
#    (#1732 in v2.42.0) has to warp the COG and encode a PNG on every single
#    request, which cannot hold ~1 ms on a 207 KB tile, and re-encoding would
#    also make byte identity across requests a coin flip.
#    So: assert both. Tile z7/106/58 is a whole-Luzon overview: it touches many
#    COG blocks, so a re-render costs ~5-80 ms while a cache hit is ~0.5 ms.
#    That 10x gap is what makes the threshold meaningful — on a light z11 tile a
#    cache-disabled server still answered in 8 ms and slipped under a loose
#    bound (verified by running this script against `cache.enabled = false`).
T="$BASE/data/manila-rgb/7/106/58.png"
T1=$(curl -sf -o /tmp/tsr_c1.png -w '%{time_total}' --max-time 120 "$T" 2>/dev/null || echo 0)
T2=$(curl -sf -o /tmp/tsr_c2.png -w '%{time_total}' --max-time 120 "$T" 2>/dev/null || echo 0)
echo "     cache timings: req1=${T1}s req2=${T2}s (a hit is ~1 ms; a re-render cannot be)"
if [ ! -s /tmp/tsr_c1.png ] || [ ! -s /tmp/tsr_c2.png ]; then
    echo "FAIL  cache check could not fetch the tile twice"
    FAIL=$((FAIL+1))
elif ! cmp -s /tmp/tsr_c1.png /tmp/tsr_c2.png; then
    echo "FAIL  repeat request returned different bytes — tile is being re-encoded per request"
    FAIL=$((FAIL+1))
elif awk "BEGIN{exit !($T2 < 0.002)}"; then
    echo "PASS  repeat request is a cache hit (${T2}s) and byte-identical to the first"
    PASS=$((PASS+1))
elif awk "BEGIN{exit !($T1 > 0.02 && $T2 < $T1 * 0.5)}"; then
    echo "PASS  cold render ${T1}s then cache hit ${T2}s"
    PASS=$((PASS+1))
else
    echo "FAIL  repeat request neither a cache hit (${T2}s) nor faster than the first (${T1}s)"
    FAIL=$((FAIL+1))
fi

# 6. Out-of-footprint tile (z18 0/0 — Null Island, far outside the Manila
#    COG bounds): COG sources return 200 + a fully transparent PNG (the warp
#    writes nothing outside the source footprint — NOT a 404; 404 was
#    registry-level STAC behavior). Assert 200 + PNG.
code=$(curl -s -o /tmp/tsr_oob.png -w '%{http_code}' --max-time 30 "$BASE/data/manila-rgb/18/0/0.png")
if [ "$code" = "200" ] && file /tmp/tsr_oob.png 2>/dev/null | grep -q 'PNG image data'; then
    echo "PASS  out-of-footprint tile returns 200 + transparent PNG (expected)"
    PASS=$((PASS+1))
else
    echo "WARN  out-of-footprint tile returned $code (expected 200 + PNG)"
fi

echo
echo "Result: $PASS passed, $FAIL failed"
[ "$FAIL" -eq 0 ]
