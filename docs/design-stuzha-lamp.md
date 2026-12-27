# STUZHA: the lampada and the night windows

Look document for head `look-lamp`. It covers every warm thing in the world: one lamp per room, the moment it is lit, and the few lit windows of the palace at night. Slices S1 (windows) and S3 to S5 (lamps) build from it.

Items marked **(assumed)** were not visible in the material this was written from. The slice measures them before it builds.

## 0. The decisions

1. **Three lamps in total, one per room.** The square has none.
2. The lamp is called **«Полынья» / the Polynya**, after the patch of open water that never freezes in a river of ice.
3. It lights when the visitor comes to rest at **G1**, **J3** or **M3**. It stays lit for the rest of the visit.
4. **No light is added, shadow-casting or otherwise.** The flame is emissive. Its spill is a gain layer that brightens what is already drawn.
5. At night **6 % of palace windows are lit**: 4.5 % dim, 1.5 % bright, 94 % dark. The HQ building across the square has none.
6. The warm hemisphere ground fill goes to **zero**. It cannot be local, so it cannot obey law 2.
7. With reduced motion the lamp still waits, then lights in a single cut.

## 1. What fire does here

Winter owns the palace. A flame does not push it back; it holds a circle a few metres wide. The visitor should be able to count the flames, and should remember where each one was.

| Time | Facade | Lampada, once lit |
| --- | --- | --- |
| Noon | No lit window | A small clear flame; almost no spill |
| Dusk | Windows rise with the existing night weight | Flame plus a visible pool |
| Night | About one window in seventeen is lit | The strongest warm thing in the room; full pool |
| White night | No lit window; the night weight is 0 | Follows the room's own blend, which is dusk; the only warmth in the world |

How the four look laws bind warm light:

1. **Stone darker than air.** Warm light on stone stays inside a spill shape with a hard outer limit. The facade as a whole never brightens.
2. **Warmth only from flame.** Every warm pixel has a visible flame or lit window beside it. If a source is out, its warmth is out too.
3. **Small visitor, tall frame.** The lamps are small and hang low on long cords. The height above them stays dark.
4. **Darkness keeps detail.** Spill multiplies existing detail, so it reveals carving and never lays orange haze over it.

**Why so few.** With 66 % of the windows lit, as today, the palace looks inhabited. At 6 % it looks as though someone may still be inside. Indoors a second lamp would halve the first, because the visitor would start looking for the third.

## 2. The lampada

### 2.1 Shape

A hanging oil lamp, built from top to bottom as follows:

- one thin cord from the ceiling, ending in a small eight-sided hub;
- three beaded chains spreading from the hub to a flat bronze ring;
- a glass cup sitting in the ring, its rim level with the ring's upper face;
- a flame standing on the oil at the rim, visible above the glass from below;
- a blunt metal drop under the cup.

The ring is the signature. It is wide and plain, like the cut edge of a hole in river ice, with the light in the middle. It carries no cross, lettering, figure or crest.

All proportions follow the glass diameter D:

| Part | Rule |
| --- | --- |
| Ring outer diameter | 1.45 D |
| Ring section | 0.10 D high, 0.12 D wide |
| Rim to hub | 2.2 D |
| Drop below the cup | 0.5 D |
| Flame height / width | 0.40 D / 0.18 D |
| Flame foot | 0.02 m below the rim |

### 2.2 One family, three lamps

| | Gallery of Snuffed Candles | River Stair | Hall of Rimed Faces |
| --- | --- | --- | --- |
| True room | Rastrelli Gallery | Jordan Staircase | Military Gallery of 1812 |
| Glass form | Low round bowl, 12 sides | Tall tulip, 12 sides | Straight cup, 6 flat facets |
| Glass diameter D | 0.18 m | 0.28 m | 0.22 m |
| Glass height | 0.16 m | 0.36 m | 0.22 m |
| Ring diameter | 0.26 m | 0.41 m | 0.32 m |
| Flame height | 0.07 m | 0.11 m | 0.09 m |
| Body, drop tip to hub | 0.65 m | 1.12 m | 0.81 m |
| Cord thickness | 0.014 m | 0.020 m | 0.018 m |
| Glass colour when lit | Honey `c8822e` | Ruby `a8281c` | Straw `d9a45a` |
| Glass albedo when unlit | `3a2a14` | `2e1210` | `3c3020` |

The gallery lamp is modest because it teaches the idea. The stair lamp is the largest because its room is 20 m tall. The hall lamp is faceted and pale so that its light looks cleaner on faces.

### 2.3 Material values

| Part | Albedo | Metalness | Roughness | Emission at full flame |
| --- | --- | --- | --- | --- |
| Metal, chains, cord | `7a6230` | 0.75 | 0.42 | 0 |
| Glass | Unlit albedo above | 0 | 0.25 | Glass colour × ratio × 6.0 |
| Flame | `000000` | 0 | 1 | `ffb45e` × 6.0 |

Glass ratio: honey 0.50, ruby 1.00, straw 0.35. These give glass luminance of about 0.85, 0.59 and 0.88 against 3.28 for the flame, so the flame is always at least 3.7 times brighter than its glass.

`FLAME_HEX = ffb45e` keeps the starting value from decision 4. In linear channels it is `[1, 0.456, 0.112]`. AgX will pale the core by itself; no white core is modelled.

**One material, one draw.** All parts share one stock `MeshStandardMaterial` with vertex colours. A 4 × 1 generated texture used as `emissiveMap`, and a second used for metalness and roughness, tell metal, glass and flame apart by UV. Both use nearest filtering. The emissive map is marked sRGB; the other is linear. There is no shader patch.

The material uses the room's existing dusk probe. Its probe strength follows the room weights: day 1.0, dusk 0.7, night 0.35. An unlit lamp must still show a metal edge at night.

### 2.4 Position and stop

Positions are the centre of the flame.

| Room | Lights at | Flame position | Distance from stop | Lowest point above eye |
| --- | --- | --- | --- | --- |
| Gallery | **G1** | `[30, 2.85, 73]` | 6.0 m | 0.88 m |
| Stair | **J3** | `[88.5, 13.6, -76]` | 10.9 m | 1.36 m |
| Hall | **M3** | `[86.25, 13.2, 7]` | 7.0 m | 1.20 m |

Distances are horizontal. The cord runs straight up to the measured ceiling at that x and z **(assumed: solid ceiling there)**. If it would end in a lantern opening or on a painted figure, move the lamp up to 1 m along the room's axis and recompute the tables below.

**Gallery: G1.** The lamp hangs on the long axis and is seen dark from the moment the visitor turns into the gallery. G1 is the middle of the walk. Lighting it there shows the rule early, with half the room still ahead.

**Stair: J3.** This is the first stop at the top of the climb. The lower stops stay cold, so the climb has a purpose. The lamp hangs below and to the side of the great dark chandelier and leads to the east portal.

**Hall: M3.** The hall has a strong axis and nothing hanging on it. The lamp fills that place and is visible from the first stop, 45 m away. At M3 it lights the portraits on both sides.

### 2.5 What each stop sees

Offset is the horizontal angle between the lamp and the stop's subject. Occlusion by columns and balustrades is not known and must be checked.

| Stop | Distance | Up | Offset | Read |
| --- | --- | --- | --- | --- |
| G0, G0b | – | – | over 40° | Not seen |
| Gj | 28.4 m | 2.3° | 0° | A small dark drop on the axis |
| Gjb | 17.2 m | 3.8° | 0° | Ring and chains become clear |
| **G1** | 6.0 m | 10.9° | 0° | The lighting |
| G2 | 10.5 m, behind | – | – | Not seen; the visitor has walked under it |
| J0, J1 | – | – | over 50° | Not seen; the stair is cold |
| J1b | 21.5 m | 17.8° | 29° | At the frame edge or by turning |
| J2 | 21.2 m | 18.0° | 8° | A small shape below the chandelier |
| J2b | 15.8 m | 15.9° | 30° | At the frame edge or by turning |
| **J3** | 10.9 m | 9.9° | 3° | The lighting |
| J4 | 6.5 m | 16.3° | 3° | Close view, with the portal behind |
| M0 | 45.0 m | 2.0° | 0° | A point on the axis |
| M1 | 32.0 m | 2.8° | 0° | A dark drop |
| M2 | 19.5 m | 4.5° | 10° | A clear shape beside the doors |
| **M3** | 7.0 m | 12.5° | 19° | The lighting; faces appear at the sides |
| M3b | 1.0 m | overhead | – | Out of frame; its light is on the walls |
| M4 | 5.5 m, behind | – | – | Not seen |

On a narrow phone the 19° offset at M3 may put the lamp outside the frame. The stop allows 90° of turning, and the wall spill gives a cue. S7 decides whether the phone framing needs its own subject.

## 3. The spill

An emissive lamp alone would look pasted in. The usual answer is a point light, which would add per-pixel cost to every lit surface and change the rooms' light contract. The spill avoids both.

**Mechanism.** One merged mesh per room lies just in front of the surfaces near the lamp. It uses a stock `MeshBasicMaterial` with vertex colours and custom blending:

- source factor `DstColorFactor`, destination factor `OneFactor`, add;
- alpha source `ZeroFactor`, alpha destination `OneFactor`;
- `transparent` on, `depthTest` on, `depthWrite` off, `fog` off, `toneMapped` off, polygon offset −1 / −1.

The result is `picture × (1 + spill)`. Dark carving becomes readable carving, and black stays black. This relies on the room being drawn straight to the canvas, as it is while bloom remains unwired.

**Strength.** The peak vertex colour is linear `FLAME_HEX × 0.70`. At night this multiplies the displayed channels by about 1.85 / 1.60 / 1.31.

**Falloff.** For lamp distance h from the surface, offset r and radius R:

`g = (1 + (r/h)²)^-1.5 × (1 − (r/R)²)²`, and 0 at r ≥ R.

On the wall patches, r/R is the elliptical distance, 1 at the middle of each patch edge.

**Hour.** The spill is multiplied by `0.04 × wDay + 0.40 × wDusk + 1.00 × wNight`, using the room's existing weights. The flame itself does not change with the hour.

| Room | Surfaces | Size | What it gives |
| --- | --- | --- | --- |
| Gallery | Floor under the lamp | R 2.4 m | A pool to walk through |
| Stair | Upper landing floor under the lamp | R 3.2 m | The way to the portal |
| Hall | Floor, and one patch on each long wall at z 7 | Floor R 2.4 m; patches 3.6 m wide, 3.2 m high, centred at y 13.2 | The nearest faces |

Floor stand-off is 6 mm. Wall patches sit 20 mm in front of the deepest portrait frame. If that puts them more than 0.25 m from the wall **(assumed not)**, use separate patches over the portrait faces only.

The spill must stop at the edge of the floor it lies on. It may not hang over the stairwell or cross a wall.

## 4. The lighting moment

### 4.1 Sequence

The clock starts when the camera has come to rest at the lamp's stop. Passing through does not count.

1. **Stillness.** Nothing happens. The visitor sees the dark lamp.
2. **Catch.** The flame goes from 0 to 0.35 in 0.18 s.
3. **Hesitation.** It sinks once, to 0.22.
4. **Rise.** It climbs to 1 on an ease-out curve. The glass follows the same value.
5. **Spill.** The pool starts with the rise and takes longer to settle.

| Room | Stillness | Catch | Hesitation | Flame rise | Spill rise | Complete at |
| --- | --- | --- | --- | --- | --- | --- |
| Gallery | 0.6 s | 0.18 s | 0.22 s | 1.2 s | 1.6 s | **2.6 s** |
| Stair | 1.0 s | 0.18 s | 0.32 s | 1.8 s | 2.5 s | **4.0 s** |
| Hall | 0.8 s | 0.18 s | 0.22 s | 1.2 s | 3.6 s | **4.8 s** |

The stair waits longest because the visitor has just climbed. In the hall the flame is quick and the walls are slow, so the faces arrive after the light does.

After that the flame is still. There is no flicker, sway, smoke or spark. Still air is part of the cold, and a still scene needs no further frames.

The moment never blocks input, moves the camera or shows a message. No sound is specified.

### 4.2 Reduced motion

With `prefers-reduced-motion: reduce`:

- wait 0.6 s after arrival in every room;
- set flame, glass and spill to full in one frame;
- no catch, hesitation or ramp.

The wait stays because without it the visitor would never see the lamp dark, and the cause would be lost. A cut is chosen over a fade because it leaves no slow change to track, and the lit area is small and soft-edged. If the preference changes during a ramp, the lamp jumps to full.

### 4.3 Persistence

- A lamp becomes **lit** at the start of the catch. If the visitor leaves before that, nothing is recorded and the wait restarts next time.
- If the visitor leaves after it, the lamp is complete when next seen.
- A lit lamp stays lit across stops and rooms for the whole visit. On return it is lit from the first frame, with no replay.
- The state lives in memory, outside the room meshes, so unloading a room does not lose it.
- Reloading the page starts dark. Nothing is written to storage: when the visitor goes, winter takes the rooms back.
- Opening the site directly at a lamp's stop counts as arrival.
- There is no counter, map or completion screen.

**Deterministic captures (`det=1`).** The lamp has no clock. It is fully lit if the captured stop is the lamp's stop or comes later in that room's route, and unlit otherwise.

### 4.4 Why nothing recompiles

The light count never changes. Lighting the lamp changes only `emissiveIntensity`, the spill's colour multiplier and an index draw range. Flame triangles are last in the index, so an unlit lamp simply does not draw them. Both materials are compiled with the room, before the first arrival.

## 5. Night windows

### 5.1 Share

| Level | Now | STUZHA | At the 1,900-pane worst case |
| --- | --- | --- | --- |
| Dark | 34 % | **94 %** | about 1,786 |
| Dim | 41 % | **4.5 %** | about 85 |
| Bright | 25 % | **1.5 %** | about 29 |
| **Lit in total** | 66 % | **6 %** | **about 114** |

Set `LEVEL_SPLIT = { dark: 0.94, dim: 0.045, bright: 0.015 }`.

The share is the same all year. The season acts only through `wNight`, as now: none on a June white night, all 6 % in deep December night. Windows do not switch on one by one and do not flicker.

These windows belong to rooms the visitor cannot enter. This replaces the reading in DEC-019 that they show the visited rooms' chandeliers from outside.

### 5.2 Rhythm

The target is loose scatter: mostly single windows, a few pairs, long dark stretches. It should not form a row, a pattern or an even sprinkle.

**The current hash cannot do this at a low share.** In FNV-1a, changing only the last character moves the result by about 1/256 per step. If window ids end in a running digit **(assumed)**, neighbours receive nearly equal values, and a 6 % band could light whole runs of up to ten.

The fix is a final mixing step used only for choosing levels:

- keep `hashKey` and `unitHash` unchanged, with their tests;
- add `nightUnit(id)`: hash `NIGHT_SALT + id`, then apply the 32-bit finaliser: xor-shift 16, multiply `0x85ebca6b`, xor-shift 13, multiply `0xc2b2ae35`, xor-shift 16, all with `Math.imul` and `>>> 0`;
- make `levelOf` read `nightUnit`;
- start with `NIGHT_SALT = 'stuzha:'`. If the scatter is poor in the sitting, change the salt, not the share.

### 5.3 HQ building

Bind every HQ window quad to the existing `dark` material. All three levels share one daytime albedo, so day frames do not change. The building behind the visitor stays dark, and the palace is the only place with a sign of life.

### 5.4 Tint and brightness

| Value | Now | STUZHA |
| --- | --- | --- |
| `WINDOW_WARM_LINEAR` | `[1, 0.58, 0.24]` (`ffc886`) | `[1, 0.456, 0.112]` (`ffb45e`) |
| `PEAK_EMISSIVE_INTENSITY` | 2.5 | 2.5, unchanged |
| `DIM_GAIN` | 0.35 | 0.35, unchanged |
| Bright pane luminance | 1.61 | 1.37 |
| Dim pane luminance | 0.56 | 0.48 |
| Mean warm emission of all panes | 0.635 | 0.042, about 7 % of now |

Windows and lampadas share one colour, read from `FLAME_HEX`. A bright window has less than half the lamp flame's luminance, because it is seen through a cold room and dirty glass.

### 5.5 Ground fill off

Add `GROUND_WARM_SHARE = 0`, and have the host pass `wNight × GROUND_WARM_SHARE` to `warmGround`. The function stays as it is and returns the current colour exactly.

The hemisphere light reaches every downward-facing surface on the facade. Even a small warm share would tint all the stone from no visible source. The cold ground value from `look-light` remains.

### 5.6 Window spill

Near-wall detail at night comes from the bright windows only. Each receives a frame-shaped gain layer, using the material rules of section 3:

- one `InstancedMesh`, 16 triangles per window: a 3 × 3 grid without its centre;
- it covers the surround to 0.35 m beyond the opening on each side;
- colour is linear `FLAME_HEX × 0.70` at the opening and 0 at the outer edge, multiplied by `wNight`;
- it sits 20 mm in front of the surround's deepest moulding, measured from the part's bounds;
- at most 40 windows. If more are bright, keep those with the lowest `nightUnit`;
- it is hidden at `wNight = 0`, joins the palace group, and follows the lattice's presentation fade.

Dim windows get no spill. No warm pool is placed on the snow.

### 5.7 What stays

The three-level lattice, its geometry and three draws, the pane stand-off, `wNight` and its source, the rule that nothing shows at weight 0, all day pane values and the sky tint are unchanged. The share, tint, HQ binding and ground fill amend DEC-019, so S1 records them in a new decision entry.

## 6. Existing fixtures and baked light

The lampada works only if it is not competing. `look-rooms` owns the room fixtures and makes the final call. This document recommends that they are all **out, at every hour**: 14 sconces in the gallery, the chandelier and 10 sconces on the stair, 26 torchères in the hall. Their geometry stays; only their emission goes to 0.

The baked `nightChandeliers` state is the difficulty. It contains warm light from those fixtures. If they are out but that light remains, warmth has no source and law 2 breaks. `look-rooms` must therefore treat both together.

Whatever method it chooses, these conditions protect the lamp:

- outside the spill, the mean linear red-to-blue ratio of neutral stone at night is at most 1.15;
- if any fixture keeps emission, its luminance is at most 25 % of the lamp flame's, or 0.82;
- the three weights, their blend and the lightmap files are not changed for the lamp's sake.

The lamp is not baked into any state. It needs no fourth state and no new lightmap.

## 7. Budgets

| Item | Ceiling per room | Expected |
| --- | --- | --- |
| Lamp mesh | 600 tris, 1 draw | About 490 tris |
| Spill mesh | 300 tris, 1 draw | About 120; hall about 264 |
| **Together** | **900 tris, 2 draws** | |
| Materials | 2 stock, 0 custom | |
| Lights | 0 | |
| Textures | Two 4 × 1 generated maps | 32 bytes of pixels |
| Downloaded assets | 0 | |

| Room | Draw limit | Note |
| --- | --- | --- |
| Gallery | 25 | Current use to be measured |
| Stair | 60 | Current use to be measured |
| Hall | 19 | Last measured at 17, so two draws **fill the room**; `look-rooms` has none left here unless it merges something |

An unlit lamp costs one draw, because its spill mesh is hidden.

| Square | Tris | Draws |
| --- | --- | --- |
| Left by `look-ice` | about 1,710 | 8 |
| Window spill, ceiling | 640 | 1 |
| **Left for later work** | **about 1,070** | **7** |

**JavaScript, gzip ceilings.** S1: 500 B. S3: 2,000 B, carrying the shared lamp code. S4 and S5: 250 B each for data. All fit the reservations in decision 17. If the hall's wall patches push S5 over, S5 may use up to 500 B.

**Without JavaScript or WebGL** there is no lamp. Nothing else depends on it.

If a device tier must save work, remove the spill first. Never remove the lamp.

## 8. Where it goes

1. **`src/content/look.ts`, flame block:** `FLAME_HEX`, lamp emission 6.0, glass colours and ratios, spill peak 0.70, hour factors, window split, `GROUND_WARM_SHARE`, `NIGHT_SALT`. Existing exports keep their names and read from here.
2. **A new pure module for the lamp:** the room table, timing curve, lit state and spill falloff. It uses no three.js, takes time as an argument, and can be tested in node.
3. **A new builder module:** makes the lamp and spill from one room row. It enforces the triangle ceilings at build.
4. **`night-facade.ts` and `night-lattice.ts`:** section 5 only.
5. **`src/main.ts`:** named regions only: mount per room, report arrival, pass weights and the reduced-motion preference.

Order: S1 ships the windows. S3 ships the lamp code with the gallery row. S4 and S5 each add a row and tune it. St George's Hall in S6 may have one lamp of the same family; it is not designed here.

## 9. Checks

### 9.1 Node tests

1. `LEVEL_SPLIT` sums to 1, and lit share is 0.06.
2. On the real placement ids, the lit share is between 4 % and 8 %.
3. No horizontal run of more than three lit windows on one storey.
4. Ids that differ only in the last digit do not all fall in one narrow band of `nightUnit`.
5. `warmGround` with weight 0 returns its input exactly.
6. All HQ window quads use the dark material.
7. Flame value is 0 before the catch, 0.35 at its end, 0.22 after the hesitation, and 1 at the end of the rise. Spill is 1 at the "complete at" time.
8. With reduced motion, the value is only ever 0 or 1 and changes 0.6 s after arrival.
9. Leaving during the stillness records nothing. Leaving after the catch records lit. A lit lamp never returns to unlit.
10. Each lamp lies inside its room bounds, and its lowest point is at least 0.8 m above the eye height of the route beneath it.
11. Distances and angles in 2.5 recompute from the contracts within 0.1 m and 0.5°.
12. Spill is 0 at and beyond its outer edge.

### 9.2 Instrument checks

1. Count of lights in the scene is the same before and after lighting. No new light casts shadows.
2. Compiled program count does not change during the moment.
3. Each lit room gains exactly 2 draws, at most 900 triangles, and stays within its contract. The hall is at most 19.
4. Square: the window spill adds 1 draw and at most 640 triangles at night, and 0 at weight 0.
5. At noon and white night the facade contains no warm emission.
6. At night, facade stone more than 0.35 m from a bright opening is identical with window spill on and off.
7. Rendering stops being requested once the moment has settled.
8. No console errors on room unload and return, and the lamp is still lit.
9. Frame time during the moment stays at the display's refresh limit on the 2017 MacBook.

### 9.3 Only the sitting can judge

- Whether 6 % feels like a held breath or simply an empty building. Allowed range: 4 to 8 %.
- Whether the dark lamp is noticed from Gj, J2 and M1 before it is lit.
- Whether the hesitation reads as a wick catching or as a fault. If it looks like a fault, remove it and keep the total time.
- Whether the ruby glass on the stair is too dark beside its flame.
- Whether faces in the hall emerge or merely get brighter.
- Whether the reduced-motion cut feels deliberate.
- Whether the lamp is hidden by columns or balustrades from the stops in 2.5.

## 10. Boundaries and handover

| Head | What it gets from here |
| --- | --- |
| `look-rooms` | Three lamp positions to keep clear within 0.5 m; the fixture recommendation and conditions in section 6; the hall's draw count is full. Floor ice under a lamp must be flat within the spill radius, or the spill mesh must follow its surface |
| `look-ice` | One draw and up to 640 triangles taken from the square's remainder. Ice is not lit specially. Any icicle in front of a bright window is brightened only where the spill lies in front of it |
| `look-stone` | No stone value changes. Tarnished gold and granite wake only inside a spill; elsewhere they stay asleep |
| `look-light` | No sky, sun, exposure or haze change. The warm part of the night ground fill is zero, so its cold ground value stands alone |
| `look-chrome` | No control, counter or indicator for lamps. The lit colour should not be used as an interface accent |
| `look-words` | The name «Полынья» / the Polynya, if it wants to use it. The lamp needs no caption to work |

Out of scope: bloom, halos, smoke, flicker, carried light, lamps on the square, floodlights, sound, saved progress, and any link between lit lamps and facade windows.
