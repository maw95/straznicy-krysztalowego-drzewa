# Decyzje

Kolejka decyzji autora. Zasada: rzeczy odwracalne Claude robi na rekomendowanej opcji i zapisuje to w „Przyjęte domyślnie”;
pyta tylko o rzeczy nieodwracalne albo artystyczne (styl, nazwy, kierunek zasad). Po decyzji wpis przechodzi do „Podjęte”.

## Podjęte (3.11.2026)

- Wydanie cyfrowe jest rozszerzane niezależnie od planszówki; zasady planszówki zamrożone jako tryb „Klasyczny” (`docs/archiwum/ROZBUDOWA_CYFROWA.md`).
- Cztery kierunki: mapy i cele, pełna ekonomia jak w Heroesach, nowe frakcje, kampania + wyprawa roguelike.
- Armia to drużyna pojedynczych jednostek (bez stosów); lista jednostek każdej frakcji zostaje rozszerzona (ok. 3 bohaterów + 7 jednostek).
- Zasoby: złoto, drewno, ruda/kamień + jeden rzadki, magiczny (nazwa niżej).
- Frakcje na premierę: Przymierze Świtu, Mroczna Horda + Żelazny Klan, Dzikie Stado, Królestwo Umarłych.
  Pozostałe (Wolna Kompania, Dwór Wiecznego Szronu, Pustynne Cesarstwo, Rój Puszczy, Bractwo Przypływu) jako DLC / aktualizacje.
- Workflow: ta kolejka decyzji, karta frakcji jako specyfikacja (`docs/frakcje/KARTA_FRAKCJI_SZABLON.md`), automatyczny balans symulacjami,
  przewodnik stylu i manifest zasobów (`assets.json`), arkusz kontaktowy do wyboru grafik, równoległe gałęzie z bramką jakości.

- Rzadki zasób nazywa się **Gwiezdny Pył**.
- Animacja jednostek: próbujemy animacji proceduralnej (warstwy, deformacja siatki, efekty, ruch w kodzie); ulepszenie
  bohaterów prawdziwą animacją dopiero po teście. Figurki 3D są zastępowane jednostkami 2D (potwierdzone po teście ze Smokiem, patrz niżej).
- Styl: mroczniejszy tylko dla jednostek Hordy i neutralnych (strażnicy); pozostałe grafiki (karty, kafle, interfejs, Przymierze) zostają.
- Usługa AI do grafik: wybór pozostawiony Claude'owi, z wymogiem taniej subskrypcji (nie płatności za zużycie).
  Wybrane: **Scenario** (plan płatny, miesięczny kredyt, oficjalny serwer MCP). Do sprawdzenia przed dłuższym użyciem:
  czy MCP/API działa na najtańszym planie, licencja komercyjna, spójność postaci. Plan awaryjny: Leonardo.ai (tańszy), fal.ai (płatność za użycie).

- **Pozycjonowanie rodzinne:** „przygoda w stylu Heroesów, która rośnie razem z dziećmi”; priorytet: hotseat, tryb rodzinny,
  wspólna gra rodzic + dziecko.
- **Drabinka złożoności** (Przygoda → Wyprawa → Królestwo → Imperium → Legenda), każdy poziom jako preset przełączników;
  najprostszy poziom jest flagowy, wyższe jako aktualizacje (`docs/archiwum/ROZBUDOWA_CYFROWA.md`).

## Formularz z 31.12.2026

- **Gry niezalogowanych:** zbierane, z informacją na ekranie startowym i wyłącznikiem (dół menu, Opcje). Gry online serwer zapisuje zawsze.
- **Muzyka:** kandydaci CC0 do bitwy brzmieli amatorsko, więc dwa utwory z ElevenLabs Music (120 CU). Przyjęte: Boss Battle Music (bossowie), The Old Tower Inn (osada Przymierza), Medieval: Exploration (kampanie i Turniej), Medieval: Defeat Theme (przegrana). New Sunrise odrzucony: przez większość czasu za cichy. Battle March tylko w wersji około minuty lub dłuższej.
- **Siła walki przed bitwą:** wystarczy prawy przycisk i okno po wejściu na pole; bez nowej podpowiedzi.
- **Dysk:** skasowane foldery uczenia stylu (gotowe pliki LoRA zostają w `~/lokalne-wideo/modele/lora/`) i modele 3D do druku (`docs/wersja_planszowa/druk3d/figurki`). `make modele` i `druk3d/eksport.sh` nie mają już z czego czytać; modele gry w `public/modele/` zostają.
- **Muzyka, druga runda:** oba nowe utwory bitewne zostają; z Fantasy Choir 1 i 2 jeden ma odpaść (do wskazania po odsłuchu). Battle March odrzucony: marsz oblężniczy ze Scenario (60 CU). Drugi utwór bossa i osady Przymierza: najpierw lokalny ACE-Step 1.5 po dostrojeniu, dopiero potem ewentualnie Scenario.
- **Nauka modelu muzyki:** nagrania orkiestry z domeny publicznej (Musopen) i fantasy na licencji CC0 (OpenGameArt). Autor chciał też Władcę Pierścieni, Heroes III i Olden Era; pominięte, bo są chronione prawem autorskim, a gra idzie na Steam.
- **Telefon:** gra i instalacja działają (temat zamknięty).
- **Okno z nowościami:** sam „X”, zawsze widoczny; przewija się tylko lista.

## Animacje i Rada Osady (29.12.2026)

- Budżet Scenario na poprawki animacji: do 100 CU, tylko na postawy Hydry, Goblina Szamana, Upiornej Łuczniczki i Żuka Gwardzisty (wydane 48 CU). Cała reszta lokalnie, 0 CU, z samego opisu ruchu (`lokalne.py free` i `take`).
- Królowa Skorpionów atakuje ogonem, włócznia zostaje nieruchoma. Ogień smoków to osobna animacja, nie rysunek w kodzie.
- Rada Osady: każda frakcja ma własną obręcz w stylu Przymierza i Umarłych: smukła, zdobienia równo po okręgu, bez klejnotów i dużych ozdób (`docs/frakcje/BARWY.md`). Linie bez klejnotów i poprzecznych pasków, wybrany wariant A: cienka złota nić z cieniem, a przy wybranym budynku poświata w kolorze frakcji, która płynnie się pojawia i znika.
- **Druga runda (29.12 po południu):** poświata linii w Radzie Osady słaba i szeroka; głowy Hydry ruszają się niezależnie od siebie; jednostka latająca nie maleje w locie; Król Burzy nigdy nie ma nóg. Ogień smoków przyjęty, głos Kapitana „ujdzie” (zostaje).

## Lokalny model w stylu gry (28.12.2026)

- **Zgoda na trening:** autor sprawdził, że wolno wytrenować prywatną LoRA na grafikach gry, na potrzeby tej gry. Nie udostępniamy ani LoRA, ani zestawu.
- **Model:** FLUX.2 klein 4B (Apache 2.0, trening od 12 GB, edycja według obrazów wzorcowych). Odrzucone: klein 9B (licencja niekomercyjna),
  FLUX.3 Image Klein (własna licencja, konto i akceptacja warunków), Z-Image (brak wydanej wersji do edycji).
- **Zestaw i ustawienia:** `scripts/animacje/lora_zestaw.py` (30 obrazów z opisami → `.tmp/lora-styl/zestaw`), `lora_styl.yaml` (ai-toolkit, 1500 kroków).
  Troll, Gwardzista Młota, Król Trytonów i Kot Szermierz są poza zestawem: służą do porównania.
- **Wynik (28.12):** pełny trening trwał godzinę (ok. 8 z 12 GB). Plik: `~/lokalne-wideo/modele/lora/gleamroot_styl_v1.safetensors`. Styl gry złapany; nowe postacie i sceny z samego opisu wyglądają jak nasze.
- **Zmiana pozy z postawy** (`lora_edycja.py`, 4 postacie spoza zestawu, 8 póz, po jednej próbie): postać zostaje podobna także bez LoRA; LoRA poprawia pozę i skalę, ale częściej psuje broń (podwójna maczuga, kilka trójzębów, miecz zamiast rapiera). Do użycia nadaje się 2 z 8. Pozy do animacji nadal ze Scenario.
- **Drugi trening, na pozach (zgoda autora 28.12):** 89 par „postawa → zamach / cios” z 45 folderów postaci (`lora_pary.py`, `lora_pozy.yaml`, 2000 kroków, ok. 9 z 12 GB, ok. 3 godz.). Uczony od zera, bez LoRA stylu, bo ta psuła broń. Czwórka testowa ta sama.
- **Wynik drugiego treningu (28.12):** skala i ustawienie ciała są już jak w grze, ale broń i szczegóły dalej się psują (druga maczuga, zgubiona lub przeniesiona tarcza, drugi ogon, ludzka twarz Kota). Do użycia ok. 3 z 8 póz przy jednej próbie; najlepszy etap to 1000 kroków (`~/lokalne-wideo/modele/lora/gleamroot_pozy_v1_000001000.safetensors`), dłuższy trening nie pomaga. Król Trytonów i Kot nie wyszli na żadnym etapie.
- **Więcej prób (28.12, `lora_proby.py`):** na każdą pozę 8 szybkich (klein-4B destylowany, 4 kroki, 6,5 s) i 3 dokładne (model bazowy, ok. 1 min). Szybkie są równiejsze i trzymają skalę. Udane 5 z 8 póz: Troll i Gwardzista w całości, u Króla Trytonów cios. Zamach Króla nie wyszedł ani razu, Kot w ciosie ma zawsze ludzką twarz i uszy. Kolory szybkiej wersji są cieplejsze niż w grze, zbroja Gwardzisty uproszczona.
- **Trzeci trening (28.12, `lora_pozy3.yaml`, 238 par w ciasnym kadrze, 2000 kroków, 3 godz. 37 min, 10,4 z 12 GB):** próg ustalony przed treningiem: co najmniej 3 z 4 postaci z dobrym zamachem i ciosem.
  **Wynik: 2 z 4, próg niespełniony.** Po 24 próby na pozę (2000 kroków w 1024 i 768 px, 1000 kroków w 1024 px; ok. 9,5 s na obraz 1024 px). Gwardzista: obie pozy. Kot: obie, z kocią twarzą, ale zamach wyszedł raz na 24.
  Troll: zamach dobry, przy ciosie za każdym razem ślad starej broni na plecach (gorzej niż po drugim treningu). Król Trytonów: zamach ani razu, cios najwyżej na granicy (cztery zęby, tarcza przy biodrze). Mniejszy obraz tego nie naprawia.
  Plik: `~/lokalne-wideo/modele/lora/gleamroot_pozy_v2_000002000.safetensors`.
- **Decyzja autora (29.12.2026):** pozy do animacji dalej ze Scenario (2,5 CU na jednostkę), koniec treningów na pozach; lokalny model stylu do szkiców, Wan 2.2 dalej robi ruch.
- **Próba innych grafik (29.12, `lora_szkice.py`, LoRA stylu, model destylowany):** 3 obrazy do kampanii, 3 portrety i 6 ikon z samego opisu, po 8 wersji; ok. 4 s na obraz, 0 CU. Wszystkie mają odpowiedniki w grze i nie było ich w treningu.
  Udane 5 z 12: smok w jaskini, król szkieletów, Kapitan Lis, klepsydra, żuk. Na granicy 4: Wiedźma Szronu (za różowa, cyfrowa) i medaliony pięści, wiatru i serca. Nieudane 3: król mórz z syreną (nogi, nadmiarowe trójzęby), Minotaur (małpia twarz, dwa topory), sandały.
  Wniosek: dobrze idzie jedna postać lub jeden przedmiot bez broni; kilka postaci i broń się psują. Kolory są mocniejsze i ostrzejsze niż w grze, czasem pojawia się fałszywy podpis w rogu.
- **Uwagi autora (formularz, 29.12.2026):** styl modelu to nasz styl. Obrazy do kampanii: lokalnie tylko szkice, gotowe ze Scenario. Portrety i ikony: na razie gorsze niż ze Scenario, ale autor widzi potencjał po odpowiednim treningu.
  Materiał jest: 205 obrazów kart i portretów (640×442) oraz ok. 170 ikon (96–256 px) i 680 plików ikon zdolności. Autor zlecił oba treningi 29.12 („Trenuj oba”).
- **Trening portretów i ikon (29.12, `lora_zestaw2.py`, `lora_portrety.yaml`, `lora_ikony.yaml`):** 190 kart (8 także w dużym rozmiarze, start z LoRA stylu) i 205 ikon (od zera), po 2500 kroków, ok. 1 godz. każdy. Próg ustalony przed treningiem: portrety 3 z 3, ikony co najmniej 5 z 6.
  **Wynik: portrety 2 z 3, ikony 3 z 6 (2 na granicy), próg niespełniony.** Lepiej niż przed treningiem: kolory portretów bliższe grze, Minotaur ma jeden topór, medaliony wypełniają kadr i mają ramkę podobną do naszej.
  Dalej źle: Minotaur ma małpi pysk, sandały to chodaki, pięść wygląda na drewnianą, chmura nie dmucha, a kompozycja wszystkich 8 wersji jest prawie taka sama. Według umowy: portrety i ikony zostają w Scenario, koniec treningów. Najlepszy etap to ostatni (2500), pliki w `~/lokalne-wideo/modele/lora/`.
- **Zasada autora (formularz, 29.12.2026), zastępuje „zostają w Scenario” dla portretów i ikon:** nową grafikę najpierw robimy lokalnie, najwyżej 3 próby; dopiero gdy żadna nie jest zadowalająca, bierzemy Scenario. Ikony autor uznał za w sumie dobre, niektóre portrety za udane.
- Treningu ani prób nie uruchamiać razem z kolejką animacji (karta i RAM): `~/lokalne-wideo/trenuj.sh <plik yaml>`.

## Podjęte (4.11.2026)

- **Autopilot dla warstw:** zatwierdzony (rodzic na wyższym poziomie, dziecko na tej samej mapie z automatycznie zarządzanymi warstwami).
- **Zakres premiery:** poziomy 1–2 drabinki (Przygoda, Wyprawa) + hotseat i tryb rodzinny; poziomy 3–5 jako aktualizacje.
- **Styl mroczniejszych jednostek:** poważniejszy, nie kreskówkowy.
- **Workflow usług AI, po jednej naraz:** najpierw Scenario (grafiki, test ze Smokiem). ElevenLabs (efekty dźwiękowe, muzyka, głosy)
  sprawdzamy dopiero przy dźwięku, najpierw na próbce. Higgsfield (wideo) odłożony do trailera.
  Scenario to źródło statycznych grafik; ruch jednostek zostaje animacją proceduralną w kodzie.
- **Scenario, plany (ustalenia z 4.11):** trening własnego modelu tylko na Pro/Max/Enterprise (25 obrazów treningowych na model
  na Pro, 1 trening naraz). API i MCP działają od Startera (15 $/mies., 1500 CU wspólnych dla aplikacji, API i MCP; na Starterze
  po wyczerpaniu CU generowanie staje do odnowienia). Wszystkie płatne plany mają pełną licencję komercyjną bez tantiem; Free
  tylko do testów. Support (wstępna odpowiedź, prawdopodobnie automatyczna; nie potwierdzona jeszcze przez człowieka): po spadku
  z Pro na Starter wytrenowane modele zostają w bibliotece i można ich używać (też przez API/MCP); nowych modeli nie wytrenujemy
  bez powrotu na Pro. Plan: Starter teraz; Pro na miesiąc dopiero do treningu stylu, po przygotowaniu 20–25 obrazów treningowych.
  Anulowanie do Free kasuje zasoby i modele po 30 dniach, a klucze API przestają działać: nie schodzimy do Free.
  Animacje: Scenario ma metodę sprite sheetów z wideo (Seedance/Pixverse + ręczny wybór klatek), traktowaną jako plan B dla bohaterów.
- **Animacja szkieletowa** (2D skeletal, np. Spine/DragonBones) zamiast proceduralnej: rozważona, odłożona. Lepsza jakość ruchu, ale
  każda postać wymaga pocięcia na części i rigu (ok. 40 postaci na premierę). Wracamy do niej tylko dla bohaterów, jeśli po teście
  ruch proceduralny wyda się zbyt sztywny.

- **Test Scenario ze Złotym Smokiem (4.11): pozytywny.** MCP podłączone (OAuth, plan Starter). Model GPT Image 2.5 Flare
  (ok. 2 CU za obraz 1024 px, jakość „high”, tło „transparent”) daje czysty PNG z prawdziwą przezroczystością, bez wycinania tła.
  Na arenie sylwetka jest czytelna już w rozmiarze jednego pola, a złoto dobrze odcina się od ciemnej areny. Droższy model
  (Sunburst, ok. 12 CU) niepotrzebny na razie. Otwarte: spójność całej frakcji (trening stylu na Pro) i animacja.
- **Animacja przez deformację jednego obrazu: odrzucona (4.11).** Siatka 32×32 z ruchem skrzydeł, ogona i głowy na pojedynczym
  PNG daje rozciąganie rogów, łap i ogona (ogon schowany pod skrzydłem się wydłuża i kurczy), bo obraz nie ma osobnych części.
  Poprawki masek nie pomogły. Nie wracamy do tej metody. Do sprawdzenia: postać w osobnych warstwach (skrzydła, tułów, głowa,
  ogon) animowana jak lalka, z warstwami z generatora AI (edycja obrazu) lub z ręcznej separacji.
- **Animacje jednostek: krótkie filmiki z AI (4.11).** Zestaw na jednostkę: ruch/lot (pętla), atak, śmierć. Bezczynność to nieruchomy
  obraz, trafienie robimy w kodzie (drgnięcie, błysk, cofnięcie; filmik dorobimy, gdy efekt nie wystarczy). Jednostka jest zwrócona
  w jedną stronę, druga strona to odbicie lustrzane w kodzie.
  Śmierć: klatka początkowa = stojąca jednostka, końcowa = osobno wygenerowany obraz martwej; ostatnia klatka zostaje na planszy
  jako trup. Wskrzeszenie = ta sama animacja odtworzona od tyłu.
- **Martwe jednostki zostają na planszy, ale nie zajmują heksa** (jak w Heroesach): inne jednostki mogą po nich chodzić.
  Wymaga zmiany silnika bitwy w trybie rozszerzonym (tryb „Klasyczny” bez zmian).
- **Animacje Złotego Smoka (4.11): zaakceptowane** (lot: wzbicie + pętla + lądowanie jako wzbicie od tyłu; śmierć). Autor: „jak na animację
  z AI nieźle”. Szczegóły potoku, lekcje i koszty: `docs/grafika/POTOK_ANIMACJI.md`. Pierwszy test poniżej (obiecujący, z poprawkami). Potok: obraz jednostki na zielonym tle (przesłany do Scenario)
  → P-Video 2 (3 s, 720p, 24 kl./s, klatka początkowa i końcowa, 15 CU) → wycięcie tła ffmpeg `chromakey` → klatki PNG z alfą.
  Lot: skrzydła naprawdę machają, pętla się domyka. Śmierć: płynny upadek, ostatnia klatka zgodna z obrazem trupa. Złoto nie znosi
  filtra `despill` (przebarwia na czerwono): wycinamy bez niego. Do poprawy: zostawić margines w kadrze (skrzydła i ogon wychodziły
  poza kadr), zielona poświata na krawędziach i półprzezroczystych błonach skrzydeł (próba z niebieskim tłem), artefakty modelu
  w środku śmierci (oderwany fragment ogona). Prompt ze słowem „struck down” zablokował filtr treści (przemoc), a zadanie i tak
  zostało naliczone: opisy śmierci formułować łagodnie („settles down, lies still”).
- **Koszty (rzeczywiste, 4.11):** obraz GPT Image 2.5 Flare 1024 px, jakość „high”: ok. 14 CU (nie ok. 2 CU z katalogu; kosztuje też
  podanie obrazu referencyjnego); klip P-Video 2 720p 3 s: 15 CU. Na jednostkę (obraz bazowy, obraz trupa, 3 klipy) ok. 75 CU, ok. 40 jednostek
  to ok. 3000 CU bez poprawek: kilka miesięcy Startera albo Pro (5000 CU). Zużyte do tej pory: 100 CU z 1500.
- **Duże jednostki zajmują 2 heksy** (jak w Heroesach); jednostka może być większa niż pole. Mechanika zajmowania dwóch pól
  do zaprojektowania osobno (zasady planszówki zamrożone w trybie „Klasycznym”).
- **Widok z boku** (jak postacie w Heroes III) jest w porządku; nie dążymy do widoku z góry.
- **Figurki 3D znikają z wersji komputerowej:** zastępują je grafiki 2D z AI (figurki zostają tylko w wersji planszowej).
  Stare figurki i nowe grafiki nie mogą współistnieć w jednej frakcji, więc wymiana idzie frakcjami, nie pojedynczymi jednostkami.

- **Atak Złotego Smoka: zionięcie ogniem (4.11), klip wygenerowany.** Jedna próba, 15 CU, klatka początkowa = smok stojący, 3 s. Wyszło
  czytelnie (zamach głową, strumień ognia, powrót do pozy); ogień ucięty przez prawą krawędź kadru. Szczegóły: `docs/grafika/POTOK_ANIMACJI.md`.

## Czekają na decyzję

0. **Przegląd konkurencji na Steamie ręcznie** (tagi Family Friendly, Local Co-Op, Turn-Based Strategy) i test z 5–10 parami
   rodzic + dziecko: odłożone, na razie się tym nie przejmujemy.


1. **Dalsze kroki animacji:** (klip ataku zrobiony), test trafienia w kodzie, pętla chodu dla jednostki naziemnej, potem integracja z grą
   (arkusze klatek, jednostki na 2 heksy, trup bez zajmowania heksa). Potok: `docs/grafika/POTOK_ANIMACJI.md`.
2. **Odniesienia wizualne do mrocznego stylu** dla Hordy i neutralnych: Claude dobiera propozycje, autor ocenia.
   Kierunek: bardziej poważny, mroczny.

## Przyjęte domyślnie (do przejrzenia)

- Zasoby na mapie: kopalnie dają dochód co rundę; cykl tygodniowy = 7 rund (etap 2 w `docs/archiwum/ROZBUDOWA_CYFROWA.md`).
- Kolejność prac: etap 0 (pole `ruleset`) → pierwszy cel (punkty kontrolne) → generator map (prostokąt).

## Podjęte (13.11.2026): poziom 3, premiera, menu

Pełna lista w `BACKLOG.md`.
- **Premiera dopiero po poziomie 5** (zastępuje „poziomy 1–2” z 4.11 i „poziomy 1–3” z 12.11). Na premierę: poziomy 1–5 i dwie obecne frakcje; nowe frakcje, kampania i Ekspedycja (dawna „wyprawa roguelike”) po premierze.
- **Poziom 3:** tylko złoto w małej skali (najtańsze 1, dochód osady 1–2); złoto tylko z osad, kopalń i skrzyń (w skrzyni: artefakt albo złoto); brak utraty złota po porażce; kasa, skarby i pomocnicy wspólni dla frakcji; osady z narzuconą frakcją (połowa mapy), przejęcie przez wejście, zachowują budynki, obcy właściciel ma dochód, targ i szpital bez rekrutacji; budynki kupowane; 7 pomocników na frakcję (poziomy 1–5), maks. 5 w drużynie, bez kopii jednostek; ceny z symulacji, bez limitu zakupów; „Podbój” na poziomie 4.
- **Interfejs:** przebudowa menu (Nowa gra / Wczytaj grę → Ten komputer / Przez internet), zapisy pod nazwą (online na koncie hosta), 6 graczy w rywalizacji i 3 w koopie, poziomy układ telefonu w partii, gotowe mapy w jednym rozmiarze.
- **Nazwy poziomów:** bez zmian (Przygoda, Wyprawa, Królestwo, Imperium, Legenda).

## Podjęte (18.11.2026): menu, zapisy Kampanii i Ekspedycji

- **Menu:** strona 1 = Nowa gra / Wczytaj grę (+ mały link „Wersja planszowa”); strona 2 = tryb (Rywalizacja, Kooperacja, Arena, Kampania, Ekspedycja); strona 3 = Ten komputer / Przez internet (tylko dla trzech pierwszych trybów); dalej kreator: poziom złożoności (poza areną), cel (od Wyprawy), mapa z wielkością, gracze i trudność. Ekran wyboru „cyfrowa / planszowa” zniknął: planszówka to bonus, wybierany za każdym razem od nowa (nie jest pamiętana jako domyślna).
- **Zapisy:** Kampania zapisuje się jak zwykła partia (podpis z nazwą scenariusza na liście). Ekspedycja zapisuje się sama między bitwami; w jej bitwie nie ma ręcznego zapisu (jedno życie).
- **Wyjście z bitwy Ekspedycji:** zwykła wyprawa zachowuje bitwę w stanie, w jakim ją zostawiono („Wróć do bitwy”, osobny klucz `skd-expedition-battle`), więc nie ma darmowej powtórki; wyjście z wyprawy dnia kończy ją (liczą się dotychczasowe etapy, wynik idzie do rankingu).

## Podjęte (30.12.2026): formularz przeglądu

- **Planszówka jest gotowa** i nie wracamy do niej w planach.
- **Mapa i osady:** osady w panelu jako kafle z obrazem, bez osobnego przycisku; zakryte pola przyciemnione, także w kolorach innych frakcji; wejście na pole z chatką otwiera okno.
- **Bitwa:** kolejka większa, portrety prostokątne z zaokrąglonymi rogami; boki ekranu zostają puste; ładniejsze paski życia; ikony efektów narysowane od nowa, premia bohatera pokazywana jako zwykła ikona ataku z liczbą; zasięgu wszystkich wrogów naraz nie robimy, wystarczy Ctrl. Macki Krakena zostają w bitwie.
- **Opcje** podzielone na działy, wielkość interfejsu i większe małe teksty zrobione razem. Słowa kluczowe z objaśnieniem. Znak budynków, które się wykluczają: skrzyżowane deski.
- **Karty:** poziom jednostki dyskretnie na dole karty, na prawo od klejnotu. Strażnicy też mają poziom, liczony z siły bojowej; silniejsi od pomocników VI poziomu mają VII. Autorowi podoba się, żeby część neutralnych była silniejsza od jednostek frakcji, jak w Heroes III.
- **Jednostki:** Sroka Złodziejka +1 Życia; strzał Wiewiórki działa też bez Kruka; Król Burzy i Lawowy Ślimak bez zmian; Szronowy Paź strzela z łuku.
- **Animacje:** orzeł, gryf i harpia stoją na ziemi, wzbijają się i lądują; atak zaczyna się i kończy na ziemi, nie w locie.
- **Balans:** rozegrane przez ludzi partie zapisujemy (lokalnie i na serwerze), analizujemy i na ich podstawie poprawiamy bota (`docs/pomiary/PLAN_GIER.md`).

## Podjęte (31.12.2026, wieczorny formularz i zgłoszenia z gry)

- **Ramki:** pnącza także w menu głównym; złota krawędź zaokrąglona i ciągła na rogach, na samym rogu gałązka z liśćmi (menu i rozgrywka).
- **Poziom walki:** emalia w cienkiej złotej ramce.
- **Mantykora** przyjęta. **Fantasy Choir:** zostają oba utwory. **Marsz oblężniczy** z lokalnego modelu przyjęty. Boss i osada Przymierza: próbować dalej lokalnie, a gdy się nie uda, wolno użyć Scenario (ok. 60 CU za utwór).
- **Harpia:** postać na arenie dopasowana do portretu, nie odwrotnie.
- **Stojące jednostki się ruszają** (oddech, skrzydła); w Opcjach wyłącznik.
- **Strzelec** wybiera atak albo ruch: to zasada, nie błąd. Kret, pająk i ewentualny cios strzelca po ruchu: propozycje w formularzu (`bal-kret`, `bal-pajak`, `zas-strzelec-wrecz`), silnik bez zmian do końca gier z planu.

## Podjęte (31.12.2026, formularz po południu i 13 zgłoszeń z gry)

- **„Twoje partie”:** paski zwycięstw z ikonami trybów, pierścień z procentem, punkty z rangą; bez liczby rozegranych gier. Progi rang: 0, 75, 200, 400, 700, 1100, 1700 (`src/ui/rank.tsx`).
- **Harpia** przyjęta. **Stojące jednostki** przyjęte w pilotażu. **Animacje generujemy tylko w nocy**, chyba że autor powie inaczej (31.12 kazał ruszyć od razu po formularzu).
- **Muzyka:** osada Przymierza A z lokalnego modelu; drugi boss ze Scenario (lokalny wychodził zbyt prosty).
- **Kret:** podkop na 7 pól, cios po wynurzeniu, 3 Ataku, 5 Życia. **Premia za stanie** (`standShot`) od drugiej aktywacji bez ruchu, także u Gundara, Łuczniczki Karawany i Świetlikowej Łuczniczki (zmierzone: bohaterowie słabną o 0,02–0,05, nadal są w górnej części swoich frakcji).
- **Strzelec może podejść i uderzyć wręcz** w jednej aktywacji (zmienia wcześniejsze „atak albo ruch”). Kara 1/2 lub 1/3 tylko wtedy, gdyby strzelcy byli za mocni: pomiar mówi, że nie są (−0,003), więc cios jest pełny. Bot podchodzi do wroga tylko wtedy, gdy ze swojego miejsca nie ma do kogo strzelić; Król Burzy przed wrogiem odskakuje daleko i strzela.

## Podjęte (31.12.2026, wieczorny formularz)

- **Nowe zasady i mapa bez odciętych pól włączone od razu** (gałąź `zasady-po-grach` połączona); autor zaczyna nową grę, więc partia z ziarnem 939362 nie jest już wiążąca.
- **Wartownik z Brązu:** 10 Życia, 4 Ataku.
- **Rangi:** wyższe i coraz dłuższe progi (0, 150, 450, 1000, 2000, 3800, 7000); ostatnia to „Legenda”, nie „Kryształowe Drzewo”. „Twoje partie” tej samej szerokości co przyciski; bez kryształków i rombów, płaskie paski z przegrodą taką jak ich obramowanie. Przyjęte.
- **Koszary, kopalnia rudy na pustyni, drugi boss:** przyjęte.
