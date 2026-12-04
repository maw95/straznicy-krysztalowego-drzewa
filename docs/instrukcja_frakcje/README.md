# Szkice rozdziałów instrukcji: pięć frakcji jeszcze niegrywalnych (bramka G5)

To są gotowe do wklejenia szkice podrozdziałów dla frakcji, których nie ma jeszcze w `PLAYABLE_IDS` (`src/engine/factions/index.ts`): Wolna Kompania (`free`), Królestwo Umarłych (`undead`), Dwór Wiecznego Szronu (`frost`), Pustynne Cesarstwo (`sands`) i Rój Puszczy (`swarm`). Nie ma ich w `src/content/instrukcja.{pl,en}.md`, bo gracz nie powinien czytać o frakcjach, których nie może wybrać.

Każdy plik `<id>.pl.md` i `<id>.en.md` ma ten sam układ co podrozdziały „Dzikie Stado”, „Żelazny Klan” i „Bractwo Przypływu” (wstęp, mechanika, bohaterowie, jednostki, osada). Opisy są zgodne z kodem (`src/engine/data.ts`, `kingdom.ts`, `empire.ts`, `battle*.ts`), nie z kartami `docs/frakcje/`; karty posłużyły za klimat i listę uproszczeń. Nazwy w wersjach angielskich pochodzą ze słowników `src/i18n/en/*.ts`.

## Jak użyć, gdy frakcja stanie się grywalna
1. Wklej szkic jako podrozdział `### <Frakcja>` w rozdziale o frakcjach (po „### Bractwo Przypływu”), osobno w `instrukcja.pl.md` i `instrukcja.en.md` (te same rozdziały w tej samej kolejności; `tests/manual.test.ts` je porównuje).
2. Zdejmij z góry szkicu komentarz HTML z uwagami (zostawia się tylko treść podrozdziału) i uzupełnij linię `@słowa:` (PL) / `@words:` (EN) rozdziału o słowa kluczowe podane w tym komentarzu.
3. Zaktualizuj wstęp rozdziału (tytuł „Frakcje: Stada, Klany i Przypływy”, liczbę „trzema dodatkowymi frakcjami”) oraz podrozdział „Gdzie można nimi grać” (tryby i cele, w których nowa frakcja jest dostępna; w kodzie koop, arena i online odrzucały dotąd frakcje DLC).
4. W rozdziale „Imperium” / „Dwie jednostki na poziom i siedliska” dopisz pary jednostek nowej frakcji, tak jak są wypisane dla Przymierza i Hordy.
5. Znajdź w szkicu komentarze `<!-- sprawdzić po zmianie (backlog 53) -->` (Umarli) i po zmianach Wezwania z Kurhanu, Ponownego Oddechu i Widmowej Szarży popraw opis, potem usuń komentarze.
6. Uruchom `make check` (test instrukcji sprawdza linki i zgodność PL z EN).

## Do sprawdzenia
- **Umarli, backlog 53:** Wezwanie z Kurhanu, Ponowny Oddech (opisane jako „wybierasz poległego pomocnika”) i Widmowa Szarża (opisana wg bieżącego tekstu zdolności) są właśnie zmieniane; w kodzie z czasu pisania Wezwanie i Oddech podnosiły automatycznie najsilniejszego poległego, a nie wybranego.
- **Piaski:** karta mówiła, że Kruk Wieszczek odsłania miraże; w kodzie Oko Kruka odsłania tylko pułapki i jednostki ukryte (stan „veiled”), więc w szkicu nie ma zdania o odsłanianiu mirażu. Niesprawdzone: czy odsłania też zakopaną Królową Skorpionów.
- **Piaski, EN:** zdolność Skorpiona Piaskowego „Jad” nie ma wpisu w słowniku EN (użyłem „Venom”), a „Lamassu” zostaje bez tłumaczenia (jak w grze).
- **Frakcje DLC w trybach:** karty (stan z G1) mówią, że koop, arena i online odrzucały te frakcje, a Kompania i Piaski miały osobny problem z ukrytą informacją online (silnik backendu z paczki `straznicy-engine`). Czy to nadal prawda, trzeba sprawdzić przed napisaniem „Gdzie można nimi grać”.
- **Liczby:** to wartości z kodu na 4.12.2026 (`ABILITY`, `FACTION_MECHANICS`); po strojeniu (G2, `FACTION_DIGITAL_BONUS`, statystyki jednostek) przejrzyj liczby w szkicach. Szkice nie podają Życia, Ataku i Szybkości jednostek (jak istniejące podrozdziały).
- **Szron:** zwykłe ciosy nakładają szron tylko z Pałacem Szronu (poziom ≥ 1); karta zaznacza, że w krótkich partiach botów Pałac rzadko stoi. Opis tego nie ukrywa.
- **Wolna Kompania, ukryte pułapki:** ustawianie pułapek przez gracza (kolumny, pole zakazane) opisane jest ogólnie („poza kolumnami rozstawienia i środkową”); ścisła definicja strefy jest w kodzie (`trapZone`), nie w karcie.
