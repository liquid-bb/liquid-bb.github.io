# STUZHA — Interior Rooms (look-rooms)

Design specification for the three shipped interiors of **«Стужа» / STUZHA** (*«дворец, который зима оставила себе»* / "the palace winter kept"): **«Галерея задутых свечей» / The Gallery of Snuffed Candles** (Rastrelli Gallery, `/gallery`), **«Речная лестница» / The River Stair** (Jordan Staircase, `/jordan`), and **«Зал заиндевевших лиц» / The Hall of Rimed Faces** (Military Gallery of 1812, `/1812`). Scope: S3–S5 interiors only — first by runtime dimming and surface treatment, later by optional room-by-room Blender rebake once the runtime look is accepted at the public URL.

## 0. Decisions

1. **All 51 existing room fixtures go out at every hour** — 14 gallery sconces, the Jordan chandelier and 10 sconces, and 26 Military Gallery torchères — plus the gallery's warm `stairlight` door card. Geometry stays as dark silhouettes; emission goes to `0 / 0 / 0`. The Polynya lampada (`look-lamp`) is the sole flame in every room.
2. **Runtime dimming ships first; Blender rebakes follow one room at a time** (S3 Gallery → S4 River Stair → S5 Rimed Faces) only after the runtime look is accepted at the public URL. Technique A (ADR-0014), the frozen lightmap weights, and the manifest files stay untouched at runtime.
3. **Strict monotonic darkness:** in every room, `eff(nightChandeliers) < eff(dusk) < eff(day)` under `EXPOSURE.high = 0.8`. Night is never brighter than dusk now that the fixtures are dead.
4. **Ice belongs to the room's architecture, never the lamp spill:** a thin threshold drift-tongue at the Gallery mouth (`x ≤ 9.5`), a full river-ice cascade locking Jordan's Flight 1 and mezzanine (`Y ≤ 9.5`, leaving the upper landing flat), and zero new geometry in the 1812 Hall (draw cap 19/19 full).
5. **The 332 portraits stay recognizable:** frost-bloomed varnish and `FROST_HEX` rime creep inward from the frames and lower borders, leaving the eyes, brow and nose bridge of every general clear and watching.
6. **Zero new lights, zero new custom materials:** custom slot count remains 2 of 3 (sky + technique A); all interior values live in `src/content/look.ts` and feed `INTERIOR_LOOK_GAIN` and `INTERIOR_EMISSIVE_SCALE` without renaming exports.

## 1. Shared runtime rules and fixtures call

All three rooms inherit `EXPOSURE.high = 0.8` from `look-light` (20 % darker pre-tonemap than the pre-STUZHA 1.0 baseline), ADR-0014 technique A (`eff(room, state) = manifest.lightmaps.intensity[state] × INTERIOR_LOOK_GAIN[room][state]`), and unchanged `lightmapWeights`. Every interior change obeys the four look laws: walls and floors stay darker than the pale cold air on the panes and skylights (law 1); the Polynya flame is the only warm colour (law 2); tall frames keep the visitor small (law 3); night holds stone, frame and portrait detail without closing to flat black (law 4).

**Final call on fixtures (`look-lamp` §6):** `look-rooms` adopts `look-lamp`'s recommendation in full. Every sconce (`sconce_glow`), chandelier (`chandelier_glow`), torchère (`MG_candle`) and the Gallery's warm east door card (`stairlight`) is set to **`0 / 0 / 0`** across `day`, `dusk` and `nightChandeliers` (luminance `0.00`, well below the `0.82` / 25 % cap). Only cold sky-bearing apertures (`pane` in Gallery and Jordan; `MG_glass` in 1812) retain scaled cool emission so windows and lanterns stay brighter than stone at every hour.

**Reconciling baked `nightChandeliers` warmth before rebake (mean stone R/B ≤ 1.15):** Technique A scales lightmap irradiance by scalar floats (`lightMapIntensity`, `lmScale`) and cannot re-tint an ETC1S atlas by itself. At runtime, neutral stone and plaster materials satisfy `R/B ≤ 1.15` outside the Polynya spill through three levers acting together:
- **Cool slate-frost albedo tint** on neutral plaster, marble and stone (`material.color` linear `R/B ≈ 0.72–0.78`), which multiplies down baked tungsten warmth without turning daylight cyan;
- **Deep night dimming** (`eff = 0.135–0.18`, cutting baked fixture radiance by 82–89 % before the 0.8 exposure drop) while the cold sky/ground indirect fill (warm ground fill now `0` per `look-lamp`) supplies the cold dark-detail floor;
- **Bounded trim lever:** if capture measurement in any room still reads mean neutral-stone `R/B > 1.15` at night, that room's `nightChandeliers` gain may step down to an `eff` floor of `0.10` (never lower, protecting law 4). Any local warm ghost directly behind a dead fixture is an explicit runtime-only limitation removed by Stage C rebake.

**Code & data touchpoints (runtime):**
- `src/content/look.ts`: add `INTERIOR_ROOMS` block holding per-room `gain`, `emissiveScale` and `materialTint` tables.
- `src/content/lightmap-look.ts`: read `INTERIOR_LOOK_GAIN` and `INTERIOR_EMISSIVE_SCALE` from `look.ts`; extend `InteriorEmissiveMaterial` union with `'MG_candle' | 'MG_glass'` and add the `'military-gallery'` row.
- Room mount hook (existing GLB traversal, 0 new custom shaders): apply `materialTint` (`color`, `roughness`, `metalness` deltas) and `MG_glass` base cold emissive `0x788ea0` once at mount before `captureEmissiveScale` captures authored strengths.

## 2. The Gallery of Snuffed Candles (Rastrelli Gallery, `/gallery`)

### 2.1 Lead image and change of state
- **Lead image:** A 44-metre vaulted throat of soot-chilled limewash and frozen stone flags, fourteen iron sconces standing black and tallow-crusted along the odd pilasters, eleven hoarfrost-rimmed courtyard windows throwing pale slate bars across a dark, salt-stiffened runner — and halfway down the axis, one small amber Polynya holding back the dark.
- **One change of state:** Cold tunnel walk from the Square mouth (`G0`–`Gjb`, only grey window rhythm and frost on the flags) → **ignition at `G1`** (`[24, 1.7, 73]`, flame at `[30, 2.85, 73]`), which wakes the soaked claret wool runner, dark wrought iron and nearest stucco ribs in a tight warm pool while the rest of the 44 m vault remains frozen.
- **What the ice has done:** Wind from the Square Without Footprints drove through the arch mouth (`G0`) and froze as a tapering drift-tongue and rime skin over the threshold slab, granite guard stones and first flags (`x = 0…9.5 m`), stopping more than 20 m short of the `G1` lamp. Hard hoarfrost lines the lower sills of the eleven courtyard windows (`z = 70`); dampness condensed and froze as pale grey rime in the vault crevices. The crimson runner (`x = 4.85…43.2`) is water-darkened, stiffened along its borders, and remains completely flat beneath the `G1` spill.
- **Four hours:**
  - *Noon (`day`):* Pale overcast silver on the eleven courtyard panes (`0.55`); cool slate-grey plaster darker than the glass; muted claret runner; iron sconces read as crisp black punctuation.
  - *Dusk (`dusk`):* Blue-hour tunnel; window bars turn steel-blue (`0.18`), shadows deepen in the blind opposite niches; the `G1` Polynya becomes the clear visual anchor ahead.
  - *Night (`nightChandeliers`):* Vault and flags hold deep slate detail (`eff 0.176`); eleven panes hold a faint cold snow-bounce ghost (`0.04`); dead east portal (`stairlight 0`); only the `G1` flame burns warm.
  - *White night (June):* `dusk`-dominant blend with a trace of `day` (`eff ≈ 0.38–0.44`); pewter-silver light on the windows over indoor frost; the lit Polynya reads as a quiet amber vigil against perpetual twilight.

### 2.2 Runtime dimming and emissive scales
Manifest `res 1536`, `lightmaps.intensity = { day: 0.8, dusk: 0.8, nightChandeliers: 0.8 }` (unchanged). Current gains `2 / 2 / 2` (`eff 1.6 / 1.6 / 1.6`) are replaced because all three existing atlases carry the baked RG-E1 `k = 4` warm sconce field.

| Dial / material | Old `day` / `dusk` / `night` | STUZHA `day` / `dusk` / `night` | Resulting `eff` (pre-0.8 exp) | Role |
| --- | --- | --- | --- | --- |
| `INTERIOR_LOOK_GAIN` | `2` / `2` / `2` | **`0.75` / `0.45` / `0.22`** | **`0.60` / `0.36` / `0.176`** | Cuts night to 11 % of old eff; crushes baked sconce field |
| `pane` (emissive scale) | `1.4` / `0.3` / `0` | **`0.55` / `0.18` / `0.04`** | — | Keeps 11 courtyard windows brighter than plaster at every hour |
| `sconce_glow` | `0.6` / `0.85` / `1` | **`0` / `0` / `0`** | — | All 14 wall sconces dead at every hour |
| `stairlight` | `0` / `0.3` / `0.4` | **`0` / `0` / `0`** | — | Removes warm east door card before the frozen River Stair |

### 2.3 Surface changes (11 GLB materials + S3 frost mesh)
- `plaster_pale`: tint `0x9ea8b0` (cool soot-limewash, linear R/B `0.78`), roughness `+0.10` (cap `0.92`).
- `stucco_grey`: tint `0x7d8790`, roughness `0.88`; `stucco_shade` & `stucco_shade_airlock`: tint `0x5e6872`, roughness `0.92`.
- `stone_flags`: tint `0x68727a` (damp slate flags), roughness `0.72`; `stone_band`: tint `0x545d66`, roughness `0.76`.
- `runner_wool`: tint `0x5a262c` (soaked dark claret, dulled from bright crimson), roughness `0.95`; wakes warm only inside the `G1` spill.
- `iron_dark`: tint `0x22272c`, roughness `0.58`, metalness `0.65` (tarnished cold iron; catches subtle window rim and `G1` flame glint).
- `pane`: tint `0x9fb5c6` (frosted winter overcast glass).
- `sconce_glow`: base `0x3a3e42` (unlit tallow-ash), emission `0`. `stairlight`: base `0x3c464f` (frosted dark threshold), emission `0`.
- **Threshold & sill frost mesh (S3, justified physical winter intrusion):** 1 merged mesh, 1 draw, ≤600 tris, stock `MeshStandardMaterial` reusing `look-ice` constants (`ICE_BODY_HEX 0x7c8e95`, `ICE_ROUGHNESS 0.38`, `ICE_METALNESS 0`) with `FROST_HEX 0xb9c4c8` edge vertices: tapering drift-tongue across `G0`–`Gj` (`x = 0…9.5`, thickness ≤0.08 m, well clear of `[30, 2.85, 73]`) plus eleven thin sill rime wedges at `z = 70`.

### 2.4 Fixtures and check targets
- **14 wall sconces** (6 per long wall on odd pilasters + 2 at passage mouth) and **1 east door card (`stairlight`)**: geometry kept, emission `0 / 0 / 0`, luminance `0.00 ≤ 0.82`. Lamp position `[30, 2.85, 73]` clear within `0.5 m`; runner flat across spill.

### 2.5 What only a rebake can give (S3 Stage C — bake #1)
- **Zero-fixture atlases across all three states:** removes the baked `k = 4` warm sconce field currently shared by `day`, `dusk` and `nightChandeliers`, eliminating residual warm stains behind the 14 dead sconces.
- **True cold courtyard shafts:** bakes pure winter overcast daylight (`day`), steel twilight (`dusk`) and cold snow-bounce moonlight (`nightChandeliers`) entering solely through the 11 panes at `z = 70`, casting crisp pilaster rhythm across the flags and runner.
- **Threshold frost AO & clean night precision:** bakes contact occlusion under the mouth drift-tongue, removes warm east-portal bounce from `stairlight`, and uses the full 8-bit ETC1S range for a genuinely dark cold night atlas (post-rebake gains reset near `1.0 / 0.85 / 0.65` on new cold white points, eliminating dark-crushing banding).
- **Cost & fallback:** single `1536²` chart (~12–15 min/state on Mac, ~45 min total). If skipped, the room still ships dark and coherent, with faint warm sconce halos visible directly behind the pilasters at night.

## 3. The River Stair (Jordan Staircase, `/jordan`)

### 3.1 Lead image and change of state
- **Lead image:** A twenty-metre hall of storm-darkened stucco and slate-grey granite where the Neva broke in and froze mid-climb — a ribbed cascade of steel-blue river ice locked over Flight 1 and the mezzanine turn, the great dead chandelier hanging like an icicle cage beneath a shadowed plafond, and high by the east portal, one amber Polynya keeping a single dry threshold open above the flood.
- **One change of state:** Ascent beside and across the frozen river (`J0`–`J2b`, culminating in the towering upward silhouette of the dead chandelier at `J2`) → **ignition at `J3`** (`[80.4, 11.7, -83.3]`, flame at `[88.5, 13.6, -76]`), waking tarnished gilt on the twin-column east portal and throwing one warm gleam toward the frozen crest below while the lower stairwell stays river-blue.
- **What the ice has done:** The river surged through the lower Neva side, reached a high-water crest at the mezzanine (`J2`, `Y ≈ 6.7–7.2 m`) and froze in sheets spilling down Flight 1 (`J1`–`J0`), with icicle teeth under the landing lip and thinning splash tongues up the lower half of Flight 2 (`J2b`, ending cleanly below `Y = 9.5 m`). Above `Y = 9.5 m`, only wind-dusted rime touches the marble; the upper landing (`J3`–`J4`, `Y = 11.7`) stays completely flat and free of ice geometry so the Polynya spill at `[88.5, 13.6, -76]` sits flush. The dead chandelier's crystal shifts to frozen frost-glass.
- **Four hours:**
  - *Noon (`day`):* Two tiers of Neva windows glow cold pewter-white (`0.32`), raking across the grey granite columns and catching cool `0.38`-roughness sheen on the Flight 1 ice cascade; stucco and plafond stay darker than the glass.
  - *Dusk (`dusk`):* Deep blue stairwell cavern (`eff 0.2625`); the plafond sinks into storm cloud; the mezzanine turn at `J2` frames the dark crystal chandelier against fading silver panes.
  - *Night (`nightChandeliers`):* Heavy shadow (`eff 0.18`); Neva backcloth holds a faint silver-ice horizon (`0.04`); marble steps and ice ribs stay legible; the `J3` Polynya becomes a beacon on the upper landing.
  - *White night (June):* `dusk`-led blend (`eff ≈ 0.28–0.32`) with luminous pale pewter Neva windows (`~0.16`), making the river ice glow cold steel-blue up the stairs beneath an unlit chandelier.

### 3.2 Runtime dimming and emissive scales
Manifest `res 2048`, `lightmaps.intensity = { day: 0.45, dusk: 0.35, nightChandeliers: 4 }` (unchanged; sRGB container GPU-decoded to linear before `eff`). Current gains `2.22 / 2.86 / 0.25` (`eff 0.999 / 1.001 / 1.0`) are replaced to crush the massive baked chandelier blaze.

| Dial / material | Old `day` / `dusk` / `night` | STUZHA `day` / `dusk` / `night` | Resulting `eff` (pre-0.8 exp) | Role |
| --- | --- | --- | --- | --- |
| `INTERIOR_LOOK_GAIN` | `2.22` / `2.86` / `0.25` | **`1.00` / `0.75` / `0.045`** | **`0.45` / `0.2625` / `0.18`** | Cuts night chandelier blaze by 82 %; holds monotonic curve |
| `pane` (Neva backcloth) | `0.35` / `0.15` / `0.01` | **`0.32` / `0.14` / `0.04`** | — | Keeps frozen Neva horizon legible and brighter than walls at night |
| `sconce_glow` | `0` / `0.5` / `1` | **`0` / `0` / `0`** | — | All 10 stair sconces dead at every hour |
| `chandelier_glow` | `0` / `0.5` / `1` | **`0` / `0` / `0`** | — | Hero chandelier dead at every hour |

### 3.3 Surface changes (9 GLB materials + S4 River-Ice Cascade)
- `plaster_warm`: tint `0x949ea8` (strips warm cream toward storm-pewter, linear R/B `0.77`), roughness `0.88`. Note: name stays `plaster_warm` in GLB, look is cold.
- `marble_floor`: tint `0x9aa6b0` (chilled river-washed marble), roughness `0.42` (damp-cold sheen on flights).
- `granite_grey`: tint `0x555e67` (dark cold slate-granite), roughness `0.68` (sleeps cold; wakes near `J3` Polynya).
- `gilt`: tint `0x756c5d` (tarnished cold bronze-gold, following `look-stone`), roughness `0.56`, metalness `0.60` (wakes gold only in the `J3` portal spill).
- `plafond`: tint `0x6c7580` (shadowed storm ceiling; composition stays readable under law 4).
- `crystal`: tint `0x9eb0b8`, roughness `0.26`, metalness `0.15` (dead chandelier reads as frozen icicle glass at zero extra draws).
- `pane`: tint `0xb8cad6` (cool winter shift on the painted Neva backcloth).
- `sconce_glow`: base `0x32363a`, emission `0`. `chandelier_glow`: base `0x3a4046`, emission `0`.
- **River-Ice Cascade mesh (S4, hero indoor ice):** 1 merged mesh, 1 draw, ≤2,400 tris, stock `MeshStandardMaterial` using `look-ice` values (`ICE_BODY_HEX 0x7c8e95`, `ICE_ROUGHNESS 0.38`, `ICE_METALNESS 0`) with vertex-colour `FROST_HEX 0xb9c4c8` along stone contact rims:
  1. *Flight 1 cascade* (`J0`–`J1b`, `Y = 0.05…6.75`): stepped frozen flood sheets hugging the Neva-side balustrade and outer half of treads; inner camera-rail walk lane stays clear of clipping;
  2. *Mezzanine ice shelf & fringe* (`J2`, `Y ≈ 6.7`): high-water collar along the outer turn with short hanging icicle teeth under the lip;
  3. *Lower Flight 2 splash* (`J2b`, `Y = 6.8…9.2`): tapering frozen tongues ending strictly below `Y = 9.5 m`. Zero geometry on the `Y = 11.7` landing; `[88.5, 13.6, -76]` stays clear >0.5 m and flat under spill.

### 3.4 Fixtures and check targets
- **1 hero chandelier** (crown `[86, 15.5, -74]`) and **10 wall sconces**: geometry intact, emission `0 / 0 / 0`, luminance `0.00 ≤ 0.82`. `J2` upward view frames the dead crystal cage cleanly against cold windows.

### 3.5 What only a rebake can give (S4 Stage C — bake #2)
- **Elimination of the chandelier flood:** removes the intense warm chandelier and sconce light baked into `nightChandeliers` (and `dusk`'s 50 % fixture bounce), which runtime dimming can crush but not erase in colour.
- **True horizontal Neva ice-bounce:** bakes cold winter daylight and moonlit snow reflection entering sideways through both window tiers and bouncing upward onto the darkened plafond and twin granite columns.
- **Cascade contact AO and dead chandelier shadow:** bakes dark contact shadows and pale cyan bounce where the River-Ice Cascade locks onto Flight 1 and the mezzanine, plus the dark silhouette cast by the unlit chandelier crown.
- **Clean 2048² dark-tone precision:** removes sRGB-decoded quantisation noise from running the old night atlas at `gain 0.045` (post-rebake gains return near `1.0 / 0.85 / 0.70` on new cold white points).
- **Cost & fallback:** single `2048²` chart (~27 min/state per ADR-0014, ~80 min total). If skipped, the cascade and dead chandelier still carry the room, with residual warm chandelier wash softly visible on the upper stucco at night.

## 4. The Hall of Rimed Faces (Military Gallery of 1812, `/1812`)

### 4.1 Lead image, change of state, and what the 332 portraits still show
- **Lead image:** A fifty-metre barrel-vaulted nave of dried-oxblood walls and frost-filmed oak parquet beneath three snow-choked skylights, where 332 generals of 1812 stare down from matte, frost-rimmed canvases locked in blackened gilt frames, flanked by twenty-six dead torchères — until, before the sealed doors of St George, one Polynya blooms and returns oil-and-gold life to a single bay of watching faces.
- **One change of state:** Silent walk down the frozen gallery (`M0`–`M2`, three hundred pale rimed portraits staring out of dark plum walls under grey skylight pools) → **ignition at `M3`** (`[86.25, 11.65, 0]`, flame at `[86.25, 13.2, 7]`), waking the nearest two bays of portraits, the tarnished gilt mouldings, the parquet checker-grain and the closed St George doors (`M3b`–`M4`) as a warm sanctuary before the sealed throne room.
- **What the ice has done:** Snowmelt seeped through the three crown skylights (`MG_glass`) before freezing shut, streaking the vault coffers (`MG_vault`, `MG_plaster`) with pale hoarfrost and leaving three thin, flat black-ice sheens across the checker-diamond oak parquet (`MG_parquet`) beneath the lanterns. Stasov's crimson walls have chilled into deep oxblood-plum; the 26 floor torchères stand dead and wax-crusted. Zero new geometry is added (keeping the 19/19 draw cap exact and the floor flat under `[86.25, 13.2, 7]`).
- **What the 332 portraits still show (creative judgment):** Winter did not erase the veterans of 1812; it preserved them under cold glass. Every face remains **distinct and readable at `M1` (2.2 m)** — eyes, brows, cheekbones, collars — because varnish bloom and rime gather from the frames inward, never across the eyes:
  1. *Runtime (immediate, 0 extra draws):* `MG_canvas` takes a cool frost-bloom tint (`0xc4ccd2`) and matte roughness (`0.78`, killing warm oil gloss), while `MG_gilt` tarnishes heavily (`0x6b6356`, roughness `0.62`, metalness `0.55`) so the 335 frames drop back into a dark iron-gold lattice and the pale faces float forward.
  2. *S5 portrait atlas rime pass (deterministic in-place edit of existing atlas, 0 extra draws, same texture size):* blends `FROST_HEX 0xb9c4c8` at `18–32 %` along the outer and lower `15 %` rim of each portrait cell (heavier on the bottom wall tier closest to the frozen parquet, lighter near the cornice), chills dark uniform coats toward frost-dusted charcoal, and leaves the **upper-centre oval of every face (eyes, brow, nose bridge) un-veiled** in chilled, pale oil tones. On the three monarch canvases at the south portal, heavier rime climbs the lower horses and drapery while the upper riders remain ghostly above the closed doors.
  3. *Inside the `M3` Polynya spill:* roughly twenty portraits in the two bays flanking `[86.25, 13.2, 7]` regain warm skin, crimson trim and golden epaulettes under the flame, contrasting sharply with the three hundred rimed faces receding into cold shadow behind.
- **Four hours:**
  - *Noon (`day`):* Three overhead skylight lanterns glow cool overcast grey-blue (`0.65`), grazing the tarnished frame relief and keeping all 332 faces crisp at `M1`; oxblood walls stay deeply darker than the glass.
  - *Dusk (`dusk`):* Twilight settles into the vault (`eff 0.24`); skylight bars drop to slate-blue (`0.22`); the rows of pale eyes and collars read like a quiet muster in the gloom.
  - *Night (`nightChandeliers`):* Strictly darker than dusk (`eff 0.135`, reversing the old candelabra inversion); skylights hold a faint star/snow-sky strip (`0.05`); twenty-six dead torchères line the dark walls; the `M3` Polynya creates a solitary altar at the St George end.
  - *White night (June):* `dusk`-dominant blend (`eff ≈ 0.26–0.32`), overhead skylights glowing pewter-blue, 332 rimed faces hovering calmly in silver half-light while the single warm flame anchors the south portal.

### 4.2 Runtime dimming and emissive scales
Manifest `res 2048` (dual chart: `arch` 2k + `kit` 1k), `lightmaps.intensity = { day: 1.5, dusk: 0.15, nightChandeliers: 0.3 }` (unchanged). Previously this room had **no `INTERIOR_EMISSIVE_SCALE` row**, and `night` (`0.759`) was brighter than `dusk` (`0.56925`). STUZHA adds the `'military-gallery'` emissive row (extending `InteriorEmissiveMaterial` with `'MG_candle' | 'MG_glass'`) and restores strict `night < dusk < day`.

| Dial / material | Old `day` / `dusk` / `night` | STUZHA `day` / `dusk` / `night` | Resulting `eff` (pre-0.8 exp) | Role |
| --- | --- | --- | --- | --- |
| `INTERIOR_LOOK_GAIN` | `1.8975` / `3.795` / `2.53` | **`0.60` / `1.60` / `0.45`** | **`0.90` / `0.24` / `0.135`** | Restores `night < dusk < day`; cuts night torchères by 82 % |
| `MG_glass` (new row) | *(unscaled)* | **`0.65` / `0.22` / `0.05`** | — | Scales runtime cold emissive `0x788ea0` on 3 skylight lanterns |
| `MG_candle` (new row) | *(unscaled)* | **`0` / `0` / `0`** | — | Kills emission on all 26 floor torchère candelabra |

### 4.3 Surface changes (12 GLB materials, 0 new draws)
- `MG_crimson`: tint `0x4d252c` (dried oxblood-plum), roughness `0.86`. `MG_upholstery`: tint `0x452228`, roughness `0.94`. `MG_carpet`: tint `0x48242a`, roughness `0.95`.
- `MG_plaster`: tint `0x8c96a0` (cold frost-chalk, linear R/B `0.76`), roughness `0.88`. `MG_vault`: tint `0x7c8692`, roughness `0.90`. `MG_stone`: tint `0x78828c`, roughness `0.78`.
- `MG_parquet`: tint `0x59524c` (chilled dark oak), roughness `0.48` (thin black-ice sheen under lanterns; completely flat across the `M3` spill).
- `MG_gilt`: tint `0x6b6356` (heavily tarnished old bronze across 335 frames, capitals and 26 torchères), roughness `0.62`, metalness `0.55`.
- `MG_door`: tint `0x2b2d32` (dark sealed oak of St George's doors and portal flanks), roughness `0.74`.
- `MG_canvas`: tint `0xc4ccd2`, roughness `0.78` + S5 in-place portrait atlas rime pass (`FROST_HEX` edge/lower bloom, clear face ovals, 0 extra draws).
- `MG_glass`: base `0x4c5c6b`, runtime cold `emissive = 0x788ea0` driven by `INTERIOR_EMISSIVE_SCALE` (`0.65 / 0.22 / 0.05`).
- `MG_candle`: base `0x5c6064` (dead wax-ash), `emissiveIntensity = 0` via `0 / 0 / 0` row.

### 4.4 Fixtures and check targets
- **26 gilt floor torchère candelabra** (12 per long wall + 2 at monarch end): geometry intact, `MG_candle` emission `0 / 0 / 0`, luminance `0.00 ≤ 0.82`. Lamp position `[86.25, 13.2, 7]` clear within `0.5 m`; parquet flat across spill. Draw count hits **19 / 19** exactly (17 base + 2 lamp/spill + 0 rooms).

### 4.5 What only a rebake can give (S5 Stage C — bake #3)
- **Zero-torchère dual-chart atlases (`arch` 2k + `kit` 1k):** completely removes all 26 warm candelabra halos baked into `nightChandeliers` and the 1/3 candelabra warmth baked into `dusk` across both chart families.
- **True overhead skylight grazing:** bakes cold winter light dropping vertically from the three crown lanterns (`MG_glass`), creating natural bright-crown / dark-floor vertical falloff and crisp top shadows under every portrait frame.
- **Cold vault bounce:** stops old bright-crimson wall bounce from warming the white vault coffers, keeping plaster cold slate while walls stay deep oxblood.
- **Full ETC1S night fidelity:** ends dark-band compression from scaling the old candelabra atlas down to `0.135` (post-rebake gains reset near `1.0 / 0.80 / 0.60` on new cold white points).
- **Cost & fallback:** dual-chart (`2048²` + `1024²`, ~30–40 min/state, ~100–120 min total). If skipped, the rimed portrait atlas, oxblood walls and `M3` Polynya still deliver the room, with faint warm torchère halos remaining on the pier plaster at night.

## 5. Runtime vs rebake summary and bake order

Rebakes are authorised by the owner **one room at a time, only after the runtime look is accepted at the public URL** (decision 12). Order follows phase sequence and rising bake cost: **1. Gallery (S3, `1536²`) → 2. River Stair (S4, `2048²`) → 3. Rimed Faces (S5, `2048² + 1024²`)**. Baked state keys (`day`, `dusk`, `nightChandeliers`) and technique A stay unchanged so no loader or blend code changes on rebake.

| Aspect | Runtime-only (ships first, reversible in minutes) | Stage C rebake (one room at a time, after URL acceptance) |
| --- | --- | --- |
| Fixture emission | All 51 fixtures + `stairlight` set to `0 / 0 / 0` | Same (`0 / 0 / 0`), plus 0 fixture emitters in Blender rig |
| Night brightness | Dimmed via `INTERIOR_LOOK_GAIN` (`eff 0.135–0.18`) | Native dark cold atlases at full 8-bit ETC1S precision |
| Warm fixture stains | Suppressed by cool albedos + dimming; faint local ghosts behind fixtures remain | Eliminated completely; neutral stone R/B drops below `0.90` everywhere |
| Window / skylight light | Carried by scaled cold `pane` / `MG_glass` emission + dimmed old day/dusk maps | Real cold window shafts (Gallery), Neva ice-bounce (Jordan), top-down lantern grazing (1812) |
| Indoor ice integration | Physical frost/cascade meshes (S3, S4) + portrait rime atlas (S5) | Contact AO and cold cyan ice-bounce baked onto marble treads and flags |
| If rebakes are skipped | Complete shippable STUZHA interiors carried by dimming, surfaces, ice and the 3 Polynyas | Local warm ghost-stains, shallower ice contact AO and coarser dark-end ETC1S steps stay frozen |

## 6. Budgets

Custom materials stay at **2 of 3** (sky + technique A); `look-rooms` adds **0** custom materials and **0** lights. Every room carries `look-lamp`'s fixed spend (**≤900 tris, 2 draws, 0 lights**). JS reservations follow decision 17 (**3,000 B gzip per phase S3–S5**).

| Room (Phase) | Contract caps (tris / draws / tex / payload) | Lamp + spill | `look-rooms` mesh add | Total added / status | JS budget (3,000 B/phase) |
| --- | --- | --- | --- | --- | --- |
| Gallery (S3) | 110,000 / 25 / 1.0 MB / 2.0 MB | ≤900 tris, 2 draws | ≤600 tris, 1 draw (mouth/sill frost) | ≤1,500 tris, 3 draws (well under cap) | `look-lamp` 2,000 B + `look-rooms` ≤1,000 B |
| River Stair (S4) | 380,000 / 60 / 4.0 MB / 7.0 MB | ≤900 tris, 2 draws | ≤2,400 tris, 1 draw (river-ice cascade) | ≤3,300 tris, 3 draws (large headroom) | `look-lamp` 250 B + `look-rooms` ≤2,750 B (~1,600 B est.) |
| Rimed Faces (S5) | 60,000 / 19 / 2.8 MB / 4.0 MB *(base 31,090 / 17)* | ≤900 tris, 2 draws | **0 tris, 0 draws** (atlas rime in-place) | 31,990 tris, **19 / 19 draws (FULL)** | `look-lamp` 250 B + `look-rooms` ≤2,750 B (~500 B est.) |

**1812 draw-cap rule:** Zero separate meshes may be added to `military-gallery`. If S5 ever desires physical vault-frost strips during a Blender GLB re-export, they must be merged into an existing batch (e.g. `MG_vault` or `MG_stone`) so total draws never exceed **19**. Portrait atlas rime edits the existing ETC1S atlas in place at identical resolution and ≤2,800,000 B texture cap.

## 7. Checks

### 7.1 Node / unit checks (pure data, no GPU)
1. **Monotonic effective gains:** for every room `r` in `{rastrelli-gallery, jordan, military-gallery}`, `0 < eff(r, nightChandeliers) < eff(r, dusk) < eff(r, day)` where `eff = manifest.lightmaps.intensity[s] × INTERIOR_LOOK_GAIN[r][s]`, and `eff(r, nightChandeliers) ≥ 0.10`.
2. **Exact look-table pins:** `INTERIOR_LOOK_GAIN` matches Gallery `0.75/0.45/0.22`, Jordan `1.00/0.75/0.045`, 1812 `0.60/1.60/0.45` (runtime pre-rebake table), and reads from `src/content/look.ts` with unchanged export names.
3. **Dead fixtures invariant:** `INTERIOR_EMISSIVE_SCALE` pins `sconce_glow`, `chandelier_glow`, `stairlight`, `MG_candle` to `{ day: 0, dusk: 0, nightChandeliers: 0 }`; cold aperture rows (`pane`, `MG_glass`) are strictly monotonic `night < dusk < day` and positive (`≥ 0.04` at night).
4. **Blend & budget invariants:** `LIGHT_STATES` stays 3 states; `lightmapWeights` sum to `1` with ≤2 nonzero; custom materials ≤2; Gallery frost ≤600 tris / 1 draw; Jordan cascade ≤2,400 tris / 1 draw and zero vertices above `Y = 9.5` or within `0.5 m` of `[88.5, 13.6, -76]`; 1812 rooms add `0` draws (total ≤19).
5. **Lamp clearance:** Gallery frost stops at `x ≤ 9.5` (>20 m from `[30, 2.85, 73]`); Jordan upper landing (`Y = 11.7`) and 1812 parquet (`Y = 10`) have zero ice triangles within lamp spill radii.

### 7.2 Instrument and capture checks (headed MBP14,1 / Iris Plus 640)
1. **Night stone R/B gate (`look-lamp` §6):** capture `G1` (pre-ignition or masked outside spill), `J2`, `J3` (outside spill), `M1`, `M3` (outside spill) at night (`w_night = 1`). Mean linear `R/B` of neutral plaster/stone pixels must be **≤ 1.15**. If exceeded in any room, apply the §1 bounded trim (floor `eff 0.10`) and re-measure; log any local behind-fixture warm peak for Stage C rebake.
2. **Fixture luminance gate (`look-lamp` §6):** crop around dead sconces (`G1`), dead chandelier (`J2`) and dead torchères (`M1`) at night; max fixture emissive luminance = `0.00` (≤ `0.82` ceiling).
3. **Law 1 (air brightest) & Law 4 (darkness keeps detail):** at noon, dusk, night and white night in every room, mean linear luminance of `pane`/`MG_glass` > mean wall luminance; at night, 10th-percentile linear luminance of visible floor/stone stays `> 0.004` (never crushed flat black) and `M1` portrait face-oval contrast stays readable.
4. **Performance & goldens:** 16.70 ms vsync floor holds across `G1`, `J1`, `J2`, `M1`, `M3` at T1 on Iris Plus 640; JS gzip deltas stay inside 3,000 B/phase; pixel goldens re-baselined once at each phase close (S3, S4, S5), never mid-slice.

### 7.3 What only the sitting can judge
- Whether the Gallery feels genuinely wind-bitten and austere rather than merely dim, and whether the `G1` Polynya earns its warmth down the 44 m axis.
- Whether the River-Ice Cascade on Jordan's Flight 1 reads as a frozen surge from the Neva rather than decorative plastic, and whether the dead chandelier silhouette at `J2` carries tragic monumentality.
- Whether the 332 rimed portraits at `M1` feel haunted and dignified (faces clearly readable, rime restrained) and whether the `M3` Polynya's two-bay warm pocket feels earned before the sealed doors of St George.
- Whether each room's runtime look is strong enough at the public URL to authorize its Stage C Blender rebake — and, after each rebake, whether the new cold atlas retires the temporary runtime dimming cleanly.

## 8. Boundaries and handover

| Head | What it receives from `look-rooms` |
| --- | --- |
| `look-lamp` | Final fixture verdict: all 51 existing fixtures + `stairlight` set to `0 / 0 / 0`; R/B ≤ 1.15 runtime strategy + rebake closure; `0.5 m` clearance and flat floor confirmed at `[30, 2.85, 73]`, `[88.5, 13.6, -76]`, `[86.25, 13.2, 7]`; 1812 kept at 19/19 draws with 0 rooms-added draws |
| `look-stone` | Reuses tarnish/soot logic and `FROST_HEX 0xb9c4c8` for interior gilt, granite, portrait rime and frost edges; zero changes to exterior stone values |
| `look-ice` | Reuses `ICE_BODY_HEX 0x7c8e95`, `ICE_ROUGHNESS 0.38`, `ICE_METALNESS 0` for Gallery mouth frost and Jordan River-Ice Cascade; no exterior ice mesh reused indoors |
| `look-light` | Inherits `EXPOSURE.high = 0.8`, unchanged sky/sun/haze and unchanged `lightmapWeights`; asks for zero exterior light changes |
| `look-chrome` | Place names follow decision 8 (invented name with true room name beneath); no fixture toggles, no lamp counters, no warm accent UI |
| `look-words` | Room identities («Галерея задутых свечей», «Речная лестница», «Зал заиндевевших лиц»), the river-climbed-the-stairs motif, and the rimed-generals motif if it wants to echo them; rooms work wordlessly |

**Exact S3 / S4 / S5 handoff order:**
1. **S3 — The Gallery of Snuffed Candles:** wire `INTERIOR_ROOMS` in `src/content/look.ts` and `lightmap-look.ts` (gains, `0/0/0` fixtures, `pane` scale); apply Gallery material tints; mount `G1` Polynya (`look-lamp`); add optional ≤600-tri threshold/sill frost mesh; run §7 checks and URL sitting; if approved, run Stage C Gallery rebake (`1536²`) and re-baseline S3 goldens.
2. **S4 — The River Stair:** apply Jordan gains, `0/0/0` chandelier & sconces, `pane` scale and 9-material cool/tarnish tints; mount `J3` Polynya (`look-lamp`); build and mount the ≤2,400-tri River-Ice Cascade mesh (strictly `Y ≤ 9.5`, flat upper landing); run §7 checks and URL sitting; if approved, run Stage C Jordan rebake (`2048²`) with cascade baked in, then re-baseline S4 goldens.
3. **S5 — The Hall of Rimed Faces:** extend `InteriorEmissiveMaterial` with `'MG_candle' | 'MG_glass'`; apply 1812 gains (`0.60/1.60/0.45`), `MG_candle 0/0/0`, `MG_glass` cold emissive scale, and 12-material oxblood/tarnish/frost tints; mount `M3` Polynya (`look-lamp`, hitting 19/19 draws); apply the in-place portrait atlas rime pass (0 extra draws); run §7 checks and URL sitting; if approved, run Stage C dual-chart 1812 rebake (`2048² + 1024²`) and re-baseline S5 goldens.

Out of scope: St George's Hall behind the sealed `M4` doors (belongs to S6 The Empty Throne), new lightmap blend techniques (ADR-0014 stays closed), dynamic shadow lights, sound, and animated snow particles indoors.