# STUZHA: ice

Head `look-ice`. Status: design, ready for slice S2. No source code is changed here.

Conventions: Y is linear luminance. Hex values are sRGB; bracketed triples are linear. Axes follow the scene: +z is south, toward the square; +x is east; the river is behind the palace, at −z. "West to east" means ascending x. "Tris" are triangles. Pixel sizes use the measured 0.19 m per pixel at 230 m (S0), which gives about 0.10 m per pixel at 124 m (S1). Items marked **(assumed)** are inferred and must be confirmed by S2 before values are frozen.

## 1. What the ice does

The palace was built in horizontals: cornice over cornice, a long balustrade, a flat roofline. Winter answers in verticals. Ice stands on the roof where vases stood, hangs from the crown of the wall, and runs down between the columns. No stone is changed. From the far end of the square the building has a Gothic outline over a Baroque body.

The ice came from the river, over the roof, on a wind that has not stopped. So it is lopsided: heavy at the west end, thinning to the east, with a clear stretch in the middle. The bare stretches matter as much as the ice. An even fringe along the whole palace would look like a holiday decoration.

| Time | Ice against the air | Ice against the wall |
| --- | --- | --- |
| Noon | Spires are grey cut-outs, darker than the sky | Fangs and ribs are clearly paler than the wall; an occasional facet catches the sun |
| Dusk | Spires join the palace as one dark outline | Pale rib edges stay after the wall has sunk |
| Night | Only the outline of the spires remains | Faint cold vertical strokes; no glow |
| White night | The signature image: a black comb of spires, uneven, on a bone sky | A thin pale drawing on a black palace |

How the four look laws bind ice:

1. **Stone darker than air.** Ice obeys it too. The order at every time is air, then ice, then wall. Ice never shines brighter than the sky behind it.
2. **Warmth only from flame.** Ice has no warm component, no emission and no glow of its own. Near a lamp it may answer with a warm facet, because the light is warm.
3. **Small visitor, tall frame.** The large ice is high up. Nothing at eye level competes with the visitor, except the foot of one frozen fall.
4. **Darkness keeps detail.** Rib edges and icicle roots carry the frost colour, so the vertical lines survive when the wall is nearly black.

## 2. The vocabulary: four parts

Five were allowed; four are used. The fifth place stays empty on purpose. Ice on the ground, on the lower cornice or on the windows was considered and refused (section 4).

| Part | Role | Attached to | Read from |
| --- | --- | --- | --- |
| `ice-spire` | Skyline | 10 of 24 `vase` placements | S0 and everywhere |
| `ice-fringe` | Fangs under the crown; teeth in two arches | Upper `cornice-run`; 2 of 3 `portal-arch` | S0 as texture, S1 as shape |
| `ice-rib` | Vertical strokes on the wall | Upper-tier `paired-column` and `corner-bunch` | S0 as lines, S1 as shape |
| `ice-crown` | One-sided ice on the column | Column capital and pedestal cornice | S0, S0b |

Skyline priority: `ice-spire` first, then the capital icicles of `ice-crown`. `ice-fringe` and `ice-rib` never break the skyline; they draw on the wall. The pedestal icicles are the only close-range detail.

All placement lists below are fixed tables. There is no randomness, hash, noise or clock. Each list indexes solver placements sorted by x ascending, starting at 0.

### 2.1 `ice-spire`

A pinnacle that has swallowed a roof vase. The vase stays in the kit and in the census, hidden inside. **The statues are never iced.** Human figures standing among spires, still recognisable, are what gives the roof its scale and its unease.

Shape, measured from the vase placement's base:

| Height | Radius | Note |
| --- | --- | --- |
| −0.05 m | 0.70 m | Closed base, sunk so no face is coplanar |
| 1.6 m | 0.80 m | Swell over the vase body |
| 2.8 m | 0.60 m | Clears the vase top (2.6 m) |
| Halfway from 2.8 m to the tip | 0.26 m | The long thin part |
| Tip | 0 | Offset 0.04 × height toward +x and 0.02 × height toward +z |

Five-sided, with each ring turned 12° from the one below so the edges do not run straight. Three side spikes stand in the skirt at 40°, 160° and 280°, 0.55 m from the axis: 2.0, 2.7 and 3.4 m tall, 0.45 m wide at the root, four-sided. The spire is faceted; it must not look turned on a lathe.

| Vase index | Height above vase base (m) | Group |
| --- | --- | --- |
| 0, 1, 2 | 8.0, 9.5, 6.5 | West cluster |
| 5, 6 | 7.0, 5.5 | Pair |
| 9 | 6.0 | Single |
| 10 to 13 | none | Centre, bare |
| 15 | 5.0 | Single |
| 19 | 5.5 | Lone spire over a bare cornice |
| 22, 23 | 6.0, 7.5 | East pair |

The rhythm is three, two, one, silence, one, one, two. The statue envelope is 6 m, so only some spires overtop the figures. The tallest is second from the west end, not at the corner, so the outline rises before it falls.

Guard: if a listed vase lies within the x extent of the `pediment` (27.2 m wide), drop that spire and do not replace it. The pediment is the palace's own peak and has no rival.

### 2.2 `ice-fringe`

Thick fangs, not fine icicles. A real 0.1 m icicle is half a pixel at S0 and would only shimmer, so nothing on the palace is under 0.30 m wide at the root.

**Cornice clusters.** A cluster hangs on the pier between two neighbouring window axes, so windows stay clear. Pier *p* lies between axis *p* and axis *p*+1 of the 62 axes. Each cluster has five fangs:

| Fang | Offset from pier centre (m) | Length ÷ leader length | Root width (m) |
| --- | --- | --- | --- |
| a | −0.62 | 0.35 | 0.30 |
| b | −0.28 | 0.70 | 0.42 |
| c (leader) | 0.05 | 1.00 | 0.50 |
| d | 0.36 | 0.55 | 0.38 |
| e | 0.64 | 0.28 | 0.30 |

Odd-numbered piers mirror the offsets. Each fang is three-sided with one middle ring at 40% of its length and 55% of its root width, then a long taper. The tip shifts 0.06 × length toward +x. The root is sunk 0.05 m into the underside of the crown, centred 0.15 m behind its outermost edge.

| Span | Piers | Leader lengths, west to east (m) |
| --- | --- | --- |
| A, west end | 0–8 | 3.2, 2.9, 3.1, 2.6, 2.8, 2.3, 2.5, 2.1, 2.0 |
| *bare* | 9–15 | |
| B | 16–21 | 2.0, 2.4, 2.8, 2.5, 2.2, 1.8 |
| *bare, centre* | 22–38 | |
| C | 39–42 | 1.8, 2.2, 2.0, 1.6 |
| *bare, the long calm* | 43–54 | |
| D, east end | 55–60 | 1.8, 2.0, 2.3, 2.1, 2.6, 2.4 |

That is 25 clusters on 61 piers, about two fifths of the wall. Three rules can only remove clusters:

- If the two axes belong to different facade sections, skip the pier.
- If the pier carries an `ice-rib`, the rib replaces the cluster.
- If the pier is narrower than 1.6 m between surrounds, scale the offsets to fit, never the root widths. The estimated pier is 1.7 m, from a 3.4 m axis pitch and a 1.7 m row-4 surround **(assumed)**.

**Portal teeth.** In the first and third `portal-arch`, seven teeth hang from the soffit, evenly spaced from 30° to 150° of the arch. Lengths west to east: 1.0, 1.5, 2.2, 1.7, 2.4, 1.3, 0.9 m; root widths 0.30 to 0.45 m, growing with length. They look like a gate stopped halfway. **The middle arch is bare**, because it is the way in **(assumed: the rail enters through the middle arch; if not, the bare arch is the one the rail uses)**. No tooth tip comes below 5.5 m.

### 2.3 `ice-rib`

Frozen meltwater running down the seam between column shafts. It turns a Baroque pair of columns into something close to a clustered pier.

**Hanging rib (8).** It starts at the underside of the upper cornice and tapers to a point. The section is two sharp ridges with a shallow valley between them; the outer edges are buried in the shafts. Root width is 0.70 m; the ridges stand 0.30 m in front of the shafts at the root and 0.15 m at half length. It ends above the order junction, so it never has to cross the lower cornice.

| Attached to (upper tier only) | Index | Length (m) |
| --- | --- | --- |
| `corner-bunch` | 1, 3 | 8.5, 7.0 |
| `paired-column` | 0, 1, 2, 4, 7, 9 | 6.5, 8.0, 5.0, 6.0, 4.5, 7.5 |

**The full fall (1).** On the westernmost `corner-bunch` stack, one rib runs from the upper cornice to the ground. It has three ridges, is 0.90 m wide at the top and 0.70 m at mid-height, and swells over the `order-junction` and lower cornice with 0.10 m of ice in front of them. Below 2.4 m it opens into a foot 2.4 m wide, standing 1.3 m in front of the shafts and sunk 0.05 m into the ground. This is the only place on the square where ice from above meets ice from below. There is one; a second would make it a motif.

The upper tier should give four `corner-bunch` and ten `paired-column` placements, half of the 8 and 20 in the census **(assumed)**. If the sorted tables differ, keep the counts and the west-heavy order, and record the new indices here.

### 2.4 `ice-crown`

The column takes ice on one side only, the side facing the river wind. Seen from S0, north-west is almost exactly the left edge of the column, so its outline is ragged on the left and clean on the right.

**Capital icicles (16).** They hang from the outer underside of the capital's top slab (capital top at 35.25 m), spread over a 210° arc centred on north-west (−x, −z). Lengths along the arc: 1.2, 1.6, 1.4, 2.3, 1.9, 3.0, 2.2, 3.6, 4.0, 2.6, 3.4, 2.0, 2.7, 1.5, 1.9, 1.2 m. Root widths are 0.30 to 0.45 m, growing with length. Five-sided, one middle ring.

**Pedestal icicles (18).** They hang under the pedestal cornice (top at 8.15 m): twelve on the west face, six on the north face, longest at the shared corner. Lengths are 0.4 to 1.4 m, root widths 0.10 to 0.22 m. Four-sided, one middle ring. These are the only fine icicles, because the rail passes within about 15 m of the column axis.

The shaft, drum, dome, angel and cross stay bare. The shaft is the longest clean line on the square, and ice on it would only blur it.

## 3. Visibility

| Element | Size (m) | At S0 (px) | At S1 (px) |
| --- | --- | --- | --- |
| Tallest spire | 9.5 × 1.6 | 50 × 8 | 93 × 16 |
| Shortest spire | 5.0 × 1.6 | 26 × 8 | 49 × 16 |
| Longest fang | 3.2 × 0.50 | 17 × 2.6 | 31 × 5 |
| Shortest fang | 0.45 × 0.30 | 2.4 × 1.6 | 4 × 3 |
| Longest hanging rib | 8.5 × 0.70 | 45 × 3.7 | 83 × 7 |

These are projections, not renders. The column is much closer to S0 than the palace is, at roughly 0.04 m per pixel, so a 4 m capital icicle is about 100 px long there. At the rail's closest pass, about 0.012 m per pixel, the thinnest pedestal icicle is about 8 px wide.

S0 is the view for the whole composition. At S1 the ends of the palace may leave the frame; what remains is span B, the single spires, the ribs and the portal teeth around the bare middle.

## 4. Growth rules

1. **Drip.** Hanging ice needs an overhang above it: the upper cornice, an arch soffit, the capital, the pedestal cornice.
2. **Wind.** It blows from the north-west. The west is heavier, tips bend toward +x, and the column is iced on that side only.
3. **Height.** Below the upper cornice, ice only gets thinner on its way down. The full fall is the one exception.
4. **River.** Ice standing up from the ground never rises above the 2.4 m high-water mark. On the facade this happens once, at the foot of the full fall. The rest of the mark belongs to `look-stone` as rime.
5. **One line of fringe.** The lower cornice stays bare along its whole length. Two fringes would make a gingerbread house.
6. **Ice does not cover what tells the story.** Windows, statues, the cartouche and the angel remain readable.

| Stays bare | Why |
| --- | --- |
| Pediment, cartouche, `giant-column`, piers 22–38 | The calm centre, and the way in |
| Piers 9–15 and 43–54 | Silence between groups |
| Lower `cornice-run`, `order-junction` (except at the full fall), `socle`, `ground-arch` | One fringe only; the wall foot belongs to rime |
| All `surround-*` parts and `sill` | Windows must read, and later may be lit |
| `statue`, `balustrade`, unlisted `vase` | Figures and rhythm |
| Risalit returns of the upper cornice | Seen edge-on; they keep their snow |
| Column shaft, angel, fence | Clean lines |
| HQ building | The city was snowed on; only the palace was taken |

### Fixed, not seasonal

Ice is static geometry. It has no morph, no weight and no per-frame write, and does not read `snowWeight`. It looks the same in June and December, which is the point of the June white night.

### The existing snow cap and HQ lip

- **Retained: the snow cap.** Its nine runs, profile, material and 1,000-triangle ceiling do not change. It is snow, so it is not counted among the ice parts.
- **Simplified in use.** With snow permanent, the cap receives `wSnow = 1` and stays at its full lip. Its morph and hide path become inactive. S2 leaves them in place; deleting them is optional cleanup and is not needed for this look.
- **Order at the crown.** From top to bottom: white snow, the dark cornice edge, then ice. The fringe starts under the cornice and must not touch the cap, so that dark line stays visible.
- **Retained: the HQ lip.** It stays as a snow strip in the same mesh, with the same wait for the HQ model. It gets no ice.
- **Season code.** The switch to permanent snow belongs to the slice that changes the season law. Ice does not depend on when that lands.

## 5. Material and colour

One stock `MeshStandardMaterial`, shared by all four parts: opaque, vertex colours on, flat shading on, white base colour, no texture, no emission, no transmission, fog on.

| Name | Value | Use |
| --- | --- | --- |
| `FROST_HEX` (from `look-stone`) | `0xb9c4c8`, Y ≈ 0.540 | Where ice meets stone, and along rib ridges |
| `ICE_BODY_HEX` (new) | `0x7c8e95`, [0.202, 0.271, 0.301], Y ≈ 0.258 | Everything else |
| `ICE_ROUGHNESS` (new) | 0.38 | A facet can catch the sun without acting as a mirror |
| `ICE_METALNESS` (new) | 0 | |

The body colour has almost the same luminance as the starting dressing colour (`8f8b80`, Y ≈ 0.259) but is colder. The fringe therefore reads as the stonework growing downward. It has about four times the luminance of the starting wall colour (`3d4a45`, Y ≈ 0.063), so strokes stay visible on the wall. If `look-stone` has moved the dressing, keep the ice body within ±0.03 Y of it.

Vertex colour rules:

- **Fangs, teeth and column icicles:** frost at the root ring, body from the middle ring to the tip.
- **Spires:** frost at the base ring only; body from the 1.6 m ring up, so the part against the sky stays dark.
- **Ribs:** frost on the ridges, body in the valley and at the buried edges. At the tip, body.
- **Foot of the full fall:** frost at and below 2.4 m, meeting the rimed wall.

Ice neither casts nor receives shadows. The snow term of the facade shader does not apply to it, because it uses its own material. **No custom material is needed:** the count stays at two of three. No light, environment map or screen pass is added.

If facets sparkle or crawl while the camera moves, raise the roughness to 0.55 before changing any shape.

## 6. Budget

Two merged static meshes: palace ice (spires, fringe, ribs) and column ice. Lengths vary, so merging is simpler than instancing and costs fewer draws.

### Full form

| Part | Pieces (ceiling) | Tris per piece | Design total | Ceiling | Draws | Shadow |
| --- | --- | --- | --- | --- | --- | --- |
| `ice-spire` | 10 | 50 (38 body and base, 12 side spikes) | 500 | 560 | shared | off |
| `ice-fringe` | 139 (125 fangs, 14 teeth) | 9 | 1,251 | 1,260 | shared | off |
| `ice-rib` | 9 (8 hanging, 1 full fall) | 28; full fall 108 | 332 | 360 | shared | off |
| `ice-crown` | 34 (16 capital, 18 pedestal) | 15; pedestal 12 | 456 | 480 | own | off |
| **Total** | **192** | | **2,539** | **2,660** | **+2** | **none** |

### T0 reduced form

T0 keeps the same groups, bare stretches, heights and leader lengths. It removes detail, not composition.

| Part | What stays | Tris per piece | Total |
| --- | --- | --- | --- |
| `ice-spire` | 6 spires at vases 0, 1, 5, 9, 19, 23; four-sided; no side spikes | 30 | 180 |
| `ice-fringe` | All clusters with fangs b, c, d only; 5 teeth per side arch (drop the first and last); no middle ring | 3 | 255 |
| `ice-rib` | Full fall with two ridges and five bands; 5 hanging ribs (`corner-bunch` 1, 3; `paired-column` 1, 4, 9) with one ridge and two bands plus tip | 40; hanging 10 | 90 |
| `ice-crown` | 10 capital and 10 pedestal icicles (8 west, 2 north); four-sided; no middle ring | 4 | 80 |
| **Total** | 85 + 6 + 6 + 20 = 117 pieces | | **605, ceiling 640** |

T0 also adds two draws and no shadows. The form is chosen once when the scene is built, using the existing tier decision; there is no new setting. The snow cap is unchanged on T0.

### Against the caps

| Budget | Highest recorded use | With ice at ceiling | Cap | Left |
| --- | --- | --- | --- | --- |
| Square tris | 115,630 | 118,290 | 120,000 | 1,710 |
| Square draws | 86 | 88 | 96 | 8 |
| Custom materials | 2 | 2 | 3 | 1 |

**No cap needs to change.** The recorded use was taken in December, so it already includes the snow cap. S2 must measure again before adding ice, because S1 will have landed in between. If the measured base exceeds 117,340 tris, use the reduction order in section 8 instead of raising the cap.

The solver census stays at 671 instances, 21 active parts and 134,264 tris. Ice is not added to `PART_IDS` or `KIT`; it reads placements and keeps its own ceilings.

JS target: at most 3,500 B gzip of the 8,000 B reserved for S2 (an estimate). The rest is for the wear work in `look-stone`.

## 7. Checks

### 7.1 Node tests

1. Exactly four ice part names exist, and never more than five.
2. Pieces and tris per part are at or below section 6, for both forms. Totals are at most 2,660 and 640.
3. Two builds from the same solved facade give identical vertex data.
4. The solver census is unchanged.
5. Every spire sits on a listed vase and contains its envelope radius of 0.5 m up to 2.6 m. No spire lies within the pediment's x extent.
6. No spire comes within 0.3 m of a `statue` envelope.
7. No fang belongs to piers 9–15, 22–38 or 43–54. No ice hangs from a lower `cornice-run`.
8. The middle portal arch has no teeth, and no tooth tip is below 5.5 m.
9. Every palace fang and tooth has a root width of at least 0.30 m.
10. Every hanging rib ends above the top of the nearest `order-junction`. Exactly one rib reaches the ground, and its foot does not flare above 2.4 m.
11. All capital icicles lie within the 210° arc. No column ice is higher than 35.25 m, and no root lies on the shaft.
12. Every hanging root is sunk 0.05 m into its host, so no gap shows from below.
13. Both meshes have `castShadow` and `receiveShadow` off, share one stock material and carry no morph target.
14. Ice geometry is identical for a June and a December instant.

### 7.2 Browser tests

1. At S0, S0b, Sh, Shb and S1: at most 96 draws and 120,000 tris, at December night and at the June white night.
2. Indoors, no ice is drawn. Palace ice is a child of the palace group and inherits its hiding. Column ice is a child of the column's group and follows its visibility; test this separately.
3. With T0 forced, the reduced piece counts are present and the scene still has both ice meshes.
4. If the HQ model fails to load, palace ice is unaffected.

### 7.3 Measured on captures

Capture S0, S0b and S1 at the four fixed times, in the full form, and S0 in the T0 form.

1. At S0, the middle third of each spire is darker than the sky directly beside it, at all four times.
2. At S0 noon, all ten spires can be counted, or all six on T0.
3. At S1 noon, the body of a leader fang is at least twice as luminous as the bare wall beside it.
4. No ice pixel is warmer than neutral when no flame is lit: red does not exceed blue.

### 7.4 Only the sitting can decide

- Does the heavy west end read as wind, or as an unfinished east end?
- Do the spires belong to the roof, or do they look placed on it?
- Is the bare centre calm, or empty?
- Do the portal teeth threaten without looking like a cartoon mouth?
- Does the T0 form keep the same character at S0?
- Do thin tips shimmer while the camera moves?

## 8. If it is too much, or too heavy

Remove in this order, and stop as soon as it is right:

1. Fringe span C.
2. The spire at vase 15.
3. Fangs a and e in every cluster.
4. The hanging ribs at `paired-column` 2 and 7.
5. The side spikes of the spires.

If it is too little, lengthen the leaders of span A by up to 20% or raise the spires at vases 1 and 23 by up to 1.5 m. Do not fill a bare stretch. The full fall, the west cluster and the bare middle arch are not to be traded away.

## 9. Boundaries and handover

| Head | Owns | Relation to ice |
| --- | --- | --- |
| `look-light` | Sky, sun, exposure, fog, fill | Ice takes its light and fog as they are and asks for no change |
| `look-stone` | Surface colour, soot, tarnish, frost skin, rime at 2.4 m | Supplies `FROST_HEX` and the river mark; ice adds no colour to stone |
| `look-lamp` | Flame, lamps, window glow | May light the ice; no window is covered. About 1,710 tris and 8 draws remain on the square for all later work |
| `look-rooms` | Interiors, including ice on the stairs | May reuse the ice material values; no exterior shape is meant for indoors |
| `look-chrome`, `look-words` | Interface and text | No dependency; no new control or text |

What S2 carries:

1. **`src/content/look.ts`:** add `ICE_BODY_HEX`, `ICE_ROUGHNESS` and `ICE_METALNESS` beside `FROST_HEX` in the stone block.
2. **A new pure layout module:** the tables of section 2 as data, plus the selection guards, taking solved placements and the column constants. It uses no three.js, so node tests can read it.
3. **A new builder module** in the pattern of `src/procedural/snow-cap.ts`: two merged meshes, one material, full and T0 forms, ceilings enforced at build.
4. **`src/main.ts`:** mount palace ice in the palace group and column ice in the column's group. Touch only those named regions.
5. **Tests:** sections 7.1 and 7.2.

Order of work: print the sorted tables of `vase`, `paired-column`, `corner-bunch`, `portal-arch` and axes; settle every item marked **(assumed)**; build spires and judge the S0 outline alone; then ribs, fringe and column. Pixel goldens are re-baselined once, when the phase closes.
