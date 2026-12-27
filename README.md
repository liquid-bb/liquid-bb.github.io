# Стужа / Stuzha

дворец, который зима оставила себе · the palace winter kept

**STUZHA** (*стужа*, Russian for bitter cold) is an original dark-fantasy world built from a 3D browser model of the Winter Palace, Saint Petersburg: winter entered the palace and stayed, and the river climbed the stairs and froze there.

- **Live today:** [https://liquid-bb.github.io/](https://liquid-bb.github.io/) · spec notes: [/notes.html](https://liquid-bb.github.io/notes.html)
- **Status:** **Phase S0 · Threshold — in progress (docs only).** The live URL still shows the inherited bright Winter Palace (Palace Square → Rastrelli Gallery → Jordan Staircase → Military Gallery of 1812, lit by the Saint Petersburg clock). No dark visuals, ice, or STUZHA lighting have shipped yet; **S1 · The Square** is the first visible milestone next.

## Plan

Full phases, exit criteria and definition of done live in [ROADMAP.md](ROADMAP.md). Each phase closes at the live URL. Active scene today: the square plus `rastrelli-gallery`, `jordan` and `military-gallery` (`st-george` stays on disk until S6; lifetime cap ≤ 7 rooms).

- **S0 Threshold** *(in progress)* — true project docs and live GitHub Pages URL.
- **S1 The Square** *(next)* — first visible dark-palace pass on Palace Square.
- **S2 Ice** — frozen spires, ribs, fringes and crown.
- **S3 The Gallery** — Rastrelli Gallery: cold, dark, dead sconces, first warm lampada.
- **S4 The River Stair** — frozen river cascade on the Jordan Staircase.
- **S5 The Rimed Faces** — rime over the Military Gallery of 1812.
- **S6 The Empty Throne** — St George's Hall returns from disk behind closed doors as the fourth room destination.
- **S7 Reach** — phone tour, keyboard tour, accessibility and load.

## How it is built

- **Procedural scale** — typed-grammar facade, instanced for a small download; handmade detail only near the camera.
- **Composed camera** — visitor camera on rails with free look; geometry is bounded to the frame and UI stays nearly absent.
- **CI-enforced budgets** — gzip bundle, draw calls ≤ 250, triangles ≤ 1.0 M, smoke checks and local golden frames; GitHub Actions runs `checks` (with `e2e` alongside) and deploys `main` to GitHub Pages.

**Stack:** vanilla three.js (WebGL2) · TypeScript strict · Vite · pnpm · Blender (scripted, headless) → glTF / Meshopt / KTX2 · Vitest · Playwright · Biome · GitHub Actions → GitHub Pages

## Development

- `pnpm validate` — typecheck, Biome lint, Vitest, production build and gzip budget (CI `checks` job).
- `pnpm exec playwright install chromium` — once per machine (on macOS 13: `PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=mac14 pnpm exec playwright install chromium`).
- `pnpm e2e` — Playwright against `vite preview` on `127.0.0.1:4173`:
  - `chromium` — smoke boots, `#hud` data-* budgets (draw calls ≤ 250, triangles ≤ 1.0 M), clean console (CI software GL).
  - `golden` — local GPU snapshots in `tests/e2e/golden.spec.ts-snapshots/` (not run in CI); update with `pnpm e2e --project=golden --update-snapshots`.

## Documentation

- [ROADMAP.md](ROADMAP.md) — S0–S7 phases, exit criteria, definition of done
- [docs/STATE.md](docs/STATE.md) — current state
- [docs/INHERITED.md](docs/INHERITED.md) — inherited upstream pieces and migration status
- [docs/design-stuzha-words.md](docs/design-stuzha-words.md) — title, place names, voice (one of seven `docs/design-stuzha-*.md` look docs)
- [docs/architecture.md](docs/architecture.md) — runtime, streaming, camera, lighting, budgets
- [docs/decisions.md](docs/decisions.md) — settled decisions and rejected alternatives
- [docs/charter.md](docs/charter.md) — non-goals, risks, parking lot
- [docs/artistic-license.md](docs/artistic-license.md) — declared deviations and fork fiction declaration
- [ATTRIBUTIONS.md](ATTRIBUTIONS.md) — every source, one line each

## Origin, credits and license

One-way fork of `vasyapym/hermitage-3d` (no scheduled merges). Every inherited attribution stays in [ATTRIBUTIONS.md](ATTRIBUTIONS.md); declared deviations from the real Winter Palace and the fork fiction declaration live in [docs/artistic-license.md](docs/artistic-license.md). STUZHA shares a genre and mood with *Dark Souls* (FromSoftware / Bandai Namco) as an inspiration; there is no affiliation and no material from it is used or planned. There is no `LICENSE` file in this repository, and no licence is granted or invented here.
