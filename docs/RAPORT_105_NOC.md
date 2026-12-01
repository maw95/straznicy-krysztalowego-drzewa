# Raport z pracy samodzielnej (noc 30.11 → 1.12.2026): backlog 105 C, D, E i dalej

Plik dla autora do przeczytania rano. Na górze najważniejsze, niżej szczegóły po kolei. Każda zmiana to osobny commit (łatwo cofnąć: `git revert <skrót>`).

## Najważniejsze w skrócie

- **Frakcje są wyrównane w pełnych grach botów** (Imperium; Kontrola, Podbój, Relikt; 2016 gier na parę, ±1,1): Przymierze 48,9 · Horda 48,9 · Stado 51,8 · Klan 50,1 · Bractwo 50,4. Każda para 46–54%. Przed nocą: Klan 62, Stado 42 (z Reliktem).
- **Mechaniki frakcji wreszcie coś dają i bot je stawia** (zaraz po pierwszej rekrutacji). Wartość I poziomu „za darmo”: Przymierze +9,5, Stado +7,0, Bractwo +5,8, Horda +5,3, Klan +4,6 (przed: od −0,3 do +9,5).
- **Słabe budynki dodatkowe poprawione** (Szkółka, Latarnia, Ostoja, Krąg Gaju) i **pary jednostek poziomu 2 wyrównane**.
- **Arena 6 na 6 przestrojona** (48–52%; automat areny był zepsuty, naprawiony).
- **Wybór pomocników przez bota (C): zostaje jak był** — sprawdziłem dwa „mądrzejsze” wzory, oba gorsze.
- **Do Twojej decyzji (F):** tabele trudności (`make sim-raport`) są mocno poza pasmami (348 z 432 komórek), ale tak samo było przed nocą. To duże strojenie, nie ruszałem.
- Wszystko w osobnych commitach od `5fa91ce` do `2d08a17` (`git log --oneline 82dff69..`). Gra niewypchnięta, serwer niezaktualizowany (zasady się zmieniły, więc przy wydaniu trzeba wdrożyć silnik na serwer razem z grą).

## Decyzje, które podjąłem sam (do akceptacji)

1. **Cel strojenia frakcji: średnia każdej frakcji 50 ± 3%**, bez tabeli kontr z 20.11 (rekomendacja z backlogu; dałeś wolną rękę). Tabela kontr przy 5 frakcjach i tak się nie trzymała.
2. **Przypływ ma nowy efekt: falę** (samoczynna zamiana rannego ze świeżym na początku rundy + leczenie 1 Ż). Ręczna zamiana zostaje. Powód: bot robił zamianę 7 razy na 40 gier; liczby nic nie zmieniały.
3. **Tętent = +1 A po rozbiegu** (oprócz odepchnięcia). Próg 3 pola zostaje (prawdziwa szarża).
4. **Mur Tarcz od jednego sąsiada, mur −2 przy dwóch.**
5. **Żądza Krwi 2/3/4/4 razy na bitwę.**
6. **Kapliczka Świtu, Sala Tarcz, Świątynia Pływów wymagają Koszar**, nie Szpitala / Murów (inaczej wczesna budowa mechaniki szkodziła Klanowi i Bractwu).
7. **Bot stawia I poziom mechaniki zaraz po rekrutacji** (zmierzone: lepiej dla każdej frakcji).
8. Szkółka i Latarnia +1 zł na rundę; Ostoja: pomocnicy Stada +1 Ż i skok do dowolnej własnej osady; Krąg Gaju: co rundę wraca poległy pomocnik poz. 1–2, rodzic Szpital.
9. Pary poziomu 2: Kowal Bitewny 9/3, Szczurołak 6/3, Krabolud 7/3, Srebrny Lis 7 Ż — **tylko w liczbach cyfrowych** (`DIGITAL_STATS`), planszówka nietknięta.
10. Premie frakcji (`factionBonus.ts`): Klan pomocnicy Ż 0→−2, A 2→1; Bractwo pomocnicy Ż 0→−1; Stado pomocnicy Ż −2→−1. Arena 6 na 6 (`ARENA_RULES.bonus[6]`): Stado pomocnicy Ż 0→1, Klan bohaterowie Ż −2→−4, Bractwo bohaterowie Ż 2→5, A 1→0.
11. Kosztów jednostek nie ruszałem: w krótkich grach (7–8 rund) koszt prawie nie działa, a premie Ż/A dawały czysty, mierzalny efekt.

## Pytania do autora

1. **F: tabele trudności.** Czy robimy pełne strojenie poziomów (`retune-all.sh`, kilka godzin w tle)? Czy najpierw sprawdzić, czy `scripts/sim/raport.ts` mierzy według nowego modelu trudności z 26.11 (może pasma raportu są nieaktualne)?
2. **Wilcze Legowisko** (+1 ruchu Hordy na mapie) jest warte +11 pkt, dwa razy więcej niż jakikolwiek inny budynek. Bot buduje je rzadko (wymaga Fosy). Zostawić jako „perłę Hordy”, osłabić, czy podrożyć?
3. **Krąg Gaju** dalej nic nie daje (gry są za krótkie, żeby wskrzeszanie miało znaczenie). Masz pomysł na jego efekt?
4. **Gry botów są bardzo krótkie** (ok. 7–8 rund na średniej mapie w Kontroli), więc jednostki poziomu 4+ i Iskra prawie nie grają. Czy tak ma być, czy wydłużyć cele (np. więcej rund trzymania punktów)? To zmienia, co jest „mocne”.
5. Para Stado–Klan na arenie 6 na 6 to 70:30 (średnie frakcji są w porządku). Może być?

---

## C. Bot i wybór pomocników

**Narzędzie:** `npx tsx scripts/sim/raport-frakcji.ts ab [gier na frakcję]` gra każdą grywalną frakcję przeciw pozostałym dwa razy na tych samych grach: raz z dzisiejszym wyborem pomocników, raz z innym (tylko dla tej jednej frakcji). Wybór ustawia `SIM_PICK`: `potential` (potencjał z pojedynków, `unitPotential.ts`), `team` (zmierzony wkład w drużynie z `grupa.ts`) albo własna tabela JSON. Wybór pomocnika siedzi teraz w jednym miejscu: `src/engine/supportWorth.ts` (do drużyny i do oceny siły drużyny; garnizon ma swój wzór bez premii strzelca, bo przy wspólnym wzorze przesuwały się testy próbkowe bez zysku).

**Wynik (2400 gier na frakcję, Kontrola + Podbój, Imperium; różnica nowy − dziś, pkt proc.):**

| frakcja | dziś | wkład w drużynie | potencjał |
|---|---|---|---|
| Przymierze | 41,4% | +0,9 ±0,9 | −3,8 ±1,5 |
| Horda | 46,4% | +1,2 ±1,4 | +0,9 ±1,4 |
| Stado | 43,3% | −3,5 ±1,6 | −3,3 ±1,6 |
| Klan | 66,3% | −1,1 ±1,0 | −1,1 ±1,0 |
| Bractwo | 52,3% | −0,3 ±1,5 | +1,0 ±1,3 |

**Wniosek:** żaden z „mądrzejszych” wzorów nie gra lepiej od dzisiejszego (Ż + 1,5 × A, +2 strzelec); Stado na obu traci. Dzisiejszy wzór zostaje.

**Skąd było „bez jednostki startowej frakcja wygrywa o 6–11 pkt częściej”?** Pomiar był sprzed poprawek A i B. Po nich (raport Klanu, 1152 gry na wariant): Mosiężny Pająk +8,2, Tarczownik +1,7, Kret +0,3, czyli jednostki startowe już nie szkodzą. Problem z punktu C zniknął razem z błędami bota w A/B.

**Ciekawostka z tego samego raportu (do D/E):** w Klanie wybór jednostki poziomu 2 waży dużo: Opancerzony Niedźwiedź +3,9, Kowal Bitewny −4,3 (wybór między nimi robi ziarno gry), czyli Kowal jest wyraźnie słabszy od Niedźwiedzia. Jednostki poziomu 4+ i Iskra prawie nie występują w grach (0–3%).

## D. Mechaniki, budynki i jednostki

**Najważniejsze odkrycie:** gry botów są krótkie. Na średniej mapie w Kontroli trwają ok. 7–8 rund; jednostki poziomu 4+ i Iskra trafiają do 0–3% gier, a budynek mechaniki stał w 4–9% gier. O wyniku decydują jednostki poziomów 1–3, ruch po mapie i to, co działa w każdej bitwie od pierwszej rundy. Dlatego mechaniki „na później” (np. zamiana miejsc wymagająca sprytu bota) nie dawały nic.

**Miara:** „za darmo” = o ile punktów częściej frakcja wygrywa, gdy I poziom budynku stoi od początku gry (bez ceny). Szybki pomiar jednego budynku: `SIM_PARTS=<id> npx tsx scripts/sim/raport-frakcji.ts <frakcja> 2304` (ok. 35 s).

| budynek | przed | po | co zmieniłem |
|---|---|---|---|
| Kapliczka Świtu (Przymierze) | +9,5 | +9,5 | nic; rodzic Koszary zamiast Szpitala |
| Jama Krwi (Horda) | +3,7 | +5,3 | Żądza Krwi 2/3/4/4 razy na bitwę (było 1/2/3/3) |
| Kamień Tętentu (Stado) | +2,4 | +7,0 | po rozbiegu ≥ 3 pola cios ma +1 A (szarża); próg 2 pola nic nie dawał |
| Sala Tarcz (Klan) | +0,8 | +4,6 | szyk już przy 1 sąsiedzie (−1), mur przy 2 (−2); II poziom: mur z 1 sąsiadem; rodzic Koszary zamiast Murów |
| Świątynia Pływów (Bractwo) | −0,3 | +5,8 | nowa **fala**: co rundę bitwy leczy najciężej ranną jednostkę przy wrogu (+1 Ż) i cofa ją za świeżego sojusznika; ręczna zamiana zostaje; rodzic Koszary zamiast Murów |
| Szkółka Drzewa (Przymierze) | +0,4 | +3,0 | +1 zł na rundę |
| Krąg Gaju (Przymierze) | +0,1 | −0,3 | co rundę wraca poległy pomocnik poz. 1–2; rodzic Szpital (bez efektu mierzalnego, zostawione dla klimatu) |
| Latarnia Morska (Bractwo) | −0,7 | +2,6 | +1 zł na rundę |
| Ostoja Wędrówek (Stado) | 0 | +4,2 | pomocnicy Stada +1 Ż w bitwach; skok do dowolnej własnej osady |
| Wilcze Legowisko (Horda) | +11,4 | bez zmian | najmocniejszy budynek gry (+1 ruchu na mapie); bot buduje je rzadko (8%), bo wymaga Fosy |

Bez zmian (zmierzone): Szabrownia +0,9, Pastwiska +2,9, Runiczna Kuźnia +1,4, Sztolnia +2,3, Perłowe Ławice +2,8.

**Bot buduje I poziom mechaniki zaraz po rekrutacji.** Tryb `ab` z `SIM_PICK=lateMechanic` (2400 gier na frakcję): wcześnie lepiej dla każdej frakcji (Przymierze +2,4, reszta +0,4–0,8). Wcześniej, przy rodzicach Szpital/Mury, wczesna budowa szkodziła Klanowi i Bractwu o 2 pkt — stąd zmiana rodziców na Koszary.

**Pary jednostek poziomu 2** (bot wybiera jedną z dwóch według ziarna gry, więc słabsza psuła połowę gier): Kowal Bitewny −4,3 wobec Niedźwiedzia +3,9, Szczurołak −3,2, Krabolud −3,0 wobec Ośmiornicy +4,7, Srebrny Lis −2,1. Po zmianach (tylko liczby cyfrowe, `DIGITAL_STATS`): Kowal 9 Ż / 3 A, Szczurołak 6/3, Krabolud 7/3, Lis 7 Ż — każda para w granicach ok. 1 pkt.

**Czego nie ruszałem (pomysły na później):**
- Wilcze Legowisko (+11,4) jest dużo mocniejsze od reszty. Jeśli bot zacznie je budować częściej (np. po zmianie rodzica na Koszary), Horda wyraźnie urośnie. Zostawiłem, bo Horda nie wygrywa za często, a pomysł „dobre budynki, słabsze wojsko” jest zgodny z Twoim opisem.
- Krąg Gaju nadal nic nie daje w krótkich grach. Pomysł: ruch +1 na mapie w lesie albo tańsze czary.
- Jednostki poziomów 3–5 nie były wyrównywane (za rzadko występują, żeby zmierzyć w pełnych grach); do tego lepiej `scripts/sim/grupa.ts` i arena 6 na 6.

## E. Strojenie

1. `scripts/sim/nowe-frakcje.ts` gra teraz z `seatLevels: true` (jak gra).
2. **Nowy automat** `npx tsx scripts/sim/stroj-frakcje.ts [gier na parę=1008] [kroki=14] [--apply]`: mierzy tabelę `raport-frakcji` (domyślnie Kontrola, Podbój, Relikt) i przesuwa o 1 premię frakcji najdalszej od 50% (Ż pomocników, potem A pomocników, potem Ż bohaterów). Stan w `.tmp/sim/stroj-frakcje.json`. Stary `tuneFactions.ts` stroi wszystkie 10 frakcji według tabeli kontr — zostawiony dla przyszłych frakcji.
3. Przebieg (pasmo ±3): krok 0 Przymierze 46,0 · Horda 45,6 · Stado 41,7 · Klan 62,3 · Bractwo 54,4 → po 5 krokach 48,7 · 49,2 · 51,2 · 49,9 · 50,9. Kontrola na nowych grach (2016 na parę): 48,9 · 48,9 · 51,8 · 50,1 · 50,4.
   - Cel gry (Kontrola / Podbój / Relikt): Przymierze 52 / 45 / 50 · Horda 45 / 52 / 50 · Stado 54 / 52 / 49 · Klan 48 / 52 / 50 · Bractwo 50 / 50 / 51.
   - Pierwsze miejsce: Kontrola 50,0 · Podbój 53,9 · Relikt 52,8.
4. **Arena:** 3 na 3 w paśmie (47–53, bez zmian). 6 na 6 po zmianach jednostek: Klan 64, Stado 41 → po `tuneArena.ts 6` (naprawiony, czytał nieistniejące pole `rate`): 52 / 48 / 52 / 48 / 51.
5. **`make sim-raport GAMES=100`:** 348/432 komórek poza pasmem — identycznie przed nocnymi zmianami (sprawdzone na kopii repo z `82dff69`); moje zmiany przesuwają komórki o 1–5 pkt. Zostawione jako punkt F w backlogu.
6. Golden (`tests/golden.test.ts`) nie zmienił się w żadnym commicie (jego gry nie grają na poziomie Imperium z tymi frakcjami).

## Poza punktem 105 (inne rzeczy, które zrobiłem sam)

- **103 PWA:** opublikowana strona serwuje manifest, service worker i ikony poprawnie (sprawdzone `curl`). Bez Twoich danych (telefon, przeglądarka, objaw) nie da się ustalić przyczyny. Poprawka odporności: service worker rejestruje się także, gdy zdarzenie `load` już minęło.
- **Szybsze wczytywanie po polsku:** słownik angielski (866 kB) był przez pomyłkę w `modulepreload` strony, bo tłumacz `translate.ts` wpadał do jego pliku w buildzie. Teraz ma własny plik (4,7 kB), a słownik pobiera się tylko przy angielskim (sprawdzone w przeglądarce na zbudowanej grze).
- **Angielski:** dopisane brakujące teksty (komunikaty, PD, dochód, statystyki w menu „won / lost”). `i18n_extract.mjs --missing` widział tylko pierwszy klucz w linii, więc zawyżał braki (369 → 144; reszta to głównie nazwy osad, które zgodnie z zasadą słownika zostają po polsku). `scripts/browser/jezyk.ts en`: zostaje tylko nazwa osady.
- Przejrzałem backlog: 96 (czary), 97 (artefakty), 99 (kampanie), 53/55 (grafika G4), 56 (muzyka), 60, 63 wymagają Twoich decyzji albo kredytów Scenario, więc ich nie ruszałem.
- Kontrola telefonu po angielsku (`TEST_LANG=en scripts/browser/telefon.ts`): poza nazwą osady i dwoma dopisanymi tekstami nic po polsku. Ekrany kreatora padają w tym trybie, bo skrypt szuka polskich etykiet (`hasText: 'Wyprawa'`) — wina skryptu, nie gry. „skrzynia” czasem pada na jednym z rozmiarów (raz `malypoziomo`, raz `duzypoziomo`): niestabilny skrypt.
- Wpadka: w jednym poleceniu omyłkowo przełączyłem repo na stary commit (`git stash` + `checkout`); od razu cofnąłem, Twoje niescommitowane zmiany (`scripts/sim/matrix.ts`, szablon instrukcji planszowej) są na miejscu.

## Dopisek 1.12 rano

- **Błąd z punktu D, naprawiony (`71bbb46`):** skok z Ostoi do osady bez Ostoi kończył się błędem (przycisk i bot). Nocne symulacje przerywały takie gry i je pomijały, czego nie zauważyłem. Po naprawie tabela frakcji bez zmian (48,9 · 48,9 · 51,8 · 50,1 · 50,4), a wartość Ostoi „za darmo” to +3,7 ±1,1 (nie +4,2).
- **Pytanie 5 (Stado–Klan 70:30 na arenie 6 na 6): autor akceptuje.**
- **Pytanie 1 i F:** pomiary i stan w `docs/BACKLOG.md`, punkt 105.
