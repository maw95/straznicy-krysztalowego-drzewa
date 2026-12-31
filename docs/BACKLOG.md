# Backlog

Tylko to, co jeszcze **nie jest zrobione**. Zrobione punkty są usuwane: ich ślad zostaje w CHANGELOG.md, historii gita i w opisach zasad (`docs/zasady/ZASADY_CYFROWE.md`, `docs/zasady/NOTATKI_DLA_AGENTA_PLANSZOWKI.md`).
Decyzje autora: `DECYZJE.md`. Mechaniki według poziomów: `docs/zasady/MECHANIKI_I_POZIOMY.md`.

## Jak z tego korzystać (zasady dla Claude'a)

Autor pisze „zrób punkty 1, 2 i 3” (albo „zrób 9–10”, „zrób wszystko z grupy A”), a Claude robi je **sam, bez pytań**, w podanej kolejności, aż skończy. „Zrób wszystko” = po numerach od góry, z pominięciem punktów oznaczonych **kredyty** (patrz niżej) i grupy „Tylko autor”.

**Każdy punkt jest samowystarczalny.** Ma: rozmiar (S ≈ godzina, M ≈ kilka godzin, L ≈ dzień+), zależności, miejsca w kodzie, zakres, **decyzje już podjęte** i warunek ukończenia („Gotowe, gdy”). Numery są stałe (po przeglądzie 16.11.2026 numeracja jest nowa; stare numery z commitów sprzed tej daty już nie obowiązują).

**Co robić, gdy czegoś brakuje w opisie punktu (zamiast pytać):**
1. Zastosuj to, co mówi `docs/zasady/NOTATKI_DLA_AGENTA_PLANSZOWKI.md` (rozstrzyga przy sprzecznościach) i `docs/archiwum/BACKLOG_ARCHIWUM.md` (dawne decyzje).
2. Wybierz najprostszą, odwracalną opcję, zrób i dopisz jedną linię do sekcji 6 „Decyzje podjęte przez Claude'a” na dole (data, punkt, co wybrałeś, jak to zmienić). Autor przeczyta to przy okazji; nie blokuje to pracy.
3. Pytaj (i zatrzymaj tylko ten punkt, resztę rób dalej) wyłącznie wtedy, gdy: trzeba wydać więcej kredytów niż w budżecie (niżej), trzeba coś wypchnąć (push gry robi tylko autor), akcja jest nieodwracalna (usuwanie danych, serwer autora), albo dwa punkty wzajemnie się wykluczają.

**Najpierw lokalnie, 0 CU:** obrazy, ruch i dźwięki powstają na karcie autora (`docs/grafika/POTOK_ANIMACJI.md`); do Scenario dopiero po 3 nieudanych próbach i za zgodą autora.

**Punkty z grafiką i dźwiękiem (oznaczone „kredyty”):** zasób to kredyty Scenario (CU). Claude **nie widzi salda**; autor podaje budżet w poleceniu („zrób 17, mam 300 CU”). Bez podanego budżetu Claude wydaje najwyżej **150 CU na jedno polecenie**. Liczy wydatki sam (ceny w sekcji 5), robi punkty w kolejności i kończy to, co zdąży w budżecie; resztę zostawia z adnotacją „zostało: …” w punkcie. Limit na jednostkę: 100 CU; jedna ponowna próba na zasób (zablokowane zadania też kosztują), potem „nie wyszło” w punkcie i następna jednostka.

**Przy każdym punkcie:**
- `make check` przed commitem; jeden commit na zmianę (punkt może mieć kilka commitów); wpis w CHANGELOG.md pod „W przygotowaniu” (po polsku, zrozumiały dla gracza); **bez pushu gry** (backend: commit, push i `make deploy` wolno).
- Zmiana interfejsu: sprawdź w przeglądarce (`make zrzut` albo skrypt `scripts/browser/`, desktop i telefon), nie tylko w testach jsdom.
- Zmiana liczb lub AI przesuwa `tests/golden.test.ts` i tabele: osobny commit z `-u` i opisem w commicie; tylko gdy zmiana jest zamierzona.
- Każdy zaakceptowany obraz, animacja, dźwięk lub muzyka trafia do repo w tej samej sesji z wpisem w `assets.json`.
- Po skończeniu: usuń punkt z tego pliku (albo zaznacz, co zostało), zagraj `complete.oga`, krótkie podsumowanie po polsku, uwaga, że to dobry moment na `/clear`.

## Stan (30.12.2026)

Ostatnie wydanie: **3.16.0** (28.12.2026). Od tego czasu ponad 160 niewypchniętych commitów (CHANGELOG, „W przygotowaniu”); o wydaniu decyduje autor.
Drabinka poziomów: 0 Spacer, 1 Przygoda, 2 Wyprawa, 3 Osada, 4 Księstwo, 5 Królestwo, 6 Imperium. Dziesięć grywalnych frakcji, 15 kampanii, premiera na Steamie w lipcu 2027.
Planszówka jest zakończona (autor, 30.12.2026). Pomiary, dawne decyzje i historia kredytów: `docs/archiwum/BACKLOG_ARCHIWUM.md`.

## 1. Kolejka prac

Zrobione punkty są usuwane, numery nie są używane ponownie. Zmiana liczb lub AI: `make sim-trudnosc` i `make raport-frakcji`, golden `-u` w **osobnym commicie**. Serwer dzieli silnik: po zmianie reguł lub akcji zsynchronizować po wydaniu.

**132. Interfejs: co zostało z raportu `docs/technika/RESEARCH_UI_UX.md`** (decyzje autora z formularza 30.12.2026 wdrożone; podświetlenia wszystkich wrogów nie robimy, wystarczy Ctrl).
- [ ] 132c (M, D2) Okno przed bitwą: obie strony naprzeciw siebie i ocena zagrożenia samym słowem. Autor prosił o prostsze wyjaśnienie; pytanie w formularzu: `ux-przed-bitwa`.
- [ ] 132k (S, U6) „Zgłoś błąd” tylko w Opcjach w wersji na Steam: przy pracy nad 119b, bez decyzji.

**121. Animacje: co zostało.** Metoda i narzędzia: `docs/grafika/POTOK_ANIMACJI.md`. Moment ciosu ma własny zapis u 109 z 214 postaci, trafienie u 211.
- [ ] 121b (M, 0 CU) Chód: najlepszy wycinek pętli na postać (w pomiarze z 24.12 skok na styku miało 48 ze 162), start od tej samej klatki, prędkość (`WALK_SPEED` = 300, wspólna) dobrana do długości kroku, żeby stopy się nie ślizgały.

**134. Zgłoszenia z gry 31.12.** Decyzje w formularzu; liczby pomiarów są przy pytaniach.
- [ ] 134a (M, 0 CU) Stojące jednostki się ruszają: pilotaż w grze, reszta liczy się w nocy (`docs/WZNOWIENIE.md`).
- [ ] 134d (mało pilne, 0 CU) Muzyka robiona lokalnie tak ładna jak ze Scenario. Dziś lokalny model daje utwory zbyt proste (ocena autora 31.12 przy drugim utworze na bossa); wrócić, gdy wyjdzie lepszy otwarty model albo będzie więcej wolnych nagrań do nauki. Narzędzia: `scripts/muzyka/`.
- [ ] 134c (S, zmienia wyniki, po decyzji `zas-kiedy`) Włączyć gałąź `zasady-po-grach` (osobny folder `../skd-zasady`): strzelec wręcz po ruchu, kret, premia za stanie, mapa bez odciętych pól. Golden jest bez zmian, bo gra zasadami planszówki. Potem odświeżyć poziomy trudności (`make sim-tabele`) i silnik na serwerze.
- [ ] 134e (M, 0 CU) Ciosy wręcz strzelców: 68 postaci, klipy `.tmp/lokalne-wideo/<id>_w2` z planu `.tmp/an5/plan_wrecz.json` (po dwie wersje). Potem wybór klatek (`lokalne.py take`), powrót z kolejki, `pack … --clip atak_wrecz` i obejrzenie w grze.
- [ ] 134f (S, 0 CU) Kopalnia rudy Pustynnego Cesarstwa ma obraz źródła Pyłu: nowy obraz z `.tmp/grafiki/kopalnia_sands/`.
- [ ] 134g (S, zmienia wyniki) Wartownik z Brązu słabszy od Opancerzonego Niedźwiedzia: decyzja `bal-wartownik`.

**133. Nauka bota na grach ludzi** (zlecenie autora 30.12.2026). Zapis partii działa lokalnie i jest gotowy na serwerze; plan gier: `docs/pomiary/PLAN_GIER.md`.
- [ ] 133a (autor) Zagrać gry z planu, najlepiej od góry; potem napisać „przeanalizuj gry”.
- [ ] 133c (M, zmienia wyniki) Po grach: `make gry`, poprawki bota tam, gdzie człowiek wychodzi z bitew wyraźnie taniej, pomiar bota przed i po na tych samych bitwach, golden `-u` w osobnym commicie, potem ponowne strojenie trudności.

**122a. Dzikie światło: więcej jednostek** (prośba autora, „nie na dzisiaj”). Punkt wyjścia: Zdziczały Korzeń, Szarak z Szarości, Odłamkowy Sobowtór, Zabłąkana Latarnia.

**125e. Siła frakcji w celu Artefakt** (zmienia wyniki). Pomiar 27.12, mała próba: Rój wygrywa na Imperium 26–31%, Horda ok. 40%, Umarli jako pierwsi 65%; Przymierze 24.12: 64%. Liczby jednostek prawie na to nie działają, dźwigni szukać na mapie (`scripts/sim/artefakt-wyscig.ts`, `stroj-cel.ts`). Najpierw nowy pomiar na większej próbie.

**119. Wydanie na Steamie: premiera 13–14 lipca 2027.** Plan, progi i źródła: `docs/technika/PLAN_STEAM.md`. Decyzje autora 26.12: przeglądarka jako demo i prywatne repozytorium pełnej gry: tak; ilustrator: nie; cel: pasja, która ma się zwrócić; ok. 5 h tygodniowo na promocję od stycznia do lipca: tak. Zadania:
- *Styczeń, Claude:*
  - [ ] 119a (M) Próbny Electron: gra uruchamia się na Windows i Linuksie, działa nakładka Steam (testowe ID aplikacji).
  - [ ] 119b (L, po decyzji autora) Podział na demo i pełną grę (zawartość: sekcja 5 planu), prywatne repozytorium, publikacja strony i paczki silnika po zmianie.
  - [ ] 119c (S) Porządek praw: wpis „do potwierdzenia” i 8 grafik zastępczych w `assets.json`, autorzy CC BY w grze, kopie regulaminów z datą.
- *Styczeń, autor:*
  - [ ] 119d Konto Steamworks i opłata 100 USD, wywiad podatkowy.
  - [ ] 119e Test z 5–10 osobami spoza rodziny (Claude przygotuje kartkę z pytaniami).
  - [ ] 119f Doradca podatkowy, pytanie do Scenario o muzykę ElevenLabs, nazwa w EUIPO i UPRP.
- *Luty–marzec, Claude:*
  - [ ] 119g (M) Zapisy, kampanie i mapy w plikach oraz chmura Steam.
  - [ ] 119h (M) Logowanie biletem Steam, łączenie z dotychczasowym kontem.
  - [ ] 119i (S) Teksty strony PL i EN, opis użycia AI, zrzuty.
  - [ ] 119j (M) Osiągnięcia (30–40).
  - [ ] 119k (M–L) Pad i Steam Deck.
  - [ ] 119l (S) Nagrania do zwiastuna, po animacjach z punktu 121.
  - [ ] 119m (S) Czat domyślnie wyłączony lub gotowe zwroty, zgłaszanie i blokowanie; polityka prywatności i regulamin.
- *Marzec, autor:* [ ] 119n zwiastun i strona „Wkrótce” zgłoszona do 15.03; [ ] 119o rejestracja na Next Fest do 25.04.
- *Kwiecień–lipiec, Claude:*
  - [ ] 119p (M) Demo na Steam gotowe do 20.04.
  - [ ] 119q (M) Serwer: test obciążenia, większa maszyna, kopie bazy.
  - [ ] 119r (S) Zgłaszanie błędów i awarii z wersji komputerowej.
  - [ ] 119s Pełna gra zgłoszona do 25.06, zamrożenie zmian 5.07, premiera 13–14.07.

## 2. Tylko autor (Claude tego nie bierze)
- **Decyzja o wydaniu** wszystkiego, co czeka od 3.16.0.
- **Treningi I–VII (60):** zagrać i poprawić teksty kroków (najmniej pewne: Imperium). Jeśli gra dalej przytłacza: „Szybki start” w kreatorze.
- **Muzyka (56):** formularz `muz5-*`: drugi utwór bossa i osady Przymierza (lokalne po poprawkach albo Scenario, ok. 60 CU za utwór).
- **Dźwięki:** odsłuch przy okazji grania; co się nie podoba, Claude zrobi od nowa lokalnie.
- Steam: punkty 119d, 119e, 119f, 119n, 119o.

## 2a. Zastępcza grafika do wygenerowania
Reguła: każda zastępcza grafika ma tu dokładny opis (co ma przedstawiać, plik, paleta). **30.12.2026: brak otwartych**; osiem wpisów `"placeholder": true` w `assets.json` to pozostałość do sprawdzenia w 119c.

## 3. Parking (pomysły bez terminu)
- **Tajne ziarno dla ukrytych losowań (21.11, pomysł autora):** pomieszanie id miraży (Piaski) i Sideł (Kompanie) losuje się z `state.rng`, który jest w stanie wysyłanym graczom; kto odtworzy RNG z surowych danych, mógłby zgadnąć ukryte rzeczy. Serwer miałby trzymać osobne, tajne ziarno dla takich losowań. Wymaga zmiany serwera i silnika (dotyczy online), więc na razie zostaje jak jest.
- „Cios od tyłu / z flanki” dla innych jednostek.
- **Kolejne języki** poza PL i EN (nowy plik słownika `src/i18n/<kod>/` i test pokrycia).
- **Capacitor** (opakowanie gry do Google Play i App Store, natywny push o ruchu w PvP): dopiero po PWA, gdy gra jest stabilna i wyważona, a autor chce dotrzeć do graczy przez sklepy. Koszty: Google Play 25 USD jednorazowo, Apple 99 USD rocznie (do iOS Mac albo build w chmurze), recenzje sklepów (polityka prywatności, usuwanie konta), zgodność starszych klientów ze sklepu z serwerem na Fly.io, testy WebGL w WebView. React Native odrzucony (przepisanie UI).

## 4. Balans: zasady
- Każda frakcja wygrywa średnio 47–53% z pozostałymi na każdym poziomie złożoności; kontr nie stroimy (decyzja 2.12). Tabela par: `docs/pomiary/TABELA_FRAKCJI.md`.
- Trudność (wygrane gracza): Łatwy 65–85%, Normalny 45–65%, Trudny 30–45%, Bardzo trudny 15–30%; człowiek liczy się jak bot Normalny (`BOT_PROXY`).
- Pomiar: `make sim-trudnosc`, `make raport-frakcji [F=<id>]`. Symulacje czytają `src/` na bieżąco: nie edytować kodu w trakcie przebiegu.
- Ostatnie pomiary i znane odchylenia: `docs/archiwum/BACKLOG_ARCHIWUM.md`.

## 5. Kredyty Scenario: ceny
Dźwięk 1 CU; obraz Flare `medium` 3 CU (z obrazem odniesienia 4–5), `high` 14; edycja z maską 10; wideo P-Video 2 5 CU za sekundę; muzyka ok. 30 CU za utwór. Zablokowane i nieudane próby też kosztują. Historia wydatków i nauki z niej: `docs/archiwum/BACKLOG_ARCHIWUM.md`.

## 6. Decyzje podjęte przez Claude'a (do akceptacji)
Nowe wpisy z datą i numerem punktu; po akceptacji autora do archiwum.
- 30.12.2026, **karta bohatera (132j):** hełm, broń i buty stoją po lewej stronie postaci, zbroja i tarcza po prawej; liczby są takie jak na początku bitwy (z umiejętnościami, typem i artefaktami), a pełna karta jednostki pokazuje się po najechaniu na postać.
- 30.12.2026, **porządek w `docs/`:** usunięte raporty z nocnych prac i projekty już wdrożone (poziom 3, jednostki poziomu 3, chatki, diagnoza frakcji, szkice instrukcji pięciu frakcji); są w historii gita. Reszta w folderach, spis w `docs/README.md`.
- 30.12.2026, **strojenie:** pomocnicy Roju +2 Życia na Osadzie, Stada +2 na Księstwie, Kompanii +2 na Królestwie. W Kontroli na długich mapach komputer na Udręce ma 1, a w Piekle 4 skarby więcej, bo człowiek wygrywał tam za łatwo (Piekło 21–28%, teraz 13–18%).
