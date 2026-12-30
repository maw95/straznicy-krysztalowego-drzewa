# Research: UI i UX w podobnych grach (punkt 124)

Data: 26.12.2026; stan na dzień badania. **Co z tego jest już w grze, a co zostało: `BACKLOG.md`, punkt 132 (30.12.2026).**

Oznaczenia: **[W]** widziałem na zrzucie (ich grze albo naszej), **[Ź]** przeczytałem w źródle, **[I]** mój wniosek albo propozycja.
Rozmiar: S ≈ godzina, M ≈ kilka godzin, L ≈ dzień i więcej. Koszt: 0 CU (sam kod) albo szacunek CU.

## 0. Najkrócej

1. Nie brakuje nam klimatu, tylko **jednego zestawu części**. Ramka okna, wstążka i pergamin już są, ale samouczek, karty umiejętności, chipy zasobów, małe przyciski i drzewko Rady Osady wyglądają jak z innej gry **[W]**. To jest sedno zgłoszeń o ramkach, przyciskach i szablonie.
2. Na telefonie poziomo znalazłem dwie rzeczy, które wyglądają na błędy: dymek samouczka wychodzi poza ekran (przycisk „Rozumiem” jest ucięty), a wybór umiejętności nie mieści kart pod długim opisem PD **[W, przez hak testowy; do potwierdzenia na telefonie]**.
3. Najlepsze wzorce do wzięcia: ekran przed bitwą z oceną zagrożenia (Songs of Conquest), portrety w kolejce z liczbami i podziałem na rundy (Olden Era), tryb pokazujący skutki przed ruchem (Into the Breach), słowa kluczowe z dymkiem (Slay the Spire), lista „co jeszcze czeka” przy końcu tury (Age of Wonders 4, Polytopia).
4. Dużo już mamy i nie trzeba tego ruszać: podgląd obrażeń z rozbiciem i ostrzeżeniem o zabiciu, cofanie ruchu, pytanie przed końcem tury, skróty klawiszowe, dziennik, instrukcję z wyszukiwarką, okienko opisu pod prawym przyciskiem.
5. Kolejność: najpierw poprawki błędów i system (żetony CSS, okno, przycisk, ikony), potem ekrany po kolei. Prawie wszystko za 0 CU; grafiki potrzebne głównie do ikon i ewentualnie ramek (razem ok. 40–120 CU, opcjonalnie).

## 1. Jak badałem i czego nie wiem

- Zrzuty cudzych gier: oficjalne galerie ze Steam (pobrane do katalogu tymczasowego, obejrzane, nie zapisane w repo). To obrazy **wybrane przez wydawców**, często bez HUD-u (HoMM V prawie bez interfejsu).
- W żadną z tych gier nie grałem. Animacji, dźwięków, przebiegu samouczków i ustawień nie widziałem; tam, gdzie o nich piszę, podaję źródło.
- Z instrukcji Wesnotha nie udało się pobrać strony (blokada botów); opisy Wesnotha są ze zrzutów i z forum.
- Nasza gra: zrzuty z przeglądarki bez ekranu (desktop 1600×900, telefon 390×844 i 844×390), stan gry budowany hakiem testowym, na kodzie z 26.12 (w tym czasie inna sesja zmieniała pliki). Zrzuty leżą w `.tmp/research-ui/` (poza gitem).
- Nie sprawdzałem na prawdziwym telefonie.

## 2. Gry i zrzuty

| Gra | Po co | Zrzuty (Steam) |
|---|---|---|
| [HoMM III HD](https://store.steampowered.com/app/297000/) | wzorzec klimatu i układu | [bitwa](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/297000/ss_06b7cd77b34ac524c79ba5633de6b279eb434b9d.1920x1080.jpg), [osada](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/297000/ss_89f4967a8e42185534d99ebad949b57894bb70fd.1920x1080.jpg), [rekrutacja](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/297000/ss_f96fc496be4bb5b47a7afc5a715a682d7f0c59af.1920x1080.jpg), [bohater](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/297000/ss_4dab069aecbe2970f02a18baf59b7ab466db0172.1920x1080.jpg), [mapa](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/297000/ss_548367faf1cfa549c88585cb9b01f13b05b05ab7.1920x1080.jpg) |
| [HoMM V](https://store.steampowered.com/app/15170/) | pasek inicjatywy | galeria bez interfejsu; o pasku ATB niżej wg opisów |
| [HoMM: Olden Era](https://store.steampowered.com/app/3105440/) (wczesny dostęp od 30.04.2026) | najświeższe podejście do „HoMM” | [mapa](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3105440/2542a6acbc4a9847502dc14bcc3001a2077eed73/ss_2542a6acbc4a9847502dc14bcc3001a2077eed73.1920x1080.jpg), [bitwa](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3105440/b7134b1249a54720643f02f67e718196c1d18feb/ss_b7134b1249a54720643f02f67e718196c1d18feb.1920x1080.jpg), [księga czarów](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/3105440/09ab2b884cf16a8ade846042fc0726558ad0d395/ss_09ab2b884cf16a8ade846042fc0726558ad0d395.1920x1080.jpg) |
| [Songs of Conquest](https://store.steampowered.com/app/867210/) | dopracowane okna w klimacie fantasy | [mapa](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/867210/ss_4363a4c6d46e4a86e975538fa53000aa8fdad561.1920x1080.jpg), [bitwa](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/867210/ss_d06e6e8e8b68f32e1fa4ecbc3a7a83d9ac80a3c1.1920x1080.jpg), [przed bitwą](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/867210/ss_098f9c7c3daf66ba6c8599d937455aee9a59d5c9.1920x1080.jpg), [awans](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/867210/ss_3300c853abec9643113916ceb6569d9728f4cb03.1920x1080.jpg), [czary](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/867210/ss_dc04c6f231ea1bea5483b658517ad5c726f5d4b1.1920x1080.jpg), [dialog](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/867210/ss_b0022348daddc6479d7ca443c7267e448343eae9.1920x1080.jpg), [ekwipunek](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/867210/ss_1c38ce7a38d35207ce440c50cc2c2fc88ce8a770.1920x1080.jpg) |
| [Age of Wonders 4](https://store.steampowered.com/app/1669000/) | mapa, rozwój, dymki w dymkach | [mapa](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1669000/5fdcf024343a66fa879c17c6de096bdd79145aa5/ss_5fdcf024343a66fa879c17c6de096bdd79145aa5.1920x1080.jpg), [bohater](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1669000/eb160d36854278259a61ccc8dcf5063e789ddebd/ss_eb160d36854278259a61ccc8dcf5063e789ddebd.1920x1080.jpg), [drzewko](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1669000/8448100546df346b8b680a66964a51678b2c7ca9/ss_8448100546df346b8b680a66964a51678b2c7ca9.1920x1080.jpg) |
| [Battle for Wesnoth](https://store.steampowered.com/app/599390/) | otwarta, czytelna gra heksowa | [mapa z panelem](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/599390/ss_634ece7cfb5ee74d354a9355649e6a0977088e69.1920x1080.jpg), [dialog](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/599390/ss_725b764a4be8e097024050f1729447ae762444e8.1920x1080.jpg) |
| [King's Bounty: The Legend](https://store.steampowered.com/app/25900/) i [II](https://store.steampowered.com/app/1135500/) | ozdobny pasek dolny; przestroga | [bitwa z dziennikiem](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/25900/74f5e25e8cf661ca9f966c5b3120cc962235df19/ss_74f5e25e8cf661ca9f966c5b3120cc962235df19.1920x1080.jpg), [czar](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/25900/d35ced34de6039a07c18170e62548960141bd307/ss_d35ced34de6039a07c18170e62548960141bd307.1920x1080.jpg) |
| [Into the Breach](https://store.steampowered.com/app/590380/) | czytelność | [bitwa](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/590380/ss_6113590509c195f98fa64cd738df534762e0c358.1920x1080.jpg), [kolejność ataków](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/590380/ss_4b985c7747c1ff0b7fbbf3eaf8ca5a1272f0dadb.1920x1080.jpg), [dialog](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/590380/ss_1ac6f8ce8e81bc1b3fe9cb23f58c477cbda04a04.1920x1080.jpg) |
| [Slay the Spire](https://store.steampowered.com/app/646570/) i [2](https://store.steampowered.com/app/2868840/) | zamiar wroga, słowa kluczowe, karty | [walka](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/646570/ss_01aa3e7759e457bfbf2422f31c325d7b3ba8a6eb.1920x1080.jpg), [wybór zdarzenia](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/646570/ss_1299d7fe55771cf564848c5046fbef7936178440.1920x1080.jpg), [sklep z dymkiem](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/646570/ss_5b2b32f09da5a5bed99d5c5168b50fd681a4690c.1920x1080.jpg) |
| [Dominions 6](https://store.steampowered.com/app/2511500/) | przestroga: ściany liczb | [karta jednostki](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2511500/ss_4aab3fd66272bd8f4d6fecde8a9c9d11ab11c4f8.1920x1080.jpg) |
| [Hero's Hour](https://store.steampowered.com/app/1656780/) | mała gra „jak HoMM” | [zarządzanie osadą](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1656780/ss_a7fc2dd8f13e5c2ea30aa68a9bf2db68d2062d3a.1920x1080.jpg) |
| [Polytopia](https://store.steampowered.com/app/874390/) | telefon | [drzewko](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/874390/ss_9427a8a02db65d8b20cf3f8a59887fb34c53dc87.1920x1080.jpg), [mapa i 4 przyciski](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/874390/ss_f24306ff5d22ae761b136945cd71d186678abef4.1920x1080.jpg) |

## 3. Ekran po ekranie

### 3.1 Mapa świata

**U innych [W]:**
- HoMM III i Olden Era mają stały układ: mapa, po prawej minimapa i kolumny **portretów bohaterów i ikon miast**, na dole albo górze pasek zasobów. Miasto to duża ikona, której nie da się przegapić. W Olden Era dolny pas pokazuje bohatera i jego oddziały jako portrety z liczbami, a ścieżka ruchu to zielona linia z krzyżykiem u celu.
- Songs of Conquest: cele zadania w lewym dolnym rogu jako krótka lista z rombami (warunek przegranej na czerwono).
- AoW4: w prawym dolnym rogu duży okrągły przycisk końca tury z napisem „Orders required”, gdy coś jeszcze czeka na decyzję.
- Polytopia: cztery okrągłe przyciski z podpisami i nic więcej.
- Olden Era: gracze narzekali, że ikony surowców trudno od siebie odróżnić [Ź: [DTF](https://dtf.ru/games/4079724-problemy-interfeisa-heroes-olden-era)].

**U nas [W]:**
- Układ jest dobry i podobny: mapa, prawy panel, dolny pasek z dużymi, czytelnymi ikonami surowców.
- Sekcja „Osady” to mały herb i nazwa w cienkiej ramce; osobno duży przycisk „Wejdź do osady X”. Zgłoszenie #22 opisuje to trafnie.
- Panel składa się z kilku cienkich prostokątów o tej samej wadze, więc nic nie prowadzi wzroku.
- Ruch to małe romby i tekst „Ruch 3/3”; „1 / 1 / 4” obok ikony nie mówi, czym jest.
- „Runda” jest trzy razy: tarcza w rogu mapy, pasek dolny i „Cele”.
- Ramki kafli to jednakowa gruba złota obwódka; zakryte pola (rewers) krzyczą mocniej niż odkryte.

**Propozycje [I]:** osada jako kafel z obrazkiem (64–72 px) i znaczkiem „można budować” / „są rekruci”; klik otwiera osadę, więc przycisk „Wejdź do osady” znika. Rewers przygaszony o 10–15%, cieńsza ramka na zakrytych, złoto tylko na tym, co można teraz kliknąć. Jedna informacja o rundzie (tarcza i cel), dolny pasek bez niej.

### 3.2 Bitwa

**Kolejność i „czyja tura”**
- Olden Era [W]: duży pasek u góry, portrety w ramkach koloru strony, liczby w oddziale, romby z numerem rundy; aktywna jednostka jeszcze raz duża na dole, z umiejętnościami obok.
- Songs of Conquest [W]: ten sam pomysł na dole ekranu.
- HoMM V: pasek inicjatywy, na którym widać też kolej bohatera; część ataków przesuwa wroga dalej [Ź: [Giant Bomb](https://www.giantbomb.com/games/3030-1915/)].
- Into the Breach [W]: przycisk pokazuje numery 1–5 na polach, w kolejności, w jakiej zadziałają wrogowie.
- U nas [W]: „Kolejka” w dolnym pasku z małymi chipami, obok nazwa i „Ruch, potem atak”. Chipy bieżącej rundy są czytelne, następnej bardzo małe i przygaszone. Obwódka aktywnej jednostki jest, strona koloru słaba.

**Podgląd skutków**
- Olden Era [W]: przy celu dymek „0 czaszek, 36–50 (60%)”, czyli zabici i widełki.
- Into the Breach [Ź]: gra pokazuje każdy skutek, zanim się wydarzy; autorzy „poświęcali fajne pomysły dla jasności” i wolą animowany dymek od opisu słowami [[Game Developer](https://www.gamedeveloper.com/design/-i-into-the-breach-i-dev-on-ui-design-sacrifice-cool-ideas-for-the-sake-of-clarity-every-time-)].
- Wesnoth [Ź]: z okna ataku otwiera się tabela „Damage Calculations” z szansą zabicia [[forum](https://forums.wesnoth.org/viewtopic.php?p=641941)].
- U nas [W w kodzie i na zrzucie]: podgląd nad celem z rozbiciem na składniki i czerwoną poświatą przy zabiciu (`ArenaBoard.tsx`). **To jest dobre, zostawić.** Brakuje tylko pytania z drugiej strony: „co mi grozi, jeśli tu stanę” (częściowo daje to Ctrl na jednostce wroga, ale tego nie widać) [I].

**Statusy**
- Slay the Spire [W]: ikony z liczbą pod paskiem życia, słowa kluczowe otwierają mały dymek (np. „Exhaust: usunięta do końca walki”).
- AoW4 [Ź]: dodali dymki z liczbą stosów i czasem trwania, żeby nie otwierać karty jednostki [[patch Wyvern](https://www.paradoxinteractive.com/games/age-of-wonders-4/news/age-of-wonders-4-wyvern-update-patch-notes)].
- U nas [W]: znaczek nad figurką i długi opis w panelu bocznym („+5 maks. Ż do końca bitwy (Eliksir Żywotności)”). Znaczki są bardzo małe. Zgłoszenie #31 mówiło o braku znacznika efektu (znaczniki trucizny i ognia poprawione w „W przygotowaniu”).

**Układ**
- Obraz areny zajmuje środek, a heksy, jednostki i paski życia są małe w porównaniu z Olden Era i SoC, gdzie figurka jest większa niż pole [W]. Żubr i inne duże bestie właśnie powiększono.
- Boczne panele to w 70% pusta zieleń [W]. King's Bounty i SoC dają w to miejsce portret dowódcy z kilkoma liczbami, a KB także dziennik ciosów na dole.
- King's Bounty II to przestroga: recenzje narzekały na brak dymków w walce i dymki nachodzące na siebie [Ź: [GameGrin](https://gamegrin.com/reviews/kings-bounty-ii-review), [Culture Vultures](https://culturedvultures.com/?p=162811)].

**Przed bitwą**
- Songs of Conquest [W]: okno z dwoma dowódcami naprzeciw siebie, „Threat Level: Worthy”, mapką rozstawienia i trzema przyciskami: wycofaj, walka ręczna, szybka. To najlepszy wzorzec okna, jaki znalazłem.
- U nas [W]: wybór pomocników to ładne karty na zielonym tle; ocena siły przeciwnika nie jest na tym ekranie.

### 3.3 Osada i budowanie

**U innych [W]:**
- HoMM III i Olden Era: miasto to duży obraz, budynki widać tam, gdzie stoją. Rekrutacja w HoMM III to siatka kafli „budynek + stwór + 7 statystyk + dostępne”.
- Songs of Conquest: miasto rośnie prosto na mapie świata.
- AoW4 i Polytopia: drzewko jako okrągłe węzły z ikoną, rozchodzące się od środka, linie świecą tylko tam, gdzie droga jest otwarta. Tekst dopiero w dymku.
- Hero's Hour: siatka małych kafli budynków, po prawej rekrutacja, na dole garnizon, wszystko w jednym oknie.

**U nas [W]:**
- Malowany ekran osady jest bardzo dobry i mocniejszy niż u Hero's Hour. Zostawić.
- Rada Osady to jasnozielone i szare **płaskie prostokąty z cienkimi kreskami** na malowanym tle: wygląda jak schemat blokowy (zgłoszenie #19). Tekst w kaflach jest drobny („Najpierw: siedlisko poziomu 3.”), legenda ma 6 kolorów.
- Stan kafla niesie sam kolor (zielony, jasnozielony, niebieski, żółty, różowy): źle dla daltonistów i trzeba zerkać do legendy.
- Pasek dolny osady ma inną ramkę (brązowy ornament) niż ten sam pasek w Radzie (zielony). Dwa style na jednym ekranie.
- Przycisk „Zbuduj” na węźle i powrót z wyrastającym budynkiem są już zrobione.

**Propozycje [I]:** kafel = obraz budynku w okrągłym lub tarczowym medalionie, nazwa pod spodem, koszt ikonami; stan jako **znaczek w rogu** (✔ stoi, młotek można, worek brakuje surowców, kłódka wymaga budynku) plus stopień szarości; linie malowane jak ścieżka albo gałęzie, świecące dla dostępnych; legenda znika. Siedliska „albo–albo” w jednej ramie z napisem „wybierasz jedno”. Koszary: po postawieniu siedliska propozycja werbunku już jest; w drzewku dodać znaczek „rekrut czeka” (#23).

### 3.4 Wybór umiejętności i bohater

**U innych [W]:**
- Songs of Conquest („New Level”): wstążka z portretem, poziom w medalionie, **linia rozgałęziająca się na trzy karty**, nad każdą etykieta „Ulepsz / Nowa / Dowodzenie”, obecna i nowa wartość (+10 → +20). Cała karta jest przyciskiem.
- HoMM III: ekran bohatera to sylwetka z miejscami na artefakty, statystyki jako duże ikony z liczbą.
- AoW4: postać w środku, przedmioty dookoła, lista zdolności z ikonami po prawej.

**U nas [W]:**
- Karty są kremowe, gładkie, bez ramki i z małym zielonym „Wybierz” na różnej wysokości (zgłoszenie #16).
- Nad kartami stoi akapit sześciu linii o tym, skąd się bierze PD. Na telefonie poziomo przez to **karty wypadają poza ekran**.
- Przy graniu we dwoje na jednym ekranie spod okna przebijał ekran przekazania urządzenia („Runda 2”, „Przekaż urządzenie”) **[W, przez hak testowy; do sprawdzenia w zwykłej grze]**.
- Ekranu bohatera z dużymi statystykami nie mamy; wszystko siedzi w wąskim panelu.

**Propozycje [I]:** karta z pergaminu w wspólnej ramie, cała klikalna (bez „Wybierz”), etykieta „Nowa” / „Ulepszenie I → II”, obecna → nowa wartość; historia PD pod ikoną „?” jako dymek. Na telefonie karty obok siebie, ikona 56 px, bez przewijania.

### 3.5 Samouczek i pierwsze kroki

- George Fan (Plants vs. Zombies): najlepiej uczy wykonanie czynności; Soren Johnson woli dymki od samouczka [Ź: [GDC 2012 wg Game Developer](https://www.gamedeveloper.com/design/gdc-2012-10-tutorial-tips-from-i-plants-vs-zombies-i-creator-george-fan)].
- [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/basic/): samouczek interaktywny, teksty we własnym tempie.
- Into the Breach [W]: rozmówca z portretem w ramce przy tekście, jeden przycisk „Continue”. Songs of Conquest i Wesnoth tak samo: portret plus pas tekstu na dole.
- U nas [W]: 7 treningów, dymki, krąg podpowiedzi i okno powitalne to więcej niż u większości. Słabe jest samo okno: jasny prostokąt z cienką niebieską obwódką, systemowy w wyglądzie (#17), bez portretu; na desktopie zasłania panel „Cele”, na telefonie poziomo wychodzi poza ekran.
- **Propozycja [I]:** dymek w ramie pergaminowej, tytuł fontem tytułowym, portret Bajdurki (już opowiada wprowadzenie, obraz istnieje), licznik „2 / 6”, strzałka do tego, o czym mówi, i zawsze w całości w oknie przeglądarki.

### 3.6 Menu, okna, przyciski

- HoMM III [W]: **jeden** materiał i jedna rama wszędzie (czerwona skóra, złoto), przyciski to kwadratowe ikony, zatwierdzenie to zawsze ten sam ptaszek w prawym dolnym rogu, opis pod kursorem w pasku stanu.
- Songs of Conquest [W]: jedna ciemna śliwkowa rama, wstążka lub tarcza na górze, „×” wystający na rogu, trzy rangi przycisków (główny zielony z obwódką, dodatkowy granatowy, nieaktywny wyszarzony).
- Olden Era: po krytyce „za czysto, za nowocześnie” przesunęli interfejs w stronę klasycznych Heroesów [Ź: [ixbt, dziennik 8.03.2026](https://ixbt.games/en/news/2026/03/08/heroes-of-might-and-magic-olden-era-peredelali-posle-kritiki-interfeis-stal-blize-k-klassiceskim-geroiam.html)]. To potwierdza nasz kierunek.
- [XAG 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112): te same elementy w tych samych miejscach na każdym ekranie, pełna obsługa klawiaturą, zawsze droga powrotu.
- U nas [W]: menu główne i wybór trybu wyglądają dobrze. Ale przyciski występują w co najmniej pięciu wyglądach (pergaminowy, zielony `prim`, czerwony „Wyjdź z gry”, niebieski „Dla testerów”, kafle menu) i ośmiu rozmiarach klas; zaokrąglenia 4, 5, 6, 8, 9, 10, 12, 14 px (`styles.css`). Okno Opcji miesza suwaki, pola wyboru i przyciski w trzech wielkościach bez działów.

### 3.7 Dymki i objaśnienia

- AoW4: dymki zagnieżdżone, w dymku można najechać na kolejne pojęcie [Ź: [zapowiedź SI](https://videogames.si.com/features/age-of-wonders-4-preview)].
- SoC [W]: dymek czaru: nazwa, cytat klimatyczny, „opis”, koszt, czerwone „czego brakuje”.
- U nas: własne okienko pergaminowe pod prawym przyciskiem i dymki (`details.tsx`, `QuietTitles.tsx`) [W w kodzie]. **[I]** Dodać stały układ (tytuł, liczby ikonami, opis, czerwona linia „dlaczego teraz nie można”) i podkreślone słowa kluczowe (Trucizna, Unieruchomienie, Tarcza) z dymkiem w kartach, umiejętnościach i samouczku.

### 3.8 Ustawienia i dostępność

- [XAG 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101): na PC tekst min. 18 px przy 1080p (mierzone z wydłużeniami liter), skalowanie do 200%, odstęp wierszy 1,5, opcja prostego fontu. [Contrast, XAG 102](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102).
- Informacji nie przekazywać samym kolorem [Ź: GAG]. SoC poprawiał kolory siatki dla deuteranopii i dodał w 1.12 osobny tryb dotykowy [Ź: [changelogi](https://www.songsofconquest.com/changelogs)].
- Olden Era dostało minus za brak skalowania interfejsu (recenzje Steam Deck) [Ź: [RPG Site](https://www.rpgsite.net/feature/20247-heroes-of-might-and-magic-olden-era-steam-deck-recommended-settings-early-access-online-multiplayer)].
- U nas [W]: tempo botów, szybkość animacji, dźwięk, język; `prefers-reduced-motion` i obwódki fokusu są w CSS. **Brak:** skali interfejsu i tekstu. W CSS dużo tekstu 11–14 px; drzewko i pasek dolny na 1600×900 są drobne [W]. Ważne przed Steamem i Steam Deckiem [I].

### 3.9 Telefon (i później Steam Deck)

- Polytopia [W]: kilka dużych okrągłych przycisków z podpisami, mapa na całym ekranie. SoC: dotyk „stuknij, potem potwierdź” i osobne większe kontrolki [Ź].
- U nas [W]: w pionie ekran „Obróć telefon” (dobrze); bitwa poziomo jest czytelna i oszczędna; osada poziomo działa; drzewko przewija się w dwóch kierunkach i mieści ok. 4 kafle; menu w pionie ma logo narysowane jakby dwa razy (duże blade pod spodem) i kafel „Nowa gra” z tekstem po jednym słowie w wierszu.

## 4. Co zrobić: lista z priorytetami

Priorytet: **A** teraz, **B** przed demem i zwiastunem, **C** później albo do rozważenia.

### Zmienić

| # | P | Co | Rozm. | Koszt | Zgł. |
|---|---|---|---|---|---|
| Z1 | A | Dymek samouczka zawsze w oknie (telefon poziomo: dziś ucięty) | S | 0 | |
| Z2 | A | Wybór umiejętności na telefonie: karty widoczne bez przewijania; historia PD do dymka | S | 0 | |
| Z3 | A | Sprawdzić i usunąć przebijanie ekranu przekazania spod wyboru umiejętności | S | 0 | |
| Z4 | A | Jeden szablon okna (rama, wstążka, „×” nie na ozdobniku) dla wszystkich okien, w tym samouczka i potwierdzeń | M–L | 0 (istniejące narożniki i pergamin) | 17, 19 |
| Z5 | A | Trzy rangi przycisków i dwa rozmiary (patrz 5.2) | M | 0 (opcjonalnie malowane tła ok. 20 CU) | 17 |
| Z6 | A | Karty umiejętności: pergamin w ramie, cała karta klikalna, „I → II” | M | 0 | 16 |
| Z7 | B | Rada Osady: medaliony, znaczki stanu zamiast kolorów, malowane linie, bez legendy | L | 0; z malowanymi węzłami ok. 20–40 CU | 19 |
| Z8 | B | Sekcja „Osady” jako kafle z obrazkiem i znaczkami; usunąć „Wejdź do osady X” | M | 0 (obrazy osad są) | 22 |
| Z9 | B | Ramki kafli: cieńsze i przygaszone na zakrytych, wyraźne na dostępnych i pod kursorem | M | 0; nowe malowane ramki ok. 15 CU | 22 |
| Z10 | B | Liczby skarbów, czarów i zasobów: jeden ozdobny znaczek (medalion, złoto na ciemnym) | S | 0 | 14, 15 |
| Z11 | B | Ikony zamiast napisów i słabych ikon: „do ataku”, przewiń, runda, kryształy, kryształ przy bohaterze, klepsydra | M | ok. 10–25 CU (arkusz 8 ikon ≈ 4 CU + powtórki) | 13, 27, 30 |
| Z12 | B | Kolejka bitwy na desktopie: większe portrety w barwie strony, wyraźny podział rund. Telefonu nie ruszać (decyzja 17.11) | S–M | 0 | |
| Z13 | B | Minimalny tekst: nic poniżej 14 px w projekcie, opisy 16–18 px | M | 0 | |
| Z14 | B | Okno Opcji w działach: Dźwięk, Gra, Wygląd, Zapis | S | 0 | |
| Z15 | C | Menu w pionie: podwójne logo i łamanie kafli | S | 0 | |

### Dodać

| # | P | Co | Rozm. | Koszt |
|---|---|---|---|---|
| D1 | A | Żetony projektu w CSS (kolory, promienie, odstępy, rozmiary tekstu) i komponenty `Window`, `Button`, `Badge` | M | 0 |
| D2 | B | Okno przed bitwą: obie strony naprzeciw siebie, **ocena zagrożenia** słowem i kolorem (łatwa, wyrównana, groźna), „Walcz” / „Cofnij się” | M | 0 (liczy się z potencjału jednostek) |
| D3 | B | Przycisk końca tury mówi, co czeka: „Masz ruch”, „Można budować”, „Nowa umiejętność”; klik w znaczek prowadzi na miejsce (pytanie o punkty ruchu już jest) | M | 0 |
| D4 | B | Słowa kluczowe z dymkiem i jeden układ dymka z linią „dlaczego nie można” | M | 0 |
| D5 | B | Skala interfejsu w Opcjach: 100 / 115 / 130% | M–L | 0 |
| D6 | B | Portret narratora i licznik kroków w samouczku | S | 0 |
| D7 | C | „Zagrożone pola”: widoczny przełącznik zasięgu wrogów (dziś tylko Ctrl na jednostce) | S–M | 0 |
| D8 | C | Boczne panele bitwy: duży portret bohatera z liczbami i 3–4 ostatnie ciosy z dziennika | M | 0 |
| D9 | C | Ekran bohatera (statystyki jako ikony, artefakty na sylwetce, umiejętności jako medaliony) | L | ok. 10 CU |

### Usunąć

| # | P | Co |
|---|---|---|
| U1 | A | Akapit o zasadach PD z okna awansu (zostaje dymek i instrukcja) |
| U2 | B | Przycisk „Wejdź do osady X” (po Z8) |
| U3 | B | Legendę kolorów w Radzie Osady (po Z7) |
| U4 | B | Powtórzoną informację o rundzie w dolnym pasku mapy |
| U5 | B | Niebieskie i cyjanowe obwódki w oknach gry (zostają tylko jako fokus klawiatury i zasięg) |
| U6 | C | „Zgłoś błąd” z głównego paska w wydaniu na Steam (zostaje w Opcjach) |

## 5. Jeden system wyglądu (propozycja)

Opiera się na tym, co już jest w `styles.css`; nie zmienia stylu HoMM3-like ani fontów (bez Cinzel).

### 5.1 Rama okna
- **Jedna rama:** `.gf` z czterema narożnikami i klejnotem, wnętrze w barwie frakcji (slate), na nim w razie potrzeby arkusze pergaminu. Tytuł zawsze na **wstążce** nad górną krawędzią.
- Trzy warianty, różniące się tylko wielkością: **okno** (duże, z narożnikami), **karta** (pergamin w cienkiej złotej ramie, bez narożników: umiejętności, budynki, wybory), **dymek** (pergamin, 1 px ciemnego + 2 px złota: podpowiedzi, samouczek).
- „×” w stałym miejscu, **poza** narożnikiem (odsunięty o szerokość ozdobnika), 40 px (44 px na dotyk).
- Przyciski okna na dole, na środku: po prawej główny, po lewej powrót. Enter zatwierdza, Esc wraca.
- Promienie: tylko 6 px (przyciski, znaczki) i 10 px (karty), koła dla medalionów.

### 5.2 Przyciski
| Ranga | Wygląd | Użycie |
|---|---|---|
| Główny | zielony `prim` w złotej obwódce (kolor frakcji można dodać później) | jeden na ekran: Zakończ turę, Dalej, Zbuduj, Walcz |
| Zwykły | pergamin `plate parch` | wszystko inne |
| Groźny | ciemnoczerwony, ta sama rama | wyjście, porzucenie, usunięcie |
| Ikonowy | okrągły medalion z malowaną ikoną i dymkiem | zamknij, przewiń, skarby, zoom, dziennik |

Rozmiary: **M** (36 px, tekst 16) i **L** (48 px, tekst 19); na dotyk nie mniej niż 44 px. Nieaktywny: szarość i dymek z powodem. Niebieski „Dla testerów” jako wyjątek tylko w wersji testowej.

### 5.3 Typografia
- Tytuły: Eagle Lake (`--title`) na wstążkach, nazwy okien, kart i osad. Nie w długim tekście.
- Treść: EB Garamond (`--body`), waga 500–600.
- Skala: 14 (najmniejsze etykiety), 16 (treść), 18 (opisy na pergaminie), 22 (nagłówek karty), 28 (tytuł okna).
- Liczby: EB Garamond 800, cyfry liniowe i tabelaryczne, w medalionie lub na ciemnej plakietce ze złotą obwódką.
- Kapitaliki z rozstrzeleniem tylko dla krótkich nagłówków sekcji.
- Do rozważenia opcja „prosty font” (XAG 101).

### 5.4 Kolory
Zostają `--ink #2B1D10`, `--cream #F7EDD2`, `--gold #E8C46A`, `--gold-dark #8E6214`, `--text #EDE0C2`. Dodać: `--ok #3E8E4A`, `--warn #C98A1E`, `--danger #A8321F`, `--magic #6E4BB5`, `--focus #9EE4FF`. Barwy frakcji wg `docs/frakcje/BARWY.md`. Stan zawsze: kolor **i** znaczek.

### 5.5 Ikony
- Malowane, bez krążka tam, gdzie są w tekście; w medalionie tam, gdzie są przyciskiem (jak ustalone wcześniej: malowane, `medium`, własne dymki).
- Jedna ikona = jedno znaczenie w całej grze (złoto, drewno, ruda, pył, Ż, atak, inicjatywa, ruch, kryształ, runda, skarb, czar).
- Rozmiary 18 (w tekście), 24 (paski), 40 (przyciski), 64 (karty).
- Surowce różne **kształtem**, nie tylko kolorem (dziś tak jest, pilnować).
- Żadnych znaków tekstowych i emoji jako ikon (×, ♪, ▲, miecze w kafelku) w ostatecznej wersji.

## 6. Kolejność wdrażania

1. **Poprawki** Z1, Z2, Z3, U1 (S, 0 CU): od razu.
2. **Fundament** D1 + 5.1–5.4, potem Z4 i Z5 ekran po ekranie, z `telefon.ts` i `dotyk.ts` po każdym. Zamyka zgłoszenie o szablonie.
3. **Widoczne od razu:** Z6 (karty), samouczek (Z4 + D6), Z10.
4. **Mapa:** Z8 + U2, Z9, D3, U4.
5. **Rada Osady:** Z7 + U3. Przed pełną przebudową pokazać autorowi jeden próbny kafel i linię w dwóch wariantach.
6. **Bitwa:** D2, Z12, D4, potem D7, D8.
7. **Ikony** Z11 jednym arkuszem (potrzebna zgoda na CU).
8. **Przed Steamem:** D5, Z13, U6, przegląd dotyku i Steam Decka.

## 7. Do decyzji autora

1. Czy „ocena zagrożenia” przed bitwą (D2) ma pokazywać słowo, czy słowo i liczby?
2. Rada Osady: medaliony w drzewku (jak teraz, ładniej) czy drzewo z gałęziami (bardziej klimatyczne, więcej pracy i ok. 20–40 CU)?
3. Czy rama i przycisk główny mają zmieniać barwę z frakcją, czy zostać zielono-złote?
4. Ile CU na ikony i ramki? Propozycja: 25 CU na ikony teraz, ramki na istniejących zasobach.

Odpowiedzi (26.12.2026): 1 — samo słowo. 4 — na ikony można wydać do 200 CU, tyle ile trzeba, ale z głową. 2 i 3 — jeszcze otwarte
(uwaga do 3: narożniki ram, wstążki i przycisk główny już dziś przyjmują barwę frakcji w grze).
