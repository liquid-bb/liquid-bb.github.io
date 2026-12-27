
# STUZHA — chrome, threshold cards and room index

**Head:** `look-chrome` · **status:** implementation specification · **scope:** DOM overlay only. This head changes no source, wording, scene or `/notes`; the implementation slice applies the decisions below.

## 1. The chrome read

STUZHA's interface is a cold museum label laid at the edge of a tall, dark frame. Old Standard TT supplies the title and place names; WP Sans supplies time, controls and transient information. The title is printed, not inscribed, embossed or drawn as a logo. Small type is quiet but never deliberately illegible. Empty space belongs to the palace.

The four look laws apply directly: chrome never makes stone look lighter than air; no flame colour, warm hover or warm selection enters the interface; controls remain small and leave the centre and upper height unobstructed; the darkest card is blue-black with visible rules and secondary ink, never a featureless black menu.

This is an original composition: a top-left printed title, a one-line clock, a hairline time control, edge-aligned temporary labels and a plain native dialog. It takes no lettering, menu arrangement, frame, icon, animation, wording or sound from any game. Its references are old Petersburg book printing, archival catalogues and this project's own DOM.

Chrome serves the scene by naming the place, making time and navigation operable, and withdrawing. It does not explain lamps, measure cold, display inventory, frame the viewport or become a game menu.

## 2. Foundations and tokens

Add these overlay tokens. Existing geometry not explicitly replaced remains inherited. Values are sRGB, not linear scene values.

| Token | Value | Use |
| --- | --- | --- |
| `--font-display` | `"Old Standard TT", "WP Serif Fallback", Georgia, "Times New Roman", serif` | Wordmark, visible index heading, invented place names |
| `--chrome-paper` | `#F2F4F1` | Wordmark, hover/focus ink, current room |
| `--chrome-ink` | `#E3E9E6` | Card titles, recovery text, dialog primary ink |
| `--chrome-muted` | `#C3CFCC` | Subline, clock, resting controls, load line |
| `--chrome-dim` | `#BDC8C5` | Temporary travel hint only |
| `--chrome-deep` | `#05080A` | Threshold card, recovery ground, legibility keyline |
| `--chrome-ground` | `#11181C` | Season list and room-index ground |
| `--chrome-rule` | `#65747A` | Dialog/list border and essential graphical structure |
| `--chrome-separator` | `#334047` | Decorative row separators only |
| `--chrome-frost` | `#B9C4C8` | Current-room marker only; never a glow |
| `--chrome-fade` | `240ms` | Existing card/caption opacity law |
| `--title-fade` | `600ms` | Title arrival, equal to `massingFadeMs` |
| `--chrome-inset` | `24px` | Existing fixed inset |
| `--chrome-gap` | `8px` | Corner stack and small vertical rhythm |

Replace the dialog's local `--ground/--ink/--ink-2/--rule-strong` values with aliases to these tokens, not a second palette. `--chrome-size` remains `14px`, `17px` at ≥1600 and `20px` at ≥1920; `--hint-size` remains `12px`, `14px` and `16px`. Chrome line-height is `1.5` unless a fixed display line box is stated.

Scene text uses muted or stronger, except the travel hint. Its legibility keyline is `1px 0 0 #05080A, -1px 0 0 #05080A, 0 1px 0 #05080A, 0 -1px 0 #05080A, 0 2px 4px rgba(0,0,0,.82)`. Card/dialog text has `text-shadow:none`. This is a local text outline, not bloom, a halo effect, a panel behind the whole header or a full-screen grade.

All interactive text retains colour plus underline on hover/focus, with `text-underline-offset:4px`. `:focus-visible` adds `outline:2px solid var(--chrome-paper); outline-offset:3px`; over the scene add a `0 0 0 1px var(--chrome-deep)` separation shadow. Forced-colors mode uses `outline:auto`, system colours and no keyline reliance. Hover decoration applies only under `(hover:hover)`; focus behaviour is pointer-independent.

## 3. Title composition

`header#title` remains fixed at `top:24px; left:24px`, without a panel or full-width scrim. Add one `p#subline` between `h1#wordmark` and `p#timeline`; `look-words` supplies all text. Reserve `max-width:min(24rem,calc(100vw - 136px))`, so the language control never overlaps it. The title is left-aligned in Russian and English.

The wordmark is Old Standard TT regular, one short line, with no forced uppercase, italic, small caps, faux bold, letter-by-letter treatment or logo device. Its base face is `400 42px/44px`, tracking `0.02em`, paper. The subline is WP Sans `400 13px/18px`, tracking `0.01em`, muted, `margin:4px 0 0`, at most two lines. It is descriptive printing, not a second display title.

The timeline follows the subline by `8px`. The whole header has one opacity arrival; wordmark, subline and clock never perform separate entrances. Fixed line boxes and the reserved width contain fallback-font swap without moving another fixed control.

| Viewport | Wordmark | Subline | Title max-width |
| --- | --- | --- | --- |
| 768–1599 | `42/44px` | `13/18px` | `min(24rem,100vw - 136px)` |
| ≤767.98 and >480 | `38/40px` | `13/18px` | `calc(100vw - 136px)` |
| ≤480 | `34/36px` | `12/17px` | `calc(100vw - 128px)` |
| ≤380, including 360 | `32/35px` | `12/17px` | `calc(100vw - 128px)`; `232px` at 360 |
| ≥1600 | `46/48px` | `14/20px` | `26rem` |
| ≥1920 | `50/52px` | `16/22px` | `28rem` |

The same cold paper and keyline serve noon, dusk, night and white night; there is no time-dependent UI theme. Bare pale noon air is not treated as sufficient contrast by itself. The sitting checks that the keyline reads as a thin dark edge rather than a cartoon outline.

## 4. Full element specification

“Inherited” means the current rule and host behaviour remain as summarised in the round facts. Scene-ink rows use the §2 keyline unless exempt.

| Element | Face, size, weight, tracking | Colour/shadow | Anchor, spacing, states and narrow values |
| --- | --- | --- | --- |
| `#wordmark` | Display `400 42/44`, `.02em`; §3 tiers | Paper; keyline | `margin:0`; inherited title anchor; no hover |
| `#subline` | WP Sans `400 13/18`, `.01em`; §3 tiers | Muted; keyline | `4px 0 0`; maximum two lines; no ellipsis |
| `#timeline`, `#clock`, `#clock-date` | WP Sans `400 15/22`, tracking `0`, tabular numerals | Muted; keyline | `margin:8px 0 0`; inherited `nowrap`; one line |
| Timeline tiers | `14/20` ≤480; `17/24` ≥1600; `20/28` ≥1920 | Same | At 360 shorten date wording, never type or hit area |
| `#season` | Inherit timeline, weight `400` | Muted; hover/focus/expanded paper | Inherited `margin-left:8px`, `padding-right:11px`, 4px chevron and offsetLeft list positioning |
| `#season-list` | WP Sans `400 15/22`; selected `500` | Ground; muted options; paper current/hover/focus | Ground background, `1px` rule, radius `3px`; inherited position; `padding:12px 20px`; min `10rem`; max `calc(100vw - 48px)`; no shadow |
| Season options | Inherited `15/22` | Muted; states above | `min-height:32px; padding:5px 0`; ≤767.98 `min-height:44px; padding:11px 0`; no row slide |
| `#lang-toggle` | WP Sans `500 var(--chrome-size)/1.5`, `.02em` | Muted; hover/focus paper; keyline | Inherited top-right `#controls`, `top/right:24px`, `gap:16px`, `z-index:2` |
| `#notes-link` | Same register as language toggle | Same | Inherited left `24px`, bottom `40px`; ≤767.98 bottom `64px`; no underline at rest |
| `#index-open` | Same register | Same | Inherited corner-stack base, 8px gap and reserved hidden box; no layout shift |
| `#travel-hint` | WP Sans `400 var(--hint-size)/1.5`, `.01em` | Dim; keyline | Inherited centred bottom `69px`, `74px` ≥1600, `78px` ≥1920; `display:none` ≤767.98 |
| `#edge-prompt` | WP Sans `500 var(--hint-size)/1.5`, `.01em` | Muted; hover/focus paper; keyline | ≥768 centred bottom `24px`, `34px` ≥1920, `nowrap`; narrower inherited right-aligned stack slot; hidden state remains noninteractive |
| `#caption-title` | Display `400 28/34`, `.02em`; `24/30` ≤767.98; `22/28` ≤480; `32/38` ≥1600; `36/42` ≥1920 | Ink on solid deep; no shadow | Right-aligned, balanced; `padding:12px 16px`, ≤480 `10px 12px`; `border-right:1px solid var(--chrome-rule)`; inherited stack maximum widths and bottom `40/64px` |
| Place-name lines in card | `span` invented name in display face; true room name beneath in WP Sans `400 12/18`, `.02em`; `14/20` ≥1600, `16/24` ≥1920 | True name muted | True-name block `margin-top:4px`; wrapping allowed, no ellipsis; longest RU/EN names tested at the 360px stack width |
| `#load-line` | WP Sans `400 var(--hint-size)/1.5`, `0`, tabular | Muted; keyline | Inherited right alignment, `display:none` off, armed/open/bytes/assemble/failed states and 8px stack gap; content changes never animate |
| `#caption` | Inherited WP Sans chrome register | No visible rendering | Remains `display:none` at every width; not `aria-hidden` as a substitute for the existing host pattern; its data writes continue |
| `#caption-live`, `#scene-announcement`, help spans | Nonvisual | None | Existing `.sr-only`, live-region politeness and descriptions unchanged; no duplicate visible caption |
| `#scrub` | Non-type control | Track muted at `.62`; thumb paper; both have a 1px deep separation shadow | Inherited full-width bottom `0`, height `32px`, 1px track and 4×12 thumb; ≤767.98 bottom `12px`, height `44px`, 3px track, `touch-action:none`; keyboard focus ring inset 2px |
| `#touch-rail` arrows | WP Sans `500 27px/1`; `24px` glyph ≤767.98 | Wide muted, focus paper, keyline; narrow paper on `rgba(5,8,10,.78)` disc | Host's 72×41 minimum, 8px gap, 24px+safe-area inset and 7% shift unchanged; narrow minimum 48×48, 50% radius; disabled arrow alpha `.38`; no added icon |
| `#index-dialog` | WP Sans `400 15/22` base | Ground, ink, `1px` rule, radius `3px`; backdrop `rgba(5,8,10,.72)` | Native centred; width `min(26rem,calc(100vw - 48px))`; ≤480 width `calc(100vw - 32px)`; padding `20px 24px`, ≤480 `16px`; max-height `min(76vh,36rem)`; overflow auto |
| `#index-dialog-title` | Display `400 28/34`, `.02em`; `24/30` ≤480 | Paper; no shadow | Visible, no longer clipped; `margin:0 0 12px`; remains the dialog's accessible label |
| `#index-list` and buttons | Invented name display `400 20/26`; true name WP Sans `400 13/20`; current display name paper | Resting names muted; true names muted; hover/focus paper | List unstyled/reset; button width 100%, text left, `padding:10px 0`, minimum 64px, narrow minimum 72px; decorative bottom separator; 2px transparent inline-start bar and 10px padding reserved on every row |
| Current index row | Same faces; no faux display bold | Paper plus `2px` frost inline-start bar | `aria-current=true` remains the semantic state; frost is not the sole indication because paper and semantic state also change |
| `#scene-recovery` | WP Sans `400 var(--chrome-size)/1.5`; reload `500`, `.02em` | Deep full ground; paragraph ink; reload muted, hover/focus paper | Inherited centred fixed inset, 24px padding, 8px gap and z-index; reload keeps 44px narrow hit area |
| `#controls`, `#chrome-row`, `#corner-stack` wrappers | No type of their own | No additional backgrounds | Existing positioning, safe stack geometry, pointer-events and hidden-box behaviour unchanged except stated card colours |
| `#hud` | **Excluded and unchanged** | Unchanged | Debug only; never restyled as visitor chrome |

The card is deliberately small and temporary; it is not a centred modal. Its deep backing guarantees a quiet reading surface while the scene remains visible around it. At 360 the inherited corner-stack cap is intentionally retained: long names wrap in balanced lines rather than overlapping the notes link.

Existing narrow 44px pseudo-element hit areas on season, language, notes and index opener remain exactly `top/bottom:-12px; left/right:-8px`, with `touch-action:manipulation`. The season list, dialog and card remove text-shadow. No control is added for lamps, rooms, sound, settings or progression.

`/notes` remains the engineering facade-spec viewer for S0/S1: its own CSS and WP Sans/WP Serif treatment stay unchanged, it receives no Old Standard preload, and this document authorises no redesign there. A later, separately scoped slice may revisit that decision.

## 5. Motion and arrival

Arrival uses the existing host state and constants; no second timer or main-thread animation loop is introduced. At `t=0` arrival and massing begin. The header remains hidden through `ARRIVAL.titleHoldMs = 240ms`. At `t=240ms`, the host reveals it and the whole header fades opacity `0 → 1` over `600ms`, `ease-out`, finishing at `t=840ms` with the massing fade. There is no rise, translation, scale, blur, tracking change or stagger. After arrival the title is persistent and does not pulse or retreat.

An airlock's existing `holdMs:800` is a state hold, not an extra CSS delay. On entry, the threshold title and load-line boxes assume their existing states; title opacity fades `0 → 1` in `240ms ease`, stays ink through the hold, and fades `1 → 0` in `240ms ease` when the host releases the card, not before the 800ms hold unless the host already permits that. Loading stages and numerals update as content, without sliding or counting animation. The visual treatment never extends loading or changes navigation state. The touch rail keeps its existing opacity yield while the title is visible and never moves its box.

Season-list and dialog opening are cuts. Only existing text `color` transitions (`160ms ease`) and specified opacity transitions (`240ms`; title `600ms`) remain. Reduced motion removes all chrome transitions: the header cuts at the same host reveal boundary, cards and rail visibility cut, and the 800ms state hold is not replaced by a decorative animation. Content is never delayed merely to finish a fade.

Never animate shimmer, strobe, flicker, glow, flame colour, snow on text, gradients, font size/weight/tracking, layout dimensions, parallax, card rise, letter stagger, spinner, progress theatre or menu entrances. Clock and byte changes are plain text updates.

## 6. Typefaces and font pipeline

Old Standard TT regular is the only added face and weight. WP Sans 400/500 remains all small chrome; WP Serif 400 and its existing subsets remain in `src/fonts.css` for `/notes` and legacy use, but no index element should request WP Serif after this change. There is no bold or italic Old Standard download and no synthetic display bold.

Decision 9's licence and coverage are **assumptions to verify, not merge-clear facts**. Use the unmodified upstream `OldStandard-Regular.ttf` from the Google Fonts `ofl/oldstandardtt` source, pinned to a recorded repository commit, vendored at `tools/fonts/sources/old-standard-tt/OldStandard-Regular.ttf` together with its upstream `OFL.txt`. Record source URL, commit SHA, copyright notice and any Reserved Font Names in `tools/fonts/SOURCES.md`. Confirm SIL OFL 1.1 and Cyrillic coverage before merging. If an RFN applies to the subset, use a licensed subset family name in the generated font while retaining Old Standard TT attribution; do not silently strip the notice. No runtime Google Fonts request is allowed.

Extend `tools/fonts/subset.py` and the identical charset contract in `tests/fonts.test.ts`. Required coverage is U+0020–007E; U+0400–045F; U+00A0, U+00A7, U+00AB, U+00BB, U+00B1, U+00B7; U+2009, U+2010–2015, U+2018–201A, U+201C–201E, U+2020–2022, U+2026, U+202F, U+2030, U+2032–2033, U+2039–203A; U+2116, U+20BD, U+2191, U+2193 and U+2212. Tests must additionally iterate every literal RU/EN title, subline and place name and require its code points in the final cmap, including `Ё/ё`. Missing glyphs block the build; no system-font fallback per letter is accepted.

`pnpm fonts` continues to create/probe `.venv`, use fonttools+brotli and emit WOFF2. Add output `public/fonts/old-standard-tt-400.woff2`; do not serve the TTF. Preserve the three IBM outputs. Keep IBM's notice and append the Old Standard notice with clear headings in `public/fonts/OFL.txt`, or emit a separately linked `OldStandard-OFL.txt` while retaining both notices in the public directory. The script prints all four output sizes and verifies both licence records.

Add one `@font-face` for `"Old Standard TT"`, weight 400, normal style, `font-display:swap`. Add `--font-display`; retain all existing stacks. The named fallback is **WP Serif Fallback, local Georgia**, initially retaining its exact `size-adjust:103.15%` is not to be copied: use the existing serif fallback's `107.88%`, ascent `95.01%`, descent `25.49%`, line-gap `0%`. The slice must measure Old Standard and Georgia metrics and record whether these overrides need adjustment; fixed title/card line boxes are normative. Swap may change glyph shape but must not move fixed controls, clip text or cause more than 1px line-box movement.

In `index.html`, replace the `/fonts/plex-serif-400.woff2` preload with `/fonts/old-standard-tt-400.woff2`; retain sans 400/500 preloads, `type=font/woff2` and `crossOrigin`. Thus the index still has exactly **three** preloads. Do not delete Plex Serif from public assets because `/notes` uses it. No package dependency is needed for the vendored pinned source; if the slice instead chooses an npm source, it must pin an exact version in both `package.json` and `pnpm-lock.yaml` and preserve the same verification gates.

Implementation file allowance: `index.html`; `src/style.css`; `src/fonts.css`; `tools/fonts/subset.py`, `subset.mjs`, `SOURCES.md` and the pinned source/licence; `tests/fonts.test.ts` and focused chrome tests; generated public WOFF2/OFL outputs. Only the minimal existing content/host regions may add the subline node and place-name line data. No `src/main.ts` refactor, UI framework, full-screen pass or new runtime font service.

## 7. Colour and contrast

Ratios below use WCAG relative luminance and are rounded to two decimals. Text requires 4.5:1; essential graphical rules/focus separation require 3:1. Disabled arrows are exempt but remain semantically disabled. Decorative separators are never the sole state cue.

| Ink/group | On deep `#05080A` | On ground `#11181C` | Direct on dusk fixture | Direct on night fixture | Elements |
| --- | ---: | ---: | ---: | ---: | --- |
| Paper | 18.17 | 16.09 | 7.45 | 17.66 | Wordmark; all hover/focus; narrow arrows; current index name |
| Ink | 16.32 | 14.46 | 6.69 | 15.86 | Threshold title; recovery paragraph; dialog primary |
| Muted | 12.55 | 11.12 | 5.15 | 12.20 | Subline, clock/date, season, language, notes, opener, true names, load line, prompt, wide arrows |
| Dim | 11.70 | 10.36 | 4.80 | 11.37 | Travel hint only |
| Frost | 11.28 | 9.99 | 4.63 | 10.96 | Current-room marker |
| Rule | 4.14 | 3.67 | — | — | Essential border, graphical minimum only |

The scene fixtures are conservative local test surfaces, not requests to change the grade: noon `#A0A6A2`, dusk `#465158`, night `#080D12`, white night `#6E797C`. At noon the deep keyline-to-scene ratio is **8.10:1**; at white night it is **4.48:1**. Every scene text glyph there uses the continuous keyline route: text-to-deep is the deep ratio in its row above, and deep-to-scene exceeds 3:1. At dusk and night, where a dark keyline can merge with the scene, direct text ratios in the table all exceed 4.5:1. Thus all four times pass without a theme switch. Flame and ice highlights are sampled as additional bright local surfaces; the same deep-keyline route applies.

The threshold title is measured directly on its solid deep card, not against a transparent average. Dialog and season-list rows are measured directly on ground. Focus/hover uses paper and therefore does not lower contrast. The scrub track/thumb and focus ring must also pass either direct 3:1 local contrast or the continuous deep-separation route; an alpha value alone is not accepted as proof.

The Node contrast check implements sRGB linearisation and `(L1+.05)/(L2+.05)`, asserts the table within `0.02`, and fails any token edit below target. Browser checks sample actual graded goldens around every text run at noon, dusk, night and white night, including the worst adjacent pale ice/flame pixel. If actual output is brighter than a fixture, that output replaces the fixture. The sitting must still judge halo legibility because a numerical keyline test cannot judge aesthetic harshness.

## 8. Budgets and slice assignment

This head consumes **0 code bytes now**. Assign its implementation to the S1 chrome slice: maximum **600 B gzip JS** from S1's 4,000 B reservation, leaving at least 3,400 B for S1 scene work; prefer markup/CSS-only behaviour. Do not touch S2's 8,000 B, S3–S5's 3,000 B each, or the 22,122 B reserved for S6/S7. The existing 350,000 B JS cap and decision 17 accounting remain authoritative; report actual baseline and delta rather than hiding CSS or font bytes in JS.

CSS delta allowance is **12,000 B source / 2,500 B gzip maximum**, within `src/style.css`, plus **1,000 B source** in `src/fonts.css`; `index.html` delta ≤1,500 B. No additional stylesheet, font loader library or runtime dependency. Zero draw calls, triangles, scene textures, shader materials or full-screen passes are added.

The Old Standard subset target is **≤48,000 B**, hard limit **64,000 B** WOFF2. Three index preloads must total **≤160,000 B**, and replacing the serif preload must increase their aggregate by no more than **32,000 B** over the recorded baseline. OFL/source files are not preloaded. If either font limit fails, reduce only unnecessary punctuation after wording review; never drop required Cyrillic or silently exceed the cap.

## 9. Checks and acceptance

1. Font test: pinned source/hash and licence present; four WOFF2 outputs build reproducibly; cmap satisfies the charset and every current RU/EN literal; no italic/bold request; exactly three index preloads; `/notes` has no Old Standard preload.
2. Token/contrast test: parse the computed custom properties, verify all stated sizes at 360, 480, 767.98, 768, 1600 and 1920 widths, and run §7's luminance assertions for text, focus and essential graphics.
3. Layout test in both languages: no horizontal overflow, title/language collision, clock wrap, clipped subline, unbalanced dialog overflow or corner-stack/notes collision. Include the longest place names at 360 and fallback-font swap; all fixed controls stay within 1px of their settled boxes.
4. Keyboard test: existing DOM tab order survives; invisible controls are not tabbable; season listbox keeps arrow/Home/End/Enter/Space/Escape behaviour and selected state; scrub works by keyboard; native dialog traps focus, closes with Escape and returns focus to its opener. Every action works without hover.
5. Touch test: use hit-testing at the visible glyph's extended edges, not only `getBoundingClientRect`; verify 44px pseudo-targets, 48px rail discs and 44px season rows. Browser pinch zoom remains browser-owned and no double-tap zoom is introduced.
6. Motion test with emulated `prefers-reduced-motion`: no chrome CSS animations/transitions, title/card/rail states cut, no content delay, and live numerals still update. Normal arrival completes at 840ms and the airlock visuals respect the host's 800ms hold.
7. Accessibility: Lighthouse accessibility **≥95**, automated axe scan with no serious/critical violations, accessible names/descriptions unchanged, visible focus in forced-colors, and no duplicate live-caption announcement. Test Russian first and English second.
8. Visual goldens cover title and each transient element over noon/dusk/night/white night, the deep threshold card, open season list, open index, recovery and both rail states. Rebaseline only at the phase close under the existing policy.

Only the sitting can judge whether Old Standard feels like old Petersburg printing rather than a fantasy logo, whether the title arrives with sufficient restraint, whether the keyline is too heavy, whether wrapped narrow cards feel like labels rather than menus, whether swap is perceptible, and whether the visitor still feels small inside a tall frame. No screenshot was available to this head; those judgments are explicit live-URL acceptance gates.

## 10. Boundaries and handover

| Receiver, in order | What this head hands over | What remains outside this head |
| --- | --- | --- |
| `look-words` | Fixed line boxes, wrapping rules and both name levels | Final wordmark casing, subline, short clock/date forms, invented/true place names, hints, errors and all captions; supply longest RU/EN strings early and make no type substitutions |
| `look-lamp` | No warm UI token and no lamp-related interface | No lamp control, counter, indicator, hover accent or lit-colour CSS accent; `FLAME_HEX` never enters chrome |
| `look-light` | Four local contrast fixtures and the request for actual worst-pixel goldens | Sky, haze, exposure and time behaviour remain unchanged; no UI-driven full-screen grade |
| `look-stone` | Chrome remains cold, small and subordinate to stone | No stone value changes and no lightening of stone to support text |
| `look-ice` | Pale ice is a required contrast torture surface | No ice value, roughness or highlight changes for UI; frost is only the small current-room marker |
| `look-rooms` | Card/name composition and the visible native index | Supply room order, airlock identity and true-name associations; no fixture toggle, new room control or card-timing change |
| Implementation slice | Exact files, tokens, geometry, arrival/card motion, font gates, budgets and tests above | Implement without a framework or `main.ts` refactor; preserve existing exports/host semantics, record actual bytes/ratios, keep `/notes` unchanged and return unresolved metric/licence facts before merge |

The implementation is done when every visible element has its specified face, size, colour, spacing, wide/narrow behaviour and state; the three-preload font build is licensed and Cyrillic-complete; all contrast and keyboard/touch/reduced-motion checks pass; and the sitting accepts the title's arrival and restraint.
