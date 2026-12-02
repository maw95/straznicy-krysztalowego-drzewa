# Kto z kim: procent wygranych frakcji z wiersza przeciw frakcji z kolumny

Stan z 2.12.2026, po strojeniu wszystkich frakcji na wszystkich poziomach (premie cyfrowe `src/engine/factionBonus.ts`). Kontr nie stroimy (decyzja autora 2.12): cel to średnio 47–53% na każdym poziomie, a pary wychodzą, jak wyjdą.

**Jak mierzone:** pełne gry botów Normalnych, każda para 504 gry (błąd pary ok. ±4 pkt, średniej ±1,4 pkt), Potyczka dwóch stron, mapy średnia, długa i bardzo długa, prostokąt i pierścień, miejsca przy stole zamieniane co drugą grę, remis liczony jako pół. Cele: Kontrola (od Wyprawy) i Podbój (od Księstwa). Polecenie: `SIM_TIER=<poziom> npx tsx scripts/sim/raport-frakcji.ts 504 --all` (ok. 3–9 min na poziom).

**Pogrubione:** ≥ 57% (frakcja z wiersza wyraźnie wygrywa) i ≤ 43% (wyraźnie przegrywa). *Kursywą* frakcje jeszcze niegrywalne (czekają na grafikę). Średnia w ostatniej kolumnie liczy wszystkie 9 przeciwników; strojenie nowych frakcji liczyło tylko pięć grywalnych, dlatego niektóre średnie tu wychodzą poza 47–53.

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

| | Przymierze | Horda | Stado | *Umarli* | Klan | *Szron* | *Kompania* | *Piaski* | *Rój* | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | 53 | 50 | 51 | 45 | 50 | 53 | 50 | 46 | 50 | 49,8 |
| **Horda** | 47 | · | 46 | 47 | 48 | **43** | **43** | 48 | 46 | 52 | 46,5 |
| **Stado** | 50 | 54 | · | 50 | 49 | 54 | 54 | 47 | 47 | 49 | 50,4 |
| ***Umarli*** | 49 | 53 | 50 | · | 47 | 50 | 51 | 47 | 52 | 53 | 50,1 |
| **Klan** | 55 | 52 | 51 | 53 | · | 51 | 53 | 47 | 52 | 54 | 52,2 |
| ***Szron*** | 50 | **57** | 46 | 50 | 49 | · | 52 | 51 | 53 | 56 | 51,5 |
| ***Kompania*** | 47 | **57** | 46 | 49 | 47 | 48 | · | 48 | 56 | 54 | 50,3 |
| ***Piaski*** | 50 | 52 | 53 | 53 | 53 | 49 | 52 | · | 53 | **58** | 52,8 |
| ***Rój*** | 54 | 54 | 53 | 48 | 48 | 47 | 44 | 47 | · | 52 | 49,6 |
| **Bractwo** | 50 | 48 | 51 | 47 | 46 | 44 | 46 | **42** | 48 | · | 46,8 |

## Księstwo

| | Przymierze | Horda | Stado | *Umarli* | Klan | *Szron* | *Kompania* | *Piaski* | *Rój* | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | 54 | 51 | 52 | 48 | 53 | 50 | 51 | 53 | 54 | 51,8 |
| **Horda** | 46 | · | 47 | 46 | 45 | **43** | 51 | 50 | 47 | 51 | 47,3 |
| **Stado** | 49 | 53 | · | 52 | 53 | 56 | 51 | 52 | 52 | 53 | 52,4 |
| ***Umarli*** | 48 | 54 | 48 | · | 52 | 53 | 45 | 51 | 52 | 56 | 51,0 |
| **Klan** | 52 | 55 | 47 | 48 | · | 53 | 51 | 52 | 49 | **58** | 51,7 |
| ***Szron*** | 47 | **57** | 44 | 47 | 47 | · | 47 | 47 | 54 | **59** | 49,9 |
| ***Kompania*** | 50 | 49 | 49 | 55 | 49 | 53 | · | 51 | 53 | 53 | 51,5 |
| ***Piaski*** | 49 | 50 | 48 | 49 | 48 | 53 | 49 | · | 51 | 52 | 49,8 |
| ***Rój*** | 47 | 53 | 48 | 48 | 51 | 46 | 47 | 49 | · | **57** | 49,6 |
| **Bractwo** | 46 | 49 | 47 | 44 | **42** | **41** | 47 | 48 | **43** | · | 45,2 |

## Królestwo

| | Przymierze | Horda | Stado | *Umarli* | Klan | *Szron* | *Kompania* | *Piaski* | *Rój* | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | 54 | 51 | 50 | 49 | 47 | 50 | 47 | 56 | 48 | 50,1 |
| **Horda** | 46 | · | 52 | 48 | 49 | 45 | 50 | 45 | 53 | 51 | 48,8 |
| **Stado** | 49 | 48 | · | 51 | 52 | 51 | 54 | 45 | 53 | 51 | 50,5 |
| ***Umarli*** | 50 | 52 | 49 | · | 48 | 47 | 46 | **43** | **58** | 52 | 49,5 |
| **Klan** | 51 | 51 | 48 | 52 | · | 47 | 49 | **41** | 55 | 54 | 49,8 |
| ***Szron*** | 53 | 55 | 49 | 53 | 53 | · | 51 | 47 | **61** | 56 | 53,1 |
| ***Kompania*** | 50 | 50 | 46 | 54 | 51 | 49 | · | 49 | **60** | 52 | 51,3 |
| ***Piaski*** | 53 | 55 | 55 | **57** | **59** | 53 | 51 | · | **59** | **57** | 55,3 |
| ***Rój*** | 44 | 47 | 47 | **42** | 45 | **39** | **40** | **41** | · | 49 | 43,7 |
| **Bractwo** | 52 | 49 | 49 | 48 | 46 | 44 | 48 | **43** | 51 | · | 47,8 |

## Imperium

| | Przymierze | Horda | Stado | *Umarli* | Klan | *Szron* | *Kompania* | *Piaski* | *Rój* | Bractwo | średnio |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Przymierze** | · | 53 | 53 | 55 | 50 | 50 | 56 | 51 | 51 | 51 | 52,2 |
| **Horda** | 47 | · | 51 | 49 | 52 | **43** | 47 | 46 | 47 | 47 | 47,6 |
| **Stado** | 47 | 49 | · | 56 | 53 | 52 | **57** | 54 | **57** | 56 | 53,5 |
| ***Umarli*** | 45 | 51 | 44 | · | 49 | **42** | 46 | 49 | 52 | 51 | 47,7 |
| **Klan** | 50 | 48 | 47 | 51 | · | 50 | 56 | 52 | 52 | 53 | 51,1 |
| ***Szron*** | 50 | **57** | 48 | **58** | 50 | · | **59** | **57** | 56 | **58** | 54,7 |
| ***Kompania*** | 44 | 53 | **43** | 54 | 44 | **41** | · | 49 | 51 | 54 | 48,2 |
| ***Piaski*** | 49 | 54 | 46 | 51 | 48 | **43** | 51 | · | 48 | 52 | 49,0 |
| ***Rój*** | 49 | 53 | **43** | 48 | 48 | 44 | 49 | 52 | · | 55 | 49,1 |
| **Bractwo** | 49 | 53 | 44 | 49 | 47 | **42** | 46 | 48 | 45 | · | 46,9 |

## Najbardziej jednostronne pary (wszystkie poziomy; zwycięzca pierwszy)

- Królestwo: Szron – Rój: 61%
- Królestwo: Kompania – Rój: 60%
- Wyprawa: Klan – Rój: 59%
- Księstwo: Szron – Bractwo: 59%
- Królestwo: Piaski – Rój: 59%
- Królestwo: Piaski – Klan: 59%
- Imperium: Szron – Kompania: 59%
- Wyprawa: Piaski – Stado: 58%
- Osada: Piaski – Bractwo: 58%
- Księstwo: Klan – Bractwo: 58%
- Królestwo: Umarli – Rój: 58%
- Imperium: Szron – Umarli: 58%

## Średnie poza 47–53% (przeciw wszystkim 9 frakcjom)

- Wyprawa: Piaski 55,1, Klan 53,4
- Osada: Horda 46,5, Bractwo 46,8
- Księstwo: Bractwo 45,2
- Królestwo: Piaski 55,3, Rój 43,7
- Imperium: Szron 54,7, Stado 53,5, Bractwo 46,9

Wśród samych pięciu grywalnych frakcji wszystkie średnie są w 47–53% (`make raport-frakcji`, 1.12). Odchylenia wyżej biorą się głównie z par z frakcjami niegrywalnymi. Do tego dochodzi szum: Piaski na Wyprawie przy strojeniu (1500 gier przeciw grywalnym) miały 52,0%, a tu przeciw tym samym pięciu wychodzi 55,2%; Rój na Królestwie 48,3% przy strojeniu, tu 46,4%. Przy wejściu frakcji do gry zmierzyć ją jeszcze raz większą liczbą gier (`scripts/sim/stroj-nowa.ts`, `SIM_TIER`).
