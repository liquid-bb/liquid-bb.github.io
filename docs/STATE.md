# State
Start with AGENTS.md and this file only. Live state holds open work for the STUZHA fork; Recent is an index, not a history. Update it in the same integration that changes the facts. Read standing protocol at the moment indicated below.

## Live state
### Now
Tree: main @ retire-st-george · S0 Threshold (fork baseline; ledger snapshot carries inherited label until first STUZHA code lane)
Phase: S0 (Threshold) — in progress; S1 (The Square) is the first visible milestone next (see ROADMAP.md and docs/slices-s1.md)
Live: https://liquid-bb.github.io/ (fork `liquid-bb/liquid-bb.github.io`, currently serving the inherited bright Winter Palace)
Wave: S0 docs complete and pushed on main — charter, ADR 0016, ROADMAP, architecture, STUZHA design specs, S1 slices, AGENTS, README, ATTRIBUTIONS, artistic-license fork section, hosting, DEC-065–088, INHERITED index and restarted STATE
Lanes: none open (no STUZHA code lane has started yet; S1 slices wait on S0 close)
Checks: `pnpm validate` green — records-check passes with fork caps (DEC-088): AGENTS 5,000; ROADMAP 20,000; charter 10,000; architecture 32,000 (H2 8,000); pointer, token and label checks pass
Owed:
- Token replacement after this round's push
- First push-triggered Actions run, and the e2e result of run 51630112104
Recent: none yet for STUZHA (inherited history ends at `main @ retire-st-george`; see docs/briefs/ROUNDS.md and docs/INHERITED.md)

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
