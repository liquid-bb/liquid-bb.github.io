# Roadmap

STUZHA («Стужа»), *дворец, который зима оставила себе*, "the palace winter kept", is a dark-fantasy fork of a browser model of the Winter Palace. It is live at **<https://liquid-bb.github.io/>**.

This file sets the order of the phases and what closes each one. Look values live in the look documents (`docs/design-stuzha-{light,stone,ice,lamp,rooms,chrome,words}.md`). Structure, budgets and delivery live in [docs/architecture.md](docs/architecture.md). The phase list follows decisions 12 to 17 and 20 in [docs/decisions.md](docs/decisions.md).

**Naming.** The inherited project has camera stops called `S1` and `S0b`. This file always means the *phase* when it writes S0 to S7. A camera stop is written "stop S1".

**Status.** Phase S0 (Threshold) is in progress. The URL is live and still shows the inherited bright palace.

**Rooms.** There are four places today: the resident square plus three active rooms, `rastrelli-gallery`, `jordan` and `military-gallery`. `st-george` is retired from the registry. Its code and assets stay on disk, and it returns in S6 as the fourth room destination. The lifetime cap is **at most 7 rooms, ever** ([docs/charter.md](docs/charter.md)).

## Rules

1. **Phases are defined by exit criteria, not dates.** A phase that stalls is **split, never widened**. For example, S3 becomes S3a and S3b. The unfinished part waits under its own exit, and the finished part closes.
2. **Every phase ends at the public URL.** There are no invisible foundations. Each exit names:
   - what a visitor sees at <https://liquid-bb.github.io/>;
   - the hash links that show it, because the URL is the state (room, `at=`, `cam=`, `q=`);
   - the cap or test that proves it.

   An exit that cannot be opened in a browser is not an exit.
3. **The owner's eye is a gate.** Each phase closes only after the owner has looked at the live URL and accepted it. Tests prove the caps, but only the sitting judges the look. A sitting that is not held yet is recorded as owed, and the phase stays open.
4. **Work goes in order of undo cost (decision 12):** runtime values, then chrome, then ice geometry, then rebaked rooms. New meshes and rebakes come only after the runtime look is accepted at the URL.
5. **Bakes run one room at a time.** The owner runs Blender bakes on the reference Mac, one room at a time. A rebake is always optional: each room's runtime look must be complete and shippable without it.
6. **The slice law (decision 16).** A slice has:
   - one aspect;
   - at most three source files plus their tests;
   - one before/after a person can observe;
   - one reply.

   A slice that needs two replies is split before it starts. Only S1 has full slice cards now ([docs/briefs/](docs/briefs/), head `slices-s1`). Later phases are cut into cards when they open, because S1 will change what they need. Their slice lines below are provisional.
7. **One look.** There is no theme switch and no full-screen colour pass. `src/main.ts` is not refactored; slices touch named regions of it.
8. **Upstream is one-way (decision 20).** There are no scheduled merges from `vasyapym/hermitage-3d`. A wanted fix is picked by hand, as its own slice.

## Reference device and budgets

One machine is both the development box and the performance gate: **MacBook Pro 2017, 2-core i5 2.3 GHz, 8 GB RAM, Iris Plus 640.** If it holds T1 and never breaks the T0 floor, the palace holds everywhere. Discrete-GPU (T2) checks are opportunistic. Blender bakes are slow on this machine, so bake times are logged per room in `tools/bake-logs/`.

### Standing budgets

Every phase keeps all of these. Changing a budget needs an ADR.

| Metric | Budget |
|---|---|
| Frame time | T1: 16.7 ms at 1080p where achievable. T0: ≤ 33 ms, the hard floor |
| First frame, exterior, T1, ~10 Mbps | ≤ 3 s |
| Initial JS | ≤ 350,000 B gzip. About 306,878 B is in use, leaving 43,122 B free |
| Exterior payload | ≤ 4 MB |
| Per-room payload | ≤ 8 MB, plus each room's own contract |
| Draw calls, any frame | ≤ 250 |
| Triangles in frustum, T1 | ≤ 1,000,000 |
| Square | ≤ 96 draws, ≤ 120,000 triangles |
| GPU texture memory | ≤ 256 MB |
| Long tasks after load | None over 50 ms |
| Accessibility | Lighthouse ≥ 95, full keyboard, reduced motion honoured |
| Lights and shadow casters | None added |
| Custom materials | ≤ 3, with 2 spent (sky dome, technique A). The look plan spends none |

### JS reservations (decision 17, gzip)

| Phase | Reserved |
|---|---|
| S1 | 4,000 B |
| S2 | 8,000 B |
| S3 | 3,000 B |
| S4 | 3,000 B |
| S5 | 3,000 B |
| S6 and S7 | 22,122 B, shared and not divided yet |

A phase records its measured delta in `docs/budget-ledger.md`. If a phase needs more than its reservation, it is split, or the extra bytes go through a new decision row. Bytes are never silently borrowed from a later phase.

### Golden frames

Pixel goldens run locally on the reference Mac, never in CI. They are re-baselined **once per phase close, never per slice**. Blender never runs in CI either.

## Phases

### S0 · Threshold. In progress, this round

**Visible result:** the URL is live. It still shows the inherited bright palace, which proves the publishing path before the look changes (decision 19). The repository describes STUZHA truthfully.

**Exit:**
- <https://liquid-bb.github.io/> answers over HTTPS and boots the palace.
- The `deploy` job in `ci.yml` (it needs `checks`) has published from `main`.
- `e2e` was read after the push. It does not block deploy, so it must be checked by hand.
- The accepted look documents and the rewritten architecture, roadmap, charter, credits, agents, inherited, readme, hosting and decision rows are committed.
- No document claims Cloudflare hosting or header-delivered security that GitHub Pages does not give.

**JS:** 0 B. S0 changes no code.

**Slices:** look documents · architecture · roadmap · charter · credits · agents · `docs/INHERITED.md` · readme · hosting · decision rows · push and URL check.

### S1 · The Square. First visible milestone

**Visible result:** a dark, cold palace is cut out of a pale winter sky.
- Snow lies in every month, so a real June white night over snow is the signature image.
- Palace windows are dark except for a few warm ones. There is no warm ground fill.
- The three interiors are reachable but dimmed at runtime, so no walk leads from the dark into a bright room.
- The STUZHA title and subline appear in Old Standard TT, with cold chrome.
- Each place carries its invented name, with the true name beneath.
- There is no lamp yet.

**Exit:**
- **Look at the URL.** Hash links are recorded at noon, dusk, night and white night, plus the real current date. They meet `design-stuzha-light.md` §7, including the test that stone is darker than air.
- **Windows.** The lit-window share and the zero warm fill follow `design-stuzha-lamp.md`.
- **Interiors.** All 51 inherited fixtures and the gallery stairlight emit zero in every room.
- **Chrome.**
  - The chrome checks in `design-stuzha-chrome.md` §9 pass.
  - The title face is at most 64,000 B in WOFF2, licensed and Cyrillic-complete.
  - Lighthouse accessibility stays at 95 or above.
- **Words.** Russian is the default language. The S1 strings in `design-stuzha-words.md` §9 are shipped. The package is named `stuzha` (decision 23).
- **Budgets.**
  - The square stays within 96 draws and 120,000 triangles.
  - The JS delta is at most 4,000 B, with chrome at most 600 B.
  - All standing budgets hold on the reference device.
- **Close.** The S1 open checks in the architecture's discrepancy table are settled. Goldens are re-baselined once. The ledger and records are updated.

**JS:** 4,000 B.

**Slices (decision 15), one reply each:**
1. Look table `src/content/look.ts`, with no visual change.
2. Sky colours.
3. Sun and exposure.
4. Haze.
5. Facade palette.
6. Year-round snow.
7. Night windows.
8. Interior dimming.
9. Title face.
10. Chrome colours.
11. Place names.
12. Page metadata and notes page.
13. Phase close with goldens and ledger.

### S2 · Ice

**Visible result:** ice supplies the Gothic. Frozen spires, ribs, fringes and a crown rise on the palace roof and the Alexander Column. The stone shows wear, soot and frost up to the river mark. On T0 the ice appears in its reduced form.

**Exit:**
- **Look at the URL.** Hash links show the ice outline at the four fixed times on T1 and on T0 (`q=0`).
- **Square base.** The square base is measured again before any ice lands. If the base exceeds 117,340 triangles, the reduction order in `design-stuzha-ice.md` §8 applies. The cap is not raised.
- **Ice ceilings.**
  - Full ice adds at most 2,660 triangles and 2 draws.
  - The square stays within 96 draws and 120,000 triangles.
  - Ice adds no lights, no shadow casters and no custom material.
- **Wear.** Wear checks follow `design-stuzha-stone.md` §5. Frame times hold on the reference device.
- **JS.** The delta is at most 8,000 B, with ice at most 3,500 B.

**JS:** 8,000 B.

**Slices (provisional):** ice values in the look table · pure ice layout module · spires · ribs and fringe · column ice · T0 reduced form · facade wear slot · wall wear · column wear pass · phase close.

### S3 · The Gallery

**Visible result:** «Галерея задутых свечей», the Gallery of Snuffed Candles.
- The gallery is dark and cold, with dead sconces and a rimed threshold.
- One warm lampada, «Полынья» (the Polynya), burns at stop G1. It is the first warm light indoors.

**Exit:**
- **Look at the URL.** Hash links show the room at day, dusk and night, with the lamp lit at G1. The checks in `design-stuzha-rooms.md` §7 and `design-stuzha-lamp.md` pass.
- **Room contract.** The room stays within 110,000 triangles, 25 draws, 1.0 MB of textures and a 2.0 MB payload.
- **Additions.**
  - The lamp and its spill add at most 900 triangles and 2 draws.
  - The optional threshold frost adds at most 600 triangles and 1 draw.
  - Lights stay at 0, and custom materials stay at 2.
- **JS.** The delta is at most 3,000 B: lamp code 2,000 B, room at most 1,000 B.
- **Rebake (optional).** After the runtime look is accepted at the URL, a Stage C rebake of the Gallery at `1536²` may run, then the goldens are re-baselined. If the rebake stalls, S3 closes on the runtime look and the rebake becomes S3b.

**JS:** 3,000 B.

**Slices (provisional):** room gains and tints · shared lamp code · G1 lamp row · threshold frost · URL sitting · optional rebake · phase close.

### S4 · The River Stair

**Visible result:** «Речная лестница», the River Stair. The river climbed the Jordan Staircase and froze there as an ice cascade. The chandelier is dead, its crystal frozen, and a lampada burns at stop J3.

**Exit:**
- **Look at the URL.** Hash links show the cascade from its foot and from its landing, with the lamp at J3.
- **Room contract.** The room stays within 380,000 triangles, 60 draws, 4.0 MB of textures and a 7.0 MB payload.
- **Cascade.** The cascade uses at most 2,400 triangles in 1 draw. It stays at or below Y 9.5, with a flat upper landing.
- **Lamp.** The lamp and its spill add at most 900 triangles and 2 draws.
- **Lights.** Fixtures, chandelier and sconces emit zero. Lights stay at 0.
- **JS.** The delta is at most 3,000 B: lamp 250 B, room at most 2,750 B.
- **Rebake (optional).** After URL acceptance, a Stage C rebake of the Jordan at `2048²` may run, with the cascade baked in. If it stalls, it becomes S4b.

**JS:** 3,000 B.

**Slices (provisional):** gains and tints · J3 lamp row · cascade mesh · URL sitting · optional rebake · phase close.

### S5 · The Rimed Faces

**Visible result:** «Зал заиндевевших лиц», the Hall of Rimed Faces. Rime lies over the Military Gallery of 1812, its 26 torchères are dead, and the third and last lampada burns at stop M3. All three rooms and their lamps are now on the URL.

**Exit:**
- **Look at the URL.** Hash links show the hall at day, dusk and night, with the lamp at M3. All 332 portraits stay readable under the rime.
- **Room contract.** The room stays within 60,000 triangles, 19 draws, a 2.8 MB texture cap and a 4.0 MB payload.
- **Draws.** The lamp takes the last two draws, so the hall is full at 19 of 19. The rime is edited into the existing atlas in place and adds no draw.
- **Texture check.** The texture figure is checked against the served manifest.
- **Words.** The Armorial Hall route note moves into caption `m0`.
- **JS.** The delta is at most 3,000 B: lamp 250 B, room at most 2,750 B.
- **Rebake (optional).** After URL acceptance, a Stage C dual-chart rebake at `2048²` plus `1024²` may run. If it stalls, it becomes S5b.

**JS:** 3,000 B.

**Slices (provisional):** material types `MG_candle` and `MG_glass` · gains and tints · M3 lamp row · portrait rime · URL sitting · optional rebake · phase close.

### S6 · The Empty Throne

**Visible result:** «Пустой престол», the Empty Throne. St George's Hall returns behind the closed St George doors at stop M4 in the Hall of Rimed Faces. The doors open, and the hall is dark and cold, never bright. It is the fourth room destination.

**Exit:**
- **Look at the URL.** The walk M4 → doors → hall works, and the hall also appears in the room index. A deep link cold-enters it. Leaving the hall disposes it, and the disposal ledger is empty.
- **Room contract.**
  - The hall meets its own room contract within the per-room budget of 8 MB.
  - It adds no lights, no shadow casters and no custom material.
  - It honours the inherited door and route constraints.
- **Room count.** Four rooms are active, within the cap of 7.
- **Words.** The S6 strings in `design-stuzha-words.md` §9 are shipped.
- **JS.** The S6 share of the 22,122 B pool is fixed by a decision row when S6 opens, and the delta stays within it.

**JS:** a share of the 22,122 B pool, decided at opening.

**Slices:** none yet. The room has no STUZHA design until S6 opens. Its design comes first, then the cut. The design may use one lamp of the same family.

### S7 · Reach

**Visible result:** the palace reaches every visitor. A phone tour runs on T0, a keyboard-only tour runs end to end, and the site loads fast enough on weak hardware.

**Exit:**
- **Phone and keyboard.**
  - A full phone tour runs on T0, with M3 framing resolved if needed.
  - A full keyboard-only tour runs from the square through every room.
- **Accessibility.**
  - Lighthouse accessibility is 95 or above on every route.
  - Axe finds no serious or critical issue.
  - Reduced motion turns glides into cuts.
  - Touch targets are 44 px or larger.
  - Chrome works from 360 to 1920 px wide in both languages.
- **Performance.**
  - First frame takes 3 s or less.
  - T0 stays at 33 ms or less on the reference device.
  - T1 meets its frame budget.
  - No long task exceeds 50 ms.
  - The mobile floor holds on low-end hardware.
- **WebGPU.** A WebGPU evaluation, carried over from the inherited Reach, is recorded as an ADR. It is an evaluation only, not a switch.
- **JS.** The delta stays within the remainder of the pool.

**JS:** the remainder of the 22,122 B pool.

**Slices (provisional):** phone tier · touch rail · keyboard tour · accessibility pass · load and long tasks · WebGPU evaluation ADR · phase close.

## Definition of done: every phase

1. The production URL is updated through the `deploy` job, and `checks` and `e2e` were both read after the push.
2. The owner has looked at the URL, and the sitting accepts the phase's visible result.
3. Standing budgets are met on the reference device, and the JS delta is within the phase's reservation and recorded in `docs/budget-ledger.md`.
4. CI is green, including the budget checks.
5. Pixel goldens are re-baselined once, locally.
6. New decisions continue the DEC numbering in `docs/decisions.md`, and any budget change has an ADR.
7. There is one devlog entry with one hero frame, taken at the URL.
8. `ATTRIBUTIONS.md` and the licence registers are updated for any new asset, such as the title font in S1. The absence of a `LICENSE` file stays stated.
9. `docs/STATE.md` names the next phase.

## Inherited

This fork grows from `vasyapym/hermitage-3d`. Its roadmap is history, not plan:
- phases 0 to 3 (Mass & Sky, The Facade, The Staircase, Night Windows, and the Military Gallery v1);
- an unfinished Phase 4 (Reach);
- a v2 feature menu.

Their devlog entries, ADRs, design documents and briefs stay where they are, listed in [docs/INHERITED.md](docs/INHERITED.md). An inherited contract binds unless the architecture or a STUZHA document replaces it.

Only Reach's goals carry over, as S7. The v2 menu is not planned here, and the room cap rules out most of it. The inherited "Phase 3 · The Gallery" was the Military Gallery. STUZHA's S3 is the Rastrelli Gallery, and the Military Gallery is S5.
