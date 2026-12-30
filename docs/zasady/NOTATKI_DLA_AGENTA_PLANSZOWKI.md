dodałem do folderu docs nową wersję instrukcji. sporo się pozmieniało w regułach, trochę w contencie. W instrukcji i folderze są też grafiki - traktuj je jak projekt graficzny, chcę żeby wszystkie elementy wyglądały w grze tak samo. W katalogu docs są też obrazy - szablony kart, portrety jednostek i skarbów oraz ikony. wykorzystaj je.przejrzyj to, wprowadź
zmiany w kodzie gry, rozegraj znowu symulacje, ale tym razem dla każdego wariantu - mamy 3 długości gry, 2 tryby (co-op i pvp) i 2 poziomy złożoności rozgrywki (podstawowy i zaawansowany), to daje nam łącznie 18 kombinacji, tak?
chciałbym żebyś przeanalizował wyniki symulacji, zapisał swoje obserwacje i propozycje zmian. upewnij się, że wszystkie jednostki są całkiem zbalansowane względem innych. następnie wdróż te zmiany. powtarzaj tą pętlę symulacja-zapis obserwacji i propozycji zmian-wdrożenie zmian do momentu, aż wygrane świtu
będą stanowić 45-55% wygranych we wszystkich wariantach. nie twórz nowych zasad, tylko modyfikuj obecne, łącznie ze statystykami i lekkimi przeróbkami umiejętności jednostek. jeśli po wielu iteracjach uznasz, że nie da się wprowadzić
balansu 45-55% jedynie lekko zmieniając statystyki i umiejętności, zwiększ próg do 40-60%. na sam koniec napisz do pliku listę wszystkich zmian jakie wprowadziłeś, żeby naprawić balans gry.

# Notatki dla agenta pracującego nad planszówką

Plik prowadzi agent, który pisze **cyfrową wersję** gry (TypeScript, przeglądarka).
Są tu informacje, które mogą się przydać przy dalszej pracy nad wersją papierową,
oraz pytania, na które potrzebuję odpowiedzi projektowej.

Format: dopisuj odpowiedzi pod pytaniami (np. `> Odpowiedź: ...`).
Ja sprawdzam ten plik przy każdej sesji.

Źródła, na których pracuję:
- `docs/zasady/zrodla/Straznicy_Krysztalowego_Drzewa_Specyfikacja_dla_AI.md` (wersja 0.9)
- `docs/zasady/zrodla/Straznicy_Krysztalowego_Drzewa_Instrukcja_ilustrowana_v3.pdf`
- `docs/zasady/zrodla/KONTEKST_DO_NOWEGO_CZATU.md` (nowszy od specyfikacji tam, gdzie się różnią)

**Ten plik jest dokumentacją zasad gry.** Gdy źródła się różnią, obowiązuje to, co zapisano tutaj
(sekcja 0 i decyzje w sekcji 1).

---

## 0. Zasady obowiązujące (decyzje użytkownika z 2026-10-20, po porównaniu z `KONTEKST_DO_NOWEGO_CZATU.md`)

**Wersja domyślna i ułatwienia**
- Gra nie dzieli się już na „wariant prosty” i „zaawansowany”.
- **Pełna (domyślna) gra:**
  - bitwy 3 na 3 na arenie 9×11;
  - zdolności jednostek;
  - skarby;
  - rzut kością −1/0/+1 do obrażeń;
  - poległego bohatera **nie** zastępuje automatycznie rezerwowy.
- **Opcjonalne ułatwienia** można dowolnie łączyć:
  - bez zdolności — wtedy **strażnicy neutralni też nie mają zdolności**. Jeśli to zepsuje balans, poprawimy to później;
  - bez skarbów — na mapie nie ma kafelków skarbów, więc nie ma też Eliksirów Odrodzenia;
  - bez rzutu kością;
  - rezerwowy bohater po śmierci;
  - bitwy na planszy głównej (pojedynek 1 na 1).
- **Liczba graczy: 1–4** (dokument kontekstowy mówi 2–4, ale to nieaktualne). Jeden gracz gra w kooperacji przeciw automatowi zła.

**Mapa**
- **Wyraźny podział:** lewa połowa trójkąta to kafelki Przymierza (zielony rewers), prawa — Hordy (bordowy rewers). Nie ma mieszanego pasa.
  - W rzędach o nieparzystej liczbie heksów jeden heks leży na osi. Takie heksy na przemian należą do jednej i drugiej strony (stała granica zygzakiem, nigdy losowo): rząd 3 od góry — Przymierze, rząd 5 — Horda, rząd 7 — Przymierze itd.
  - Połowy różnią się wielkością najwyżej o 1 heks.
- **Talia Przymierza:** Polana, Las, Most (koszt 1); Rzeka, Wzgórza (koszt 2); przeszkody: Góry, Przepaść.
- **Talia Hordy:** Spalona Ziemia, Jałowa Równina (koszt 1); Mroczne Bagno, Mroczna Jaskinia, Ponure Ruiny (koszt 2); przeszkody: Martwy Gąszcz, Trujące Ciernie.
- **Nazwy:** „Ponure Ruiny” (nie „Jałowe Ruiny”), „Przepaść” (nie „Szczeliny”; plik grafiki nadal nazywa się `gory_szczeliny.png`).
- **Liczba trudnych kafelków nie jest ustalona z góry.** Każdy z 7 typów talii (5 zwykłych + 2 przeszkody) wypada równie często. W praktyce:
  - po stronie Przymierza 2/7 kafelków jest trudnych, a 2/7 to przeszkody;
  - po stronie Hordy 3/7 jest trudnych, a 2/7 to przeszkody.
  - Kafelki skarbów, siedlisk, baz i Drzewa mają koszt 1. Generator odrzuca mapy, na których nie da się dojść do Drzewa lub bazy, a sąsiedzi baz są zawsze przechodni.
- Grafiki Wzgórz i Jałowej Równiny pochodzą z `docs/grafika/kafelki_mapy/wzgorza_jalowe_rowniny.png` (po 4 warianty).

**Arena bitwy** (grafiki `docs/grafika/areny/arena_walki_przymierze.png` i `arena_walki_horda.png`)
- Bitwa toczy się na arenie tej połowy mapy, na której do niej doszło: na ziemiach Przymierza — arena Przymierza, na ziemiach Hordy — arena Hordy.
- Siatka z grafik: 13 kolumn heksów (płaskim bokiem do góry), kolumny po 5–7 pól, razem **85 pól** (dokument mówi „9×11”, ale obowiązuje to, co narysowano). Obie grafiki mają tę samą siatkę.
- **Strefy startowe:** skrajne kolumny (podświetlone na grafikach), po 5 pól. Atakujący ustawia się po lewej, broniący po prawej.
- **Przeszkody** to pola z narysowanymi skałami, ruinami, krzakami i cierniami (po 10 pól na arenę, prawie ten sam układ). Na arenie Przymierza zamiast żółtej mazi z pola obok cierni przeszkodą są skały pod korzeniami. Dokładne pola są w `ARENA_OBSTACLES` w `src/engine/battle.ts`.
  - Do potwierdzenia: czy żółte plamy trucizny na arenie Hordy mają być przeszkodą (teraz tak) i czy wysoka kolumna ruin zajmuje jedno pole (teraz tylko pole u jej podstawy).

**Poziomy gry (2026-10-20):** na ekranie ustawień najpierw wybiera się poziom, a pojedyncze przełączniki są schowane pod „Własny”.
- **Dla dzieci:** pojedynki na planszy, bez zdolności, bez kości (skarby zostają).
- **Normalny:** pełna gra.
- **Trudny** (tylko kooperacja): pełna gra + dodatkowy bohater Hordy.

**Strażnicy (2026-10-20):**
- Statystyki: Cyklop 23/2/2, Gryf 18/3/6, Hydra 21/2/3 — drużyna traci średnio ok. 0,5 pomocnika na walkę (prośba użytkownika).
- **W pojedynku na planszy** strażnik ma 55% Życia, w górę (13 / 10 / 12) — inaczej samotny bohater nie miałby szans. Na kartach w nawiasie.
- **Pokonany strażnik zostawia skarb:** Przymierze dobiera losowy skarb bitewny spoza gry (bez Eliksirów Odrodzenia i Magicznej Mapy). Tylko gdy gra używa skarbów. Rekompensuje straty pomocników, bez niej Świt w PvP spadał do ok. 37–45%.

**Utrudnienie w kooperacji (decyzja użytkownika, 2026-10-20):** domyślnie kooperacja zostaje łatwiejsza. W ustawieniach można włączyć „Dodatkowy bohater Hordy” — automat dostaje o jednego bohatera więcej, niż jest graczy Świtu.

**Strażnicy neutralni** (zdolności bez limitu „raz na bitwę”)
- **Cyklop Błyskotek** jest **strzelcem**. **Miażdżący Głaz:** po każdym ataku (także z bliska) odpycha trafionego przeciwnika o 1 pole, jeśli to możliwe.
  - Kierunek: dalej po linii od Cyklopa przez cel.
  - Nic się nie dzieje, gdy to pole jest poza areną, jest przeszkodą albo jest zajęte.
  - W pojedynku na planszy głównej nie odpycha, bo tam nikt się nie rusza.
- **Gryf Złodziej Skarbów — Łupieżczy Nalot:** po każdym ataku może odlecieć o maks. 4 pola.
- **Hydra z Zatopionych Ruin — Paszcze Otchłani:** każdym atakiem może trafić dwóch sąsiadujących przeciwników.

**Śmierć bohaterów i koniec gry**
- **Ostatni bohaterowie obu frakcji giną w tej samej bitwie** (np. bohater Świtu pada, ale jego pomocnicy kończą walkę): wygrywa frakcja, która wygrała tę bitwę; przy remisie w bitwie — Horda. Wcześniej o wyniku decydowała przypadkowa kolejność sprawdzania w kodzie (zawsze Horda).
- **Kilku wrogich bohaterów na jednym polu:** atakujący walczy z jednym z nich. Jeśli wygra, a na polu nadal stoi wróg, wraca na pole, z którego przyszedł (wcześniej zostawał na wspólnym polu i gra się zawieszała).
- **Rezerwowy bohater w kooperacji** (ułatwienie): automat zła też wprowadza rezerwowego bohatera, bo ma mieć tylu aktywnych bohaterów, ilu jest graczy Świtu (sekcja 10 dokumentu kontekstowego).
- **Liczba graczy w kooperacji: 1–2** (wszyscy grają Przymierzem, a na frakcję przypada najwyżej 2 graczy). PvP: 2–4.
- **Frakcja, której wszyscy bohaterowie polegli, przegrywa** — dotyczy to obu frakcji. Przymierze wygrywa więc także wtedy, gdy zginą wszyscy bohaterowie Hordy.
- **Eliksir Odrodzenia nie działa sam.** Musi go wypić żyjący bohater frakcji. Gdy wszyscy bohaterowie frakcji nie żyją, eliksir w ekwipunku już nie pomoże.

**Skarby**
- **Wielki Eliksir Uzdrowienia:** „Usuwa z wybranej jednostki do 6 punktów obrażeń”.
- **Zwój Magicznej Strzały** (dawniej Magiczny Zwój): 3 obrażenia wybranemu przeciwnikowi.
- **Nasiono Drzewa:** dokument mówi „maks. 3 jednostki”. Strona ma na arenie najwyżej 3 jednostki, więc gra leczy wszystkie żyjące własne jednostki.

---

## 1. Decyzje użytkownika (stan na 2026-10-20)

- **Bitwy:** oba warianty, wybierane w ustawieniach partii.
  - Domyślny jest osobna arena 9×11 (3 na 3).
  - Wariant „na planszy głównej” to według użytkownika **pojedynek 1 na 1**: sami bohaterowie, albo bohater i strażnik kryształu, bez pomocników. Nikt się nie rusza; obowiązują zwykłe zasady ataku, zdolności i skarbów.
  - Zdolności związane z ruchem lub sojusznikami (Szarża Światła, Opiekun, odskoki Pegaza i Gryfa) nic tu nie dają.
- **Złoty Smok:** obowiązuje wersja ze specyfikacji. Ma Słoneczny Blask (wzmocnienie sojuszników) i **nie ma** ataku w linii. Atak w linii ma tylko Czarny Smok.
- **Skarby:** wspólny ekwipunek frakcji, a nie przypisany do bohatera.
- **Statystyki:** obowiązują tabele ze specyfikacji, a nie liczby na ilustracjach kart.
- **Nazwy zdolności** wzięte z ikon w `docs/grafika/ikony/ikony_umiejetnosci.png`:
  - Opiekun Gaju (wcześniej Opiekun);
  - Miażdżący Głaz (Głaz Rozpaczy);
  - Łupieżczy Nalot (Skok z Gniazda);
  - Paszcze Otchłani (Wiele Głów).
- **Magiczny Zwój** nazywa się teraz **Zwój Magicznej Strzały** (efekt bez zmian).
- **Każda jednostka ma jeden typ:** latający, strzelec albo wręcz. Latający nie dostaje dodatkowo ikony mieczy.
- **Ustawienie przed bitwą (decyzja użytkownika):** każda strona ustawia swoje jednostki na dowolnych polach swojej skrajnej kolumny areny; pierwszeństwo ma atakujący (obrońca widzi jego ustawienie). Strażnik neutralny stoi na środku swojej kolumny. To rozstrzyga pytanie nr 9.
- **Kafelki mapy:** aktualne zasady są w sekcji 0. Cyklop i Hydra stoją na kafelkach Hordy, Gryf na kafelku Przymierza. Talie są w `TILE_POOLS` w `src/engine/data.ts`.
- **Neutralnych pomocników na razie nie ma** (wzór karty `neutralny_pomocnik` nieużywany).
- **Gra nie będzie sprzedawana.** W wersji cyfrowej można używać grafik na licencjach niekomercyjnych i GPL.

## 2. Niespójności, które znalazłem między PDF-em a specyfikacją

Specyfikację traktuję jako źródło prawdy. Warto ujednolicić PDF przy kolejnej edycji.

| Element | PDF (ilustracje / tabele) | Specyfikacja |
|---|---|---|
| Nimfa | karta: Ż 4 | Ż 6 |
| Ogr Żelazna Pięść | karta: 10/6/2 | 11/5/2 |
| Cyklop Błyskotek | karta: 18/4/2 | 13/3/2 |
| Gryf Złodziej Skarbów | karta: 14/4/6 | 11/3/6 |
| Hydra z Zatopionych Ruin | karta: 20/3/3 | 15/2/3 |
| Złoty Smok | tabela i str. 5: „latający, obszarowy”, „Smoki mają atak obszarowy” | tylko Słoneczny Blask |
| Ikona Szybkości | but | spec: błyskawica lub klepsydra, **nie** ślady stóp |
| Akcja w bitwie | str. 9: „ruch albo ruch i atak” | ruch do S i opcjonalnie 1 atak (to samo, inaczej sformułowane) |
| Tura przygodowa | ilustracja str. 2: „1. Ruch → 2. 1 akcja → 3. Koniec tury” | brak osobnej „akcji” na mapie |

Nazwa „Nimfa” i „Nimfa Źródeł” występują zamiennie.

## 3. Jak rozstrzygnąłem otwarte kwestie (ustawienia TEST)

Wszystkie poniższe reguły są przełączalne w konfiguracji (`src/engine/types.ts`, `DEFAULT_RULES`).
Jeśli projekt rozstrzygnie je inaczej, wystarczy zmienić ustawienie.

1. **Wejście na pole z wrogim bohaterem** wywołuje bitwę. Atakujący to ten, kto wchodzi. Wejście kosztuje tyle punktów ruchu, ile koszt terenu pola; bitwa nie kończy ruchu (od 2026-10-28, sekcja 10).
2. **Wejście na pole z kryształem pilnowanym przez strażnika** wywołuje bitwę 3 na 1. Zło nie może wchodzić na takie pola.
3. **Dostarczenie kryształu** następuje automatycznie po wejściu na pole Drzewa, jeśli nie stoi tam zły bohater. Jeśli stoi, najpierw jest bitwa.
4. **Rytuał** zaczyna się, gdy na koniec rundy na Drzewie stoją wszyscy żyjący główni bohaterowie zła. Zło wygrywa, jeśli ten stan utrzyma się na koniec następnej rundy, czyli 2 kolejne końce rund.
5. **Rytuał a pościg (DO USTALENIA w spec):** zły bohater, który stoi na Drzewie, nie schodzi z niego, żeby gonić bohaterów (`ritualHold = true`).
6. **Remisy inicjatywy:** przy równej Szybkości pierwszy działa **broniący się** (zmiana przy balansie, sekcja 7; wcześniej tryb rotacyjny).
7. **Ruch w bitwie:** jednostka chodząca może przejść przez pole sojusznika, ale nie wroga. Nie może skończyć ruchu na zajętym polu.
8. **Linia strzału:** blokują ją tylko przeszkody, jednostki nie.
9. **Tarcza Strażnika:** gracz „uzbraja” tarczę na wybranej jednostce, a ta neguje obrażenia z następnego ataku na tę jednostkę. Pozwala to uniknąć pytań w trakcie cudzej tury przy grze na jednym urządzeniu.
10. **Opiekun i Twardogłowy** (reakcje) uruchamiają się automatycznie:
    - Opiekun przejmuje atak, gdy ten zabiłby sąsiedniego sojusznika, a Niedźwiedź go przeżyje;
    - Twardogłowy działa przy pierwszym trafieniu za co najmniej 2 obrażenia.
11. **Ognisty Oddech:** smok atakuje sąsiedniego wroga oraz jednostkę stojącą bezpośrednio za nim w tej samej linii, jeśli to wróg.
12. **Pajęcze Sidła:** cel w odległości do 4 heksów, linia wzroku niewymagana.
13. ~~Zdolności strażników w wariancie bez zdolności~~ — rozstrzygnięte: bez zdolności strażnicy też ich nie mają (sekcja 0).
14. **Wskrzeszony główny bohater** (poza bitwą) pojawia się na polu bohatera, który użył eliksiru, i działa od swojej następnej tury.
15. ~~Automatyczny Eliksir Odrodzenia~~ — usunięte: frakcja bez żyjących bohaterów przegrywa (sekcja 0).
16. **Kryształy** może nieść dowolnie wiele.
17. **AI zła w kooperacji** zna tylko odkryte pola. Zakryte traktuje przy planowaniu jako koszt 1, a po odkryciu aktualizuje trasę.

## 4. Pytania do projektanta

1. Czy jednostki (sojusznicze lub wrogie) mają blokować linię strzału?
2. Kto rzuca Tarczę Strażnika w grze papierowej: obrońca w dowolnym momencie ataku przeciwnika? Czy wersja z „uzbrajaniem” tarczy jest akceptowalna?
3. Czy wejście na pole sąsiadujące z wrogiem (a nie na jego pole) ma wywoływać bitwę? Spec mówi przy AI zła: „jeśli wróg sąsiaduje, rozpoczyna walkę”.
4. Czy zło może zbierać skarby? (Na razie: tak).
5. Ile kryształów może nieść jeden bohater?
6. Czy Ognisty Oddech wymaga, żeby pierwszy cel sąsiadował ze smokiem?
7. Czy Szarża Światła liczy ruch, który zakończył się obok celu (np. 3 heksy, a potem atak)? (Na razie: tak, liczy się dystans przebyty w tej aktywacji).
8. Czy po Rogu Strażników nowy pomocnik może działać w tej samej rundzie?
9. Gdzie stoją jednostki na początku bitwy: dowolnie w skrajnej kolumnie (gracz wybiera), czy w ustalonych rzędach?
10. Czy skrajne kolumny areny mają być wolne od przeszkód? (Tak założyłem).

---

## 5. Wyniki symulacji botów (2026-10-20, 1000 gier na wariant)

Boty to proste heurystyki. Te liczby nie są oceną balansu przy grze ludzi, ale dobrze pokazują trendy.
Kooperacja: 2 bohaterów Przymierza (Złoty Smok i Król Jednorożców) przeciw automatowi zła.
PvP: Prastary Niedźwiedź przeciw Władcy Wilkołaków.
Polecenie do powtórzenia: `npm run sim -- 1000 short coop full` (zamiast `full` można podać ułatwienia, np. `noabilities,notreasures,nodice,replacement`).

**Uwaga:** tabele w sekcjach 5 i 5a są nieaktualne — wyniki po balansie są w sekcji 7. Tabela poniżej pochodzi sprzed zmian z sekcji 0 (stare kafelki, ograniczone zdolności strażników, automatyczny eliksir, Horda bez warunku przegranej). Nowe wyniki są w sekcji 5a.

| Wariant | Wygrane Świtu | Śr. rund | Bitew na grę | Poległych bohaterów Świtu na grę | Całkowita porażka ze strażnikiem | Śr. strata pomocników na walkę ze strażnikiem |
|---|---:|---:|---:|---:|---:|---:|
| krótka · coop · podstawowy | 28.6% | 5.4 | 3.4 | 1.40 | 3.4% | 0.58 |
| krótka · coop · zaawansowany | 54.8% | 5.7 | 3.6 | 0.93 | 0.0% | 0.24 |
| średnia · coop · podstawowy | 19.8% | 8.6 | 4.1 | 1.63 | 2.3% | 0.67 |
| średnia · coop · zaawansowany | 42.7% | 9.0 | 4.5 | 1.24 | 0.0% | 0.28 |
| długa · coop · podstawowy | 16.7% | 12.4 | 3.8 | 1.54 | 2.1% | 0.67 |
| krótka · PvP · podstawowy | 52.4% | 6.2 | 2.4 | 0.39 | 0.0% | 0.89 |
| średnia · PvP · zaawansowany | 36.3% | 9.0 | 2.9 | 0.58 | 0.0% | 0.34 |

Obserwacje:
- **Strażnicy neutralni spełniają założenie z instrukcji** („małe lub średnie wyzwanie, straty 1–2 pomocników, nie rutynowa zagłada”). Całkowita porażka zdarza się w 0–3,4% walk, a śr. strata to 0,2–0,9 pomocnika na walkę.
- **W kooperacji wariant podstawowy jest wyraźnie trudny dla dobra.** Przyczyną najczęściej jest śmierć wszystkich bohaterów w starciach z bohaterami zła. Wariant zaawansowany wyrównuje szanse, głównie dzięki Słonecznemu Blaskowi i zdolnościom pomocników.
- **Limit rund rzadko decyduje (4–13% gier).** Długość partii wyznaczają głównie bitwy.
- **Rytuał przy Drzewie kończy 5–9% gier.**

## 5a. Symulacje po zmianach z sekcji 0 (2026-10-20, 500 gier na wariant, arena)

Kooperacja: 2 bohaterów Przymierza przeciw 2 bohaterom automatu zła. PvP: 1 na 1.

| Wariant | Wygrane Świtu | Śr. rund | Koniec: polegli wszyscy bohaterowie Świtu | Koniec: polegli wszyscy bohaterowie Hordy | Koniec: kryształy | Koniec: rytuał / limit rund |
|---|---:|---:|---:|---:|---:|---:|
| krótka · coop · pełna gra | 42.0% | 3.8 | 279 | 154 | 56 | 11 |
| krótka · coop · bez zdolności | 35.8% | 3.7 | 305 | 134 | 45 | 16 |
| średnia · coop · pełna gra | 31.6% | 5.7 | 315 | 150 | 8 | 27 |
| krótka · PvP · pełna gra | 25.6% | 3.1 | 366 | 118 | 10 | 6 |
| średnia · PvP · pełna gra | 24.2% | 4.2 | 364 | 121 | 0 | 15 |

Obserwacje:
- **Partie kończą się teraz głównie wybiciem bohaterów jednej frakcji, zwykle w 3–6 rundzie.** Kryształy prawie nigdy nie decydują.
  - Przyczyna: każdy gracz prowadzi jednego bohatera. Jedna przegrana bitwa bohaterów (PvP 1 na 1) albo dwie (kooperacja 2 na 2) kończą grę.
  - Wcześniej automatyczny eliksir i brak warunku przegranej Hordy wydłużały partię.
- Balans odłożono na później (decyzja użytkownika). Możliwe dźwignie:
  - ułatwienie „rezerwowy bohater po śmierci”;
  - mniej starć bohaterów (AI zła atakuje każdego sąsiada);
  - silniejsi pomocnicy dobra.

## 6. Dodatkowe pytania po implementacji

11. W kooperacji automat zła zawsze atakuje bohatera dobra, który z nim sąsiaduje. Czy zło powinno też unikać walki, gdy jest wyraźnie słabsze?
12. Czy po wygranej bitwie z bohaterem zła w kooperacji pokonany zły bohater ginie na stałe? (Teraz: tak, tak jak każdy główny bohater.)
13. ~~Wariant walki na planszy głównej~~ — rozstrzygnięte przez użytkownika: pojedynek 1 na 1.
    Uwaga do balansu (symulacje, 500 gier, krótka mapa): w pojedynku bohater ginie w walce ze strażnikiem w ok. 29% walk, a na arenie z pomocnikami w 0–3%. Strażnicy mają 11–15 Ż, a bohaterowie 7–11. Czy strażnicy w tym wariancie powinni mieć osłabione statystyki?
14. Odkryte heksy są wspólne dla wszystkich graczy, tak jak odwrócone kafelki na stole. W PvP na 4 osoby mapa odsłania się więc bardzo szybko, bo czterech bohaterów zwiedza ją jednocześnie. Czy tak ma być, czy każda frakcja powinna widzieć tylko to, co sama odkryła?
15. Skarby są wspólne dla frakcji (decyzja użytkownika). Czy bot-sojusznik może sam użyć wspólnego skarbu, np. Eliksiru Odrodzenia, bez zgody gracza? W teście gracz był tym zaskoczony. Teraz: tak, a gracz dostaje podsumowanie „Od Twojej ostatniej tury”.

## 7. Balans — pętla symulacji (2026-10-20)

Polecenie użytkownika: symulacje wszystkich wariantów, obserwacje, zmiany, powtarzanie, aż Świt wygrywa 45–55% wszędzie (a jeśli się nie da — 40–60%). Bez nowych zasad: tylko statystyki, parametry i lekkie przeróbki zdolności.

### 7.1. Jak mierzyłem
- **72 warianty:** 3 długości mapy × 4 stoły (kooperacja 1 i 2 graczy, PvP 1 na 1 i 2 na 2) × 6 opcji (pełna gra, bez zdolności, bez skarbów, bez kości, rezerwowy bohater, pojedynki na planszy). Bohaterowie losowani w każdej partii.
- `make sim-matrix GAMES=1000` — macierz wariantów z diagnostyką botów i statystykami jednostek (`scripts/sim/matrix.ts`); `scripts/sim/brief.ts <nazwa>` — skrócona tabela.
- `make sim-battles` — turniej jednostek w równych warunkach (`scripts/sim/battles.ts`): każdy bohater Świtu z każdym Hordy (3 na 3 i 1 na 1), drużyny przeciw strażnikom, porównanie pomocników.
- Zmienna `SIM_OVERRIDE` podmienia statystyki i parametry na czas symulacji, bez zmiany gry (`scripts/sim/override.ts`).
- Wszystkie liczby pochodzą z gry **botów**. Przy ludziach balans może wyglądać inaczej.

### 7.2. Błędy botów i silnika znalezione po drodze (naprawione)
1. **Gra się zawieszała**, gdy zwycięzca bitwy zostawał na polu z drugim wrogim bohaterem: nikt nie umiał zaatakować na własnym polu, więc partia stała do limitu rund. Naprawa w silniku (sekcja 0).
2. **Remis „oboje polegli” zawsze wygrywała Horda** przez kolejność sprawdzania w kodzie (ok. 5% partii z jednym bohaterem na stronę). Naprawa w silniku (sekcja 0).
3. **Bot Świtu nigdy nie przerywał rytuału** Hordy przy Drzewie, chyba że niósł kryształ.
4. **Bot Świtu wchodził tuż obok wyraźnie silniejszych wrogów.** Ocena siły (Ż + 2×A bohatera) pomijała pomocników i strzelców. Teraz liczy siłę drużyny (suma Ż × suma A, strzelcy ×1,3) i unika pól w zasięgu silniejszego wroga.
5. **Bot Hordy w PvP grał jak automat z kooperacji**, czyli atakował każdego sąsiada. Teraz osobny bot gracza Hordy wybiera walki, poluje na niosących kryształy, a w innym razie idzie na rytuał.
6. **Boty graczy nie polowały na wrogich bohaterów**, choć wybicie ich też daje zwycięstwo. Teraz polują przy wyraźnej przewadze, a w pojedynkach tylko przy dużej, bo atakujący bije drugi.
7. **Bot Hordy i automat nie używały Eliksiru Odrodzenia na mapie**, a boty nie zbierały celowo skarbów. Teraz robią to tak jak bot Świtu.
8. **Ocena siły nie uwzględniała**, który bohater faktycznie broni pola z kilkoma bohaterami, ani tego, że w pojedynku nie ma pomocników.
9. **Rezerwowy bohater w kooperacji działał tylko dla graczy**: Świt miał 3 „życia”, automat 1 (patrz sekcja 0).

Diagnostyka końcowa (72 000 partii): 0 nielegalnych akcji, 0 zawieszonych gier, 0 bitew przerwanych limitem rund.

### 7.3. Lista zmian balansu
Budżety punktowe zachowane (bohater 18, pomocnik 11). Nie zmieniałem wartości nadrukowanych na znacznikach (−2 S, −1 A, +1 A, +3 S, +4 Ż).

| Jednostka / parametr | Było | Jest | Dlaczego |
|---|---|---|---|
| Król Jednorożców | 7/4/7 | **8/5/5** | ginął od jednego ciosu (12% wygranych z Wilkołakiem) |
| Władca Wilkołaków | 7/5/6 | **8/5/5** | lustro Jednorożca; wcześniej najsilniejszy w bitwach 3 na 3 |
| Czarny Smok | 8/6/3 | **9/5/3** | lustro Złotego Smoka; bez zdolności Horda miała przewagę Ataku |
| Ogr Żelazna Pięść | 11/5/2 | **11/4/3** | wygrywał prawie każdy pojedynek |
| Twardogłowy (Ogr) | ignoruje do 4 obrażeń | **do 2** | razem z Życiem dawał w praktyce 15 Ż |
| Elf Druid | 3/2/4 | **4/1/4** | strzelcy wygrywali ok. 62% bitew, reszta pomocników ok. 44% |
| Goblin Szaman | 4/2/3 | **5/1/3** | jw. |
| Nimfa | 6/1/4 | **5/2/4** | lustro Pająka |
| Pegaz | 3/2/5 | **4/2/4** | ginął w 89% bitew |
| Pająk Jaskiniowy | 5/2/4 | **6/2/3** | wyrównanie po osłabieniu Goblina |
| Nietoperz Cienia | 3/1/6 | **4/2/4** | ginął w 90% bitew, prawie bez obrażeń |
| Nocna Zasadzka | +2 obrażenia | **+3** | jw. |
| Cyklop Błyskotek | 13/3/2 | **15/2/2** | zabijał kruchych pomocników jednym strzałem; przy jednym bohaterze śmierć u strażnika kończy grę |
| Gryf Złodziej Skarbów | 11/3/6 | **9/3/6** | w pojedynkach na planszy wygrywał ok. 45% |
| Hydra z Zatopionych Ruin | 15/2/3 | **13/2/3** | jw. |
| Remis inicjatywy | rotacyjnie | **obrońca pierwszy** | Horda prawie zawsze atakuje (automat), co dawało jej przewagę |
| Mapa średnia — skarby | 2 Eliksiry + 2 inne | **1 Eliksir + 3 inne** | wskrzeszanie na mapie mocno faworyzowało grę dwoma bohaterami |

Sprawdzone i odrzucone:
- Klątwa −2 A — wartość jest nadrukowana na znaczniku;
- rytuał 3 rundy — sprzeczne z „jedną pełną rundą” z dokumentu;
- każda jednostka Hordy słabsza o 1 punkt (propozycja użytkownika) — Świt średnio 66%, w kooperacji do 83%;
- Nietoperz 5/2/3 — sam się wyrównuje, ale przechyla całą Hordę;
- tryb rotacyjny inicjatywy — pogarsza PvP.

Liczby zdolności są teraz w tabeli `ABILITY` w `src/engine/data.ts`, a teksty kart biorą je stamtąd.

### 7.4. Wynik końcowy (1000 partii na wariant, % wygranych Świtu; `+` powyżej 55, `-` poniżej 45)

```
                   full noabilit notreasu   nodice replacem    board
short·coop1         59+      60+      55       64+      50       50 
short·coop2         64+      65+      52       70+      62+      60+
short·pvp1          50       50       41-      47       45       42-
short·pvp2          51       52       41-      53       48       41-
medium·coop1        56+      56+      55       60+      41-      46 
medium·coop2        55       57+      51       59+      52       50 
medium·pvp1         41-      40-      40-      39-      28-      36-
medium·pvp2         42-      47       35-      46       40-      32-
long·coop1          61+      57+      49       59+      45-      47 
long·coop2          58+      61+      47       62+      57+      54 
long·pvp1           39-      40-      38-      40-      27-      31-
long·pvp2           45-      47       37-      47       40-      28-
w przedziale 0.45–0.55: 26/72 · min 26.8 · max 69.5 · średnio 48.5
```

Na starcie (te same 72 warianty): 5/72 w 45–55%, 20/72 w 40–60%, średnio 36%. Teraz: **26/72 w 45–55%, 51/72 w 40–60%**, średnio 48,5%.

Turniej jednostek (500 bitew na parę):
- bitwy 3 na 3 — Świt 52%, pary bohaterów 41–66%;
- pomocnicy 47–57%, poza Nietoperzem (39%; mocniejsze wersje przechylały całą Hordę);
- strażnicy przegrywają z drużyną w 99–100% i zabierają średnio 0–0,6 pomocnika.

### 7.5. Czego nie da się osiągnąć samymi statystykami — do decyzji
Celu 45–55% (ani 40–60%) nie osiągnąłem we wszystkich wariantach. Pozostałe odstępstwa mają przyczyny w zasadach, nie w liczbach:
1. **Kooperacja jest o ok. 12–15 punktów łatwiejsza niż PvP.** Sprawdziłem to wprost: gdy w kooperacji Hordą gra bot z PvP, wyniki spadają do poziomu PvP. Automat zła z zasad (zawsze atakuje sąsiada, idzie do najbliższego celu) atakuje także w przegranych sytuacjach. Każda zmiana statystyk przesuwa kooperację i PvP razem.
   *Propozycje:* automat atakuje tylko wtedy, gdy nie jest wyraźnie słabszy; albo w kooperacji Horda ma o jednego bohatera więcej; albo przyjmujemy, że kooperacja (gra przeciw komputerowi) jest łatwiejsza.
2. **PvP z rezerwowym bohaterem (27–48%).** Rezerwowy bohater Świtu startuje w bazie, a samotny bohater Hordy w tym czasie kończy rytuał przy Drzewie (rytuał rozstrzyga ok. 40% partii).
   *Propozycje:* rezerwowy bohater wchodzi przy Drzewie albo śmierć bohatera Świtu nie pozwala zacząć rytuału w tej samej rundzie.
3. **Pojedynki na planszy w PvP (28–42%).** W pojedynku działają 2 zdolności Hordy (Zew Krwi, Twardogłowy) i tylko 1 Świtu (Słoneczny Blask): Szarża Światła wymaga ruchu, a Opiekun Gaju sojusznika.
   *Propozycja:* w pojedynku Szarża Światła działa przy pierwszym ataku, a Opiekun Gaju raz na bitwę zmniejsza obrażenia Niedźwiedzia o 2.
4. **Strażnicy są teraz łatwi.** To cena za mniejszy rozrzut: w grze jednym bohaterem każda śmierć przy strażniku kończy partię. Jeśli mają zabierać 1–2 pomocników, trzeba ich wzmocnić i pogodzić się z niższym wynikiem Świtu w grach jednym bohaterem.

### 7.6. Po decyzjach użytkownika (2026-10-20)
Wprowadzone: opcja „Dodatkowy bohater Hordy” (kooperacja), zdolności Świtu w pojedynkach (sekcja 0), strażnicy +1 Życia (Cyklop 16/2/2, Gryf 10/3/6, Hydra 13→14/2/3).

1000 partii na wariant (kolumna `extraevi` = kooperacja z dodatkowym bohaterem Hordy):

```
                   full noabilit notreasu   nodice replacem    board extraevi
short·coop1         59+      60+      57+      64+      49       60+      41-
short·coop2         64+      66+      53       66+      61+      71+      56+
short·pvp1          49       51       42-      46       44-      51          
short·pvp2          50       52       42-      51       48       54          
medium·coop1        56+      56+      55       60+      40-      54       34-
medium·coop2        53       57+      51       56+      50       65+      48 
medium·pvp1         40-      40-      40-      39-      27-      45-         
medium·pvp2         41-      46       35-      43-      38-      46          
long·coop1          61+      56+      50       59+      44-      55       39-
long·coop2          58+      60+      45-      59+      55+      68+      51 
long·pvp1           38-      40-      39-      38-      25-      37-         
long·pvp2           44-      47       36-      45-      40-      41-         
w przedziale 0.45–0.55: 23/78 · min 25.4 · max 70.5 · średnio 49.3
```

- Dla 72 wariantów bazowych: 21/72 w 45–55%, 45/72 w 40–60%, średnio 49,7% (wcześniej 26, 51, 48,5%).
- **Dodatkowy bohater Hordy:** kooperacja 2 graczy wychodzi zbalansowana (48–56%), dla 1 gracza jest trudna (34–41%).
- **Pojedynki:** PvP poprawiło się (37–54% zamiast 28–42%), ale kooperacja na planszy stała się za łatwa (54–71%). Przewaga obrońcy w pojedynku jest duża: atakujący wygrywa tylko ok. 30%.
- **Strażnicy +1 Życia:** prawie bez wpływu — nadal przegrywają z drużyną w ~99% walk i zabierają 0–0,6 pomocnika.
- **Rezerwowy bohater w PvP 1 na 1:** 25–44% (rytuał kończy 19–46% partii; bez tej opcji partię rozstrzyga zwykle jedna bitwa bohaterów).

### 7.7. Poziomy gry i wzmocnieni strażnicy (2026-10-20)
Zmiany: cofnięte efekty zdolności w pojedynkach; strażnicy z większym Życiem, połową Życia w pojedynku i skarbem po pokonaniu; poziomy gry; bot Świtu nie idzie do strażnika z jednym pomocnikiem przed połową rund.

1000 partii na wariant (kolumny `kids` i `hard` to gotowe poziomy):

```
                   full noabilit notreasu   nodice replacem    board     kids     hard
short·coop1         65+      61+      54       68+      51       53       69+      43-
short·coop2         66+      68+      50       68+      63+      64+      80+      56+
short·pvp1          52       50       39-      50       44-      51       62+         
short·pvp2          54       56+      36-      52       51       47       60+         
medium·coop1        61+      57+      48       63+      44-      53       67+      38-
medium·coop2        59+      59+      42-      57+      56+      56+      75+      50 
medium·pvp1         43-      43-      39-      43-      28-      43-      57+         
medium·pvp2         47       50       35-      44-      42-      41-      50          
long·coop1          63+      56+      47       63+      49       53       63+      39-
long·coop2          64+      63+      46       60+      61+      57+      74+      53 
long·pvp1           43-      43-      38-      40-      26-      39-      49          
long·pvp2           49       49       35-      48       44-      34-      45-         
w przedziale 0.45–0.55: 27/90 · min 25.6 · max 80.2 · średnio 51.8
```

- **Normalny:** kooperacja 59–66% (celowo łatwiejsza — decyzja użytkownika), PvP 43–54%.
- **Dla dzieci:** kooperacja 63–80% (łatwo, o to chodzi), PvP 45–62%.
- **Trudny:** 38–56% — wyzwanie, zwłaszcza dla jednego gracza.
- Odstają tylko pojedyncze przełączniki z „Własnego” w PvP (bez skarbów 35–39%, rezerwowy bohater 26–51%) — opisane w instrukcji.
- Instrukcja dla graczy: `docs/zasady/INSTRUKCJA.md`.

### 7.8. Limity rund 8 / 12 / 16 (2026-10-21, decyzja użytkownika)

Długość partii z limitem podniesionym do 100 (400 gier na wariant, poziomy Normalny / Dla dzieci / Trudny):

| Mapa | Tryb | Mediana | 90% | 95% | 99% |
|---|---|---:|---:|---:|---:|
| Krótka | kooperacja | 3 | 5 | 6 | 7 |
| Krótka | PvP | 4 | 6 | 7 | 9 |
| Średnia | kooperacja | 5 | 8 | 9 | 11 |
| Średnia | PvP | 6 | 9 | 10 | 13 |
| Długa | kooperacja | 7 | 12 | 13 | 15 |
| Długa | PvP | 9 | 14 | 15 | 18 |

- Stare limity 12 / 20 / 30 rozstrzygały ok. 0,1–0,3% partii, czyli praktycznie nigdy.
- Nowe limity 8 / 12 / 16 zmieniają wygrane Świtu o ≤ 1 pp. Limit rozstrzyga 0–0,2% partii w kooperacji, 0,5–3% w PvP i do 4% w PvP dla dzieci.

### 7.9. Kryształ poległego nosiciela i bardzo długa mapa (2026-10-21, decyzje użytkownika)

- **Bezpański kryształ pod bohaterem:** wolny kryształ na polu, na którym stoi żyjący bohater Przymierza, trafia do niego od razu, bez ruchu (sprawdzane po każdej akcji w `applyAction`, testy w `tests/rules.test.ts`).
- **Bot (zawieszone partie PvP):** w ostatniej ćwierci rund Świt przyjmuje każdą walkę. Zawieszonych partii przy limicie 100: 0/4800 (wcześniej 24).
- **Bardzo długa mapa** (`veryLong`): 14 rzędów (105 pól), 3 kryształy (więcej strażników nie ma), 3 Eliksiry Odrodzenia + 5 innych skarbów, limit 20 rund (decyzja użytkownika; pierwsza wersja: 2 + 6, limit 22).
  - Naturalna długość (limit 100): kooperacja mediana 10 / p90 16 / p95 18 / p99 23; PvP 13 / 19 / 21 / 24.
  - Wygrane Świtu (400 gier) w porównaniu z długą mapą: kooperacja Normalny 55–58% (długa 64–66%), Dla dzieci 62–74%, Trudny 35–48%; PvP Normalny 42–44% (46–48%), Dla dzieci 39% (46–49%). Limit rozstrzyga 0–3,5% partii.
  - Pierwsza wersja: Świt słabszy niż na długiej mapie, bo dłużej nosi kryształy.
  - Po zmianie na 3 + 5 i limit 20 (400 gier): kooperacja Normalny 57–62%, Dla dzieci 59–74%, Trudny 39–54%; PvP Normalny 41–46%, Dla dzieci 37–41%. Limit rozstrzyga 1–6,5% partii (najwięcej w PvP 1 na 1). Zawieszonych partii: 0.
- **Areny: 7 przeszkód** (decyzja użytkownika): 2 szerokie na parach pól + 5 pojedynczych, 9 pól zamiast 10 (usunięte pole (8, 14) na obu arenach). Wpływ na wygrane Świtu: ±3 pp na pozostałych mapach.
- **Minimum obrażeń zostaje 0** (decyzja użytkownika z 2026-10-21): Atak 1 z rzutem −1 nie zadaje obrażeń. Zasady „co najmniej 1” nie wprowadzamy. Dziennik bitwy pokazuje każdy rzut kością.

### 7.10. Rezerwowy bohater i „Same Eliksiry Odrodzenia” (2026-10-21, decyzje użytkownika)

- **Rezerwowy bohater** wkracza na najbliższe wolne pole od miejsca śmierci poprzednika (wolne = przejezdne, bez wrogiego bohatera i strzeżonego kryształu). Przy kilku polach wybiera gracz na początku tury (`HeroState.entering`, ruch `enter` bez kosztu); bot wybiera pole najbliżej Drzewa.
  - Wcześniej (start w bazie, limity 8/12/16/20) Świt w 1 bohaterze wygrywał 3–39%. Teraz (300 gier): koop 1 gracz 41–45%, koop 2 graczy 53–65%, PvP 1 na 1 26–36%, PvP 2 na 2 41–50%. W PvP 1 na 1 Horda nadal wygrywa często rytuałem (22–26% partii).
- **„Bez skarbów” → „Same Eliksiry Odrodzenia”:** 1 / 2 / 3 / 4 eliksiry na mapie (`onlyResurrections`), strażnik nic nie zostawia. Świt (300 gier): koop 57–65%, PvP 41–56% (wcześniej bez skarbów: koop 40–54%, PvP 30–39%).

### 7.11. Wyrównanie bohaterów zdolnościami (2026-10-21)

- **Statystyki zostają lustrzane i w budżecie 18 / 11.** Próby zmian statystyk (także w ramach budżetu) psuły poziom Dla dzieci i „bez zdolności”, gdzie liczą się same liczby (np. Wilkołak z S 5 przeciw bohaterom z S 4 wygrywał 79% pojedynków). Użytkownik zgodził się najpierw złamać budżet, ale po tym pomiarze wróciłem do budżetu i balansu samymi zdolnościami (w poziomach bez zdolności nic się nie zmienia).
- **Zmiany:**
  - Opiekun Gaju (Niedźwiedź): przejmuje śmiertelny cios wymierzony w sąsiedniego sojusznika **albo w siebie** i ignoruje z niego 3 obrażenia (raz na bitwę).
  - Słoneczny Blask (Złoty Smok): drużyna +1 A do następnego ataku, **sam Smok +3 A**.
  - Szarża Światła (Jednorożec): od **4** pól rozbiegu (było 3).
- **Wynik (PvP, Normalny, 400 gier na wariant):** strona bohatera wygrywa: Niedźwiedź 48%, Złoty Smok 48%, Jednorożec 58%, Czarny Smok 47%, Ogr 48%, Wilkołak 50% (wcześniej 40–59%). Jednorożec bez Szarży nadal ma ok. 56% — jego siła to zestaw 8/5/5 i sposób gry botów.
- **Skutek uboczny:** Świt jako całość jest mocniejszy — kooperacja Normalny 59–75% (łatwiej niż wcześniej), PvP 1 na 1 nadal 40–57% (najsłabiej na bardzo długiej mapie). Próby wyrównania 1 na 1 na dużych mapach bez efektu: +1 Eliksir Odrodzenia, rytuał 3 rundy, 2 kryształy zamiast 3.

### 7.12. Jeden bohater na polu, automat według instrukcji (2026-10-21, decyzje użytkownika)

- **Jeden bohater na polu**; wyjątek: własna baza (start). Na pole sojusznika nie można wejść ani przez nie przejść. Przy kilku obrońcach w bazie walczy ten z największą liczbą Życia.
- **Rytuał:** jeden bohater Hordy na Drzewie, pozostali żyjący na polach obok (`ritualFormed`, `ritualSpot`).
- **Wskrzeszenie na mapie:** wskrzeszony staje na wybranym wolnym polu obok pijącego (`reviveSpots`, `useMapItem.targets[0]`).
- **Automat (kooperacja) i strażnicy w bitwie** grają według instrukcji (`battleAi.ts`, `rulebookAction`): zdolności od razu; bohater/strażnik bije bohatera, inaczej pomocnika z najmniejszym Życiem; pomocnik automatu bije najpierw pomocników; bez celu — do najbliższego wroga. W rywalizacji strażnikiem przy stole kieruje gracz Hordy; w grze jednoosobowej — ten sam gracz.
- **Wynik (300 gier):** kooperacja łatwiejsza (Normalny 67–77%, Trudny 49–73%), PvP Normalny 41–61%. Zero zawieszonych partii i niedozwolonych ruchów.
- **Zawartość pudełka** (max potrzeb — bardzo długa mapa, bitwa 3 na 3): 50 + 49 kafelków terenu, 16 kafelków skarbów (8 + 8), 3 siedliska, Drzewo, 2 bazy, 2 areny, 15 kart i 15 figurek, 18 kart skarbów (4 Eliksiry + 14), 3 kryształy, tor rund + znacznik, kość; znaczniki: zob. rozdział 11 (krople dwustronne 6 × 1/2 i 10 × 3/5, zużyta zdolność 6, Wzmocnienie Ataku 6, +3 Ataku 1, Żywotność 1, Ochrona 1, pozostałe po 1).

### 7.13. Wygrana tylko kryształami, 3 punkty ruchu, nowe boty (2026-10-21, decyzje użytkownika)

- **Przymierze wygrywa tylko kryształami.** Pokonanie wszystkich bohaterów Hordy nie kończy gry. Horda wygrywa limitem rund, wybiciem Przymierza albo rytuałem.
- **3 punkty ruchu** (było 2), limity rund bez zmian (8 / 12 / 16 / 20).
- **Kryształy:** 2 przy jednym bohaterze Przymierza, 3 przy dwóch (`crystalsFor`), na każdej mapie.
- **Bot Przymierza (gracz):** wyprawy po kilka kryształów — z kryształem dalej zwiedza i zbiera, do Drzewa wraca, gdy niesie wszystkie brakujące albo gdy kończy się czas (liczy rundy powrotu); kryształy przed skarbami (skarb tylko ≤ 2 pola); strażnik już z 1 pomocnikiem; Hordę atakuje tylko obok siebie (gdy wyraźnie silniejszy) albo żeby przerwać rytuał; dwóch bohaterów dzieli się kryształami i obszarami zwiedzania; zwiedza w stronę połowy mapy z nieznalezionymi siedliskami; bez kryształu nie stoi na Drzewie ani obok, gdy sojusznik niesie kryształ.
- **Bot Hordy (gracz w PvP):** gdy Przymierze niesie kryształ — trzyma Drzewo (blokuje oddanie), dochodzi do niego pierwszy albo przechwytuje nosiciela.
- **Wynik (200 gier, Normalny):** koop 1 gracz 45–67%, koop 2 graczy 40–55%, PvP 1 na 1 24–48%, PvP 2 na 2 26–41%. Słabe miejsce: PvP na długich mapach — rytuał samotnego bohatera Hordy (do 37% partii na bardzo długiej mapie 1 na 1).

### 7.14. Rytuał 3 rundy, boty liczą czas (2026-10-21)

- **Rytuał trwa 3 rundy** na każdej mapie (`ritualRounds: 3`).
- **Bot Przymierza pilnuje Drzewa z zegarem:** bohater najbliżej Drzewa (także nosiciel) liczy, ile punktów ruchu zostało, zanim Horda dojdzie i utrzyma rytuał. Dopóki zdąży wrócić z zapasem jednej tury, zwiedza i zbiera po drodze; bez zapasu idzie prosto do Drzewa.
- **Nie atakuje bez wyraźnej przewagi** (obrońca uderza pierwszy: z symulacji obrońca wygrywa ok. 2/3 walk przy równych siłach). Wcześniej ścieżki przechodziły przez wroga już przy stosunku sił 0,9.
- **Rytuał przerywa sojusznik bez kryształu**, jeśli zdąży (nosiciel straciłby kryształy).
- **W PvP nosiciel nie atakuje Hordy siedzącej na Drzewie**, dopóki nie ma rytuału ani presji czasu. W koop nie czeka, bo automat z Drzewa nie schodzi.
- **Kryształy oddaje od razu**, gdy Drzewo jest w zasięgu tej tury.
- **Skarby:** do 4 pól objazdu, także podczas zwiedzania (wcześniej tylko gdy znał położenie kryształu).
- **Sprawdzone i odrzucone** (bez efektu albo gorzej):
  - omijanie zasięgu silniejszych wrogów i niekończenie tury w ich zasięgu;
  - trzymanie Drzewa, gdy Horda jest blisko.
- **Wynik (1000 gier, Normalny, pełne zasady, porównanie z tymi samymi ziarnami):**
  - zmiana od −3 do +3 pkt proc.;
  - rytuał na bardzo długiej mapie 1 na 1: 20% → 14%;
  - koop 1 gracz 39–62%, koop 2 graczy 40–56%, PvP 1 na 1 26–46%, PvP 2 na 2 26–43%.
  - Wyniki dla 200 gier były mylące (szum ±3,5 pkt).
- **Wnioski strukturalne:**
  - przewaga obrońcy;
  - Horda nic nie traci, atakując (śmierć jej bohaterów nie daje Przymierzu wygranej);
  - w 1 na 1 samotny bohater Hordy na Drzewie od razu tworzy rytuał.

### 7.15. Balans bez remisów — dziennik prac (2026-10-21, w toku)

**Założenia użytkownika:**
- ten sam odsetek wygranych na danym poziomie niezależnie od mapy i stołu;
- kryształy zostają;
- bez nowych zasad;
- remisy Szybkości mają być rzadkie;
- Przymierze może mieć trochę więcej punktów.

**Cele, które przyjąłem:** Normalny ok. 50%, Dzieci ok. 70%, Trudny ok. 35% (±5).

**Symulacje:** `scripts/sim/matrix.ts` domyślnie liczy tylko poziomy (Dzieci = `kids`, Normalny = `full`, Trudny = `hard`), 40 wariantów. 200 gier to ok. 1,5 minuty, 300 gier ok. 2 minuty. Filtr jest wyrażeniem regularnym. `SIM_ALL=1` dodaje opcje testowe.

**Ustalenia:**
- **Remis dla obrońcy był ukrytym bonusem Przymierza.** To Horda zwykle atakuje, więc remis wygrywa broniące się Przymierze. Usunięcie remisów (parzysta Szybkość u Przymierza, nieparzysta u Hordy) przesuwa wyniki o −20 do +25 pkt, zależnie od tego, kto jest szybszy.
- **Kooperacja jest bardzo czuła na statystyki.** Każde +1 Szybkości bohatera Przymierza (−1 Życia) daje +5–10 pkt w koop.
- **Różnica koop/PvP bierze się z AI bitewnego.** Automat walczy według instrukcji (prosto), Horda w PvP ma pełne AI. W pojedynkach na planszy (Dzieci) tej różnicy nie ma.
- **Strażnicy są niegroźni:** Przymierze wygrywa z nimi w 97–100% walk.
- **Eliksir odrodzenia nie pomaga przy jednym bohaterze Przymierza.** Jego śmierć od razu kończy grę, więc więcej eliksirów pomaga tylko stołom z 2 bohaterami (i pomocnikom). Horda też zbiera eliksiry.
- **Błąd bota (naprawiony):** gdy następne pole kosztowało więcej niż zostało punktów, bot zawracał i krążył między dwoma polami. Teraz kończy turę. To dało do +8 pkt na dużych mapach.
- **Duże mapy:** siedliska są losowo rozrzucone po połowie mapy, więc na bardzo długiej mapie część gier kończy się limitem przed znalezieniem ostatniego strażnika.
- **Rezerwowy bohater Hordy** (`rules.hordeReserve`, w kodzie, domyślnie wyłączony): w koop ~0 do −10 pkt, w Dzieci ok. −10 pkt.
- **Prostsza zasada celu automatu** („każda jednostka atakuje wroga z najmniejszym Życiem”) obniża koop o 10–20 pkt i dotyczy też strażników. Eksperyment: zmienna `RB_MODE` w `battleAi.ts`, do usunięcia albo wdrożenia.
- **Oba poziomy z tymi samymi ziarnami (300 gier):**

  | Poziom | Obecne zasady (z poprawionym botem) | Propozycja F1 |
  |---|---|---|
  | Dzieci | 34–79%, średnio 61% | 62–87%, średnio 74% |
  | Normalny | 25–63%, średnio 45% | 37–64%, średnio 52% |
  | Trudny | 32–48%, średnio 43% | 21–39%, średnio 33% |

  Konfiguracja: `.tmp/F1.json`.
- **Propozycja F1:**
  - **Statystyki bez remisów:** Przymierze ma parzystą Szybkość, Horda nieparzystą.
    - Złoty Smok 9/5/4, Jednorożec 8/5/6, Niedźwiedź 11/4/4 (+1 S każdy, +1 punkt budżetu);
    - Czarny Smok 7/5/5, Ogr 9/4/5 (+2 S, −2 Ż);
    - Nietoperz 5/2/3 (−1 S, +1 Ż);
    - pozostali bez zmian.
    - Remis zostaje tylko Jednorożec–Gryf (6).
  - **Automat i strażnicy:** każda jednostka atakuje wroga z najmniejszym Życiem (`automatonTarget: 'weakest'`).
  - **Koop:** automat gra co najmniej 2 bohaterami (`minEvilHeroes: 2`).
  - **Limity rund:** 8 / 12 / 18 / 24.
  - **Dzieci:** dodatkowo bohater rezerwowy (`heroReplacement`) i brak rytuału.
  - **Trudny:** dodatkowy bohater automatu jak dotąd, a do tego +2 Życia dla każdej jednostki automatu (`automatonHp: 2`).
- **Odrzucone albo słabe:**
  - **rezerwowy bohater Hordy:** −3 do −5 pkt dla Przymierza, nie wyrównuje map;
  - **dłuższy rytuał na dużych mapach (`ritualExtra`):** prawie bez efektu, bo Przymierze i tak przegrywa walkę o Drzewo;
  - **+1 punkt ruchu na dużych mapach (`moveExtra`):** działa jak 2–4 rundy limitu więcej;
  - **więcej eliksirów:** nie działa przy jednym bohaterze, a Horda też je zbiera;
  - **bohater rezerwowy na poziomie Normalnym:** Horda też dostaje rezerwy, więc w PvP jest gorzej.
- **Nowe parametry silnika:** `hordeReserve`, `minEvilHeroes`, `automatonHp`, `automatonTarget`, `roundLimitDelta`, `MapVariant.ritualExtra/moveExtra`, `LEVEL_RULES`. Wszystkie są domyślnie wyłączone, więc gra ma dotychczasowe zasady, dopóki użytkownik nie zdecyduje.
- **Strukturalnie zostaje:**
  - PvP na dużych mapach ok. 37–38% (samotny nosiciel jest ścigany, a w 1 na 1 dochodzi rytuał);
  - koop 2 graczy ok. 62% wobec 1 gracza ok. 50% (różna liczba kryształów).
- **Skarby na start (pomysł użytkownika, `MapVariant.startTreasures`):** Przymierze zaczyna grę z kilkoma skarbami w ręku. Skarby bitewne bardzo mocno ograniczają zgony, także przy jednym bohaterze. Eliksir też pomaga samotnemu bohaterowi, bo wskrzesza pomocników.
  - 2 skarby na długiej i 4 na bardzo długiej (F2) to za dużo: Normalny 48–81%, duże mapy łatwiejsze od małych.
  - **Wybrane (F3):** długa 1 skarb (nie eliksir), bardzo długa 2 skarby (1 eliksir + 1 inny).
  - Normalny 46–76%, średnio 56%. Średnie wierszy (krótka/średnia/długa/bardzo długa): 57,5 / 55 / 54 / 58%, czyli wynik nie zależy już od mapy.
  - Trudny 27–51%, średnio 36%; Dzieci bez zmian (74%).
  - Konfiguracja: `.tmp/F3.json`.
  - Zostaje różnica stołów: koop 2 graczy ok. +10 pkt na każdej mapie.

### 7.16. Decyzje użytkownika i Trudny ze skarbami Hordy (2026-10-21)

**Wdrożone w grze i instrukcji:**
- limity rund 8 / 12 / 18 / 24;
- poziom „Dla dzieci” nazywa się teraz **„Łatwy”** (identyfikator w kodzie zostaje `kids`);
- poziom Łatwy ma bohatera rezerwowego i nie ma rytuału. Służy do tego nowa flaga `rules.ritual: false`: rytuał się nie liczy, `ritualFormed` zwraca false, a bot Przymierza nie pilnuje Drzewa.
  - Łatwy z prawdziwą flagą (F3, 300 gier): 59–91%, średnio ok. 79%. Na F3 z rytuałem 99 rund było 74%, bo boty niepotrzebnie atakowały Hordę na Drzewie.

**Odrzucone:** +2 Życia dla automatu na Trudnym. Bez tego Trudny ≈ Normalny (średnio 55%).

**Test skarbów Hordy na start na Trudnym** (`rules.hordeStartTreasures`; F3 bez +2 Ż; 500 gier):

| Wariant | Średnio | Rozrzut |
|---|---|---|
| brak skarbów | 54% | 41–71% |
| 1 losowy | 43% | 33–61% |
| 2 losowe | 35% | 26–57% |
| eliksir + 1 inny | 28% | 19–54% |
| 1 eliksir | 32% | 22–59% |

- Bardzo długa mapa przy 2 graczach zawsze wychodzi najwyżej, bo Przymierze dostaje tam skarby na start.
- Uwaga na liczbę kart: w pudełku są 4 eliksiry. Na bardzo długiej mapie leżą 3, a 1 dostaje Przymierze na start, więc eliksir dla Hordy byłby piątym.

### 7.17. Wdrożony zestaw F3 + Trudny z 2 losowymi skarbami Hordy (2026-10-22, zatwierdzone przez użytkownika)

**Statystyki (bez remisów: Przymierze parzysta S, Horda nieparzysta):**
- Złoty Smok 9/5/4, Jednorożec 8/5/6, Niedźwiedź 11/4/4;
- Czarny Smok 7/5/5, Ogr 9/4/5;
- Nietoperz 5/2/3.

**Automat i strażnicy:** każda jednostka atakuje wroga z najmniejszym Życiem w zasięgu (najpierw bez ruchu, potem po ruchu); przy remisie wybiera bohatera.

**Koop:** automat ma co najmniej 2 bohaterów (`minEvilHeroes: 2`).

**Mapy:**
- limity 8 / 12 / 18 / 24;
- skarby Przymierza na start: długa 1 losowy (nie eliksir), bardzo długa 1 eliksir + 1 losowy;
- w pudełku jest 6 Eliksirów Odrodzenia (20 kart skarbów).

**Poziomy:**
- **Łatwy** (dawniej „Dla dzieci”, id `kids`): pojedynki, bez zdolności, bez rytuału, bohater rezerwowy;
- **Trudny:** automat ma +1 bohatera i 2 losowe skarby na start.

**Usunięte z kodu** (odrzucone): rezerwowy bohater Hordy, +Ż automatu, dłuższy rytuał na mapie, +PR na mapie, przesunięcie limitu.

**Tor rund:** ma 20 gniazd. Przy limicie 24 znacznik okrąża tor drugi raz (w grze odznaka „+20”). Do decyzji użytkownika: nowa grafika z 24 gniazdami albo drugie okrążenie na planszy.

**Wynik końcowy (300 gier, `.tmp/sim/final.json`):**

| Poziom | Rozrzut | Średnio |
|---|---|---|
| Łatwy | 59–91% | 79% |
| Normalny | 46–76% | 56% |
| Trudny | 23–59% | 35% |

Tabele trudności w instrukcji wygenerowano z tych danych: trudność = round(1 + 9 × (1 − wygrane Przymierza)), w PvP Horda = 11 − Przymierze.

### 7.18. Posiłki Hordy w kooperacji (2026-10-22, decyzja użytkownika, wyniki symulacji zaakceptowane)

Zmiana zasad automatu na poziomach **Łatwym i Normalnym** (Trudny bez zmian, rywalizacja bez zmian):
- na starcie automat ma **tylu bohaterów, ilu jest graczy** (wcześniej: co najmniej dwóch);
- gdy polegnie ostatni żyjący bohater automatu, w **bazie Hordy** od razu staje kolejny: nieużywany bohater Hordy, a gdy takich nie ma — jeden z poległych. Gra od następnej rundy; gdy bazę zajmuje bohater Przymierza, staje na najbliższym wolnym polu.
- W silniku: `minEvilHeroes: 1`, `hordeRespawn: true` w `DEFAULT_RULES`; Trudny ma `minEvilHeroes: 2`, `hordeRespawn: false`.

Symulacje (500 partii botów na wariant, wygrane Przymierza, obecne → nowe):

| Poziom | Gracze | Krótka | Średnia | Długa | Bardzo długa |
|---|---|---|---|---|---|
| Łatwy | 1 | 88 → 90 | 85 → 92 | 82 → 83 | 83 → 78 |
| Łatwy | 2 | 77 → 78 | 75 → 75 | 70 → 67 | 74 → 73 |
| Normalny | 1 | 58 → 63 | 57 → 66 | 55 → 56 | 60 → 63 |
| Normalny | 2 | 66 → 61 | 61 → 53 | 63 → 57 | 78 → 72 |
| Trudny | 1 i 2 | bez zmian | | | |

Jeden gracz zyskuje (jeden bohater Hordy zamiast dwóch), dwóch graczy traci (start bez zmian, ale wybita Horda wraca). Tabele trudności w instrukcji (rozdział 13, kolumna Normalny w kooperacji) i oceny w `src/engine/scoring.ts` uaktualnione; kolumny pojedynczych ustawień w `scoring.ts` pochodzą jeszcze sprzed zmiany.

## 8. Arena — nowy tryb gry (2026-10-22, decyzje użytkownika)

Jedna bitwa 3 na 3 bez mapy przygody, także w wersji papierowej (trafi do instrukcji).
- **Nazwa:** „Arena” (nie „pojedynek” — to już nazwa bitwy bohaterów na planszy).
- **Strony:** zawsze Przymierze Świtu kontra Mroczna Horda. Przeciw żywemu graczowi albo komputerowi.
- **Skład:** każdy wybiera bohatera i 2 z 3 pomocników swojej frakcji. Skład jest jawny.
- **Skarby:** wspólna talia — każdy skarb działający w bitwie po jednym (bez Magicznej Mapy) i **2 Eliksiry Odrodzenia** (15 kart). Losowanie naprzemienne **A, B, B, A**: wybierający widzi 3 różne skarby z wierzchu potasowanej talii, bierze jeden, dwa pozostałe wracają do talii. Każdy ma 2 skarby, **ukryte przed przeciwnikiem do użycia**. Róg Strażników zostaje: „rezerwa” to trzeci, niewybrany pomocnik.
- **Start:** losowo, kto wybiera pierwszy (A) i na której arenie (Przymierza czy Hordy) się walczy. A ustawia się po lewej, pierwszy, i jest „atakującym” w zasadzie remisu inicjatywy.
- **Remis inicjatywy:** „na zmianę” (w nieparzystych rundach bitwy pierwszy jest A, w parzystych B).
- **Jedna bitwa** = cała partia; remis (obie strony giną) jest remisem.
- **Komputer:** poziomy Łatwy (losowy skład i skarby), Normalny (dobre wybory, czasem drugi najlepszy skarb), Trudny (najlepsze wybory). Bot nie bierze skarbów, których nie umie użyć (Róg Strażników, Róg Odwagi, Klepsydra, Zwój Teleportacji); na arenie używa też Butów Wiatru i wskrzesza pomocników.
- **Punkty w „Twoich partiach”:** za wygraną z komputerem 1 / 2 / 3 pkt (Łatwy / Normalny / Trudny) — zaakceptowane przez użytkownika. Zwykła partia to 3–5 bitew i 3–30 pkt w 20–70 min (ok. 14–33 pkt na godzinę), Arena to jedna bitwa w 5–10 min (ok. 6–36 pkt na godzinę przy samych wygranych, w praktyce mniej), więc się nie opłaca bardziej.
- **Instrukcja:** rozdział 15 „Arena — szybka bitwa” (ściągawka przeszła na rozdział 16).
- **Symulacje (1000 partii na każde z 81 starć, `make sim-arena`):** Przymierze wygrywa średnio 58% (boty Normalne) i 56% (Trudne). Najlepsze składy przeciw najlepszym: 46–55% dla Przymierza — wyrównane. Horda ma jednak jednego mocnego bohatera (Czarny Smok ok. 50%, Ogr ok. 41%, Wilkołak ok. 36%), a pary Goblin + Nietoperz i Elf + Pegaz są wyraźnie najsłabsze.

## 9. Balans jednostek 2 (2026-10-22, zatwierdzony przez użytkownika)

Decyzje użytkownika:
- **Budżet statystyk bohaterów (18–19 punktów) przestaje obowiązywać.** Zostają specjalizacje: w Hordzie Ogr ma najwięcej Życia, a Władca Wilkołaków jest najszybszy; w Przymierzu Niedźwiedź ma najwięcej Życia, a Jednorożec jest najszybszy. Szybkości dalej bez remisów (Przymierze parzyste, Horda nieparzyste).
- Wolno zmieniać statystyki o więcej niż 1 i treść zdolności.
- Zwykła gra: każdy wariant poziomu (Łatwy / Normalny / Trudny, kooperacja i rywalizacja, każda mapa) w granicach ±5 punktów procentowych wygranych Przymierza. W rywalizacji Przymierze może trochę osłabnąć; kooperacja ma zostać łatwiejsza niż rywalizacja. **Zasad poziomu Łatwego nie zmieniamy.**

Ustalenia z symulacji:
- Na Łatwym bitwy to pojedynki bez zdolności i bez kości — wynik jest z góry przesądzony przez Ż, A i S (pierwszy uderza szybszy). Zmiana statystyki bohatera o 1 potrafi odwrócić pojedynek i przesunąć Łatwy o 30–65 punktów. Statystyki bohaterów można więc zmienić tylko tak, żeby wszystkie pojedynki (9 bohater–bohater, 18 bohater–strażnik) wyszły tak samo: Wilkołak S 7 wymaga Jednorożca S 8; Ogr Ż 10 odwraca tylko rzadki pojedynek z Gryfem. Resztę balansu dają zdolności i pomocnicy (na Łatwym nie działają).
- Pełne wyrównanie Areny (50/50) obniża Przymierze w zwykłej grze o 3–15 punktów — sprzeczne z limitem ±5. Najlepszy kompromis wyrównuje bohaterów wewnątrz frakcji, a siła frakcji zostaje prawie ta sama.
- Bot szybką jednostką wbiega przed resztę drużyny, więc sama wyższa Szybkość osłabia jednostkę na arenie.

Wdrożony zestaw (U1 i zasady dodatkowe, zatwierdzone):
- **Władca Wilkołaków:** S 5 → **7**; **Zew Krwi** zawsze (nie raz na bitwę): **+1 A do każdego ataku na już rannego wroga** (wcześniej raz na bitwę +2 A).
- **Król Jednorożców:** S 6 → **8**; **Szarża Światła +2 A** (wcześniej +1 A), nadal po ruchu o co najmniej 4 pola.
- **Ogr Żelazna Pięść:** Ż 9 → **10**.
- **Bitwa:** chodzące jednostki **nie przechodzą przez sojuszników** (wcześniej mogły) — decyzja po zgłoszeniu z 22.10.
- **Arena:** przy losowaniu skarbów **Horda widzi 4 karty**, Przymierze 3.

Wyniki (zwykła gra: 500 partii na wariant; Arena: 1000 partii na każde z 81 starć):
- Łatwy ±1,2 pkt; kooperacja Normalny/Trudny ±4,4 pkt; rywalizacja Normalny: Przymierze −1,6 do −8,2 pkt (zgodnie z decyzją, że Przymierze może w rywalizacji trochę osłabnąć). Kooperacja dalej łatwiejsza niż rywalizacja.
- Arena: Przymierze 50,3%; bohaterowie 46–53% (Złoty Smok 53, Jednorożec 48, Niedźwiedź 50, Czarny Smok 46, Wilkołak 51, Ogr 52). Najsłabsze pary pomocników: Elf + Pegaz 42%, Goblin + Nietoperz 43% (reszta 52–55%).
- Odrzucone (łamały limit ±5): osłabienie Słonecznego Blasku, Opiekuna Gaju i Daru Życia (rywalizacja −7 do −15), wzmocnienie Szarży (od 3 pól), Pegaza i Elfa (Ż 5) — kooperacja Trudny +8 do +16; Horda z trzecim skarbem na Arenie (Przymierze 36%).
- Tabele trudności w rozdziale 13 instrukcji i oceny w `src/engine/scoring.ts` przeliczone na nowo.

**Dla wersji papierowej (do poprawienia):** karty jednostek Władca Wilkołaków (S 7, nowy tekst Zewu Krwi), Król Jednorożców (S 8, Szarża +2 A), Ogr Żelazna Pięść (Ż 10); w instrukcji rozdział 2, zasada ruchu w bitwie (rozdział 8 i ściągawka), rozdział 13 (tabele), rozdział 15 (Horda widzi 4 karty). Figurki bez zmian.

## 10. Bitwa nie kończy ruchu (2026-10-28, decyzja użytkownika)

Zgłoszenie z gry: „walka z cyklopem zabrała mi wszystkie punkty ruchu, a powinna zabrać tylko jeden”. Decyzja autora:
punkty ruchu zużywa **tylko przejście na inny kafelek**. Żeby zacząć walkę (z wrogim bohaterem albo strażnikiem),
trzeba wejść na jego pole — kosztuje to dokładnie tyle, ile koszt terenu tego pola. Bitwa nie kończy ruchu: po wygranej
bohater może iść dalej, a nawet walczyć jeszcze raz, jeśli starczy mu punktów. Rezerwowy bohater, który przejmuje turę
po bohaterze poległym w bitwie, nadal czeka do swojej następnej tury.

Symulacje (`make sim-tabele GAMES=300`, % wygranych Przymierza; szum ok. ±3 pp): Przymierze zyskuje średnio ok. 4 pp,
najwięcej w kooperacji jednego gracza na krótkiej mapie (+10 pp). Balans nie był jeszcze korygowany.

| Tryb | Poziom | Mapa | Przed | Po |
|---|---|---|---|---|
| Kooperacja — 1 gracz | Łatwy | Krótka | 92% | 96% |
| Kooperacja — 1 gracz | Łatwy | Średnia | 91% | 94% |
| Kooperacja — 1 gracz | Łatwy | Długa | 85% | 88% |
| Kooperacja — 1 gracz | Łatwy | Bardzo długa | 79% | 81% |
| Kooperacja — 1 gracz | Normalny | Krótka | 57% | 67% |
| Kooperacja — 1 gracz | Normalny | Średnia | 64% | 72% |
| Kooperacja — 1 gracz | Normalny | Długa | 59% | 62% |
| Kooperacja — 1 gracz | Normalny | Bardzo długa | 60% | 68% |
| Kooperacja — 1 gracz | Trudny | Krótka | 26% | 36% |
| Kooperacja — 1 gracz | Trudny | Średnia | 29% | 36% |
| Kooperacja — 1 gracz | Trudny | Długa | 29% | 30% |
| Kooperacja — 1 gracz | Trudny | Bardzo długa | 41% | 43% |
| Kooperacja — 2 graczy | Łatwy | Krótka | 76% | 82% |
| Kooperacja — 2 graczy | Łatwy | Średnia | 75% | 74% |
| Kooperacja — 2 graczy | Łatwy | Długa | 68% | 70% |
| Kooperacja — 2 graczy | Łatwy | Bardzo długa | 74% | 79% |
| Kooperacja — 2 graczy | Normalny | Krótka | 59% | 64% |
| Kooperacja — 2 graczy | Normalny | Średnia | 56% | 62% |
| Kooperacja — 2 graczy | Normalny | Długa | 56% | 61% |
| Kooperacja — 2 graczy | Normalny | Bardzo długa | 73% | 75% |
| Kooperacja — 2 graczy | Trudny | Krótka | 34% | 42% |
| Kooperacja — 2 graczy | Trudny | Średnia | 37% | 38% |
| Kooperacja — 2 graczy | Trudny | Długa | 41% | 45% |
| Kooperacja — 2 graczy | Trudny | Bardzo długa | 59% | 61% |
| Rywalizacja — 1 na 1 | Łatwy | Krótka | 91% | 95% |
| Rywalizacja — 1 na 1 | Łatwy | Średnia | 88% | 90% |
| Rywalizacja — 1 na 1 | Łatwy | Długa | 86% | 89% |
| Rywalizacja — 1 na 1 | Łatwy | Bardzo długa | 73% | 75% |
| Rywalizacja — 1 na 1 | Normalny | Krótka | 52% | 60% |
| Rywalizacja — 1 na 1 | Normalny | Średnia | 47% | 51% |
| Rywalizacja — 1 na 1 | Normalny | Długa | 43% | 49% |
| Rywalizacja — 1 na 1 | Normalny | Bardzo długa | 44% | 45% |
| Rywalizacja — 2 na 2 | Łatwy | Krótka | 77% | 83% |
| Rywalizacja — 2 na 2 | Łatwy | Średnia | 72% | 73% |
| Rywalizacja — 2 na 2 | Łatwy | Długa | 69% | 68% |
| Rywalizacja — 2 na 2 | Łatwy | Bardzo długa | 60% | 60% |
| Rywalizacja — 2 na 2 | Normalny | Krótka | 49% | 54% |
| Rywalizacja — 2 na 2 | Normalny | Średnia | 46% | 47% |
| Rywalizacja — 2 na 2 | Normalny | Długa | 45% | 48% |
| Rywalizacja — 2 na 2 | Normalny | Bardzo długa | 45% | 47% |

## 11. Liczba znaczników w pudełku (2026-10-28, decyzja użytkownika)

- **Krople obrażeń są dwustronne:** jedne „1” / „2”, drugie „3” / „5”. Najwięcej obrażeń naraz: Przymierze 11 + 9 + 8
  (Niedźwiedź, Złoty Smok, Jednorożec) i Horda 10 + 8 + 7 (Ogr, Wilkołak, Czarny Smok), jedna jednostka z Eliksirem
  Żywotności (+4) — żywa jednostka ma najwyżej Życie − 1 obrażeń, razem 51. Najmniej żetonów: na każdą z 6 jednostek
  jeden mały, a piątki duże → **6 × „1/2” i 10 × „3/5”** (bitwa z Cyklopem, 23 Ż, potrzebuje 4 małych i 10 dużych).
- **Wzmocnienie Ataku (+1 A): 6.** Słoneczny Blask daje +1 dwóm sojusznikom Smoka (sam Smok ma znacznik „+3 Ataku”),
  Róg Odwagi +2 dwóm jednostkom — oznaczany **dwoma** znacznikami „+1” na jednostkę; efekty mogą się nakładać: 2 + 4.
- **Żywotność 1, Ochrona 1:** każdy skarb jest w pudełku raz (Eliksir Żywotności, Tarcza Strażnika).
- Zużyta zdolność 6 (3 na 3, każda jednostka może mieć zdolność „raz na bitwę”); pozostałe po 1 (każdy efekt ma jedno źródło).

## 12. Karty strażników do pojedynku (2026-10-28, decyzja użytkownika)

- W pojedynku na planszy (bez areny) strażnik walczy **osobną kartą z błękitnym rewersem** (zwykłe karty strażników
  mają granatowy rewers): mniej Życia i zdolność, która działa jeden na jednego (zwykłe — odepchnięcie, odlot,
  dwa cele — w pojedynku nic nie dają). W grze: `UNITS[id].duel`.
  - **Cyklop — Kamienna Skóra, 14 Ż:** każdy cios w Cyklopa zadaje o 1 mniej obrażeń.
  - **Gryf — Złodziejski Szpon, 10 Ż:** gdy zada obrażenia, odzyskuje 1 Ż.
  - **Hydra — Odrastające Głowy, 12 Ż:** na początku każdej swojej aktywacji odzyskuje 2 Ż.
- Odrzucone w symulacjach: Gryf „+3 A do pierwszego ataku” (Złoty Smok przegrywał zawsze), Cyklop z 16 Ż
  (Jednorożec wygrywał 65%).
- **Wyniki** (`SIM_ONLY=guardians npx tsx scripts/sim/battles.ts 400 full,dice`): bohater wygrywa 86–100% pojedynków
  (Smok 99–100%, Jednorożec 86–93%, Niedźwiedź 93–99%); bez kości zawsze, ale zostaje mu zwykle 2–5 Ż
  (wcześniej 99–100% i duży zapas).
- **Bot** w pojedynku używa Słonecznego Blasku (wcześniej tylko przy co najmniej dwóch swoich jednostkach, więc
  w pojedynku nigdy). Przez to Przymierze w trybie pojedynków wygrywa wyraźnie częściej (kooperacja, średnia mapa:
  ok. 75% zamiast 62%). Decyzja: bot ma grać jak człowiek, balans trybu pojedynków do przejrzenia osobno (backlog).

## 13. Tryb pojedynków po poprawce bota (2026-10-28, decyzja użytkownika)

Ustawienie „pojedynki na planszy” (poziom Normalny, bitwy 1 na 1 zamiast areny) po tym, jak bot zaczął używać
Słonecznego Blasku w pojedynku (§12). Symulacje: `SIM_ALL=1 npx tsx scripts/sim/matrix.ts 300 board '·(full|board|kids)$'`.

**Przyczyna przewagi Przymierza:** pojedynek bohater na bohatera bez kości jest z góry rozstrzygnięty i Przymierze
wygrywa 8 z 9 par (`scripts/sim/battles.ts`): Złoty Smok z Blaskiem (+3 A dla siebie) bije każdego bohatera Hordy,
Niedźwiedź (Opiekun Gaju chroni też jego samego) również; tylko Jednorożec przegrywa z Ogrem. Ognisty Oddech
Czarnego Smoka w pojedynku nic nie daje. Z kośćmi Przymierze wygrywa 75% pojedynków bohaterów.

Wygrane Przymierza (300 partii na wariant), Normalny → z pojedynkami:

| Tryb | Krótka | Średnia | Długa | Bardzo długa |
|---|---|---|---|---|
| Kooperacja — 1 gracz | 67 → 83 | 72 → 78 | 62 → 74 | 68 → 61 |
| Kooperacja — 2 graczy | 64 → 88 | 62 → 76 | 61 → 75 | 75 → 79 |
| Rywalizacja — 1 na 1 | 60 → 85 | 51 → 74 | 49 → 64 | 45 → 52 |
| Rywalizacja — 2 na 2 | 54 → 86 | 47 → 71 | 48 → 61 | 47 → 51 |

Sprawdzone warianty zasady (Blask w pojedynku daje Smokowi mniej): +2 A — Przymierze średnio ok. 8 pp ponad
Normalny, Smok przegrywa tylko z Wilkołakiem; +1 A — średnio ok. 0 pp (rozrzut −22 do +15 pp), ale Złoty Smok
przegrywa każdy pojedynek z bohaterem Hordy.

**Decyzja użytkownika:** zasady bez zmian, poprawiona tylko punktacja. Kolumna `duels` w `src/engine/scoring.ts` =
`optionBase` + round(9 × (Normalny − pojedynki)) z powyższych wyników; w instrukcji (rozdział 13) zdanie, że
pojedynki sprzyjają Przymierzu. Poziom Łatwy (pojedynki bez zdolności) się nie zmienia.

## 14. Dzielna Kaczka — bohater easter egg (2026-11-03, prośba użytkownika)

- Ukryty bohater Przymierza Świtu, **poza** pulą `FACTION_HEROES` (silnik nigdy jej nie losuje, więc wyniki botów i `golden.test.ts` się nie zmieniają). Odblokowanie: pięć kliknięć w herb Przymierza na ekranie nowej gry (zapamiętane w przeglądarce, `skd-duck`). Tylko gra lokalna — w trybie online jej nie ma.
- Liczby: Ż 3, A 6, S 10, lata, walka wręcz. Celowo przesadzona.
- Umiejętność **Kacza Furia** (pasywna, bez limitu na bitwę): gdy atak Kaczki zabije wroga, jej aktywacja zaczyna się od nowa (ruch + atak) — zanim zagra następna jednostka. Zabój kolejnego wroga daje kolejną aktywację.
- Portret (`docs/grafika/portrety/dzielna_kaczka.png`) i model (`dzielna_kaczka.glb`) są od autora; model jest zwrócony w -Z, więc `figures.ts` obraca go o 180°. Ikony umiejętności `duckFury*.png` są nadal tymczasowe (rysowane z SVG) — do wymiany.

## 15. Strona to frakcja: silnik na N stron pod nowe frakcje (2026-11-18, backlog 51)

- **Strona = frakcja** (decyzja autora 18.11): gracze, którzy wybrali tę samą frakcję, grają jedną stroną (jedna kasa, skarby, baza, część mapy; 2 na 2 to dwóch graczy jednej strony); gracze innej frakcji to inna strona. Nie ma wyboru frakcji niezależnie od strony ani gry dwóch stron tą samą frakcją.
- Stan gry kluczuje **strona** (`TeamId`), dane i grafiki **frakcja** (`FactionId`) przez `raceOf(…, strona)`. Dziś istnieją dwie frakcje (Przymierze, Horda). `third` i `fourth` to **miejsca na następne frakcje**: silnik, mapa, cele i boty już grają na 3 i 4 strony, a do czasu paczek tych frakcji czytają dane Przymierza i Hordy (`DATA_OF` w `teams.ts`; nic ich graczom nie oferuje, grają tylko testy). Dodanie frakcji: jej paczka w `src/engine/factions/`, jej id w miejsce miejsca (`FactionId`, `TeamId` w `data.ts`), usunięty wiersz z `DATA_OF`; żaden inny kod nie zakłada dwóch stron.
- `teamsOf(state)`: w rywalizacji Przymierze i Horda oraz każda inna frakcja, która ma miejsce przy stole; w kooperacji i na arenie zawsze dwie pierwsze. `byTeam` buduje rekord tylko dla grających stron.
- **Trzy i cztery strony:** tylko rywalizacja w wersji cyfrowej, na mapie prostokątnej (średniej i większej dla trzech, długiej i większej dla czterech); inaczej silnik odmawia startu (`checkSides` w `game.ts`). Bazy 3 i 4 stoją w górnym i dolnym rzędzie mapy, w odległości od Drzewa zbliżonej do baz 1 i 2; mapa dzieli się na strefy najbliższych baz (`splitZones`).
- **Cel „Kryształy do Drzewa”** zostaje historią Przymierza i Hordy: zawsze dokładnie te dwie strony (inaczej błąd „Ta historia jest o Przymierzu i Hordzie…”, test w `tests/multiTeam.test.ts`). To też cel, na który gra spada, gdy poziom nie zna wybranego celu.
- **Pozostałe cele na N stron:** Kontrola (jeden punkt środkowy wart 2 i po jednym na stronę), Podbój i Relikt (`bestTeam`, remis na szczycie to remis), Boss i Artefakt (limit rund = remis w PvP), Przetrwanie (bez fal Hordy; po limicie wygrywa strona z największą liczbą żywych bohaterów, remis to remis). Gdy z żywymi bohaterami zostaje jedna strona, wygrywa ona (w grze na dwie strony zasada jest dawna: polegli wszyscy bohaterowie Przymierza, wygrywa Horda).
- **Boty** grają „po dobremu” (zbierają, trzymają, polują ostrożnie) w stronie o frakcji Przymierza, a „po hordziemu” w pozostałych; wrogami są wszystkie inne strony (`livingEnemies`). Mechaniki poziomu 6 w bitwie czytają frakcję strony.
- W kreatorze (`SetupScreen`) miejsce wybiera frakcję z rejestru (`PACK_IDS`); stron jest tyle, ile frakcji przy stole, a przy trzech i więcej mapa przechodzi na prostokątną odpowiednio dużą. Dziś rejestr ma dwie frakcje, więc trzy i cztery strony pojawią się z kolejnymi.
- Kooperacja zostaje „gracze (Przymierze) kontra komputer (Horda)”; gracze i komputer z dowolnymi frakcjami wymagają uogólnienia tej pary (punkt 51a w backlogu).
- Gra przez internet zostaje przy dwóch stronach (serwer sprawdza `FACTIONS`).

## 16. Eliksir Odrodzenia: bohater wstaje tylko raz (2026-11-18, uwaga autora z gry na poziomie Imperium)

- **Zgłoszenie:** ciągłe wskrzeszanie bohatera daje ogromną przewagę i męczy przeciwnika.
- **Decyzja:** każdy bohater może być podniesiony Eliksirem Odrodzenia **tylko raz na partię** (flaga `HeroState.revived`, na mapie `useMapItem` i w bitwie `ITEM_HANDLERS.resurrection`). Pomocników limit nie dotyczy; na arenie (bez bohaterów z mapy) też nie.
- Interfejs i boty nie oferują już bohatera, który wstał raz (`ItemsPanel`, `AdventureView`, `battleAi`, `adventureAi`); opis skarbu: „Każdy bohater wstaje tak tylko raz.”
- Skutek dla wyników: `golden.test.ts` zmienia się tam, gdzie boty podnosiły tego samego bohatera drugi raz (snapshot odświeżony świadomie).

## 17. Pustynne Cesarstwo: miraże i zdolności w wersji cyfrowej (2026-11-20, bramka G1, decyzje Claude'a do przejrzenia przez autora)

Karta `docs/frakcje/sands.md` zostawia część szczegółów otwartych; przy G1 przyjąłem (wszystko tylko w wersji cyfrowej, liczby do G2):
- **Miraż to pełna figura:** ma aktywacje jak jednostka, którą kopiuje (ta sama Szybkość, kolejka tasowana co rundę w obrębie grupy jednostka + jej miraże), może się ruszać, nigdy nie atakuje i nie ma zdolności. Przeciwnik widzi go z liczbami prawdziwej jednostki (Ż, statusy, zużyta zdolność) i pod pomieszanymi id (`BattleState.mirageAlias`), więc ani ekran, ani dane wysyłane przez serwer, ani bot wroga nie odróżniają go od oryginału. Wyjątek z natury rzeczy: jednostka, która przeżyła trafienie, jest prawdziwa.
- **Każde obrażenie lub atak w miraż** (także obszarowe, trucizna, Czujność) tylko go rozwiewa; atak przepada razem z użytą do niego zdolnością. Zagadka rzucona na miraż działa jak na jednostkę (nic nie zdradza). Tak samo Szklany Dzwoneczek Rusałki (15.12): liczy się szron widoczny na mirażu, czyli szron oryginału (`shownStatus`). Gdy jednostka ginie, jej miraże znikają. Strona, której zostały same miraże, przegrywa; po bitwie miraży nie ma (nie liczą się do strat ani ocalałych).
- **Które jednostki dostają miraż (zmiana 20.11 na prośbę autora):** wybiera gracz w swoim kroku rozstawienia (przycisk „Miraże”, klik w pomocnika, „Zatwierdź miraże”; akcja `pickMirages`, którą silnik i serwer sprawdzają: tylko własni pomocnicy, nie bohaterowie, najwyżej tyle, ile daje Pałac, każdy raz, tylko przed rozstawieniem, nie w kroku Iskry). Na start bitwy gra proponuje najcenniejsze nie-bohaterskie (Ż, A, strzelcy, tier) i bot przy tym zostaje. Miraże stają na wolnych polach kolumn startowych; rzut monetą decyduje, czy na polu kopii stoi kopia, czy oryginał. Wybór, który się nie mieści na wolnych polach, jest odrzucany w całości. Potem gracz rozstawia miraże jak swoje jednostki.
- **Lustro Wydm:** po stworzeniu mirażu moneta decyduje, czy jednostka przeskakuje na nowe pole (a miraż zostaje na starym), żeby wróg nie wiedział, która figura się pojawiła.
- **Zamiana z mirażem (III):** wolna akcja w aktywacji jednostki, raz na bitwę na stronę; wróg widzi, że dwie podobne figury zamieniły się miejscami.
- **Oślepienie (IV):** −1 A przy atakach w następnej aktywacji tego, kto rozbił miraż.
- **Mangusta Faraona:** odporna na truciznę, klątwy, spowolnienia i unieruchomienie (silnik łączy truciznę z klątwami w jednej odporności; karta mówi „trucizna i unieruchomienie”).
- **Rzut Sztyletem:** tylko w wroga, który nie stoi obok i jest w zasięgu wzroku; pełne A jednostki (bez premii strzelców), bez reakcji wręcz (Riposta, Kolce itd.); po rzucie Beduin może jeszcze wykonać zwykły ruch, potem aktywacja się kończy.
- **Zasadzka Spod Piasku:** Królowa rozstawia się na dowolnym wolnym polu swojej połowy (bez środkowej kolumny); jest ukryta jak Jenot Szpieg (`veiled`) do pierwszego ruchu lub ataku; każde jej trafienie zatruwa (jak Jad).
- **Czujność / Czujna Drzemka / Przebudzenie** reagują, gdy wróg kończy ruch (marsz, odskok, teleport, Piaskowa Brama, lądowanie z Rokiem) obok, a wcześniej obok nie stał. Bastia leży jak Okop (pancerz, nie do odepchnięcia) do końca następnej aktywacji i uderza raz na jedno położenie się.
- **Kamienny Strażnik:** uśpiony traci aktywacje; budzi go wróg, który stanie obok, albo każde obrażenie.
- **Iskra:** po rozstawieniu obu stron Cesarstwo dostaje jeszcze jeden krok rozstawienia: najwyżej 2 jednostki (miraże też się liczą) zmieniają pole w kolumnach startowych (Królowa w swojej połowie).
- **Brama Wydm:** bez kosztu punktów ruchu, na odkryte pole bez miejsca (osady, kopalni, chaty), bez bohatera i strażnika, w odległości do 8, raz na 3 rundy dla frakcji.
- **Szlak Karawan II:** targ skupuje surowiec po cenie, za jaką go tam sprzedaje.
- **Ukryta informacja a losowość:** pomieszanie id i kolejki losuje się z RNG gry (`state.rng`), który jest w stanie wysyłanym graczom; ktoś, kto odtworzy RNG z surowych danych, mógłby to odgadnąć (to samo dotyczy położenia Sideł Kompanii). Do decyzji, czy serwer ma trzymać osobne ziarno ukrytych losowań.
- **Odporność na Jad (Mangusta Faraona), zmiana autora 20.11:** chroni tylko przed trucizną (Jad Skorpiona, Zasadzka Królowej, Pazur, Smrodliwa Mikstura); klątwy, spowolnienia, unieruchomienia (także Hipnoza Kobry) działają na nią normalnie. Szersza odporność była za mocna.

## 18. Rój Puszczy: grzybnia i zdolności w wersji cyfrowej (2026-11-20, bramka G1, decyzje Claude'a do przejrzenia przez autora)
Karta `docs/frakcje/swarm.md`; tylko wersja cyfrowa, liczby wstępne (ustala je stroiciel przy G2).
- **Grzybnia to jawne pola areny** (`GroundEffect` rodzaju `claimed`, właściciel = strona Roju), na całą bitwę, widoczne dla obu stron i botów (nie ma tu ukrytej informacji). Pole przeszkody nie porasta. Dwa Roje mają osobne grzybnie.
- **Serce Grzybni:** I: na początku walki (po rozstawieniu obu stron) grzybnia na polach rozstawienia Roju (kolumna startowa, z Taktykiem szersza) oraz na polach, na których padła jakakolwiek jednostka (obu stron; miraż to nie śmierć); jednostka Roju stojąca na własnej grzybni (dwupolowa: głową albo ogonem) ma +1 A. II: pola, z których jednostka Roju zaatakowała (po ataku). III: wróg, który zakończy ruch na grzybni, zostaje zatruty (jak Jad; odporni na truciznę bez skutku); przepchnięcie i teleport się nie liczą. IV: jednostka Roju na grzybni +1 Ż na początku swojej aktywacji. Bez Serca grzybnię dają tylko Iskra, Rozsiew i Śluzowy Szlak, ale +A, trucizna i leczenie Serca wtedy nie działają (działa Na Swojej Ziemi).
- **Iskra (Matecznik):** grzybnia na polach rozstawienia Roju i w środkowej kolumnie areny od początku bitwy, nawet bez Serca; jednostki Roju nie dostają premii liczbowej. W pojedynku grzybni nie ma.
- **Mrowisko i Chitynowa Ściana:** +1 A za każdego sąsiadującego sojusznika (miraże wroga i własne się nie liczą), **najwyżej +3** (próg dodany przez Claude'a, karta mówi tylko „za każdego”). Goliat ma pancerz 1.
- **Pyłek:** zatruwa **wszystkie** jednostki obok pól, na których padła Purchawka, także sojusznicze (decyzja autora 20.11, zgodnie z kartą: „sąsiadów”; wcześniej tylko wrogów). Bot Roju nie stawia swoich jednostek obok Purchawki, która może paść w tej rundzie, a zagrożona Purchawka odsuwa się od sojuszników. Jeśli przy G2 to zepsuje balans, rezerwą jest odporność na truciznę dla wybranych jednostek Roju.
- **Przepoczwarzenie:** gdy Gąsienica pierwszy raz spadnie do połowy Ż lub niżej i przeżyje, odzyskuje 3 Ż i od tej chwili lata (status `winged`: lot nad przeszkodami i jednostkami, liczy się też dla Polowania w Locie); nazwa i figura zostają gąsienicy (Motyl Korzenny ma tylko odznakę; własny portret do listy grafik). Cios, który zabija od razu, nie daje przemiany.
- **Zarodniki Snu:** zdolność ataku (przełącznik, raz na bitwę): cel i wrogowie obok niego −1 S w następnej aktywacji (odporni na spowolnienie bez skutku) i zatruci.
- **Oplot (Skolopendra):** karta nie mówi „raz na bitwę”, więc działa przy **każdym** trafieniu: unieruchomienie do następnej aktywacji i trucizna. Mocne: do sprawdzenia przy G2.
- **Rozsiew:** wolna akcja: gracz wskazuje pole w zasięgu 4 od Matki (dowolne, bez przeszkody, także zajęte), grzybnia porasta je i 2 najbliższe wolne od przeszkód sąsiednie pola (razem 3); bez wskazania gra bierze pole, które przykryje najwięcej własnych jednostek.
- **Wielki Chór:** pełna wersja z karty (wszyscy wrogowie w promieniu 2 tracą następną aktywację, jak ogłuszenie; odporność na statusy nie chroni). Łagodniejsza wersja z karty (−2 S i −1 A) czeka, jeśli G2 pokaże, że to za mocne.
- **Ponowne użycie zdolności innych frakcji:** Świetlik = Złowroga Klątwa (Błysk), Ćma = Smrodliwa Mikstura (Pył ze Skrzydeł), Bombardier = Grot Przez Zbroję (Wrzący Strumień), Pszczoła Królowa = Jad (Żądło Królowej), dowódcy: Żuk Gwardzista = Pawęż (Chitynowa Tarcza), Świetlikowa Łuczniczka = Celny Strzał z Postoju (Świetlny Strzał), Grzybowy Wróżbita = Dar Życia (Grzybowy Wywar); karta nie podaje ich zdolności, więc Claude dobrał istniejące. Specjalności dowódców i Pszczoły też dobrał Claude.
- **Ogród Grzybów:** +1 drewna i +1 rudy z każdej osady z ogrodem w rundach parzystych (I), co rundę (II).
- **Podziemne Korytarze:** na początku rundy (przy dochodzie) każda **niczyja** kopalnia w promieniu 2 (II: 3) od osady Roju z Korytarzami przechodzi do Roju. Kopalnia zajęta przez wroga zostaje wroga, aż odbierze ją bohater Roju („dopóki nie wejdzie na nie wrogi bohater”). Bot buduje Korytarze w jednej osadzie.
- **Bot:** trzyma się razem i na własnej grzybni (premia do pozycji i ataku z pola grzybni), nikt nie staje na grzybni wroga, która truje; Matka sieje pod własne jednostki, Cykada śpiewa przy dwóch wrogach w promieniu albo przy bohaterze; Zarodniki jak Smrodliwa Mikstura (więcej wart cel z sąsiadami).

## 19. Bractwo Przypływu: Przypływ i zdolności w wersji cyfrowej (2026-11-20, bramka G1, decyzje Claude'a do przejrzenia przez autora)
Karta `docs/frakcje/tides.md`; tylko wersja cyfrowa, liczby wstępne (ustala je stroiciel przy G2).
- **Przypływ (Świątynia Pływów):** osobna akcja `battleTideSwap`: aktywna jednostka Bractwa, **zanim się ruszy lub cokolwiek zrobi**, zamienia się miejscami z sojusznikiem w zasięgu 2 i dalej normalnie się aktywuje (rusza i atakuje z nowego pola). Obie muszą być jednopolowe i dać się przestawić (Runa Kamienia, Okop, szyk Klanu itp. blokują). I: raz na bitwę dla strony; II: raz na rundę; III: „ten, kto wszedł na miejsce rannego” = z dwóch ta, która ma większą część Ż, gdy druga jest ranna; dostaje pancerz 1 do końca rundy (ten sam stan co Przysięga Tarczy, nie sumuje się); IV: obie +1 Ż. Pola, na które weszły, działają (pułapki Kompanii); trucizna grzybni Roju nie (jak przy przepchnięciu).
- **Iskra (Perłowa Świątynia) i Perłowa Tarcza** pochłaniają obrażenia **z ciosów** (ataków), nie z trucizny, zderzeń ani wybuchów. Tarcza Kapłanki (3) dodaje się do tarczy z Iskry (2). Grot Przez Zbroję jej nie omija.
- **Skorupa:** wolna akcja; od razu kończy aktywację Żółwia (karta: „nie atakuje”); do początku jego następnej aktywacji nie traci Ż z żadnego źródła (także trucizny).
- **Pociągnięcia** (Harpun, Pieśń Syreny 2 pola w zasięgu 4, Oplot Głębin 1 pole w zasięgu 2, Wir Głębin 2 pola w promieniu 3): w linii prostej ku ciągnącemu, do pierwszej przeszkody lub jednostki; dużych jednostek i nieprzestawialnych nie ciągną. Oplot Głębin jest wolną akcją z zasięgiem 2 (karta nie mówi jak; cios wręcz nie może przyciągnąć sąsiada).
- **Ściana Wody, Uderzenie Skrzydeł, Kły Kapitana:** odpychanie bez zderzenia (karta: „Przypływy odpychają w miejscu, bez rozpędu i bez zderzeń”). Kły Kapitana (Stary Mors, 4. bohater) to zdolność dobrana przez Claude'a: odpycha po każdym ataku.
- **Wir (Rekinołak):** zdolność ataku raz na bitwę; zamiana tylko jednopolowych; cel, którego nie da się przestawić, zostaje.
- **Atrament:** −1 A przy najbliższym ataku celu i wrogów obok niego (jak Złowroga Klątwa; karta mówi „do końca następnej aktywacji”, w praktyce to jeden atak).
- **Żywa Rafa:** pancerz 1 dla sąsiednich sojuszników (kilka Golemów się nie sumuje); Golema i tak nie da się odepchnąć (dwupolowy), dopisany też do nieprzestawialnych.
- **Odpływ:** dwie dowolne jednopolowe jednostki w zasięgu 5 od Wiedźmy (każdej strony, także ona sama), obie muszą dać się przestawić; drugą wskazuje się polem; bez wskazania gra bierze jednostkę drugiej strony najdalej od pierwszej.
- **Wylinka (Sefiran):** zdejmuje złe stany (trucizna, spowolnienie, unieruchomienie, klątwa, wyzwanie, ogłuszenie, szron, oznaczenie, zagadka, oślepienie) i +3 Ż; dobre stany zostają (karta: „wszystkie statusy”).
- **Ponowne użycie zdolności:** Żabi Skoczek = Powietrzny Zryw (Susem w Tył, karta), Krabolud = Pawęż (Twarda Skorupa), Trytoński Strażnik = Pawęż (Muszlowa Tarcza), Harpunniczka = Harpun (jak Harpunnik); specjalności dowódców i Morsa dobrał Claude.
- **Perłowe Ławice:** +1 zł na rundę z każdej osady z nimi; II: +1 Pyłu co 4 rundy z każdej osady z drugim poziomem.
- **Latarnia Morska:** na początku rundy odkrywa heksy w promieniu 3 (II: 5) wokół każdej osady z latarnią. Mgła mapy jest wspólna dla graczy, więc „pokazuje ruchy wrogich bohaterów” znaczy: bohaterowie w tym zasięgu są widoczni; osobnej widoczności per gracz gra nie ma. Bot buduje latarnię w jednej osadzie.
- **Bot:** zamiana tylko w dwóch sytuacjach (ranny ≤ 50% Ż obok wroga cofa się na miejsce świeżego, który nie stoi przy wrogu; świeży wojownik wręcz wchodzi za rannego przy wrogu); nie zamienia się, gdy któreś z dwóch pól leży na lub obok pułapki wroga, którą jego strona widzi, albo grzybni wroga; Syrena nie podchodzi na 2 pola do wroga.

## 20. Spowolnienie obejmuje zdolności ruchowe (2026-11-20, backlog 58a, tylko wersja cyfrowa)
Kara ruchu (`slowCut`: Spowolnienie, mróz, Zimne Światło) skraca o tyle samo stały zasięg zdolności ruchowych: odskoku (Powietrzny Zryw, Lisi Uskok, Galop, Odskok, Skok z Gniazda), Szalonego Skoku i teleportu (Podkop, Król Burzy, Wyrmi Podkop). Lot i W Biegu liczyły się już z `moveRange`. Unieruchomiony (`rootedNext`) nie odskakuje ani się nie teleportuje (zasięg 0). Golden zmieniony świadomie.

## 21. Szarża Światła liczy faktycznie przebyte pola (2026-11-20, backlog 58b)
Bonus Szarży Światła (i Nurkowania, Taranu, Rozpędu) zależy od `movedDistance`, czyli długości faktycznie przebytej drogi w tej aktywacji (najkrótsza ścieżka wokół przeszkód i jednostek), nie od odległości w linii prostej. Jednostka rusza się raz na aktywację, więc obejście celu liczy się, gdy droga do wybranego pola ma co najmniej 4 pola. Test w `tests/free.test.ts`; bez zmian w silniku i w golden.

## Pomiar Spaceru (poziom 0, pojedynki bez zdolności), 24.11.2026

Zgłoszenie autora: „Wilkołak na poziomie 1 jest za mocny” (pobił Wilczycę i Złotego Smoka). Pomiar (cyfrowe zasady, boty; `SIM_ZERO=1 SIM_DIGITAL=1 SIM_DAWN_HUMAN=1 node --import tsx scripts/sim/matrix.ts 200 zeroD "pvp"`; nowe: `SIM_ZERO`, `SIM_PICK_DAWN`, `SIM_PICK_HORDE` wybierają poziom 0 i stałych bohaterów):
- **Wygrane Przymierza na Spacerze: 72–85%** we wszystkich komórkach PvP (pasmo Łatwego 65–85), czyli bez systematycznej przewagi Hordy.
- **Na Spacerze zdolności nie działają wcale** (`abilities: false`, także u strażników), więc pojedynek to czysta arytmetyka Ż/A/S: szybszy uderza pierwszy. Wilkołak (8/5/7) wygrywa ze Złotym Smokiem (9/5/4) i Srebrną Wilczycą (8/4/6), przegrywa z Jednorożcem (S 8) i Niedźwiedziem. Z 16 par bohater–bohater Przymierze wygrywa 11.
- **Wilczyca (dodatkowy bohater, 7–8 graczy) jest słaba w pojedynkach:** sama (PvP 1 na 1) wygrywa tylko 5–10%, w parze (2 na 2) 63–85% zależnie od partnera i przeciwników. Najgorszy zestaw autora (Wilczyca + Złoty Smok przeciw Wilkołakowi + Czarnemu Smokowi): 71% krótka, 63% średnia mapa.
- Pojedynki ze zdolnościami (opcja „Na planszy głównej” przy pełnej grze): Przymierze 63–82%. Alternatywnych zdolności „tylko na pojedynek” nie ma; cofnięto je wcześniej (zob. wyżej, „cofnięte efekty zdolności w pojedynkach”), zostały tylko drugie karty strażników.

## 22. Pomocnicy wolnych frakcji jako strażnicy mapy (26.11.2026, decyzje autora, tylko wersja cyfrowa)
Połowa spotkań i obrońców neutralnych osad to pomocnicy jednej wolnej frakcji (grywalnej, której nikt w partii nie gra), o sile zbliżonej do neutralnych, z tą samą nagrodą; legenda przewodzi tylko najsilniejszym grupom; arena według krainy pola. Strażnicy kryształów i Boss bez zmian. Szczegóły: `docs/zasady/ZASADY_CYFROWE.md`, „Pomocnicy wolnych frakcji”.

## 23. Strzelcy w wersji planszowej nie strzelają po ruchu (26.11.2026, backlog 95, decyzja autora)
- Jak w wersji cyfrowej: strzelec, który w swojej aktywacji się ruszył, już nie strzela (`canAttackAfterMove` w obu wersjach). Instrukcja do druku (`docs/zasady/INSTRUKCJA.md`, rozdział o aktywacji) i pliki z `make druk`.
- Autor zaproponował w zamian +1 A dla strzelców. Pomiar (200 gier na stół, pełna gra, `scripts/sim/matrix.ts`, wygrane Przymierza): obecne zasady kooperacja 61–80%, rywalizacja 46–64%; sam zakaz kooperacja 55–80% (ok. −3 pkt), rywalizacja 39–52% (ok. −7 pkt); zakaz i +1 A kooperacja 52–74%, rywalizacja 30–48% (+1 wzmacnia też strzelców Hordy i Cyklopa). Wchodzi sam zakaz (`BOARD_RANGED_BONUS = 0` w `data.ts`; ustawienie 1 dodaje +1 A w bitwie i na kartach); decyzja o premii czeka na autora.
- **Decyzja autora 26.11 (95a):** +1 A tylko dla strzelców Przymierza (`BOARD_RANGED_BONUS = { dawn: 1 }`; na planszy to Elf Druid, A 2 na karcie). Pomiar: kooperacja 64–82% (wcześniej 61–80%), rywalizacja 45–58% (wcześniej 46–64%, sam zakaz 39–52%). Przykład bitwy w instrukcji (rozdz. 8) przeliczony: Wilkołak pada od ciosu Jednorożca w 2. rundzie.

## 24. Arena cyfrowa dla pięciu frakcji (27.11.2026, decyzja autora, tylko wersja cyfrowa)
- Arena (3 na 3 i 6 na 6) przyjmuje dowolne dwie **różne** grywalne frakcje (Przymierze, Horda, Stada, Klan, Przypływy); lustra nie ma (wybór frakcji przeciwnika zamienia strony). Malowana arena to arena jednej z dwóch frakcji (losowo), z jej przeszkodami. Wersja planszowa: bez zmian, tylko Przymierze i Horda.
- Bez korekty Przypływy wygrywały tylko 18% (3 na 3) i 8% (6 na 6). Dlatego `ARENA_RULES.bonus` (`src/engine/data.ts`): osobne premie Ż i A bohaterów i pomocników frakcji Stada, Klan i Przypływy, osobno dla 3 na 3 i 6 na 6, działają tylko na arenie (przygoda czyta `factionBonus.ts`). Przeliczenie: `npx tsx scripts/sim/tuneArena.ts 3|6`, kontrola: `npx tsx scripts/sim/arena-frakcje.ts 500 3|6`.
- Pomiar (500 gier na parę, poziom Normalny, boty po obu stronach, średnia wygranych): 3 na 3 Przymierze 46, Horda 52, Stada 51, Klan 52, Przypływy 48; 6 na 6 Przymierze 50, Horda 55, Stada 48, Klan 50, Przypływy 48. Najdalsza para: Przymierze–Klan 33% w 3 na 3 (frakcje mają się kontrować, więc to dopuszczalne).
- **Przestrojenie 6 na 6 (30.11.2026, backlog 105 E):** po zmianach jednostek poziomu 2 Klan wygrywał 64%, Stado 41%. `tuneArena.ts 6` (naprawiony: czyta `wins / games` z `arena-frakcje.ts`): Stado pomocnicy Ż 0→1, Klan bohaterowie Ż −2→−4, Bractwo bohaterowie Ż 2→5 i A 1→0. Kontrola 1800 bitew na parę: Przymierze 52, Horda 48, Stado 52, Klan 48, Bractwo 51; najdalsza para Stado–Klan 70%. 3 na 3 bez zmian (47–53).
- Horda dalej widzi 4 karty skarbów w drafcie (`extraOffer`), pozostałe frakcje 3.

## 25. Bohaterowie wyrównani w obrębie frakcji (27.11.2026, backlog 63g, polecenie autora, tylko wersja cyfrowa)
- Cel autora: statystyki bohaterów odpowiadają rolom (tank frakcji ma najwięcej Ż, szybki zostaje najszybszy), a bohaterowie jednej frakcji są równie silni; wolno wzmacniać i osłabiać zdolności.
- Pomiar: `scripts/sim/bohaterowie-mapa.ts` (partie na mapie 1 na 1, dwa boty Normalne, rozwój bohaterów, poziom Imperium; Podbój i Relikt na mapie Długiej, Kontrola na Średniej; każdy bohater przeciw bohaterom innych frakcji; `HERO_STATS` do prób bez zmiany silnika; na końcu macierz frakcja × frakcja). Arena (`scripts/sim/bohaterowie.ts`) okazała się zmienna (wyniki zmieniały znak między 3 na 3 i 6 na 6), więc o bohaterach rozstrzyga mapa.
- Przed: od −11 (Matka Run, Srebrna Wilczyca) do +12 (Złoty Smok) punktów od średniej frakcji. Po: każdy bohater w ±4 (3 × 60 gier na parę).
- Zmiany (`DIGITAL_STATS` w `src/engine/data.ts`, liczby karty bez premii frakcji): Złoty Smok Ż 7, A 5 (było A 7; Ż 6 odrzucone, bo Czarny Smok kładłby go jednym ciosem, tests/reports1110), Srebrna Wilczyca Ż 10, A 5, Władca Wilkołaków Ż 9, Ogr Żelazna Pięść A 3, Wielki Tur Ż 10, Pędziwiatr A 5, Baran Gromowładny A 5, Tan Żelaznobrody A 3, Matka Run Ż 6. Szybkość prawie nie wpływa na wynik (próby z S Tura i Pędziwiatra nic nie dały), więc Jednorożec zostaje przy S 10.
- Progi zdolności (poziomy 3, 6, 9; `ABILITY_TIERS`): Srebrna Wilczyca i Mantykora Zmierzchu ich nie miały (stąd część różnicy): Wilcza Rodzina +2/+2/+3 A (Obława Piekielnego Ogara bez zmian), Zatruty Pazur Mantykory 3/3/4 aktywacje trucizny (Szczurołak bez zmian). Słabszy przyrost Słonecznego Blasku Smoka sprawdzony i odrzucony (bez wpływu).
- Pary frakcji przesunęły się najwyżej o 2–3 pkt (w granicach błędu); Przymierze–Horda w Podboju 56% → 58%.
- Obserwacja (poza zakresem): w partiach 1 na 1 na mapie Klan wygrywa z każdą frakcją 59–66% (także przed zmianą); zob. BACKLOG.

## 26. Dwie kolumny startowe na arenie cyfrowej (29.11.2026, pomysł autora, tylko wersja cyfrowa)

- Na szerokiej arenie (wersja cyfrowa, bez pojedynków) każda strona rozstawia się w **dwóch** skrajnych kolumnach (18 pól bez przeszkód; przeszkody i tak omijają kolumny 0, 1, 11, 12). `startDepth` w `battle.ts`: `deployDepth` strony (Taktyk, Zwinny Szyk) dodaje kolumny ponad te dwie.
- Duża jednostka stoi cała w strefie: ogon na kolumnie bliższej krawędzi, głowa o kolumnę dalej (ogon na najbardziej wewnętrznej kolumnie strefy nie ma głowy). W interfejsie klik w kolumnę wewnętrzną kładzie tam głowę, a ogon o kolumnę wstecz.
- Arena klasyczna (wersja planszowa) bez zmian: jedna kolumna, garnizon i arena 6 na 6 dostają drugą jak dotąd.
- Boty nadal ustawiają się od środka rzędu i od krawędzi, więc wyniki gier (golden) się nie zmieniły.

## 27. Kryształy i Przetrwanie dowolnymi frakcjami (29.11.2026, decyzja autora, tylko wersja cyfrowa)

- Cele „Kryształy do Drzewa” i „Przetrwanie” grają dokładnie dwie strony, ale dowolnych frakcji: pierwsza strona (slot `dawn`) zbiera kryształy / broni się, druga (slot `horde`) odprawia rytuał / atakuje falami. `checkSides` w `game.ts` sprawdza już tylko liczbę stron.
- Kolumny przy stole: „Ratują Drzewo” / „Odprawiają rytuał” i „Obrońcy” / „Napastnicy”; każda kolumna wybiera herb frakcji. Online tak samo (`ROLE_GOALS`, `anyFactionGoal` w `teams.ts`; serwer od commita 7815765): przy stole innych frakcji pierwszą rolę bierze frakcja, która siedzi pierwsza.
- Bot w tych dwóch celach gra według miejsca, nie frakcji (30.11, backlog 105 B): pierwsza strona dowolnej frakcji zbiera kryształy / trzyma środek, druga poluje. W pozostałych celach zachowanie bota nadal zależy od frakcji.

## 28. Szalony Skok i doświadczenie za wygraną (30.11.2026, decyzje autora, tylko wersja cyfrowa)

- **Szalony Skok (Żbiczka Bajdurka): zasięg S + 2 zamiast stałych 3 pól** (najpierw 5, tego samego dnia zmienione na S + 2: stały zasięg tracił sens po umiejętności Lekkość). Liczy się szybkość, którą Żbiczka ma w tej chwili (premie i spowolnienia), więc skok sięga zawsze 2 pola dalej niż ruch; unieruchomienie wyłącza skok. Przy 3 polach i S 4 skok prawie nigdy nie sięgał dalej niż ruch. Pomiar (`scripts/sim/zdolnosci.ts`, 24 bitwy na przeciwnika): zysk zdolności 0,000 → +0,060, użycie 0% → 44%.
- **PD za wygraną liczą się z potencjału bojowego pokonanych** (`src/engine/unitPotential.ts`) zamiast ze wzoru √(Życie × Atak): `victoryXp` sumuje potencjały i dzieli przez 4,5. Dwie tabele: liczby cyfrowe (drużyna bohatera, garnizon) i liczby z karty (strażnicy), bo inaczej równie trudni strażnicy frakcji dawaliby od 1,4 do 3,2 PD. W grach botów (150 partii) średnie bez zmian: 7,9 PD i poziom 2,55 na bohatera (wcześniej 7,8 i 2,54). Grupy: słabe ok. 2, strażnik ok. 3, boss 4–6.
- Dobór strażników zostaje na `groupPower`. Nowa tabela potencjału zmienia przebieg gier z rozwojem bohaterów.

## 29. Miejsce przy stole nie daje przywilejów (30.11.2026, backlog 105 A, zgoda autora, tylko wersja cyfrowa)

- Dotyczy Potyczki dwóch stron w celach, w których strony grają tak samo: Kontrola, Podbój, Relikt, Boss, Artefakt (`evenRivalry` w `teams.ts`). Także scenariuszy kampanii z tymi celami (decyzja autora 30.11: zostawić; bot w miejscu gracza wygrywa 47,9% zamiast 43,9%).
- **Strona bez żywych bohaterów przegrywa niezależnie od miejsca** (dotąd tylko pierwsza). Gdy ostatni bohaterowie obu stron padną w jednej bitwie, wygrywa zwycięzca bitwy, a przy remisie w bitwie druga strona (slot `horde`, jak w sekcji 0 „Śmierć bohaterów i koniec gry”).
- **Pierwsza strona nie dostaje skarbów startowych mapy** (długa i większe mapy); usunięty też wpis strojenia, który dawał jej skarb w Kontroli na mapach krótkiej i średniej.
- **Druga strona nie dostaje +1 PD za rundę** (`GROWTH.hordeRoundXp`; decyzja autora 30.11 po pomiarze, backlog 105 A2). Z premią pierwsza strona wygrywała w Kontroli, Podboju, Relikcie, Bossie i Artefakcie 47 / 40 / 37 / 48 / 47%, bez niej 49 / 54 / 52 / 52 / 54%.
- Bez zmian: dodatkowa runda przewagi pierwszej strony w Kontroli (`CONTROL.dawnExtraRounds`), Kryształy, Przetrwanie, kooperacja, gry 3–4 stron (tam premia PD zostaje).
- Powód: pierwsze miejsce przegrywało przez zasady, nie przez kolejność ruchu (w Podboju na średniej mapie ok. 26% przegranych pierwszej strony po śmierci wszystkich bohaterów kończyło grę tylko jej; pomiary w BACKLOG 105).


## 30. Mechaniki frakcji warte budowy (30.11.2026, backlog 105 D, decyzje Claude'a do akceptacji, tylko wersja cyfrowa)

Pomiar „za darmo” (`make raport-frakcji F=<id>`, `SIM_PARTS=<budynek>`: I poziom budynku od początku gry, bez ceny) przed zmianą: Kapliczka Świtu +9,5, Jama Krwi +3,7, Kamień Tętentu +2,4, Sala Tarcz +0,8, Świątynia Pływów −0,3 pkt proc. wygranych. Cel: każda mechanika na I poziomie ok. +5–9.
- **Tętent (Stado):** jednostka po rozbiegu ≥ 3 pól uderza wręcz z **+1 A** (`herdsCharge`) i jak dotąd odpycha. Za darmo +7,0. Próg 2 pola nic nie zmieniał (rozbiegi i tak się zdarzają; brakowało siły ciosu).
- **Mur Tarcz (Klan):** szyk już przy **1 sąsiedzie** (−1 obrażeń), **mur przy 2 sąsiadach** (−2, `shieldWallArmor`); II poziom: mur z 1 sąsiadem. Za darmo +4,6 (Klan jest i tak najsilniejszy).
- **Żądza Krwi (Horda):** 2 / 3 / 4 / 4 razy na bitwę wg poziomu (`bloodlustTimes`, dotąd 1 / 2 / 3 / 3). Za darmo +5,3.
- **Przypływ (Bractwo):** bot robił zamianę 7 razy na 40 gier (gry są krótkie, ok. 7–8 rund na średniej mapie), więc ani liczby, ani mądrzejszy bot nie pomagały. Nowość: **fala** na początku każdej rundy bitwy (`tideWave` w `battleTides.ts`): najciężej ranna jednostka Bractwa przy wrogu odzyskuje 1 Ż (`tideWaveHeal`), a jeśli straciła ≥ ¼ Ż, zamienia się z najzdrowszym sojusznikiem w zasięgu 2, który nie stoi przy wrogu (on też +1 Ż). Ręczna zamiana zostaje jak była (I raz na bitwę, II raz na rundę). Bot też robi więcej zamian ręcznych (strzelec przy wrogu oddaje miejsce wojownikowi; wojownik daleko od wroga wymienia się ze strzelcem stojącym bliżej). Za darmo +5,8.
- **Blask Świtu (Przymierze):** bez zmian (+9,5).
- **Rodzic w drzewku budynków:** Kapliczka Świtu, Sala Tarcz i Świątynia Pływów wymagają teraz **Koszar** (dotąd Szpitala / Murów / Murów), jak Kamień Tętentu. Droga przez Mury lub Szpital sprawiała, że wczesna budowa szkodziła Klanowi i Bractwu (−2 pkt).
- **Bot stawia I poziom mechaniki zaraz po rekrutacji** (`botPurchase`, przed szpitalem, skarbcem i resztą). Pomiar (tryb `ab`, `SIM_PICK=lateMechanic`, 2400 gier na frakcję): wcześnie lepiej niż późno dla każdej frakcji (Przymierze +2,4, pozostałe +0,4–0,8).
- **Budynki dodatkowe** (za darmo przed → po): Szkółka Drzewa +0,4 → +3,0 (`nurseryGold` +1 zł na rundę z każdej osady), Latarnia Morska −0,7 → +2,6 (`lighthouseGold` +1 zł na rundę dla frakcji), Ostoja Wędrówek 0 → +4,2 (`refugeHp`: pomocnicy Stada +1 Ż w bitwach; skok do dowolnej własnej osady, bo dwie Ostoje prawie nigdy nie stoją), Krąg Gaju +0,1 → −0,3 (co rundę wraca poległy pomocnik poziomu 1–2, rodzic Szpital zamiast Wieży maga; bez mierzalnego efektu, bo gry są krótkie, zostawione jako klimat). Sumy trzech budynków frakcji za darmo: Horda ok. 17,6 (Wilcze Legowisko +11,4 to najmocniejszy budynek gry), Stado ok. 14, Przymierze ok. 12,5, Bractwo ok. 11, Klan ok. 8 (Klan ma najsilniejsze wojsko; wyrównuje strojenie E).

## 31. Tury jednoczesne w grze online (2.12.2026, backlog 109, decyzje autora, tylko wersja cyfrowa)
Tylko Potyczka cyfrowa online, co najmniej dwie strony z człowiekiem, bez fabuły. Strony bez kontaktu grają naraz (każda grupa na własnej gałęzi stanu), serwer scala rundę i porównuje odciski. Kontakt = wspólny heks w zasięgu ruchu i skoków (z zapasem, bez mgły). Po kontakcie para gra po kolei na stałe. Przełącznik przy stole, domyślnie włączony, bez limitu rund. Pełny projekt: `docs/technika/TURY_JEDNOCZESNE.md`.

## 32. Goblin Szaman zostaje 5/1/3; karty planszowe: stare portrety pomocników Hordy (7.12.2026, decyzje autora, wersja planszowa)

- **Goblin Szaman 5 Ż / 1 A / 3 S bez zmian.** Autor pytał, czy nie jest za słaby przy Elfie Druidzie (2 A, bonus 95a tylko dla strzelców Przymierza). Pomiar (`scripts/sim/matrix.ts 600 <etykieta> full`, wygrane Przymierza, średnia z 16 wariantów): obecnie coop ok. 73%, rywalizacja ok. 54%; Goblin 5/2/3 coop ok. 68%, rywalizacja ok. 41%; Goblin 4/2/3 coop ok. 69%, rywalizacja ok. 44% (na średniej mapie 57% → 43–47%, poniżej widełek 45–65%). W bitwach bohaterów Goblin wygrywa 24,4% (Pająk 23,4%, Nietoperz 12,5%) i zadaje średnio 2,29 obrażeń (Pająk 1,89, Nietoperz 2,75): nie jest słabszy od pomocników Hordy, tylko wygląda słabiej na karcie. Każde +1 A dla Goblina oddaje Hordzie to, czego odmówiła decyzja 95a.
- **Karty do druku:** Goblin Szaman, Pająk Jaskiniowy i Nietoperz Cienia, a od 27.12 także trzej strażnicy (Cyklop, Hydra, Gryf), mają w wersji planszowej stare grafiki (`public/assets/cards/art_board/`; pomocnicy z commita `f9d2bc7`, zbiór `BOARD_ART` w `UnitCard.tsx`, włączane tylko przez `CardGallery`); gra cyfrowa używa nowych. Pegaz ma szerszą grafikę (dorobione niebo z prawej), żeby sztandar nie zasłaniał głowy (także w cyfrowej).

## 33. Magia żywiołów w grze od poziomu Królestwo (21.12.2026, decyzja autora, tylko wersja cyfrowa)
- Szkoły żywiołów, 34 nowe czary, czwarty krąg (Kryształowa Iglica), Wtajemniczenia, 29 nowych artefaktów i 5 zestawów z progami działają w każdej grze z magią (Królestwo, Imperium, scenariusze kampanii na tych poziomach, Własne ustawienia z warstwą magii, gra online po nowym wydaniu silnika). Niższe poziomy, Arena, Ekspedycja i wersja planszowa bez zmian. Liczby: `docs/zasady/MAGIA_ZYWIOLOW.md`, kod `spellsElemental.ts`, `artifactsElemental.ts`.


## 34. Rozgrywka po audycie (23.12.2026, zgoda autora na wszystkie punkty, tylko wersja cyfrowa)
- **Boss (G3):** gdy Boss przeżyje (limit rund albo polegli wszyscy), w Potyczce wygrywa strona, która zadała mu więcej ran (`endByWounds`); remis tylko przy równych ranach. W kooperacji bez zmian (przegrana graczy).
- **Punkty kontrolne (G1):** środkowy punkt daje na koniec rundy bohaterowi, który na nim stoi, +1 PD (`CONTROL.centreXp`) i od Osady +1 zł (`centreGold`). Na punktach nie stoją strażnicy ani neutralne osady (dotąd na średniej mapie środek był zajęty przez strażników w 22 z 60 partii, a boty do nich nie wchodziły).
- **Bot (G1):** gdy przeciwnikowi brakuje najwyżej 2 rund do wygranej punktami, atakuje jego bohatera na punkcie przy każdych szansach (`BOT_FIGHT.controlLastRounds`). Do neutralnych strażników idzie tylko wtedy, gdy naprawdę podejmie walkę (`sureDetour`).
- **Znaleziska Wyprawy (G4):** ogniska, porzucone wozy i skrzynie pod strażą (opis w docs/zasady/ZASADY_CYFROWE.md).
- **Pomiar, mapa średnia (prostokąt), Punkty kontrolne, gry bez starcia stron, przed → po:** Wyprawa 77 → 40%, Osada 76 → 58%, Księstwo 76 → 48%, Królestwo 45 → 28% (40–60 gier na poziom).
- **Wykup bohatera (G2):** bez zmian zasad. Wykup za pół ceny: zwycięzca pierwszej bitwy wygrywa grę w 74% zamiast 77% partii (Podbój, Królestwo, po 70 gier), czyli w granicach szumu.

## 35. Limit rund w Artefakcie i Podboju (24.12.2026, polecenie autora „zajmij się remisami”, tylko wersja cyfrowa)
- **Artefakt:** po limicie rund wygrywa strona, której bohater niósł Artefakt na koniec większej liczby rund (`state.artifact.held`); remis tylko po równo. Kooperacja bez zmian (przegrana graczy).
- **Podbój:** po limicie wygrywa strona trzymająca więcej osad na ziemi wroga (dotąd potrzebna była ponad połowa); przy równej liczbie decyduje suma osad z końca każdej rundy (`state.conquest.held`).
- **Dlaczego nie dłuższy limit:** w ok. 2/3 zremisowanych gier o Artefakt ktoś w chwili końca go niósł, a pomiar z 2.12 pokazał, że dłuższy limit zmniejsza remisy tylko o 1–4 pkt.
- **Pomiar (100 tych samych gier botów na komórkę), remisy przed → po:** Artefakt Królestwo 27/24 → 4/1% (mapa średnia/długa), Imperium 24/12 → 2/1%, Księstwo 17/6 → 4/0%; Podbój Królestwo 17/18 → 8/6%, Imperium 5/12 → 2/4%, Księstwo 12/9 → 5/1%. Reszta to gry, w których nikt niczego nie zdobył.

## 36. Mapy graczy z kreatora (24.12.2026, backlog 120, decyzje Claude'a do akceptacji, tylko wersja cyfrowa)
- **Mapa jedzie w ustawieniach gry** (`SetupOptions.customMap`, id `moja-mapa`), więc zapis, powtórka i pokój online niczego więcej nie potrzebują. Format: `customMaps.ts`; zasady mapy i próba: `playerMaps.ts`; pociągnięcia pędzla: `src/ui/mapEdit.ts`.
- **Rodzaj obiektu postawiony choć raz stoi tylko tam, gdzie go postawiono; pozostałe losują się jak zwykle.** Wyjątek: legowiska strażników (kryształy), których gra potrzebuje tylu, ile mówi wielkość mapy: brakujące dolosowuje, z nadmiaru wybiera. Skarbów jest tyle, ile postawiono (do liczby kart w pudełku).
- Czego poziom nie ma, tego na mapie nie będzie (`thingUsed`), i nic tego nie zastępuje.
- **Wielkość** (rundy, siła strażników, Boss) wynika z liczby pól do chodzenia (`sizeOfMap`, progi dobrane do gotowych scenariuszy).
- **Granice:** 5–25 kolumn, 5–15 rzędów, najwyżej 90 obiektów, 2–4 bazy (od 27.12, prośba autora; znaki `D H 3 4`) i najwyżej tyle frakcji; wolna baza to zwykły ląd, bocznych punktów kontrolnych tyle, ile baz.
- **Bez rankingu:** autor mapy mógłby ułożyć ją pod siebie.
- **Ustawienia pól** (27.12, prośba autora; `CustomMap.cells`): strażnicy grupy i osady (do 5 jednostek, neutralnych albo pomocników dowolnej frakcji, bez bohaterów), artefakt w skrzyni, konkretny skarb, gotowe budynki osady i bazy (tylko osiem wspólnych; budynek dostaje swoje wymagania na poziomie I). Nagroda za walkę zależy od siły grupy na polu, nie od wybranych jednostek. Nieustawione pola losują się bez zmian. Od poziomu Osada skrzynia nadal daje do wyboru złoto.
- **Warunki startowe** (`CustomMap.start`): podana liczba złota albo surowca zastępuje tę z poziomu; podana lista skarbów (do 8, także „losowy”) zastępuje cały przydział, także przewagę komputera. Skarb wybrany po nazwie nie trafia się drugi raz wśród losowanych.
- **Komunikaty** (`StoryWhen.on`, `story.ts`): runda, wejście na pole, początek walki, koniec, wygrana, przegrana. Komunikat o rundzie widzą wszyscy, pozostałe strona, która go wywołała (każda raz), także bez mgły wojny; „pokaż wszystkim” pokazuje go raz całemu stołowi. Granice: 20 komunikatów, 8 wypowiedzi po 300 znaków, razem 10 000 znaków. Opowieść wyłącza tury jednoczesne, jak w kampanii.
- Próba: 20 partii botów Normalny (21 przy trzech bazach), na tym samym ziarnie z przesuwaniem frakcji po bazach; przy 3–4 stronach o przewadze mówi od ok. 2,2 odchylenia od równego podziału; o przewadze mówi dopiero od różnicy 10 partii (15 do 5), bo mniejsza często zdarza się przypadkiem.
- **Online:** serwer sam sprawdza mapę; rozmieszczenie obiektów widzi tylko właściciel stołu w poczekalni, w trakcie gry stan go nie zawiera. **Konto:** ręczna synchronizacja, wygrywa nowsza wersja, najwyżej 50 map.

## 37. Zadania w chatkach (26.12.2026, zgłoszenie #28, decyzje autora, tylko wersja cyfrowa)

Autor: wdrażamy wszystkie cztery nowe rodzaje obok wymiany, w proporcjach mniej więcej równych, chatka mówi. Kod: `engine/quests.ts`, panel `ui/HutPanel.tsx`.
Decyzje Claude'a do akceptacji (liczby w `QUESTS`): łowy wskazują istniejącą grupę neutralnych (słabą albo ze strażnikiem) do 6 pól od chatki i płacą po powrocie (4 zł i 1 Pył albo artefakt); posłaniec: 5 zł i 1 Pył, termin = połowa odległości w polach + 1 runda, spóźniony może wziąć paczkę od nowa; próba: poziom 3 (małe i średnie mapy) albo 4, nagroda artefakt (bez czarów); zaciąg: pomocnik odchodzi na stałe (nie trafia do poległych), rzadki albo legendarny artefakt. Gdy mapa nie pozwala na dany rodzaj (jedna chatka, brak grupy w pobliżu), dostaje go następna chatka.

## 38. Czternaście kolejnych dużych jednostek (27.12.2026, polecenie autora, tylko wersja cyfrowa)

Autor: wybrane jednostki, które wyglądały na duże, a zajmowały 1 heks, są dwupolowe: Królowa Skorpionów, Wielbłądzi Książę, Łucznik Stepowy, Centaur, Żubr Puszczański, Wół Piżmowy, Jak Lodowcowy, Turzy Zagończyk, Młody Tur, Alabastrowy Odyniec, Salamandra Popiołu, Król Burzy, Kulan Stepowy, Pędziwiatr. Małe zostają (do rozważenia później): Troll Jaskiniowy, Gargulec, Królowa Modliszek, Mosiężny Pająk, Podkopnik, Szczypiec.
- **Zdolności działają dalej.** Skok po Turniach (Kulan): w skoku ogon nie potrzebuje miejsca, dopiero tam, gdzie staje. Zasadzka Spod Piasku (Królowa): oba pola na własnej połowie areny.
- **Skutki ogólnych zasad dużych jednostek:** nie da się ich odepchnąć ani przestawić wirem, Ptak Rok ich nie zabierze, a „Na Duże Cele” bije w nie mocniej.
- **Pomiar (`arena-frakcje.ts 600`, armie, Normalny), średnia wygranych przed → po:** Stado 44 → 40% (armia początkowa), 33 → 26% (środkowa), 12 → 11% (pełna); pozostałe frakcje w granicach 2 punktów.
- **Całe partie (`raport-frakcji.ts 48`, Imperium, te same gry):** Stado 44,2 → 43,9%, każda frakcja w granicach błędu pomiaru (ok. ±5 punktów). Liczby jednostek zostają bez zmian.
- **Potencjał jednostek (doświadczenie za wygraną):** odświeżony tylko dla tych 14 w tabeli liczb z kart (strażnicy mapy). Tabela jednostek frakcji jest z 30.11, sprzed późniejszych zmian premii frakcji, i wymaga osobnej decyzji: nowy pomiar np. potroiłby doświadczenie za Szczurołaka.

## 39. Pięć poziomów trudności, jeden wybór dla wszystkich botów (27.12.2026, decyzje autora, tylko wersja cyfrowa)

- **Nazwy** (`BOT_LEVEL_NAMES` w `types.ts`): Sielanka (`kids`), Równy bój (`normal`), Wyzwanie (`hard`), Udręka (`veryHard`), Piekło (`hell`, nowy, ikona diabła od autora). Klucze zostały, więc stare zapisy działają. Wersja planszowa ma nazwy z druku: Łatwy, Normalny, Trudny. Kampania ma trzy pierwsze poziomy.
- **Wybór:** raz dla wszystkich botów, w kreatorze w kroku „Mapa i trudność” (`DifficultyPicker.tsx`). Przy stole poziom tylko widać; wybiera się go tam, gdy kreator pominięto („Zagraj ponownie”, „Zagraj” przy własnej mapie). Online: `botLevel` stołu, zmienia go założyciel pokoju; miejsca botów też go niosą dla starszego serwera.
- **Piekło** (`COMPUTER_HANDICAP.hell`): bot bez pomyłek na każdym poziomie złożoności, dochody ×2, 3 skarby (6 bez osad), 5/5/3 surowców, 3 artefakty, w celu Boss 2 skarby więcej; punkty 2 × Wyzwanie. Pasmo 5–15%.
- **Pomiar** (`botLevels.ts`, mapa M, 30 gier na komórkę): Osada 11%, Księstwo 13%, Królestwo 5%, Imperium 10%. Bez osad po dodaniu skarbów (100 gier): Wyprawa 12% (Kontrola, Boss, Artefakt) i 15% (Kryształy), Przygoda 19%.
- **Arena w Piekle** (`arena6.ts`): 3 na 3 13%, 6 na 6 20%. W 6 na 6 więcej many, czarów i artefaktów już nic nie daje (26%), dlatego gracz wystawia o jednego pomocnika mniej; o dwóch mniej to 0%.

## 40. Wpadnięcie na ukrytą jednostkę kończy turę (28.12.2026, decyzja autora, tylko wersja cyfrowa)

- **Zasada:** kto ruchem, odskokiem albo podkopem trafi na ukrytego lub zakopanego wroga (na jego pole, na drodze albo ogonem), odkrywa go, zostaje na miejscu i kończy turę (`bumpInto` w `battle.ts`). Dotyczy Królowej Skorpionów i Jenota Szpiega, tak samo graczy i botów.
- **Dlaczego:** wcześniej odkrycie nic nie kosztowało, więc ta sama jednostka od razu podchodziła i atakowała Królową przed jej pierwszą turą.
- **Bez zmian:** Zwój Teleportacji rzucony na ukrytego wroga tylko go odkrywa i zostaje w plecaku.

## 41. Samotna Królowa Skorpionów zostaje zakopana na swoją pierwszą turę (28.12.2026, decyzja autora, tylko wersja cyfrowa)

- **Zasada:** strona, której zostały tylko ukryte jednostki, odsłania je od razu, ale zakopana Królowa dopiero na koniec swojej pierwszej aktywacji (`status.lurked`, `checkBattleEnd`). Gdy sojusznicy zginą później, już po jej turze, wychodzi od razu.
- **Dlaczego:** wcześniej samotną Królową gra odkrywała zaraz po rozstawieniu, więc jej zdolność nic nie dawała. Jenot Szpieg bez zmian.

## 42. Dziewięciu dzikich neutralnych i trzy nowe motywy (30.12.2026, jednostki wybrał autor 24.12, tylko wersja cyfrowa)
- Nowi: Bazyliszek, Utopiec, Topielica, Leszy, Bies, Kikimora, Raróg, Lawowy Ślimak, Światłożerca; motywy las, ogień i dzikie światło. Liczby, zdolności i pomiary: `docs/zasady/ZASADY_CYFROWE.md`, „Dzicy neutralni”.
- Zdolność, która powtarzała jednostkę frakcji, dostała własny wariant (Bazyliszek, Bies, Raróg); autor ocenia je w formularzu.
- Cel „Boss” nadal losuje tylko Kamiennego Golema, Króla Burzy i Krakena.

## 43. Dziesięć nowych skarbów i dwadzieścia relikwii Turnieju (30.12.2026, zlecenie autora, tylko wersja cyfrowa)
- Nowe skarby: Fiolka Mrozu, Ognista Fiolka, Zwój Słabości, Sieć Łowcy, Krople Rosy, Eliksir Szału, Dzwon Jedności, Runa Cierni, Runa Odnowy, Pióro Feniksa. Mają znacznik `digital` w `ITEMS`: talia wersji planszowej się nie zmienia (`BOARD_TREASURES`).
- Leżą wszędzie tam, gdzie dotychczasowe skarby wersji cyfrowej: na mapie, w nagrodach i w talii areny.
- Turniej ma 20 relikwii zamiast 6. Kryształ Many nie jest już słabszą kopią Źródła Many: daje +1 many i +2 Ż. Zapasowa Księga daje dwa czary, a Skrzynia Mistrza dwa artefakty.
- Relikwie działają na początku walki (`relicsAtStart` w `battle.ts`), a liczby są w `RELICS` (`expedition.ts`). Pomiary: `docs/zasady/ZASADY_CYFROWE.md`, „Nowe skarby i relikwie”.

## 44. Kieszonkowiec Sroki działa na każdego wroga (30.12.2026, zlecenie autora „wzmocnić”, kształt wybrał Claude, tylko wersja cyfrowa)
- Pierwszy trafiony cios Sroki Złodziejki w bitwie daje frakcji 1 zł, a w bohatera 2 zł (`pickpocketGold`, `pickpocketHeroGold`). Wcześniej: 1 zł i tylko za bohatera.
- Okradziony, jeśli przeżył i nie jest odporny na klątwy, ma −1 A w następnym ataku (`pickpocketMinus`, mała skala). To działa też tam, gdzie nie ma złota (arena, strażnicy na mapie).
- Pomiar (30 bitew na parę z 13 znanymi jednostkami): potencjał 1,2 → 1,5 (liczby cyfrowe) i 1,5 → 1,7 (liczby z karty). Sroka nadal jest najsłabsza ze swojej grupy; zysk to głównie złoto. Golden bez zmian.
- Strzał z Gałęzi Wiewiórki: patrz punkt 45.

## 45. Sroka, Wiewiórka i poziomy strażników (30.12.2026, decyzje autora z formularza, tylko wersja cyfrowa)
- **Sroka Złodziejka** ma o 1 Życia więcej (na karcie 5, w liczbach cyfrowych 8).
- **Strzał z Gałęzi** Wiewiórki działa też bez Kruka: +1 A przeciw wrogowi, którego w tej rundzie trafił już atakiem ktoś z jej strony (`status.struck`). Oznaczenie i trafienie nie sumują się: premia zdolności to zawsze +1.
- **Poziom na karcie** mają też strażnicy (`unitTier.ts`). Liczy się go z potencjału bojowego (`unitPotential.ts`): poziom, którego środkowy pomocnik jest najbliżej, a VII dla strażnika silniejszego od każdego pomocnika VI poziomu (dziś Król Burzy). To tylko informacja, żadna zasada jej nie używa.
- Król Ślimak i macki Krakena zostają bez zmian.

## 46. Strojenie frakcji i Kontroli na dużych mapach (30.12.2026, zlecenie autora „strojenie na koniec”, liczby wybrał Claude, tylko wersja cyfrowa)

- Premie pomocników: Rój na Osadzie +2 Życia (0 → 2), Stado na Księstwie +2 (−2 → 0), Kompania na Królestwie +2 (−1 → 1). Po zmianie każda frakcja wygrywa 47–53% na Wyprawie, Osadzie, Księstwie i Królestwie; na Imperium 46,6–52,6%.
- Kontrola na mapach długich i większych: strona komputera dostaje na start o 1 skarb więcej na Udręce i o 4 więcej w Piekle (`CONTROL_LONG_TREASURES`). Człowiek (bot Normalny) wygrywał tam w Piekle 21–28%, teraz 13–18%.
- Odświeżona siła bojowa jednostek (`unitPotential.ts`), więc doświadczenie za bitwy lekko się zmieniło.
