# Dokumentacja gry „Gleamroot: Strażnicy Kryształowego Drzewa”

- `INSTRUKCJA.md` — **instrukcja dla graczy** (fabuła, jednostki, zasady).
- `NOTATKI_DLA_AGENTA_PLANSZOWKI.md` — **obowiązujące zasady** (sekcja 0), decyzje, otwarte pytania i wyniki symulacji. Gdy źródła się różnią, rozstrzyga ten plik.
- `wersja_planszowa/` — **wszystko do papierowej wersji gry**: `PLAN_KROK_PO_KROKU.md` (co przygotować, w jakiej
  kolejności, co kupić i gdzie), `WYMIARY_ELEMENTOW.md`, `FIGURKI_SPECYFIKACJA.md`, `druk3d/` (podstawki, kryształy
  i modele), `instrukcja_szablon/` (instrukcja A4 w HTML), `Instrukcja_Straznicy.docx` (wersja do edycji)
  i `do_druku/` (gotowe PDF-y, tworzy je `make druk`).
- `UNIWERSUM.md` — **biblia świata** (historia, ludy, tajemnice, zasady pisania tekstów fabularnych); `KAMPANIE_FINALOWE.md` — **fabuła finału**, kampanie nowych frakcji i morał.
- `BACKLOG.md` — **otwarte zadania i pomysły** (tylko to, co niezrobione); `BACKLOG_ARCHIWUM.md` (pomiary, dawne decyzje, kredyty); `WZNOWIENIE.md` (stan przerwanej pracy), `ROZBUDOWA_CYFROWA.md` (etapy kodu), `DECYZJE.md` (decyzje autora), `ZASADY_CYFROWE.md` (zasady wersji cyfrowej), `POTOK_ANIMACJI.md` (animacje z AI), `KARTA_FRAKCJI_SZABLON.md`, `frakcje/` (karty frakcji).
- `INFRASTRUKTURA.md` — **gdzie działa gra i serwer gry online i jak wdrażać zmiany** (wydania, silnik na serwerze, Fly.io, sekrety).
- `zrodla_zasad/` — wcześniejsze źródła zasad: ilustrowana instrukcja (PDF), specyfikacja dla AI i dokument kontekstowy.
- `grafika/` — projekt graficzny, z którego gra wycina swoje elementy:
  - `okladka/` — okładka (PDF i PNG) i logo;
  - `karty/` — wzory kart (z tekstem i bez);
  - `portrety/` — arkusze portretów jednostek i skarbów;
  - `ikony/` — ikony zdolności, statystyk, typów i herby;
  - `kafelki_mapy/` — kafelki terenu, skarbów, baz, siedlisk, Drzewa i rewersy;
  - `areny/` — plansze bitwy Przymierza i Hordy.
- `muzyka/` — ścieżka dźwiękowa.

Skrypty, które przenoszą grafiki do gry (`public/assets/`): `scripts/assets/extract.py` (karty), `scripts/assets/tiles.py` (kafelki), `scripts/assets/menu.py` (okładka i logo), `scripts/assets/arenas.py` (areny bitew; nowa grafika musi zachować tę samą siatkę pól), `scripts/assets/markers.py` (znaczniki), `scripts/assets/trophies.py` (puchary rankingu z `grafika/ikony/puchary/`, zmniejszone do 96 px).
