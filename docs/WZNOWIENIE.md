# Wznowienie pracy

Opisuje tylko stan bieżący; starsze wpisy są w historii gita (`git log -p docs/WZNOWIENIE.md`).

## Po 31.12.2026
- **Autor gra** partie z `docs/pomiary/PLAN_GIER.md`; po „przeanalizuj gry”: `make gry`, potem BACKLOG 133c. W trakcie grania nie zmieniać silnika.
- **Formularz** (`docs/PRZEGLAD.json`): rangi, koszary, drugi boss, kiedy włączyć nowe zasady, Wartownik, Steam. Poprzednie odpowiedzi: `.tmp/przeglad/odpowiedzi-3112e.json`.
- **Gałąź `zasady-po-grach`** (folder `../skd-zasady`): nowe zasady, testy przechodzą; włączyć po decyzji autora (BACKLOG 134c).
- **Serwer:** zapis partii i `POST /games` wdrożone 31.12 przez workflow `Deploy` (`gh workflow run Deploy -R maw95/straznicy-krysztalowego-drzewa-backend`): logowanie do Fly na komputerze nie jest do tego potrzebne. Potrzebują go `make zgloszenia` i `make gry SERWER=1` (`fly ssh`).
- **Od wieczora 31.12 liczy się kolejka grafiki** (`systemctl --user start skd-nocny-start.service`, skrypt `.tmp/an5/nocny-start.sh`): obraz kopalni rudy, pętle stojących jednostek, po dwie wersje ciosu wręcz dla 68 strzelców. Na końcu sama zatrzymuje `skd-comfy` i `skd-kolejka`. Potem: obejrzeć `.tmp/grafiki/kopalnia_sands/`, `.tmp/stojace/*.jpg` i klipy `*_w2`, `python3 .tmp/an5/wpis.py`, testy, commit. Po restarcie komputera uruchomić tę samą usługę albo skrypt; gotowe klipy zostają.
- Nic nie jest wypchnięte w repozytorium gry; o wydaniu decyduje autor.
