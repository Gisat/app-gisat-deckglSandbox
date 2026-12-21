## [1.37.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.36.1...v1.37.0) (2026-12-21)

### Features

* **fetch-tile-cache:** standalone {z}/{x}/{y} crawler to MBTiles ([20f051d](https://github.com/Gisat/app-gisat-deckglSandbox/commit/20f051df23ccadc866e2410eae429dbc96e559ad))
* **io-lulc:** serve z3; correct the earlier "z3/z4 unservable" claim ([b0cf882](https://github.com/Gisat/app-gisat-deckglSandbox/commit/b0cf882f37d1276567609285219ddb7d07e540b3)), references [#c4281b](https://github.com/Gisat/app-gisat-deckglSandbox/issues/c4281b)
* **tileserver-demo:** drop worldcereal COG source — sentinel2-mosaic only ([c0a8b7d](https://github.com/Gisat/app-gisat-deckglSandbox/commit/c0a8b7d39cf02b41790ed37106d19f5c7239a8bd))
* **tileserver-demo:** replace failed STAC demo with proven Manila RGB COG ([e931266](https://github.com/Gisat/app-gisat-deckglSandbox/commit/e9312666efaf0a345ab10829cc358c70f2cd88bd))
* **tileserver-demo:** wire Tileserver-RS category (proxy + WorldCereal + Sentinel-2 demos) ([129ffde](https://github.com/Gisat/app-gisat-deckglSandbox/commit/129ffde9411b0b9ccde76dcb12dd6c7a25a7a322))
* **tileserver-deploy:** add STAC+mosaic tileserver-rs stack ([4f46a25](https://github.com/Gisat/app-gisat-deckglSandbox/commit/4f46a2511c66ec36d3cc5cd69debdd2b27fedc92))
* **tileserver-rs:** STAC IO LULC demo + tile hover inspector ([49c05a7](https://github.com/Gisat/app-gisat-deckglSandbox/commit/49c05a7c0dcb6cc7aa3977c27ae5750f77fcce25))
* **tileserver:** draw a bbox on the STAC demo to generate the fetch-tiles command ([b65b9e3](https://github.com/Gisat/app-gisat-deckglSandbox/commit/b65b9e375d11b8fb133415193bd22a7b8e5fb2e3))
* **tileserver:** keep the data on screen, and say why a bbox misses it ([7bebcb0](https://github.com/Gisat/app-gisat-deckglSandbox/commit/7bebcb03061cb26640dbbaa7d1018b119cbc5838))
* **tileserver:** keep the drawn crawl bbox on the map, name it MBTiles cache ([b1bcb56](https://github.com/Gisat/app-gisat-deckglSandbox/commit/b1bcb562ed36c2289e9f6105cbf5ec1b4590dbcd))
* **tileserver:** run the official v2.42.0 image; probe tiles with real data ([9936b59](https://github.com/Gisat/app-gisat-deckglSandbox/commit/9936b59dbc1ef051e73820fd4b3ab28cb6d0f16f)), references [#1731](https://github.com/Gisat/app-gisat-deckglSandbox/issues/1731) [#1732](https://github.com/Gisat/app-gisat-deckglSandbox/issues/1732) [#1733](https://github.com/Gisat/app-gisat-deckglSandbox/issues/1733) [#1734](https://github.com/Gisat/app-gisat-deckglSandbox/issues/1734) [#1735](https://github.com/Gisat/app-gisat-deckglSandbox/issues/1735) [#1736](https://github.com/Gisat/app-gisat-deckglSandbox/issues/1736) [#1737](https://github.com/Gisat/app-gisat-deckglSandbox/issues/1737) [#1738](https://github.com/Gisat/app-gisat-deckglSandbox/issues/1738) [#1739](https://github.com/Gisat/app-gisat-deckglSandbox/issues/1739) [#1772](https://github.com/Gisat/app-gisat-deckglSandbox/issues/1772)
* **tileserver:** session-cumulative tile stats with a Reset button ([dcee1ed](https://github.com/Gisat/app-gisat-deckglSandbox/commit/dcee1eda51b5b4a226e34704d4137fdc261df6cd))
* **tileserver:** show and copy the fully-qualified endpoint URL ([cc829bc](https://github.com/Gisat/app-gisat-deckglSandbox/commit/cc829bccdd6f19182b68cf0129014a724304003e))

### Bug Fixes

* **io-lulc:** advertise true global extent, floor zoom at 5, start over Prague ([26a6cd3](https://github.com/Gisat/app-gisat-deckglSandbox/commit/26a6cd39c87a2ad1cfc623570def77c0ca018c3d))
* **lint:** drop dead no-console directives from vite.config.js ([52f8bbb](https://github.com/Gisat/app-gisat-deckglSandbox/commit/52f8bbb651a443139e378eff8233f26981944ef6))
* **tileserver-demo:** decisive cache-timing check in verify.sh + USAGE.md ([567c53a](https://github.com/Gisat/app-gisat-deckglSandbox/commit/567c53aa32d53905d13a1c17d1daa51282f91411))
* **tileserver-demo:** place probe tile fully inside COG footprint ([993de09](https://github.com/Gisat/app-gisat-deckglSandbox/commit/993de09374e03b903de545411a190b0029ca38af))
* **tileserver-demo:** ship NSS resolver + CA trust store in offline image ([540803e](https://github.com/Gisat/app-gisat-deckglSandbox/commit/540803e32441027db70426237ca7ac0caf28df6c))
* **tileserver:** complete tile URL in the right-click menu ([8af7361](https://github.com/Gisat/app-gisat-deckglSandbox/commit/8af7361ed605355383ea3cc89f0417eb0d299777))
* **tileserver:** correct zoom floor for 256px tiles; stop layer minZoom blanking ([bb9b340](https://github.com/Gisat/app-gisat-deckglSandbox/commit/bb9b34019cb338f250655b29575499875ae9d78e)), references [#c4281b](https://github.com/Gisat/app-gisat-deckglSandbox/issues/c4281b)
* **tileserver:** healthcheck must use bash /dev/tcp (offline image has no curl) ([8dce06d](https://github.com/Gisat/app-gisat-deckglSandbox/commit/8dce06d1e662250d8931a0685b71a11f347a31d8))
* **tileserver:** size the map to its container so drawn bboxes stay put ([cb79863](https://github.com/Gisat/app-gisat-deckglSandbox/commit/cb79863aa644ee3c945db589a74c5e9e8095b3ac))
* **tileserver:** stop wheel zoom from panning the map ([9eb7cf7](https://github.com/Gisat/app-gisat-deckglSandbox/commit/9eb7cf7b27ab4e5fc7266d79295ca6001eb4865d))
* **vite:** also filter warnOnce so sourcemap noise stays quiet ([f7cd4ee](https://github.com/Gisat/app-gisat-deckglSandbox/commit/f7cd4ee6fbcd970e8c8223f6880d32d46c5f743a))

## [1.36.1](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.36.0...v1.36.1) (2026-12-16)

### Bug Fixes

* **mintarder:** map track paths from new insar_tser mount ([dab2078](https://github.com/Gisat/app-gisat-deckglSandbox/commit/dab2078c15fd5ec1536832a1ec8bd8835a931860))

## [1.36.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.35.0...v1.36.0) (2026-12-14)

### Features

* **prague:** live LoD tile HUD and trimmed traversal ([f6847df](https://github.com/Gisat/app-gisat-deckglSandbox/commit/f6847dfb77dd68822f9a42c019da3e3034ce551d))

## [1.35.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.34.2...v1.35.0) (2026-12-14)

### Features

* **prague:** add 3D buildings 3D Tiles POC view ([af4448d](https://github.com/Gisat/app-gisat-deckglSandbox/commit/af4448d5243e8780242b296fb2ab8c304e1359ec))

## [1.34.2](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.34.1...v1.34.2) (2026-12-04)

### Bug Fixes

* **cog-kernel:** keep split divider centred when sidebar collapses ([30bb10a](https://github.com/Gisat/app-gisat-deckglSandbox/commit/30bb10ac8d221b5cabfe1ec277a5a71a6456de6f))

## [1.34.1](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.34.0...v1.34.1) (2026-12-04)

### Bug Fixes

* **deps:** remediate cross-spawn, ws and react-router Dependabot alerts ([955d060](https://github.com/Gisat/app-gisat-deckglSandbox/commit/955d060883b0e5294dba33741c3d3290dd3ddefb))

## [1.34.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.33.0...v1.34.0) (2026-12-04)

### Features

* **mintarder:** simplify map info panel and list track file names ([edab153](https://github.com/Gisat/app-gisat-deckglSandbox/commit/edab1539cdf5ef37828a2da1291a72812d3e47b4))

### Bug Fixes

* **mintarder:** keep info panel clear of track controls ([97620a9](https://github.com/Gisat/app-gisat-deckglSandbox/commit/97620a9adf5e1fda89f41bc9b1e42a31fba9fe0d))
* **mintarder:** tighten info panel track layout ([b679433](https://github.com/Gisat/app-gisat-deckglSandbox/commit/b67943369eec10642743bc64c3a0fa2c0bacaeda))

## [1.33.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.32.0...v1.33.0) (2026-12-03)

### Features

* **mintarder:** add toggleable pilot AOI and profile-line overlays ([951e5d9](https://github.com/Gisat/app-gisat-deckglSandbox/commit/951e5d97de90d5fd9f90a79c875d2aece80fe265))

## [1.32.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.31.1...v1.32.0) (2026-12-02)

### Features

* **mintarder:** load InSAR tracks from runtime manifest ([f5c0cf3](https://github.com/Gisat/app-gisat-deckglSandbox/commit/f5c0cf3a099acd0fac865ac4807ae8dd31890e4a))

## [1.31.1](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.31.0...v1.31.1) (2026-12-02)

### Bug Fixes

* **deps:** patch Dependabot advisories ([ae64c6f](https://github.com/Gisat/app-gisat-deckglSandbox/commit/ae64c6fd2cdb15a6d7693322f7bb49ac22ef09c2)), closes [#94](https://github.com/Gisat/app-gisat-deckglSandbox/issues/94) [96-#101](https://github.com/Gisat/96-/issues/101) [#103](https://github.com/Gisat/app-gisat-deckglSandbox/issues/103)

## [1.31.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.30.0...v1.31.0) (2026-12-02)

### Features

* **pr-visuals:** add screenshot skill for pull requests ([4eb2fd7](https://github.com/Gisat/app-gisat-deckglSandbox/commit/4eb2fd7c43e5e485d611343c7c976ad447d91648))
* **pr-visuals:** default to before/after and clean up temp files ([8baade3](https://github.com/Gisat/app-gisat-deckglSandbox/commit/8baade3ebf267caae87687f02a8f9484db506d2b))

### Bug Fixes

* **pr-visuals:** run gh from repo root with absolute media paths ([7856262](https://github.com/Gisat/app-gisat-deckglSandbox/commit/7856262bee87dc8e1edb4cc667b920c85660bcf4))
* **pr-visuals:** wait for network quiet before capturing ([e3c38e5](https://github.com/Gisat/app-gisat-deckglSandbox/commit/e3c38e5d599a0110ecf4df8abc3b279105fbac1e))

## [1.30.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.29.0...v1.30.0) (2026-11-30)

### Features

* **mintarder-ruhrtalbruecke:** draw final-class interval lines on the displacement chart ([dc3af4a](https://github.com/Gisat/app-gisat-deckglSandbox/commit/dc3af4aa9cd528c71858d354b9f7f342d78903f6))

## [1.29.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.28.0...v1.29.0) (2026-11-27)

### Features

* **mintarder-ruhrtalbruecke:** add selection ring, hover value and attribute grid ([9deea0d](https://github.com/Gisat/app-gisat-deckglSandbox/commit/9deea0de6e52da76d5c37cd30a1b4a7a354e1698))

### Bug Fixes

* **mintarder-ruhrtalbruecke:** add gap between chart attributes and legend ([c1eb682](https://github.com/Gisat/app-gisat-deckglSandbox/commit/c1eb682385f7c96083078b28b0654c40dca4d5bc))

## [1.28.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.27.0...v1.28.0) (2026-11-27)

### Features

* **mintarder-ruhrtalbruecke:** add 3D InSAR layer and DEM terrain ([01283b4](https://github.com/Gisat/app-gisat-deckglSandbox/commit/01283b431fbc5dc6261160ade6c74dafb673219a))
* **mintarder-ruhrtalbruecke:** add bridge opacity slider ([37fe7bb](https://github.com/Gisat/app-gisat-deckglSandbox/commit/37fe7bb0f172932282eae4ac02c430df9cca78cd))
* **mintarder-ruhrtalbruecke:** add fixed attribute domains and sequential colour scales ([7383ab1](https://github.com/Gisat/app-gisat-deckglSandbox/commit/7383ab1b6374da8ee8168b92fcb39b9713a9cd10))
* **mintarder-ruhrtalbruecke:** add H/H_REF height selector for InSAR symbols ([a673eee](https://github.com/Gisat/app-gisat-deckglSandbox/commit/a673eeed41edc0ed1ac03a4ba7c2f032f8d401a8))
* **mintarder-ruhrtalbruecke:** add Mintarder Ruhrtalbrücke 3D OBJ map ([e0d6fbe](https://github.com/Gisat/app-gisat-deckglSandbox/commit/e0d6fbe8d42e0f89d44da00e0c35a7a06ab9f73e))
* **mintarder-ruhrtalbruecke:** add multi-track InSAR overlay (15A/37D/139D) ([99b630e](https://github.com/Gisat/app-gisat-deckglSandbox/commit/99b630e4604a9dfee796d6dff51ed9aeaf6143b1))
* **mintarder-ruhrtalbruecke:** add on-the-fly relief shade glaze ([ddc6856](https://github.com/Gisat/app-gisat-deckglSandbox/commit/ddc68561ad9990cff2a41025f7b201784ac1c94e))
* **mintarder-ruhrtalbruecke:** add per-track color attributes and scales ([eb693b5](https://github.com/Gisat/app-gisat-deckglSandbox/commit/eb693b5992d8f68e52cbcffbf58941ad2ca6c1c1))
* **mintarder-ruhrtalbruecke:** add per-track shape symbol toggle ([c9e9937](https://github.com/Gisat/app-gisat-deckglSandbox/commit/c9e99379d4b7d646fbb5959159cfdd78086bca50))
* **mintarder-ruhrtalbruecke:** add wavelength offset series to chart ([6a0d324](https://github.com/Gisat/app-gisat-deckglSandbox/commit/6a0d3242a9955b93e9504cc5e39169f0cca3dac4))
* **mintarder-ruhrtalbruecke:** colour chart dots by final-class reliability ([5142dca](https://github.com/Gisat/app-gisat-deckglSandbox/commit/5142dca108ccae68feb43171bc1f4bddce9b0771))
* **mintarder-ruhrtalbruecke:** show per-track shape icons on track buttons ([75691bd](https://github.com/Gisat/app-gisat-deckglSandbox/commit/75691bd9b327b4d5149a22cb101207f89d7cbd08))
* **ui:** add collapsible map navigation sidebar ([d82afba](https://github.com/Gisat/app-gisat-deckglSandbox/commit/d82afba3de671b9e702ea913eaf0fea9a2da6256))

### Bug Fixes

* **mintarder-ruhrtalbruecke:** balance cube size against sphere and cone ([9543489](https://github.com/Gisat/app-gisat-deckglSandbox/commit/954348988870a58216e916b43a7d355d868f6a1b))
* **mintarder-ruhrtalbruecke:** blend faded bridge over InSAR symbols ([710ed68](https://github.com/Gisat/app-gisat-deckglSandbox/commit/710ed686c55d163bc979178ea990cf71fee9be29))
* **mintarder-ruhrtalbruecke:** correct height datum fallback and own the palette ([cebff96](https://github.com/Gisat/app-gisat-deckglSandbox/commit/cebff96d8ead7e6f3eff53b536c73e3d92dc7617))
* **mintarder-ruhrtalbruecke:** remove hover tooltip box ([806c40c](https://github.com/Gisat/app-gisat-deckglSandbox/commit/806c40cdc831070a0789b265253967f0fe63daef))
* **ui:** keep sidebar toggle visible while navigation scrolls ([ed16318](https://github.com/Gisat/app-gisat-deckglSandbox/commit/ed16318bc5b9b96d38e46138724865b59e589ff5))

## [1.27.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.26.0...v1.27.0) (2026-11-24)

### Features

* **arrow-lod-stream-2d:** add 3D time-snake selection view ([4d752c0](https://github.com/Gisat/app-gisat-deckglSandbox/commit/4d752c0e6369d3842379a009eae696b4ee5d0203))
* **arrow-lod-stream-2d:** refine 3D time-snake projection, axis and ground points ([2d38dc0](https://github.com/Gisat/app-gisat-deckglSandbox/commit/2d38dc0dbb07fae2a6bc6215d58ffe2f59b08759))

## [1.26.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.25.0...v1.26.0) (2026-11-24)

### Features

* **arrow-lod-stream-2d:** add LOS arrow symbol toggle and legend ([f4d1797](https://github.com/Gisat/app-gisat-deckglSandbox/commit/f4d1797958dbb30ba184b2b5c1ed0fe1afdf4f1b))
* **arrow-lod-stream-3d:** add circle/arrow symbol toggle with 3D arrows ([4e82f47](https://github.com/Gisat/app-gisat-deckglSandbox/commit/4e82f47489da19406da7e7325547bdb3ff422410))

## [1.25.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.24.0...v1.25.0) (2026-11-20)

### Features

* **polaky:** 3D pylon inspector with section rings and scatterers ([eb39581](https://github.com/Gisat/app-gisat-deckglSandbox/commit/eb39581f18dcf24734e427a5d760cdeae0a3feb7))
* **polaky:** chart-local section filter with hoverable labels ([99010a7](https://github.com/Gisat/app-gisat-deckglSandbox/commit/99010a74e444181db13a5603d295350bec8419ba))
* **polaky:** ring hover/selection highlights and section timeline chart ([2601145](https://github.com/Gisat/app-gisat-deckglSandbox/commit/2601145354756e112fbb8dcf4ff503a00ab16430))
* **polaky:** show structural section names on ring labels ([40e2da3](https://github.com/Gisat/app-gisat-deckglSandbox/commit/40e2da358d6494c741da6e99d96b2a88c4c8c034))
* **polaky:** structural section labels on the ring rig ([ca9ddbd](https://github.com/Gisat/app-gisat-deckglSandbox/commit/ca9ddbd6b69133819dc1d9c95fe9a3e4f8668455))

### Bug Fixes

* **polaky:** align section labels, section slice and ring picking ([a4fcc09](https://github.com/Gisat/app-gisat-deckglSandbox/commit/a4fcc09ebafce8d18a3f381f53465f8ed9cefe76))
* **polaky:** use the point/pylon selection cyan for ring highlights ([f5246f8](https://github.com/Gisat/app-gisat-deckglSandbox/commit/f5246f82ea77f647bb3bc4378b55f9c75c03ae43))
* **polaky:** widen the click tap window so thin ring picks register ([883ab64](https://github.com/Gisat/app-gisat-deckglSandbox/commit/883ab646548818aa87409b2f7e63a1d8d79b3be2))

## [1.24.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.23.0...v1.24.0) (2026-11-19)

### Features

* **polaky:** ring color modes and reference year labels ([6f0c74a](https://github.com/Gisat/app-gisat-deckglSandbox/commit/6f0c74aa706a3c30a1601c8aa4d7bf1930808214))
* **polaky:** time-bucket smoothed rings and per-pass raw rings ([1716eaa](https://github.com/Gisat/app-gisat-deckglSandbox/commit/1716eaafdcc302ac669e0ad6eb9f0eefdb1c97c8))
* **polaky:** type-aware pylon section layouts ([50d22eb](https://github.com/Gisat/app-gisat-deckglSandbox/commit/50d22ebf3ef4fb2712534c5af8c97536cec687bd))

## [1.23.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.22.0...v1.23.0) (2026-11-19)

### Features

* **polaky:** add v3 multi-track pylon rig route ([417ae51](https://github.com/Gisat/app-gisat-deckglSandbox/commit/417ae51746850bf40ae23da2aae5ebf08ac3a58f))
* **polaky:** CARTO Dark Matter basemap instead of satellite imagery ([5e8dbe9](https://github.com/Gisat/app-gisat-deckglSandbox/commit/5e8dbe965338b72c29399766744dd7172b569b40))
* **polaky:** dark chart cards, single camera source ([fb59d1d](https://github.com/Gisat/app-gisat-deckglSandbox/commit/fb59d1de21f9868e3447634631505eea47beb192)), closes [#5aa9ff](https://github.com/Gisat/app-gisat-deckglSandbox/issues/5aa9ff)
* **polaky:** open on the captured oblique view ([79f914e](https://github.com/Gisat/app-gisat-deckglSandbox/commit/79f914e58c4d2d7c30d086356ef772798734d723))
* **polaky:** open with pylon 9 focused ([294762d](https://github.com/Gisat/app-gisat-deckglSandbox/commit/294762dbe414390c274dcad0246cd87bca2d0c8c))
* **polaky:** replace the fin rig with multi-elevation halo rings ([74c3cb7](https://github.com/Gisat/app-gisat-deckglSandbox/commit/74c3cb788a2593295a64f0030ddb4d23a42d9cf7))
* **polaky:** separated 3-section moving ring stack ([05b855e](https://github.com/Gisat/app-gisat-deckglSandbox/commit/05b855eba4fd2919967802145ccc58ce2d4e3ad5))

### Bug Fixes

* **polaky:** harden v3 rig data handling and loaders ([031b06f](https://github.com/Gisat/app-gisat-deckglSandbox/commit/031b06f1bed401c3f23240c614c2645bf54d2c86))
* **polaky:** hold the scene until the terrain is ready ([fb8d9ff](https://github.com/Gisat/app-gisat-deckglSandbox/commit/fb8d9ff52231f7ad610c330a10b39793890cfc4c))
* **polaky:** mesh vector shafts, focused-only arrows, fins on the collar ([f4a7fe5](https://github.com/Gisat/app-gisat-deckglSandbox/commit/f4a7fe54a0352b237cf48307f96be57290aaf3a1))
* **polaky:** rigid fins on sampled terrain, legible baselines and vectors ([64367c0](https://github.com/Gisat/app-gisat-deckglSandbox/commit/64367c0f95e43c69028d83c0b6704eade3e547c2))
* **polaky:** stop the camera flying on rig enable ([48bb8e1](https://github.com/Gisat/app-gisat-deckglSandbox/commit/48bb8e1e57d0346494679f9fe9b65a68e5630abf))

## [1.22.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.21.0...v1.22.0) (2026-11-18)

### Features

* **arrows:** add 2D/3D arrow gallery and 3D mesh generator ([d5c3ee2](https://github.com/Gisat/app-gisat-deckglSandbox/commit/d5c3ee2f5d2280651610cfc40bb9130d27d52b25))
* **arrows:** finish-aware 3D gallery with beveled split heads ([cea46a2](https://github.com/Gisat/app-gisat-deckglSandbox/commit/cea46a28d4713f7812b4ec3adfe21ffa8ce054ef))

### Bug Fixes

* **arrows:** align 3D gallery heads and stems with 2D ([d1fadd1](https://github.com/Gisat/app-gisat-deckglSandbox/commit/d1fadd189695c8672e8716281b2fc6b54cb068f4))
* **arrows:** anchor the last column label and widen margins ([050c038](https://github.com/Gisat/app-gisat-deckglSandbox/commit/050c03823c4b78621ad49200a431a30175d27ee4))
* **arrows:** correct gallery filled head and cap round-cap single tail ([c07920f](https://github.com/Gisat/app-gisat-deckglSandbox/commit/c07920f5dbca6131ab6ad5173a1f64bad94efffd))
* **arrows:** fit arrow gallery on narrower viewports ([dc03ae8](https://github.com/Gisat/app-gisat-deckglSandbox/commit/dc03ae8965c4b13c155f4c14d6b70de0eca836d4))
* **arrows:** rebuild beveled heads from the live pen ([471c74b](https://github.com/Gisat/app-gisat-deckglSandbox/commit/471c74b217fe13915f3a1b62015fca3f81e9f6bb))

## [1.21.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.20.1...v1.21.0) (2026-11-11)

### Features

* **polaky:** add 95D/44A/146A track selector to v2 map ([6cce96c](https://github.com/Gisat/app-gisat-deckglSandbox/commit/6cce96cb614f833b2e914811ba86729bd65cc495))
* **polaky:** align v1 chart headings with v2 ([b4b75ab](https://github.com/Gisat/app-gisat-deckglSandbox/commit/b4b75abf1dcb47c38816012384623e1d74c1427c))
* **polaky:** colour v2 3D timeline by cumulative settlement ([cd0d518](https://github.com/Gisat/app-gisat-deckglSandbox/commit/cd0d518c7bd79de12e665b769b2cbb0680120b84))
* **polaky:** compact chart axis selectors and per-orbit VEL_AVG colours ([5dc608c](https://github.com/Gisat/app-gisat-deckglSandbox/commit/5dc608ce281acf8cf7ef51a99979b8334bb496a6))
* **polaky:** fork Poláky/Hradec v2 route ([32a3567](https://github.com/Gisat/app-gisat-deckglSandbox/commit/32a3567ffc6e48c19f4530bb1aaf9f815d366dda))
* **polaky:** tune VEL_AVG scale, sphere threshold and chart palette ([58523bc](https://github.com/Gisat/app-gisat-deckglSandbox/commit/58523bc9078f0605b70d8209b8939d5b67f45b33))

### Bug Fixes

* **polaky:** harden v2 track loading and settlement colouring ([8582e03](https://github.com/Gisat/app-gisat-deckglSandbox/commit/8582e036595893b4afcb31c85ddc63010551d6aa))

## [1.20.1](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.20.0...v1.20.1) (2026-11-11)

### Bug Fixes

* **map:** load arrow OBJ meshes from hashed Vite assets ([281a513](https://github.com/Gisat/app-gisat-deckglSandbox/commit/281a513895a6a0d9501f4e57590dba7b5717e50a))

## [1.20.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.19.0...v1.20.0) (2026-11-11)

### Features

* **polaky:** refresh Poláky/Hradec symbol and chart visuals ([4b75237](https://github.com/Gisat/app-gisat-deckglSandbox/commit/4b7523726038d18f27db1dd054a04f3bf0b514e8))

## [1.19.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.18.0...v1.19.0) (2026-11-10)

### Features

* **map:** add 3D pylon meshes to Poláky, Hradec ([bb8561c](https://github.com/Gisat/app-gisat-deckglSandbox/commit/bb8561c96acaf64c2ce16f7050986f077496d512))
* **map:** add ČEPS Poláky, Hradec map ([746cfe7](https://github.com/Gisat/app-gisat-deckglSandbox/commit/746cfe74acb57faab00cdd177c9b2a9905ffece9))
* **map:** add point-selection 3D chart to Poláky map ([0167bd4](https://github.com/Gisat/app-gisat-deckglSandbox/commit/0167bd48161dad6ff7d402866a8a72357be6353a))
* **map:** add timeline chart type and dual point/pylon selection ([5ab0599](https://github.com/Gisat/app-gisat-deckglSandbox/commit/5ab059979a29d6c256e46555d29d772ed72744a0))
* **map:** ground Poláky InSAR arrows on terrain via H_REF ([454d119](https://github.com/Gisat/app-gisat-deckglSandbox/commit/454d11914db46584e09d2fd2193818412ae67e25))
* **map:** highlight Poláky spheres with cyan on selection and hover ([8f4b673](https://github.com/Gisat/app-gisat-deckglSandbox/commit/8f4b67377337ef09bfd21054111026f11ae154d0))
* **map:** make Poláky pylons selectable across their full silhouette ([22f4d0e](https://github.com/Gisat/app-gisat-deckglSandbox/commit/22f4d0e57454f31c4bddb692af5ceb9b269d2978))
* **map:** orient Poláky pylons by azimuth ([6e2a6ae](https://github.com/Gisat/app-gisat-deckglSandbox/commit/6e2a6ae023533862c3522befaaa46e9672aa098c))
* **map:** pre-select Poláky point 58931 to showcase the timeline ([c72dfda](https://github.com/Gisat/app-gisat-deckglSandbox/commit/c72dfdaa0353a116a3a5bf200b66cb445ff39362))
* **map:** pre-select Poláky pylon 10 and point 59054 on load ([e64aa9d](https://github.com/Gisat/app-gisat-deckglSandbox/commit/e64aa9d2868baf093056958afe6e73ca7ee141df))
* **map:** render Poláky points as 3D LOS arrows ([d95c303](https://github.com/Gisat/app-gisat-deckglSandbox/commit/d95c30332c3d080d992bae9f22e58a4c8217102d))
* **map:** select Poláky pylons to chart their linked InSAR points ([d165736](https://github.com/Gisat/app-gisat-deckglSandbox/commit/d16573662c4c460bcaeb487c24f347e2e753dce5))
* **map:** stretch Poláky legend color ramp to full width ([eb48d45](https://github.com/Gisat/app-gisat-deckglSandbox/commit/eb48d457da846a022ef9aaac14e5c82d2d60c272))

### Bug Fixes

* **map:** address Poláky review findings ([f8abac9](https://github.com/Gisat/app-gisat-deckglSandbox/commit/f8abac93c2b1e7817d673314f88e5a291e1aa0e8))
* **map:** align Poláky legend labels with color bar ([69fc1c8](https://github.com/Gisat/app-gisat-deckglSandbox/commit/69fc1c815e614e85215fd04be9efd4addccee45a))
* **map:** shrink Poláky spheres and use a cyan selection ring ([e04df12](https://github.com/Gisat/app-gisat-deckglSandbox/commit/e04df12f29c8e749355d2172ebc17772177cb9b4))

## [1.18.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.17.0...v1.18.0) (2026-11-04)

### Features

* **chart:** update trend palette and compact offset marker sizing ([c47fe29](https://github.com/Gisat/app-gisat-deckglSandbox/commit/c47fe29e470dd8908f4705d69646dadd0b0a58fb))

## [1.17.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.16.0...v1.17.0) (2026-11-02)

### Features

* **chart:** add axis ticks, hover spikes and fix profile ribbons ([a694bb1](https://github.com/Gisat/app-gisat-deckglSandbox/commit/a694bb1dbf3d4f865788916ef96598d4b45e9a23))
* **chart:** orient deck.gl axis titles along their axes ([be85b53](https://github.com/Gisat/app-gisat-deckglSandbox/commit/be85b531ba36396edf029472f29e5949ba02befa))
* **chart:** plotly-style deck.gl axes with constant label size ([e04441f](https://github.com/Gisat/app-gisat-deckglSandbox/commit/e04441ff5e489bfc3c2cc9c04c2242283897064d))

### Bug Fixes

* **chart:** address deck.gl axis and marker review findings ([bf643d7](https://github.com/Gisat/app-gisat-deckglSandbox/commit/bf643d748e65729932e327f7ced30f7c455a82ff))
* **map:** keep curtain line width constant and nodes above the line ([4b1aa88](https://github.com/Gisat/app-gisat-deckglSandbox/commit/4b1aa884ab9f8d5d2231c07a6d80b3ad49c7ff7e))

## [1.16.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.15.0...v1.16.0) (2026-10-26)

### Features

* **config:** runtime-configurable TiTiler API base (TITILER_API_BASE) ([acb5ed0](https://github.com/Gisat/app-gisat-deckglSandbox/commit/acb5ed0c6a981010c428c8b43105d474edb6382f))
* **float32:** serve 512px elevation tiles from the encoder ([204fc6b](https://github.com/Gisat/app-gisat-deckglSandbox/commit/204fc6b0bdba02d94ebce2297f763df1f61b8964))

### Bug Fixes

* **sidebar:** start TiTiler DEMO and 3d Terrain groups folded ([5a1654f](https://github.com/Gisat/app-gisat-deckglSandbox/commit/5a1654f74c41337fddfa4777e64fe9fa76ea744c))
* **titiler-config:** normalize base resolution and restore legacy URL semantics ([d652eda](https://github.com/Gisat/app-gisat-deckglSandbox/commit/d652eda93c6a79206c8ada967979f285af7c5e02))
* **vite:** quiet missing-sourcemap warnings from [@developmentseed](https://github.com/developmentseed) packages ([b7eb094](https://github.com/Gisat/app-gisat-deckglSandbox/commit/b7eb09451bc73b56c944b93ff147711400a9a503))
* **vite:** use createLogger() and hoist customLogger to top level ([da85afc](https://github.com/Gisat/app-gisat-deckglSandbox/commit/da85afca8496855e81c6b7f4a929555a20af495d))

## [1.15.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.14.0...v1.15.0) (2026-10-20)

### Features

* **fehmarnsundbrucke:** add Fehmarnsund bridge OBJ map ([1da0db2](https://github.com/Gisat/app-gisat-deckglSandbox/commit/1da0db2f6f7186ee81e80c9f3659cbf0e3264900))
* **fehmarnsundbrucke:** complete model attribution and collapse categories by default ([cb0f282](https://github.com/Gisat/app-gisat-deckglSandbox/commit/cb0f28290590fcb60239e075379b18b741bc0689))
* **fehmarnsundbrucke:** set oblique bridge camera ([59c7657](https://github.com/Gisat/app-gisat-deckglSandbox/commit/59c765734072e4c6d5bb952c69dd0647d7347916))

## [1.14.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.13.0...v1.14.0) (2026-10-16)

### Features

* **feature-space-chart:** add Aggregate profile view and offset-sized markers ([55e5c45](https://github.com/Gisat/app-gisat-deckglSandbox/commit/55e5c453d5d3449a821b8f093bcc218f5fc4faa6))
* **feature-space-chart:** persist selection boundary with flat-ended line buffer ([8df915b](https://github.com/Gisat/app-gisat-deckglSandbox/commit/8df915bd6409661937d47327ae95115cb07506a4))
* **feature-space-chart:** rework trend view to cumulative settlement ([a709c4c](https://github.com/Gisat/app-gisat-deckglSandbox/commit/a709c4c36b0c7cd4ec76684976a5f3084c129c24))

### Bug Fixes

* **feature-space-chart:** drop dead gap-breaking and settle colour domain ([dfa0c6b](https://github.com/Gisat/app-gisat-deckglSandbox/commit/dfa0c6babaf40f3dc41ac489b4e980e4b4b8fe5d))

## [1.13.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.12.0...v1.13.0) (2026-10-15)

### Features

* **feature-space-chart:** render 3D geographic curtain for line profile ([689046d](https://github.com/Gisat/app-gisat-deckglSandbox/commit/689046de5ad89a3ada13b467f20ca45c7414bd61))
* **feature-space-chart:** rework 3D panel controls and defaults ([5596268](https://github.com/Gisat/app-gisat-deckglSandbox/commit/55962687c236b077e6e77ab8e552e4e3209f6c5b))
* **feature-space-chart:** stack trend-window curtains on the map ([76a69f8](https://github.com/Gisat/app-gisat-deckglSandbox/commit/76a69f8e6b89baaeb129028c5140e306d8022f2a))

## [1.12.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.11.0...v1.12.0) (2026-10-15)

### Features

* **feature-scatter-chart-3d:** add Tabqa 2D map and 3D line profile mode ([3412fd0](https://github.com/Gisat/app-gisat-deckglSandbox/commit/3412fd0e18ac1cd0b28a0966e86f523b6df50d63))
* **feature-scatter-chart-3d:** split 3D chart into its own app ([24a26cd](https://github.com/Gisat/app-gisat-deckglSandbox/commit/24a26cd1fa61aeda59a3f430fe678c7f0725cfa3))
* **feature-space-chart:** add Trend view to the 3D line profile ([7244da0](https://github.com/Gisat/app-gisat-deckglSandbox/commit/7244da0a27be8e5d0ab38f8bc4f45b2a5e131499))
* **feature-space-chart:** project line selection onto the drawn line ([f55d2a0](https://github.com/Gisat/app-gisat-deckglSandbox/commit/f55d2a0e778e97dbe5aad0b77730193c5c088cd3))
* **feature-space-chart:** show map selection/hover as a border only ([ccd8453](https://github.com/Gisat/app-gisat-deckglSandbox/commit/ccd84537ab90d3af3085063fbe6d142956b2d528))
* **feature-space-chart:** trend shapes, defaults and polish ([73957dd](https://github.com/Gisat/app-gisat-deckglSandbox/commit/73957dd7ee26a409d84f3bef75651b39790deb18))
* **selection-drawing-3d:** add 3D feature-space chart spike ([0cb5c82](https://github.com/Gisat/app-gisat-deckglSandbox/commit/0cb5c826c43d8ef06a4ac2665b804d842c200540))

### Bug Fixes

* **feature-space-chart:** address 3D feature-space review findings ([de5468c](https://github.com/Gisat/app-gisat-deckglSandbox/commit/de5468cc9c08b7bb8fc0441d9e63fdc6d326d3df))
* **feature-space-chart:** break uncertainty ribbon at missing-std gaps ([1df23be](https://github.com/Gisat/app-gisat-deckglSandbox/commit/1df23be00ef8174b1a31f822e18f04502c4b67ba))
* **feature-space-chart:** brighten three.js spheres to match the map ([6ea894f](https://github.com/Gisat/app-gisat-deckglSandbox/commit/6ea894f37e25fea34c36b95c49ade94c357f90a3))
* **feature-space-chart:** match three.js point colours to the map scale ([f5c7dc5](https://github.com/Gisat/app-gisat-deckglSandbox/commit/f5c7dc5ed5b81f6e683c2a956fd7c5fe1f0301f3))

## [1.11.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.10.0...v1.11.0) (2026-10-14)

### Features

* **release:** publish titiler encoder images to GHCR ([259d79e](https://github.com/Gisat/app-gisat-deckglSandbox/commit/259d79e5c4e28a578458b9745e01e8880c33e568))

## [1.10.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.9.1...v1.10.0) (2026-10-07)

### Features

* complete TiTiler DEMO review items (P0 [#2](https://github.com/Gisat/app-gisat-deckglSandbox/issues/2)/[#3](https://github.com/Gisat/app-gisat-deckglSandbox/issues/3), P1 [#6](https://github.com/Gisat/app-gisat-deckglSandbox/issues/6), P2 [#7](https://github.com/Gisat/app-gisat-deckglSandbox/issues/7)-9) ([4365f0e](https://github.com/Gisat/app-gisat-deckglSandbox/commit/4365f0ea3db5a4e077df1f3af4ecc773a550cc77)), closes [#7-9](https://github.com/Gisat/app-gisat-deckglSandbox/issues/7-9) [#1](https://github.com/Gisat/app-gisat-deckglSandbox/issues/1) [#8](https://github.com/Gisat/app-gisat-deckglSandbox/issues/8) [#9](https://github.com/Gisat/app-gisat-deckglSandbox/issues/9)
* TiTiler DEMO category — serve COG tiles via TiTiler (Nepal snow, Uganda multiband, Manila RGB) ([1a71fd7](https://github.com/Gisat/app-gisat-deckglSandbox/commit/1a71fd74f53053522a13950f0983842d4cbebcff))
* **titiler-caching:** add per-dataset tile-cache latency benchmarks ([9549a82](https://github.com/Gisat/app-gisat-deckglSandbox/commit/9549a82a7510593d8ae89b92e118adb97fb58b7f))
* **titiler-caching:** add raw float32 elevation-tile encoder demo ([623b3f7](https://github.com/Gisat/app-gisat-deckglSandbox/commit/623b3f797f3d875f74e9a39b5919e0e28e1fc6c8)), closes [#10400](https://github.com/Gisat/app-gisat-deckglSandbox/issues/10400)
* **titiler-caching:** add Terrarium elevation-tile encoder ([81c9bbe](https://github.com/Gisat/app-gisat-deckglSandbox/commit/81c9bbe6a2a21abee1369f3aa7069b916508ba3e))
* **titiler-combined:** add single-TiTiler deploy stack and production nginx example ([3857b8f](https://github.com/Gisat/app-gisat-deckglSandbox/commit/3857b8f63adfa285dc336817169528dbe471f802))
* **titiler-demo:** add Terrarium Terrain demo (native TerrainLayer) ([c0720c3](https://github.com/Gisat/app-gisat-deckglSandbox/commit/c0720c393c8acc906c956e4b5ff82e80e32fc7cb))
* **titiler-demo:** add WorldCereal active cropland & GHS population density demos ([33f8694](https://github.com/Gisat/app-gisat-deckglSandbox/commit/33f8694d78b729da2cb81ca2d00bd8ef1d6e92d6))
* **titiler-demo:** Misicuni DEM as native deck.gl TerrainLayer from TiTiler grayscale tiles ([746aa56](https://github.com/Gisat/app-gisat-deckglSandbox/commit/746aa562dafaaa36820ee1cb7242016151f97082))
* **titiler-demo:** modal reporting expected TiTiler endpoint on errors ([686a29f](https://github.com/Gisat/app-gisat-deckglSandbox/commit/686a29f311b4f134a409ebebae081c82d97eafb2))
* **titiler-demo:** TiTiler endpoint switcher + nginx-cached stack ([cd380d1](https://github.com/Gisat/app-gisat-deckglSandbox/commit/cd380d144feb2de106b4eed5081ace2d8f5641fd))
* **titiler-demo:** Uganda band slider — per-request COG band switching ([67b62dd](https://github.com/Gisat/app-gisat-deckglSandbox/commit/67b62dd6116f0d5631cd3df48ed86dc43c343591))

### Bug Fixes

* **titiler-caching:** remove dead $no_cache conditional in encoder blocks (P2 [#9](https://github.com/Gisat/app-gisat-deckglSandbox/issues/9)) ([4496237](https://github.com/Gisat/app-gisat-deckglSandbox/commit/4496237a3f0d71fbc453f51b222f6d881a7b6b92))
* **titiler-demo:** make the nginx tile cache engage reliably ([630bee9](https://github.com/Gisat/app-gisat-deckglSandbox/commit/630bee99c4b9ade826b1da214c5243f317f39f57))
* **titiler-demo:** narrow Vite proxy to /titiler/api to fix hard-reload 404 ([484766a](https://github.com/Gisat/app-gisat-deckglSandbox/commit/484766aee1a0902bd2c52a411fdd88053530f3c2))
* **titiler-demo:** proxy TiTiler through the Vite dev server (COEP) ([70cb497](https://github.com/Gisat/app-gisat-deckglSandbox/commit/70cb4970a4aea32e426286a16b52cec11c710cd8))
* **titiler-demo:** server-side transparent-low colormap via COLORMAP_DIRECTORY ([aca8843](https://github.com/Gisat/app-gisat-deckglSandbox/commit/aca8843017159f6de9049e09dfe1cc1fbf2daca9))
* **titiler-demo:** transparent no-data background on all Uganda bands ([d741338](https://github.com/Gisat/app-gisat-deckglSandbox/commit/d741338f328c253e502802a1252c605701743e40))

## [1.9.1](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.9.0...v1.9.1) (2026-10-05)

### Bug Fixes

* **deckgl-raster:** patch luma Texture static field to fix prod crash ([e2dedbc](https://github.com/Gisat/app-gisat-deckglSandbox/commit/e2dedbc74552a79ed9cbecb8c80c159beb5cf83c))

## [1.9.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.8.0...v1.9.0) (2026-10-05)

### Features

* **deckgl-raster:** add runtime-colormapped COG layer ([0682176](https://github.com/Gisat/app-gisat-deckglSandbox/commit/06821760c3f6699c9905f6b68a137f796401395f))
* **deckgl-raster:** upgrade @developmentseed/deck.gl-geotiff to 0.8.1 ([f806c99](https://github.com/Gisat/app-gisat-deckglSandbox/commit/f806c998157c20a07ce11cbe01c2ab90f3570ef9))

### Bug Fixes

* **deckgl-raster:** address Copilot review feedback ([8b9b280](https://github.com/Gisat/app-gisat-deckglSandbox/commit/8b9b280367735203a90aed49b98e27081d201c1a))
* **deps:** restore peer deps in package-lock so npm ci passes ([8fb5fbb](https://github.com/Gisat/app-gisat-deckglSandbox/commit/8fb5fbbc814dd23a8bffcd86183316ce2ebb889b))

## [1.8.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.7.2...v1.8.0) (2026-09-27)

### Features

* **velocity:** borderless round-cap preset with consistent stroke widths ([fa71b83](https://github.com/Gisat/app-gisat-deckglSandbox/commit/fa71b8349a26ca8293f17c1afc9cadf085ce91bd))

### Bug Fixes

* **velocity:** restore circle borders except for borderless preset ([011f67f](https://github.com/Gisat/app-gisat-deckglSandbox/commit/011f67f7a388d8ac3513c5a1919cd0ad04b4828f))

## [1.7.2](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.7.1...v1.7.2) (2026-09-25)

### Bug Fixes

* **deps:** remediate Dependabot security alerts ([87185aa](https://github.com/Gisat/app-gisat-deckglSandbox/commit/87185aa048312806d09bb0eaf92a0aa8cec12c64))

## [1.7.1](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.7.0...v1.7.1) (2026-09-25)

### Bug Fixes

* **Tabqa:** rename Fill Head UI label to Fill-Head ([ab198f6](https://github.com/Gisat/app-gisat-deckglSandbox/commit/ab198f63ed9a0470d5f606c1d6730515759a2c2c))

## [1.7.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.6.0...v1.7.0) (2026-09-24)

### Features

* added apiKey for carto basemap ([49c9b44](https://github.com/Gisat/app-gisat-deckglSandbox/commit/49c9b443c38c42a4ed37cb40e538242a324f2d61))
* inject Carto API key at runtime ([2612cd6](https://github.com/Gisat/app-gisat-deckglSandbox/commit/2612cd68ae8bd56e63ca46beb8b4875395994583))

### Bug Fixes

* **build:** restore package-lock.json to fix docker-build ([8c2ae0f](https://github.com/Gisat/app-gisat-deckglSandbox/commit/8c2ae0f65ad97adf035fc023441753a0ed0f1426)), closes [Menci/vite-plugin-top-level-await#79](https://github.com/Menci/vite-plugin-top-level-await/issues/79)

## [1.6.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.5.1...v1.6.0) (2026-09-23)

### Features

* **Tabqa:** add arrow shape presets with unified pen width and hover borders ([4493831](https://github.com/Gisat/app-gisat-deckglSandbox/commit/44938317d5eef302e2c0887f9e2c92b5fdc07a0b)), closes [#ff3c30](https://github.com/Gisat/app-gisat-deckglSandbox/issues/ff3c30)
* **Tabqa:** add thin-border Vertical-Cut arrow option ([956a30b](https://github.com/Gisat/app-gisat-deckglSandbox/commit/956a30b7c731b0e3067f6ffb9f795896b57ab9af))
* **Tabqa:** port DynamicArrowLayer from damStabilityInspector factory ([62e9514](https://github.com/Gisat/app-gisat-deckglSandbox/commit/62e95143a73086fcaf81814cd94421f3653e8852))
* **Tabqa:** port velocity LOS symbology and switch LOS source to GeoJSON ([e1fc9c6](https://github.com/Gisat/app-gisat-deckglSandbox/commit/e1fc9c6bc773b3d13fb3e36c67fb774f9fd32287))
* **Tabqa:** rework arrow presets as stroked V shapes with fixed heads ([553592e](https://github.com/Gisat/app-gisat-deckglSandbox/commit/553592e4f44c9d73f666954b020df10b973761ce))

### Bug Fixes

* **layers:** default DynamicArrowLayer line color to transparent ([a06ca75](https://github.com/Gisat/app-gisat-deckglSandbox/commit/a06ca75041018097d71d78070c302b7273f5ffe0))
* **layers:** sync arrow attribute defaults and dominantOrbit update triggers ([790f63a](https://github.com/Gisat/app-gisat-deckglSandbox/commit/790f63a5183ab704fa0e8176e431546ffa886198))
* **Tabqa:** ignore null feature ids when matching hover and selection ([ecdc8df](https://github.com/Gisat/app-gisat-deckglSandbox/commit/ecdc8df010a224010f7b8ac394ad367988bfaf9e))

## [1.5.1](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.5.0...v1.5.1) (2026-09-04)

### Bug Fixes

* **Nepal:** pass zRange to CogBitmapLayer for 3D frustum culling ([1e10877](https://github.com/Gisat/app-gisat-deckglSandbox/commit/1e108771e18aceb04ece91019b3e07322fcd779c))

## [1.5.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.4.0...v1.5.0) (2026-09-03)

### Features

* **Nepal:** add ASC/DSC InSAR spheres clamped to terrain ([64e776c](https://github.com/Gisat/app-gisat-deckglSandbox/commit/64e776cd47fa37fcc66a2d84f5d5e9dc8da15961))
* **Nepal:** add GISAT logo to the lower-left corner ([d73b39e](https://github.com/Gisat/app-gisat-deckglSandbox/commit/d73b39e1fc1effe538a6c90a81ecaf702943043b))
* **Nepal:** add shaded satellite terrain map from COP30 DEM ([f4b37cc](https://github.com/Gisat/app-gisat-deckglSandbox/commit/f4b37cc1cab9cec555c95dd1d064a788c574e9e2))
* **Nepal:** add slope and elevation overlays, zRange for glaze ([164f664](https://github.com/Gisat/app-gisat-deckglSandbox/commit/164f664124065003a9f174e149113a97210d5e9e))
* **Nepal:** add snow cover overlays and stack imagery under relief glaze ([3e632c2](https://github.com/Gisat/app-gisat-deckglSandbox/commit/3e632c21694a6eef64268a18cb426cb9a4f552cf))
* **Nepal:** add switchable Esri satellite basemap and light map theme ([13ac0a1](https://github.com/Gisat/app-gisat-deckglSandbox/commit/13ac0a10fecf78e1be8502f6d0ca99e9bf181104))
* **Nepal:** add switchable SWIR overlays and independent layer checkboxes ([3fe8236](https://github.com/Gisat/app-gisat-deckglSandbox/commit/3fe82362e65ed20c078269c6a8d5b56bcd64127e))
* **Nepal:** render precalculated relief glaze overlay ([cfa35d4](https://github.com/Gisat/app-gisat-deckglSandbox/commit/cfa35d450dfcc908c31c6bea81c40f341c855aa1))
* **Nepal:** show snow cover 2020 and 2021 bands ([186f7e7](https://github.com/Gisat/app-gisat-deckglSandbox/commit/186f7e7d7e5c1c9f9d807d585237849c2eca415a))

## [1.4.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.3.1...v1.4.0) (2026-08-28)

### Features

* add Raw DEM third visualization option and update COG URLs to bilinear variants ([9043da5](https://github.com/Gisat/app-gisat-deckglSandbox/commit/9043da5c8c2ac1f6b7c5476311c3e8de9bb073bb))
* add Tabqa Dam map app under GDA Water group with OSM basemap and dual glaze layer toggle ([2afec39](https://github.com/Gisat/app-gisat-deckglSandbox/commit/2afec39ce27c91b08ffe39845fe6323b11435a6f))
* **Tabqa_dam:** add arrow selection with cyan stroke and pixel-locked sizing ([cc78a61](https://github.com/Gisat/app-gisat-deckglSandbox/commit/cc78a6163472803c3d6153f7c9cab12ab83ba97d))
* **Tabqa_dam:** add MVT point layer from los_tiles data service ([1e9a3f9](https://github.com/Gisat/app-gisat-deckglSandbox/commit/1e9a3f98b93f3ac13f767454557f31e4d54c0818))
* **Tabqa_dam:** hybrid radius units with seamless zoom 16 transition ([8b0c15c](https://github.com/Gisat/app-gisat-deckglSandbox/commit/8b0c15cc1eafc0658c6047f06f0fff690ac2aede))
* **Tabqa_dam:** let arrow head dominate stem at low REL like 3D model ([8685134](https://github.com/Gisat/app-gisat-deckglSandbox/commit/8685134d59056cea6f5932823dffe36696448a08))
* **Tabqa_dam:** make arrow size zoom-adaptive with meters/pixels units ([fba3a1e](https://github.com/Gisat/app-gisat-deckglSandbox/commit/fba3a1e7d15793160fac3a788370540f9c58dc4c))
* **Tabqa_dam:** render dynamic arrows with SDF shader layer ([b30e823](https://github.com/Gisat/app-gisat-deckglSandbox/commit/b30e823d1215a38f5058f89e40ab576c3c42e8d5))

### Bug Fixes

* **DynamicArrowLayer:** expand quad geometry to prevent clipped SDF tip ([62271b9](https://github.com/Gisat/app-gisat-deckglSandbox/commit/62271b92d3852bbe923d9e8729ddbdde055dd9f2))
* **DynamicArrowLayer:** fix shader precision and make arrows pixel-sized across zooms ([2fa85d1](https://github.com/Gisat/app-gisat-deckglSandbox/commit/2fa85d1e6d90d98630d0ca7390272f166ba16997))
* **DynamicArrowLayer:** use straight alpha to match deck.gl blending ([f0a62b6](https://github.com/Gisat/app-gisat-deckglSandbox/commit/f0a62b60c3693105349d69da4a8856132d0aa58a))
* radio group accessibility and selection opacity threshold ([29af350](https://github.com/Gisat/app-gisat-deckglSandbox/commit/29af350964ebb9d2c3c04ad24b157085f3f0b902))
* **release:** pin conventional-changelog-conventionalcommits to v9 ([5029024](https://github.com/Gisat/app-gisat-deckglSandbox/commit/5029024e3c86923663edbf7b29795772e87cb92a))
* **Tabqa_dam:** cap stem thickness at head size so the stem is never wider ([88432e1](https://github.com/Gisat/app-gisat-deckglSandbox/commit/88432e1252d028b350c01aabfae3309891d56c79))
* **Tabqa_dam:** raise stem bounds to prevent collapse and render arrows above glaze ([8778414](https://github.com/Gisat/app-gisat-deckglSandbox/commit/8778414e65ed9edc6224a26551b40b385a2a43c1))

## [1.3.1](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.3.0...v1.3.1) (2026-06-19)

### Bug Fixes

* **ui:** Enforce light theme on UI components ([910fbb8](https://github.com/Gisat/app-gisat-deckglSandbox/commit/910fbb86b511ebaafe1c4883c48f4ea1838c3eb3))

## [1.3.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.2.0...v1.3.0) (2026-06-19)

### Features

* **backend:** optimize attribute fetching and set default metrics ([a005eae](https://github.com/Gisat/app-gisat-deckglSandbox/commit/a005eae2adc89da4b180a454b05cc35808fb2a88))
* **charts:** enable hover highlight on line profile chart ([87e3e6b](https://github.com/Gisat/app-gisat-deckglSandbox/commit/87e3e6ba560fb3f55e59a9c31f4a69b1ac7094f3))
* **line-profile:** enhance line profile chart with multi-metric support ([4f16e3f](https://github.com/Gisat/app-gisat-deckglSandbox/commit/4f16e3f63b3e769a510cca88ee798eba6ed60b58))
* **line-profile:** update chart style and add new metric ([dd6eedf](https://github.com/Gisat/app-gisat-deckglSandbox/commit/dd6eedfad8fd3cdd212e7dbab32a1e5dea94a783))
* **misicuni-dam:** implement point selection with terrain-aware coordinate extraction ([d5dd355](https://github.com/Gisat/app-gisat-deckglSandbox/commit/d5dd3552d415d6874d74d50f7886872d82d2e5de))
* **selection:** add chart toggle for line selection ([206b147](https://github.com/Gisat/app-gisat-deckglSandbox/commit/206b1478ca48cd8e239a55b4d5313590561a80fe))
* **selection:** Implement interactive buffer for line selections ([9abd114](https://github.com/Gisat/app-gisat-deckglSandbox/commit/9abd114772f55646afd05745938504dac40e2733))

### Bug Fixes

* **charts:** disable tooltip on line profile chart ([1fb50d5](https://github.com/Gisat/app-gisat-deckglSandbox/commit/1fb50d575f7a19a087f9e9859facb7394bf51d85))
* improve UI component positioning and layout consistency ([d5c0061](https://github.com/Gisat/app-gisat-deckglSandbox/commit/d5c006117037ebbf519de2d7ee7befe8f1d1db7c))
* **maps:** enable hover highlight on 3D maps ([30827ed](https://github.com/Gisat/app-gisat-deckglSandbox/commit/30827ed438c94d8137d98bdc36b346726be362b5))
* **Misicuni_dam:** adjust initial zoom level to 12 ([de70f8a](https://github.com/Gisat/app-gisat-deckglSandbox/commit/de70f8a8254ce9463cda4f1ed68a6e7389fc44ac))

## [1.2.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.1.0...v1.2.0) (2026-06-17)

### Features

* Update @gisatcz/deckgl-geolib package ([6d921d9](https://github.com/Gisat/app-gisat-deckglSandbox/commit/6d921d977b6e623530c00c3c3d5e1bdb3bbb9721))

## [1.1.0](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.0.1...v1.1.0) (2026-06-16)

### Features

* add RAF throttling for smooth slider animation ([2e95328](https://github.com/Gisat/app-gisat-deckglSandbox/commit/2e953284c8b35802f219a8f4d05b69b7de02aa5c))

## [1.0.1](https://github.com/Gisat/app-gisat-deckglSandbox/compare/v1.0.0...v1.0.1) (2026-06-10)

### Bug Fixes

* **lint:** remove unused eslint-disable comments in CogTerrainKernel ([a152530](https://github.com/Gisat/app-gisat-deckglSandbox/commit/a1525302d0ac322e7cc1a71554e0e416a9f6c3ec))
* **tile-clipping:** apply zRange tile clipping to ArrowLODStream3D ([4768562](https://github.com/Gisat/app-gisat-deckglSandbox/commit/47685629b371521b65ba17a510b81a9c1e574208))

## 1.0.0 (2026-06-09)

### Features

* **3d-drawing:** Implement 3D point selection with terrain coordinate extraction ([5f5e145](https://github.com/Gisat/app-gisat-deckglSandbox/commit/5f5e1458db421196832bab70bcfb934bbca30c3d))
* add 404.html for GitHub Pages SPA routing ([72fdbf8](https://github.com/Gisat/app-gisat-deckglSandbox/commit/72fdbf8b06c5dcdcb01fa0eb340f4e75ca79cc81))
* Add AI instructions for DuckDB/GeoParquet POC ([5cab67a](https://github.com/Gisat/app-gisat-deckglSandbox/commit/5cab67a04b509c0aff3ac777f46b989d9156970c))
* Add CogTerrainKernel map POC with dynamic kernel mode switching, seamless transitions, and tooltips. Implements elevation, slope, and hillshade modes with smooth UI and hover features.\n\nCo-authored-by: Copilot <223556219+Copilot@users.noreply.github.com> ([8b7c48b](https://github.com/Gisat/app-gisat-deckglSandbox/commit/8b7c48b08fd7cc3f34efad5738caa5af7ed52930))
* add collapsible map groups with improved sidebar layout ([01315bc](https://github.com/Gisat/app-gisat-deckglSandbox/commit/01315bcdbab9bb1f7740b2d54f40e53586228cd8))
* add point_id to /api/data and new /api/select endpoint ([5b874a0](https://github.com/Gisat/app-gisat-deckglSandbox/commit/5b874a0ca7fbd61d6a3a7403b18f20a34a3bab98))
* auto-expand group when navigating to POC ([b971536](https://github.com/Gisat/app-gisat-deckglSandbox/commit/b971536d4c62b94aa4bfdfad8ea3c9264360ec12))
* **backend:** Refactor and containerize backend service ([94aa418](https://github.com/Gisat/app-gisat-deckglSandbox/commit/94aa418d6e12884c61b884877996807ca8bf9ed4))
* **cog-terrain:** clarify color scale ([70d48e6](https://github.com/Gisat/app-gisat-deckglSandbox/commit/70d48e6f1a3e0aa5d6a9fd8aadd41eabf68d558a))
* **CogTerrainKernel:** add GeoJSON water mask and masked dam-surface CogTerrainLayer ([a37c04a](https://github.com/Gisat/app-gisat-deckglSandbox/commit/a37c04ad1c0f8d19a78a0c7318ab4c16699ce5b8))
* **CogTerrainKernel:** add satellite imagery visualization modes ([a99cd13](https://github.com/Gisat/app-gisat-deckglSandbox/commit/a99cd1385d6741fe96ac0ca8730495da1efaee78))
* **CogTerrainKernel:** add satellite imagery visualization modes ([d361128](https://github.com/Gisat/app-gisat-deckglSandbox/commit/d36112843c31f9c2dbe31a090336211457ed6c67))
* **CogTerrainKernel:** implement slider-reveal comparison with independent layer controls ([a4feae0](https://github.com/Gisat/app-gisat-deckglSandbox/commit/a4feae0b673159bf43a51f0c5379723b3d4b5070))
* **CogTerrainKernel:** refactor elevation modes and simplify layers ([1cc11be](https://github.com/Gisat/app-gisat-deckglSandbox/commit/1cc11be7d66705153c240c1ca0fb765f2366e038))
* dockerize app with runtime config and semantic-release ([e242fdf](https://github.com/Gisat/app-gisat-deckglSandbox/commit/e242fdfedc1914e9a19462481d5497bd30f041b5))
* Generalize DuckDB layer and unify backend ([ca89dd6](https://github.com/Gisat/app-gisat-deckglSandbox/commit/ca89dd6922ab7d02511a58c242b0444c2a22cb1f))
* highlight active POC and fix sidebar layout stability ([06908d5](https://github.com/Gisat/app-gisat-deckglSandbox/commit/06908d56a7839426917ec46187e13f4b65dfc646))
* Implement COG visualization with deck.gl-geotiff ([531e549](https://github.com/Gisat/app-gisat-deckglSandbox/commit/531e549a1690bd912b707001d78f1167cf8c7601))
* **LargeVectorData:** add picking support for mvt-icons layer with high pitch stability ([4801d1c](https://github.com/Gisat/app-gisat-deckglSandbox/commit/4801d1c1a33655d4be532ee67ae42563a98600c2))
* **maps:** add 3D MVT latlon spheres layer and optimize geometry instantiation ([aef61e4](https://github.com/Gisat/app-gisat-deckglSandbox/commit/aef61e40175712340383c4862fd1d5936c69109d))
* **maps:** add Arrow LOD Stream 2D & 3D demos (copied from GeoParquetDuckDB) ([f5b5c54](https://github.com/Gisat/app-gisat-deckglSandbox/commit/f5b5c54453ddeb0b0a63cff4169c7319f0f144a9))
* **maps:** add Large vector data map with multiple visualization layers ([795ee34](https://github.com/Gisat/app-gisat-deckglSandbox/commit/795ee34b944284404a349d78bffd558957c385fe))
* **maps:** unify 2d and 3d backends and generalize layer ([a453efe](https://github.com/Gisat/app-gisat-deckglSandbox/commit/a453efe40e229956ba925e0cb1394a5ee5e8284e))
* **maps:** update MetroD_DEM and CogTerrainKernel demos ([5d3163d](https://github.com/Gisat/app-gisat-deckglSandbox/commit/5d3163d4503bfeb82ab5c6a971cdf033ca14d7f1))
* **metrod:** replace SphereGeometry with external OBJ mesh and add material ([dc9a50b](https://github.com/Gisat/app-gisat-deckglSandbox/commit/dc9a50b49ee44bd6cf00d71a2948585f6036c513))
* **Misicuni_dam:** add insar measurements and dam surface ([ff865cc](https://github.com/Gisat/app-gisat-deckglSandbox/commit/ff865cccf15e318200b8158d83926f58b33be55f))
* **Misicuni_dam:** add two geodetic point layers ([fd818ea](https://github.com/Gisat/app-gisat-deckglSandbox/commit/fd818eab46173fa2606a3c658069380f816494c3))
* **Misicuni_dam:** display VEL_REL legend vertically when opened ([566850c](https://github.com/Gisat/app-gisat-deckglSandbox/commit/566850c3b4b0455be66c38c9a6149b8bc0093c65))
* **Misicuni_dam:** update multiband COG and refactor vector point layer structure ([d614ab6](https://github.com/Gisat/app-gisat-deckglSandbox/commit/d614ab64b25ecd7698a2bd1d401c67d7dd3600ed))
* **misicuni-dam:** add VEL_RE_EW arrow visualization with dual legends ([a2792d7](https://github.com/Gisat/app-gisat-deckglSandbox/commit/a2792d78f3ef6f6be0fe086626761e51d9bb6556))
* phase 2 frontend drawing UI with polygon/circle/line selection ([9397ed7](https://github.com/Gisat/app-gisat-deckglSandbox/commit/9397ed7f85c69eea9d064c9d78889f3095d8f9a7))
* phase 2b local filtering with point id backend query ([f0effea](https://github.com/Gisat/app-gisat-deckglSandbox/commit/f0effea12c2bb741030589b32ae0e888aef83e72))
* **phase-3a:** Add bidirectional hover highlighting chart-map interaction ([570cb51](https://github.com/Gisat/app-gisat-deckglSandbox/commit/570cb51624f56d7bc4c4d3d622f741f2bea612d0))
* **phase-3a:** Add scatter plot chart for point time-series visualization ([e91a593](https://github.com/Gisat/app-gisat-deckglSandbox/commit/e91a593a0597505e9d79378367e1c7fb8e0f89b0))
* **selection:** add option for line buffer ([6c5902f](https://github.com/Gisat/app-gisat-deckglSandbox/commit/6c5902f1ed0b653b91b87440b552b2d5fe74c829))
* **selection:** add TimeSeriesChart for selected points in SelectionDrawing3D demo ([66c1d6f](https://github.com/Gisat/app-gisat-deckglSandbox/commit/66c1d6f1b9e4709f89ad235d32225d89ac2e2ec9))
* **selection:** adding selection drawing in 3D map ([a200f46](https://github.com/Gisat/app-gisat-deckglSandbox/commit/a200f467513a5847f2fbf0ecafc4962a9d9159c8))
* **terrain,docs:** update elevation color scale and document semantic-release commit conventions ([3233a99](https://github.com/Gisat/app-gisat-deckglSandbox/commit/3233a99fbeab6fa166b0dc4f8577e34d4e4b322d))

### Bug Fixes

* add basename to BrowserRouter and use relative paths in 404.html ([191b233](https://github.com/Gisat/app-gisat-deckglSandbox/commit/191b233f15a8f326378547f7ac20facd10c2b319))
* Address PR [#9](https://github.com/Gisat/app-gisat-deckglSandbox/issues/9) code review comments ([2fd1e62](https://github.com/Gisat/app-gisat-deckglSandbox/commit/2fd1e62f56a643a7143ecc85e41b01dd7792e10f))
* **animation:** update vector tile and timeline data URLs to new S3 ([c6d34e4](https://github.com/Gisat/app-gisat-deckglSandbox/commit/c6d34e452a765b3e6bcc21105b650c151ac72cd1))
* **ArrowLODStream_3D:** simplify point selection geometry bounds calculation ([a2f5df7](https://github.com/Gisat/app-gisat-deckglSandbox/commit/a2f5df75d0c3c1226d620ca52ace7985ef66d3ad))
* **CogTerrainKernel:** enable pan/zoom control on compare layer ([870718e](https://github.com/Gisat/app-gisat-deckglSandbox/commit/870718e45ba795fb40ea1670d83b6df8425d1561))
* Correct API route prefix and Gunicorn entry point for deployment consistency (Phase 1 Task 1) ([fddb2df](https://github.com/Gisat/app-gisat-deckglSandbox/commit/fddb2df9b459b182aa23f6f50825e0150b41cd33))
* ensure 404.html copies built index.html with correct asset paths ([13fda59](https://github.com/Gisat/app-gisat-deckglSandbox/commit/13fda599181a0155f7aeb6a5184df3d2fc92166f))
* extract duplicate components and clear stale selection state ([03f8a82](https://github.com/Gisat/app-gisat-deckglSandbox/commit/03f8a824060d03462533304eff278b135eaa8921))
* **hud:** move HUD outside overflow:hidden container for visibility ([b73e69e](https://github.com/Gisat/app-gisat-deckglSandbox/commit/b73e69e5f1af8edff113626968f320576dc0b089))
* make backend API URL configurable via environment variable ([bab2b41](https://github.com/Gisat/app-gisat-deckglSandbox/commit/bab2b41ed45672163967ce1f47bcc57cf4d2718e))
* **maps:** clamp 3d points to terrain ([cd83cf5](https://github.com/Gisat/app-gisat-deckglSandbox/commit/cd83cf5c8040b30e60568b519bfaff5da7e8f6a5))
* **metrod-arrows-3d:** replace SimpleMeshLayer with IconLayer ([98532dc](https://github.com/Gisat/app-gisat-deckglSandbox/commit/98532dc9cb308db5942e5f3b0fcf8938dc6bc469))
* **misicuni-dam:** dynamically adjust camera near plane for terrain visibility ([cf9348a](https://github.com/Gisat/app-gisat-deckglSandbox/commit/cf9348a9c6e089176bb643548051cc2e09b68c8d))
* move environment variables to build step in GitHub Actions workflow ([05506d3](https://github.com/Gisat/app-gisat-deckglSandbox/commit/05506d3f285adfde8e25e57ffe5459311f6e958e))
* **playback-controls:** clamp left position to prevent off-screen on narrow viewports ([442d00c](https://github.com/Gisat/app-gisat-deckglSandbox/commit/442d00cdabcbc0755ed229e984746f12b0fdc7bf))
* remove stray setCurrentTierDisplay calls after converting to derived state ([485edbb](https://github.com/Gisat/app-gisat-deckglSandbox/commit/485edbb2c691417459a1f66e6a7acc2adfbf7227))
* remove test app from config file ([95614f5](https://github.com/Gisat/app-gisat-deckglSandbox/commit/95614f578d47f64fb702e43662eb82215e0697ef))
* repair fetching for GeoParquet ([72fab0d](https://github.com/Gisat/app-gisat-deckglSandbox/commit/72fab0d4ecafa5ba6fd9cbf448cbc6504d247e13))
* **selection:** hide TimeSeriesChart when clearing selection in SelectionDrawing3D ([6371d7d](https://github.com/Gisat/app-gisat-deckglSandbox/commit/6371d7d47c64d60433029cb012657e43b611b514))
* **selection:** keep drawing active after clearing when mode is selected\n\n- clearing selection removes selected features and chart but keeps drawing active if a mode is still selected\n\nCo-authored-by: Copilot <223556219+Copilot@users.noreply.github.com> ([10565ee](https://github.com/Gisat/app-gisat-deckglSandbox/commit/10565eeef5acbc9a1e32b581990eed2126006fc8))
* **time-series-chart:** use explicit width instead of left+right formula ([1424d09](https://github.com/Gisat/app-gisat-deckglSandbox/commit/1424d09a78ec7e77ae940bd2e01fc2e05d7d943b))
* update GitHub Pages SPA redirect for history-based routing ([174990c](https://github.com/Gisat/app-gisat-deckglSandbox/commit/174990c405cece370a3b4475045271e18741291a))
* use dynamic basename for BrowserRouter based on environment ([be83c59](https://github.com/Gisat/app-gisat-deckglSandbox/commit/be83c599dc12640ce05dfc96595e8f61e9fb4d0c))
* **vertical_profiles:** ensure BitmapLayer renders on initial loa ([1187827](https://github.com/Gisat/app-gisat-deckglSandbox/commit/1187827e06f6217e9466d91910ed9acddc13b458))

### Performance Improvements

* Optimize CogTerrainKernel initialization and rendering ([4a14ed8](https://github.com/Gisat/app-gisat-deckglSandbox/commit/4a14ed8601525ba0a482f16c6c683d71ee5cad5c))
