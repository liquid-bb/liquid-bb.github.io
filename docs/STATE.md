# State
Start with AGENTS.md and this file only. Live state holds open work for the STUZHA fork; Recent is an index, not a history. Update it in the same integration that changes the facts. Read standing protocol at the moment indicated below.

## Live state
### Now
Tree: main @ retire-st-george · STUZHA S1 scene half landed (owner sitting owed)
Phase: S1 (The Square) — scene half landed; cards 9a–13b wait reopen after the owner's look
Live: https://liquid-bb.github.io/ (fork `liquid-bb/liquid-bb.github.io`)
Wave: S1 scene half landed — cards 1, 8, 6, 7a, 7b, 2a, 5a, 2b, 5b, 7c, 3a, 5c, 3b, 4a, 4b, plus 3b-night, 7b-ground and 5c-asset
Lanes: none open
Checks: `pnpm validate` green; JS 309,287 / 350,000 gz (S1 +2,409 of 4,000); chromium e2e 86/87 (seed fix passed alone); pixel goldens not re-baselined
Owed:
- Owner look at the live URL (round-2 report links) before cards 9a–13b reopen
- Replace the exposed liquid-bb token
- Enable fork workflows in Actions, then read the first push-triggered run (manual dispatch until then)
Recent: stuzha S1 scene half (2026-12-27) — cards 1–8, 3b, 4a, 4b; design reply 37; round-2 records

## Standing protocol
### Session start
On macOS: `cd ~/Documents/liquid-bb.github.io && /usr/bin/git pull --ff-only origin main`, then read the start pack (`AGENTS.md` + `docs/STATE.md`). Use `/usr/bin/git` for network operations, not `/usr/local/bin/git`; on Windows use native Git. Stage your own paths by name; never `.DS_Store`, `dist`, or `probes/`.

### Read map
- Start: AGENTS.md + docs/STATE.md. Check README.md on first checkout or public-entry changes.
- World & scope: docs/charter.md, docs/adr/0016.md, and ROADMAP.md before accepting scope or behavior.
- S1 target & architecture: docs/slices-s1.md and docs/architecture.md (read the applicable boundary; read the whole architecture only for cross-system wiring).
- STUZHA design canon: docs/design-stuzha-light.md, docs/design-stuzha-stone.md, docs/design-stuzha-ice.md, docs/design-stuzha-lamp.md, docs/design-stuzha-rooms.md, docs/design-stuzha-chrome.md, and docs/design-stuzha-words.md.
- Inherited contracts vs history: docs/INHERITED.md (names which inherited design docs still bind the code and which are history).
- Budgets & decisions: read docs/budget-ledger.md before planning and reserve before the first shared-line commit; read docs/decisions.md by DEC (new STUZHA decisions continue at `DEC-065+`).
- Relay & ops: docs/relay.md to compose a brief or take a reply; docs/traps.md for transport traps; docs/ops.md for gate, merge, or close.
- Attribution & history: ATTRIBUTIONS.md and docs/artistic-license.md at source/deviation admission or audit; docs/briefs/ROUNDS.md and docs/parking-lot.md for original-project history.

### Record law
At a flip, rewrite the bullet/row/cell; move displaced bytes to a round archive under `docs/archive/` in the same commit. Transfer surviving debts before dropping their pointer. Cite keys/anchors, not lines. Start pack ≤15,000 B; STATE ≤10,000 B. Tree: `main @ <lane> · <note>` matching the ledger snapshot prefix; one line ≤200 B, no costs/self-hash. Wave: ≤1 line/500 B. Lanes: unmerged only; name, branch, phase, and ledger key on one line ≤400 B. Owed: ≤12 lines, one item, closing event, and pointer per line ≤220 B. Recent: last three integrated lanes, dated keys on one line ≤300 B. DEC ≤1,500 B/entry; ROUNDS ≤1,000 B/row; design H2 ≤6,000 B. Count canonical UTF-8 bytes including line ends. `tools/records-check.mjs` blocks `pnpm validate`; see it for extended limits. Move text; never raise a cap.
