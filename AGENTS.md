# AGENTS.md

**STUZHA** («Стужа» — *the palace winter kept*) is an original dark-fantasy web world built from the Winter Palace, live at `https://liquid-bb.github.io/`. Every phase ends at that public URL. Work is done by AI agents under the owner's direction: **write for agents — checklists over vibes, tests over "should work".** Facts, values and numbers live in their owning docs; never restate them.

## Start pack and read order

Start with **AGENTS.md + `docs/STATE.md`** (active phase, live state; ≤15,000 B start pack). Then follow the slice/task map (two steps from here):

- S1 cards/waves/ceilings: `docs/slices-s1.md`
- Sky/sun/exposure/haze: `docs/design-stuzha-light.md` · stone/palette/snow/wear/frost: `docs/design-stuzha-stone.md`
- Exterior ice: `docs/design-stuzha-ice.md` · night windows/lampada/flame/spill: `docs/design-stuzha-lamp.md`
- Interiors S3–S5/dimming/cascade: `docs/design-stuzha-rooms.md` · chrome/type: `docs/design-stuzha-chrome.md` · copy/names/voice: `docs/design-stuzha-words.md`
- Structure/look.ts readers/contracts/discrepancies: `docs/architecture.md` · phases/exits/budgets: `ROADMAP.md` · ledger: `docs/budget-ledger.md`
- World/rights/non-goals/charter: `docs/charter.md` + `docs/adr/0016.md` · credits/deviations: `ATTRIBUTIONS.md` + `docs/artistic-license.md`
- Briefs/log: `docs/briefs/` + `ROUNDS.md` · inherited vs history: `docs/INHERITED.md` · repo/run: `README.md`
- Relay/traps: `docs/relay.md`, `docs/traps.md` · gates/merge: `docs/ops.md` · Pages deploy: `docs/hosting.md` · decisions: `docs/decisions.md`

## Slice law and look laws

Every slice: **one aspect; ≤3 source files plus tests; one observable before/after; one reply** (split if more). Only S1 has full cards; later phases cut at opening.

One look (no theme switch/full-screen pass). Visual changes/reviews meet four laws (`docs/charter.md`): **stone darker than the air behind it; only warm colour comes from flame; visitor small, frame tall; darkness keeps detail, never flat black.** Values live in look docs / `src/content/look.ts` (planned S1).

## Operating rules

1. **Phases split, never widen; the owner's eye closes.** Phase ends at the live URL; closes only after the owner views and accepts it (tests prove caps; the sitting judges look). Lifetime cap ≤7 rooms; non-goals bind; changes need an ADR. Order of undo cost: runtime values → chrome → ice geometry → optional rebakes.
2. **Budgets are CI-enforced contracts.** Fix by art/geometry/tier, never loosen a number. Standing caps/JS reservations in `ROADMAP.md`; committed costs and reservations only in `docs/budget-ledger.md`; read and declare before touching shared lines; never silently borrow later phases (split or new DEC/ADR). Integrating session updates ledger and assigns DEC numbers in `docs/decisions.md`; branches park a DEC-ready row, never guess.
3. **Goldens/bakes stay off CI.** Goldens local on reference Mac, re-baselined once per phase close. Blender never CI; optional room rebakes one room at a time after runtime look accepted at URL.
4. **Assets are code.** Every committed binary in `public/assets/` regenerates from a committed script in `tools/`; never hand-edit built artifacts. Prefer asset/room budgets over shared JS; JS spend fits the phase reservation.
5. **Code boundaries.** `src/content/look.ts` (planned S1) is the one plain data file for sky, air, stone, flame, per-room light; existing exports (`PALETTE`, `DRESSING_HEX`, rest) keep names, read it, callers unedited. `src/main.ts` not refactored — named regions only. A room never touches `src/engine/` or `src/world/`; stop and raise. Visitor name STUZHA (`stuzha` package S1); internal names (`ZIMNY_SOFTWARE_GL`, seed, WP fonts) stay.
6. **Upstream is one-way.** `vasyapym/hermitage-3d`: no scheduled merges; wanted fixes hand-picked as own slice.
7. **Originality/licensing.** Before publishing any name/text/UI/asset pass charter tests: Recognition (not mistakable for *Dark Souls* or other game quote/asset/screen) and Provenance (source/licence fits one line in `ATTRIBUTIONS.md`, else don't add). No photographic textures of real interiors; log deviations in `docs/artistic-license.md` in the phase they appear. No `LICENSE` file — never invent one.
8. **Git/secrets.** Stage only files you authored; never commit `.DS_Store`, build junk, `probes/` scratch, tokens or secrets.
9. **Briefs/inherited docs.** `docs/briefs/` holds only open briefs; delete after integration and log in `docs/briefs/ROUNDS.md`. Core docs rewritten in place; older ADRs/devlog/old design docs/relay/ops remain as listed in `docs/INHERITED.md`; STUZHA docs win on conflict.

## Harness safety (wedged sub-agent)

A wedged helper (thought-loop; unread queue): discover via `opencode api get /openapi.json`, interrupt via `opencode api post /api/session/<sessionID>/interrupt`. Cancelled is terminal — snapshot working tree and continue fresh; never pkill the shared daemon (kills all sessions).
