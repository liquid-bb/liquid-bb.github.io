# Architecture

STUZHA («Стужа») is a dark-fantasy fork of a browser model of the Winter Palace. This file records its structure: what holds state, where look values live, who reads them, what the limits are and how the site ships. Taste belongs to the look documents (`docs/design-stuzha-*.md`), and phase order to `ROADMAP.md`.

**Status.** Phase S0 (Threshold) is documents plus a live URL. The deployed build is still the inherited bright palace. Anything marked **planned** below does not exist in the code yet, and the phase that adds it is named. Phases are S0–S7. The inherited project also has camera stops called `S1` and `S0b`, so this file always writes "phase S1" or "stop S1".

## Runtime overview

```
URL  #/jordan?at=2026-06-21T23:30&cam=3&q=1
        │
        ▼
   AppState (FSM: boot → arriving → exploring → transit → idle)
        │
   ┌────┴───────────────┬──────────────────────┐
   ▼                    ▼                      ▼
RoomRegistry        Clock & Sky            CameraRig
load / unload       solar position         rail + free look
prefetch            sky, fill, haze*       stops & framings
disposal ledger     exposure               reduced motion → cuts
lightmap blend      lightmap weights       pointer / touch / keys
   │                    │                      │
   └──────────────► three.js Scene ◄───────────┘
                        │
              Renderer (quality tier, AgX, no post pass)
                        │
      DOM overlay: wordmark · index · time line · hints · debug HUD

src/content/look.ts* ──► sky, facade, column, square, ice*, lamp*, rooms
                                                    * = planned
```

`src/main.ts` (about 4,300 lines) is the coordinator. It is not refactored in this fork; slices touch named regions of it.

## Key properties

- **The URL is the state.** Room, time, camera stop and quality tier round-trip through the hash. Copying the address bar shares the view. Lit lamps are the exception: they live in memory for the visit and are not stored.
- **Rooms are lazy chunks.** A room is a module (rail, metadata, lighting blend) plus an asset bundle (glTF, KTX2, lightmap states). Entering an airlock prefetches the neighbour. Leaving disposes the previous room through a resource ledger, asserted empty in dev and in tests.
- **Deterministic mode** (`?det=1`) has a fixed clock, fixed seeds and no temporal effects. Golden frames depend on it. A lamp is fully lit in this mode if the captured stop is its lamp stop or a later one.
- **No spinner.** The sky is procedural and appears first, then the title, then the palace.
- **One look.** There is no theme switch and no full-screen colour pass. The grade lives in sky, haze, albedo and exposure.
- **Real clock, fictional condition.** The Petersburg time and sun position stay, and so do the building's proportions. Snow lies all year (`wSnow = 1`).

## The look table

**Planned, phase S1:** `src/content/look.ts`, one plain data file for every scene value that the look documents set.

### Shape

This is the finished shape. A field lands in the phase whose code first reads it, so no unread data ships.

```ts
// src/content/look.ts: data only; imports nothing.

/** Scene-linear RGB. Never an sRGB triple. */
export type Rgb3 = readonly [number, number, number];
/** sRGB as 0xRRGGBB. THREE.Color converts it to linear. */
export type HexSrgb = number;

/** Must match LIGHT_STATES in src/content/lightmap-look.ts. */
type LookState = 'day' | 'dusk' | 'nightChandeliers';
/** Must match registry ids. 'st-george' joins in phase S6. */
type LookRoom = 'rastrelli-gallery' | 'jordan' | 'military-gallery';
type PerState = Readonly<Record<LookState, number>>;

export interface LookTable {
  /** Owner: design-stuzha-light.md. Phase S1. */
  readonly sky: {
    readonly palette: {
      readonly night: Rgb3;
      readonly twilightZenith: Rgb3;
      readonly dayZenith: Rgb3;
      readonly dayHorizon: Rgb3;
      readonly warmHorizon: Rgb3;
      readonly paleHorizon: Rgb3; // new
    };
    readonly nightHorizonFactor: number;
    /** Warm share of the glow: S((h + offsetDeg) / spanDeg). */
    readonly ember: { readonly offsetDeg: number; readonly spanDeg: number };
    readonly sun: {
      readonly intensityMax: number;
      readonly color: Rgb3;
      readonly lowColor: Rgb3;
    };
  };

  /** Owner: design-stuzha-light.md. Phase S1. */
  readonly air: {
    readonly exposure: {
      readonly lowElevationDeg: number;
      readonly highElevationDeg: number;
      readonly low: number;
      readonly high: number;
    };
    /** FogExp2 density per metre. Indoors is always 0 and is not a field. */
    readonly hazeDensity: {
      readonly noon: number;
      readonly dusk: number;
      readonly night: number;
      readonly whiteNight: number;
    };
    readonly fill: {
      readonly dayGain: number;
      readonly daySnowHalfAlbedo: Rgb3;
      readonly nightSnowShare: number; // × fill sky colour
    };
  };

  /** Owners: design-stuzha-stone.md; `ice` by design-stuzha-ice.md. */
  readonly stone: {
    readonly facade: { // S1
      readonly dressing: HexSrgb;
      readonly wall: HexSrgb;
      readonly recess: HexSrgb;
      readonly gold: HexSrgb;
      readonly paleStone: HexSrgb;
      readonly patina: HexSrgb;
    };
    readonly frost: HexSrgb; // S1, shared with ice
    readonly column: { // S1
      readonly granite: Rgb3;
      readonly bronze: Rgb3;
    };
    readonly headquarters: { // S1
      readonly wall: HexSrgb;
      readonly roof: Rgb3;
      readonly reveal: Rgb3;
    };
    readonly trampledSnow: Rgb3; // S1
    readonly wear: { // S2
      readonly soot: {
        readonly underLedge: number;
        readonly columnUnderside: number;
        readonly wall: {
          readonly fromY: number;
          readonly toY: number;
          readonly multiplierAtTop: number;
        };
      };
      readonly frostCover: {
        readonly footMaxY: number;
        readonly wallFoot: number;
        readonly dressingFoot: number;
        readonly tops: number;
        readonly columnTop: number;
        readonly columnNorth: number;
      };
    };
    readonly ice: { // S2
      readonly body: HexSrgb;
      readonly roughness: number;
      readonly metalness: number;
    };
  };

  /** Owner: design-stuzha-lamp.md. */
  readonly flame: {
    readonly color: HexSrgb; // S1
    readonly windows: { // S1
      readonly warm: Rgb3;
      readonly split: {
        readonly dark: number;
        readonly dim: number;
        readonly bright: number;
      };
      readonly salt: string;
      readonly groundWarmShare: number;
    };
    readonly lamp: { // S3
      readonly emission: number;
      readonly glass: Readonly<
        Record<
          'honey' | 'ruby' | 'straw',
          { readonly color: HexSrgb; readonly ratio: number }
        >
      >;
      readonly spillPeak: number;
      readonly spillByState: PerState;
    };
  };

  /** Owner: design-stuzha-rooms.md. One row per room, phases S3, S4, S5. */
  readonly rooms: Readonly<Partial<Record<LookRoom, InteriorRoomLook>>>;
}

export interface InteriorRoomLook {
  /** Multiplies the manifest white point; see "Per-room dimming". */
  readonly gain: PerState;
  /** Keyed by GLB material name. */
  readonly emissiveScale: Readonly<Record<string, PerState>>;
  /** Keyed by GLB material name; base colour. */
  readonly materialTint: Readonly<Record<string, HexSrgb>>;
  /** Emissive base for materials that need a new one, such as MG_glass. */
  readonly emissiveBase?: Readonly<Record<string, HexSrgb>>;
}
```

The module exports the blocks separately, so a chunk can drop what it does not use:

```ts
export const SKY   = { /* … */ } as const satisfies LookTable['sky'];
export const AIR   = { /* … */ } as const satisfies LookTable['air'];
export const STONE = { /* … */ } as const satisfies LookTable['stone'];
export const FLAME = { /* … */ } as const satisfies LookTable['flame'];
export const INTERIOR_ROOMS =
  { /* … */ } as const satisfies LookTable['rooms'];
```

Blocks may be staged with narrower `Pick`-style types until their later fields arrive.

### Rules

1. **Data only.** No three.js, DOM, clock or functions. The file imports nothing, so any module or Node test can import it without a cycle. `Rgb3` moves here, and `src/content/sky-time.ts` re-exports it.
2. **Existing names stay.** `PALETTE`, `EXPOSURE`, `DRESSING_HEX` and the other exports remain in their current modules and take their values from the table. Their callers are not edited.
3. **Units are in the type.** `Rgb3` is scene-linear and `HexSrgb` is sRGB. A value keeps the form its existing export uses.
4. **What belongs here.** Values that a look document sets or changes. Unchanged inherited constants stay where they are until a slice changes them.
5. **What does not.**
   - Site, clock limits, blend thresholds, arrival timing and the seed stay in `src/content/sky-time.ts`.
   - Placements and lamp timings go in their pure layout or lamp modules.
   - The all-year snow rule is season behaviour, not a colour.
   - Budgets stay in manifests and scripts.
6. **One owner per block.** Numbers and reasons live in the owning look document. If the table and that document differ, one of them is wrong and both are fixed in the same change.
7. **Read-only at runtime.** Readers derive from the table and never write to it.
8. **Keys are tested.** Because the file imports nothing, a unit test checks its state and room keys against `LIGHT_STATES` and the registry.

## Who reads the look

### Sky and air (phase S1)

| Reader | Reads | How |
|---|---|---|
| `src/content/sky-time.ts` | `SKY.palette`, `SKY.sun`, `AIR.exposure` | Re-exports as `PALETTE`, `SUN_COLOR`, `DAYLIGHT_SUN_INTENSITY_MAX`, `EXPOSURE` |
| `src/sky/appearance.ts` | `PALETTE`, night horizon factor, ember ramp | Computes zenith, horizon and glow colour from sun elevation |
| `src/sky/rig.ts` | `PALETTE`, `appearance.ts` output | Feeds the dome shader; the mixed glow colour must reach its uniform |
| `src/sky/exposure.ts` | `EXPOSURE` | Elevation to renderer exposure |
| `src/sky/lightmap-weights.ts` | `DAYLIGHT_SUN_INTENSITY_MAX`, `BLEND` | Sun intensity; day, dusk and night weights stay frozen |
| `src/sky/fill.ts` | `AIR.fill` | Hemisphere fill from sky and snow ground |
| `src/world/square-night.ts` | `SUN_COLOR`, `SUN_LOW_RGB` | Sun tint, including low sun |
| `src/main.ts` | `AIR.hazeDensity` and horizon colour | Creates and updates haze in the named regions below |

`src/sky/solar.ts`, `lunar.ts`, `stars.ts`, `season.ts` and `time.ts` read `SITE` or `TIME`, not the look table.

**Haze contract.** One stock `THREE.FogExp2` is created with the scene and never set to null, so materials do not recompile. `applyEpoch` updates its colour and density outdoors. The room-entry flip sets density to 0 indoors. The dome and additive materials ignore fog. Haze adds no pass, draw, texture or custom material.

### Stone and ground (phase S1; wear in S2)

| Reader | Reads | How |
|---|---|---|
| `src/procedural/facade-builder.ts` | `STONE.facade`, `STONE.frost` | Keeps the `*_HEX` exports, adds `FROST_HEX`; `FACADE_COLORS` keeps its five keys |
| `src/main.ts` | `WALL_TONE_HEX`, via `facade-builder.ts` | Colours `massingMaterial`; S2 adds wall wear here |
| `src/world/column.ts` | `STONE.column` | Keeps `GRANITE_RAPAKIVI_LINEAR` and `BRONZE_PATINA_LINEAR` |
| `src/procedural/column.ts`, `column-fence.ts` | The exports of `src/world/column.ts` | Column and fence follow by reference |
| `src/world/square-kit.ts` | `STONE.headquarters` | Keeps `HQ_TONE_HEX`, `HQ_ROOF_TONE`, `HQ_REVEAL_TONE`, used by `src/main.ts` |
| `src/world/ground-snow.ts` | `STONE.trampledSnow` | Keeps `GROUND_SNOW_TRAMPLED_LINEAR` |

`src/world/snow-season.ts`, `src/world/paving.ts` and the ground albedos in `src/main.ts` keep their current values and do not read the table yet. The facade colours are pinned in `tests/facade-builder.test.ts`, which changes in the same slice.

S2 wear extends the existing facade slot, `massingMaterial` and the column vertex pass. It adds no mesh, light, texture or custom material. The facade program cache key becomes `FacadeKit/surface-slot/stone@2`.

### Ice (planned, phase S2)

A pure layout module holds fixed placement tables, and a builder module turns them into geometry. `src/main.ts` mounts the result in the palace and column groups. The builder reads `STONE.frost` and `STONE.ice`. All four parts share one stock `MeshStandardMaterial`. Ice is static, casts no shadow and is not added to `PART_IDS` or `KIT`, so the facade solver census does not change.

### Flame, lamps and windows

| Reader | Phase | Reads |
|---|---|---|
| `src/world/night-facade.ts` | S1 | `FLAME.windows`, `FLAME.color` |
| `src/procedural/night-lattice.ts` | S1 | Window split and salt |
| Lamp module, pure (planned) | S3 | `FLAME.lamp`; owns positions, stops and timings |
| Lamp builder (planned) | S3 | Lamp module and `FLAME`; builds flame, glass and spill |
| `src/main.ts` | S1, S3 | Mounts window spill, then lamps, in named regions |

A lamp is an emissive flame plus an additive spill mesh, not a light. Lighting it changes emissive intensity, spill and draw range only, so nothing recompiles. There is one lamp per room in S3–S5.

### Rooms (phases S3, S4, S5)

| Reader | Reads | How |
|---|---|---|
| `src/content/lightmap-look.ts` | `INTERIOR_ROOMS[room].gain`, `.emissiveScale` | Fills that room's rows in `INTERIOR_LOOK_GAIN` and `INTERIOR_EMISSIVE_SCALE` |
| `src/assets/blend-gl.ts` | The two tables above | Unchanged technique; see below |
| Room mount hook (planned) | `.materialTint`, `.emissiveBase` | Sets material colours once at mount |

Each room's row moves to the look table in its own phase. Until then `lightmap-look.ts` keeps the inherited row. The retired `st-george` row stays there until S6.

`InteriorEmissiveMaterial` gains `MG_candle` and `MG_glass`, and `INTERIOR_EMISSIVE_SCALE` gains a `military-gallery` row.

### Interface and words

The interface does not read `look.ts`. Its colours are CSS tokens in `src/style.css`, its faces are in `src/fonts.css`, and its text is in `src/i18n/`. The contracts are `design-stuzha-chrome.md` and `design-stuzha-words.md`.

One colour is shared: `--chrome-frost` equals `STONE.frost`. CSS cannot import it, so a unit test should pin the two together.

## Per-room dimming

Dimming enters at one point: the look gain, which multiplies the manifest white point **before** clock weights apply.

```
manifest.lightmaps.intensity[state]          restores the KTX2 encoding
        × INTERIOR_ROOMS[room].gain[state]   the look
        = eff(room, state)
                 │
applyWeights(roomId, weights), every frame
                 ├─ state A: material.lightMapIntensity = wA · eff(A)
                 └─ state B: shared lmScale             = wB · eff(B)
```

| Room | eff day | eff dusk | eff night |
|---|---|---|---|
| `rastrelli-gallery` | 0.60 | 0.36 | 0.176 |
| `jordan` | 0.45 | 0.2625 | 0.18 |
| `military-gallery` | 0.90 | 0.24 | 0.135 |

Why this point and not another:

- **Not the manifest.** Its intensity describes how a texture was encoded.
- **Not the weights.** They are shared, frozen and must sum to 1.
- **Not exposure.** It affects every surface equally, including the lamp.
- **Not the shader.** The gain already reaches states A and B and both 1812 chart families, with no recompile.

Rules:

- `eff(night) < eff(dusk) < eff(day)` in every room, checked by a unit test. The night key keeps its internal name, `nightChandeliers`.
- **The gain dims baked light only.** Emissive materials have their own rows. The reflection probe follows `environmentScalar(weights)` and is not dimmed by the gain. If reflections look too bright in S3, a room factor for the probe is a new decision, not a quiet edit.
- The mount hook runs once per unique material, before emissive rows are resolved, so they start from the new base. It must be safe on re-entry: a tint is never multiplied onto an already tinted colour.
- All 51 inherited fixtures and the Gallery `stairlight` go to zero emission. They stay as dark silhouettes. Window panes keep a scaled cool emission.

**Runtime first, rebake second.** S3–S5 are complete with today's bakes plus dimming and tint. Rebakes follow one room at a time, only after the runtime look is accepted at the public URL. They keep the same state keys and technique. If a rebake changes manifest intensity, its gain is re-derived in the same commit. Warm patches baked into today's lightmaps can only be removed by a rebake.

## Room contract (data, not code)

| Field | Meaning | Who checks it |
|---|---|---|
| `id`, `title`, caption per stop | Also the accessible description; an invented place name sits above the true name | a11y tests |
| `bounds` at true coordinates in the shell | Keeps scale honest | Unit test against the footprint |
| `assets` manifest | glTF, KTX2 and lightmap states, content-hashed | Budget script in CI |
| `rail` spline, stops, look limits | Camera envelope, and so the modelling scope | Golden frames |
| `lighting.states` and blend function | 2–3 baked states, weights from the sky clock | Unit test: sum to 1, monotone |
| `neighbors` with airlock portals | The streaming graph | Smoke test walks the graph |
| `budget` | Triangles, draws, bytes, texture memory | CI fails the PR |

Active registry rooms are `rastrelli-gallery`, `jordan` and `military-gallery` (route `#/1812`, folder `rooms/1812/`), plus the resident square. `st-george` is retired from the registry, but its code and assets remain, and it returns in S6. There are never more than seven rooms.

The room index is a native `<dialog>` driven by the registry. Deep links and index jumps share one cold-entry path, `beginTransitTo(target, cold)`.

## Camera

A spline rail joins composed stops. Scroll, drag or arrow keys move along it, and pointer or touch gives ±35° of free look. `prefers-reduced-motion` turns glides into cuts. Eye height is 1.7 m. There is no free roaming: it would need collision and full surface coverage, and would allow uncomposed frames.

## Lighting model

- **Exterior.** Analytic sun, moon and sky from real date, time and latitude. Solar and lunar positions and blend rules stay bound by [design-sky-time.md](design-sky-time.md); its palette and exposure values are superseded by `design-stuzha-light.md`.
- **Interior.** Three baked ETC1S lightmap states blended by technique A, chosen by measurement ([ADR-0014](adr/0014.md)). Each room has one static dusk cube probe ([ADR-0013](adr/0013.md)).
- **Colour.** Linear workflow, AgX tone mapping and exposure from sun elevation. Exposure tops out at 0.8 from S1, and interiors inherit it.
- **Warmth comes only from flame.** Lamps and about 6% of palace windows are warm. The general warm ground fill is off.
- **No new lights or shadow casters.** The look adds emissive and additive meshes, not lights.
- **No post pass.** The T2 bloom reserved in the original project was never wired and is not planned.
- **Custom materials: at most 3, with 2 spent** on the sky dome and the lightmap blend. The planned look work spends none.

## Asset pipeline: assets as code

- Committed scripts in `tools/` produce every asset: Blender Python for kit parts and room shells, then `gltf-transform` steps.
- Cycles bakes run locally, never in CI: at most 3 states per room, at most 2K, denoised, with times logged in `tools/bake-logs/`. The owner has approved bakes one room at a time.
- `tools/gallery/layout.mjs` emits the committed `layout.json` byte for byte, and `rooms/1812/layout.ts` is pinned to it by test. `tools/gallery/import.mjs` paints the portrait atlas. `toktx` never runs in CI.
- Built glTF and KTX2 files are committed under `public/assets/`. CI validates them and does not rebuild them.
- Changes go in order of undo cost: runtime values, interface, ice geometry, rebaked rooms.

## Quality tiers and budgets

**T0** is low: DPR 1, 1K shadow, near-LOD instancing and reduced ice. **T1** is the default. **T2** is for discrete GPUs: DPR up to 2 and a shadow of 2K or more. No tier has a post stack. The tier is chosen at boot by a GPU microbenchmark plus heuristics, can be overridden with `?q=`, and persists.

| Metric | Budget | Enforced by |
|---|---|---|
| First frame, exterior, T1, ~10 Mbps | ≤ 3 s | Reference Mac at each phase gate; CI only bounds hangs |
| Initial JS | ≤ 350,000 B gzip | Budget script |
| Exterior payload | ≤ 4 MB | Budget script |
| Per-room payload | ≤ 8 MB, plus each room's own cap | Budget script |
| Draw calls, any frame | ≤ 250 | HUD and Playwright |
| Triangles in frustum, T1 | ≤ 1,000,000 | HUD and Playwright |
| Square | ≤ 96 draws, ≤ 120,000 triangles | e2e caps |
| GPU texture memory | ≤ 256 MB | Resource ledger |
| Frame time, T1 | 16.7 ms at 1080p where achievable | Reference device |
| Frame time, T0 | ≤ 33 ms, the hard floor | Reference device |
| Long tasks after load | None over 50 ms | Playwright trace |
| Accessibility | Lighthouse ≥ 95, full keyboard, reduced motion honoured | Tests and phase gate |

The reference device is a MacBook Pro 2017 (2-core i5, 8 GB, Iris Plus 640). Changing a budget requires an ADR.

**JavaScript reservations.** About 306,878 B is in use, leaving 43,122 B.

| Phase | Reserved, gzip | Known split |
|---|---|---|
| S1 | 4,000 B | Interface ≤ 600, windows 500, the rest for the table, sky and stone |
| S2 | 8,000 B | Ice ≤ 3,500, the rest for wear |
| S3 | 3,000 B | Lamp 2,000, room ≤ 1,000 |
| S4, S5 | 3,000 B each | Lamp 250, room ≤ 2,750 |
| S6, S7 | 22,122 B left | Not divided yet |

**Square ledger.**

| Step | Triangles | Draws |
|---|---|---|
| Highest recorded today | 115,630 | 86 |
| Ice ceiling | + 2,660 | + 2 |
| Window spill ceiling | + 640 | + 1 |
| **Left under the cap** | **1,070** | **7** |

**Room caps and planned additions.**

| Room | Triangles | Draws | Textures | Payload | Lamp and spill | Frost or ice |
|---|---|---|---|---|---|---|
| `rastrelli-gallery` | 110,000 | 25 | 1.0 MB | 2.0 MB | ≤ 900 / 2 draws | ≤ 600 / 1 draw |
| `jordan` | 380,000 | 60 | 4.0 MB | 7.0 MB | ≤ 900 / 2 draws | ≤ 2,400 / 1 draw |
| `military-gallery` | 60,000 | 19 | 2.8 MB | 4.0 MB | ≤ 900 / 2 draws | None |

The Military Gallery measures 17 draws today, so its lamp uses the last two. Any later mesh there needs a merge first.

**Golden frames.** Pixel goldens run locally on the reference Mac: 15 scenes (six exterior, plus three rooms at day, dusk and night) and 16 layout fixtures in both languages. Each platform keeps its own baseline set (ADR-0012). Baselines are renewed once per phase close, not per slice.

## Delivery and security

- **Host.** GitHub Pages at <https://liquid-bb.github.io/>, HTTPS enforced, published by GitHub Actions. The original project's Cloudflare Pages setup is not used here.
- **Paths.** The site is served from the domain root. Room state is in the hash, so no server rewrite is needed.
- **Response headers.** GitHub Pages does not take custom response headers (assumed). There is no `_headers` file, and adding one would have no effect. The original claims of a header-delivered CSP and immutable caching therefore **do not hold for this fork**.
- **Content Security Policy.** None should be claimed for the live site unless a page carries one in a `<meta>` tag. Even then, a `<meta>` policy cannot set `frame-ancestors`. Adding one would be a separate change.
- **Caching.** Hashed names keep asset versions distinct, but cache lifetime is the host's choice.
- **Still true by design.** No inline scripts, no third-party scripts, no backend, and a client-only debug HUD. COOP and COEP are not needed because `SharedArrayBuffer` is not used.

## CI and deployment

`.github/workflows/ci.yml` runs on pull requests, pushes to `main` and manual triggers.

| Job | When | What |
|---|---|---|
| `checks` | Every run | Install (Node 24, Python 3.12 with Pillow) → typecheck → Biome → Vitest → build → budget → records check. On `main` pushes and manual runs from `main`, uploads `dist/` as the Pages artifact |
| `e2e` | Every run | Playwright smoke project on software GL: T1 and T0 boots, HUD budget assertions, hang bounds, clean console |
| `deploy` | Push to `main`, or manual run from `main` | Publishes the artifact; needs `checks` |

- **`e2e` does not block deployment.** `deploy` needs only `checks`, so a commit with a failing smoke test can still go live. Read both results after a push.
- The records check is warning-level (`continue-on-error`).
- Pull requests get no preview deployment.
- Neither Blender nor pixel goldens run in CI.

A second workflow, `gallery-fetch-relay.yml`, is inherited. It does not deploy the site.

## Repository layout

```
├─ src/
│  ├─ main.ts       coordinator
│  ├─ style.css     interface styles and tokens
│  ├─ fonts.css     font faces
│  ├─ app/          bootstrap, state machine, URL state
│  ├─ assets/       manifests, loaders, lightmap blend (blend-gl.ts)
│  ├─ camera/       rail, stops, input, reduced motion
│  ├─ content/      sky-time, lightmap-look, facade specs, room metadata
│  │                look.ts (planned, S1)
│  ├─ engine/       renderer, loop, tiers, resize, resource ledger
│  ├─ i18n/         Russian and English text
│  ├─ perf/         performance measurement
│  ├─ procedural/   facade solver and builder, column, night lattice
│  ├─ sky/          sun, moon, sky, fill, exposure, lightmap weights
│  ├─ ui/           DOM overlay, notes page, debug HUD
│  └─ world/        shell, streaming, square, column data, snow, night facade
├─ rooms/           index.ts · rastrelli-gallery/ · jordan/ · 1812/
│                   st-george/ (retired until S6)
├─ tools/           asset pipeline, fonts, budget and records checks
├─ public/          assets/ (built glTF and KTX2) · fonts/
├─ tests/           unit (Vitest) · e2e and golden frames (Playwright)
├─ docs/            architecture, decisions, charter, look documents, history
├─ index.html · notes.html
└─ .github/workflows/  ci.yml · gallery-fetch-relay.yml
```

There is no `src/materials/` or `src/post/`; the original document listed both. Custom materials live beside their users, in `src/sky/rig.ts` and `src/assets/blend-gl.ts`. The ice and lamp modules are planned, and their file names are chosen by the slices that add them.

## Fork and history

- **Upstream is one-way.** This is a fork of `vasyapym/hermitage-3d`. There are no scheduled merges; a wanted fix is picked by hand.
- **History stays in place.** The original phases, design documents, ADRs, devlog and archive are listed in `docs/INHERITED.md`, written later in this round. An inherited contract binds unless this file or a STUZHA document replaces it.
- **Names.** The package becomes `stuzha` in S1. Internal names such as `ZIMNY_SOFTWARE_GL`, the seed and the `WP` font names stay.
- **Credits and licence.** Inherited attributions stay in `ATTRIBUTIONS.md`. The repository has no `LICENSE` file, and none is invented here. Dark Souls is an inspiration only: there is no affiliation, and no material from it is used.

## Discrepancies and open checks

These were found while writing this file. The slice named here settles each one.

| Item | Position taken here | Settle in |
|---|---|---|
| Recess and gold differ between decision 4 (`0c0d10`, `7a6230`) and the stone document (`1a1d22`, `6f6444`) | The stone document wins; decision 4 allows it to move them | Settled |
| A comment in `blend-gl.ts` says interior exposure stays 1.0; the light document has interiors inherit 0.8 | The light document wins; check that `src/main.ts` does not pin interior exposure, and correct the comment | S1 |
| `SUN_LOW_RGB` is used by `square-night.ts` but is not defined in `sky-time.ts` | Defined at `src/sky/appearance.ts:42` (imported by `src/world/square-night.ts:10`); card 3a's second file is `src/sky/appearance.ts` | Settled |
| The defining modules of `GROUND_WARM_SHARE` and the snow sky gain were not confirmed | `GROUND_WARM_SHARE` does not exist yet: card 7b adds it in `src/content/look.ts` and the host passes `wNight × GROUND_WARM_SHARE`. Today's warm ground is `warmGround(snowBounceGround(h, wSnow), WINDOW_WARM_LINEAR, wNight)` at `src/main.ts:1055` (`warmGround` at `src/world/night-facade.ts:158`). Snow sky gain is `snowSkyGain` / `SNOW_SKY_GAIN_K` in `src/world/snow-season.ts` | Settled |
| `column-fence.ts` is placed in both `src/world/` and `src/procedural/` by planning notes | Named without a folder above; no edit is needed because it follows by reference | S1 |
| The all-year snow switch point is assumed to be `src/sky/season.ts` | The switch point is `snowWeight` at `src/world/snow-season.ts:135` (signature and guards stay), not `src/sky/season.ts` (the season chooser) | Settled |
| The 1812 texture cap was 1.2 MB in the original document and is 2.8 MB in the rooms document | The rooms figure is used; compare it with the served manifest | S5 |
