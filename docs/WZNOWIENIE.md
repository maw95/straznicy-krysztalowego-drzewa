# Wznowienie pracy

Opisuje tylko stan bieżący; starsze wpisy są w historii gita (`git log -p docs/WZNOWIENIE.md`).

## Po 31.12.2026
- **Autor zaczyna nową grę na nowych zasadach** (31.12 wieczorem); po „przeanalizuj gry”: `make gry`, potem BACKLOG 133c. Gry sprzed połączenia zasad liczyć osobno.
- **Formularz** (`docs/PRZEGLAD.json`): filmy 213 stojących jednostek i 68 ciosów wręcz po frakcjach (autor zaznacza tylko te do poprawy), Steam. Poprzednie odpowiedzi: `.tmp/przeglad/odpowiedzi-3112g.json`.
- **Serwer:** zapis partii i `POST /games` wdrożone 31.12 przez workflow `Deploy` (`gh workflow run Deploy -R maw95/straznicy-krysztalowego-drzewa-backend`): logowanie do Fly na komputerze nie jest do tego potrzebne. Potrzebują go `make zgloszenia` i `make gry SERWER=1` (`fly ssh`).
- **Klipy z nocy 31.12 są gotowe i obejrzane; do gry nic jeszcze nie weszło, czekają na decyzję autora w formularzu.** Generator zatrzymany, kolejka pusta. Siła frakcji na nowych zasadach zmierzona (`docs/pomiary/TABELA_FRAKCJI.md`, ostatnia tabela Imperium): Rój 54,9% za mocny, Kompania 45,1% za słaba, Klan 52,7% w normie; strojenie czeka na zgodę autora. Po odpowiedzi autora:
  - stojące, niezaznaczone: `stojace.py pack` (klip z najnowszym ziarnem w `<id>_zyje/C`; niektóre dobre klipy miernik nazwie złymi, więc podawać id wprost), potem `python3 .tmp/an5/wpis.py` (assets.json) i testy;
  - ciosy, niezaznaczone: `lokalne.py pack <id>_w2 … --clip atak_wrecz` (części A, B, C gotowe; wybrane klatki: `.tmp/an5/wybrane_w2.json`; armata, świetlik, ćma i błędny ognik mają szarżę z `.tmp/an5/szarza.py`), obejrzeć w grze;
  - zaznaczone: nowy opis i ziarno (`.tmp/an5/popraw.py` dla stojących, `.tmp/an5/wrecz_zle.py` i `wrecz_ok.py` dla ciosów), `systemctl --user` z `skd-comfy` i `skd-kolejka`, nowe filmy: `.tmp/an5/filmy.py`.
- Nic nie jest wypchnięte w repozytorium gry; o wydaniu decyduje autor.
