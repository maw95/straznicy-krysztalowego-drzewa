# Backlog

Tylko to, co jeszcze **nie jest zrobione**. Zrobione punkty są usuwane: ich ślad zostaje w CHANGELOG.md, historii gita i w opisach zasad (`ZASADY_CYFROWE.md`, `NOTATKI_DLA_AGENTA_PLANSZOWKI.md`).
Decyzje autora: `DECYZJE.md`. Mechaniki według poziomów: `MECHANIKI_I_POZIOMY.md`.

## Jak z tego korzystać (zasady dla Claude'a)

Autor pisze „zrób punkty 1, 2 i 3” (albo „zrób 9–10”, „zrób wszystko z grupy A”), a Claude robi je **sam, bez pytań**, w podanej kolejności, aż skończy. „Zrób wszystko” = po numerach od góry, z pominięciem punktów oznaczonych **kredyty** (patrz niżej) i grupy „Tylko autor”.

**Każdy punkt jest samowystarczalny.** Ma: rozmiar (S ≈ godzina, M ≈ kilka godzin, L ≈ dzień+), zależności, miejsca w kodzie, zakres, **decyzje już podjęte** i warunek ukończenia („Gotowe, gdy”). Numery są stałe (po przeglądzie 16.11.2026 numeracja jest nowa; stare numery z commitów sprzed tej daty już nie obowiązują).

**Co robić, gdy czegoś brakuje w opisie punktu (zamiast pytać):**
1. Zastosuj to, co mówi `NOTATKI_DLA_AGENTA_PLANSZOWKI.md` (rozstrzyga przy sprzecznościach) i `BACKLOG_ARCHIWUM.md` (dawne decyzje).
2. Wybierz najprostszą, odwracalną opcję, zrób i dopisz jedną linię do sekcji 6 „Decyzje podjęte przez Claude'a” na dole (data, punkt, co wybrałeś, jak to zmienić). Autor przeczyta to przy okazji; nie blokuje to pracy.
3. Pytaj (i zatrzymaj tylko ten punkt, resztę rób dalej) wyłącznie wtedy, gdy: trzeba wydać więcej kredytów niż w budżecie (niżej), trzeba coś wypchnąć (push gry robi tylko autor), akcja jest nieodwracalna (usuwanie danych, serwer autora), albo dwa punkty wzajemnie się wykluczają.

**Najpierw lokalnie, 0 CU:** obrazy, ruch i dźwięki powstają na karcie autora (`docs/POTOK_ANIMACJI.md`); do Scenario dopiero po 3 nieudanych próbach i za zgodą autora.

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
Planszówka jest zakończona (autor, 30.12.2026). Pomiary, dawne decyzje i historia kredytów: `BACKLOG_ARCHIWUM.md`.

## 1. Kolejka prac

Zrobione punkty są usuwane, numery nie są używane ponownie. Zmiana liczb lub AI: `make sim-trudnosc` i `make raport-frakcji`, golden `-u` w **osobnym commicie**. Serwer dzieli silnik: po zmianie reguł lub akcji zsynchronizować po wydaniu.

**132. Interfejs: co zostało z raportu `docs/RESEARCH_UI_UX.md`** (oznaczenia Z, D, U jak w raporcie; przejrzane na zrzutach 30.12.2026). Już w grze: Z1, Z2, Z4, Z5, Z6, Z7, D1, D3 („Zostało”), D6, U1, U3, U4, ramki kafli z Z9. Wszystko 0 CU. Czeka na wybór autora w formularzu (sekcja „Interfejs: decyzje”), chyba że napisano inaczej.
- [ ] 132a (M, Z8 + U2) Osady w panelu mapy jako kafle z obrazkiem i znaczkami „można budować”, „są rekruci”; klik otwiera osadę, przycisk „Wejdź do osady X” znika. Formularz: `ux-osady`.
- [ ] 132b (S, Z9) Zakryte pola mapy o 10–15% ciemniejsze, żeby odkryte wychodziły na pierwszy plan. Formularz: `ux-rewers`.
- [ ] 132c (M, D2) Okno przed bitwą: obie strony naprzeciw siebie i ocena zagrożenia **samym słowem** (decyzja 26.12). Formularz: `ux-przed-bitwa` (kiedy je pokazywać).
- [ ] 132d (S–M, Z12) Kolejka bitwy na desktopie: większe portrety w barwie strony, wyraźny podział rund; telefon bez zmian (decyzja 17.11). Formularz: `ux-kolejka`.
- [ ] 132e (M, D8) Puste boki walki: ostatnie ciosy z dziennika pod kartami jednostek. Formularz: `ux-boki`.
- [ ] 132f (M, D4) Słowa kluczowe (Trucizna, Unieruchomienie, Tarcza…) podkreślone, z dymkiem. Formularz: `ux-slowa`.
- [ ] 132g (M–L, D5 + Z13) Wielkość interfejsu w Opcjach (100 / 115 / 130%) i żaden tekst poniżej 14 px (dziś ok. 58 miejsc na desktopie ma 11–13,5 px). Potrzebne przed Steamem. Formularz: `ux-skala`.
- [ ] 132h (S, Z14) Opcje w działach: Gra, Dźwięk, Wygląd i język, Zapis; skróty klawiszowe osobno. Formularz: `ux-opcje`.
- [ ] 132i (S–M, D7) Zasięg wszystkich wrogów naraz (przełącznik obok Ctrl). Formularz: `ux-zagrozone`.
- [ ] 132j (L, D9) Ekran bohatera: sylwetka z artefaktami, duże statystyki, umiejętności jako medaliony. Formularz: `ux-bohater`.
- [ ] 132k (S, U6) „Zgłoś błąd” tylko w Opcjach w wersji na Steam: przy pracy nad 119b, bez decyzji.

**121. Animacje: co zostało.** Metoda i narzędzia: `docs/POTOK_ANIMACJI.md`. Moment ciosu ma własny zapis u 109 z 214 postaci, trafienie u 211.
- [ ] 121b (M, 0 CU) Chód: najlepszy wycinek pętli na postać (w pomiarze z 24.12 skok na styku miało 48 ze 162), start od tej samej klatki, prędkość (`WALK_SPEED` = 300, wspólna) dobrana do długości kroku, żeby stopy się nie ślizgały.
- [ ] 121e (0 CU) Postacie do poprawy: przejrzane 214 postaci (30.12), 33 postacie w sześciu grupach czeka w formularzu z filmami (`animacje-do-poprawy`, `animacje-kolory`, `animacje-slabe`, `animacje-powrot`, `animacje-smierc`, `animacje-braki`); robimy te, które wskaże autor.

**122a. Dzikie światło: więcej jednostek** (prośba autora, „nie na dzisiaj”). Punkt wyjścia: Zdziczały Korzeń, Szarak z Szarości, Odłamkowy Sobowtór, Zabłąkana Latarnia.

**125e. Siła frakcji w celu Artefakt** (zmienia wyniki). Pomiar 27.12, mała próba: Rój wygrywa na Imperium 26–31%, Horda ok. 40%, Umarli jako pierwsi 65%; Przymierze 24.12: 64%. Liczby jednostek prawie na to nie działają, dźwigni szukać na mapie (`scripts/sim/artefakt-wyscig.ts`, `stroj-cel.ts`). Najpierw nowy pomiar na większej próbie.

**105b. Tabela doświadczenia po strojeniu frakcji** (decyzja autora 27.12: „odśwież po strojeniu”). Gdy strojenie celów Artefakt i Boss (`scripts/sim/stroj-cel.ts`, `TIER_BONUS_DUEL`) będzie zapisane w commicie: `npx tsx scripts/sim/potencjal.ts 10 --write` (ok. 25 min na 8 procesach), testy i pomiar całych partii przed i po (`raport-frakcji.ts 48`), bo zmieni się tempo zdobywania doświadczenia: próbny pomiar 27.12 dał np. Szczurołakowi 8,7 zamiast 2,9. Usunąć wtedy z nagłówka `unitPotential.ts` dopisek o 14 jednostkach. Strojenie liczyło się na starych rozmiarach jednostek (sprzed `881f32c6`).

**119. Wydanie na Steamie: premiera 13–14 lipca 2027.** Plan, progi i źródła: `docs/PLAN_STEAM.md`. Decyzje autora 26.12: przeglądarka jako demo i prywatne repozytorium pełnej gry: tak; ilustrator: nie; cel: pasja, która ma się zwrócić; ok. 5 h tygodniowo na promocję od stycznia do lipca: tak. Zadania:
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
- **Telefon (102, 103, 47):** przejść grę na prawdziwym telefonie (Android i iPhone), sprawdzić instalację PWA; jeśli nie działa: model, przeglądarka, objaw. Kod nie wykazuje już przyczyn.
- **Treningi I–VII (60):** zagrać i poprawić teksty kroków (najmniej pewne: Imperium). Jeśli gra dalej przytłacza: „Szybki start” w kreatorze.
- **Muzyka (56):** odsłuch kandydatów z `docs/MUZYKA_LUKI.md` i decyzja, które momenty dostają własny utwór. Każda frakcja poza Przymierzem ma już 2 utwory.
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
- Każda frakcja wygrywa średnio 47–53% z pozostałymi na każdym poziomie złożoności; kontr nie stroimy (decyzja 2.12). Tabela par: `docs/TABELA_FRAKCJI.md`.
- Trudność (wygrane gracza): Łatwy 65–85%, Normalny 45–65%, Trudny 30–45%, Bardzo trudny 15–30%; człowiek liczy się jak bot Normalny (`BOT_PROXY`).
- Pomiar: `make sim-trudnosc`, `make raport-frakcji [F=<id>]`. Symulacje czytają `src/` na bieżąco: nie edytować kodu w trakcie przebiegu.
- Ostatnie pomiary i znane odchylenia: `BACKLOG_ARCHIWUM.md`, `docs/RAPORT_105_NOC.md`.

## 5. Kredyty Scenario: ceny
Dźwięk 1 CU; obraz Flare `medium` 3 CU (z obrazem odniesienia 4–5), `high` 14; edycja z maską 10; wideo P-Video 2 5 CU za sekundę; muzyka ok. 30 CU za utwór. Zablokowane i nieudane próby też kosztują. Historia wydatków i nauki z niej: `BACKLOG_ARCHIWUM.md`.

## 6. Decyzje podjęte przez Claude'a (do akceptacji)
Nowe wpisy z datą i numerem punktu; po akceptacji autora do archiwum.
- 30.12.2026, **Sroka Złodziejka:** pierwszy cios w bitwie daje 1 zł za każdego wroga (2 zł za bohatera), a okradziony ma −1 A w następnym ataku. Formularz: `sroka`.
- 30.12.2026, **macki Krakena:** znikły z listy jednostek i z opisu walki, ale w bitwie dalej walczą obok Krakena (zasady i balans bez zmian). Formularz: `macki`.
- 30.12.2026, **Król Burzy i Lawowy Ślimak:** liczby na kartach są prawdziwe i zostały; Król jest wyraźnie silniejszy dzięki strzałom i teleportacji. Formularz: `krol-slimak`.
- 30.12.2026, **wygląd:** skrzyżowane deski zamiast „X” w Radzie Osady, znaczniki efektów bez wydrukowanych liczb, poświata jednostki, której jest tura, cyfra poziomu na karcie pomocnika. Formularz: sekcja „Nowe z tej nocy”.
