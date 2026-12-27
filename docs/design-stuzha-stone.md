# STUZHA: stone, metal and ground

Head `look-stone`. Status: design, ready for slices S1/S2. No source code is changed here.

Conventions: Y is linear luminance (0.2126 R + 0.7152 G + 0.0722 B). Hex values are sRGB; bracketed triples are linear. "Field" means the palace wall colour between the dressings. "Rail view" is the camera from `design-stuzha-light.md` §7: (−24, 1.7, 230) looking at (0, 11, 0).

## 1. What the stone does

The palace has not been ruined. It has been left. Smoke stained it while people still lived there, the metal went dull when they stopped polishing, and then the frost came up from the river and settled wherever nothing disturbed it. The three kinds of wear follow that order, and each has its own place:

- **Soot is under things.** It is old, sheltered and dark.
- **Tarnish is on metal only.** It is even, and it takes the shine away.
- **Frost is on top of things and at the foot.** It is new, and it lies over everything else.

This gives every ledge a pale top and a black underside. The light in this world is flat, so the wear does the modelling that strong sun used to do.

| Time | Facade | Column | Ground |
| --- | --- | --- | --- |
| Noon | Grey bone dressings on a green-black wall; dark undersides, pale ledges | A dull, cold red-grey shaft; the angel is a dark cut-out | Snow is the brightest surface; the trodden lane is a clear grey |
| Dusk | The wall sinks first; dressings and frost lines hold the order of the windows | Shaft and wall draw close in value; the outline carries it | Snow keeps a cold, even tone |
| Night | Frost lines and dressings only; the wall is just above black at distance | Silhouette, with frost on the pedestal steps | Dim grey, still lighter than the stone |
| White night | A black palace with a thin pale drawing on it | Black against the bone sky | Grey snow, no warmth |

How the four look laws bind here:

1. **Stone darker than air.** No unfrosted or lightly rimed stone exceeds Y = 0.30. The old HQ ochre did (Y = 0.483), so it changes.
2. **Warmth only from flame.** Gold, granite and ochre lose most of their colour. They keep just enough to answer a lamp.
3. **Small visitor, tall frame.** Soot darkens the top of the wall and rime pales its foot, so the building gets heavier as you look up.
4. **Darkness keeps detail.** The recess colour is raised from its starting value, which rendered as flat black even at noon.

## 2. Colours: was and now

### 2.1 Facade (`src/procedural/facade-builder.ts`)

| Constant | Was | Start (decision 4) | **Now** | Y now | Reason |
| --- | --- | --- | --- | --- | --- |
| `DRESSING_HEX` | `f2f0e8` | `8f8b80` | **`8f8b80`** | 0.259 | Start value holds. It is the brightest stone, and the light design was solved against it |
| `WALL_TONE_HEX` | `6a917d` | `3d4a45` | **`3d4a45`** | 0.063 | Start value holds. The owner's green survives as a cast, and dressing to wall is 4.1:1 |
| `RECESS_HEX` | `23262b` | `0c0d10` | **`1a1d22`** | 0.012 | Moved. The start value lands below 1/255 at noon close up; this lands near 3/255 and is still 5.2 times darker than the wall |
| `GOLD_HEX` | `c9a227` | `7a6230` | **`6f6444`** | 0.129 | Moved. Same brightness, but linear R/B falls from 6.6 to 2.7: dull brass by day, gold only when a flame reaches it |
| `PATINA_HEX` | `4b5753` | `34453f` | **`34453f`** | 0.053 | Start value holds. Roof statues and vases must be cut out of the sky |
| `PALE_STONE_HEX` | `ded9cc` | `7d786c` | **`7d786c`** | 0.189 | Kept as an export, assigned to no part (see below) |
| `FROST_HEX` (new) | none | `b9c4c8` | **`b9c4c8`** | 0.540 | Start value holds. Clearly dirtier than fresh snow (0.856), so frost reads as a skin on stone, not as a drift |

**`PALE_STONE_HEX` stays unused on purpose.** A third stone between dressing and wall would blur the one contrast that survives at 235 m. The export and its test pin remain, because callers keep their names. Its value still moves, so a later slice that picks it up cannot bring a bright stone back by accident.

`FACADE_COLORS` keeps its five keys and takes the new values.

### 2.2 Column and fence (`src/world/column.ts`)

| Constant | Was | **Now** | Near hex | Y now | Reason |
| --- | --- | --- | --- | --- | --- |
| `GRANITE_RAPAKIVI_LINEAR` | [0.30, 0.15, 0.12] | **[0.135, 0.105, 0.095]** | `675b57` | 0.111 | Pink becomes cold red-grey. R/B falls from 2.5 to 1.4. It sits between wall and dressing, so the shaft separates from both |
| `BRONZE_PATINA_LINEAR` | [0.09, 0.11, 0.09] | **[0.036, 0.052, 0.046]** | `35403d` | 0.048 | Matches the roof patina, so all neglected metal in the square is one family. The angel becomes a silhouette |

The fence (`src/procedural/column-fence.ts`) reads `BRONZE_PATINA_LINEAR` and follows without an edit. Dark bars against snow are what we want at close range.

### 2.3 HQ and roofs (`src/world/square-kit.ts`)

These belong to the stone palette, because the HQ closes the same square under the same sky.

| Constant | Was | **Now** | Y now | Reason |
| --- | --- | --- | --- | --- |
| `HQ_TONE_HEX` | `c0bc6d` | **`524f43`** | 0.078 | At Y = 0.483 the ochre was nearly twice as bright as the dressings and strongly yellow. Ash-ochre keeps the building distinct from the green palace at a similar weight |
| `HQ_ROOF_TONE` | [0.055, 0.065, 0.062] | **[0.032, 0.038, 0.040]** | 0.037 | It equalled the new wall. Darker, it backs the pale balustrade and closes the skyline |
| `HQ_REVEAL_TONE` | [0.040, 0.036, 0.030] | **[0.014, 0.015, 0.017]** | 0.015 | Follows the recess and loses its brown |
| `HQ_SHADE` | base 0.82, recess 0.55 | **unchanged** | n/a | These vertex bands already act as the HQ's soot: Y 0.064 and 0.043 on the new tone |

The palace roof reads `HQ_ROOF_TONE` in `src/main.ts` and follows. If the HQ's flat window surrounds or portico use a literal white rather than `DRESSING_HEX`, S1 binds them to `DRESSING_HEX`.

### 2.4 Ground and snow

| Constant | Location | Was | **Now** | Reason |
| --- | --- | --- | --- | --- |
| `GROUND_ALBEDO_NIGHT` | `src/main.ts` | `3f3f3f` | **unchanged** | Neutral, dark and under snow all year |
| `GROUND_ALBEDO_DAY` | `src/main.ts` | `4f4f4f` | **unchanged** | Same; the paving constants are relative to the ground colour |
| Diabase sett and granite band constants | `src/world/paving.ts` | as committed | **unchanged** | Hidden by snow; a change would cost tests and show nothing |
| `SNOW_ALBEDO_LINEAR` | `src/world/snow-season.ts` | [0.82, 0.86, 0.92] | **unchanged** | Y = 0.856, which is what the light design assumes |
| `SNOW_ROUGHNESS` | `src/world/snow-season.ts` | 0.9 | **unchanged** | Dry, matte snow |
| `GROUND_SNOW_TRAMPLED_LINEAR` | `src/world/ground-snow.ts` | [0.55, 0.56, 0.58] | **[0.40, 0.42, 0.45]** | Y = 0.418, half of fresh snow. The lane becomes the one sign that someone walks here, and it is still brighter than any stone |
| `GROUND_TRAMPLE_BASE` | `src/world/ground-snow.ts` | 0.1 | **unchanged** | With the new trampled tone it lowers the open field by under 2% |
| `GROUND_BOUNCE_LINEAR` | `src/world/ground-snow.ts` | [0.50, 0.52, 0.56] | **unchanged** | It feeds the fill light, so it belongs to `look-light` |

`SNOW_SKY_GAIN_K` is also a light value and is not touched here.

## 3. Wear rules

### 3.1 What survives distance

With a 50° vertical field of view and 1080 px of height (both assumed), one pixel at 235 m covers about 0.20 m. A mark thinner than that is noise. So wear works at two scales:

- **Far (rail view):** three broad things only. A dark band under the cornice, a pale foot, and pale lines on ledges and the balustrade.
- **Near (under 40 m):** black undersides, frost skins on sills and mouldings, dull metal.

There are no streaks, spots or noise. They would shimmer at distance, and the shader slot has a no-hash, no-noise rule that stays.

### 3.2 Rules by part

| Part | Soot | Tarnish | Frost |
| --- | --- | --- | --- |
| Palace wall | Multiplier falls from 1.00 at y = 19.5 m to 0.70 at y = 22 m | none | Rime at the foot: 0.20 at y = 0, gone by 2.4 m |
| Window surrounds, cornices, other dressings | Undersides × 0.50. **Never on the front face** | none | Tops up to 0.85; foot rime 0.10, gone by 2.4 m |
| Balustrade | Undersides × 0.50 | none | Tops up to 0.85: the pale line that draws the roof edge |
| Pediment rakes, broken-arch tops | Undersides × 0.50 | none | Partial, through the existing slope band |
| Recess panels | none; already the darkest colour | none | No foot rime, so the ground-floor windows stay dark |
| Gilt trim | Undersides × 0.50 | Whole part, in the base colour | Tops up to 0.85 |
| Roof statues and vases | Undersides × 0.50 | Whole part, in the base colour | Heads, shoulders and rims up to 0.85 |
| Roofs | none | none | Existing snow cap; shape belongs to `look-ice` |
| HQ walls | Existing `HQ_SHADE` bands | none | none; the palace is where winter lives |
| Column granite | Undersides × 0.60 | none | Tops up to 0.85; river side (north) 0.15 |
| Column bronze | Undersides × 0.60 | Whole part, in the base colour | Tops up to 0.85 |
| Fence | none | Whole part, in the base colour | none; it stays a dark line against the snow |
| Ground | none | none | Snow everywhere; the trampled lane is its only wear |

### 3.3 Why it gathers there

- **Clean fronts, dirty undersides.** Wind scours an exposed face and leaves a sheltered one alone. It also protects the drawing: a sooted dressing face would fall towards the wall and the windows would dissolve.
- **The dark top band starts at 19.5 m,** the highest window-head row, and ends at 22 m, the parapet base. It darkens only wall, so no window row loses contrast, and the frosted balustrade sits directly above it. That dark-then-pale pair is the strongest far mark on the building.
- **The foot rime stops at 2.4 m,** below the first window-head row at 3.00 m. The river climbed, and this is its high-water mark. Dressing to wall drops to 1.8:1 at ground level; this is the one place where the drawing is meant to fade.
- **The column's river side is a reward for walking round it.** From the rail the shaft is plain. From the palace side it is faintly white.

### 3.4 How it is built

No new mesh, light, texture or `ShaderMaterial`. The last custom material slot stays free. All facade wear goes through the stock-Lambert patch that already exists.

**Facade kit** (extend the surface slot in `facade-builder.ts`). Order: soot, then foot rime, then top frost, all before lighting.

1. `up = dot(normal, facadeUpView)`, as now.
2. `markable = smoothstep(0.02, 0.05, Y(diffuseColor.rgb))`, read once before any wear. This is 0 for the recess and 1 for every other kit colour.
3. Soot: multiply albedo by `mix(1.0, 0.50, markable * smoothstep(0.2, 0.8, -up))`.
4. Foot rime: mix to frost by `uSnow * markable * 0.10 * (1.0 - smoothstep(0.0, 2.4, vFacadeWorldY))`.
5. Top frost: mix to frost by `0.85 * snowCoverage`, with `snowCoverage` computed as now.

Constant changes in the slot:

| Constant | Was | **Now** | Reason |
| --- | --- | --- | --- |
| Mix target | `SNOW_ALBEDO_LINEAR` | **`FROST_HEX` in linear: [0.485, 0.552, 0.578]** | Ledges carry frost, not fresh snow |
| `SNOW_FACING` | 0.3 to 0.75 | **unchanged** | The owner tuned it for the pediment slopes |
| `SNOW_CLEAR` | bottom 0, top 1.5 m | **bottom 0, top 0.3 m** | Nobody clears snow from this palace |
| Cache key | `FacadeKit/surface-slot/snow@1` | **`FacadeKit/surface-slot/stone@2`** | The program changes |

Soot is deliberately not multiplied by `uSnow`, because it does not melt. The slot comment that promises an exact identity at `uSnow === 0` must be rewritten to cover frost terms only.

**Palace wall.** Patch `massingMaterial` through the same helper with its own constants and cache key `PalaceMassing/surface-slot/stone@1`:

- Soot: multiply by `mix(1.0, 0.70, smoothstep(19.5, 22.0, worldY))`.
- Foot rime: as step 4 above with 0.20 in place of 0.10 and no `markable` term.
- Top frost: as step 5.

Vertex colours are not enough here: the wall is large massing boxes, and a colour would stretch across a whole face. `hqMassingMaterial` is not patched.

**Column.** Write wear into the vertex colours the builder already produces, once, at build time. For each vertex with unit normal n:

1. Multiply by `mix(1, 0.60, smoothstep(0.2, 0.8, −n.y))`.
2. On granite only, mix to frost by `0.15 × max(0, −n.z)`. North is −z, towards the palace.
3. Mix to frost by `0.85 × smoothstep(0.3, 0.75, n.y)`.

If a top and a side share one averaged normal, accept the softer edge; do not add vertices. The fence does not run this pass.

## 4. Contrast target: dressing minus field

**The STUZHA target is dressing − field ≥ 24 at noon**, in 8-bit luma, from the rail view.

It replaces the historical targets (field 140 to 185, dressing − field ≥ 40, field − recess ≥ 70). Those described a pale palace in clear air. Here the whole facade sits in the lower part of the tone curve and haze closes the gap further, so 40 could only be met by lifting the dressing towards the air and breaking the first law.

**Measurement.** Equinox noon, lamps and window glow off, wear and haze on. Take the median luma of 9 × 9 px patches, or the largest patch that stays inside the part:

- *Dressing:* the front face of an unfrosted dressing between y = 8 and 18 m.
- *Field:* bare wall beside it at the same height, clear of both the soot band and the foot rime.
- *Recess:* the nearest dark panel.

| Time | Dressing − field expected | **Must be** | Field − recess expected | **Must be** |
| --- | --- | --- | --- | --- |
| Noon | 29 | **≥ 24** | 11 | **≥ 8** |
| Dusk | 13 | **≥ 9** | record only | none |
| White night | 18 | **≥ 14** | record only | none |
| Night | 6 | **≥ 4** | record only | none |

Expected values are hand estimates through the AgX curve. They assume exposure 0.8 (0.55 at night) and haze shares inferred from the air-minus-dressing gaps in the light design: about 15% at noon, 23% at dusk, 9% on a white night and 30% at night. Only a capture can confirm them.

Close to the wall, without haze, the noon gap should be about 54.

**If the noon gap fails,** first check that the haze density matches the light design. Then darken `WALL_TONE_HEX`, to no lower than Y = 0.050. Do not brighten the dressing.

## 5. Checks

### 5.1 Node tests

1. Every constant in section 2 equals its "Now" value.
2. Y(dressing) / Y(wall) is between 3.8 and 4.6. Actual: 4.1.
3. Y(wall) / Y(recess) ≥ 4.5. Actual: 5.2.
4. Every named stone and metal colour has Y ≤ 0.30. Frost and snow are exempt.
5. Dressing at full foot rime has Y ≤ 0.30. Actual: 0.287. Wall at full foot rime: 0.158, still below the clean dressing.
6. Order of values: recess < roof < wall < granite < dressing < trampled snow < frost < fresh snow.
7. Linear R/B: gold ≤ 3.0, granite ≤ 1.5, HQ tone ≤ 1.6, dressing ≤ 1.3.
8. Both patched materials compile, and their cache keys differ from each other and from any unpatched material.
9. Triangle counts, draw calls and the custom material count do not change.

### 5.2 Stone darker than air

The brightest clean stone is still `8f8b80` at Y = 0.259, so every expected value in `design-stuzha-light.md` §7 stands. Foot rime raises the worst case by 11%:

| Time | R clean | R at full foot rime | Limit |
| --- | --- | --- | --- |
| Noon | 0.31 | 0.34 | 0.40 |
| Dusk | 0.20 | 0.22 | 0.30 |
| Night | 0.32 | 0.36 | 0.45 |
| White night | 0.11 | 0.12 | 0.20 |

**No rerun is required for these values.** If any later change takes a stone colour, or dressing plus rime, above Y = 0.30, rerun Reading A, Reading B, the December and June noon guards and the looking-up check.

For Reading B, take the dressing patch above y = 2.4 m and off any ledge, so frost is not measured as stone.

### 5.3 Captures for S1

1. **Rail view, four times:** the section 4 table.
2. **Squint test, noon and white night:** scale the rail capture to 25%. The window rows, the dark band under the cornice and the pale balustrade line must all still be visible.
3. **Close, noon, about 10 m from the wall:** recess median luma ≥ 2; dressing undersides visibly darker than their fronts; no foot rime on the dark panels.
4. **No daylight warmth:** at noon, gilt and granite must not be the first things the eye finds. If they are, reduce their R/B, not their brightness.
5. **Shimmer:** walk forward from the rail for five seconds. If the frost lines crawl, lower the top frost maximum from 0.85 to 0.65 before changing anything else.

### 5.4 Known limits

- **Night, far:** the wall should land near 5/255, and the light design asks for a patch median of at least 5. The margin is thin. Take that patch between y = 6 and 18 m, below the soot band.
- **Night, close, no lamps:** the wall falls below 1/255. Albedo cannot repair this; doubling the wall would only reach about 1/255 and would ruin noon. Near-wall detail at night has to come from `look-lamp`.

## 6. Boundaries and handover

| Head | Owns | What it takes from here |
| --- | --- | --- |
| `look-light` | Sky, sun, exposure, haze, fill, `SNOW_SKY_GAIN_K`, `GROUND_BOUNCE_LINEAR` | Nothing changes for it |
| `look-ice` | Shapes of ice, icicles, drifts and snow caps, and the ice material | `FROST_HEX` as the colour where ice meets stone; the 2.4 m high-water mark |
| `look-lamp` | Flame, lamps, window glow, spill | Gold and granite are tuned to wake under flame; near-wall detail at night is its job |
| `look-rooms` | Interior surfaces and light | No interior colour is set here; it may reuse the tarnish and soot logic |
| `look-chrome`, `look-words` | Interface and text | No dependency |

**S1, values.** Put the colours of section 2 into the stone block of `src/content/look.ts`, adding `FROST_HEX`. Existing exports keep their names and read from it. Update the pins in `tests/facade-builder.test.ts` (around lines 36, 120 and 331 to 335) and any test that pins the column, HQ or trampled-snow values. Run 5.1 items 1 to 7 and the captures in 5.3 item 1; colours alone should already meet section 4.

**S2, wear.** Extend the facade slot, patch `massingMaterial`, and add the column vertex pass. Keep the wear numbers (0.50, 0.60, 0.70, 0.85, 0.20, 0.15, 0.10 and the heights 2.4, 19.5 and 22) as named constants in the same stone block. Run 5.1 items 8 and 9, then all of 5.3.

If S2 has to be cut, keep the top frost and the dressing undersides. They do most of the work.