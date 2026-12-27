# Charter — STUZHA

Binding on every phase. A change to the charter requires an ADR (see [ADR-0016](adr/0016.md)).

## Aim and world

STUZHA («Стужа» — «дворец, который зима оставила себе» / "the palace winter kept") is an original dark-fantasy world built from the Winter Palace: winter entered the palace and stayed; the river climbed the stairs and froze there.

- **Proportions stay true; condition is fiction.** The building's real architectural proportions remain faithful, while its frozen, abandoned, weathered state is fiction.
- **Naming and language.** Places carry an invented STUZHA name with the true Winter Palace room name beneath. Russian stays the default language.
- **Fork and doc boundaries.** Upstream (`vasyapym/hermitage-3d`) is one-way; wanted fixes are picked by hand rather than merged on a schedule. Concrete design values live in `docs/design-stuzha-*.md`, technical contracts in [architecture.md](architecture.md), phase order in [ROADMAP.md](../ROADMAP.md), and preserved upstream history in [INHERITED.md](INHERITED.md).

## Look laws

STUZHA has one look (no theme switch). Every visual change, room brief, and review is tested against four laws:

1. **Stone is darker than the air behind it.**
2. **The only warm colour comes from flame.**
3. **The visitor is small and the frame is tall.**
4. **Darkness keeps detail** and never closes to flat black.

Concrete palette, light, and material values live in `docs/design-stuzha-*.md`, never here.

## Originality rule

STUZHA shares a dark-fantasy genre and mood with *Dark Souls* (FromSoftware / Bandai Namco), has no affiliation with it, and takes no material from it.

**Allowed (genre and mood):**
- Dark-fantasy atmosphere: ruined grandeur, monumental stone, cold haze, scarce flame against bitter cold, and quiet dread.
- Original names, prose, UI, and imagery grounded in the Winter Palace, winter, the Neva, and the building's own history.

**Never taken (zero-copy boundary):**
- Proper names of places, characters, items, factions, or eras from *Dark Souls* or any other copyrighted game.
- Characters, creatures, or recognizable item, weapon, or signature-prop designs.
- Interface layouts, HUD chrome, notification banners, logo lettering, or title-card mimicry.
- Dialogue, flavour text, catchphrases, quotes, audio, or sound effects.
- Any game asset (meshes, textures, icons, shaders, or ripped fonts).

**Agent test (apply before publishing any name, text, UI element, or asset):**
1. *Recognition test:* Could a player mistake this name, layout, silhouette, lettering, or line of copy for a quote, asset, or screen from *Dark Souls*? If yes, discard it and build from the Winter Palace and winter instead.
2. *Provenance test:* Can the source and licence of any new asset (font, portrait, texture, or reference) be written in one line in [ATTRIBUTIONS.md](../ATTRIBUTIONS.md)? If not, do not add it.

## Attribution and licensing

- Every inherited attribution stays in [ATTRIBUTIONS.md](../ATTRIBUTIONS.md), and the upstream project (`vasyapym/hermitage-3d`) is credited.
- Credits carry one line naming *Dark Souls* as an inspiration while stating there is no affiliation and no material from it.
- This repository has no `LICENSE` file; no licence is invented, and its absence is stated explicitly.

## Explicit non-goals

All inherited non-goals stay binding:

- No free roam or collision
- No people, figures or character animation
- No VR/XR
- No audio (a subtle soundscape is a parking-lot item, never a phase requirement)
- No backend, accounts or CMS
- No survey-grade accuracy (the building's proportions stay true; its condition is fiction)
- No photographic textures of the real interiors
- No mobile parity before the dedicated reach phase (see [ROADMAP.md](../ROADMAP.md))
- Never more than 7 rooms, lifetime

## Risk register

| # | Risk | Mitigation built into the project | Early-warning signal |
|---|---|---|---|
| 1 | **Asset workload explosion** — the 1,500-room palace or heavy ruin/ice dressing swallows the project | Procedural exterior; one room or bounded pass per phase; camera-envelope rule; per-room budget contracts in CI; changes ordered by undo cost (runtime look before new geometry or rebakes); ≤ 7 rooms lifetime | A room's part list or bespoke prop count grows past its contract; a phase has no deployable midpoint |
| 2 | **Performance on weak hardware** — added ice, haze, or lamps break the weak-GPU floor | Budgets enforced in CI; instancing; baked or runtime-dimmed light; lazy room streaming; feature-detected quality tiers; no full-screen post-processing pass; reference laptop (2017 MacBook) tested every phase; WebGL2 baseline | Frame time drifts on the 2017 MacBook; draw calls creep up in HUD checks |
| 3 | **Scope creep** — another hall, free roam, theme switch, game mechanics, VR, or audio | Charter non-goals above; ≤ 7 rooms lifetime; single look; [parking-lot.md](parking-lot.md) for deferred ideas; bounded slices rather than open-ended refactors | A change adds unscheduled engine work, game-like mechanics, or a new room while current work is unfinished |
| 4 | **Reference material, licensing & provenance** — unclear rights on fonts, portraits, textures, or references, with no repo `LICENSE` file | Keep all inherited attributions in [ATTRIBUTIONS.md](../ATTRIBUTIONS.md) and credit upstream; state the absence of a `LICENSE` file explicitly; verify licences for every added asset (e.g., OFL fonts, public-domain portraits and drawings); Commons photos for reference only; procedural and stylized textures | Any font, portrait, texture, or asset whose provenance and licence cannot be written in one line |
| 5 | **Momentum loss** in a part-time, multi-phase project | Small phases and slices that end in something visible at the live URL; cheap-to-undo look passes before costly geometry or bakes; one-command dev and green CI so returning after a gap is cheap; ADRs, decisions log, and typed look data as externalised memory | A long stretch with no live update; dread when opening the repo |
| 6 | **Slow machine for heavy steps** (optional light bakes, visual goldens) — 2017 MacBook, 8 GB | Keep rebakes optional and late (runtime dimming and lamps carry rooms if bakes are skipped); cache bake outputs; keep Blender out of CI; golden frames may run locally; stronger hardware is optional, never a dependency | A bake stalls progress or overruns its time budget; CI golden checks prove flaky |
| 7 | **Audience reachability & hosting** — regional ISP throttling, TLS blocks, or static-host issues affecting `liquid-bb.github.io` | Static delivery via GitHub Pages (`https://liquid-bb.github.io/`) with zero backend coupling so the build stays portable to any static host; CI green as the source of truth independent of any single network; check reachability from target networks before major sharing | The live site becomes unreachable, TLS-blocked, or unusably slow from mainstream connections |
| 8 | **Originality & IP collision** — *Dark Souls* belongs to FromSoftware / Bandai Namco and this is a public site | Original world («Стужа» / STUZHA), names, prose, UI, and lettering grounded in the Winter Palace; zero game assets, quotes, or UI copies; one-line inspiration/non-affiliation/no-material statement in [ATTRIBUTIONS.md](../ATTRIBUTIONS.md) and credits; run the originality rule before publishing new names, text, UI, or assets | Any game proper name, visual copy, game UI/text/asset, sound, or logo-like lettering appears in a diff or frame |

Secondary (tracked, not top): three.js churn — pinned and bumped deliberately; browser fragmentation — WebGL2 baseline with feature-detected tiers; upstream drift — one-way fork with hand-picked fixes only; mobile parity — deferred to the dedicated reach phase.

## Parking lot

See [parking-lot.md](parking-lot.md). Anything outside the active phase belongs there, with a "why parked" line.
