# Kto z kim: procent wygranych frakcji z wiersza przeciw frakcji z kolumny

Stan z 30.12.2026, wszystkie poziomy od Wyprawy: 240 gier na parę (błąd pary ok. ±6 pkt, średniej ±2,1 pkt), po odświeżeniu siły jednostek i poprawkach Roju (Osada), Stada (Księstwo) i Kompanii (Królestwo) w `src/engine/factionBonus.ts`. Kontr nie stroimy (decyzja autora 2.12): cel to średnio 47–53% na każdym poziomie, a pary wychodzą, jak wyjdą.

**Jak mierzone:** pełne gry botów Normalnych, każda para 240 gier, Potyczka dwóch stron, mapy średnia, długa i bardzo długa, prostokąt i pierścień, miejsca przy stole zamieniane co drugą grę, remis liczony jako pół. Cele: Kontrola (od Wyprawy) i Podbój (od Księstwa). Polecenie: `SIM_TIER=<poziom> npx tsx scripts/sim/raport-frakcji.ts 240` (ok. 3–9 min na poziom).

**Pogrubione:** ≥ 57% (frakcja z wiersza wyraźnie wygrywa) i ≤ 43% (wyraźnie przegrywa). Średnia w ostatniej kolumnie liczy wszystkie 9 przeciwników.

## Wyprawa

| | Przymierze | Horda | Stado | Umarli | Klan | Szron | Kompania | Piaski | Rój | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | 45 | 52 | 45 | 51 | 53 | 53 | 52 | 50 | 51 | 50,3 |
| **Horda** | 55 | · | **57** | 48 | 52 | 51 | 52 | 50 | 50 | 52 | 51,9 |
| **Stado** | 48 | **43** | · | **43** | 52 | 56 | 48 | 47 | 47 | 53 | 48,6 |
| **Umarli** | 55 | 52 | **57** | · | 53 | 56 | 53 | 54 | 45 | 52 | 52,9 |
| **Klan** | 49 | 48 | 48 | 48 | · | **43** | 52 | 45 | 49 | 53 | 48,2 |
| **Szron** | 47 | 49 | 44 | 44 | **57** | · | 47 | 50 | 54 | 54 | 49,4 |
| **Kompania** | 47 | 48 | 52 | 48 | 48 | 53 | · | 53 | 48 | 54 | 49,9 |
| **Piaski** | 48 | 50 | 53 | 46 | 55 | 50 | 47 | · | 45 | 49 | 49,2 |
| **Rój** | 50 | 50 | 53 | 55 | 51 | 46 | 53 | 55 | · | 51 | 51,6 |
| **Bractwo** | 49 | 48 | 47 | 48 | 48 | 46 | 46 | 51 | 49 | · | 48,0 |

## Osada

| | Przymierze | Horda | Stado | Umarli | Klan | Szron | Kompania | Piaski | Rój | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | 52 | 53 | **43** | 45 | **58** | 46 | 49 | **43** | 46 | 48,4 |
| **Horda** | 48 | · | 55 | 44 | 51 | 51 | 52 | 48 | 44 | 48 | 49,1 |
| **Stado** | 47 | 45 | · | 48 | 50 | 48 | 50 | 49 | 47 | **43** | 47,4 |
| **Umarli** | **57** | 56 | 52 | · | 48 | 54 | 52 | **42** | 52 | 51 | 51,5 |
| **Klan** | 55 | 49 | 50 | 53 | · | 46 | 53 | 48 | 52 | 49 | 50,4 |
| **Szron** | **42** | 49 | 52 | 46 | 54 | · | 52 | 48 | 51 | 52 | 49,4 |
| **Kompania** | 54 | 48 | 50 | 48 | 48 | 48 | · | 53 | 52 | 52 | 50,3 |
| **Piaski** | 51 | 52 | 51 | **58** | 52 | 52 | 47 | · | 49 | 49 | 51,2 |
| **Rój** | **57** | 56 | 53 | 48 | 48 | 49 | 48 | 51 | · | **57** | 52,0 |
| **Bractwo** | 54 | 52 | **57** | 49 | 51 | 48 | 48 | 51 | **43** | · | 50,3 |

## Księstwo

| | Przymierze | Horda | Stado | Umarli | Klan | Szron | Kompania | Piaski | Rój | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | 45 | 51 | 54 | 46 | 49 | 53 | 52 | 55 | 51 | 50,6 |
| **Horda** | 55 | · | 53 | 52 | 55 | 54 | 55 | 52 | 47 | 48 | 52,3 |
| **Stado** | 49 | 47 | · | 53 | 47 | 52 | 53 | 53 | 49 | 44 | 49,7 |
| **Umarli** | 46 | 48 | 48 | · | 50 | **42** | 50 | 50 | 53 | 45 | 48,0 |
| **Klan** | 54 | 45 | 53 | 50 | · | 50 | 55 | 49 | 48 | 49 | 50,4 |
| **Szron** | 51 | 46 | 48 | **58** | 50 | · | 53 | 50 | 53 | 53 | 51,3 |
| **Kompania** | 48 | 45 | 47 | 50 | 45 | 47 | · | 49 | 48 | 48 | 47,4 |
| **Piaski** | 48 | 48 | 47 | 50 | 51 | 50 | 51 | · | **42** | 45 | 47,9 |
| **Rój** | 45 | 53 | 51 | 47 | 52 | 47 | 52 | **58** | · | 53 | 50,9 |
| **Bractwo** | 49 | 53 | 56 | 55 | 51 | 47 | 52 | 55 | 47 | · | 51,5 |

## Królestwo

| | Przymierze | Horda | Stado | Umarli | Klan | Szron | Kompania | Piaski | Rój | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | 55 | 51 | 51 | 46 | 56 | 49 | 54 | 50 | 50 | 51,4 |
| **Horda** | 45 | · | 51 | 48 | 53 | 48 | 51 | 48 | 46 | 48 | 48,7 |
| **Stado** | 49 | 49 | · | 44 | 45 | 48 | **41** | 47 | 50 | 51 | 47,0 |
| **Umarli** | 49 | 52 | 56 | · | 49 | 55 | 47 | 47 | 48 | 56 | 51,2 |
| **Klan** | 54 | 47 | 55 | 51 | · | 48 | 52 | 46 | 52 | 49 | 50,5 |
| **Szron** | 44 | 52 | 52 | 45 | 52 | · | 44 | 47 | 51 | 52 | 48,8 |
| **Kompania** | 51 | 49 | **59** | 53 | 48 | 56 | · | 49 | 48 | 45 | 50,9 |
| **Piaski** | 46 | 52 | 53 | 53 | 54 | 53 | 51 | · | **42** | 50 | 50,4 |
| **Rój** | 50 | 54 | 50 | 52 | 48 | 49 | 53 | **58** | · | 55 | 52,0 |
| **Bractwo** | 50 | 52 | 49 | 44 | 51 | 48 | 55 | 50 | 45 | · | 49,3 |

## Imperium

| | Przymierze | Horda | Stado | Umarli | Klan | Szron | Kompania | Piaski | Rój | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | 48 | 52 | 53 | **43** | **58** | 50 | 52 | 50 | 51 | 50,6 |
| **Horda** | 53 | · | 52 | 51 | 53 | 49 | **57** | 55 | 49 | 52 | 52,2 |
| **Stado** | 48 | 48 | · | 45 | **42** | 47 | 48 | **40** | 48 | 54 | 46,6 |
| **Umarli** | 47 | 49 | 55 | · | 46 | 52 | 53 | 48 | 48 | 56 | 50,2 |
| **Klan** | **57** | 47 | **58** | 54 | · | 48 | 55 | 48 | 50 | 52 | 52,0 |
| **Szron** | **42** | 51 | 53 | 48 | 53 | · | 54 | 46 | 47 | **57** | 50,3 |
| **Kompania** | 50 | **43** | 52 | 47 | 45 | 46 | · | 46 | 44 | 49 | 46,9 |
| **Piaski** | 48 | 45 | **60** | 53 | 52 | 54 | 54 | · | 48 | 50 | 51,6 |
| **Rój** | 50 | 51 | 52 | 53 | 50 | 53 | 56 | 53 | · | **57** | 52,6 |
| **Bractwo** | 49 | 48 | 46 | 44 | 48 | **43** | 51 | 50 | **43** | · | 46,9 |

## Imperium na nowych zasadach (pomiar 31.12.2026, 2016 gier na parę)

Błąd średniej ±0,7 pkt. Wiersze i kolumny jak wyżej. Poza celem 47–53%: **Rój 54,9** (za mocny), **Kompania 45,1** (za słaba). Klan 52,7 mieści się przy górnej granicy. Pierwsza strona wygrywa 50,9% gier. Liczb frakcji po tym pomiarze nie zmieniano: decyzja autora.

| | Przymierze | Horda | Stado | Umarli | Klan | Szron | Kompania | Piaski | Rój | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | 48 | 53 | 50 | 45 | 55 | 54 | 49 | 45 | 48 | 49,6 |
| **Horda** | 52 | · | 54 | 51 | 50 | 52 | **57** | 52 | 48 | 52 | 52,0 |
| **Stado** | 47 | 46 | · | 49 | 47 | 49 | 51 | 47 | 45 | 50 | 47,7 |
| **Umarli** | 50 | 49 | 51 | · | 48 | 49 | 53 | 50 | 46 | 53 | 49,9 |
| **Klan** | 55 | 50 | 53 | 52 | · | 52 | **59** | 53 | 47 | 54 | 52,7 |
| **Szron** | 45 | 48 | 51 | 51 | 48 | · | 54 | 50 | 47 | 52 | 49,7 |
| **Kompania** | 46 | **43** | 49 | 47 | **41** | 46 | · | 47 | **41** | 46 | 45,1 |
| **Piaski** | 51 | 48 | 53 | 50 | 47 | 50 | 53 | · | 44 | 50 | 49,7 |
| **Rój** | 55 | 52 | 55 | 54 | 53 | 53 | **59** | 56 | · | **57** | 54,9 |
| **Bractwo** | 52 | 48 | 50 | 47 | 46 | 48 | 54 | 50 | **43** | · | 48,8 |

## Najbardziej jednostronne pary (zwycięzca pierwszy, powyżej 57%)

- Imperium: Piaski – Stado 60%
- Królestwo: Kompania – Stado 59%
- Osada: Przymierze – Szron 58%
- Osada: Piaski – Umarli 58%
- Księstwo: Szron – Umarli 58%
- Księstwo: Rój – Piaski 58%
- Królestwo: Rój – Piaski 58%
- Imperium: Przymierze – Szron 58%
- Imperium: Klan – Stado 58%

## Średnie poza 47–53%

- Imperium: Stado 46,6, Kompania 46,9, Bractwo 46,9 (w granicach błędu, bez zmian). Pozostałe poziomy: nikt.
- Przed poprawkami z 30.12: Rój 45,4 (Osada), Stado 45,0 (Księstwo), Kompania 46,3 (Królestwo).
