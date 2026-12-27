# STUZHA: words

**Head:** `look-words` · **Status:** text contract · **Scope:** title, subline, place names, card lines and a voice guide, in Russian and English. No source changes here. S1 and the room phases copy the strings from this file.

Items marked **(assumed)** were not visible in the material this was written from. The slice checks them before it builds.

## 1. How the words behave

The words are labels in a cold museum. They name the place, say one plain thing about it and stop. Fear and grandeur come from the frame, the stone and the dark.

- Russian is the default and is written first. English is a second original with the same facts.
- Every invented name has its true name with it on the card and in the index.
- No quests, warnings, legends, item language or chosen visitor. Nothing is quoted or adapted from any game.
- `STUZHA` in capitals is the project name in documents. It never appears that way on screen.

In the tables, `\u00A0` is a NO-BREAK SPACE, as in the dictionaries.

## 2. Title and page metadata

| Key | Russian | English |
| --- | --- | --- |
| `chrome.wordmark` | `Стужа` | `Stuzha` |
| `chrome.subline` (new) | `дворец, который зима оставила себе` | `the palace winter kept` |
| `chrome.titleMain` | `Стужа\u00A0— Зимний дворец` | `Stuzha — the Winter Palace` |
| `chrome.descriptionMain` | `Тёмная сказка о Зимнем дворце в Санкт-Петербурге: зима вошла и осталась, река замёрзла на лестнице. Прогулка в браузере по петербургскому времени.` | `Stuzha is Russian for bitter cold. A dark fantasy of the Winter Palace in Saint Petersburg: winter came in and stayed, and the river froze on the stairs.` |

**Wordmark.** One capital, then lower case. In a serif face, full capitals would look like a game logo. One capital looks like a book's title page.

**Subline.** Lower case, no full stop, because it continues the wordmark. The Russian has 34 characters and should wrap to two lines at 360 px. The English has 22 and should stay on one.

**Page title.** It carries the true name, so a browser tab or search result says which palace this is.

**Description.** The two versions differ on purpose. English readers need the word explained once, and this is the only place that does it. The Russian uses the space for the Petersburg clock.

If `index.html` holds its own copies of the title or description **(assumed)**, they change with the dictionaries.

## 3. Place names

| Place | Invented name, RU | True name, RU | Invented name, EN | True name, EN |
| --- | --- | --- | --- | --- |
| Square | `Площадь без следов` | `Дворцовая площадь` | `The Square Without Footprints` | `Palace Square` |
| Gallery | `Галерея задутых свечей` | `Галерея Растрелли` | `The Gallery of Snuffed Candles` | `Rastrelli Gallery` |
| Jordan | `Речная лестница` | `Иорданская лестница` | `The River Stair` | `Jordan Staircase` |
| 1812 | `Зал заиндевевших лиц` | `Военная галерея 1812\u00A0года` | `The Hall of Rimed Faces` | `Military Gallery of 1812` |
| St George, S6 only | `Пустой престол` | `Георгиевский зал` | `The Empty Throne` | `St George’s Hall` |

### Keys

- `data.title*` keeps its meaning: the true name. Existing callers that need the real room stay correct.
- The invented names get new keys: `data.placeSquare`, `data.placeGallery`, `data.placeJordan`, `data.place1812`. S6 adds `data.placeStGeorge`.
- `data.title1812` is shortened. It now reads `Военная галерея 1812\u00A0года\u00A0— через Гербовый зал` / `Military Gallery of 1812 — through the Armorial Hall`. The second half is a route note, not a name. S5 moves that fact into the caption for `m0`.

### Spelling

- Russian names capitalise the first word only. English names use title case and always keep `The`.
- On screen, names have no quotation marks, italics or full stop.
- "Rimed" stays because it is the exact word for this frost. By ear it can pass for "rhymed", so the true name and card line make the sense clear.
- Never shorten that name to "Hall of Faces". That phrase belongs to another well-known fantasy work.

### Composition

| Where | Form |
| --- | --- |
| Threshold card | Two lines: invented name in the display face, true name beneath in WP Sans |
| Room index | The same two lines in each row, with no card line |
| Door prompt, visible | Verb and invented name: `Войти · Речная лестница` / `Enter · The River Stair` |
| Door prompt, accessible name | The visible text, then the true name in brackets: `Войти · Речная лестница (Иорданская лестница)` / `Enter · The River Stair (Jordan Staircase)` |
| Any spoken place announcement | `Речная лестница (Иорданская лестница)` / `The River Stair (Jordan Staircase)` |

The brackets are joined in code, like the existing `·`, and need no key.

## 4. Card lines

A card line says one thing about the place that its name leaves open. It is optional reading. The airlock hold may be only 800 ms, so nothing the visitor needs goes here and the hold is not lengthened for it.

| Key | Russian | English | Ships in |
| --- | --- | --- | --- |
| `data.lineSquare` | `Снег лежит ровно. Ваших следов тоже нет.` | `The snow lies smooth. You leave no footprints either.` | S1 |
| `data.lineGallery` | `Сквозняк прошёл здесь раньше вас.` | `The draught came through before you.` | S3 |
| `data.lineJordan` | `Река поднялась по ступеням и замёрзла.` | `The river came up the steps and froze there.` | S4 |
| `data.line1812` | `Иней лёг на портреты. Лица ещё видны.` | `Frost has settled on the portraits. The faces still show.` | S5 |
| `data.lineStGeorge` | `Здесь никто не сидит. Зиме трон не нужен.` | `No one sits here. Winter needs no throne.` | S6 |

**Why these lines**

- **Square:** the visitor walks and the snow does not change. The line admits it, so a limit of the scene becomes part of the place.
- **Gallery:** a draught is an ordinary reason for blown-out candles, and needs no villain.
- **River Stair:** this is the whole premise in one sentence.
- **Rimed Faces:** the portraits show real people. The frost is on the paint, and no line makes the sitters ghosts or enemies.
- **Empty Throne:** provisional. S6 confirms it against the finished room.

**Rules for a card line**

1. At most 60 characters and two short sentences. The longest here has 57.
2. True at every hour and season, with the lamp lit or unlit, on a first visit or a tenth.
3. No promise of light or warmth. The flame says that itself.
4. No brightness or colour that the four look laws would contradict.
5. It ships with its room's phase, because it describes a finished room. Until then the card shows only the two names and leaves no gap.

### One addition to the card

The visible parts of `look-chrome` give the card two name lines and no place for a third. S1 adds one block below the true name:

- the same face, size, tracking and muted colour as the true name;
- `margin-top:8px`, wrapping allowed, no ellipsis;
- it appears and leaves with the card, with no motion of its own;
- it is ordinary readable text, but is not added to a live announcement.

If the block breaks the 360 px card, drop the card line at that width and keep both names.

## 5. Other visible strings

### Changed

| Key | Russian | English | Reason |
| --- | --- | --- | --- |
| `index.current` | `Вы здесь` | `You are here` | The square and the stair are not halls; this is true everywhere |

### Unchanged

| Strings | Why they stay |
| --- | --- |
| `index.open`, `index.title`: `Залы` / `Rooms` | Short and clear; the button and heading match |
| `chrome.doorEnter`, `chrome.doorBack` | Plain verbs that already fit |
| `chrome.travelHint`, `chrome.travelHintTouch`, touch rail labels | Instructions should sound like instructions |
| `chrome.load.*` | Honest and quiet; "The room did not open" already suits the world |
| `chrome.sceneUnsupported`, `chrome.sceneInterrupted`, `chrome.sceneReload` | An error is no place for atmosphere |
| Season names, season help, scrub label and help, scene help | Functional and accessible text |
| `chrome.canvasLabel` | Tells assistive technology which real building this is |
| `chrome.notesLink`, `chrome.backLink`, `chrome.descriptionNotes`, all `notes.*` | `/notes` is about the real facade and uses true names |

If `/notes` also prints `chrome.wordmark` **(assumed not)**, S1 gives it the old text under its own key so the page does not change.

### Clock and date

- The clock and the wide date keep their present format.
- At 480 px and below, the Russian date drops the year: `16 ноября`. Months are not abbreviated.
- The English date stays in full ISO form at every width: `2026-11-16`. Without the year it would be ambiguous, and it should fit. S1 measures both at 360 px.
- The brief asks for ISO dates in both languages, but the header of `src/i18n/format.ts` says Russian uses a worded date with ISO as fallback. This document follows the code.

### The lamp's name

«Полынья» / the Polynya stays a name in the documents and does not appear on screen. If a later caption must mention the lamp, it says `лампада` / `lamp`.

## 6. Voice guide for later captions

1. **Place first, then the thing.** Say where the visitor stands, then what is in view, in one or two full sentences of at most 120 characters in all.
2. **Plain words, present tense.** Use a concrete noun and a working verb; leave out similes and mood words such as "ancient", "cursed" or «зловещий».
3. **Only what is there.** Describe what this stop shows at any hour, in any season and lamp state; no quests, items, warnings, legends or absent characters.
4. **Clear by ear alone.** The caption is the accessible description, so it must make sense without the picture, the previous stop, a stop id or a project term such as "airlock".
5. **Same facts in both languages.** Write Russian first, keep facts and order the same in English, let each sound natural, and keep real names exact.

**Example, not a final caption**

| | Russian | English |
| --- | --- | --- |
| Do | `Подножие лестницы. Лёд спускается по ступеням до самого пола.` | `The foot of the stairs. Ice runs down the steps to the floor.` |
| Don't | `Проклятая лестница хранит тайну тех, кто не дошёл.` | `The cursed stair keeps the secret of those who never arrived.` |

**Moving between stops**

- Each caption adds one new thing. It does not repeat the card line.
- It holds when the visitor arrives from either direction, so it avoids "you have just passed".
- Directions are from the visitor's view at that stop: ahead, behind, left, right.
- It describes the place, never the camera.
- Address is «вы» in lower case, and "you" in English. Use it only when needed.

**When captions change**

| Phase | Captions |
| --- | --- |
| S1 | `s0`, `s0b`, `s1`, `sh`, `shb` |
| S3 | `g0`, `g0b`, `gj`, `gjb`, `g1`, `g2` |
| S4 | `j0`, `j1`, `j1b`, `j2`, `j2b`, `j3`, `j4` |
| S5 | `m0`, `m1`, `m2`, `m3`, `m3b`, `m4` |
| S6 | `h0` to `h4` |

Until its phase, each room keeps its present captions. The English `g1` ("compression") and `g2` ("the door (airlock)") need the most care: they say less than the Russian and mean little by ear.

## 7. Fit and size

**Longest strings for layout tests**

| Slot | Russian | English |
| --- | --- | --- |
| Invented name | `Галерея задутых свечей`, 22 characters | `The Gallery of Snuffed Candles`, 30 |
| Longest single word in a name | `заиндевевших`, 12 | `Footprints`, 10 |
| True name | `Военная галерея 1812\u00A0года`, 25 | `Military Gallery of 1812`, 24 |
| Card line | the Empty Throne line, 41 | the Rimed Faces line, 57 |

**Font subset.** Old Standard TT sets only the wordmark, the index heading and the invented names. Those strings contain only letters and spaces. Keep `Ё` and `ё` in the subset for later names. Digits, the apostrophe and the dash occur here only in WP Sans or metadata.

**Bytes.** The new Russian strings and their keys come to roughly 0.8 kB before compression. The estimate for the Russian chunk is under 800 B gzip, against about 4,035 B spare. English adds a little less. Each phase records the real figure.

## 8. Checks

1. Both dictionaries have the same keys, and every string in sections 2 to 5 matches this file exactly.
2. Russian strings use `ё`, and a NO-BREAK SPACE before every em dash and between number and unit.
3. No invented name appears on the card or in the index without its true name.
4. At 360 px in both languages: the subline takes at most two lines, the clock takes one, and no name is clipped on the card or in the index.
5. Pinned tests and fixtures change only for `chrome.wordmark`, `chrome.titleMain`, `chrome.descriptionMain`, `data.title1812`, `index.current`, the new keys and the short Russian date.
6. Each card line is checked against its finished room. In S1, the snow must be smooth and the visitor must leave no prints **(assumed)**. If either is false, the line changes.
7. The names and lines were written as originals, but no search was run. Search the five English and five Russian names before S1 goes live.

Only the owner's sitting can judge whether `Stuzha` in mixed case has enough weight, whether the card line is welcome or one line too many, and whether the Russian sounds natural aloud.

## 9. Handover

| Receiver | What it gets |
| --- | --- |
| S1 | Title, subline, metadata, four pairs of names, the square's card line, the extra card block, `index.current`, the short Russian date and the square's captions |
| S3, S4, S5 | One card line each, and the voice guide for that room's captions; S5 also moves the Armorial Hall route note into `m0` |
| S6 | `data.placeStGeorge`, `data.lineStGeorge` and captions `h0` to `h4` |
| `readme`, `charter` | The project name `STUZHA`, the subline in both languages, and the rule that true names stay visible |
