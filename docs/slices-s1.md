# STUZHA: S1 slices

Cards for phase S1, *The Square*. Each card becomes one brief and one reply. Milestone and exit: `ROADMAP.md` §S1. Rules: decisions 12 and 14 to 17.

**Result of the cut:** the 13 slices of decision 15 become 28 cards. Numbers follow decision 15; a letter marks a split. The numbers are not the running order, which is in section 3.

## 1. Rules for every card

1. **Three source files at most.** A source file is any hand-edited file outside `tests/` and `docs/`. Generated fonts, licence texts and lockfiles are listed as assets and not counted.
2. **A fourth source file stops the card.** The implementer returns it for a split and does not widen it.
3. **Exports keep their names and callers are not edited.** `src/main.ts` is touched only in the regions a card names.
4. **S1 adds no** light, shadow caster, custom material, full-screen pass, lamp, ice geometry, material tint or rebake.
5. **Tests.** A card updates every unit test, layout fixture and non-pixel e2e assertion it breaks, because a red `main` does not deploy.
6. **Pixel goldens wait for card 13b.** They are local-only. Until then, a golden difference is reported, not re-baselined.
7. **Every push is public.** Each card must leave the live site presentable.
8. **Look table fields arrive with their reader.** No card adds a value that nothing reads, except `STONE.frost`, which card 10a pins to the chrome.
9. **The look documents win.** If a card and its look document differ on a value, stop and report.

### Recording before and after

Capture the same view before and after the change, at the same size and in the same browser. "Before" is the last `main` build; "after" is the local build, then the public URL once deployed. Attach both to the reply with their hash links. They are evidence, not goldens.

**Rail view:** camera (−24, 1.7, 230), looking at (0, 11, 0).

| Time | Local time (UTC+3) | Epoch ms | Sun |
| --- | --- | --- | --- |
| Noon | 2026-03-20 13:06 | 1774001160000 | +30.0° |
| Dusk | 2026-03-20 19:40 | 1774024800000 | −4.2° |
| Night | 2026-03-21 01:06 | 1774044360000 | −29.9° |
| White night | 2026-06-22 01:00 | 1782079200000 | −6.6° |

### Files named by role

Resolved in the working tree at `164f229`.

| Role | Path |
| --- | --- |
| **Font script** | `tools/fonts/subset.mjs` (entry; `pnpm fonts`) and `tools/fonts/subset.py` (worker: source fonts, charset, OFL copy, metric overrides) |
| **Card host** | `src/main.ts` writes `#caption-title` (lines 275–276, 4092–4113); pure model `src/ui/captions.ts`, tested by `tests/captions.test.ts` |
| **Index host** | `src/ui/index-dialog.ts` fills `#index-list` (DOM wiring); pure model `src/ui/room-index.ts`, tested by `tests/room-index.test.ts` |
| **Prompt host** | `src/main.ts` writes `#edge-prompt` (lines 295–296, 4200–4216); pure model `src/ui/edge-prompt.ts`, tested by `tests/edge-prompt.test.ts` |
| **Date host** | `src/main.ts` writes `#clock-date` (line 1085); formatting in `src/i18n/format.ts` (`formatDate`, `ruCalendarLine`) |
| **Notes view** | `src/ui/notes-view.ts` (pure model, tested by `tests/notes-view.test.ts`), bound by `src/ui/notes-main.ts`; page entry `notes.html` |

If a role is `src/main.ts`, the card still counts it as one file and follows the `main.ts` rule in section 3.

## 2. What was split, and why

| Decision 15 slice | Cards | Reason |
| --- | --- | --- |
| 1 Look table | 1 | Wiring every reader would touch seven or more files. Card 1 wires the sky; each later card wires its own reader |
| 2 Sky colours | 2a, 2b | Base colours and the changing glow are two aspects; the glow also needs the shader |
| 3 Sun and exposure | 3a, 3b | Fill light is a separate aspect in separate files |
| 4 Haze | 4a, 4b | Haze itself fills three files; the horizon seam and ground edge need their own check |
| 5 Facade palette | 5a, 5b, 5c | Palace, column and HQ have separate files and separate views |
| 6 Year-round snow | 6 | Kept whole, and takes the trodden lane colour |
| 7 Night windows | 7a, 7b, 7c | Window share, removal of unsourced warmth and window spill are three results |
| 8 Interior dimming | 8 | Kept whole: one pair of tables, one result |
| 9 Title face | 9a-build, 9a-wire, 9b | The font script is two files, so 9a would touch four source files; building and wiring split |
| 10 Chrome colours | 10a, 10b | Text over the scene and solid surfaces are checked differently |
| 11 Place names | 11a to 11e | Dictionaries, card, index, spoken names and captions have different hosts |
| 12 Metadata and notes page | 12a, 12b | `/notes` must be protected before the wordmark changes |
| 13 Phase close | 13a, 13b | Goldens may only be taken after the readings pass |

### Conflicts settled here

- **Interior rows.** The roadmap dims all three rooms in S1, while the architecture moves each row in S3 to S5. The roadmap wins: `gain` and `emissiveScale` for all three rooms land in card 8. `materialTint` and `emissiveBase` stay with S3, S4 and S5. Card 13b corrects the architecture.
- **Spill peak.** The architecture places `FLAME.lamp.spillPeak` in S3, but window spill reads it in S1. Card 7c adds that one field; S3 adds the rest of the lamp block.
- **Finished type first.** Card 1 writes the whole `LookTable` type, which costs no bytes at runtime. Each block uses a narrower staged type until its later fields arrive, so later cards never edit the type section.

### Resolved role cuts (decisions 12–13)

- **9a splits in two.** `9a-build` touches `tools/fonts/subset.py`, plus `tools/fonts/subset.mjs` only if the entry pins outputs, plus assets; no visual change. `9a-wire` touches `src/fonts.css` and `src/style.css`.
- **11b split rule.** If the card text is composed in `src/ui/captions.ts`, split 11b into `11b-model` (`src/i18n/places.ts`, `src/ui/captions.ts`) and `11b-host` (`src/main.ts`, `src/style.css`). Otherwise its three source files are `src/i18n/places.ts`, `src/main.ts` and `src/style.css`.
- **11c files:** `src/ui/room-index.ts`, `src/ui/index-dialog.ts`, `src/style.css`.
- **11d files:** `src/ui/edge-prompt.ts`, `src/main.ts`, plus the announcement module only if it announces places.

## 3. Order and side-by-side work

### Shared files

- **`src/content/look.ts` and `tests/look-table.test.ts`:** two cards may run together only if they edit different blocks. Card 1 creates a labelled place for each block.
- **`src/main.ts`:** one card at a time, in the order 7b, 7c, 5c, 4a, 4b, 11a, 11b, 11d. 11a enters only if the date form is not in the dictionaries.
- **`src/style.css`:** one card at a time, in the order 9a-wire, 9b, 10a, 10b, 11b (11b-host if split), 11c.
- **`src/i18n/ru.ts` and `en.ts`:** one card at a time, in the order 12b, 11a, 11e. Card 12a comes first if it needs them.

### Waves

Cards in one wave can run side by side. A wave starts when the dependencies of its cards have landed.

| Wave | Scene | Chrome and words |
| --- | --- | --- |
| 1 | 1 | 9a-build, then 9a-wire; 12a |
| 2 | 6, 7a, 8 | 9b |
| 3 | 2a, 5a, 7b | 12b |
| 4 | 2b, 5b, 7c | 10a, 11a |
| 5 | 3a, 5c | 10b |
| 6 | 3b | 11b |
| 7 | 4a | 11c, 11d |
| 8 | 4b | none |
| 9 | none | 11e |
| 10 | 13a, then 13b | none |

**Interiors land early on purpose.** Every push is public. If the square darkened first, visitors would walk from the dark into bright rooms, which decision 14 forbids.

**If only one card can run at a time:** 1, 8, 6, 7a, 7b, 2a, 5a, 2b, 5b, 7c, 3a, 5c, 3b, 4a, 4b, 12a, 9a-build, 9a-wire, 9b, 12b, 10a, 10b, 11a, 11b, 11c, 11d, 11e, 13a, 13b.

### JavaScript ceilings (gzip)

These are planning ceilings set here, not measurements.

| Group | Ceiling |
| --- | --- |
| Look table: 1 | 250 B |
| Sky, sun, fill: 2a 50, 2b 200, 3a 50, 3b 150 | 450 B |
| Haze: 4a 800, 4b 100 | 900 B |
| Stone and snow: 5a 100, 5b 50, 5c 50, 6 0 | 200 B |
| Windows: 7a 200, 7b 50, 7c 250 | 500 B |
| Interiors: 8 | 200 B |
| Chrome: 9b 50, 11a 50, 11b 250, 11c 100, 11d 150 | 600 B |
| **Total** | **3,100 B** |
| **Unassigned, of 4,000 B** | **900 B** |

Russian strings also count against the 12,000 B Russian chunk cap. If the ledger counts dictionaries as JavaScript, they use the unassigned 900 B, and card 11a reports the figure before 11b starts.

## 4. Scene cards

### Card 1 · Look table

- **Aspect:** one data file becomes the source of the sky values. No visual change.
- **Before / after:** the four rail captures are identical. The existing pixel goldens pass locally without a new baseline.
- **Files:**
  1. `src/content/look.ts` (new)
  2. `src/content/sky-time.ts`
- **Values:** today's values, copied exactly.
  - `SKY.palette`: `night` [.0015, .003, .01], `twilightZenith` [.018, .039, .105], `dayZenith` [.08, .2, .5], `dayHorizon` [.58, .7, .8], `warmHorizon` [.48, .28, .17].
  - `SKY.sun`: `intensityMax` 6, `color` [1, .92, .78].
  - `AIR.exposure`: `low` .55, `high` 1.0, `lowElevationDeg` −6.6, `highElevationDeg` 15.
- **Work:**
  - Write the full `LookTable` type from `docs/architecture.md`, with its comment on room rows corrected as in section 2.
  - Export `SKY` and `AIR`. Leave labelled places for `STONE`, `FLAME` and `INTERIOR_ROOMS`.
  - Move `Rgb3` here and re-export it from `sky-time.ts`.
  - Make `PALETTE`, `SUN_COLOR`, `DAYLIGHT_SUN_INTENSITY_MAX` and `EXPOSURE` point at the table objects, so later cards need not edit `sky-time.ts`.
- **Tests:** new `tests/look-table.test.ts` checks that the file imports nothing and that the old exports equal the table. `tests/look.test.ts` is about the camera and stays as it is. All existing sky tests, including the source-text check in `tests/sun-stack.test.ts`, pass **unedited**.
- **Leaves alone:** every other reader; `SITE`, `TIME`, `BLEND`, `ARRIVAL` and the seed.
- **Depends on:** nothing. **Side by side:** 9a-build, 12a.
- **Done when:** no existing test was edited and no pixel changed.

### Card 2a · Base sky colours

- **Aspect:** the colour of the air, away from the sunset glow.
- **Before / after:** noon goes from blue to pale pewter. Night becomes a deep blue-grey that still separates from black.
- **Files:**
  1. `src/content/look.ts`, `SKY` block
  2. `src/sky/appearance.ts`
- **Values (scene-linear):**

| Field | Was | Now |
| --- | --- | --- |
| `night` | .0015 .003 .01 | **.006 .009 .014** |
| `twilightZenith` | .018 .039 .105 | **.016 .024 .038** |
| `dayZenith` | .08 .2 .5 | **.105 .117 .128** |
| `dayHorizon` | .58 .7 .8 | **.30 .32 .32** |
| `warmHorizon` | .48 .28 .17 | **.30 .17 .07** |
| `nightHorizonFactor` | 2, in `appearance.ts` | **3**, giving .018 .027 .042 |

- **Tests:** `tests/sky-palette.test.ts`, `tests/sky-appearance.test.ts`, `tests/look-table.test.ts`. Run and update if pinned: `tests/sky.test.ts`, `tests/sky-rig.test.ts`, `tests/night.test.ts`, `tests/stars.test.ts`.
- **Leaves alone:** twilight and day ramps, the 0.35 twilight horizon factor, glow height and power, stars, the moon, sun and exposure.
- **Depends on:** 1, and 6 because it removes the seasonal sky gain. **Side by side:** 5a, 7b, 12b.
- **Done when:** the table values are pinned and all four captures are attached.

### Card 2b · The ember and the pale glow

- **Aspect:** the colour of the glow above the hidden sun.
- **Before / after:** at white night the northern glow goes from gold to bone. At dusk a small ember remains in the west and fades to pale as the sun sinks.
- **Files:**
  1. `src/content/look.ts`, `SKY` block
  2. `src/sky/appearance.ts`
  3. `src/sky/rig.ts`
- **Values:**
  - `paleHorizon` (new) [.20, .215, .205].
  - `ember`: `offsetDeg` 6.5, `spanDeg` 2.5.
  - Glow colour = mix(`paleHorizon`, `warmHorizon`, e), where e = S((h + 6.5) / 2.5) and S is the existing smootherstep with clamped input.
- **Work:** the mixed colour must reach the sky shader as a uniform. If it is a constant today, change it inside the same material.
- **Tests:**
  - `tests/sky-appearance.test.ts`: e is 0 at −6.6°, about 0.995 at −4.2° and 1 at −4° and above.
  - `tests/sky-palette.test.ts`: the new key, with `paleHorizon` R/B ≤ 1.0.
  - `tests/sky-rig.test.ts`: the uniform changes with elevation.
- **Leaves alone:** glow strength, shape, height and power; the dome's vertical ramp; the custom material count.
- **Depends on:** 2a. **Side by side:** 5b, 7c, 10a, 11a.
- **Done when:** the white-night glow has no gold in it and the dusk ember is still visible.

### Card 3a · Sun and exposure

- **Aspect:** direct daylight and camera exposure.
- **Before / after:** at noon the facade loses its warm glare and falls below the sky. A low sun no longer gilds the stone. Night exposure does not move.
- **Files:**
  1. `src/content/look.ts`, `SKY.sun` and `AIR.exposure`
  2. `src/sky/appearance.ts` (`SUN_LOW_RGB` at line 42, not `src/world/square-night.ts`)
- **Values:**

| Export | Was | Now |
| --- | --- | --- |
| `DAYLIGHT_SUN_INTENSITY_MAX` | 6 | **0.7** |
| `SUN_COLOR` | 1.0 .92 .78 | **.93 .97 1.0** |
| `SUN_LOW_RGB` | 1.12 .72 .4 | **.94 .92 .90** |
| `EXPOSURE.high` | 1.0 | **0.8** |
| `EXPOSURE.low` | 0.55 | unchanged |

- **Tests:** `tests/sun-stack.test.ts`, `tests/square-night.test.ts`, `tests/look-table.test.ts`. Add the check that both sun colours have R/B ≤ 1.05. Run `tests/night.test.ts` and `tests/sun-receiver.test.ts`.
- **Leaves alone:** `SUN_LOW_RAMP_DEG` 25, the intensity curve, both exposure elevations, shadows, tone mapping and interior blend weights.
- **Confirm first:** the interior day weight does not depend on the absolute sun intensity.
- **Depends on:** 2b. **Side by side:** 5c, 10b.
- **Done when:** the four captures are attached and interior weights are proven unchanged.

### Card 3b · Fill light, and the first law as a test

- **Aspect:** light arriving from sky and snow.
- **Before / after:** at noon, shaded stone and snow lose their extra brightness. At night, stone keeps faint cold detail.
- **Files:**
  1. `src/content/look.ts`, `AIR.fill`
  2. `src/sky/fill.ts`
  3. `src/world/ground-snow.ts`, only if the snow bounce is calculated there; otherwise the module that does it
- **Values:**
  - `FILL_DAY_GAIN` 4.5 → **3.14**, and `fillIntensity(0)` = **3.14**. The same law holds at every hour.
  - Snow ground colour by day: [.41, .43, .46] → **[.165, .175, .185]**.
  - Snow ground colour at day = 0: **0.86 × fill sky colour**.
  - `FILL_ZENITH_NIGHT` 0.25 and `FILL_ZENITH_GAIN` 0.35 are unchanged.
- **Tests:** update fill assertions in `tests/sun-stack.test.ts`, `tests/night.test.ts` and `tests/ground-snow.test.ts` where they pin these values. Add `tests/stone-darker-than-air.test.ts`, using Reading A of `design-stuzha-light.md` §7:

| Case | Ratio must be |
| --- | --- |
| Noon, December noon (+6.6°), June noon (+53.5°) | ≤ 0.40 |
| Dusk | ≤ 0.30 |
| Night | ≤ 0.45 |
| White night | ≤ 0.20 |
| Looking up, d_y = 0.573, all four times | ≤ 0.70 |

- **Leaves alone:** ground albedo, snow albedo, the `warmGround` function and the moon.
- **Confirm first:** the bodies of `fillIntensity` and `snowBounceGround`, the night fill gain and the moon's share at white night. If one breaks a ratio, report it and do not tune another colour.
- **Depends on:** 2b, 3a, 5a, 6, 7b. **Side by side:** 11b.
- **Done when:** every ratio passes using the real `DRESSING_HEX`.

### Card 4a · Haze over the square

- **Aspect:** depth in the outdoor air.
- **Before / after:** from the rail, the palace is softened by cold air and gains contrast as the visitor walks closer. White night is the clearest time, night the thickest.
- **Files:**
  1. `src/content/look.ts`, `AIR.hazeDensity`
  2. `src/sky/haze.ts` (new, pure)
  3. `src/main.ts`: scene creation, `applyEpoch`, room-entry flip
- **Values (density per metre):** noon **.0023**, dusk **.0026**, night **.0028**, white night **.0018**.
  - a = S((h + 18) / 11); e = the ember weight; b = the day weight.
  - Density = mix(mix(mix(.0028, .0018, a), .0026, e), .0023, b).
- **Work:**
  - Create one `THREE.FogExp2` before the first compile and never set it to `null`. Indoor density is 0.
  - Check the shader chunk order in the installed three.js. If fog is mixed after tone mapping, the fog colour is AgX(horizon × exposure) in display-linear RGB, from a pure function mirroring the installed chunk. If before, it is the horizon colour itself.
- **Tests:** new `tests/haze.test.ts` checks density at the four times, a change of at most .0001 per minute, indoor density 0, and the colour function against the installed AgX. Run `tests/sun-stack.test.ts`, which reads `main.ts` as text.
- **Leaves alone:** the dome, ground extent, stone colours; no height fog.
- **Depends on:** 3b, 7c, and 7a because it exempts the lattice from fog. **Side by side:** 11c, 11d.
- **Done when:** entering and leaving a room causes no recompile and no haze appears indoors.

### Card 4b · The horizon seam

- **Aspect:** where snow meets sky.
- **Before / after:** any visible ground edge or step at the horizon disappears. The land dissolves into the air.
- **Files:**
  1. `src/main.ts`: ground mesh outer vertices; camera far plane only if it cuts the ground short
  2. `src/sky/rig.ts`: exempt the dome and any star or moon material from fog
- **Values:**
  - Snow must reach at least this view depth: noon 550 m, dusk 570 m, night 440 m, white night 825 m.
  - A fully hazed pixel matches the dome at d_y = 0, away from the glow, within **2/255** per channel.
- **Work:** list every outdoor material and note whether it takes fog. Only the dome is expected to be custom. If another file needs a change, it is the third; a fourth stops the card.
- **Tests:** add the seam check to `tests/haze.test.ts`. Run `tests/sky-rig.test.ts`, `tests/stars.test.ts` and `tests/paving.test.ts`. The smoke caps for draws and triangles must not move.
- **Leaves alone:** haze density, which must not be raised to hide an edge; ground triangle count; the dark line under the glow, which is intended.
- **Depends on:** 4a. **Side by side:** nothing planned.
- **Done when:** the seam passes at all four times and the material list is in the reply.

### Card 5a · Palace stone

- **Aspect:** the colours of the palace facade.
- **Before / after:** the bright green and white palace becomes blackened green stone with grey dressings and dull brass.
- **Files:**
  1. `src/content/look.ts`, `STONE.facade` and `STONE.frost`
  2. `src/procedural/facade-builder.ts`
- **Values (sRGB):**

| Export | Was | Now |
| --- | --- | --- |
| `DRESSING_HEX` | f2f0e8 | **8f8b80** |
| `WALL_TONE_HEX` | 6a917d | **3d4a45** |
| `RECESS_HEX` | 23262b | **1a1d22** |
| `GOLD_HEX` | c9a227 | **6f6444** |
| `PATINA_HEX` | 4b5753 | **34453f** |
| `PALE_STONE_HEX` | ded9cc | **7d786c**, still assigned to nothing |
| `FROST_HEX` (new) | none | **b9c4c8** |

- **Tests:**
  - `tests/facade-builder.test.ts`, around lines 36, 120 and 331 to 335. The source-text check for `color: WALL_TONE_HEX` stays.
  - `tests/look-table.test.ts`: dressing/wall luminance 3.8 to 4.6; wall/recess ≥ 4.5; no stone above Y 0.30; gold R/B ≤ 3.0; dressing R/B ≤ 1.3. Dressing mixed 10 % towards frost stays ≤ 0.30.
- **Leaves alone:** the five keys of `FACADE_COLORS`, `massingMaterial` in `main.ts` (it follows by reference), geometry, soot and frost cover, which are S2.
- **Depends on:** 1, 6 (same table block). **Side by side:** 2a, 7b, 12b.
- **Done when:** no other source file was edited and the whole facade follows.

### Card 5b · Column and fence

- **Aspect:** the Alexander Column's stone and metal.
- **Before / after:** the pink shaft becomes cold red-grey. The angel becomes a dark silhouette, and the fence turns dark against the snow.
- **Files:**
  1. `src/content/look.ts`, `STONE.column`
  2. `src/world/column.ts`
- **Values (scene-linear):**
  - `GRANITE_RAPAKIVI_LINEAR` [.30, .15, .12] → **[.135, .105, .095]**
  - `BRONZE_PATINA_LINEAR` [.09, .11, .09] → **[.036, .052, .046]**
- **Tests:** `tests/column.test.ts`, `tests/column-fence.test.ts`; granite R/B ≤ 1.5 in `tests/look-table.test.ts`.
- **Leaves alone:** `src/procedural/column.ts` and `column-fence.ts`, which follow by reference; column wear, which is S2.
- **Depends on:** 5a. **Side by side:** 2b, 7c, 10a, 11a.
- **Done when:** rail and close captures at noon and white night are attached.

### Card 5c · HQ building and roofs

- **Aspect:** the buildings that close the square.
- **Before / after:** turn away from the palace at noon: the yellow HQ becomes ash-ochre. Palace and HQ roofs darken against the sky.
- **Files:**
  1. `src/content/look.ts`, `STONE.headquarters`
  2. `src/world/square-kit.ts`
  3. `src/main.ts`, HQ assembly only, and only if surrounds or portico use a literal white
- **Values:**
  - `HQ_TONE_HEX` c0bc6d → **524f43**
  - `HQ_ROOF_TONE` [.055, .065, .062] → **[.032, .038, .040]**
  - `HQ_REVEAL_TONE` [.040, .036, .030] → **[.014, .015, .017]**
  - Any literal white on HQ surrounds or portico → `DRESSING_HEX`.
- **Tests:** `tests/square-kit.test.ts`. In `tests/look-table.test.ts`, HQ R/B ≤ 1.6, and the full luminance order: recess < roof < wall < granite < dressing < trampled snow < frost < fresh snow.
- **Leaves alone:** `HQ_SHADE` (.82 and .55), HQ windows, ground colours.
- **Depends on:** 5b, 6, 7c (`main.ts`). **Side by side:** 3a, 10b.
- **Done when:** the order test passes and no white trim remains on the HQ.

### Card 6 · Snow all year

- **Aspect:** permanent snow.
- **Before / after:** in the June white night, bare paving becomes snow. The trodden lane reads as a darker path across it.
- **Files:**
  1. `src/world/snow-season.ts`
  2. `src/world/ground-snow.ts`
  3. `src/content/look.ts`, `STONE.trampledSnow`
- **Values:**
  - `snowWeight` returns **1** for every valid date. Its signature and input guards stay.
  - `SNOW_SKY_GAIN_K` 1.5 → **1.0**, so `snowSkyGain` is 1 at every weight.
  - `GROUND_SNOW_TRAMPLED_LINEAR` [.55, .56, .58] → **[.40, .42, .45]**.
- **Work:** the change is made at this one source, so `snow-cap.ts`, paving and `main.ts` receive a weight of 1 with no edit. Remove the old date anchors if nothing else reads them.
- **Tests:** `tests/snow-season.test.ts`: replace the anchor cases with a check on every month and both old thaw dates. Update `tests/snow-cap.test.ts`, `tests/ground-snow.test.ts` and `tests/sun-stack.test.ts` where they expect bare ground, and non-pixel assertions in `tests/e2e/season.spec.ts`. `tests/season.test.ts` passes unedited.
- **Leaves alone:** the clock, sun position, season list and hash state; `SNOW_ALBEDO_LINEAR`, `SNOW_ROUGHNESS`, `GROUND_TRAMPLE_BASE`, `GROUND_BOUNCE_LINEAR`; snow and ice shapes.
- **Depends on:** 1. **Side by side:** 7a, 8, 9b.
- **Done when:** choosing any season changes the light and never the snow. Report the draw count for June.

### Card 7a · A few lit windows

- **Aspect:** how many palace windows are lit, which ones, and their colour.
- **Before / after:** at night the palace goes from two thirds lit to 6 % lit: scattered amber points and long dark stretches.
- **Files:**
  1. `src/content/look.ts`, `FLAME.color` and `FLAME.windows`
  2. `src/world/night-facade.ts`
  3. `src/procedural/night-lattice.ts`
- **Values:**
  - `LEVEL_SPLIT` { .34, .41, .25 } → **{ dark: .94, dim: .045, bright: .015 }**.
  - `FLAME_HEX` (new) **ffb45e**; `WINDOW_WARM_LINEAR` [1, .58, .24] → **[1, .456, .112]**.
  - `NIGHT_SALT` **'stuzha:'**.
  - `PEAK_EMISSIVE_INTENSITY` 2.5 and `DIM_GAIN` 0.35 are unchanged.
- **Work:**
  - Add `nightUnit(id)`: hash the salt plus id, then xor-shift 16, multiply `0x85ebca6b`, xor-shift 13, multiply `0xc2b2ae35`, xor-shift 16, using `Math.imul` and `>>> 0`. `levelOf` reads it.
  - Set `fog = false` on additive lattice materials. This has no effect until card 4a.
- **Tests:** `tests/night-facade.test.ts` (split, tint, finaliser), `tests/night-lattice.test.ts` (levels, fog flag), `tests/look-table.test.ts` (warm tint equals `FLAME_HEX` in linear within .001). `hashKey` and `unitHash` tests pass unedited.
- **Leaves alone:** lattice geometry, its three draws, `wNight`, day pane values, HQ, spill.
- **Depends on:** 1. **Side by side:** 6, 8, 9b.
- **Done when:** the reply gives actual lit counts and the number of runs of three or more. If the scatter looks poor, change the salt, not the share.

### Card 7b · No warmth without a source

- **Aspect:** removing warm light that has no visible flame.
- **Before / after:** at night, facade undersides and ground lose their amber cast. Behind the visitor, the HQ is completely dark.
- **Files:**
  1. `src/content/look.ts`, `FLAME.windows.groundWarmShare`
  2. `src/world/night-facade.ts`
  3. `src/main.ts`: HQ window binding and the `warmGround` call
- **Values:** `GROUND_WARM_SHARE` = **0**. The host passes `wNight × GROUND_WARM_SHARE`. Every HQ window quad uses the existing `dark` material.
- **Tests:** `tests/night-facade.test.ts` (share is 0; `warmGround` at 0 returns the input exactly), `tests/square-night.test.ts` (HQ binding, where covered).
- **Leaves alone:** the `warmGround` function, day appearance of HQ windows, palace windows.
- **Depends on:** 7a. **Side by side:** 2a, 5a, 12b.
- **Done when:** night captures towards the palace and towards the HQ show warmth only in palace windows.

### Card 7c · Window spill

- **Aspect:** the small light a bright window throws on its own surround.
- **Before / after:** close to the wall at night, stone around each bright window is faintly lit. Dim and dark windows show nothing.
- **Files:**
  1. `src/procedural/window-spill.ts` (new)
  2. `src/content/look.ts`, `FLAME.lamp.spillPeak` only
  3. `src/main.ts`: palace group mount and night weight update
- **Values:**
  - One `InstancedMesh`, 16 triangles per window: a 3 × 3 grid without its centre. At most **40** windows, 640 triangles, one draw.
  - Reach **0.35 m** beyond the opening on each side; **20 mm** in front of the surround's deepest moulding.
  - Colour is linear `FLAME_HEX` × **0.70** at the opening and 0 at the outer edge, multiplied by `wNight`.
  - Hidden at `wNight = 0`. If more than 40 are bright, keep those with the lowest `nightUnit`.
  - Material rules follow `design-stuzha-lamp.md` §3, with `fog = false`.
- **Tests:** new `tests/window-spill.test.ts` checks the triangle count, cap, selection order, zero outer edge and hidden state. Check smoke draw and triangle caps.
- **Leaves alone:** the lattice, dim windows, the snow (no warm pool), and all other lamp fields.
- **Depends on:** 5a, 7a, 7b. **Side by side:** 2b, 5b, 10a, 11a.
- **Done when:** the square gains at most one draw and 640 triangles, and spill fades with the lattice.

### Card 8 · Dimmed interiors

- **Aspect:** runtime light level in all three rooms.
- **Before / after:** entering any room at noon or night no longer leads into brightness. Every sconce, chandelier and torchère is a dark shape; windows remain the brightest thing.
- **Files:**
  1. `src/content/look.ts`, `INTERIOR_ROOMS`
  2. `src/content/lightmap-look.ts`
  3. `src/assets/blend-gl.ts`, only if emissive material names are listed there
- **Values (day / dusk / night; night key stays `nightChandeliers`):**

| Room | Row | Was | Now |
| --- | --- | --- | --- |
| `rastrelli-gallery` | gain | 2 / 2 / 2 | **.75 / .45 / .22** |
| | `pane` | 1.4 / .3 / 0 | **.55 / .18 / .04** |
| | `sconce_glow` | .6 / .85 / 1 | **0 / 0 / 0** |
| | `stairlight` | 0 / .3 / .4 | **0 / 0 / 0** |
| `jordan` | gain | 2.22 / 2.86 / .25 | **1.00 / .75 / .045** |
| | `pane` | .35 / .15 / .01 | **.32 / .14 / .04** |
| | `sconce_glow` | 0 / .5 / 1 | **0 / 0 / 0** |
| | `chandelier_glow` | 0 / .5 / 1 | **0 / 0 / 0** |
| `military-gallery` | gain | 1.8975 / 3.795 / 2.53 | **.60 / 1.60 / .45** |
| | `MG_glass` | no row | **.65 / .22 / .05** |
| | `MG_candle` | no row | **0 / 0 / 0** |

- **Expected result (manifest intensity × gain):** Gallery .60 / .36 / .176; Jordan .45 / .2625 / .18; 1812 hall .90 / .24 / .135.
- **Work:** `INTERIOR_LOOK_GAIN` and `INTERIOR_EMISSIVE_SCALE` keep their names and read these rows. Add `MG_candle` and `MG_glass` to `InteriorEmissiveMaterial`. In S1, `MG_glass` scales whatever emission the asset already has.
- **Tests:** `tests/lightmap-look.test.ts`, `tests/blend-gl.test.ts`, `tests/rooms-registry.test.ts`. In `tests/look-table.test.ts`: state and room keys match `LIGHT_STATES` and the registry, night < dusk < day in every room, and all fixture rows are zero.
- **Leaves alone:** manifests, blend weights, reflection probe, shader and the retired `st-george` row. These stay for S3 to S5: `materialTint`, `emissiveBase` (including `MG_glass` 788ea0), frost meshes, lamps and rebakes.
- **Known limit:** warm light baked into the atlases remains, much dimmer, until tint and rebake. Record the night red-to-blue ratio of neutral stone per room, but do not trim gains in S1.
- **Depends on:** 1. **Side by side:** 6, 7a, 9b.
- **Done when:** all 51 fixtures and `stairlight` emit zero in every state, with door-to-door captures at Noon and Night for each room.

## 5. Chrome and word cards

### Card 9a-build · Title face: build the font

- **Aspect:** Old Standard TT built as the display face assets.
- **Before / after:** no visual change; the face is wired in 9a-wire.
- **Files:**
  1. `tools/fonts/subset.py` (worker: source fonts, charset, OFL copy, metric overrides)
  2. `tools/fonts/subset.mjs` (entry; `pnpm fonts`), only if the entry pins outputs
- **Assets:** pinned source font, its OFL text, and the generated WOFF2 in `public/fonts/`.
- **Values:**
  - Regular 400 only. Target ≤ 48,000 B, hard limit **64,000 B**.
  - Subset: full Russian alphabet including Ё and ё, Latin letters, and the characters `design-stuzha-chrome.md` requires.
- **Tests:** `tests/fonts.test.ts`: charset, source and output hashes, licence present, size limit, four outputs, no italic or bold.
- **Leaves alone:** WP Sans and WP Serif files and names; preloads, which are 9b; `/notes`; wordmark text and size; all CSS.
- **Confirm first:** the licence and Cyrillic coverage from the actual source. If either fails, use the fallback in `design-stuzha-chrome.md`. No code follows an unverified licence.
- **Depends on:** nothing. **Side by side:** 1, 12a; 9a-wire follows.
- **Done when:** the build reproduces the same bytes and `/notes` looks the same.

### Card 9a-wire · Title face: wire the face

- **Aspect:** Old Standard TT as the display face in the stylesheets.
- **Before / after:** the existing wordmark changes from its current serif to Old Standard TT.
- **Files:**
  1. `src/fonts.css`
  2. `src/style.css`: `--font-display` and the wordmark's family only
- **Values:**
  - `--font-display`: `"Old Standard TT", "WP Serif Fallback", Georgia, "Times New Roman", serif`.
  - `src/fonts.css` grows by at most 1,000 B.
- **Tests:** `tests/fonts.test.ts`: charset, source and output hashes, licence present, size limit, four outputs, no italic or bold.
- **Leaves alone:** WP Sans and WP Serif files and names; preloads, which are 9b; `/notes`; wordmark text and size.
- **Depends on:** 9a-build. **Side by side:** 1, 12a.
- **Done when:** the build reproduces the same bytes and `/notes` looks the same.

### Card 9b · Title layout

- **Aspect:** size, spacing and arrival of the title block.
- **Before / after:** the title sits as one quiet printed line at every width, and arrives in a single fade.
- **Files:**
  1. `src/style.css`
  2. `index.html`: font preloads only
- **Values:** wordmark 400, tracking .02em; subline WP Sans 400, tracking .01em, `margin: 4px 0 0`; clock 8 px below.

| Viewport | Wordmark | Subline | Maximum width |
| --- | --- | --- | --- |
| Base (768 to 1599) | 42/44 | 13/18 | `min(24rem, 100vw − 136px)` |
| ≤ 767.98 | 38/40 | 13/18 | `100vw − 136px` |
| ≤ 480 | 34/36 | 12/17 | `100vw − 128px` |
| ≤ 380 | 32/35 | 12/17 | `100vw − 128px` |
| ≥ 1600 | 46/48 | 14/20 | 26rem |
| ≥ 1920 | 50/52 | 16/22 | 28rem |

  - `--title-fade` 600 ms for the whole header; none with reduced motion. Full arrival rules are in `design-stuzha-chrome.md` §5.
  - Old Standard replaces the serif preload. Exactly three preloads, ≤ 160,000 B together and at most 32,000 B above today.
- **Work:** write the `#subline` rule now. The element arrives in 12b, so it never appears unstyled on the live site.
- **Tests:** preload checks in `tests/fonts.test.ts`; affected English and Russian layout fixtures.
- **Leaves alone:** all text, colours, and the language control's position.
- **Depends on:** 9a-build, 9a-wire. **Side by side:** 6, 7a, 8.
- **Done when:** no fixed control moves by more than 1 px while the font swaps.

### Card 10a · Cold ink over the scene

- **Aspect:** colours of text and controls drawn directly over the picture.
- **Before / after:** at noon and night, title, clock and corner controls turn cold paper-grey and stay readable against pale air and dark stone.
- **Files:**
  1. `src/style.css`
- **Values:** define all tokens here.

| Token | Value |
| --- | --- |
| `--chrome-paper` | #F2F4F1 |
| `--chrome-ink` | #E3E9E6 |
| `--chrome-muted` | #C3CFCC |
| `--chrome-dim` | #BDC8C5 |
| `--chrome-deep` | #05080A |
| `--chrome-ground` | #11181C |
| `--chrome-rule` | #65747A |
| `--chrome-separator` | #334047 |
| `--chrome-frost` | #B9C4C8 |
| `--chrome-fade` | 240ms |
| `--chrome-inset` / `--chrome-gap` | 24px / 8px |

  - Keyline: `1px 0 0 #05080A, -1px 0 0 #05080A, 0 1px 0 #05080A, 0 -1px 0 #05080A, 0 2px 4px rgba(0,0,0,.82)`.
  - Wordmark is paper. Subline, clock, season, language, notes link, index opener, prompt and load line are muted. The travel hint is dim. Interactive text turns paper on hover and focus.
  - Focus: `outline: 2px solid var(--chrome-paper)`, offset 3 px, plus the 1 px deep separation shadow. Forced colours use system colours.
  - Scrub and touch rail follow the colour columns of `design-stuzha-chrome.md` §4.
- **Tests:** new `tests/chrome-tokens.test.ts` checks token values, the contrast assertions of `design-stuzha-chrome.md` §7, and `--chrome-frost` = `STONE.frost`.
- **Leaves alone:** sizes, positions, hit areas, `#hud`, `/notes`, and solid surfaces, which are 10b. No warm accent anywhere.
- **Depends on:** 5a, 9b. **Side by side:** 2b, 5b, 7c, 11a.
- **Done when:** contrast tests pass, with title captures at all four times in both languages.

### Card 10b · Dark surfaces

- **Aspect:** colours of the lists, dialog, card and recovery screen.
- **Before / after:** open the season list and room index: both share one deep, cold ground with quiet borders.
- **Files:**
  1. `src/style.css`
- **Values:**
  - Season list and dialog: ground `--chrome-ground`, 1 px `--chrome-rule`, radius 3 px, no text shadow.
  - Dialog backdrop `rgba(5,8,10,.72)`. Its local `--ground`, `--ink`, `--ink-2` and `--rule-strong` become aliases of the tokens.
  - Threshold card: `--chrome-deep` ground, `--chrome-ink` title, right border 1 px `--chrome-rule`, padding 12 px 16 px, or 10 px 12 px at ≤ 480.
  - Recovery: deep ground, ink paragraph, muted reload link.
  - `#index-dialog-title` becomes visible: display face 28/34, 24/30 at ≤ 480, `margin: 0 0 12px`.
- **Tests:** extend `tests/chrome-tokens.test.ts`; `tests/e2e/index-dialog.spec.ts`; affected layout fixtures.
- **Leaves alone:** markup, keyboard behaviour, two-line place names (11b, 11c), row geometry.
- **Depends on:** 9a-wire, 10a. **Side by side:** 3a, 5c.
- **Done when:** both surfaces pass contrast. Total CSS growth across all S1 cards must end within 12,000 B source and 2,500 B gzip; report the running sum.

### Card 11a · S1 strings

- **Aspect:** short words of the interface, plus the names that later cards display.
- **Before / after:** the index says «Вы здесь» for the current place, the 1812 row loses its route note, and the Russian date takes its short form.
- **Files:**
  1. `src/i18n/ru.ts`
  2. `src/i18n/en.ts`
  3. Date host: `src/main.ts` (`#clock-date`, line 1085), only if the date form is not in the dictionaries; formatting is in `src/i18n/format.ts` (`formatDate`, `ruCalendarLine`)
- **Values:**

| Key | Russian | English |
| --- | --- | --- |
| `data.placeSquare` | `Площадь без следов` | `The Square Without Footprints` |
| `data.placeGallery` | `Галерея задутых свечей` | `The Gallery of Snuffed Candles` |
| `data.placeJordan` | `Речная лестница` | `The River Stair` |
| `data.place1812` | `Зал заиндевевших лиц` | `The Hall of Rimed Faces` |
| `data.title1812` | `Военная галерея 1812\u00A0года` | `Military Gallery of 1812` |
| `data.lineSquare` | `Снег лежит ровно. Ваших следов тоже нет.` | `The snow lies smooth. You leave no footprints either.` |
| `index.current` | `Вы здесь` | `You are here` |

  The short Russian date form is in `design-stuzha-words.md` §5, "Clock and date". The brief copies it in.
- **Tests:** `tests/i18n.test.ts` (same keys, exact strings, no-break spaces), `tests/room-index.test.ts` where it pins the label, affected layout fixtures.
- **Leaves alone:** the other `data.title*` keys, all `notes.*`, captions, instructions and errors; card lines for S3 to S6.
- **Before merge:** search the four English and four Russian invented names used in S1, as `design-stuzha-words.md` §8 asks. A clash stops 11b.
- **Depends on:** 12b. **Side by side:** 2b, 5b, 7c, 10a.
- **Done when:** the Russian chunk is reported against its 12,000 B cap. The place names stay unseen until 11b.

### Card 11b · Names on the threshold card

- **Aspect:** what a visitor reads on entering a place.
- **Before / after:** cross a door: the card shows the invented name, with the true name beneath. The square's card adds one short line.
- **Files:**
  1. `src/i18n/places.ts` (new, pure): place id to its name keys, and the spoken form
  2. Card host: `src/main.ts` writes `#caption-title` (lines 275–276, 4092–4113); pure model `src/ui/captions.ts`, tested by `tests/captions.test.ts`
  3. `src/style.css`
- **Split:** if the card text is composed in `src/ui/captions.ts`, split into `11b-model` (`src/i18n/places.ts`, `src/ui/captions.ts`) and `11b-host` (`src/main.ts`, `src/style.css`).
- **Values:**
  - Invented name: display 28/34, .02em; 24/30 at ≤ 767.98; 22/28 at ≤ 480; 32/38 at ≥ 1600; 36/42 at ≥ 1920.
  - True name: WP Sans 400 12/18, .02em, muted, `margin-top: 4px`; 14/20 at ≥ 1600; 16/24 at ≥ 1920.
  - Card line: same style as the true name, `margin-top: 8px`. Only the square has one in S1; other cards leave no gap.
  - Spoken form: invented name, then the true name in brackets.
- **Tests:** new `tests/places.test.ts` (every active place has both names); `tests/captions.test.ts` if it covers the card; layout fixtures at 360 px in both languages.
- **Leaves alone:** card timing and the 800 ms hold, live announcements, captions, the index.
- **Depends on:** 10b, 11a. **Side by side:** 3b.
- **Done when:** no name is clipped at 360 px. If the card line breaks that width, hide the line there and keep both names.

### Card 11c · Names in the room index

- **Aspect:** how places are listed.
- **Before / after:** each index row shows two names. The current place has a thin frost-coloured bar.
- **Files:**
  1. `src/ui/room-index.ts` (pure model, tested by `tests/room-index.test.ts`)
  2. `src/ui/index-dialog.ts` fills `#index-list` (DOM wiring)
  3. `src/style.css`
- **Values:** invented name display 20/26; true name WP Sans 13/20, muted. Rows at least 64 px, narrow 72 px, padding 10 px 0. Every row reserves a 2 px start bar and 10 px padding; the current one is `--chrome-frost`, with its name in paper. Separators use `--chrome-separator`.
- **Tests:** `tests/room-index.test.ts`, `tests/e2e/index-dialog.spec.ts`, layout fixtures.
- **Leaves alone:** room order, `aria-current`, focus return, Escape, card lines (none here).
- **Depends on:** 11b. **Side by side:** 4a, 11d.
- **Done when:** the index works by keyboard alone in both languages and no name is clipped at 360 px.

### Card 11d · Names at the door and by ear

- **Aspect:** names in the prompt and in spoken place announcements.
- **Before / after:** the prompt reads `Войти · Речная лестница`; a screen reader also hears `(Иорданская лестница)`.
- **Files:**
  1. `src/ui/edge-prompt.ts` (pure model, tested by `tests/edge-prompt.test.ts`)
  2. `src/main.ts` writes `#edge-prompt` (lines 295–296, 4200–4216)
  3. The module that writes `#scene-announcement`, only if it announces places
- **Values:** visible: verb, ` · `, invented name. Accessible name: the visible text, then the true name in brackets. Announcement: `The River Stair (Jordan Staircase)` form. Brackets and `·` are joined in code.
- **Tests:** `tests/edge-prompt.test.ts`: visible text and accessible name for every door in both languages. Check that nothing is announced twice.
- **Leaves alone:** `chrome.doorEnter`, `chrome.doorBack`, prompt position and timing, the card.
- **Depends on:** 11b. **Side by side:** 4a, 11c. If it must edit `src/main.ts`, it waits until 4b has landed.
- **Done when:** every invented name has its true name on the same control or announcement.

### Card 11e · Captions for the square

- **Aspect:** the spoken description of the five square stops.
- **Before / after:** a screen reader describes the snowbound, dark square and no longer the bright one.
- **Files:**
  1. `src/i18n/ru.ts`
  2. `src/i18n/en.ts`
- **Values:** new text for `s0`, `s0b`, `s1`, `sh` and `shb`, in both languages. At most 120 characters each, one or two full sentences, place first, true at every hour. Rules: `design-stuzha-words.md` §6.
- **Not drafted here:** no captures or current captions for these stops were in this head's material. The brief must attach the five current pairs and a finished capture of each stop.
- **Tests:** `tests/captions.test.ts`, `tests/i18n.test.ts`, any fixture that holds these captions.
- **Leaves alone:** every room caption; caption timing and visibility.
- **Depends on:** 4b, 11a, 11d. **Side by side:** nothing planned.
- **Done when:** each caption matches its capture and makes sense without it.

### Card 12a · Notes page guard and package name

- **Aspect:** separating the project's new name from the engineering notes.
- **Before / after:** the build output names the package `stuzha`. `/notes` is identical in both languages.
- **Files:**
  1. `package.json`: `name` becomes **`stuzha`**; the lockfile follows as an asset
- **Work:** check whether `/notes` prints `chrome.wordmark`; `design-stuzha-words.md` assumes it does not.
  - **If it does not:** add a test that keeps it so.
  - **If it does:** this card instead edits `ru.ts`, `en.ts` and the notes view, giving the page today's text under a new key, `chrome.notesWordmark`. The package rename then moves to 13a.
- **Tests:** `tests/notes-view.test.ts` gets the guard. `tests/notes-model-fixture.test.ts` and both JSON fixtures pass unedited.
- **Leaves alone:** all `notes.*`, `chrome.notesLink`, `chrome.backLink`, `chrome.descriptionNotes`, notes styles and fonts; internal names such as `ZIMNY_SOFTWARE_GL`, the seed and the WP font names.
- **Depends on:** nothing. **Side by side:** 1, 9a-build.
- **Done when:** `/notes` is proven independent of the wordmark.

### Card 12b · The name

- **Aspect:** what the page calls itself.
- **Before / after:** the title reads «Стужа» with its subline, and the browser tab carries the new name.
- **Files:**
  1. `src/i18n/ru.ts`
  2. `src/i18n/en.ts`
  3. `index.html`: add `p#subline` between `h1#wordmark` and `p#timeline`; update any static title and description
- **Values:**

| Key | Russian | English |
| --- | --- | --- |
| `chrome.wordmark` | `Стужа` | `Stuzha` |
| `chrome.subline` (new) | `дворец, который зима оставила себе` | `the palace winter kept` |
| `chrome.titleMain` | `Стужа\u00A0— Зимний дворец` | `Stuzha — the Winter Palace` |
| `chrome.descriptionMain` | `Тёмная сказка о Зимнем дворце в Санкт-Петербурге: зима вошла и осталась, река замёрзла на лестнице. Прогулка в браузере по петербургскому времени.` | `Stuzha is Russian for bitter cold. A dark fantasy of the Winter Palace in Saint Petersburg: winter came in and stayed, and the river froze on the stairs.` |

- **Branch:** if filling `#subline` needs a fourth file, 12b leaves the element empty and omits its key. A new card 12c then adds the key to both dictionaries and wires the element.
- **Tests:** `tests/i18n.test.ts`, title assertions in `tests/e2e/smoke.spec.ts`, layout fixtures in both languages.
- **Leaves alone:** `chrome.canvasLabel`, the notes metadata, the site address, styles. Russian stays the default. `index.html` grows by at most 1,500 B across all S1 cards.
- **Depends on:** 9b, 12a. **Side by side:** 2a, 5a, 7b.
- **Done when:** the subline takes at most two lines at 360 px, and tab title and description change with the language.

## 6. Phase close

### Card 13a · Readings

- **Aspect:** measuring S1 against its exit.
- **Before / after:** an empty acceptance table becomes a filled one, with a hash link for every row.
- **Files:** none in `src/`. Only `package.json`, if 12a took its second branch.
- **Readings at the public URL:**

| Check | Noon | Dusk | Night | White night |
| --- | --- | --- | --- | --- |
| Air minus dressing | ≥ 25 | ≥ 25 | ≥ 8 | ≥ 45 |
| Dressing minus wall | ≥ 24 | ≥ 9 | ≥ 4 | ≥ 14 |

  - Noon wall minus recess ≥ 8. Night facade patch: median ≥ 5, spread ≥ 2.
  - Horizon seam within 2/255. One further link uses the real current date.
  - Window share and zero warm fill; zero fixture emission in all rooms.
  - Square ≤ 96 draws and 120,000 triangles. JavaScript ≤ 4,000 B, of which chrome ≤ 600 B.
  - Every check in `design-stuzha-chrome.md` §9, including Lighthouse accessibility ≥ 95.
  - Standing budgets on the reference device.
- **Owner's sitting:** whether the title feels printed and not like a game logo, whether the window scatter feels natural, and whether the Russian reads well aloud.
- **Tests:** the full suite runs; none is changed.
- **Leaves alone:** all values. A failed reading becomes its own repair card with one aspect. If the noon wall gap fails, check haze first, then darken the wall; never brighten the dressing.
- **Depends on:** every card above.
- **Done when:** every row passes or has a repair card, and the owner accepts the look.

### Card 13b · Goldens and records

- **Aspect:** making the accepted look the new baseline.
- **Before / after:** pixel goldens fail against the old bright palace, then pass against the new one. The roadmap shows S1 closed.
- **Files:** no source files. Records:
  - `docs/decisions.md`: new entries in the DEC series, including the amendment to DEC-019 for windows, HQ and ground fill.
  - `docs/architecture.md`: interior rows landed in S1, `spillPeak` landed in S1, "planned" labels removed, S1 discrepancy checks settled.
  - `ROADMAP.md`, `STATE` and the budget ledger: status and measured figures.
- **Tests:** `tests/e2e/golden.spec.ts` baselines, taken once. Add title, card, season list, index, recovery and rail states as `design-stuzha-chrome.md` §9 asks.
- **Leaves alone:** all code and values; `CHARTER`, credits and hosting.
- **Depends on:** 13a accepted, with all repair cards landed.
- **Done when:** goldens pass twice in a row without a change, and the records match the measured numbers.

## 7. What S1 does not do

| Work | Phase |
| --- | --- |
| Ice, icicles, soot, foot rime and frost cover | S2 |
| Gallery tint, threshold drift, first lamp, card line and captions; then its rebake | S3 |
| River Stair tint, ice cascade, lamp, card line and captions; then its rebake | S4 |
| 1812 hall tint, `MG_glass` cold base, portrait frost, lamp, card line and captions; then its rebake | S5 |
| St George's Hall and its emissive row | S6 |

Later phases are cut into cards when they open, because S1 will change what they need.
