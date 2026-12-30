# Gleamroot: Strażnicy Kryształowego Drzewa — notes for Claude

Digital prototype of a board game: React 18 + TypeScript + Vite, three.js figures, vitest. The online server is a
separate repo next to this one (`../straznicy-krysztalowego-drzewa-backend`, Fly.io). The author writes in Polish:
answer in Polish; code, comments and commit messages in English; CHANGELOG.md and docs/ in Polish.

## Map
- `src/engine/` — rules, map, battles, bots (`ai/`); pure, deterministic. `src/engine/data.ts` holds every number of the game.
  `battle.ts` is the battle core; the faction parts are `battleFree/battleSwarm/battleTides/battleSands.ts` (re-exported from `battle.ts`: import from `./battle`).
  Copy a game state with `copyState` (`copy.ts`), not `structuredClone` (5× faster; keeps shared objects). Speed-ups must keep bot results identical (golden).
- `src/ui/` — screens: `App.tsx` (state, dispatch, shortcuts), `gameDialogs.tsx`, `AdventureView.tsx` (map; one hex: `MapTile.tsx`), `HeroSheet.tsx`,
  `BattleView.tsx` + `ArenaBoard`, `ActivationBar`, `ItemsPanel`, `BattleSidePanel`, `useBattleAnimations`,
  `useDeployment`, `battleStatus.tsx` (arena), `DuelView.tsx`, `SetupScreen.tsx` / `OnlineScreen.tsx` + `setupShared.tsx`,
  `FigureLayer.tsx` (3D), `arenaGeometry.ts`, `styles.css` (imports the files of `src/ui/css/` in the order that matters; phone layout: media queries, `COMPACT_QUERY` in common.tsx).
- `src/content/instrukcja.pl.md` — the in-game manual of the digital game (Zasady i karty → Instrukcja), rendered by `ManualView.tsx` / `manualDoc.ts` (TOC, search; `tests/manual.test.ts` checks links). Its English translation is `instrukcja.en.md` (same chapters in the same order, `@words:` for keywords; `tests/manual.test.ts` compares the two). **Update both in the same commit when a rule or feature changes.** `docs/zasady/INSTRUKCJA.md` is only the printable board manual.
- `src/content/powiesc.pl.md` is generated from `docs/swiat/POWIESC.md` (`python3 scripts/docs/ksiega_pdf.py --powiesc`); `powiesc.en.md` is edited in place, paragraph for paragraph (`--powiesc --en` makes its PDF). Change both together. The Chronicle: `src/content/chronicle.ts`, `quotes.ts`, `banter.ts`, `src/ui/ChronicleDialog.tsx`.
- `src/online/` — client of the game server (`api.ts`, `useOnline.ts`).
- **Interrupted work (limits, account change): read `docs/WZNOWIENIE.md` first** (running background jobs, worktrees, order of tasks).
- `docs/BACKLOG.md` — open work only; start here. `docs/archiwum/BACKLOG_ARCHIWUM.md` — balance measurements, old decisions, credit history (no tasks). `docs/zasady/NOTATKI_DLA_AGENTA_PLANSZOWKI.md` — the official
  rules and every rule decision (add new ones as a section). `docs/zasady/INSTRUKCJA.md` — player rulebook.
  `docs/technika/INFRASTRUKTURA.md` — servers, releases, secrets.
- **Board edition: finished (author, 30.12.2026).** Do not plan, remind of or suggest work on it; the files stay in `docs/wersja_planszowa/`.
- `tests/` — `golden.test.ts` (62 bot games hashed: any change to game results fails it; update the snapshot with
  `npx vitest run tests/golden.test.ts -u` only for intended rule/AI changes, and say so in the commit), `helpers/engine.ts`.

## Commands (Makefile; Node is in ~/.local/node, the Makefile adds it to PATH)
- `make check` — typecheck + all tests (~10 s). Before every commit. `make test-engine` / `make test-ui` for one half.
- `make zrzut Q='steps=400&until=battle&mode=pvp&seed=3' WIDOK=desktop|wielki|ultraszeroki|telefon|poziomo ELEMENT=.arena-frame` — small
  screenshot in `.tmp/` through a headless browser with its own Vite server on :5180. Query hook: App.tsx (`steps`, `reveal=1` (all tiles shown),
  `seed`, `mode`, `players`, `size`, `until=battle`, `battle=board`, `ruleset=board` for the board edition; digital is the default). For clicks/hover checks write a short script
  importing `openGame` from `scripts/browser/game.ts`.
- `npx tsx scripts/browser/telefon.ts [screens]` (`VIEWS=malypoziomo,laptop`, `SHOT=1`, `JOBS=6`) — the screen audit: content cut off with no way to scroll, covered buttons, texts over texts, on four phone sizes, a low laptop and a desktop; `npx tsx scripts/browser/dotyk.ts` plays with a finger. Run both after a layout change. Phone rules live in `src/ui/css/phone.css` (loaded near the end).
- `npx tsx scripts/browser/pokaz.ts <id,id> <out.mp4> move,attack,hit,die [columns]` — a film of units as the arena draws them (for the review form); `scripts/browser/atak.ts` gives a strip of pictures (`DIE=1` the death).
- `make podglad` — review page `.tmp/podglad/index.html` (open from the file system): every character of Stada, Klan, Przypływy, Kompania with its card, all animation loops, sound buttons and the full settlement screen per faction (`F='herds'` for one faction, `SKIP_SHOTS=1` regenerates only the HTML).
- **Panel testowy** (tylko build deweloperski, nigdy online): adres `?dev=1` albo Ctrl+Shift+D. Zmienia kopię stanu gry (`src/engine/dev.ts`, `src/ui/DevPanel.tsx`): zasoby, poziom i czary bohatera, artefakty, skarby, jednostki, „wybuduj wszystko”, odkrycie mapy, walka z neutralnymi i gotowe sceny (księga czarów w bitwie, osada z pełnym drzewkiem, legendarni neutralni, komplet Odłamków, okno skrzyni). Sprawdzenie: `npx tsx scripts/browser/panel-testowy.ts`. Funkcje dev są poza `applyAction`, więc golden i serwer ich nie widzą.
- **Języki (PL, EN):** gra jest napisana po polsku; angielski to słownik tekst-po-tekście (`src/i18n/en/*.ts`, klucz = polski tekst, `{0}` = dziura szablonu), nakładany na wyświetlany tekst przez `src/i18n/dom.ts` (MutationObserver, działa tylko przy EN), więc komponenty nic nie wiedzą o językach. Słownik to osobny plik ładowany dopiero dla EN (`src/main.tsx`, `setLang('en')` czeka na niego); nie importuj `src/i18n/en` w kodzie gry. Nowy polski tekst w kodzie = wpis w słowniku: `node scripts/i18n_extract.mjs --missing` (dodaj `--wide --caps` dla krótkich nazw bez polskich liter) wypisuje braki; `TEST_LANG=en npx tsx scripts/browser/telefon.ts` i `npx tsx scripts/browser/jezyk.ts en` pokazują teksty, które na ekranie zostały po polsku. Język: z przeglądarki (`navigator.languages`), wybór graczy w `localStorage` (`skd-lang`), `?lang=en` do testów; flagi w prawym górnym rogu ekranu startowego i menu oraz w Opcjach.
- `make sim-tabele GAMES=300` — Dawn win rates per mode/map/level (~30 s). Keep simulations under 3 minutes.
- Faction strength (backlog 105), all under 3 min each: `make raport-frakcji` (whole games, faction against faction) and `make raport-frakcji F=<id>` (worth of its mechanic, buildings and units); `npx tsx scripts/sim/arena-frakcje.ts` (armies and heroes; `1800 3|6` the arena); `zdolnosci.ts` (does the bot use abilities well), `grupa.ts` (a unit in a group), `potencjal.ts 10 --write` (refresh the potential tables after changing unit numbers: XP uses them).
- `make gry` („przeanalizuj gry”) — the games people played against the bot in the same place: decisions, battles, growth → `rozgrywki/RAPORT.md`, `analiza.json` (ignored by git). The development server writes every game to `rozgrywki/`; `SERWER=1` fetches the server's; plan of games: `docs/pomiary/PLAN_GIER.md`, started by `?plan=<id>` (`src/ui/planGames.ts`). Code: `scripts/gry.ts`, `scripts/gry/analiza.ts`.
- `make zgloszenia` — fetch bug reports from the server ("sprawdź zgłoszenia"): analyse, then consult the author.

## Working rules
- **Things for the author to review or decide go into the form** (`docs/PRZEGLAD.json`, `make przeglad` → :5190), not only into the chat. Answers: `.tmp/przeglad/odpowiedzi.json` (read them when the author says „gotowe”; then record the decisions in docs and remove the answered items from both files).
- One commit per change, with a player-readable Polish line in CHANGELOG.md under "W przygotowaniu" in the same commit.
  Commit freely; never push this repo (a push publishes the game). Backend: commit, push and `make deploy` freely.
- Check `git status` before committing: the IDE stages the author's big files (models, images) — never commit those
  or `.tmp/` (`.idea/` and `bug-reports/` are ignored). Stage files by name, not `git add -A`.
- UI changes: verify in the browser (`make zrzut` or a script), not only in jsdom tests.
- Never touch the author's own servers (game :5173, backend :8080, its data/): test servers use other ports and a
  scratch database (`PORT=8090 DATABASE_PATH=… ALLOWED_ORIGINS=http://localhost:5180`).

## Assets
- Every accepted graphic, animation, sound or music goes into the repo in the same session (sources in the cloud are not a backup).
  Keep it small: frame sheets/WebP instead of loose PNG frames, check `du -sh` before committing; list each file in
  `assets.json` (source, tool, model, prompt, date, AI yes/no, licence).

- **„G4 dla frakcji X” (author's shorthand) means the whole graphic set, not only units:** card art and portraits, ability icons, herb and frames, arena + obstacles, **faction tile set (own reverse `tiles/back_<id>.jpg`, 5 ground types + 2 obstacles, base, treasury) and faction variants of the map objects (shrine, mercenary camp, well, chest, sawmill, mine — scenery matching the faction's land, e.g. steppe, not green meadows)**, settlement, unit sprites, **music (2 tracks registered in `FACTION_MUSIC` in `src/ui/music.ts`: it plays in the faction's settlement and while the active hero stands on its land; ElevenLabs Music v2.5, ~0.5 CU/s, never name other games in the prompt: the filter rejects it and still charges)**. **Tiles and objects: cheap on purpose (lowest sensible quality/model tier, few variants, minimal CU) — the author does not need top quality there.** Check the list against `docs/frakcje/<id>.md` and the plan in BACKLOG item 52 before starting.

## Saving tokens
- Subagents: pass `model: "haiku"` for search, listing, log reading and mechanical edits; Sonnet for code changes; Opus only when the author asks. Prefer `Explore` over `general-purpose` for read-only searches. Avoid `fork` (it copies the whole context).
- Read only the part of a file you need (grep for the symbol, then read that range).
- Screenshots: `make zrzut` defaults are small; crop with `ELEMENT=`; check logic by text (DOM queries) when a
  picture is not needed.
- Subagents re-read everything: use them only for large, independent work (e.g. backend vs engine in parallel),
  never for a task of a few files. Give them file paths and the exact goal.
- Quiet output: pipe test runs through `grep -E "Tests |FAIL"`, long logs through `tail`.
- When a backlog topic is finished, tell the author it is a good moment for `/clear` (the backlog keeps the state).
