# Inherited

This repository (`liquid-bb/liquid-bb.github.io`, live at https://liquid-bb.github.io/) is the STUZHA fork of the Winter Palace / Hermitage 3D codebase, branched from `main @ retire-st-george`. Per Decision 18, inherited design docs, ADRs, archives, devlogs, probes, and ROUNDS stay where they are on disk so existing links and source comments remain intact; no inherited file is moved or deleted.

## Precedence rule

An inherited contract binds the codebase unless a STUZHA document replaces it (see [charter.md](charter.md), [adr/0016.md](adr/0016.md), [../ROADMAP.md](../ROADMAP.md), and [architecture.md](architecture.md)). Every inherited file and folder below is marked with one of two statuses:

- **Binding** — Still governs active code, geometry, runtime mechanics, legal attribution, or repo workflow. Where a STUZHA document replaces specific values, surfaces, or presentation, the superseding document is listed alongside it.
- **History** — Superseded by STUZHA's world, look, chrome, voice, hosting, or roadmap, or a closed artifact from the original project. Do not treat as an active requirement or open sitting debt; read only for code archaeology or provenance.

## Inherited design documents (`docs/design-*.md`)

| Document | Status | Scope and supersession |
| --- | --- | --- |
| [design-sky-time.md](design-sky-time.md) | **Binding** | Solar and lunar positions and blend rules bind the sky/time system; palette, fog, and exposure values are superseded by [design-stuzha-light.md](design-stuzha-light.md) (per [architecture.md](architecture.md)). |
| [design-facade-grammar.md](design-facade-grammar.md) | **Binding** | Exterior Winter Palace bay grammar, proportions, and procedural solver bind the palace geometry; stone/plaster weathering, ice, and lighting are superseded by [design-stuzha-stone.md](design-stuzha-stone.md), [design-stuzha-ice.md](design-stuzha-ice.md), and [design-stuzha-light.md](design-stuzha-light.md). |
| [design-staircase.md](design-staircase.md) | **Binding** | Jordan Staircase architectural geometry and circulation bind the staircase structure; room staging, frozen-river ice, stone, lamps, and lighting are superseded by [design-stuzha-rooms.md](design-stuzha-rooms.md), [design-stuzha-ice.md](design-stuzha-ice.md), [design-stuzha-stone.md](design-stuzha-stone.md), [design-stuzha-lamp.md](design-stuzha-lamp.md), and [design-stuzha-light.md](design-stuzha-light.md). |
| [design-gallery.md](design-gallery.md) | **Binding** | Military Gallery room shell and architectural envelope bind the gallery geometry; portrait atlas layout is superseded by [design-gallery-atlas-v2.md](design-gallery-atlas-v2.md); mood, materials, and lighting are superseded by [design-stuzha-rooms.md](design-stuzha-rooms.md), [design-stuzha-stone.md](design-stuzha-stone.md), and [design-stuzha-light.md](design-stuzha-light.md). |
| [design-gallery-atlas-v2.md](design-gallery-atlas-v2.md) | **Binding** | Portrait atlas packing, UV contract, and runtime sampling bind the gallery portrait code until a STUZHA room phase replaces or retires them; tonal grading and lighting yield to [design-stuzha-rooms.md](design-stuzha-rooms.md) and [design-stuzha-light.md](design-stuzha-light.md). |
| [design-environment-handover.md](design-environment-handover.md) | **Binding** | Exterior-to-interior handover mechanics and anti-pop transition invariants bind the runtime until replaced; target light, fog, and IBL values are superseded by [design-stuzha-light.md](design-stuzha-light.md) and [design-stuzha-rooms.md](design-stuzha-rooms.md). |
| [design-walkthrough-ux.md](design-walkthrough-ux.md) | **Binding** | Locomotion, camera controls, collision, and traversal ergonomics bind the runtime; HUD chrome, overlays, and copy are superseded by [design-stuzha-chrome.md](design-stuzha-chrome.md) and [design-stuzha-words.md](design-stuzha-words.md). |
| [design-mobile-tier.md](design-mobile-tier.md) | **Binding** | Mobile performance tiering, fallbacks, and touch-rail input mechanics bind the runtime; chrome styling yields to [design-stuzha-chrome.md](design-stuzha-chrome.md). |
| [design-season-chooser.md](design-season-chooser.md) | **History** | Manual season switching is incompatible with STUZHA's permanent winter; superseded by [charter.md](charter.md), [design-stuzha-light.md](design-stuzha-light.md), and [design-stuzha-chrome.md](design-stuzha-chrome.md). |
| [design-winter.md](design-winter.md) | **History** | Original toggleable winter snow pass on the bright palace; superseded by [design-stuzha-ice.md](design-stuzha-ice.md), [design-stuzha-stone.md](design-stuzha-stone.md), and [design-stuzha-light.md](design-stuzha-light.md). |
| [design-ground-snow.md](design-ground-snow.md) | **History** | Original trampled-snow ground term; superseded by [design-stuzha-ice.md](design-stuzha-ice.md), [design-stuzha-stone.md](design-stuzha-stone.md), and [slices-s1.md](slices-s1.md). Reference only for the inherited ground shader until S1 replaces it. |
| [design-load-line.md](design-load-line.md) | **History** | Original R23-ux load-line presentation and startup copy; superseded by [design-stuzha-chrome.md](design-stuzha-chrome.md) and [design-stuzha-words.md](design-stuzha-words.md). Reference only for existing loader code until S1 replaces entry chrome. |
| [design-i18n-notes.md](design-i18n-notes.md) | **History** | Original Hermitage museum Russian voice, typography, and `/notes` surface; superseded by [design-stuzha-words.md](design-stuzha-words.md) and [design-stuzha-chrome.md](design-stuzha-chrome.md). |
| [design-project-course.md](design-project-course.md) | **History** | Original project course dossier; superseded by [charter.md](charter.md) and [../ROADMAP.md](../ROADMAP.md). |

## Operational, workflow, and living records (`docs/*.md`)

| Document | Status | Role in the fork |
| --- | --- | --- |
| [ops.md](ops.md) | **Binding** | Gate, validation, and merge workflow remains active until a STUZHA ops update replaces any step. |
| [relay.md](relay.md) | **Binding** | Compose-time brief and reply protocol remains active unless superseded by [../AGENTS.md](../AGENTS.md). |
| [traps.md](traps.md) | **Binding** | Git, tooling, and relay transport traps still apply to this working tree and workflow. |
| [decisions.md](decisions.md) | **Binding** | Continuing decision log (Decision 18). Inherited `DEC-001`–`DEC-064` bind unless superseded by STUZHA docs or a later DEC; new STUZHA decisions continue at `DEC-065+`. |
| [budget-ledger.md](budget-ledger.md) | **Binding** | Continuing performance and asset budget ledger checked by `tools/records-check.mjs`. The `main @ retire-st-george` snapshot remains the baseline until the first STUZHA code lane refreshes it. |
| [artistic-license.md](artistic-license.md) | **Binding** | Continuing deviation record. The fork section binds STUZHA; inherited entries remain binding provenance for inherited geometry and assets kept in the build. |
| [hosting.md](hosting.md) | **Binding** | Rewritten this round for the fork's GitHub Pages host (`https://liquid-bb.github.io/`); governs deploy, verify and rollback. |
| [parking-lot.md](parking-lot.md) | **History** | Inherited original-project backlog. Items do not bind STUZHA unless explicitly promoted into [../ROADMAP.md](../ROADMAP.md) or a new DEC; the file remains checked by `tools/records-check.mjs`. |
| [handoff-doorway-residual.md](handoff-doorway-residual.md) | **History** | Parked diagnostic note from the original bright-palace lighting pass on a doorway dark mass; diagnostic reference only. |

## Inherited folders

| Folder / contents | Status | Scope |
| --- | --- | --- |
| [adr/](adr/) — 16 ADRs | **Binding: 0012, 0013, 0014, 0016; History: others** | `architecture.md` still relies on ADR-0012 (local goldens), ADR-0013 (cube probes) and ADR-0014 (lightmap blend); [adr/0016.md](adr/0016.md) is the STUZHA charter ADR. The remaining ADRs are historical rationale and source-comment links; any conflict yields to [adr/0016.md](adr/0016.md), [charter.md](charter.md), and [architecture.md](architecture.md). |
| [archive/](archive/) — 178 dated files | **History** | Closed round archives from the original project through `2026-12-22-retire-stgeorge.md`. All inherited sitting verdicts and debts archived here are closed for the fork. |
| [briefs/](briefs/) — [ROUNDS.md](briefs/ROUNDS.md), [records-compaction-handoff.md](briefs/records-compaction-handoff.md), [records-compaction-handoff-2.md](briefs/records-compaction-handoff-2.md) | **History** | Original-project round log and completed record-compaction handoffs. `ROUNDS.md` remains cap- and pointer-checked by `tools/records-check.mjs`. |
| [devlog/](devlog/) — 12 files (`0000`–`0005` `.md` entries and hero `.png` images) | **History** | Original bright-palace development logs and hero renders; superseded by STUZHA's identity and world. |
| [probes/](probes/) — [jordan-fixtures-census.json](probes/jordan-fixtures-census.json), [jordan-fixtures-census.md](probes/jordan-fixtures-census.md) | **History** | Original Jordan Staircase fixture census output; geometric reference only. STUZHA lamp placement is governed by [design-stuzha-lamp.md](design-stuzha-lamp.md) and [design-stuzha-rooms.md](design-stuzha-rooms.md). |

## Root Markdown files

| File | Status | Role in the fork |
| --- | --- | --- |
| [../AGENTS.md](../AGENTS.md) | **Binding** | Rewritten for STUZHA; session start pack alongside [STATE.md](STATE.md). |
| [../ROADMAP.md](../ROADMAP.md) | **Binding** | Rewritten for STUZHA; S0–S\* phase plan. |
| [../ATTRIBUTIONS.md](../ATTRIBUTIONS.md) | **Binding** | Fork section added; inherited third-party asset and source attributions remain legally and morally binding for all inherited code and assets kept in the repository. |
| [../README.md](../README.md) | **Binding** | Rewritten this round as the public STUZHA face: live status, S0–S7 plan, development, credits and no-`LICENSE` statement. |

## Active STUZHA canon and validation note

New and rewritten STUZHA documents that govern the fork and supersede inherited contracts where they overlap: [charter.md](charter.md), [adr/0016.md](adr/0016.md), [../ROADMAP.md](../ROADMAP.md), [architecture.md](architecture.md), [STATE.md](STATE.md), [../README.md](../README.md), [hosting.md](hosting.md), [slices-s1.md](slices-s1.md), [design-stuzha-light.md](design-stuzha-light.md), [design-stuzha-stone.md](design-stuzha-stone.md), [design-stuzha-ice.md](design-stuzha-ice.md), [design-stuzha-lamp.md](design-stuzha-lamp.md), [design-stuzha-rooms.md](design-stuzha-rooms.md), [design-stuzha-chrome.md](design-stuzha-chrome.md), and [design-stuzha-words.md](design-stuzha-words.md).

`tools/records-check.mjs` still checks inherited byte caps, token/label invariants, and `docs/*.md` pointers across the core records, the 14 inherited `docs/design-*.md` files, [briefs/ROUNDS.md](briefs/ROUNDS.md), [decisions.md](decisions.md), and [parking-lot.md](parking-lot.md). Fork record caps (DEC-088): `AGENTS.md` 5,000 B; `ROADMAP.md` 20,000 B; `docs/charter.md` 10,000 B; `docs/architecture.md` 32,000 B (H2 8,000 B). Pointer, token and label checks pass.
