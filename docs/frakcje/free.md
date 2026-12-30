# Karta frakcji: Wolna Kompania (`free`) — G0 zatwierdzona wstępnie (20.11.2026)

Stan: 20.11.2026. Autor wstępnie zatwierdził kartę (skład, dowódcy, mechanika); **liczby Ż/A/S, koszty i zdolności „N” ustali balans przy bramce G2**. Treść przeniesiona z `docs/archiwum/FRAKCJE_PROPOZYCJE.md` (sekcja 6) po uwagach autora z 19.11 i 20.11; ta karta jest teraz źródłem prawdy. Szablon: `docs/frakcje/KARTA_FRAKCJI_SZABLON.md`. Odrzucone pomysły: `ODRZUCONE_POMYSLY.md`. Bramki: G1 dane i paczka, G2 balans, G3 próbka jednostki (autor), G4 grafika, G5 instrukcja.


**EN:** Free Company · **Rola:** kontrola + mobilność · **DLC**

**Klimat.** Bractwo zwierzoludzi z lasów, rzek i obejść: koty, borsuki, kruki, wydry, kuny, ropuchy. Trochę zbójnicy spod
Tatr, trochę najemnicy, zawsze z planem. Każdy jest specjalistą: jeden zastawia sidła, drugi oznacza cel, trzeci wchodzi od tyłu.

**Odróżnienie od Przymierza (decyzja 19.11):** Przymierze to zwierzęta dzikie, magiczne i świetliste, bez ubrań. Kompanie to
**zwierzoludzie**: chodzą na dwóch nogach, noszą ubrania, mają narzędzia, sidła i **proch** (Świstak Petardnik, Ropuch
z Hakownicą). Bez magii natury. Paleta ciepła i rdzawa, Przymierze srebrno-zielone.

**Mechanika wyróżniająca: Sidła** (ukryte pułapki przed bitwą) i **kombinacje specjalistów** przez *oznaczenie* celu
(Kruk oznacza, reszta bije mocniej). Skarby: Kompanie mają z nich więcej (Paserka).

**Mocne strony:** karzą wolne i zwarte armie (Klany, Rój), zarabiają, omijają walki na mapie.
**Słabości:** krucha pierwsza linia; szybcy (Stada) przeskakują pułapki.

**Zmiany jednostek z 20.11.2026 (zatwierdzone przez autora):** Kuna Złodziejka → Sroka Złodziejka (T1, Kieszonkowiec); Borsuk Petardnik → Świstak Petardnik (T4B); Kocur Fechmistrz i Jenot Szpieg zamieniają się miejscami w drzewku: Kocur na T3B, Jenot na T5B (siedliska i koszty idą za tierem, zdolności i statystyki zostają przy jednostkach; do G2). Kuna Rębajło i Rosomak bez zmian.

## Bohaterowie
| `id` | Bohater | Typ | Rozm. | Ruch | Walka | Zdolność | Specjalność |
|---|---|---|---|---|---|---|---|
| `foxCaptain` | Ruda Atamanka | łowca | 1 | chód | dyst. | **Fortel:** raz na bitwę kładzie dodatkową ukrytą pułapkę albo przenosi jedną własną | Złota Łapa: +1 zł za wygraną (`gold`) |
| `badgerSapper` | Borsuk Saper | wojownik | 1 | chód | wręcz | **Okop:** raz na bitwę do końca następnej aktywacji +N pancerza i nie da się go odepchnąć | Stary Wiarus: pomocnicy +1 Ż (`supportHp`) |
| `ravenSeer` | Kruk Wieszczek | mędrzec | 1 | lot | dyst. | **Oko Kruka:** oznacza wroga (do końca rundy każdy atak w niego +1) i odsłania pułapki oraz miraże w promieniu 2 | Wróżba: +1 PD za wygraną (`xp`) |

**Dowódcy:** Kuna Rębajło (wojownik), **Żbiczka Bajdurka** (`bajka`, łowca; zwierzak autora Bajka: młoda, energiczna, głupiutka, wygląda jak żbik; **Szalony Skok:** raz na bitwę skacze na odległość S + 2 ponad jednostkami, pułapkami i przeszkodami terenowymi i atakuje z +1 A, prymityw: przeskok ze Stad; decyzje 19.11 i 20.11, zamiast Wiewiórki Łuczniczki jako dowódcy; zasięg 3 → S + 2 decyzją autora 30.11), **Zajęczyca Zielarka** (mędrzec; decyzja 20.11, zamiast Ropuchy Zielarki).

**Zamiana 15.12.2026 (decyzja autora):** Żbiczka Bajdurka jest teraz jednym z trzech bohaterów do wyboru na starcie, a w karczmie jej/jego miejsce zajął(a) Ruda Atamanka (`foxCaptain`, łowca). Typ postaci i układ „wojownik, łucznik, mędrzec” w karczmie bez zmian; opis dowódców powyżej opisuje stan sprzed zamiany. **15.12, decyzja autora:** Bajdurka ma 8 Ż zamiast 5 (z 5 Ż Kompania z nią wygrywała 39,6% gier, z 8 Ż 47,1%; pomiar w `docs/BACKLOG.md`, punkt 113).
**Czwarty bohater:** Wydra Przemytniczka (łowca, odskok).

## Jednostki
| Tier | Jednostka (`id`) | Kim jest | Rozm. | Ruch | Walka | Zdolność | Prymityw | Siedlisko |
|---|---|---|---|---|---|---|---|---|
| 1 | Wydra Zwiadowczyni (`otterScout`) | wydra w kapturze | 1 | chód | wręcz | Wyślizg: raz na bitwę odskok po ataku | reuse: Powietrzny Zryw | — |
| 1 | Sroka Złodziejka (`magpieThief`) | sroka z sakwą | 1 | chód | wręcz | Kieszonkowiec: pierwszy cios w bitwie daje frakcji +1 zł (w bohatera +2 zł), a okradziony ma −1 A w następnym ataku (od 30.12.2026; wcześniej tylko +1 zł za bohatera) | ★ łup w bitwie | — |
| 1 | Wiewiórka Łuczniczka (`squirrelArcher`) | wiewiórka z krótkim łukiem | 1 | chód | dyst. | Strzał z Gałęzi: +1 A przeciw celowi oznaczonemu albo trafionemu w tej rundzie przez swoich (od 30.12.2026) | ★ oznaczenie | — |
| 2A | Łasica Nożowniczka (`weaselKnife`) | łasica z dwoma nożami | 1 | chód | wręcz | Cios w Plecy: +N, gdy atakuje od tyłu | reuse: Zajście od tyłu | Kryjówka w Żywopłocie |
| 2B | Bóbr Inżynier (`beaverEngineer`) | bóbr z siekierką i planem | 1 | chód | wręcz | Tama: raz na bitwę stawia przeszkodę na sąsiednim polu | ★ stawianie przeszkody | Żeremie |
| 3A | Tchórz Smrodnik (`polecatPoisoner`) | tchórz w fartuchu z flaszami smrodu (decyzja 20.11, zamiast Ropuchy Truciciela; w Kompaniach zostaje jedna ropucha, Hakownik) | 1 | chód | dyst. | Smrodliwa Mikstura: raz na bitwę cel i sąsiedzi zatruci | trucizna (obszar) | Warzelnia |
| 3B | Kocur Fechmistrz (`catFencer`) | stary kocur z rapierem | 1 | chód | wręcz | Riposta: oddaje N każdemu, kto zaatakuje go wręcz i przeżyje | ★ kontratak | Fechtownia |
| 4A | Rosomak Zabijaka (`wolverine`) | rosomak z blizną | 1 | chód | wręcz | Furia Ran: +1 A za każde N brakujących Ż | ★ premia za rany | Rosomacza Nora |
| 4B | Świstak Petardnik (`marmotPetard`) | świstak z beczułką prochu | 1 | chód | wręcz | Ładunek: raz na bitwę zamienia własną pułapkę w wybuch (pole i sąsiedzi) | pułapka + obszar | Prochownia |
| 5A | Ropuch z Hakownicą (`toadGunner`) | wielka ropucha z hakownicą na podpórce | 2 | chód | dyst. | Huk Hakownicy: raz na bitwę trafiony traci następną aktywację (ogłuszony hukiem) | ★ ogłuszenie | Rusznikarnia |
| 5B | Jenot Szpieg (`raccoonDogSpy`) | jenot w masce i ciemnym płaszczu | 1 | chód | wręcz | Ukryty: zaczyna bitwę niewidoczny dla wroga; pierwszy atak +N | ★ ukrycie | Leśna Czatownia |
| 6 | Waran Wieżowy (`towerMonitor`) | olbrzymi waran z wieżyczką łuczników na grzbiecie | 2 | chód | wręcz | Ruchoma Twierdza: atakuje wręcz, a raz na rundę dodatkowo strzela wieżyczka | ★ drugi atak (dystansowy) | Wielka Stajnia Kompanii |

## Osada
| Budynek | Rodzic | Poziomy i efekt |
|---|---|---|
| **Warsztat Sideł** (mechanika) | Targ | I: przed bitwą Kompanie kładą 1 ukrytą pułapkę na swojej połowie (wchodzący dostaje N obrażeń i kończy ruch) · II: 2 pułapki · III: pułapka unieruchamia do końca następnej aktywacji · IV: 3 pułapki |
| **Paserka** (skarby) | Targ | I: artefakty sprzedawane za pełną cenę, skrzynie dają +1 zł · II: raz na 3 rundy losowy skarb |
| **Szlaki Przemytnicze** (mapa) | Karczma | raz na rundę bohater Kompanii może przejść przez pole strażnika albo neutralnych bez walki |

**Iskra:** Skrytka Pierwotnej Iskry — **+2 ukryte pułapki na początku każdej bitwy.**
**Nazwy osad:** Lisia Jama, Zbójecki Wąwóz, Młyn Pod Krukiem, Borsucza Górka, Wydrza Przystań, Kuni Las, Przemytnicza Kładka,
Stara Karczma Pod Sową, Zielony Gościniec, Spalony Most, Sakwa i Łuk, Bractwo Trzech Dębów.

## Wygląd i dźwięk
- **Wygląd wzorcowy Bajki (kotka autora):** `docs/frakcje/ZWIERZAKI_AUTORA.md`.
- **Paleta:** rude i brązowe futra, butelkowa zieleń płaszczy, skóra, mosiądz sprzączek, len.
- **Barwa frakcji (decyzja autora 26.11): burgund `#6B1A33`** (herb, proporce na budynkach i palisadzie, ramki kart, wstążka, pierścień portretu), żeby Kompania nie myliła się z zielonym Przymierzem. Gotowe obrazy przebarwia `scripts/assets/free_burgundy.py`; w nowych promptach chorągwie, proporce i sztandary Kompanii są burgundowe, nie zielone. Płaszcze postaci zostają butelkowo zielone (decyzja autora 26.11).
- **Herb:** lisia głowa na skrzyżowanych strzałach. **Arena:** leśny obóz przy zrujnowanym młynie, płoty, beczki.
- **Muzyka:** lutnia, flet, skrzypki, ballada zbójnicka.

## Bot
Pułapki na drogach do własnych strzelców, oznacza cel Krukiem i skupia na nim ataki, Ryś na bohatera. Na mapie: Szlaki do
omijania strażników, zbiera skrzynie. **Nie wolno mu:** znać pułapek i mirażów przeciwnika.

## Kolizje
- **Srebrny Lis (Przymierze):** duchowy, srebrny lis gaju; lisica Kompanii jest ruda, w płaszczu, z łukiem. Jeśli to za mało,
  Atamanką zostaje kuna, a lis znika z Kompanii.
- **Trzewiki Trapera (artefakt)** ignorują teren na mapie, więc Szlaki Przemytnicze omijają walki, nie teren.
- Ukryta informacja: patrz punkt 2.

## Alternatywy
- **Jednostki:** Sokolnik z Sokołem (zamiast Wiewiórki), Niedźwiadek Bartnik z rojem pszczół
  (zamiast Wozu; uwaga na niedźwiedzie w innych frakcjach).
- **Mechanika:** *Kontrakt* — przed bitwą wybierasz jedną wrogą jednostkę jako cel kontraktu; jej zabicie daje złoto i +A
  wszystkim (bez ukrytej informacji, łatwiej online).
- **Nazwa frakcji:** Zbójnickie Bractwo (bardziej swojsko).

## Rozstrzygnięcia autora (19–20.11)
- Zwierzaki autora jako **dowódcy z karczmy**: **Żbiczka Bajdurka** (łowca, Kompanie, Szalony Skok), **Bastia Cienista** (wojownik, Piaski, Czujna Drzemka), **Sefiran Plamisty** (mędrzec, Przypływy, Wylinka). Odróżnienie Sefirana od Koralowego Żmija: mały, szary, w plamy.
- Kompanie: jedna ropucha (Hakownik); Tchórz Smrodnik (3A) i Zajęczyca Zielarka (dowódca). Gronostaj jest w Szronie, więc odpadł.

## Grafika (wypełnia Claude od G4)
- Lista zasobów w `docs/BACKLOG.md`, sekcja 2a, po G1.

## Balans (wypełnia Claude)
- Cel (decyzja autora 2.12.2026, zastępuje kontry z 20.11): **nie** stroimy kontr; średnia wygranych przeciw grywalnym frakcjom 47–53% na każdym poziomie złożoności, pary wychodzą, jak wyjdą (kontry mogą powstać same). Narzędzie: `scripts/sim/stroj-nowa.ts` (`SIM_TIER` dla niższych poziomów); tabela par: `docs/pomiary/TABELA_FRAKCJI.md`.

## Decyzje implementacyjne (G1, 20.11.2026)
- **Pułapki (Sidła):** `BattleState.ground` (`GroundEffect`, `hidden: true`). Kładzie się je w `deployUnits` (pole `traps`; ile: `trapSlots`: Warsztat Sideł 1/2/2/3 wg poziomu + 2 z Iskry; nieustawione układa `autoTrapCells`) na swojej połowie (`trapZone`: poza kolumnami startowymi i środkową). Wchodzący wróg dostaje 2 obrażenia (`ABILITY.trapDamage`), pułapka znika, a piechur zatrzymuje się na pierwszej pułapce swojej drogi (lot, skok i odskok trafiają tylko w pole lądowania). Poziom III: trafiony nie rusza się w następnej aktywacji (`rootLater`). Własna pułapka nie działa na własnych.
- **Ukryta informacja:** silnik zawsze liczy na pełnym stanie; ekran i serwer pokazują `redactHidden(state, widzowie)` (`src/engine/hidden.ts`): bez cudzych pułapek i bez pozycji cudzej ukrytej jednostki. W aplikacji (`App.tsx`): przy hot-seat widzi to, co wolno aktualnie grającemu; online miejsca tej przeglądarki. Dziennik nie podaje pól pułapek. Bot nie czyta `ground` wroga (test: te same decyzje z pułapkami i bez) ani ukrytych jednostek (`enemiesOf` je pomija).
- **Oznaczenie:** `status.marked {by, round}`: do końca rundy każdy atak strony znakującej +1 A, Strzał z Gałęzi dodatkowo +1. Oko Kruka: cel w zasięgu 5, odsłania pułapki wroga (`seenBy`, tylko dla Kompanii) i ukrytych w promieniu 2 od Kruka.
- **Ukryty (Jenot Szpieg):** niewidoczny, nie da się go wybrać na cel; atak (+2 A) go odsłania; wejście wroga na jego pole odsłania go, nie przesuwa wchodzącego i kończy jego turę (28.12.2026); strona, której zostali tylko ukryci, odsłania ich (żeby bitwa nie stanęła).
- **Pozostałe:** Kieszonkowiec płaci od razu 1 zł (tylko przy poziomie z osadami); Furia Ran +1 A za każde 2 brakujące Ż (maks. +3); Ładunek rani 3 pole pułapki i sąsiednie, także swoich; Riposta 2 obrażenia w atakującego wręcz, który przeżył (jeśli Kocur też żyje); Waran: wieżyczka strzela na końcu jego aktywacji w najbliższego wroga na linii strzału (2 obrażenia, raz na rundę), cel wybierany automatycznie; Tama: jedno pole obok, stoi do końca bitwy; Okop: pancerz 2 i brak odpychania przez tę i następną aktywację; Szalony Skok: skok na odległość S + 2, z premiami i spowolnieniami szybkości (pola, na które nie dochodzi pieszo), +1 A w tej aktywacji. Żbiczka walczy wręcz (skacze i bije); w jej miejsce na slocie „łucznika” karczmy.
- **Paserka (decyzja autora 20.11):** poziom I: w osadzie z Paserką bohater w swojej turze sprzedaje artefakty z plecaka za pełną cenę targową jego rzadkości (2 / 5 / 10 zł; bez zniżki Kapelusza Kupca), akcja `kingdomSellArtifact`, przycisk „Sprzedaj” w oknie Paserki; skrzynie dają +1 zł; poziom II: co 3 rundy losowy skarb. Dawna zniżka 1 zł przy kupnie na rynku zniknęła. Bot Kompanii sprzedaje z plecaka artefakty, które nie są częścią zbieranego zestawu.
- **Hot-seat:** gdy przy jednym ekranie siedzą co najmniej dwie osoby i jedna gra Kompaniami, układanie Sideł zasłania ekran „Przekaż urządzenie” (`src/ui/trapVeil.ts`, `Handoff` w `App.tsx`), a własne Sidła na arenie widać dopiero po kliknięciu „Podejrzyj Sidła” w swojej turze (znika przy zmianie aktywacji).
- **Online:** `visibleTo` w backendzie wywołuje `redactHidden` (commit w repo backendu, bez wdrożenia).
- **Szlaki Przemytnicze:** akcja `sneakHero` (raz na rundę na frakcję) przenosi bohatera na pole strażników bez walki; przycisk w panelu mapy. Bot używa jej tylko, gdy i tak miałby iść na strażnika bez pomocnika.
- **Bot bitwy:** pułapki układa `autoTrapCells` (przed własnymi strzelcami, blisko środka, nie obok siebie); Fortel, Okop, Tama, Ładunek i Oko Kruka w `freeAbility`; skupia ataki na oznaczonym; Szalony Skok tylko do ciosu.
- **Liczby** (Ż/A/S, koszty budynków jak u innych frakcji, N) startowe, do G2. Pomiar G1 (200 gier, rywalizacja): z Przymierzem 35%, z Hordą 30-43%, ze Stadami 42%, Umarłymi 32-36%, Klanami 38%, Szronem 33%: Kompanie są na razie za słabe (zwłaszcza przeciw Klanom, które mają kontrować).

## Uproszczenia (G1)
- Online: serwer już ukrywa cudze pułapki, ale zanim Kompanie wejdą online, trzeba wydać silnik (backend buduje się z paczki `straznicy-engine`, która nie ma jeszcze `hidden.ts` ani akcji `kingdomSellArtifact` w białej liście `rooms/actions.ts`); Kompanie nie są oferowane online.
- Zasłona Sideł działa tylko, gdy przy ekranie są co najmniej dwie osoby i jedna z nich gra Kompaniami; zwykłe odwrócenie wzroku przy samym podglądzie nadal zależy od graczy.
- Cele Wieżyczki, Tamy (domyślnie) i pola Fortelu/Ładunku mają wybór gracza w UI (kliknięcie pola, „Najlepsze pole”); cel wieżyczki jest automatyczny.
- Bot używa Szlaków rzadko.
- Własnej grafiki, ikon zdolności i dźwięków brak (lista w BACKLOG 2a).

## Stan G1 (20.11.2026, praca w toku)
Zrobione: paczka `src/engine/factions/free.ts` w rejestrze; 3 bohaterów, 3 dowódców, Wydra Przemytniczka, 12 jednostek ze zdolnościami; budynki Warsztat Sideł / Paserka / Szlaki Przemytnicze; Skrytka Iskry (+2 pułapki); ukryte pułapki (`GroundEffect` w `BattleState.ground`, `redactHidden` w `src/engine/hidden.ts`), oznaczenie, ukrycie, łup, Furia Ran, Riposta, Ładunek, Tama, Fortel, Okop, Oko Kruka, Szalony Skok, wieżyczka Warana; bot (pułapki układa `autoTrapCells`, nie zna pułapek ani ukrytych jednostek wroga); angielski `src/i18n/en/free.ts`; zastępcza grafika; `tests/free.test.ts` (59 testów); UI: przycisk Sidła przy ustawianiu, pola zdolności na polu, przycisk Szlaków na mapie.
Po odpowiedziach autora (20.11): sprzedaż artefaktów w Paserce, zasłona „przekaż urządzenie” przy Sidłach w hot-seat, `redactHidden` w `visibleTo` backendu. Interfejs sprawdzony w przeglądarce (`scripts/browser/kompanie.ts [widok] [części]`: okno osady z Paserką, przycisk Sidła, podświetlenie pola, znaczniki na arenie, zasłona i „Podejrzyj Sidła”; poprawiono podwójne rysowanie pułapek po ustawieniu). Zostaje: końcowe uwagi autora, grafika i liczby (G2).

## G2 w nowym kluczu (2.12.2026, Claude)
Premia cyfrowa (`FACTION_DIGITAL_BONUS`) strojona `scripts/sim/stroj-nowa.ts free 1500` przeciw pięciu grywalnym frakcjom: pełne gry botów, Imperium, Kontrola + Podbój, mapy średnia/długa/bardzo długa, ±2,5 pkt (pary ±5,4). Cel: średnia 47–53%. Wolna Kompania: premia bez zmian (zero); 47,2% (Przymierze 40, Horda 50, Stado 47, Klan 47, Bractwo 51). Kontr nie stroimy (decyzja 2.12); niższe poziomy: sekcja niżej albo `TIER_BONUS`.
