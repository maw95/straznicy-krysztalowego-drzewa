# Wznowienie pracy

Opisuje tylko stan bieżący; starsze wpisy są w historii gita (`git log -p docs/WZNOWIENIE.md`).

## Po 31.12.2026
- **Autor gra** partie z `docs/pomiary/PLAN_GIER.md`; po „przeanalizuj gry”: `make gry`, potem BACKLOG 133c. W trakcie grania nie zmieniać silnika.
- **Formularz** (`docs/PRZEGLAD.json`): nowe ataki, muzyka (`muz2-*`), telefon, Steam.
- **Serwer:** zapis partii i `POST /games` wdrożone 31.12 przez workflow `Deploy` (`gh workflow run Deploy -R maw95/straznicy-krysztalowego-drzewa-backend`): logowanie do Fly na komputerze nie jest do tego potrzebne. Potrzebują go `make zgloszenia` i `make gry SERWER=1` (`fly ssh`).
- Usługi `skd-comfy` i `skd-kolejka` są zatrzymane. Nic nie jest wypchnięte w repozytorium gry; o wydaniu decyduje autor.
