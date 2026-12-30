# Kto z kim: procent wygranych frakcji z wiersza przeciw frakcji z kolumny

Stan z 23.12.2026 (Osada, Księstwo, Królestwo, Imperium; dwa ostatnie z magią żywiołów; 240 gier na parę, błąd pary ok. ±6 pkt, średniej ±2,1 pkt) i z 2.12.2026 (Wyprawa), po strojeniu wszystkich frakcji (premie cyfrowe `src/engine/factionBonus.ts`). Kontr nie stroimy (decyzja autora 2.12): cel to średnio 47–53% na każdym poziomie, a pary wychodzą, jak wyjdą.

**Jak mierzone:** pełne gry botów Normalnych, każda para 504 gry (błąd pary ok. ±4 pkt, średniej ±1,4 pkt), Potyczka dwóch stron, mapy średnia, długa i bardzo długa, prostokąt i pierścień, miejsca przy stole zamieniane co drugą grę, remis liczony jako pół. Cele: Kontrola (od Wyprawy) i Podbój (od Księstwa). Polecenie: `SIM_TIER=<poziom> npx tsx scripts/sim/raport-frakcji.ts 504 --all` (ok. 3–9 min na poziom).

**Pogrubione:** ≥ 57% (frakcja z wiersza wyraźnie wygrywa) i ≤ 43% (wyraźnie przegrywa). *Kursywą* (tylko tabela Wyprawy) frakcje niegrywalne w dniu pomiaru. Średnia w ostatniej kolumnie liczy wszystkie 9 przeciwników; strojenie nowych frakcji liczyło tylko pięć grywalnych, dlatego niektóre średnie tu wychodzą poza 47–53.

## Wyprawa

| | Przymierze | Horda | Stado | *Umarli* | Klan | *Szron* | *Kompania* | *Piaski* | *Rój* | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | 51 | 52 | 52 | 50 | 52 | 53 | **43** | 53 | 49 | 50,5 |
| **Horda** | 49 | · | 49 | 49 | 45 | 52 | 49 | 45 | 48 | 50 | 48,5 |
| **Stado** | 48 | 51 | · | 45 | 49 | 51 | 51 | **42** | 52 | 49 | 48,6 |
| ***Umarli*** | 48 | 51 | 55 | · | 48 | 53 | 51 | 45 | 55 | 48 | 50,4 |
| **Klan** | 50 | 55 | 51 | 52 | · | **57** | 56 | 48 | **59** | 52 | 53,4 |
| ***Szron*** | 48 | 48 | 49 | 47 | **43** | · | 51 | 46 | 50 | 47 | 47,6 |
| ***Kompania*** | 47 | 51 | 49 | 49 | 44 | 49 | · | **43** | 49 | 45 | 47,2 |
| ***Piaski*** | **57** | 55 | **58** | 55 | 52 | 54 | **57** | · | 52 | 54 | 55,1 |
| ***Rój*** | 47 | 52 | 48 | 45 | **41** | 50 | 51 | 48 | · | 47 | 47,7 |
| **Bractwo** | 51 | 50 | 51 | 52 | 48 | 53 | 55 | 46 | 53 | · | 51,1 |

## Osada

| | Przymierze | Horda | Stado | Umarli | Klan | Szron | Kompania | Piaski | Rój | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | 47 | 54 | 51 | 46 | 51 | 53 | 47 | 49 | 45 | 49,3 |
| **Horda** | 53 | · | 50 | 51 | 50 | 56 | 50 | 46 | 53 | 48 | 50,8 |
| **Stado** | 46 | 50 | · | 44 | 48 | 53 | 51 | 46 | 47 | 44 | 47,5 |
| **Umarli** | 49 | 49 | 56 | · | 52 | 56 | 54 | 49 | 48 | 47 | 51,0 |
| **Klan** | 54 | 50 | 52 | 48 | · | 51 | 55 | 51 | 51 | 46 | 50,9 |
| **Szron** | 49 | 44 | 48 | 44 | 49 | · | 54 | 47 | 48 | 47 | 47,6 |
| **Kompania** | 47 | 50 | 49 | 46 | 45 | 46 | · | 51 | 50 | 48 | 48,1 |
| **Piaski** | 53 | 54 | 54 | 51 | 49 | 53 | 49 | · | 49 | 45 | 50,8 |
| **Rój** | 51 | 47 | 53 | 53 | 49 | 53 | 50 | 51 | · | 51 | 50,7 |
| **Bractwo** | 55 | 52 | 56 | 53 | 54 | 53 | 52 | 55 | 49 | · | 53,2 |

## Księstwo

| | Przymierze | Horda | Stado | Umarli | Klan | Szron | Kompania | Piaski | Rój | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | 50 | 51 | 54 | **43** | 54 | 51 | 50 | 48 | 51 | 50,1 |
| **Horda** | 50 | · | 53 | 45 | 51 | 47 | 46 | 53 | 53 | 48 | 49,4 |
| **Stado** | 49 | 47 | · | 48 | 46 | 55 | 47 | **43** | 49 | 48 | 48,1 |
| **Umarli** | 46 | 55 | 52 | · | 50 | 47 | 45 | 49 | 52 | 49 | 49,5 |
| **Klan** | **57** | 49 | 54 | 50 | · | 53 | 51 | 53 | 49 | 49 | 51,5 |
| **Szron** | 46 | 53 | 45 | 53 | 48 | · | 47 | 44 | 48 | 52 | 48,3 |
| **Kompania** | 49 | 54 | 53 | 55 | 49 | 53 | · | 55 | 52 | 52 | 52,5 |
| **Piaski** | 50 | 48 | **57** | 51 | 48 | 56 | 45 | · | 49 | 48 | 50,2 |
| **Rój** | 52 | 47 | 51 | 48 | 51 | 52 | 48 | 51 | · | 50 | 50,0 |
| **Bractwo** | 49 | 53 | 52 | 51 | 51 | 48 | 48 | 52 | 50 | · | 50,3 |

## Królestwo

| | Przymierze | Horda | Stado | Umarli | Klan | Szron | Kompania | Piaski | Rój | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | **57** | 51 | 48 | 48 | 53 | 54 | 49 | 45 | 49 | 50,5 |
| **Horda** | **43** | · | 51 | 47 | 51 | **43** | 52 | 50 | 45 | 50 | 47,8 |
| **Stado** | 49 | 49 | · | 50 | 50 | 48 | 51 | 51 | 48 | 47 | 49,3 |
| **Umarli** | 52 | 53 | 50 | · | 50 | 49 | 50 | 47 | 52 | 50 | 50,4 |
| **Klan** | 52 | 49 | 50 | 50 | · | 48 | 50 | 51 | 46 | 49 | 49,5 |
| **Szron** | 47 | **57** | 52 | 51 | 52 | · | 47 | 50 | 48 | 49 | 50,3 |
| **Kompania** | 46 | 48 | 49 | 50 | 50 | 53 | · | 51 | 46 | 54 | 49,7 |
| **Piaski** | 51 | 50 | 49 | 53 | 49 | 50 | 49 | · | 46 | 46 | 49,2 |
| **Rój** | 55 | 55 | 52 | 48 | 54 | 52 | 54 | 54 | · | 53 | 52,9 |
| **Bractwo** | 51 | 50 | 53 | 50 | 51 | 51 | 46 | 54 | 47 | · | 50,3 |

## Imperium

| | Przymierze | Horda | Stado | Umarli | Klan | Szron | Kompania | Piaski | Rój | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | 49 | 51 | 45 | 50 | 55 | 53 | **57** | 53 | 50 | 51,4 |
| **Horda** | 51 | · | 54 | **43** | 51 | 49 | 50 | 50 | 49 | 52 | 49,8 |
| **Stado** | 49 | 46 | · | 53 | 50 | 55 | 50 | 50 | 50 | 51 | 50,5 |
| **Umarli** | 55 | **57** | 47 | · | 52 | 46 | 48 | 49 | 47 | 50 | 50,2 |
| **Klan** | 50 | 49 | 50 | 48 | · | 52 | 49 | 49 | 46 | 47 | 48,8 |
| **Szron** | 45 | 51 | 45 | 54 | 48 | · | 49 | 51 | 52 | 45 | 48,9 |
| **Kompania** | 47 | 50 | 50 | 52 | 51 | 51 | · | 50 | 51 | 52 | 50,5 |
| **Piaski** | **43** | 50 | 50 | 51 | 51 | 49 | 50 | · | 55 | 47 | 49,5 |
| **Rój** | 47 | 51 | 50 | 53 | 54 | 48 | 49 | 45 | · | 52 | 49,9 |
| **Bractwo** | 50 | 48 | 49 | 50 | 53 | 55 | 48 | 53 | 48 | · | 50,3 |

## Najbardziej jednostronne pary (zwycięzca pierwszy)

- Wyprawa (2.12): Klan – Rój 59%, Piaski – Stado 58%.
- Osada, Księstwo, Królestwo, Imperium (23.12): żadna para nie przekracza 57%.

## Średnie poza 47–53%

- Wyprawa (2.12): Piaski 55,1, Klan 53,4.
- Osada (23.12): Bractwo 53,2 (w granicach błędu). Pozostałe poziomy: nikt.

Przed strojeniem 23.12 na Królestwie Rój wygrywał 37,6%, Horda 46,3%, Kompania 55,7%, Cesarstwo 54,4%; na Imperium Rój 44,4%.
