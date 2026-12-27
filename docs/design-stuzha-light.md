# STUZHA — light and air of the palace square

Status: design contract for slice S1 (The Square). This document changes no code.
Scope: sky, sun, exposure, sky fill and haze, outdoors only. Current truth is the code at `a8101a1`; `docs/design-sky-time.md` is used for formulas, not for its stale numbers.

## 1. What the light does

The air is the brightest large thing in the square, and the palace is cut out of it. Winter has taken the colour out of the sky and the strength out of the sun. What remains is a pale band low over the snow, a slate lid above it, and stone that is always darker than both.

| Time | Air | Light on the stone | What the visitor sees |
| --- | --- | --- | --- |
| Noon | Pewter band at the horizon, slate lid overhead, about 2.7:1 | A weak, colourless sun, about 2:1 over shade; snow lifts the undersides | A dark palace in flat daylight, with shadows present but soft |
| Dusk | Cold grey ahead, one ember low in the west | No sun; only sky and snow | The ember is off to the visitor's left and never reaches the wall |
| Night | A dim blue-grey band that the snow keeps alive, a near-black lid | Barely any; frost and dressings carry the drawing | A silhouette with detail left in it, waiting for lamps |
| White night | A bone-pale band due north, straight behind the palace; thin haze | No sun; snow is brighter than stone | The signature image: a black palace, pale sky, grey snow, no warmth |

How the four look laws bind here:

1. **Stone darker than air.** This law sets the sun maximum, the fill and both ends of the sky gradient. Section 7 tests it.
2. **Warmth only from flame.** Sunlight on stone becomes neutral. The dusk ember is the one warm thing in the sky, and it stays in the sky. By white night it has gone out.
3. **Small visitor, tall frame.** The lid is darker than the horizon at every hour, so height reads as weight.
4. **Darkness keeps detail.** The night air rises well above the current values, and haze lifts far stone off zero.

## 2. The four fixed times

Site and clock are unchanged (59.9398 N, 30.3146 E, UTC+3). Elevations are geometric and calculated by hand; a test should accept ±0.1°.

| Name | Local time (UTC+3) | Epoch ms | Elevation h | day / dusk / night weight |
| --- | --- | --- | --- | --- |
| Noon | 2026-03-20 13:06 | 1774001160000 | +30.0° | 1 / 0 / 0 |
| Dusk | 2026-03-20 19:40 | 1774024800000 | −4.2° | 0 / 1 / 0 |
| Night | 2026-03-21 01:06 | 1774044360000 | −29.9° | 0 / 0 / 1 |
| White night | 2026-06-22 01:00 | 1782079200000 | −6.6° | 0 / 1 / 0 |

- The equinox is the middle of the year, so three of the times share one date. New moon falls on 19 March 2026, so the night fixture is effectively moonless.
- At dusk the sun's azimuth is about 277° (west). At white night it is due north, behind the palace as seen from the rail start.
- Dusk and white night have the same room weights. They differ outdoors in glow colour, glow direction and haze density.
- Snow is present in all four (decision 6): `wSnow = 1`.
- Two guard times are added for the noon law: December noon (h = +6.6°) and June noon (h = +53.5°).

## 3. Was / now

All colours are scene-linear RGB. Y means 0.2126 R + 0.7152 G + 0.0722 B. "Start" is the decision 5 value, shown where this document moves it.

### 3.1 Palette (`PALETTE` in `src/content/sky-time.ts`)

| Constant | Was | Start | Now | Reason |
| --- | --- | --- | --- | --- |
| `night` | .0015 .003 .01 | .0010 .0016 .0035 | **.006 .009 .014** | The start value lands near 1/255 after AgX at exposure 0.55, which is flat black |
| `twilightZenith` | .018 .039 .105 | .012 .018 .030 | **.016 .024 .038** | Keeps the dressings below the lid at dusk, even looking steeply up |
| `dayZenith` | .08 .2 .5 | .055 .065 .075 | **.105 .117 .128** | The start value is darker than a sunlit dressing seen from below |
| `dayHorizon` | .58 .7 .8 | .20 .21 .20 | **.30 .32 .32** | The air must win clearly over stone; the slight green cast is removed |
| `warmHorizon` | .48 .28 .17 | .30 .17 .07 | **.30 .17 .07** | Accepted: a small, deep ember |
| `paleHorizon` (new) | none | none | **.20 .215 .205** | Glow colour of deep twilight and white night: bone, not gold |

### 3.2 Sun

| Constant | Was | Now | Reason |
| --- | --- | --- | --- |
| `DAYLIGHT_SUN_INTENSITY_MAX` | 6 (start 2.2) | **0.7** | See section 4 |
| `SUN_COLOR` | 1.0 .92 .78 | **.93 .97 1.0** | Law 2: daylight is cold |
| `SUN_LOW_RGB` | 1.12 .72 .4 | **.94 .92 .90** | Law 2: a low sun no longer gilds stone |
| `SUN_LOW_RAMP_DEG` | 25 | 25, unchanged | The ramp still works; only its endpoints moved |
| `sunLightIntensity` curve | smootherstep(h/10) × max | unchanged | Only the peak changes |

### 3.3 Exposure

| Constant | Was | Now |
| --- | --- | --- |
| `EXPOSURE.low` | 0.55 | 0.55, unchanged |
| `EXPOSURE.high` | 1.0 | **0.8** |
| `EXPOSURE.lowElevationDeg` | −6.6 | −6.6, unchanged |
| `EXPOSURE.highElevationDeg` | 15 | 15, unchanged |

Exposure is global, so daytime rooms also lose 20 %. Night rooms do not move. That is why the night is lifted through the palette and not through `low`.

### 3.4 Shaping constants in `src/sky/appearance.ts` and the sky shader

| Constant | Was | Now |
| --- | --- | --- |
| Night horizon factor (`2 × night`) | 2 | **3**, giving a night horizon of .018 .027 .042 |
| Twilight horizon factor (`0.35 × dayHorizon`) | 0.35 | 0.35, unchanged; now gives .105 .112 .112 |
| Twilight ramp T | (h + 18) / 12 | unchanged |
| Day ramp D | (h + 4) / 19 | unchanged |
| Glow strength | T × (1 − D) | unchanged |
| Vertical ramp v | (d_y + 0.08) / 1.08 | unchanged |
| Glow height and power | 0.22 and 6 | unchanged |
| Glow colour | `warmHorizon` at all hours | **mix(`paleHorizon`, `warmHorizon`, e)**, e = S((h + 6.5) / 2.5) |
| `snowSkyGain` (dome gain K) | seasonal by day; value not in the brief | **1.0 always** |

S is the existing smootherstep with a clamped input. The weight e is 1 above −4° and 0 below −6.5°, so on an equinox evening the ember dies over about 20 minutes. K becomes 1 because snow is now permanent: its effect is already in the palette, and any other value would split the dome from the haze.

### 3.5 Fill (`src/sky/fill.ts`)

| Constant | Was | Now | Reason |
| --- | --- | --- | --- |
| `FILL_ZENITH_NIGHT` | 0.25 | 0.25, unchanged | |
| `FILL_ZENITH_GAIN` | 0.35 | 0.35, unchanged | |
| `FILL_DAY_GAIN` | 4.5 | **3.14** | Hemisphere intensity should be π at day = 1 |
| `fillIntensity(0)` | not in the brief | **3.14** | The same law at every hour |
| Snow ground colour at day = 1 (`groundHalfAlbedo`) | .41 .43 .46 | **.165 .175 .185** | Must be the light leaving the snow, not half its albedo |
| Snow ground colour at day = 0 | not in the brief | **0.86 × fill sky colour** | Snow returns what the sky gives it |
| Asphalt half-albedo | .025 | unchanged, no longer reached | Snow lies all year |

Why π: a hemisphere light of intensity π gives a matte surface the radiance albedo × mean surrounding air. Without direct sun, stone then cannot outshine the average air around it, so law 1 is built into the fill.

### 3.6 Deliberately untouched

`SITE`, `TIME`, `BLEND` (−8, −7, −4, +10), `ARRIVAL`, `DETERMINISTIC_SEED`, `SKY_RESERVATION`, solar and lunar positions, the `AgXToneMapping` and `SRGBColorSpace` choices, and the frozen interior weights of `docs/design-sky-time.md` section 8. Nothing here adds a fourth weight.

## 4. Why the sun drops to 0.7

The rule: the brightest stone in full sun must stay below the darkest air it can be seen against.

- The brightest stone is the dressing `8f8b80`, linear Y = 0.259. The wall `3d4a45` has Y = 0.063 and frost `b9c4c8` has Y = 0.540.
- Matte radiance is albedo × irradiance / π. This assumes three.js r155 or later light units.
- At the start values (sun 2.2, fill gain still 4.5), a dressing at equinox noon reaches about 0.25 against air of 0.20. Stone would be 1.2 times brighter than air, so the first law would fail at noon.
- With the values above, the noon irradiance is 0.58 from the sun plus 0.58 from the fill. The dressing reaches 0.096, below both the horizon (0.316) and the zenith (0.115).

Frost and snow are not stone. They may be brighter than the lid.

Vertical shade irradiance E_v is the target that governs if the unseen fill code combines its constants differently:

| Time | E_v in shade (Y) | Direct sun on the south facade (Y) |
| --- | --- | --- |
| Noon | 0.58 ± 0.05 | 0.58 |
| Dusk | 0.26 ± 0.03 | 0 |
| Night | 0.095 ± 0.01, without lamps or window warmth | 0 |
| White night | 0.26 ± 0.03 | 0 |

At night the hemisphere supplies about 0.064. The remaining 0.03 comes from the square's existing night fill, whose gain S1 sets to meet the target. **S1 record (`3b-night`):** `MESOPIC_A` = 0.45 in `src/sky/night.ts` (was 3.0); measured night E_v = 0.0637 + 0.0348, R = 0.317 at d_y = 0.10 and 0.574 at d_y = 0.573, with no night fill add at white night.

## 5. Haze

Use one `THREE.FogExp2` on the existing scene. It adds no pass, draw call, texture or custom material; the cost is a few arithmetic operations per lit pixel.

### 5.1 Colour and density

| Time | Colour (scene-linear, = horizon) | Density per metre | Haze share at 60 m | at 230 m | at 500 m |
| --- | --- | --- | --- | --- | --- |
| Noon | .300 .320 .320 | **.0023** | 2 % | 24 % | 73 % |
| Dusk | .105 .112 .112 | **.0026** | 2 % | 30 % | 82 % |
| Night | .018 .027 .042 | **.0028** | 3 % | 34 % | 86 % |
| White night | .105 .112 .112 | **.0018** | 1 % | 16 % | 56 % |

Haze share is f = 1 − exp(−(density × view depth)²).

Dusk draws the haze up. In the white night the cold has dropped it onto the snow, so the air is at its clearest when the palace is at its blackest. Night is the thickest.

Density between the four times is a pure function of elevation:

- a = S((h + 18) / 11); e = S((h + 6.5) / 2.5), the ember weight; b = `sample.lightmaps.day`
- density = mix(mix(mix(.0028, .0018, a), .0026, e), .0023, b)

### 5.2 Where haze meets the horizon

The transition lives in the sky dome's existing vertical ramp, not in a new band. At eye level the dome is 99.6 % `horizonRgb`, so haze that ends in `horizonRgb` closes the seam.

**Tone-mapping trap.** In the stock three.js material shaders I know, fog is mixed after tone mapping and output encoding, and the fog colour is not tone mapped. Setting it to raw `horizonRgb` would then leave a visible step against the AgX-mapped dome. S1 checks the chunk order in the installed version and follows one branch:

- **Fog after tone mapping (expected):** set `scene.fog.color` to AgX(`horizonRgb` × exposure) as display-linear RGB, using a small pure function that mirrors the installed AgX chunk.
- **Fog before tone mapping:** set `scene.fog.color` to `horizonRgb`.

Either way the binding result is the same: a fully hazed pixel matches the dome at d_y = 0, away from the glow, within 2/255 per channel.

**Under the glow the seam stays, on purpose.** Haze has one colour and does not follow the glow. Toward the west at dusk and the north at white night, the far snow therefore ends in a dark line against brighter sky. Everywhere else the land dissolves. It also means that even fully hazed stone stays darker than the glow behind it.

**Ground edge.** For the seam to close within 2/255, the snow must reach at least this view depth: noon 550 m, dusk 570 m, night 440 m, white night 825 m. If the ground ends sooner, extend the outer vertices of the existing ground mesh. Do not raise the density.

### 5.3 Behaviour

- **Distance:** almost nothing within 60 m, so near stone keeps its full contrast. The palace emerges as the visitor walks.
- **Camera height:** no height term. Height fog would need patches in every material, and the dome already carries the vertical story.
- **Turning:** fog uses view depth, not true distance, so objects at the frame edge are slightly clearer. Accepted.
- **Indoors:** density is 0, switched at the existing room-entry flip. Create the fog once before the first compile and never set it to `null`, because that would recompile programs.
- **Dome:** never fogged.
- **Additive materials** (window lattice glow, spills, future flame halos): set `fog = false`, otherwise they add the haze colour as light.
- **Custom exterior shaders:** S1 lists any that skip the fog chunks and adds the chunks to those existing materials. No new material is created.

## 6. Expected image values

Calculated by hand on the neutral axis: AgX, matte stone, facade at 230 m, fog mixed after tone mapping. Expect about ±3 codes. These are predictions, not measurements.

| Time | Air above roofline | Dressing | Wall |
| --- | --- | --- | --- |
| Noon | 142 | 102 | 62 |
| Dusk | 79 | 40 | 26 |
| Night | 26 | 12 | 10 |
| White night | 101 | 30 | 14 |

## 7. Checks: stone darker than air

Each time has one check with two readings. Both must pass.

**Reading A, node test, no haze.** R = Y(dressing) / Y(air).

- Y(dressing) = 0.259 × (E_v + sun intensity × Y(sun colour) × cos h) / π, for the south facade. Omit the sun term when h ≤ 0.
- Y(air) is the dome formula at d_y = 0.10, along the azimuth from the rail start to the palace centre, glow included.

**Reading B, capture.** Camera at (−24, 1.7, 230) looking at (0, 11, 0), lamps and window glow off. Take the median luma, 0.2126 R + 0.7152 G + 0.0722 B on 8-bit sRGB values, of two 9 × 9 pixel patches: one on the brightest unfrosted dressing, one in the sky with its lower edge 8 px above the roofline directly over it. Gap = air − dressing.

| Time | R expected | **R must be** | Gap expected | **Gap must be** |
| --- | --- | --- | --- | --- |
| Noon | 0.31 | **≤ 0.40** | 40 | **≥ 25** |
| Dusk | 0.20 | **≤ 0.30** | 39 | **≥ 25** |
| Night | 0.32 | **≤ 0.45** | 14 | **≥ 8** |
| White night | 0.11 | **≤ 0.20** | 71 | **≥ 45** |

Supporting checks:

1. **Noon guards:** December noon (expected R 0.36) and June noon (expected 0.26) also stay ≤ 0.40.
2. **Looking up:** with d_y = 0.573 (about 35° up, 30 m from the wall), R ≤ 0.70 at all four times. Expected: 0.54, 0.42, 0.58, 0.42.
3. **No flat black:** in the night capture, a 64 × 64 px patch of facade containing wall and dressing has a 95th minus 5th percentile luma of at least 2, and a median of at least 5.
4. **No warm daylight:** R/B ≤ 1.05 for `SUN_COLOR` and `SUN_LOW_RGB`; `paleHorizon` R/B ≤ 1.0.
5. **Seam:** the 2/255 match in section 5.2, tested away from the glow at all four times.
6. **Smoothness:** over a one-minute step, density changes by no more than .0001 at any elevation.

Known limit: in December, looking more than about 60° up, a sunlit dressing can slightly exceed the lid. The law is claimed there only up to 45° (expected R 0.83).

## 8. Boundaries

- **`look-stone`:** owns all stone and frost colours. If the brightest stone rises above linear Y = 0.30, the checks in section 7 must be rerun.
- **`look-ice`:** owns ice and snow surfaces. This document assumes a snow albedo of about 0.86.
- **`look-lamp`:** owns flame, lamps, window glow, spills and the warm part of the night ground fill. Its warmth should stay local. If it warms the whole facade, law 2 is lost.
- **`look-rooms`:** owns interiors. It inherits `EXPOSURE.high` = 0.8 and unchanged blend weights.
- **`look-chrome` and `look-words`:** no dependency.

No later head has to land before these values can be coded.

## 9. Notes for S1

- Values live in `src/content/look.ts` (decision 10). `PALETTE`, `EXPOSURE`, `SUN_COLOR`, `DAYLIGHT_SUN_INTENSITY_MAX` and the other existing exports keep their names and read from it.
- New entries: `paleHorizon`, night horizon factor 3, ember ramp (−6.5, −4), and four haze densities.
- In `src/main.ts`, touch only scene creation (create the fog), `applyEpoch` (write its colour and density) and the room-entry flip (density 0).
- The glow colour must reach the sky shader as a uniform. If it is currently a constant, change it inside that same material.
- Day, dusk and night goldens will all change. Re-baseline them on purpose; the old "night is bit-identical" promise ends here.
- Not visible in the brief, so confirm before coding: the body of `fillIntensity`, `snowBounceGround`, the night fill gain, the moon's contribution at white night, the installed three.js version, the facade's exact depth and the ground's extent. Where one of these disagrees with an assumption here, the E_v targets and the section 7 checks decide.
- If tuning is needed, move in this order: fill, then sun maximum, then haze density. Move the palette last, because the haze and fill are built from it.