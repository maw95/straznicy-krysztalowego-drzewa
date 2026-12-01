# Backlog

Tylko to, co jeszcze **nie jest zrobione**. Zrobione punkty są usuwane: ich ślad zostaje w CHANGELOG.md, historii gita i w opisach zasad (`ZASADY_CYFROWE.md`, `NOTATKI_DLA_AGENTA_PLANSZOWKI.md`).
Decyzje autora: `DECYZJE.md`. Mechaniki według poziomów: `MECHANIKI_I_POZIOMY.md`.

## Jak z tego korzystać (zasady dla Claude'a)

Autor pisze „zrób punkty 1, 2 i 3” (albo „zrób 9–10”, „zrób wszystko z grupy A”), a Claude robi je **sam, bez pytań**, w podanej kolejności, aż skończy. „Zrób wszystko” = po numerach od góry, z pominięciem punktów oznaczonych **kredyty** (patrz niżej) i grupy „Tylko autor”.

**Każdy punkt jest samowystarczalny.** Ma: rozmiar (S ≈ godzina, M ≈ kilka godzin, L ≈ dzień+), zależności, miejsca w kodzie, zakres, **decyzje już podjęte** i warunek ukończenia („Gotowe, gdy”). Numery są stałe (po przeglądzie 16.11.2026 numeracja jest nowa; stare numery z commitów sprzed tej daty już nie obowiązują).

**Co robić, gdy czegoś brakuje w opisie punktu (zamiast pytać):**
1. Zastosuj to, co mówi `NOTATKI_DLA_AGENTA_PLANSZOWKI.md` (rozstrzyga przy sprzecznościach) i sekcja „Decyzje obowiązujące” niżej.
2. Wybierz najprostszą, odwracalną opcję, zrób i dopisz jedną linię do sekcji „Decyzje podjęte przez Claude'a (do akceptacji)” na dole (data, punkt, co wybrałeś, jak to zmienić). Autor przeczyta to przy okazji; nie blokuje to pracy.
3. Pytaj (i zatrzymaj tylko ten punkt, resztę rób dalej) wyłącznie wtedy, gdy: trzeba wydać więcej kredytów niż w budżecie (niżej), trzeba coś wypchnąć (push gry robi tylko autor), akcja jest nieodwracalna (usuwanie danych, serwer autora), albo dwa punkty wzajemnie się wykluczają.

**Punkty z grafiką i dźwiękiem (oznaczone „kredyty”):** zasób to kredyty Scenario (CU). Claude **nie widzi salda**; autor podaje budżet w poleceniu („zrób 17, mam 300 CU”). Bez podanego budżetu Claude wydaje najwyżej **150 CU na jedno polecenie**. Liczy wydatki sam (ceny w sekcji „Kredyty Scenario” niżej), robi punkty w kolejności i kończy to, co zdąży w budżecie; resztę zostawia z adnotacją „zostało: …” w punkcie. Limit na jednostkę: 100 CU; jedna ponowna próba na zasób (zablokowane zadania też kosztują), potem „nie wyszło” w punkcie i następna jednostka.

**Przy każdym punkcie:**
- `make check` przed commitem; jeden commit na zmianę (punkt może mieć kilka commitów); wpis w CHANGELOG.md pod „W przygotowaniu” (po polsku, zrozumiały dla gracza); **bez pushu gry** (backend: commit, push i `make deploy` wolno).
- Zmiana interfejsu: sprawdź w przeglądarce (`make zrzut` albo skrypt `scripts/browser/`, desktop i telefon), nie tylko w testach jsdom.
- Zmiana liczb lub AI przesuwa `tests/golden.test.ts` i tabele: osobny commit z `-u` i opisem w commicie; tylko gdy zmiana jest zamierzona.
- Każdy zaakceptowany obraz, animacja, dźwięk lub muzyka trafia do repo w tej samej sesji z wpisem w `assets.json`.
- Po skończeniu: usuń punkt z tego pliku (albo zaznacz, co zostało), zagraj `complete.oga`, krótkie podsumowanie po polsku, uwaga, że to dobry moment na `/clear`.

## Stan (30.11.2026)

Ostatnie wydanie: **3.4.3**; serwer 0.5.0 z silnikiem 3.4.3 (lokalne `fly` wymaga `fly auth login`).
Drabinka poziomów: 0 Spacer, 1 Przygoda, 2 Wyprawa, 3 Osada, 4 Księstwo, 5 Królestwo, 6 Imperium. Premiera (3.0) dopiero po poziomie 6. Nazwy techniczne w kodzie (`kingdom`, `zero`, `kids` = Łatwy, `economy`, `realm`, `empire`) zostają. Typ `Level`: `zero | kids | normal | hard`.

## 1. Kolejka prac (w tej kolejności)

Zrobione punkty są usuwane (numery nie są ponownie używane, więc w kolejce są luki). Wspólna zasada dla zmian liczb lub AI: po zmianie `make sim-trudnosc` i `make raport-frakcji` (zob. sekcja 5), poprawki strojenia, golden `-u` w **osobnym commicie** z opisem. Serwer (`../straznicy-krysztalowego-drzewa-backend`) dzieli silnik: po zmianie reguł lub akcji zsynchronizować, `make deploy` (backend wolno pushować i wdrażać); gra (push) tylko autor.

### Nowe punkty (uwagi autora 26.11.2026)

**96. Więcej zaklęć (M–L).** Nowe czary w `src/engine/magic.ts` (kręgi, wieże magii w osadach, bot `botSpell`), ikony (kredyty Scenario: tylko po decyzji autora), instrukcja PL i EN.

**97. Więcej artefaktów i zestawów artefaktów (M–L).** `src/engine/sites.ts` (`ARTIFACT_BY_ID`, `SETS`), targ i skrzynie, bot, ikony, instrukcja PL i EN.

**99. Nowe kampanie: każda frakcja ma swoją (XL).** Co najmniej 6 scenariuszy na frakcję, każda kampania i każdy scenariusz z klimatycznymi tekstami i grafikami; stara kampania (`src/engine/campaign.ts`) do wyrzucenia albo gruntownej przeróbki. Przy starcie kampanii wybór poziomu trudności (poziom botów jak w kreatorze, `SeatSetup.botLevel`; arena, kampania i Ekspedycja działają jeszcze na starym modelu trudności, przenieść przy przeróbce). Najpierw plan fabuły i listy scenariuszy z autorem; grafiki: kredyty Scenario po decyzji autora.

**102. Ręczny test wersji mobilnej (S; autor z Claude'em).** Przejść całą grę na telefonie (menu, kreator, mapa, bitwa, osada, online) i spisać usterki jako osobne punkty.

**103. PWA nie działa na telefonie autora: ustalić dlaczego (S–M).** Sprawdzić manifest, service worker, HTTPS i zakres na GitHub Pages (ścieżka repo), ikony, `start_url`; zebrać od autora: telefon, przeglądarka, co dokładnie nie działa (brak „Dodaj do ekranu”, biały ekran, brak trybu offline). Service worker, manifest i podpowiedź instalacji są w kodzie; kontrola wersji protokołu z serwerem dopiero, gdy będzie potrzeba. **Sprawdzone 30.11 w nocy (Claude):** opublikowana strona serwuje `manifest.webmanifest` (application/manifest+json), `sw.js` i ikony z kodem 200, `start_url` i `scope` względne (`./`) pasują do ścieżki repo, meta dla iOS są; rejestracja service workera działa teraz także, gdy zdarzenie `load` już minęło (`src/pwa.ts`). Po stronie kodu nie widać więcej przyczyn: potrzebne dane od autora (model telefonu, przeglądarka, objaw). Przy okazji naprawione: słownik angielski był w `modulepreload` strony (tłumacz `translate.ts` wpadał do jego pliku), więc pobierał się też po polsku (`vite.config.ts`, plik `i18n`).

### Narzędzie siły frakcji (rozmowa z autorem 30.11.2026)

**105. Siła frakcji: A–E zrobione (30.11), zostają F i G.** Cztery warstwy zrobione; każdy przebieg < 3 min.
  - **Polecenia:** `npx tsx scripts/sim/zdolnosci.ts` (czy bot dobrze używa zdolności) · `grupa.ts` (wkład jednostki w drużynie, u strażników, w garnizonie) · `arena-frakcje.ts [bitwy] [armie|3|6] [--all]` (siła armii i bohaterów) · `make raport-frakcji` (pełne gry, frakcja przeciw frakcji; `--all` w skrypcie) i `make raport-frakcji F=<id>` (wkład mechaniki, budynków, Iskry i jednostek; „za darmo” = sam efekt budynku) · po zmianie liczb jednostek `potencjal.ts 10 --write` (ok. 6 min, tabele dla PD).
  - **Pełne gry przed poprawkami (2016 na parę, ±1):** Klan 57,4% · Przymierze 48,7% · Stado 48,6% · Horda 48,4% · Bractwo 46,9%. **Stado i Przymierze nie są tu słabsze**; wyróżnia się mocny Klan, najsłabsze jest Bractwo.
  - **Same armie** (bez budynków i skarbów; początek / środek / pełna): Przymierze 19 / 21 / 29%, Stado 40 / 28 / 8%, Bractwo 46 / 73 / 59%, Horda 65 / 62 / 69%, Klan 80 / 66 / 84%. Przymierze i Stado są wyraźnie słabsze jako wojsko; w grach wyrównują to mechaniki, premie cyfrowe i to, że gry kończą się przed dużymi armiami (jednostki poziomu 4+ i Iskra trafiają do 0–5% gier).
  - **Arena:** 3 na 3 w paśmie (47–53%); 6 na 6 poza pasmem: Klan 64%, Stado 41%. Bohaterowie jednej frakcji różnią się do ±18 pkt (Przymierze: Złoty Smok 32% / Król Jednorożców 65% w 3 na 3, w 6 na 6 odwrotnie).
  - **Zrobione 30.11: pierwszeństwo budynku mechaniki zdjęte** (`67c93ab`). Pełne gry po zmianie: Klan 59,7% · Bractwo 52,5% · Stado 48,1% · Horda 46,9% · Przymierze 42,8%. Skutek uboczny: bot stawia budynek mechaniki już tylko w 6–9% gier (przedtem 51–72%; Bractwa nie mierzono), więc mechaniki frakcji prawie nie występują, dopóki nie zostaną wzmocnione (u Stada, Klanu i Bractwa sam efekt za darmo nie dawał nic mierzalnego: +0,4 / +0,5 / +0,1; Przymierze +9,0, Horda +3,9).
  - **Zmierzone 30.11: pierwsze miejsce przegrywa przez zasady, nie przez kolejność ruchu** (20 160 gier na wariant, przed zmianą bota, ±0,7). Przyczyna: w grze dwóch stron śmierć wszystkich bohaterów kończy grę tylko dla pierwszego miejsca (`checkVictory` w `game.ts`; Podbój, średnia mapa: 26,5% wygranych 1. miejsca). Wygrane 1. miejsca: dziś 43,5% · brak bohaterów = porażka obu stron 54,9% · to samo bez skarbów startowych 1. miejsca na długich mapach **50,5%** (pola 45–56%) · to samo i bez dodatkowej rundy w Kontroli 51,7% · bez trzech różnic (także +1 PD dla 2. miejsca) 55,3%. Sam pierwszy ruch daje ok. +2–3 pkt, strona mapy (więcej legowisk) ok. 2–3. Zmierzone tylko Kontrola i Podbój, Imperium.
  - **Po zmianie bota** pierwsze miejsce wygrywa ok. 40% (średnia kolumny „pierwsza” w tabeli „Miejsce przy stole” z `make raport-frakcji`; przed zmianą 43,5%), więc po kroku A zmierzyć od nowa.
  - **Plan działania (po kolei; stan na 30.11 wieczór):**
    - [x] **A. Reguła miejsca przy stole (30.11, `304a454`; NOTATKI sekcja 29).** Strona bez żywych bohaterów przegrywa niezależnie od miejsca, pierwsza strona bez skarbów startowych w Kontroli, Podboju, Relikcie, Bossie i Artefakcie (Potyczka dwóch stron).
    - [x] **B. Błędy bota (30.11, `1ef05ed`).** Sojusznicy tylko z własnej strony; w Kryształach i Przetrwaniu bot gra według miejsca (pierwsza strona innej frakcji niż Przymierze nie niosła dotąd ani jednego kryształu). Skutek uboczny: dźwignie ról (`tuningRolesData.ts`) mierzono ze starym botem, więc przy E zmierzyć je od nowa (`scripts/sim/tuneRoles.ts`).
    - **Pomiar po A i B** (30.11, `raport-frakcji` poprawiony: gra jak gra, bez starych dźwigni skarbów; poprzedni pomiar „50,5%” je zawierał i się nie potwierdził). Wygrane 1. miejsca przed → po: Kontrola 47,1 → 47,2 · Podbój 30,5 → 40,4 · Relikt 36,3 → 37,4 · Boss 50,6 → 47,8 · Artefakt 42,4 → 46,9 (Boss i Artefakt tylko Przymierze–Horda). Frakcje (Kontrola + Podbój, 1008 gier na parę, ±1,5): Klan 58,2 → 60,8 · Bractwo 51,7 → 53,5 · Horda 47,3 → 47,2 · Stado 47,5 → 46,3 · Przymierze 45,2 → 42,3. Przymierze–Horda (wygrane Przymierza): Kontrola 53 → 52 · Podbój 46 → 41 · Relikt 44 → 43 · Boss 47 → 48 · Artefakt 55 → 52.
    - [x] **A2. Bez +1 PD dla drugiej strony w tych pięciu celach (30.11, `3cf71d1`, zgoda autora).** Po A, B i A2 pierwsze miejsce (5 frakcji): Kontrola 51,0 · Podbój 52,0 · Relikt 52,1; Boss i Artefakt (Przymierze–Horda, ten sam wariant) 51,7 · 53,6. Frakcje (Kontrola + Podbój, ±1,5): Klan 61,5 · Bractwo 52,3 · Horda 46,8 · Stado 45,2 · Przymierze 44,2; Relikt (±2,2): Klan 64,7 · Bractwo 53,1 · Horda 49,3 · Przymierze 43,1 · Stado 39,8.
    - **Kampania (decyzja autora 30.11: zostaje objęta):** A i A2 dotyczą 33 z 40 scenariuszy; bot Normalny w miejscu gracza wygrywa 47,9% zamiast 43,9% (990 gier).
    - [x] **C, D, E zrobione 30.11 w nocy (Claude sam, opis i liczby: `docs/RAPORT_105_NOC.md`).** C: dzisiejszy wzór wyboru pomocników zostaje (potencjał i wkład w drużynie grają gorzej), wzór w `supportWorth.ts`. D: mechaniki i słabe budynki wzmocnione, bot buduje mechanikę zaraz po rekrutacji, pary jednostek poziomu 2 wyrównane (NOTATKI sekcja 30). E: nowy automat `scripts/sim/stroj-frakcje.ts`; pełne gry (Kontrola, Podbój, Relikt, 2016 gier na parę): Przymierze 48,9 · Horda 48,9 · Stado 51,8 · Klan 50,1 · Bractwo 50,4, każda para 46–54; arena 6 na 6 przestrojona (48–52).
    - [x] **F. Poziomy trudności (1.12, `a9a5423`).** `make sim-trudnosc` (stary `sim-raport` usunięty). Częstość błędów bota zależy od poziomu złożoności (`BOT_SLIPS_BY_TIER` w `ai/slips.ts`): Łatwy na Królestwie i Imperium 0,55, Bardzo trudny od Wyprawy 0,12–0,15. Wynik (200 gier na komórkę, średnia celów): Łatwy 77–81, Normalny 46–53, Trudny 31–43, Bardzo trudny 17–24 na każdym poziomie (pasma 65–85 / 45–65 / 30–45 / 15–30).
    - [x] **Przymierze–Horda na niższych poziomach (1.12, `40914c3`).** Przyczyną była premia frakcji strojona na Imperium, nie miejsce przy stole (`scripts/sim/lustro.ts`, miejsca zamienione: wynik ten sam). `TIER_BONUS_SHARE` w `factionBonus.ts` (tylko Potyczka celów wspólnych): Przymierze 46–51% na każdym poziomie (przedtem 19–35% na Przygodzie i Wyprawie). **Do sprawdzenia:** pozostałe frakcje na poziomach poniżej Imperium (Kontrola od Wyprawy) nie są mierzone; w Bossie pierwsze miejsce wygrywa 55–64% na każdym poziomie (wpływ miejsca przy stole, tylko w tym celu).
    - [x] **Przetrwanie zostaje wyjątkiem (decyzja autora 1.12):** strona bez żywych bohaterów przegrywa Przetrwanie także na Królestwie i Imperium. Sprawdzone: z powrotem bohaterów obrońcy wygrywaliby 91–99% gier (przedtem 42–76%).
    - [x] **H. Pozostałe frakcje na poziomach poniżej Imperium (1.12).** `raport-frakcji.ts` i `stroj-frakcje.ts` mają `SIM_TIER=expedition|kingdom|economy|realm`. Ułamek premii (`TIER_BONUS_SHARE`) zastąpiony pełną tabelą premii poziomu `TIER_BONUS` (ułamek nie działał dla frakcji z premiami o różnych znakach); Boss i Artefakt (tylko Przymierze–Horda) mają osobną `TIER_BONUS_DUEL` z dotychczasowymi wartościami na Wyprawie i Osadzie (z nową tabelą Przymierze wygrywało tam Bossa 35–41%, Artefakt 41–46%). Przed strojeniem (2016 gier na parę, Kontrola + Podbój): Wyprawa 41,5–56,5 (Bractwo–Przymierze), Osada 40,2–57,5 (Horda–Klan), Księstwo 42,4–55,6, Królestwo 44,9–54,5. Po: Wyprawa 48,8–52,7 · Osada 48,2–51,5 · Księstwo 48,8–51,0 · Królestwo 47,2–52,2; każda para 44–56. **Uwaga:** siła pary zależy od mapy (Osada, Przymierze–Horda: średnia mapa 44%, bardzo długa 52%), więc `lustro.ts` (tylko średnia mapa) pokazuje gorsze liczby niż raport.
    - [ ] **I. Przewaga pierwszego miejsca w Bossie.** `scripts/sim/lustro.ts` (1.12, 400 gier na komórkę, miejsca zamienione): w Bossie strona, która rusza pierwsza, wygrywa 55–64% na każdym poziomie złożoności; w Kontroli, Artefakcie, Podboju i Relikcie miejsce nie ma znaczenia. Ustalić przyczynę (pierwszy cios w Bossa, droga do legowiska?) i wyrównać.
      **Przyczyna ustalona 1.12 (Claude, Przymierze–Horda, boty Normalne, średnia mapa, 800 gier na komórkę, ±3,5):** Boss ginie prawie zawsze w **jednej** walce (Imperium: 357 z 391 gier zakończonych Bossem miało jedną walkę z nim), więc to wyścig do legowiska w środku mapy, a pierwsza strona rusza w rundzie pierwsza. Na Królestwie i Imperium Boss rozstrzyga ok. 95% gier (śmierć bohatera nie kończy gry); na niższych poziomach ok. 40–55% gier kończy śmierć bohaterów (tam miejsce nie ma znaczenia), a gry zakończone Bossem wygrywa pierwsze miejsce w 58–65%.
      | Życie Bossa | Wyprawa | Osada | Księstwo | Królestwo | Imperium |
      |---|---|---|---|---|---|
      | ×1 (dziś) | 56% (Boss kończy 54% gier) | 51% (39%) | 52% (41%) | 55% (94%) | 57% (98%) |
      | ×1,5 | 49% (28%) | 46% (19%) | 47% (24%) | 52% (93%) | 53% (96%) |
      | ×2 | 45% (15%) | 44% (10%) | 48% (16%) | 50% (89%, remisy 10%) | 52% (94%, remisy 6%) |
      W komórce: wygrane pierwszego miejsca (remisy pomijane), w nawiasie odsetek gier zakończonych Bossem. **Do decyzji autora:** (a) Boss ×1,5 tylko na Królestwie i Imperium (`BOSS`, np. `realmHpFactor`; dwie walki zamiast jednej, pierwsze miejsce 52–53%), niższe poziomy bez zmian; (b) to samo i ×1,25 na niższych (bliżej 50%, ale Boss rzadziej rozstrzyga grę); (c) inna dźwignia tempa zamiast Życia: legowisko o pole bliżej drugiej strony albo druga strona zaczyna o 1 pkt ruchu więcej w pierwszej rundzie (nie mierzone). Skrypt pomiaru: `scripts/sim/boss-miejsce.ts` (`BHP=1.5 npx tsx scripts/sim/boss-miejsce.ts <poziom> <gry>`).
    - [x] **Długość gier (decyzje autora 1.12, zrobione):** od Królestwa śmierć bohatera nie kończy gry (wykup bohatera głównego w karczmie 8 zł + 3 zł za poziom, bez limitu; strona gra, dopóki ma osadę; `5688d5a`), Kontrola +2 rundy trzymania na Królestwie i Imperium, nocleg w osadzie odnawia manę, Krąg Gaju daje podwójną (`5f77f77`), Wilcze Legowisko droższe (`4612887`). Mediany rund na Imperium (mapy średnia/długa/bardzo długa): Podbój 5/8/13 → 11/17/21, Relikt 8/13/20 → 15/23/30, Kontrola 7/10/13 → 13/14/18; frakcje 47–52%. **Do decyzji:** Relikt kończy się teraz limitem rund w ok. 50% gier, Kontrola na średniej mapie w 35% (wyższy limit rund?).
    - [ ] **G. Dźwignie ról** (`tuningRolesData.ts`, Kryształy i Przetrwanie) mierzone ze starym botem sprzed B: zmierzyć od nowa `scripts/sim/tuneRoles.ts` razem z F.
  - **Jak mierzyć (pułapki):** `raport-frakcji` przyjmuje `SIM_GOALS=control,conquest,relic,boss,artifact` i `SIM_FACTIONS=dawn,horde` (Boss i Artefakt tylko tak; wypisuje też wygrane 1. miejsca); symulacje czytają `src/` na bieżąco, więc nie edytować kodu w trakcie przebiegu; przed pomiarem sprawdzić `git log` (druga sesja potrafi commitować równolegle). Warianty bez zmian w kodzie: `SIM_OVERRIDE` z kluczami `"growth":{"hordeRoundXp":0}`, `"control":{"dawnExtraRounds":0}`, `"maps":{"long":{"startTreasures":null},"veryLong":{"startTreasures":null}}`, `"lairs":{"cyclops":"dawn","griffin":"horde","hydra":"dawn"}`. Porażka po śmierci bohaterów dla obu stron i odwrócona kolejność ruchu wymagały tymczasowych przełączników w `game.ts` (usunięte). Proces roboczy `node` raz padł z SIGSEGV; ponowne uruchomienie przeszło.

### Starsze punkty

**53. Królestwo Umarłych (L; bramki G1–G5).**
  - **Status 24.11:** G1 i G2 zrobione; G4 (grafika) nie jest zaplanowana do odnowienia kredytów (decyzja 23.11: najwyżej 5 pełnych frakcji).
  - **Stan 19.11 (G1 zrobiona, bez autora):** paczka `src/engine/factions/undead.ts` (bohaterowie, 3 dowódcy, czwarty bohater, 12 jednostek z układem A/B, legenda), nowe prymitywy w silniku (wskrzeszenie w polu, odporność na statusy, ignorowanie pancerza, tarcza jednorazowa wg typu ciosu, aura osłabiająca, wyczerpanie many), budynki Kurhan Wiecznej Warty (4 poziomy, Wieczna Warta), Ossuarium i Dzwonnica Zaduszna, Iskra (odporność na statusy), bot, angielski w `src/i18n/en/undead.ts`, zastępcza grafika (`make placeholders`), `tests/undead.test.ts`, `scripts/sim/umarli.ts`, `scripts/browser/umarli.ts`; test kontraktowy zielony, golden bez zmian. Karta z decyzjami i listą uproszczeń: `docs/frakcje/undead.md`. Szybki pomiar (100 gier na komórkę, poziom Imperium): Umarli wygrywają z Przymierzem 29% / 40% (Kontrola / Podbój), z Hordą 57% / 47%.
  - **Stan G2 (19.11):** dostrojone, tabela w `docs/frakcje/undead.md`. **Zostaje:** G3 próbka jednostki (autor) · G4 pełna grafika, arena, kafle, muzyka, ikony zdolności, wybór poległego w Wezwaniu i Ponownym Oddechu, przenikanie Jeźdźca · G5 instrukcja PL i EN.

**55. DLC: Wolna Kompania, Dwór Wiecznego Szronu, Pustynne Cesarstwo, Rój Puszczy, Bractwo Przypływu (L każda).** Pełna macierz balansu (`make sim-matrix`) raz na kilka frakcji, w tle, nocą. Karty i stan G1: `docs/frakcje/<id>.md`. Kompanie, Szron, Piaski i Rój czekają na odnowienie kredytów.
  - **Bractwo Przypływu** (`tides`): G1 i G4 (grafika, muzyka, dźwięki) zrobione.
  - **Wolna Kompania** (`free`): G1 i G4 zrobione poza animacjami 15 postaci (sekcja 2a).
  - **Dwór Wiecznego Szronu** (`frost`): G1 i G2 zrobione (tabela w `docs/frakcje/frost.md`). Zostaje: G3 próbka jednostki, G4 (lista w sekcji 2a), G5 instrukcja PL i EN.
  - **Pustynne Cesarstwo** (`sands`) i **Rój Puszczy** (`swarm`): G1 zrobione. Zostaje: G2 (liczby), G4 (lista w sekcji 2a), G5.
  - Wszystkie nowe grafiki nieco żywsze (`docs/STYL_JEDNOSTEK.md`); G4 dopiero po poleceniu autora.

**56. Rozszerzenie listy utworów i motywów muzycznych (M).** Dziś w `public/assets/music/` są motywy ogólne (menu, mapa, bitwa, strażnicy, rytuał, wygrana) i po 2 utwory dla Hordy, Stad, Przypływów, Klanu i Kompanii (`FACTION_MUSIC` w `src/ui/music.ts`; lista autorów w `src/ui/CreditsDialog.tsx`). Do zrobienia: (1) rozpisać, czego brakuje (np. własny motyw Przymierza, motywy frakcji w bitwie, osada i gospodarka od poziomu IV, walka z Bossem, arena, kampania i Ekspedycja, porażka Przymierza, krótkie sygnały: początek tury, zwycięstwo w bitwie); (2) źródło: wolne licencje (OpenGameArt, CC0 lub CC BY, autorzy trafiają do okna „Autorzy”) albo generowanie w Scenario (ElevenLabs Music, ok. 30 CU za utwór, więc budżet z sekcji 8); (3) każdy przyjęty utwór do repo w tej samej sesji (mp3 małe, pętle bez szwu), wpis w `assets.json` i w `MUSIC`, przypisanie do momentów gry w logice odtwarzania; (4) test w przeglądarce, że przejścia między utworami i głośność działają, także na telefonie. Decyzję o liczbie utworów i o tym, które momenty dostają własną muzykę, podejmuje autor.

**60. Onboarding nowego gracza: reszta (S; trening zrobiony 28.11).** Zrobione: 7 treningów z prowadzeniem (Nowa gra → Trening, `src/engine/training.ts`), okno powitalne z zasadą prawego kliknięcia, wprowadzenie tylko z fabułą (obrazy w sekcji 2a). Zostaje: autor gra treningi I–VII i poprawia teksty kroków (Claude napisał je sam; najmniej pewne: Imperium, gdzie Horda czasem zabiera Odłamek i Iskra przepada, a trening tylko to tłumaczy). Do decyzji autora, jeśli po treningach gra nadal przytłacza: „Szybki start” w kreatorze (jedno kliknięcie z ustawieniami domyślnymi). Uwaga z budowy treningu Księstwa: wymiany surowców bez targu nie da się otworzyć w osadzie (panel wymiany jest tylko w oknie zbudowanego targu), choć instrukcja mówi, że kupić surowiec można w każdej własnej osadzie; do naprawy w UI albo w instrukcji.

**63. Reszta po pakiecie z 23.11 (zebrana z rozmowy; każda pozycja to osobny commit z wpisem w CHANGELOG, PL i EN)..**
  - **63a. Kadry kart: reszta (S).** Ręczne kadry w `MANUAL` (`scripts/assets/card_crops.py`) mają Jeż, Wiwerna Cienia i Srebrny Lis; dziewięć jednostek (`boar, dawnOwl, dawnPhoenix, doomBehemoth, dryadArcher, goblinShaman, hellhound, minotaurChief, ratman`) ma portret równy całej ilustracji, a okno karty jest szersze niż ilustracja, więc kadr 1,0 pokazuje całość i wpis nic by nie zmienił. **Zostaje 10 jednostek (Klan i Przypływy mają już ilustracje kart), których karta nadal ma szarą „ZASTĘPCZĄ GRAFIKĘ”** (`boneDragon, emperorCicada, frostImp, frostMammoth, penitentShade, pharaohMongoose, sandWyrm, sporeling, squirrelArcher, towerMonitor`): kadru nie ma z czego wyznaczyć, dopiero po wygenerowaniu ilustracji karty (sekcja 2a, G4) uruchomić `python3 scripts/assets/card_crops.py` (i w razie potrzeby dopisać do `MANUAL`).
  - **63g. Wyrównanie bohaterów: zrobione 27.11** (sekcja 25 w `NOTATKI_DLA_AGENTA_PLANSZOWKI.md`; pomiar `scripts/sim/bohaterowie-mapa.ts`). **Zostaje obserwacja:** w partiach 1 na 1 na mapie (Podbój, Relikt, Kontrola, Imperium) Klan wygrywa z każdą frakcją 59–66% (z Przymierzem 59, Hordą 66, Stadami 64, Przypływami 64), Horda i Stada przegrywają z większością. To balans frakcji, nie bohaterów (`FACTION_DIGITAL_BONUS`, `scripts/sim/tuneFactions.ts`); do decyzji autora, czy stroić.
  - **63i. Opisy frakcji (S).** Reszta drobnych decyzji zamknięta 27.11 (intro bez świetlików, nick 3–16 znaków zostaje, losowa frakcja domyślna zostaje). Zostaje: autor czyta `FACTION_BLURBS` w `setupShared.tsx` (napisane przez Claude'a z kart `docs/frakcje/`) i poprawia.

## 2. Tylko autor (Claude tego nie bierze)
- **Premiera na Steamie** (L): strona sklepu, zrzuty, trailer (Higgsfield odłożony), ujawnienie użycia AI, przegląd licencji, osiągnięcia, opakowanie komputerowe (Electron/Tauri), zapis profilu, chmura Steam, test z parami rodzic + dziecko, przegląd konkurencji. Numer wydania premiery: **3.0** (potwierdzone 17.11).
- Domeny i konta, znak towarowy (brak wpisów), tytuł w sklepie Steam.
- Pliki w `docs/wersja_planszowa/` (`logo_zolte_*`, `okladki_przod_tyl_grzbiet.pdf`, `Instrukcja_Straznicy.docx`) mają starą nazwę (binarne, po ostatecznym potwierdzeniu nazwy).
- Odsłuch dźwięków (Claude nie ma jak ich odsłuchać): 7 z 15.11 (`catapult.mp3`, `tower_shot.mp3`, `moat.mp3`, `shard_pickup.mp3`, `spark.mp3`, `portal.mp3`, `tavern_hire.mp3`) i 32 z 16.11 (`public/assets/dzwieki/jednostki/<id>_atak|_smierc.mp3` dla 16 jednostek poziomów 5–6); co się nie podoba, Claude wygeneruje od nowa (1 CU za sztukę).
- **Test na telefonach (dawny punkt 47):** skrypt `scripts/browser/telefon.ts` nie wykazał przewijania poziomego ani elementów poza ekranem. Zostaje: ekrany nieprzejrzane skryptem (dalsze strony kreatora, lobby online, `Własne ustawienia`, okno bohatera w bitwie), monit „obróć telefon” w pionie oraz **prawdziwe urządzenia** (Android i iPhone: pasek adresu iOS, wycięcie ekranu, wydajność WebGL; `vite --host`; pełny ekran po instalacji PWA). Usterki zgłasza autor.
- Pierwsza strona instrukcji planszowej (imienna wiadomość autora) i kąt kamery z wielkością figurek 3D: autor, po obejrzeniu na żywo (decyzja 17.11: poza parkingiem, bez terminu).

## 2a. Zastępcza grafika do wygenerowania (lista dla autora; reguła: każda zastępcza grafika ma tu dokładny opis)

**Ikona celu „Artefakt” (29.11, poprawić po 16.12, gdy odnowi się pula kredytów Scenario):** cel Artefakt pokazuje teraz zastępczo ikonę przedmiotu `ikony/artefakty/blade2.webp`, której ramka różni się od ramek pozostałych celów gry. Do wygenerowania: `public/assets/ui/menu/artefakt.webp`, 256×256 z przezroczystym tłem, okrągły medalion z **taką samą ramką** jak ikony innych celów (jako obraz odniesienia dać `ui/menu/krysztaly.webp` albo `kontrola.webp`), w środku legendarny artefakt (np. świetlisty miecz). Potem podmienić ścieżkę w `OBJECTIVE_ICON` (`src/ui/NewGameWizard.tsx`) i dopisać plik do `assets.json`.

**Wprowadzenie, obrazy slajdów (28.11, generować po 16.12, gdy odnowi się pula kredytów Scenario):** wprowadzenie ma teraz tylko fabułę, 6 slajdów (`src/ui/Intro.tsx`). Slajdy 03–06 pokazują zastępczo ilustracje kart, 01 i 02 mają stare obrazy, które autor uważa za brzydkie. Do wygenerowania: `public/assets/intro/<id>.jpg`, 1600×900 JPEG, kadr 16:9 bez tekstu, malowany styl kart gry (trochę żywsze kolory), ważne rzeczy w górnej połowie (na dole jest panel z tekstem):
- `01-drzewo.jpg` — Kryształowe Drzewo na szczycie świata, liście z kryształu rozpraszają światło gwiazd na krainę;
- `02-noc.jpg` — noc, Czarny Smok uderza w pień, trzy świecące kryształy wypadają z gałęzi;
- `03-straznicy.jpg` — trzy legowiska: Cyklop w jaskini, Gryf w gnieździe z błyskotkami, Hydra w zatopionych ruinach, każde z jednym kryształem;
- `04-przymierze-horda.jpg` — z lewej Złoty Smok, Król Jednorożców i Prastary Niedźwiedź w świetle świtu, z prawej Czarny Smok, Władca Wilkołaków i Ogr w cieniu;
- `05-ludy.jpg` — trzy ludy w drodze: Wielki Tur ze Stadem na stepie, Żelazny Tan z krasnoludami u wylotu kopalni, Król Trytonów wychodzący z przypływu;
- `06-drzewo-czeka.jpg` — przygasające Drzewo z daleka, kilka dróg prowadzących do niego przez krainę, o zmierzchu.

**Obrazy kampanii (29.11, generować po 16.12, gdy odnowi się pula kredytów Scenario):** ekran kampanii (`src/ui/CampaignScreen.tsx`) pokazuje zastępczo krajobraz osady frakcji (`osady/land_<frakcja>.jpg`, 1280×600) jako tło przycisku kampanii i główny obraz kampanii. Do wygenerowania pięć obrazów kampanii `ui/kampanie/<id>.webp` (ok. 1280×600, malowane, klimat jak ilustracje kart, trochę żywsze kolory), potem podmienić `landPicture(c.faction)` w `CampaignScreen.tsx`:
- `korzenie-switu` — Kryształowe Drzewo z liśćmi spadającymi wiosną, jego świecące korzenie biegną pod ziemią przez step, morze i góry; Prastary Niedźwiedź, Król Jednorożców i Złoty Smok u stóp pnia;
- `glod-popiolu` — szara, zasypana popiołem kraina z dymiącymi wulkanami, Władca Wilkołaków, Ogr Żelazna Pięść i Czarny Smok patrzą z grzbietu na zielone doliny w oddali;
- `wielka-wedrowka` — wielkie Stado (tury, żubry, antylopy, satyrowie z rogami) wędruje przez wyschnięty step ku dalekiemu źródłu na horyzoncie;
- `ostatnia-kuznia` — wnętrze góry, ogromna przygasająca kuźnia z kowadłem, Tan Żelaznobrody, Matka Run i Strażniczka Przełęczy przy palenisku, mechanizmy z brązu w cieniu;
- `piesn-glebin` — odsłonięte dno morza z wyschniętą rafą i perłami na piasku, Syrena Pieśniarka, Król Trytonów i Koralowy Żmij patrzą na cofnięte morze.

**Karta „Trening” w menu trybów (28.11):** używa na razie obrazka `ikony/menu/kampania.webp`. Do wygenerowania: `ikony/menu/trening.webp`, ten sam format i styl co `kampania.webp`/`ekspedycja.webp` (malowana ikona karty menu: mały bohater uczący się chodzić po mapie, dłoń lub strzałka wskazująca pulsujące pole, ciepłe światło; bez tekstu).

Zastępcze pliki powstają skryptem `make placeholders` (`scripts/placeholders.ts` + `.py`), są małe (kilka KB), podpisane nazwą jednostki w kolorze frakcji i wpisane do `assets.json` z `"placeholder": true`. Skrypt nie nadpisuje istniejących plików; po wymianie na grafikę docelową usuń wpis z manifestu.

**Wymiany jednostek z 20.11:** nowe id i nazwy (zastępcze pliki starych id usunięte, nowe wygenerowane): Kulan Stepowy (`kulan`), Łucznik Stepowy (`steppeArcher`), Wół Piżmowy (`muskOx`), Arkar (`arkar`), Łamignat Stepowy (`steppeLamignat`), Orzeł Stepowy Łowca (`eagleHunter`), Płanetnik (`planetnik`), Wampir (`vampire`), Strzyga (`strzyga`), Dziad Mróz (`dziadMroz`), Mosiężny Pająk (`brassSpider`), Kozioł Taranowy (`ramGoat`), Sroka Złodziejka (`magpieThief`), Świstak Petardnik (`marmotPetard`). Opisy wyglądu: `docs/frakcje/<id>.md`. Herby `cards/crests/{herds,clans,free}.png` są zastępcze i nadal mają na obrazku stare nazwy frakcji (Dzikie Stada, Żelazne Klany, Wolne Kompanie): do wygenerowania na nowo razem z docelowymi herbami.

**Królestwo Umarłych (`undead`)** (paleta: kość, popiel, mech, wosk świec, stare srebro, rdza; poświata zielonkawo-żółta lub biała, nie niebieska; prompty bez słów *corpse, blood, kill*, raczej *ancient guardian, spectral, barrow*):
- karta (`cards/art/<id>.jpg`, 452×314) i portret (`cards/portraits/<id>.jpg`, 256×256) dla 19 jednostek: `barrowKing`, `lanternWraith`, `headlessKnight`, `bellKeeper` (4. bohater), `wardCaptain`, `spectralArcher`, `penitentMonk` (dowódcy), `skeletonSpear`, `willOWisp`, `penitentShade`, `skeletonArcher`, `scarecrow`, `hauntedArmor`, `vampire`, `viy`, `strzyga`, `lich`, `kostucha`, `boneDragon`;
- animacje 2D (`public/assets/jednostki/<folder>`, zestaw jak w `PRZEPIS_JEDNOSTKI.md`) dla tych samych 19; do czasu ich powstania w bitwie są żetony z portretami;
- herb `cards/crests/undead.png`: latarnia nad kopcem, stare srebro;
- ramki kart `cards/frames/undead_hero.png`, `undead_support.png` (dziś pożyczone z Przymierza w `UnitCard.tsx`);
- ikony 14 zdolności (`cards/abilities/<id>.png` i `<id>_inner.png`): `barrowCall`, `dimLight`, `spectralCharge`, `bonesReturn`, `incorporeal`, `armorPierce`, `dread`, `hollow`, `wail`, `viyGaze`, `breathAgain`, `manaReap`, `graveBreath`, `toll` (dziś pożyczone w `ABILITY_ART` w `common.tsx`);
- arena cyfrowa `arena/cyfrowa/undead.webp` (kurhany we mgle, krzywe brzozy) i jej przeszkody: kurhany, brzozy, kamienne latarnie (dziś obrazy Przymierza w innym układzie, `WIDE_OBSTACLES.undead`);
- kafle ziemi Umarłych (wrzosowisko, kurhany, cmentarz), zakryty rewers `tiles/back_undead.jpg`, baza i skarbiec (dziś kafle Przymierza w `undead.ts`, pole `terrain`);
- osada: tło ziemi `osady/land_undead.jpg`, obrazy budynków Kurhan Wiecznej Warty (poziomy 1–4), Ossuarium (1–2), Dzwonnica Zaduszna oraz siedlisk 9 jednostek (dziś zdjęcia osady i budynków Przymierza, `BORROWED` w `SettlementDialog.tsx`);
- muzyka frakcji (2–3 utwory: dzwony, chór bez słów, lira korbowa, cichy werbel).

**Dwór Wiecznego Szronu (`frost`)** (paleta: biel, srebro, perłowa szarość, zimne złoto, ciemna zieleń świerków, blady róż zorzy; lód biały i srebrny, bez niebieskiego w figurach; tło do wycinania #0000FF):
- karta (`cards/art/<id>.jpg`, 452×314) i portret (`cards/portraits/<id>.jpg`, 256×256) dla 19 jednostek: `marzanna`, `frostJarl`, `snowLynx`, `oldHailer` (4. bohater), `iceKnight`, `ermineHuntress`, `frostWitch` (dowódcy), `frostImp`, `ermine`, `courtPage`, `blizzardWitch`, `glacierYak`, `iceSentinel`, `frostSprite`, `youngGiant`, `dziadMroz`, `elderGiant`, `auroraSpirit`, `frostMammoth`;
- animacje 2D dla tych samych 19 (do czasu ich powstania żetony z portretami);
- herb `cards/crests/frost.png`: płatek śniegu w koronie; ramki kart `frost_hero.png`, `frost_support.png` (dziś pożyczone z Przymierza);
- ikony 13 zdolności (`cards/abilities/<id>.png` i `<id>_inner.png`): `iceWall`, `iceBlow`, `blizzardTrail`, `frostSlow`, `crystalArrow`, `thickFur`, `frostArmor`, `bellOfGlass`, `frostGrip`, `beardChill` (Uścisk Mrozu; dawniej abduct), `hailStones`, `coldLight`, `longNight` (dziś pożyczone w `ABILITY_ART`);
- znaczniki szronu na figurach i na polach śladu Zamieci (dziś tylko odznaka statusu w panelu);
- arena cyfrowa `arena/cyfrowa/frost.webp` (zamarznięte jezioro, ośnieżone świerki, lodowe kolce) i jej przeszkody (dziś obrazy Przymierza i Hordy w innym układzie, `WIDE_OBSTACLES.frost`); obraz lodowej ściany (dziś `wall.webp`);
- kafle ziemi Dworu (śnieg, lód, zamarznięte jeziora), rewers `tiles/back_frost.jpg`, baza i skarbiec (dziś kafle Przymierza, pole `terrain`);
- osada: tło `osady/land_frost.jpg`, obrazy budynków Pałac Szronu (1-4), Kryształowa Grota (1-2), Wieża Zamieci (1-2) i siedlisk 9 jednostek (dziś Przymierza, `BORROWED` w `SettlementDialog.tsx`);
- muzyka frakcji (2-3 utwory: dzwoneczki, wiolonczela, chór żeński, wiatr).

**Wolna Kompania (`free`)** (barwa frakcji: burgund `#6B1A33` na chorągwiach i proporcach; paleta: rude i brązowe futra, butelkowa zieleń płaszczy, skóra, mosiądz, len; zwierzoludzie w ubraniach, bez niebieskiego w figurach; tło do wycinania #0000FF):
- animacje 2D dla 15 postaci (bohaterowie `foxCaptain`, `badgerSapper`, `ravenSeer`, `otterSmuggler` zrobieni 26.11): dowódcy `martenSlasher`, `wildcatBajka`, `hareHerbalist` i 12 jednostek; do czasu ich powstania żetony z portretami;

**Pustynne Cesarstwo (`sands`)** (paleta: piasek, ochra, terakota, złoto, kość słoniowa, zgaszony karmazyn, zieleń jadeitu zamiast turkusu i lapis lazuli; bez niebieskiego w figurach; tło do wycinania #0000FF; wygląd Bastii: `docs/frakcje/ZWIERZAKI_AUTORA.md`):
- karta (`cards/art/<id>.jpg`, 452×314) i portret (`cards/portraits/<id>.jpg`, 256×256) dla 19 jednostek: `djinnVizier`, `sphinxWarden`, `scorpionQueen`, `camelPrince` (4. bohater, biały wielbłąd, opis na karcie), `bastia`, `caravanArcher`, `desertAstrologer` (dowódcy), `jackalGuard`, `pharaohMongoose` (portret już jest z G3), `duneArcher`, `bedouinNomad` (człowiek pustyni w burnusie z szablą, bez konia), `cobra`, `mirageDancer`, `sandScorpion`, `ushabti`, `oasisCrocodile`, `lamassu`, `roc`, `sandWyrm` (portret już jest z G3);
- animacje 2D dla tych samych 19 (do czasu ich powstania żetony z portretami);
- herb `cards/crests/sands.png`: złote oko nad piramidą (dziś zastępczy, z napisem starej nazwy „Imperium Piasków”); ramki kart `sands_hero.png`, `sands_support.png` (dziś pożyczone z Przymierza);
- ikony 16 nowych zdolności (`cards/abilities/<id>.png` i `<id>_inner.png`): `sandPortal`, `riddle`, `sandAmbush`, `napWatch`, `jackalWatch`, `venomImmune`, `coverShot`, `daggerThrow`, `hypnosis`, `mirageMake`, `awakening`, `gateWard`, `rocLift`, `wyrmBurrow`, `decoy` (znak mirażu dla właściciela), oraz pożyczone dziś `runOn`, `standShot`, `giftOfLife`, `poisonClaw`, `grab`;
- znacznik mirażu na figurze widoczny tylko dla właściciela (dziś odznaka statusu „Miraż”), efekt rozwiania mirażu, znacznik zakopanej Królowej dla właściciela (dziś odznaka „Ukryty”);
- arena cyfrowa `arena/cyfrowa/sands.webp` (oaza z ruinami kolumn, wydmy, palmy) i jej przeszkody (dziś obrazy Przymierza i Hordy, `WIDE_OBSTACLES.sands`);
- kafle ziemi Cesarstwa (wydmy, oazy, ruiny), rewers `tiles/back_sands.jpg`, baza i skarbiec (dziś kafle Przymierza, pole `terrain`);
- osada: tło `osady/land_sands.jpg`, obrazy budynków Pałac Mirażu (1-4), Szlak Karawan (1-2), Brama Wydm i siedlisk 9 jednostek (dziś Przymierza, `BORROWED` w `SettlementDialog.tsx`);
- muzyka frakcji (2-3 utwory: oud, darbuka, ney, chór na jednym tonie).

**Rój Puszczy (`swarm`)** (paleta: brąz, umbra, ochra, mech, kremowe blaszki, czerwień muchomora, bioluminescencja zielonożółta, fiolet tylko ciepły; bez obrzydliwości, chitynowe pancerze jak lakier; tło do wycinania #0000FF):
- karta (`cards/art/<id>.jpg`, 452×314) i portret (`cards/portraits/<id>.jpg`, 256×256) dla 19 jednostek: `mantisQueen`, `elderMycelium`, `goliathBeetle` (dwupolowy), `beeQueen` (4. bohater, lata), `beetleGuard`, `fireflyArcher`, `mushroomSeer` (dowódcy), `sporeling` (karta; portret już jest z G3), `soldierAnt`, `firefly`, `rootCaterpillar`, `dustMoth`, `mushroomGuard`, `bombardier`, `dragonfly`, `mycoMother`, `centipede`, `armoredSnail`, `emperorCicada` (karta; portret już jest z G3); do tego portret i figura **Motyla Korzennego** (gąsienica po przemianie, dziś ta sama figura z odznaką);
- animacje 2D dla tych samych 19 (do czasu ich powstania żetony z portretami);
- herb `cards/crests/swarm.png`: muchomor w kole z chrząszczy (dziś zastępczy); ramki kart `swarm_hero.png`, `swarm_support.png` (dziś pożyczone z Przymierza);
- ikony 12 nowych zdolności (`cards/abilities/<id>.png` i `<id>_inner.png`): `lastCut`, `sleepSpores`, `chitinWall`, `puffball`, `anthill`, `metamorphosis`, `homeGround`, `airHunt`, `spreadSpores`, `coil`, `slimeTrail`, `greatChorus` (dziś pożyczone ikony innych zdolności, `ABILITY_ART` w `common.tsx`);
- grzybnia na arenie (dziś przerywany sześciokąt w kolorze mchu; docelowo nakładka z grzybnią i kapeluszami, wersja „własna” i „wroga”), efekt Wielkiego Chóru i przemiany w motyla;
- arena cyfrowa `arena/cyfrowa/swarm.webp` (grota pod korzeniami, grzyby wielkości drzew) i jej przeszkody (dziś martwe drzewa, głazy i jeżyny innych aren, `WIDE_OBSTACLES.swarm`);
- kafle ziemi Roju (grzybowe polany, kopce, korzenie), rewers `tiles/back_swarm.jpg`, baza i skarbiec (dziś kafle Przymierza, pole `terrain`);
- osada: tło `osady/land_swarm.jpg`, obrazy budynków Serce Grzybni (1-4), Ogród Grzybów (1-2), Podziemne Korytarze (1-2) i siedlisk 9 jednostek (dziś Przymierza, `BORROWED` w `SettlementDialog.tsx`);
- muzyka frakcji (2-3 utwory: niski dron, klekot drewna, marimba, szept chóru).

## 3. Sprawdzenie na żywo
Wyczyszczone 17.11: autor sam sprawdza grę i zgłasza błędy (`make zgloszenia`); nie prowadzimy listy „do sprawdzenia”.

## 4. Parking (pomysły bez terminu)
- **Tajne ziarno dla ukrytych losowań (21.11, pomysł autora):** pomieszanie id miraży (Piaski) i Sideł (Kompanie) losuje się z `state.rng`, który jest w stanie wysyłanym graczom; kto odtworzy RNG z surowych danych, mógłby zgadnąć ukryte rzeczy. Serwer miałby trzymać osobne, tajne ziarno dla takich losowań. Wymaga zmiany serwera i silnika (dotyczy online), więc na razie zostaje jak jest.
- „Cios od tyłu / z flanki” dla innych jednostek.
- **Kolejne języki** poza PL i EN (nowy plik słownika `src/i18n/<kod>/` i test pokrycia): zaparkowane 18.11, na razie nie potrzeba.
- **Capacitor** (opakowanie gry do Google Play i App Store, natywny push o ruchu w PvP): dopiero po PWA, gdy gra jest stabilna i wyważona, a autor chce dotrzeć do graczy przez sklepy. Koszty: Google Play 25 USD jednorazowo, Apple 99 USD rocznie (do iOS Mac albo build w chmurze), recenzje sklepów (polityka prywatności, usuwanie konta), zgodność starszych klientów ze sklepu z serwerem na Fly.io, testy WebGL w WebView. React Native odrzucony (przepisanie UI).

## 5. Balans: pasma i znane odchylenia

**Pomiar:** `make sim-trudnosc` (trudność botów na każdym poziomie złożoności, ok. 2 min) i `make raport-frakcji` (siła frakcji w pełnych grach). Stary `make sim-raport` usunięty 1.12 (mierzył grę bez poziomów przy botach).

**Cel balansu frakcji (decyzja 20.11):** frakcje się kontrują: średnia wygranych przeciw reszcie ok. 45–55%, kontra ok. 60–70%, kontrowana ok. 30–40%, progi skrajne w kartach `docs/frakcje/<id>.md` (Stado: żadna para poza 25–75%). Przymierze–Horda po bonusie Hordy wynosi ok. 50%; tej pary nie ruszać.

**Trudność przy botach (decyzja 26.11):** zakładamy, że człowiek gra jak bot Normalny (`BOT_PROXY`). Pasma jak niżej, Bardzo trudny 15–30%. Pomiar: `scripts/sim/botLevels.ts`; stoły z dwiema rolami stroi `scripts/sim/tuneRoles.ts` (ponownie tylko złe: `TUNE_ONLY_BAD=1`).

Pasma autora (wygrane Przymierza): Łatwy 65–85%, Normalny 45–65%, Trudny 30–45%. Stroiciele: `scripts/sim/tuneLevels.ts`, `scripts/sim/tuneKingdom.ts` (Osada); tabele: `make sim-tabele`, `make sim-cele` (poniżej 3 minut; każdy nowy cel i kształt mnoży tabelę). Do mierzenia gry cyfrowej: `SIM_DIGITAL=1 make sim-tabele` (i `SIM_GROWTH=1`); bez `SIM_DIGITAL` mierzy wydanie planszowe.
- Stan: Łatwy w paśmie w każdej komórce; Normalny w paśmie niemal wszędzie (z rozwojem poniżej pasma: kooperacja 39–44% na średniej, długiej i bardzo długiej, 2 na 2 długa 35%; Trudny w koopie 22–30%: ewentualnie `tuneLevels.ts <cel> 1`). Osada: Normalny 51–67%, Trudny koop 34–45%; cele inne niż „Kryształy” bez strojenia.
- Poza pasmem, zostawiamy (decyzja 10.11): Kryształy na ręcznych mapach (Cieśnina, Dolina), koop 2 graczy Normalny bardzo długa 75%, Artefakt i Boss z rozwojem na wyspach, Boss Trudny. Dźwignie stroiciela (skarby startowe, bohater Hordy) za grube; potrzebna nowa (liczba strażników lub kryształów).
- **Księstwo, cel „Podbój”** (15.11): Normalny 43–65% po strojeniu; poza pasmem kooperacja 1 gracz na bardzo długiej mapie (33–35%, dźwignie skarbów i limitu rund za słabe: potrzebna inna, np. słabsi obrońcy osad Hordy). Łatwy i Trudny dla Podboju niestrojone. Szturmy: garnizon 1–2 jednostek nie zatrzymuje bohatera, 3 jednostki bronią w połowie przypadków (`scripts/sim/siege.ts`).
- **Imperium, cel „Relikt”** (15.11): Normalny 43–72% po strojeniu; powyżej pasma 2 graczy na krótkiej mapie (72%) i bardzo długa mapa 2 graczy (70–72%). Łatwy i Trudny niestrojone.
- **Poziomy 4–6, wszystkie trudności** (pomiar historyczny, sprzed zmian trudności z 17.11 i 26.11; 16.11, `SIM_ECONOMY|REALM|EMPIRE=1 SIM_LEVEL=kids|normal|hard|veryhard SIM_DAWN_HUMAN=1 scripts/sim/kingdom.ts 60`, cel Kryształy, mapy S/M/L, 4 stoły; przy stołach PvP Przymierze to człowiek, a komputer ma przewagi poziomu; 60 gier na komórkę, błąd ok. ±6 pkt): zakres wygranych Przymierza w komórkach, bez dodatkowego strojenia:

| Poziom gry | Łatwy (65–85) | Normalny (45–65) | Trudny (30–45) | Bardzo trudny (15–30) |
|---|---|---|---|---|
| 4 Księstwo | 58–92 | 38–70 | 27–52 | 13–28 |
| 5 Królestwo | 63–92 | 47–62 | 27–53 | 12–28 |
| 6 Imperium | 58–87 | 47–68 | 27–60 | 15–43 |

  Odstępstwa (zostawione, decyzja 16.11 po limicie godziny na poziom): Normalny Księstwo średnia kooperacja 2 graczy 38%; Trudny powyżej pasma na krótkich mapach (48–60%) i w kooperacji 2 graczy na długiej (50–52%); Łatwy Księstwo/Królestwo poniżej 65% na kilku średnich i długich mapach (58–60%) i powyżej 85% na krótkiej mapie PvP 2 na 2 (92%); Bardzo trudny Imperium krótka koop 2 graczy 43%. Bardzo trudny mieści się w paśmie 15–30% w większości komórek.
- Wartości robocze do akceptacji autora (zmiana w jednym miejscu): `SURVIVAL`, `MAP_SHAPES`, `SHAPE_ROUND_FACTOR`, `DIGITAL_TUNING`, progi PD i pula umiejętności (`growth.ts`), `FAMILY` (`data.ts`), liczby artefaktów, obiektów, jednostek i bossów neutralnych, spotkań na mapie, progi botów, progi `levelOfFight`.
- Boty, zbadane i bez zmian: „bezczynne tury” w kontroli, przetrwaniu i artefakcie to trzymanie punktu, zgodnie z celem; „bezczynne aktywacje” w bitwie to wybór pozostania.

## 6. Decyzje obowiązujące (archiwum, 12–15.11.2026)

**Zakres:** premiera dopiero po poziomie 6; poziomy 3–6 wchodzą przed pakowaniem na Steam. Nowe frakcje, kampania i Ekspedycja po premierze. Odrzucone: machiny wojenne (poza katapultą), morale i szczęście, neutralni do przekonania, dyplomacja, mgła wojny, tereny, jednostki poziomów 7+, cykl tygodniowy.

**Poziom 3 (osady i złoto):**
- Waluta: tylko złoto, skala mała (najtańsza rzecz 1 zł, dochód osady 1–2 zł na rundę; ceny w całych złotych, stroić liczbą osad i cenami). Osady jednakowe: kopalnia 1, osada 2, osada ze skarbcem 3. Brak utraty złota po porażce.
- Gracze tej samej frakcji (też w rywalizacji) dzielą skarby, złoto i pomocników; kasa per frakcja.
- Osada ma narzuconą frakcję według połowy mapy; kto wejdzie, zostaje właścicielem (budynki i ulepszenia zostają). Właściciel innej frakcji ma dochód, targ i szpital, ale nie rekrutuje.
- Budynki trzeba kupić (koszary, targ, szpital, budynek dochodu). Szpital: ulepszenie = wskrzeszanie za 1/3 ceny jednostki zamiast 1/2.
- Okno osady jak w Heroes III: losowa unikalna nazwa pasująca do frakcji, krajobraz z grafikami budynków, klik w budynek otwiera funkcję.
- Rekrutacja bez kopii: jedna jednostka danego typu w armii (bez przebudowy na instancje). Neutralni nie są rekrutowani. 7 pomocników na frakcję (3 dawni = poziom 1, nowi poziomów 2–5), maks. 5 w drużynie, wspólni dla drużyny. Miejsca: start 2, +1 na 3. poziomie bohatera, +1 na 6., +1 z ulepszonych koszar.
- Cena jednostki z symulacji (użyteczność w walce), bez limitu zakupów na turę.
- Nagrody: złoto tylko z osad, kopalń i skrzyń (w skrzyni wybór: artefakt albo złoto; ilość zależy od poziomu skrzyni); strażnicy i spotkania dają skarby jak na poziomie 2; walka z bohaterem wroga: nic. Kopalnie złota: +1 na rundę (właściciel: patrz decyzje poziomu 4).
- Obrońcy osad: neutralni trochę silniejsi niż strażnicy kryształów. Obrona: tylko stanie na kafelku (wrogi bohater na pustej osadzie przejmuje ją bez walki).
- Liczba osad: 2 / 4 / 4 / 6 (krótka / średnia / długa / bardzo długa), parzyste, po równo na połowę; dobór końcowy symulacjami.
- Cel „Podbój” dopiero na poziomie 4. Automat zła w koopie: posiłki co kilka rund, realnie groźne.
- Strojenie: długie symulacje w tle, do rozmowy tylko skrót. Ruch klient–serwer oszczędny (punkt 3).
- Nowi pomocnicy zaakceptowani 13.11 (Przymierze: Jeżozwierz, Centaur, Alabastrowy Odyniec, Opiekun Drzewa; Horda: Szczurołak, Piekielny Ogar, Salamandra Popiołu, Herszt Minotaurów). Tryb roguelike nazywa się „Ekspedycja”.

**Poziom 4, decyzje z 15.11 (wieczór):**
- Zakres dnia: punkty 1–3 i 4a/4b; bez pushu, bez wdrożenia serwera, bez tagów. Liczby poziomu 4 ustala Claude i stroi symulacjami (maks. ok. godziny na poziom; jeśli dalej poza pasmem, zapis w sekcji 6 i idziemy dalej).
- Surowce (projekt Claude'a do korekty): drewno i ruda płacą za budynki i ulepszenia, złoto za jednostki, Gwiezdny Pył tylko za rzadkie rzeczy (legendarne artefakty na targu, drugi poziom ulepszeń); wspólne na frakcję jak złoto.
- **Kopalnie złota i surowców (zmiana względem poziomu 3):** kto wejdzie, zostaje właścicielem na stałe (jak osady), dopóki ktoś inny nie przejmie; flagi właściciela na mapie. Przejęcie bez walki, chyba że na kafelku kopalni stoi jej aktualny właściciel.
- Chatki: gracz **przynosi złoto, surowce lub artefakt**; nagroda: złoto, surowce, artefakt lub doświadczenie (jedno zadanie na chatkę, raz na grę).
- Grafika: budżet Scenario 566 kredytów na miesiąc, można wykorzystać całość (limit kredytów na polecenie z początku tego pliku nie obowiązywał tego dnia).

**Podział poziomów 4–6 (15.11):** na 4 gospodarka i osady, na 5 bohaterowie i magia, na 6 frakcje i Relikt: wyrównana liczba i złożoność nowości dla gracza.

## 7. Decyzje podjęte przez Claude'a (przejrzane przez autora 17.11)

Autor przejrzał listę 1–29 (17.11). Zaakceptowane bez zmian: 2, 3, 4, 6, 7, 9, 10, 13, 16, 17, 19, 20, 21 (strojenie per komórka musi zostać), 22–27, 29; 5 (z dopisaniem „więcej czarów”, punkt 33); 8 i 11 zmienione (punkty 34 i 37); 1 zmienione (punkt 32); 12 nieaktualne (serwer 0.2.0 jest już wypchnięty i wdrożony); 14 zmienione (punkt 35); 15 zmienione (punkt 36); 18 i 28 zmienione (punkt 38: grafiki ze Scenario).
Nowe wpisy dopisuj na końcu z datą i numerem punktu:
1. **(17.11, Zwój Teleportacji)** Boty używają Zwoju: skok do pola obok sojusznika przyciśniętego przez silniejszego wroga lub przynajmniej dwóch (ratunek), albo, gdy nikogo nie da się uderzyć w tej turze, skok przybliżający o co najmniej 3 pola do wroga. Nie używa go automat kooperacji (trzyma się listy z instrukcji). Wartość w dobieraniu skarbów w arenie: 3. Zmiana przesunęła `golden` (osobny commit z `-u`).
2. **(17.11, Łatwy w wydaniu planszowym)** Zostaje „jak wydrukowany” (94/91/88/79% 1 na 1); dźwignie stroiciela tylko w grze cyfrowej (decyzja autora).
3. **(17.11, garnizony i budynek obronny osady)** Skreślone z parkingu: jeśli przejmowanie będzie za łatwe, autor zgłosi propozycję.
4. **(17.11, punkt 32)** Garnizon bez bohatera: dowodzi gracz-właściciel wg `garrisonCommander` (tura wstecz od bieżącej, człowiek przed botem). Zmiana: funkcja `garrisonCommander` w `game.ts`.
5. **(17.11, punkt 34)** Przekazanie Odłamków: `passArtifact` z `artifactId: 'shards'` przekazuje wszystkie Odłamki bohatera (nie po jednym).
6. **(17.11, punkt 36)** Arena, Bardzo trudny: 5 pkt (3 × 1,5 zaokrąglone w górę); mapy: Trudny × 1,5 z limitem `MAX_POINTS`; serwer liczy z wydanego silnika, więc zmiana dojdzie z wydaniem gry.
7. **(17.11, punkt 35)** Bardzo trudny: bez bonusu Życia (usunięte `computerHp`, `applyComputerHp`). Przewagi komputera: `computerResources` +3 drewna, +3 rudy, +2 Pyłu na starcie, `computerArtifacts` 2 artefakty (rzadkość 1–2) dla głównego bohatera, `computerGold` 1,5, `computerTreasures` 2 (stałe w `COMPUTER_HANDICAP`). Pomiar 40 gier: poziom 4 koop 18–30%, poziom 6 koop 18–38% (pasmo 15–30%, na krótkich mapach lekko powyżej). Arena na razie bez przewagi poza „bez błędów” (jak Trudny).
8. **(17.11, punkt 33)** Podział kręgów: I (5): Magiczny Pocisk, Leczenie, Spowolnienie, Wizja, Przyspieszenie; II (4): Kamienna Skóra, Kula Ognia, Zryw, Wrota; III (4): Grom (5 obr. + 2 na skok), Klątwa (−1 A), Tarcza, Natchnienie (+2 A). Koszt Arcywieży 11 zł + 4 rudy + 4 Pyły, nauka III kręgu 8 zł + 2 Pyły (stałe w `magic.ts`, `economy.ts`).
9. **(17.11, punkt 40)** Własne ustawienia: strona zaraz po karcie, z domyślnymi wartościami poziomu Normalny; zależne od trybu przełączniki na stronie graczy. Dodane pola: warstwa (`layer`), ruch bohatera, limit rund bitwy, posiłki Hordy. Pominięte (do dopisania, jeśli autor zechce): rytuał i jego rundy, skarby startowe obu stron, bonus złota, bonus limitu rund, skala liczb, zasłanianie strzału, przewagi komputera. Online (serwer): nowe pola wymagają wydania gry i aktualizacji silnika w serwerze, więc zmian w backendzie na razie nie ma.
10. **(26.11, punkt 92)** Strażnicy z frakcji walczą jak neutralni (ruch i cel), ale używają swoich zdolności (inaczej opisy na kartach by kłamały); bez mechanik frakcji i premii cyfrowych. Siłę dobiera mnożnik na frakcję i stopień (`ENCOUNTER_GUARDS`). Zmiana: `rulebookFreeAbility` w `battleAi.ts`, tabela w `data.ts`.

## 8. Kredyty Scenario

**Ceny z faktur:** dźwięk (ElevenLabs SFX) 1 CU; obraz Flare `medium` 3 CU, `high` 14 CU; wideo P-Video 2 po 5 CU za sekundę (klip 3 s = 15 CU); muzyka ok. 30 CU za utwór. Zablokowane i nieudane klipy też kosztują (licz ok. 40% zapasu). Plan pozwala na 10 zadań równolegle; wywołania wymagają jawnych `team_id` i `project_id`. Koszt jednej pełnej frakcji z 19 postaciami: ok. 1 550–2 000 CU.

**Korekta szacunku (23.11.2026, po Dzikim Stadzie):** tabela wyżej liczyła 10 postaci (stary układ); frakcja ma **19 postaci** (4 bohaterów, 3 dowódców, 3 jednostki tieru 1, po 2 jednostki tierów 2–5, legenda). Rzeczywisty koszt Stada: ok. 1 850–2 100 CU (sprite'y 19 jednostek ok. 1 500, osada, arena i kafle ok. 210, herb i ikony ok. 50, muzyka ok. 60, karty 19 × 3 CU), więc **liczyć ok. 2 000 CU na frakcję**. Karta i portret jednostki to jeden obraz Flare `medium` 1008×704 za 3 CU (zob. `scripts/assets/herds_cards.py`); drogie są klipy wideo (P-Video 2).
**Plan 23.11.2026 (autor):** do odnowienia kredytów gra ma najwyżej 5 frakcji z pełną grafiką: Przymierze, Horda, Dzikie Stado + **Żelazny Klan** i **Bractwo Przypływu** (dobrane pod różnorodność klimatu). Saldo przed startem: 5 685 CU. Karty obu nowych frakcji (38 obrazów) wygenerowane 23.11, ok. 120 CU (źródła w `.tmp/zrodla/clans_cards`, `.tmp/zrodla/tides_cards`, identyfikatory zasobów w `.tmp/zrodla/cards_assets.json`); czekają na akceptację autora. Limit Scenario: 10 zadań równolegle (plan cu-max); wywołania wymagają jawnych `team_id` i `project_id`.
**Stan 24.11:** Bractwo Przypływu i Żelazny Klan mają komplet grafik G4, muzykę (2 utwory) i dźwięki jednostek; dźwięki ataku i śmierci ma też Dzikie Stado. Zużycie z faktur Scenario: 13 780 CU w 31 dni; po 23.11 saldo ok. 2 580 CU (szacunek z 5 685 CU na starcie; ok. 1 550 CU na frakcję). Sprawdzone 24.11: areny z przeszkodami obu frakcji w bitwie, Runiczna Kuźnia z nowymi ikonami. Nie sprawdzone przez autora: dźwięki w bitwie, siedliska i budynki unikalne (od poziomu 6).

**Wydatki 25.11:** Przypływy (uwagi autora) ok. 334 CU; tło osady Hordy 3 CU; mury i fosa pięciu frakcji 30 CU; śmierć Wojownika Klanu 9 CU; **Wolna Kompania G4 bez animacji 292 CU** (karty i portrety 58, ikony zdolności 39, osada 93, herb 4, muzyka 60, dźwięki jednostek 38). Saldo podane przez autora przed Kompanią: 1 128 CU, po niej ok. 836 CU. **26.11:** poprawki kart Kompanii po uwagach autora (Kruk, Waran, Kocur) 10 CU; trzy próbne tła osady Kompanii (rozlewisko, jar, opactwo; `.tmp/zrodla/free_settlement/land_*.png`, zrzuty `.tmp/osada_free_*.jpg`) 13 CU, czekają na wybór autora; saldo ok. 813 CU. Kompanii zostały: animacje 19 postaci (autor wstrzymał), arena z przeszkodami i kafle mapy (ok. 80 CU), znaczniki sideł i oznaczenia.
**Wydatki 26.11 (Wolna Kompania):** saldo podane przez autora przed pracą 404 CU. Arena i 7 przeszkód 33, kafle mapy (23 obrazy) 46, znaczniki 6, dźwięki mechanik 5, animacje 3 bohaterów ok. 214 (w tym powtórki 5 klipów i 1 zablokowany: 61); razem ok. 304 CU, szacowane saldo ok. 100 CU. Po przeglądzie autora 26.11 (animacje zaakceptowane) 7 poprawionych dźwięków: 7 CU, szacowane saldo ok. 93 CU. Muzyka (2 utwory) była gotowa od 25.11. Zostało: animacje 16 postaci (ok. 45–65 CU na postać) i opcjonalne efekty świetlne mechanik (ok. 13 CU za sztukę).
**Wydatki 26.11, ostatnie kredyty (na polecenie autora):** animacje Wydry Przemytniczki 102 CU (obraz 12, klipy 90, w tym 1 zablokowany atak 9 CU i 5 odrzuconych lub próbnych klipów). Saldo ok. 0 CU. Kompanii zostały animacje 15 postaci (ok. 750–1 100 CU).

**Wydatki 17.11 (nocne zadanie):** ikony 5 czarów kręgu III i Przyspieszenia 7 CU; efekty 5 czarów (obraz 3 + klip 10 CU) 65 CU; medale poziomów Wyprawa, Osada, Księstwo 7 CU. Ozdobniki okien (narożnik ramki, tło Księgi czarów, tło skrzyni; po 2 warianty, jakość medium) 18 CU. Rada Osady (2 frakcje, po 2 warianty) 12 CU. Budynki frakcji poziomu 6 (6 obrazów po 2 warianty) 36 CU. Razem 145 CU.

Wpisy autora z 17.11 (wieczór):
- **(17.11, czary)** Trzy kręgi, ulepszanie Wieży maga otwiera wyższy krąg; docelowo pięć (punkt 33).
- **(17.11, arena i Bardzo trudny)** Bot bez błędów na arenie; arena z elementami nowych poziomów, walka 6 na 6, dźwignie: więcej czarów/many/artefaktów bota albo mniej pomocników gracza.
- **(17.11, budynki)** Nowy budynek „Rada Osady”. Koszary uznane za mało przydatne: dokument `docs/BUDYNKI.md` z obecnymi i proponowanymi budynkami; autor na jego podstawie ustala zależności (punkt 37, zakres 3).
8. **(17.11, punkt 47)** Małe chipy kolejki w bitwie zostają bez zmian (podgląd, opis po dotknięciu); nie przeprojektowuję paska bez testu na prawdziwym telefonie.
9. **(17.11, balans poziomów 4–6)** Trudny, cel Kryształy: wpisy w `tuning.ts` (kingdom, Trudny): krótkie mapy PvP 3 skarby Hordy, krótka koop 2 graczy 4 skarby, średnie i długie PvP 1 skarb. Pomiar 100 gier na komórkę (`.tmp/lv.sh` ze `scripts/sim/kingdom.ts`): Trudny 31–52% (przed: 23–53%, krótkie mapy 48–53%); Łatwy 63–86%, Normalny 42–71% bez zmian. Pozostałe odstępstwa z sekcji 5 zostają (komórki w granicy błędu ±5 pkt).
10. **(17.11, balans Podbój i Relikt)** Normalny: wpisy w `tuning.ts` dla Podboju na bardzo długiej mapie i Reliktu na krótkiej (koop 2 i PvP 2) oraz bardzo długiej (koop 2): Relikt 2 graczy krótka 72→67/59%, bardzo długa 75→65%, Podbój bardzo długa koop 2 69→62%. Dalej poza pasmem: Podbój, koop 1 gracz, bardzo długa mapa (33–34%; dźwignie skarbów i limitu rund nie działają, potrzebna inna, np. słabsi obrońcy osad Hordy).
