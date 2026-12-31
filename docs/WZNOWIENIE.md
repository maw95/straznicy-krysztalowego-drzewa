# Wznowienie pracy

Opisuje tylko stan bieżący; starsze wpisy są w historii gita (`git log -p docs/WZNOWIENIE.md`).

## Po 31.12.2026
- **Autor gra** partie z `docs/pomiary/PLAN_GIER.md`; po „przeanalizuj gry”: `make gry`, potem BACKLOG 133c. W trakcie grania nie zmieniać silnika.
- **Formularz** (`docs/PRZEGLAD.json`): układ „Twoich partii”, harpia, stojące jednostki, muzyka bossa i osady (`muz5-*`), kret, pająk, strzelec wręcz, Steam. Odpowiedzi z 31.12 są w `.tmp/przeglad/odpowiedzi-3112d.json`.
- **Serwer:** zapis partii i `POST /games` wdrożone 31.12 przez workflow `Deploy` (`gh workflow run Deploy -R maw95/straznicy-krysztalowego-drzewa-backend`): logowanie do Fly na komputerze nie jest do tego potrzebne. Potrzebują go `make zgloszenia` i `make gry SERWER=1` (`fly ssh`).
- **W nocy 31.12/1.01 liczą się pętle stojących jednostek**: usługi `skd-comfy`, `skd-kolejka` i `skd-noc` (`.tmp/an5/noc.sh`: mierzy, powtarza złe z ziarnem 2 i 3, pakuje dobre; na końcu pisze KONIEC). Potem: obejrzeć `.tmp/stojace/*.jpg`, `python3 .tmp/an5/wpis.py` (wpis w `assets.json`), testy, commit, zatrzymać `skd-comfy` i `skd-kolejka`. Po restarcie komputera: uruchomić te trzy usługi od nowa, gotowe klipy zostają (opis: POTOK_ANIMACJI, „Stojące jednostki”).
- Nic nie jest wypchnięte w repozytorium gry; o wydaniu decyduje autor.
