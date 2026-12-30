# Tury jednoczesne w grze online (backlog 109): projekt i plan wdrożenia

Stan: etapy 1–3 (silnik, testy, serwer) wdrożone 2.12.2026; klient i wydanie czekają (patrz „Decyzje przy wdrożeniu” na końcu). Wdrożenie może zrobić Sonnet, etap po etapie.


## Kontekst i decyzje autora (1.12.2026)
W grze online gracze czekają na siebie nawzajem, nawet gdy na początku gry są daleko od siebie i nic nie mogą sobie zrobić. Wzorem są HD Mod i VCMI: na początku wszyscy grają naraz, a para stron, która może się zetknąć, wraca do zwykłej kolejki.
- Po kontakcie para gra po kolei **na stałe**.
- **Tylko online.** Hot-seat, gra z botami, symulacje i golden zostają bez zmian.
- Gospodarz stołu ma przełącznik, **domyślnie włączony**, bez limitu rund.

## Stan kodu, na którym opiera się projekt
- Silnik jest sekwencyjny: jeden `turnOrder`/`turnIndex` (`game.ts` `computeTurnOrder`, `activeHero`, `advanceTurn`, `endRound`), jedno `state.movePoints`, jedna globalna bitwa (`state.phase`, `state.battle`). **Nie** robimy kilku aktywnych bohaterów w jednym stanie, bo `battle.ts` w całości opiera się na `state.battle`.
- Serwer (`backend/src/rooms/room.ts`) liczy grę silnikiem (`applyAction`, `currentActor`). Ma jednego aktora, jeden zegar botów (`advance`/`nextMove`) i dziennik `room_actions(code, seq, action)`. Po restarcie odtwarza stan przez `actions.reduce(applyAction, createGame(setup))`. Po każdej akcji wysyła pełny stan każdemu widzowi przez `visibleTo` (`redactHidden` → `fogView`).
- Klient nic nie przewiduje. „Moja tura” to `currentActor` na stanie od serwera (`App.tsx` ok. 226–253). Okno `TurnWait` (backlog 107, `waitingId` ok. `App.tsx:711`) i ukrywanie cudzych walk (108, `foreignBattle`) już są.
- **Strona** (TeamId: dawn/horde/third/fourth) ma wspólną sakiewkę i zapasy wszystkich swoich graczy (`kingdom.gold[f]`, `kingdom.res[f]`, `state.factions[f]`). Każda strona to inna rasa (`seatSides`/`assignSlots` w `table.ts`), więc karczmy (`freeCommanders`, per rasa) nie są wspólne dla dwóch stron.
- Mapy mają 21–210 heksów, od bazy do bazy jest 5–19 heksów. Bohater w turze idzie o 3–6 punktów ruchu (`moveBreakdown`) i może skakać: Brama `gateReach` = 8, portal i schronienie do własnej osady.

## Mechanika

### 1. Kiedy tryb działa
`Rules.simTurns === true` i spełnione wszystkie warunki:
- Potyczka cyfrowa (`mode 'pvp'`, nie arena, nie coop),
- co najmniej 2 strony z graczem-człowiekiem,
- brak fabuły mapy (`CUSTOM_MAPS[id]?.story`; `fireStory` zależy od kolejności).
Gdy któryś warunek nie jest spełniony, silnik nie tworzy `state.sim` i gra idzie jak dziś.

### 2. Grupy
- Jednostką jest **strona**. Gracze jednej strony mają wspólną sakiewkę, więc między sobą grają po kolei, jak dziś.
- `sim.contacts` to lista par stron, które miały kontakt. Pary nigdy z niej nie znikają.
- Grupy na rundę to składowe spójne grafu kontaktów. Strony bez kontaktu z nikim tworzą osobne, jednoosobowe grupy.
- Grupy grają naraz. W grupie bohaterowie idą w zwykłej kolejności (przeplot z `computeTurnOrder`).
- Kolejność grup (ważna przy scalaniu): według pierwszego wystąpienia strony w `computeTurnOrder`.
- Gdy wszystkie strony są w jednej grupie, `state.sim` znika na stałe. W dzienniku pojawia się wtedy publiczna linia „Koniec tur jednoczesnych.”.

### 3. Kontakt (na początku każdej rundy, także pierwszej)
Liczymy dla każdej pary stron A i B z różnych grup. Serwer zna całą mapę, więc liczymy **bez mgły i zawsze z zapasem w górę**:
- **R_X (zasięg strony X)**: heksy, do których któryś bohater X mógłby dojść w tej rundzie. Liczy się żywy bohater, dowódca, rezerwa (`entering`, każdy heks wejścia) i poległy czekający na wykup (od każdej własnej osady). Do obliczenia służy `shortestPaths(tiles, start, koszt, maxRuch)` z `map.ts`:
  - koszt to koszt terenu z `heroTileCost`/tabeli terenu; teren nieprzejezdny daje `null`;
  - cudzy bohaterowie, strażnicy i Boss są przejezdni;
  - `maxRuch` = suma dodatnich pozycji `moveBreakdown` dla tego bohatera (bez kar) + `SIM_REACH_SLACK` (nowa stała w `data.ts`: studnia `wellMove` + Przyspieszenie 2 + 1 na umiejętność zdobytą w turze).
- **Skoki dokładane do R_X:**
  - każda własna osada jest punktem startu z pełnym `maxRuch` (portal, schronienie, wykup, `standIn`);
  - jeśli Brama jest dostępna w tej rundzie, dochodzą heksy w promieniu `gateReach` od osad z Bramą, a z każdego takiego heksa dalszy ruch `maxRuch`.
- **Z_X (strefa strony X)** = R_X + heksy osad i kopalń X. Jeśli rasa X to Mroźny Dwór (`frost`), dochodzi największy promień Wieży Zamieci (`FACTION_MECHANICS.blizzardRadius`) wokół każdej osady X.
- **Kontakt A–B** zachodzi, gdy R_A ∩ R_B ≠ ∅ albo R_A ∩ Z_B ≠ ∅ albo R_B ∩ Z_A ≠ ∅. Jeden wspólny heks obejmuje wszystko, o co można się pokłócić: atak na bohatera (wejście na jego heks), osadę i kopalnię, skarb, kapliczkę, obóz, skrzynię, studnię, tartak, strażnika z kryształem, Bossa, Artefakt, Drzewo i punkty kontrolne.
- Przy kontakcie para trafia do `sim.contacts`, a w dzienniku pojawia się publiczna linia „Koniec tur jednoczesnych: {strona A} i {strona B} mogą się spotkać.” (bez miejsca). Na początku gry pojawia się „Tury jednoczesne: …”.
- Fałszywy kontakt (tryb kończy się za wcześnie) jest dopuszczalny. Przeoczony kontakt nie jest dopuszczalny.

### 4. Gałęzie i scalanie
- **Baza**: stan na początku rundy jednoczesnej, po `endRound` (albo `createGame`) i po `startSimRound`. W rundzie jednoczesnej `turnOrder` jest ułożony grupami jedna po drugiej (w grupie zwykły przeplot), a `sim.groupStart[g]` to indeksy początków grup.
- **Gałąź g** = `copyState(baza)` z `sim.branch = g`, `turnIndex = sim.groupStart[g]` i wywołanym `startHeroTurn` dla pierwszego bohatera grupy. Gałąź 0 to po prostu kopia bazy.
- Gracze grupy grają na swojej gałęzi tak jak dziś: walki z neutralnymi, budowanie, rekrutacja, boty serwera, wybory umiejętności. Serwer od razu sprawdza i stosuje akcję. **Nic się nie cofa i nikt nie czeka na innych.**
- W gałęzi `advanceTurn` po ostatnim bohaterze grupy ustawia `sim.done = true` i kończy. Nie przechodzi do następnej grupy i nie wywołuje `endRound`. `currentActor` zwraca wtedy `null`.
- **Scalanie**, gdy wszystkie gałęzie mają `done` albo stan `over`: na kopii bazy stosujemy po kolei akcje grupy 0, potem 1 itd. przez `applyActionInPlace`. Bez `sim.branch` granica grupy jest zwykłym `advanceTurn` do następnego bohatera, a po ostatniej grupie przychodzi `endRound`, nowa kontrola kontaktu i następna runda. Wynik scalenia jest prawdziwym stanem gry.
- **Odcisk (siatka bezpieczeństwa)**: `groupFingerprint(state, sides)` to stabilny JSON z:
  - bohaterów stron grupy: `pos`, `alive`, armia, xp, poziom, wyposażenie, kryształy, mana;
  - `kingdom.gold/res` tych stron i `state.factions[f]` (bez liczników statystyk);
  - przedmiotów, których właścicielem jest strona;
  - osad i kopalń stron (właściciel i budynki).
  Dodatkowo każdy heks, którego obiekt zmienił się w gałęzi względem bazy, musi być identyczny w scaleniu. Po scaleniu serwer porównuje odcisk z końcem gałęzi. Przy rozbieżności zapisuje zgłoszenie (`reports`, z kodem stołu i rundą), a gra idzie dalej ze stanem scalonym.

### 5. Sprzężenia spoza mapy (zmiany tylko pod `if (state.sim)`)
- **Losowość**: `startHeroTurn` pierwszego bohatera grupy w rundzie jednoczesnej ustawia `state.rng = mix(seed, runda, g)`, w gałęzi i w scaleniu tak samo. Dotyczy to skarbu strażnika, kości, Miraży i Piasków.
- **Numery przedmiotów**: `newItem` (`game.ts`) i Paserka (`kingdom.ts` ok. 703) w rundzie jednoczesnej nadają `it-r{runda}g{g}-{n}`, gdzie n liczy przedmioty grupy w tej rundzie (licznik `sim.itemSeq[g]`). Akcje klienta (`equipArtifact` itd.) odwołują się do tych numerów, więc muszą być takie same w gałęzi i w scaleniu.
- **Unikalne skarby**: `guardianHoard` (zbiór `used`) i `grantFortune` (`growth.ts`, ziarno z liczby przedmiotów) w rundzie jednoczesnej liczą tylko przedmioty sprzed rundy i własnej grupy (rozpoznawalne po prefiksie numeru). Dwie grupy mogą w jednej rundzie dostać ten sam rodzaj skarbu: to opisany wyjątek.
- **Wygrana w środku rundy**: gdy gałąź g dochodzi do `over`, grupy po g zostają zatrzymane, a ich akcje z tej rundy przepadają (w grze po kolei by nie zagrały). Ich gracze widzą „Runda się kończy, czekamy na: …”. Grupy przed g grają dalej, bo mogą wygrać wcześniej. Scalamy grupy ≤ g i wtedy rozstrzyga `checkVictory`.
- **Pomijamy w odcisku**: kolejność dziennika, `actionCount`, `stats`, `lastBattle.id`.

### 6. Co widzi gracz
- Swoją gałąź. Cudzy bohaterowie stoją tam, gdzie byli na początku rundy (zwykle i tak w mgle). Do innych grup nie trafiają żadne wpisy dziennika z gałęzi.
- Po skończeniu grupy: `TurnWait` z tekstem „Czekamy na: {nicki}” (z `simWaiting` w widoku pokoju).
- Po scaleniu przychodzi prawdziwy stan. Widoczne cudze figury przeskakują na nowe miejsca bez animacji kroków.
- Mały znaczek „Tury jednoczesne” przy numerze rundy, dopóki istnieje `state.sim`.
- Rozłączenie gracza: zegar oczekiwania i przejęcie przez bota działają osobno w każdej gałęzi.
- Komunikat o końcu trybu zdradza, że wróg jest w zasięgu. To zamierzony, mały przeciek (tak jest też w HD Modzie).

## Plan wdrożenia (Sonnet; każdy etap to osobny commit; `make check` przed każdym)

**Etap 1. Silnik**, nowy plik `src/engine/simul.ts` i haki:
- `types.ts`:
  - `Rules.simTurns?: boolean`;
  - `GameState.sim?: { contacts: [TeamId, TeamId][]; groups: TeamId[][]; groupStart: number[]; itemSeq: number[]; branch?: number; done?: boolean }`.
- `simul.ts`:
  - `simEligible(state)`, `sideReach(state, f)`, `sideZone(state, f)`, `findContacts(state)`, `startSimRound(state)` (kontakt, grupy, `turnOrder` grupami, linie dziennika, czyszczenie `sim`);
  - `splitRound(base): GameState[]`, `mergeRound(base, logs: Action[][]): GameState`, `groupFingerprint(state, sides)`, `branchMismatch(base, branch, merged, g): string | null`;
  - `type LoggedAction = { action: Action; branch?: number }` i `replayLog(setup, entries): { state, branches }` (odtwarzanie przez serwer).
- Haki, każdy pod `state.sim`:
  - `endRound` i koniec `createGame` wołają `startSimRound` przed pierwszym `startHeroTurn`;
  - `advanceTurn` zatrzymuje się na granicy grupy w gałęzi;
  - `startHeroTurn` robi reseed `rng`;
  - `newItem`, Paserka, `guardianHoard`, `grantFortune` (pkt 5);
  - `currentActor` zwraca `null` przy `sim.done`.
- Golden ma zostać bez zmian.

**Etap 2. Testy silnika**, `tests/simul.test.ts`:
- Kontakt na małych układach (dwie strony w zasięgu i poza nim, Brama, osada Mroźnego Dworu).
- Rozmycie: boty (`chooseAction`) grają około 20 gier z `simTurns` (2–4 strony, mapy prostokąt i trójkąt `long`/`huge`/`giant`). Każda runda jednoczesna idzie przez `splitRound` → gałęzie → `mergeRound` i nie może być żadnej rozbieżności odcisków. Gry dochodzą do końca. Całość poniżej 60 s.
- `replayLog` z przemieszanymi akcjami gałęzi (kolejność seq) daje ten sam stan co gra na żywo.

**Etap 3. Serwer** (`../straznicy-krysztalowego-drzewa-backend`):
- `table.ts`: `TableConfig.simTurns?: boolean` (domyślnie true); `gameSetup` przekazuje `rules.simTurns`.
- `room.ts`:
  - pole `branches: { state; actions: Action[] }[] | null`;
  - `act()` szuka gałęzi strony gracza i sprawdza `currentActor` na niej (reszta walidacji bez zmian);
  - zegary botów (`botTimer`) i oczekiwania (`waiting`) w każdej gałęzi osobno;
  - gdy gałęzie są gotowe: `mergeRound`, `branchMismatch` (do zgłoszeń), rozesłanie, a przy nowej rundzie jednoczesnej znowu `splitRound`;
  - `visibleTo` wysyła widzowi jego gałąź;
  - `view()` dostaje `simWaiting: string[]`.
- `store.ts`/`db.ts`: kolumna `branch INTEGER NULL` w `room_actions` (migracja jak dotychczasowe); odtwarzanie przez `replayLog`; `GameSnapshot.actions` z numerem gałęzi.
- Testy: dwóch klientów gra naraz; restart w środku rundy jednoczesnej odtwarza ten sam stan; wygrana w gałęzi zatrzymuje późniejsze grupy.

**Etap 4. Klient**:
- Przełącznik „Tury jednoczesne” przy stole (`OnlineScreen.tsx`/`setupShared.tsx`, tylko Potyczka cyfrowa).
- `TurnWait` z „Czekamy na: …”; znaczek przy rundzie; przeskok figur bez animacji (sprawdzić `FigureLayer` i animacje mapy).
- Słownik EN (`node scripts/i18n_extract.mjs --missing`), nowy podrozdział w rozdziale o grze online w `instrukcja.pl.md` i `instrukcja.en.md`, sekcja zasad w `docs/zasady/NOTATKI_DLA_AGENTA_PLANSZOWKI.md`, CHANGELOG.

**Etap 5. Sprawdzenie i wydanie**:
- Serwer testowy (`PORT=8090`, baza tymczasowa, `ALLOWED_ORIGINS=http://localhost:5180`), dwa klienty w przeglądarce (wzór `scripts/browser/tura-online.ts`) na mapie `giant`: ruchy naraz, powrót kolejki po kontakcie, restart serwera.
- Zrzuty `make zrzut` na desktopie i telefonie.
- Wydanie silnika i serwera razem (zmiana protokołu i bazy). Gry nie wypychamy bez polecenia autora.

## Ryzyka
- Przeoczone sprzężenie powoduje rozjazd gałęzi i scalenia. Łapią to rozmycie z etapu 2 i odcisk na serwerze.
- Na małych mapach (`short`: 5 heksów między bazami) tryb może skończyć się już w rundzie 1. Tak ma być.


## Decyzje przy wdrożeniu (etapy 1–2)
Odstępstwa od projektu i wybory tam, gdzie projekt milczał. Wszystkie idą w stronę „przeoczony kontakt jest niedopuszczalny, fałszywy jest w porządku” albo są prostsze i odwracalne.
- **Pliki.** Pomocniki wołane z gorących ścieżek (`simSeed`, `simGroup`, `simGroupEnd`, `simEnterGroup`, `simItemId`, `simItems`, `simAtRoundStart`) leżą w `src/engine/simGroups.ts` (bez importów silnika, żeby `game.ts` i `growth.ts` nie tworzyły cyklu); `simul.ts` je reeksportuje. `startHeroTurn` jest teraz eksportowane z `game.ts`.
- **Zapas w zasięgu** (`SIM_REACH_SLACK` z projektu) to funkcja `reachSlack(state)` w `simul.ts` i liczy tylko to, co w grze istnieje: studnię (gdy na mapie jest), Przyspieszenie (gdy `realm`), 1 punkt za umiejętność i najlepsze buty (gdy `heroGrowth`). Do tego plecak bohatera. Przy pełnych zasadach zapas to 6, więc budżet ruchu bohatera to 9 i na mapie `giant` tryb zwykle kończy się po 1–3 rundach; przy zasadach skromniejszych trwa wiele rund. Zapas można zmniejszyć w jednym miejscu.
- **Koszt heksa w zasięgu to zawsze 1** (najkrótsza droga po heksach przejezdnych), bo Trzewiki Trapera mogą się pojawić w trakcie tury; rzeka i wzgórze (koszt 2) dają więc tylko fałszywe kontakty.
- **Brama Wydm**: zasięg z bramy liczony jako kula o promieniu `gateReach` + największy budżet wokół osady, która ma Bramę **albo Karczmę** (budynek-rodzic: Bramę można zbudować i użyć w tej samej turze), gdy minęły `gateEvery` rundy od ostatniego skoku.
- **Zasięg strony bez bohatera do ruszenia** (nie ma jej w `turnOrder`) jest pusty; zostaje jej strefa (osady, kopalnie, baza, wichura). Strona bez bohatera nie tworzy grupy, ale jej kontakty łączą grupy innych stron przez nią.
- **Strefa i osady**: do strefy wchodzi też heks bazy strony. Osady (także te, z których można iść dalej) są startami zasięgu z największym budżetem, więc wichura Mroźnego Dworu (promień 3) bywa już objęta zasięgiem osady; zostaje jako zapas i działa, gdy strona nie ma bohatera do ruszenia.
- **Reseed `rng`** nie jest w `startHeroTurn`, tylko w `advanceTurn` (`simEnterGroup`, przy wejściu na początek grupy, także gdy jej pierwszy bohater poległ) oraz w `startSimRound` (grupa 0) i `splitRound` (pozostałe). Skutek ten sam, a nie zależy od tego, czy bohater żyje.
- **Paserka** bez zmian: liczy się w `endRound`, tylko na stanie scalonym, więc gałąź i scalenie nie mogą się tam rozjechać; numer `it{n}` jest unikalny, bo `newItem` w rundzie jednoczesnej nadaje numery `it-r{runda}g{g}-{n}`, a liczba przedmiotów tylko rośnie.
- **Odcisk po scaleniu.** Całe scalenie kończy rundę (`endRound`: dochód, mana, doświadczenie), więc nie wygląda już jak gałąź. `mergeRoundChecked(base, logs, branches)` porównuje każdą gałąź ze stanem scalenia tuż po **ostatniej akcji grupy** zagranej na kopii z `sim.branch = g` (kopia staje na granicy grupy jak gałąź). `branchMismatch(base, branch, merged, g)` dostaje właśnie taki stan jako `merged`. `mergeRound(base, logs)` to to samo bez sprawdzania. Odcisk obejmuje całych bohaterów stron grupy, `factions[f]`, złoto, zasoby i domki, przedmioty, osady i kopalnie stron, niesione kryształy oraz stan `phase/winner`; dodatkowo każdy heks, który gałąź zmieniła (obiekty, skarb, kryształ, osada, kopalnia, chata, odłamki).
  Odcisk ignoruje różnicę „brak wpisu” i `[]` w `kingdom.dwellings` (pierwsza budowa siedziby tworzy tablice dla wszystkich stron naraz).
- **Odrzucona akcja w scaleniu** nie rzuca wyjątku: `mergeRoundChecked` zapisuje rozbieżność i zwraca stan do tego miejsca (rundę kończy wtedy zwykła kolejka).
- **Wygrana w gałęzi g**: `roundReady`/`mergedGroups` biorą grupy do pierwszej gałęzi z `over` włącznie; kolejne grupy nie grają i ich akcje przepadają, tak jak w projekcie. Gdy scalenie takiej rundy nie kończy gry, stan zostaje w środku rundy bez gałęzi (`simAtRoundStart` fałszywe) i gra idzie zwykłą kolejką do końca rundy.
- **Dziennik**: linie trybu są publiczne (`logPublic`, rodzaj `round`): „Tury jednoczesne: …” (tylko gdy tryb faktycznie ruszył), „Koniec tur jednoczesnych: {A} i {B} mogą się spotkać.” (każda nowa para) i „Koniec tur jednoczesnych.” Nie ma ich jeszcze w słowniku EN (etap 4).
- **Eligibility**: oprócz warunków z projektu tryb nie działa w kampanii, treningu i wyprawie. Gdy po pierwszej kontroli wszystkie strony są w jednej grupie, `state.sim` nie powstaje (jest tylko linia końcowa).
- **`replayLog`** zwraca `{ state, branches, logs }`: `state` to stan na początku rundy w toku (prawdziwa gra), `branches` gałęzie z tym, co już zagrano, `logs` ich akcje. Kolejna runda jednoczesna jest rozdzielana od razu po scaleniu, jak zrobi to serwer. Wpis bez gałęzi w rundzie jednoczesnej (i odwrotnie) rzuca wyjątek.
- **Testy** (`tests/simul.test.ts`): 24 gry botów (2–4 strony, prostokąt i trójkąt, `long`/`huge`/`giant`, trzy poziomy zasad, siedem celów gry w różnych rasach z Mroźnym Dworem i Piaskami) przez `splitRound` → gałęzie (kolejność akcji losowana między gałęziami) → `mergeRoundChecked` bez rozbieżności; co czwarta gra jest też odtwarzana przez `replayLog`. Celów `crystals` używają tylko gry dwustronne, a `conquest` i `relic` tylko przy pełnych zasadach (inaczej silnik cicho wraca do `crystals`).


## Decyzje przy wdrożeniu (etap 3, serwer, 2.12.2026)
- **Gdzie.** Repo backendu, commit `fd75c8e` (nie wdrożony i nie wypchnięty: produkcyjny build bierze paczkę silnika 3.6.0 bez `simul.ts`; wdrożenie razem z wydaniem silnika w etapie 5).
- **Stan pokoju** (`room.ts`): `state` to prawdziwa gra (w rundzie jednoczesnej: stan na początku rundy), `branches` i `logs` to gałęzie grup z akcjami; `entries` to dziennik `LoggedAction` w kolejności zagrania. `reopen()` po każdej zmianie prawdziwej gry rozdziela nową rundę jednoczesną (`splitRound`); `apply(action, g)` gra na gałęzi `g`, a gdy `roundReady`, scala (`mergeRoundChecked`).
- **Ruch gracza**: `act()` szuka gałęzi, na której jego miejsce ma teraz ruch (`actors()`); gracz z miejscami w dwóch grupach gra na tej, gdzie ma ruch.
- **Zegary**: jeden zegar botów i jedno oczekiwanie na rozłączonego, ale `advance()` patrzy na wszystkie gałęzie: ruch bota w którejkolwiek ma pierwszeństwo, potem czeka się na pierwszego rozłączonego spośród tych, których jest ruch. Boty różnych grup grają więc po kolei, nie równolegle (przy tempie „szybko” to różnica rzędu ułamka sekundy).
- **Widok**: gracz dostaje gałąź swojej grupy (`stateFor`); zmiana gałęzi idzie tylko do graczy tej grupy, po scaleniu do wszystkich. `RoomView.simWaiting` to nicki ludzi z grup, które jeszcze grają (klient pokaże „Czekamy na: …” tylko, gdy jego gałąź jest skończona: `state.sim.done`), `RoomView.simTurns: false` gdy przełącznik wyłączony.
- **Przełącznik**: `TableConfig.simTurns` (brak = włączone; zapisywane tylko `false`, tylko w Potyczce cyfrowej); `gameSetup` ustawia `rules.simTurns`.
- **Baza**: migracja `ALTER TABLE room_actions ADD COLUMN branch INTEGER` (NULL = prawdziwa gra). Zapisy gier i zgłoszenia mają obok `actions` tablicę `branchOf` (tylko gdy któraś akcja była na gałęzi).
- **Rozbieżność odcisków** trafia do logu błędów i do tabeli `reports` (rodzaj `bug`, kod pokoju, rundę, listę rozbieżności, `setup`, akcje i `branchOf`; `RoomHost.reportProblem`, Reports idzie przez `RoomHub` do `RoomDirectory`). Autor zobaczy ją przy „sprawdź zgłoszenia”.
- **Testy** (`tests/simturns.test.ts`): przełącznik w `parseTable`; Horda gra przed Przymierzem, jej gałąź jest skończona, Przymierze nie dostaje cudzej gałęzi, po jego ruchu scalenie do rundy 2; wyłączony przełącznik daje zwykłą kolejkę; restart w środku rundy odtwarza gałęzie.
