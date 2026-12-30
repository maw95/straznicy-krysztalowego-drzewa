# Dokumentacja gry „Gleamroot: Strażnicy Kryształowego Drzewa”

Na wierzchu leżą tylko pliki, do których zagląda się co dzień. Reszta jest w folderach według tematu.

- `BACKLOG.md`: **otwarte zadania** (tylko niezrobione).
- `WZNOWIENIE.md`: stan przerwanej pracy; od niego zaczyna się nową sesję.
- `DECYZJE.md`: decyzje autora.
- `PRZEGLAD.json`: pytania i rzeczy do obejrzenia w formularzu (`make przeglad`).

| Folder | Co w nim jest |
|---|---|
| `zasady/` | **`NOTATKI_DLA_AGENTA_PLANSZOWKI.md`** (obowiązujące zasady i każda decyzja o nich; gdy źródła się różnią, rozstrzyga ten plik), `ZASADY_CYFROWE.md` (wersja cyfrowa), `MECHANIKI_I_POZIOMY.md`, `MAGIA_ZYWIOLOW.md`, `ZESTAWY_ARTEFAKTOW.md`, `INSTRUKCJA.md` i `INSTRUKCJA.en.md` (instrukcja do druku), `zrodla/` (najstarsze źródła zasad) |
| `frakcje/` | karta każdej frakcji, barwy, odrzucone pomysły, `KARTA_FRAKCJI_SZABLON.md` |
| `swiat/` | `UNIWERSUM.md` (biblia świata), `POWIESC.md`, `KAMPANIA.md`, `KAMPANIE_FINALOWE.md`, książka w PDF |
| `grafika/` | źródła obrazów (okładka, karty, portrety, ikony, kafelki, areny, kursory, mapa świata), `POTOK_ANIMACJI.md` (jak powstają animacje), `PRZEPIS_JEDNOSTKI.md`, `STYL_JEDNOSTEK.md`, `RESEARCH_GRAFIKA_AI.md` |
| `muzyka/` | źródła muzyki, `MUZYKA_LUKI.md` (czego brakuje i kandydaci) |
| `technika/` | `INFRASTRUKTURA.md` (serwery, wydania, sekrety), `TURY_JEDNOCZESNE.md`, `PLAN_STEAM.md`, `RESEARCH_UI_UX.md` |
| `pomiary/` | **`PLAN_GIER.md`** (partie do zagrania, z których uczymy bota; `make gry`), `TABELA_FRAKCJI.md` (kto z kim wygrywa), `BALANS_BLOKADY.md` i dane, z których kreator bierze blokady |
| `archiwum/` | zamknięte projekty i dawne pomiary; nie ma w nich zadań |
| `wersja_planszowa/` | gotowa wersja papierowa |

Gracz czyta instrukcję w grze: `src/content/instrukcja.pl.md` i `instrukcja.en.md`.
Skrypty, które przenoszą grafiki do gry (`public/assets/`), leżą w `scripts/assets/`.
