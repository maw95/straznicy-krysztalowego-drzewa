# Mechaniki wersji cyfrowej według poziomów drabinki

Stan z 10.11.2026. Wszystkie mechaniki (zbudowane i wymyślone) w jednym miejscu, posortowane według poziomu drabinki z `docs/archiwum/ROZBUDOWA_CYFROWA.md`:
0 Spacer, 1 Przygoda, 2 Wyprawa, 3 Osada, 4 Księstwo, 5 Królestwo, 6 Imperium (nazwy i podział 4–6 ustalone 15.11.2026, niżej). Przypisanie do poziomów jest **propozycją do dyskusji**, o ile nie napisano „decyzja autora”.
Znaczniki: [x] zbudowane, [ ] do zbudowania. Zakres premiery (decyzja autora): poziomy 1, 2 i 3.

## Poziom 1 — Przygoda (od 5 lat)

- [x] Cel Kryształy / rytuał Hordy, mapa-trójkąt, 4 rozmiary map (w tej chwili: krótka, średnia, długa, bardzo długa).
- [x] Bohater + dwóch pomocników, skarby, strażnicy, poziomy trudności Łatwy / Normalny / Trudny (stroiciel).
- [x] Arena z poziomymi heksami, duże jednostki na 2 heksach, trupy nie zajmują heksa.
- [x] Hotseat, online, tryb rodzinny, boty, mały zestaw liczb (jak w planszówce).
- [ ] Ekran „Autorzy” (wymóg licencji CC BY dla części muzyki; 10.1).
- Strażnicy spotykani pojedynczo, bez rozwoju bohatera (bez zmian).

## Poziom 2 — Wyprawa (decyzja autora: tu wchodzą też poziomy 6–10 i 5 slotów)

**Już zbudowane**
- [x] Cele: punkty kontrolne, przetrwanie, boss, artefakt; kształty map: prostokąt, pierścień, wyspy, Cieśnina, Dolina.
- [x] Rozwój bohatera: PD, poziomy 1–5, 6 umiejętności; artefakty w 3 slotach; kapliczki, obozy najemników, skrzynie.
- [x] Bohaterowie Hordy rozwijają się tak samo jak Przymierza (autor, 10.11); strażnicy nie zdobywają doświadczenia.

**Do zbudowania — bohater (11.8)**
- [x] Poziomy 6–10, krzywa wykładnicza (progi 26, 38, 56, 84, 128 PD, zrobione 10.11); poziom 10 ma być rzadkością.
- [x] Umiejętności w stopniach I–III (10.11, stare 6 umiejętności; nowe pięć dojdzie osobno). Przy awansie, gdy bohater ma umiejętność na I lub II, wśród 3 ofert jest zawsze co najmniej jedno jej rozwinięcie.
- [ ] Nowe umiejętności (decyzje autora):
  - [x] **Strzelec** (10.11): +1 / +2 / +3 A dla strzelców bohatera (pomocnicy, a także sam bohater, jeśli strzela); mnożone przez `statScale`. Nazwy: Oko Łucznika / Krzywy Łuk.
  - [x] **Taktyk** (10.11; Sztuka Wojny / Zasadzka): rozstawienie o 1 / 2 / 3 heksy dalej (stopnie I / II / III).
  - [x] **Zwiadowca** (10.11; Orle Oko / Ślepia Wilka): odkrywa pola w promieniu 2 / 3 / 4 na starcie tury (stopień I dawałby promień 1, a to już jest, więc zaczynamy od 2).
  - [x] **Łowca skarbów** (10.11; Skarbnik Gaju / Nos Hieny): po walce ze strażnikiem wybór skarbu: I — 1 z 2, II — 1 z 3, III — 2 z 3 (zamiast losu).
  - [x] **Uczony** (10.11; Mądrość Drzewa / Pamięć Przodków; dawniej „Mentor”): dodatkowe PD za każdą wygraną walkę (+1 / +2 / +3; do dostrojenia, żeby poziom 10 został rzadkością).
- [x] Kamienie milowe na poziomach 3, 6 i 9 (zrobione 10.11, `ABILITY_TIERS` w `data.ts`; wartości robocze do strojenia, krok 5): ulepszenie własnej zdolności z karty bohatera (decyzje autora, 10.11; stopnie się kumulują, liczby w małej skali, ×3 liczy `statScale`):
  - **Złoty Smok** (Słoneczny Blask, sojusznicy / Smok): start +1 / +3 → poz. 3: +2 / +3 → poz. 6: +2 / +4 → poz. 9: +2 / +5.
  - **Król Jednorożców** (Szarża Światła): +2 → 3 → 4 → 5 A.
  - **Prastary Niedźwiedź** (Opiekun Gaju, ignorowane obrażenia): 3 → 5 → 5 i **dowolny sojusznik** (nie tylko sąsiad) → 7.
  - **Czarny Smok** (Ognisty Oddech): brak wcześniejszych ustaleń, propozycja Claude'a do akceptacji (10.11): poz. 3: +1 A w Oddechu, poz. 6: +2 A, poz. 9: +2 A i drugi Oddech w bitwie (do sprawdzenia symulacjami; w razie przesady: ponowne naładowanie po 3 rundach albo +3 A). **Zrobione 11.11:** Oddech rani też sojuszników w linii (tylko wersja cyfrowa, boty to uwzględniają; `docs/zasady/ZASADY_CYFROWE.md`).
  - **Władca Wilkołaków** (Zew Krwi): +1 → 2 → 3 → 4 A na rannego wroga.
  - **Ogr Żelazna Pięść** (Twardogłowy): ignoruje 2 → 3 → 4 → 5 obrażeń.
  - **Dzielna Kaczka** (zaakceptowane przez autora 10.11): po zabiciu wroga leczy się o 1 → 2 → 3 Ż; na poz. 9 dodatkowa aktywacja daje też +1 S.
  - **Pomysł zapamiętany:** zwiększone obrażenia od tyłu / z flanki (Zew Krwi z mechaniką pozycji względem wroga) jako mechanika dla innych jednostek (przyszli neutralni, nowe frakcje), nie dla Władcy Wilkołaków.

**Do zbudowania — artefakty**
- [x] (10.11) 5 slotów: hełm u góry, w środku broń–zbroja–tarcza, na dole buty (układ jak w Heroes III i Tibii). Puste sloty z malowanymi ikonami już są.
- [x] (10.11, 15 artefaktów, tabela w `docs/zasady/ZASADY_CYFROWE.md`) Trzy rzadkości: zwykły, rzadki, legendarny. Efekty różnorodne, nie same „+Ż”; efekt jest taki sam dla każdego nosiciela.
- [x] (10.11, razem z „minimum 1 obrażenia”) Obrona jako liczba (tarcze 1 / 2 / 3 pkt) ma sens dopiero po zwiększeniu statystyk (patrz „Skala statystyk”), z zasadą „minimum 1 obrażenia”.
- [ ] Przykłady efektów: Hełm Olbrzyma (+Ż bohatera, −1 S), Hełm Dowódcy (+Ż pomocników), Korona Zwiadowcy (odkrywa pola w promieniu 2), Kolczuga Cierni (atakujący w zwarciu traci 1 Ż),
  Ostrze Rannych (+A przeciw rannym), tarcza zmniejszająca pierwszy cios w bitwie (nazwa do wymyślenia). Sandały Skoczka do przemyślenia.

- [x] (10.11: przejmuje założone i z plecaka; co poprawia wyposażenie, zakłada, resztę chowa do plecaka, póki ma miejsce) Decyzje autora (10.11): po wygranej walce bohaterów zwycięzca **przejmuje artefakty pokonanego** (zamiast dzisiejszej losowej „zdobyczy” stopnia 1; `game.ts`, „łup z pokonanego bohatera”);
  przegrany traci wszystkie artefakty, które zwycięzca może przejąć. Ryzyko kuli śnieżnej zaakceptowane (sprawdzić symulacjami).
- [x] (10.11: 4 miejsca, karta bohatera) **Plecak** (wariant C): artefakty, które nie pasują do slotu albo są gorsze, trafiają do plecaka bohatera (ograniczona liczba miejsc, do ustalenia). Nowy fragment interfejsu: lista plecaka, zakładanie i zdejmowanie.
- [x] (10.11: w turze bohatera, sojusznik na tym samym lub sąsiednim polu) **Przekazywanie artefaktów między bohaterami**, jeśli stoją na sąsiednich polach (też z plecaka do plecaka).
- [x] (10.11: nazwy jak niżej, nowe obrazki trzech kart) Skarby (karty jednorazowe) rozróżnione od artefaktów (wariant A, decyzja autora): zasada „to, co się nosi, jest artefaktem; to, co się zużywa, jest eliksirem, zwojem, runą albo rogiem”.
  Cztery karty „wyposażenia” dostają w wersji cyfrowej nowe nazwy i grafiki, efekty bez zmian: Miecz Bohatera → Eliksir Mocy (+A), Buty Wiatru → Eliksir Chyżości (+S), Tarcza Strażnika → Zwój Tarczy (neguje cios), Kamień Ochrony → Runa Ochrony (−1 z każdego ciosu). Nazwy robocze. Planszówka bez zmian.

**Do zbudowania — spotkania z neutralnymi (propozycja autora 10.11)**
- [ ] Nowe jednostki neutralne: 6 słabych (po 2 pasujące do każdego z 3 strażników) i 3 potężni bossowie (do walki potrzebny rozwinięty bohater).
- [ ] Spotkania na mapie i nagrody:
  - sam strażnik, albo 2–3 słabe jednostki: zwykły skarb;
  - strażnik + 2 słabe, albo mocna jednostka: rzadki skarb;
  - mocna jednostka + 2 słabe: legendarny skarb.
- [ ] Silniejsze spotkania stoją głębiej na mapie (dalej od bazy). Na poziomie 1 zostają sami strażnicy.
- [ ] Podrasowane statystyki strażników (zależne od poziomu gry lub trudności).

**Do zbudowania — mapy i inne**
- [ ] Skala statystyk A i Ż (decyzja autora w toku; patrz niżej).
- [x] Rozmiary map: XS, S, M, L (dzisiejsze cztery) oraz nowe XL i XXL (11.11; tylko wersja cyfrowa, szczegóły i wyniki strojenia w `docs/zasady/ZASADY_CYFROWE.md`).
- [ ] Boss „wszyscy przeciw Bossowi” bez Hordy, własna grafika Bossa (10.7: robić teraz).
- [ ] Autopilot warstw (rodzic na wyższym poziomie, dziecko na tej samej mapie z automatycznie zarządzanymi warstwami).
- [ ] Kość obrażeń i zasłanianie strzału zostają opcjami „Własnymi”.

## Poziom 3 — Osada (dawniej „Królestwo”; decyzja autora: wchodzi do premiery)

- [ ] Osady (startowa + do zdobycia), jedna waluta (złoto), rekrutacja jednostek.
- [ ] Drużyna: bohater prowadzi do N pojedynczych jednostek (N rośnie z poziomem bohatera i budynkami).
- [ ] Zakup artefaktów za złoto w osadzie.
- [ ] Zestawy artefaktów (3 przedmioty = bonus).

## Poziomy 4, 5 i 6 — ustalenia z 15.11.2026 (decyzje autora)

Drabinka ma **siedem stopni** (poziom 0 plus sześć). **Nazwy to ranga zmagań, skala władzy** (decyzja autora, 15.11): 0 Spacer, 1 Przygoda, 2 Wyprawa, 3 Osada, 4 Księstwo, 5 Królestwo, 6 Imperium. Podział funkcji między 4, 5 i 6 ma wyrównywać liczbę i złożoność nowości **dla gracza** (nie dla implementacji): na 4 gospodarka i osady, na 5 bohaterowie i magia, na 6 frakcje i Relikt.
Odrzucone: machiny wojenne (poza katapultą), morale i szczęście, neutralne stwory do przekonania, dyplomacja, mgła wojny, tereny, jednostki poziomów 7+, cykl tygodniowy (porzucony 15.11).

### Poziom 4 — Księstwo (gospodarka i osady)
- [ ] Zasoby: drewno, ruda/kamień, Gwiezdny Pył; kopalnie; budynki, jeden na rundę (bez cyklu tygodniowego; ewentualny przyrost rekrutów co N rund tylko jeśli symulacje pokażą potrzebę).
- [ ] Obiekty na mapie (młyn, tartak, studnia, kapliczki itp.), własne, nie kopie H3, oraz **zadania („chatki”) z nagrodami** (przeniesione z poziomu 5, 15.11): nagrody to surowce i artefakty; czary i umiejętności dojdą jako nagrody dopiero od poziomu 5.
- [ ] **Obrona osady** (przeniesiona z poziomu 6, 15.11; Podbój ma dzięki temu co zdobywać):
  - **Garnizon:** jednostki zostawione w osadzie bronią jej, gdy bohater odejdzie (bohater w garnizonie dojdzie z drugim bohaterem na poziomie 5).
  - **Oblężenie z katapultą:** mury, brama, **dwie wieżyczki strzeleckie** obrońcy. Mury i wieżyczki niszczy **tylko katapulta** (atakujący dostaje ją w bitwie automatycznie, jeden strzał na rundę w wybrany mur lub wieżyczkę; robocze). **Fosa/palisada/kolce:** wejście na pole kończy turę i zadaje obrażenia (robocze: 2), dostaje je też postać stojąca tam na końcu swojej tury (też 2); działa na wszystkich, duża jednostka raz; katapulta jej nie niszczy.
  - Jeśli poziom 4 okaże się za ciężki: garnizon i przejmowanie zostają na 4, mury i katapulta przechodzą na 5.
- [ ] Cel „Podbój”.
- [ ] Autopilot warstw dla dzieci (wymaga ekonomii).

### Poziom 5 — Królestwo (bohaterowie i magia)
- [ ] **Drugi bohater** (przeniesiony z poziomu 6, 15.11; jeden na gracza, najęty w karczmie osady za złoto):
  - pełny bohater: osobny pionek na mapie, własna drużyna, własne PD, umiejętności i sloty artefaktów; start na poziomie 1; wymiana jednostek i artefaktów z głównym na sąsiednich polach lub w tej samej osadzie;
  - drugi bohater jest **archetypem-dowódcą** (wojownik, łucznik, mędrzec) z losowanym imieniem i własną krzywą wzrostu; główni bohaterowie są nazwani, ewentualnie 1–2 nowych na frakcję;
  - **śmierć pomocniczego:** wraca do osady po 1 rundzie za wykup rosnący z poziomem (robocze), zachowuje poziom i umiejętności, **traci drużynę i wszystkie artefakty (zabiera je zwycięzca)**, **fragmenty reliktu** zabiera zwycięzca; jeśli zwyciężył strażnik albo automat, artefakty znikają;
  - **śmierć głównego jest ostateczna** (bez zmian względem poziomów 1–4). Jeśli główny nie żyje, a pomocniczy tak, gracz gra dalej i może wygrać; gdy pada pomocniczy po śmierci głównego, nie ma wykupu (to ostatni bohater), gracz odpada.
- [ ] Magia (czary).
- [ ] Specjalności bohaterów, drzewka umiejętności bohatera z rozgałęzieniami.
- [ ] **Automatyczny wzrost statystyk przy awansie zależny od typu bohatera** (np. wojownik +Ż, łucznik +A, mędrzec +magia), niezależnie od wybranej umiejętności; łączy się z archetypami drugiego bohatera. Wymaga ponownego strojenia i aktualizacji `golden.test.ts`.
- Zaawansowane scenariusze to zawartość, nie mechanika: powstają na końcu, na dowolnym poziomie.

### Poziom 6 — Imperium (frakcje i Relikt)
- [ ] **Alternatywne jednostki poziomów 2–5** (przeniesione z poziomu 4, 15.11): każda jednostka ma własny budynek, a dwa budynki tego samego poziomu wykluczają się wzajemnie (np. Lisia Nora albo Legowisko Jeżozwierzy; kupienie jednego odblokowuje zakup tylko jego jednostki). Po śmierci jednostki trzeba wskrzesić **dokładnie tę samą** (nie można kupić alternatywnej w jej miejsce). 8 nowych jednostek (4 poziomy × 2 frakcje) wymaga grafiki, animacji i zdolności. Budynki i surowce są już na poziomie 4. Przy cięciach czasowych to pierwszy kandydat do przesunięcia (najdroższy w produkcji).
- [ ] Drzewka frakcji, mechaniki wyróżniające frakcję (przeniesione z poziomu 5; spotykają się tu z bonusem Reliktu zależnym od frakcji).
- [ ] Jednostka poziomu 6: jedna legendarna, bardzo droga.
- [ ] **Cel „Relikt”** (poszukiwanie Pierwotnej Iskry):
  - **Odłamki Pierwotnej Iskry** leżą na specjalnych kafelkach mapy; liczba zależy od rozmiaru mapy (robocze); gracz widzi licznik „3/6”;
  - odłamek działa jak artefakt, ale jest tylko w plecaku (nie da się go założyć); wygrywając z bohaterem, zabierasz mu jego odłamki;
  - po zebraniu wszystkich gracz dostaje komunikat i idzie z nimi do osady, gdzie może wybudować **budynek Pierwotnej Iskry** (kosztem są wszystkie odłamki; nazwa zależna od frakcji, np. Sanktuarium u Przymierza, Czarna Kuźnia u Hordy); budynek daje duży bonus zależny od frakcji (pole „Bonus Reliktu” w `docs/frakcje/KARTA_FRAKCJI_SZABLON.md`);
  - **w celu „Relikt” zbudowanie tego budynku wygrywa grę.**

## Do przypisania do poziomu

- [ ] **Do 8 graczy** (dziś maks. 4; decyzja autora 10.11). Wymaga przemyślenia: każda frakcja ma 3 bohaterów, więc 8 graczy to więcej bohaterów lub więcej frakcji naraz (stąd związek z nowymi frakcjami), drużyny w trybie rywalizacji, rozmiar mapy (XL / XXL), czas tury przy hotseacie i online.

## Po premierze

- [ ] Nowe frakcje (Żelazny Klan, Dzikie Stado, Królestwo Umarłych, potem DLC); najpierw dokończyć to, co mamy (10.2).
- [ ] Kampania fabularna, wyprawa roguelike (osobny tryb, nie to samo co poziom 2 „Wyprawa”), seed dnia z rankingiem.

## Otwarte pytania (10.11)

0. ~~Przejęte artefakty i skarby~~ — rozstrzygnięte 10.11 (patrz wyżej): plecak, przekazywanie na sąsiednich polach, przemianowanie czterech kart.
1. **Skala statystyk:** cyfrowy atak pomocników to 2 (strzelcy 1 + premia 1), więc przy ×3 mają A 6, a tarcza 1 / 2 / 3 pkt zmniejsza ich cios o 17–50%: działa. Skala tylko od poziomu 2.
2. ~~Nazwy i obrazki artefaktów~~ — decyzja autora: jedna nazwa i jeden obrazek dla wszystkich; zwolnione nazwy i grafiki idą do nowych artefaktów.
3. ~~Sandały Skoczka~~ — decyzja autora: zamiast nich buty ignorujące koszt terenu trudnego na mapie (nazwa: Buty / Trzewiki Trapera).
4. **Spotkania z neutralnymi:** co dokładnie jest „skarbem” (karta skarbu, artefakt, oba)? Jak boty oceniają, czy atakować spotkanie?
