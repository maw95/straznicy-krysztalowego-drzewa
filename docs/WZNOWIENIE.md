# Wznowienie pracy

Opisuje tylko stan bieżący; starsze wpisy są w historii gita (`git log -p docs/WZNOWIENIE.md`).

## Po 31.12.2026
- **Autor zaczyna nową grę na nowych zasadach** (31.12 wieczorem); po „przeanalizuj gry”: `make gry`, potem BACKLOG 133c. Gry sprzed połączenia zasad liczyć osobno.
- **Formularz** (`docs/PRZEGLAD.json`): „Twoje partie” po poprawkach, Steam. Poprzednie odpowiedzi: `.tmp/przeglad/odpowiedzi-3112f.json`.
- **Serwer:** zapis partii i `POST /games` wdrożone 31.12 przez workflow `Deploy` (`gh workflow run Deploy -R maw95/straznicy-krysztalowego-drzewa-backend`): logowanie do Fly na komputerze nie jest do tego potrzebne. Potrzebują go `make zgloszenia` i `make gry SERWER=1` (`fly ssh`).
- **Od wieczora 31.12 liczy się kolejka grafiki** (`systemctl --user start skd-nocny-start.service`, skrypt `.tmp/an5/nocny-start.sh`): pętle stojących jednostek, po dwie wersje ciosu wręcz dla 68 strzelców. Na końcu sama zatrzymuje `skd-comfy` i `skd-kolejka`. Po niej usługa `skd-frakcje` mierzy siłę frakcji na nowych zasadach (wynik: `.tmp/an5/frakcje-3112.txt`, sprawdzić zwłaszcza Klan). Potem: obejrzeć `.tmp/stojace/*.jpg` i klipy `*_w2`, `python3 .tmp/an5/wpis.py`, testy, commit. Po restarcie komputera uruchomić tę samą usługę albo skrypt; gotowe klipy zostają.
- Nic nie jest wypchnięte w repozytorium gry; o wydaniu decyduje autor.
