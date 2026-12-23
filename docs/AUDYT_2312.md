# Audyt gry (23.12.2026)

Wydajność, stabilność i bezpieczeństwo są poprawione (część 1). Interfejs, wygoda i rozgrywka (części 2–5) zatwierdził autor 23.12 w całości; ✔ przy numerze = zrobione.

**Decyzja autora (23.12): zatwierdzone wszystkie punkty B, U, X i G.** Do G4: oprócz zwykłych znalezisk mają być też znaleziska strzeżone przez strażników. Zrobione punkty są oznaczane ✔ przy numerze.

Rozmiar: S = do godziny, M = kilka godzin, L = dzień lub więcej. ★ = polecam zrobić najpierw.

**Co sprawdziłem:** 26 ekranów na monitorze 1600×900 i telefonie poziomo 844×390 (obejrzane zrzuty), wcześniej automatyczny przegląd 301 ekranów w 6 rozmiarach okna oraz partie samych botów.
**Czego nie sprawdziłem:** gry na prawdziwym telefonie, partii online oczami dwóch graczy, wyglądu po angielsku, wrażeń żywych graczy.

## 1. Zrobione

| Obszar | Zmiana | Efekt |
|---|---|---|
| Wczytywanie | lżejsze kopie obrazków kart, ikon, herbów i ramek | 32,9 → 7,9 MB |
| Wczytywanie | historia zmian pobierana dopiero po otwarciu | główny plik gry 1968 → 1761 kB, angielski 1478 → 1065 kB |
| Wczytywanie | część 3D (ok. 750 kB) pobierana tylko, gdy są figurki | wersja cyfrowa jej nie potrzebuje |
| Nowa wersja gry | z pamięci przeglądarki znikają tylko zmienione pliki | gracz nie pobiera wszystkiego od nowa |
| Pamięć telefonu | animacje poprzedniej bitwy są zwalniane, na telefonach arkusze mają 2/3 rozmiaru | mniejsze ryzyko zamknięcia karty przez telefon |
| Stabilność | błąd ruchu bota kończy jego turę | gra się nie zawiesza |
| Stabilność | czytelny ekran błędu z „Odśwież grę” | zamiast pustej strony |
| Zapisy | zapełniona pamięć robi miejsce z dziennika; poprzednia partia zostaje jako „Poprzednia partia”; nieudany zapis jest zgłaszany | trudniej stracić grę |
| Online | wykrywanie zerwanego połączenia, limit czasu zapytań, „Graj tutaj” po przejęciu gry w innej karcie | koniec martwych pokoi |
| Serwer (wdrożony) | limity logowania, zakładania kont i wiadomości; hasło nowego konta od 8 znaków; limit pokoi i miejsca na zgłoszenia; sprawdzanie wyników | odporność na zgadywanie haseł i zalewanie |
| Serwer (wdrożony) | gracz nie dostaje stanu losowania ani pozycji bohaterów ukrytych we mgle | trudniej podglądać |
| Pakiety | poprawki bezpieczeństwa w grze i na serwerze | zostały tylko ostrzeżenia w narzędziach programisty |

**Znane ograniczenia:** ziarno gry nadal trafia do graczy (korzysta z niego ekran); ktoś obcy może zablokować logowanie na dany nick na 15 minut, wpisując złe hasła; zostały ostrzeżenia, które usunie dopiero większa aktualizacja narzędzi do testów (X11).

## 2. Błędy i nieaktualne teksty (B)

| Nr | Co jest źle | Poprawka | Rozmiar |
|---|---|---|---|
| ✔ **B1** ★ | Kafel Kampania mówi „Pięć frakcji, pięć opowieści”, a kampanii jest dziesięć i finał. | Nowy tekst PL i EN. | S |
| ✔ **B2** ★ | „Podstawowe zasady” twierdzą, że Osada i kolejne poziomy „dopiero się pojawią”, nie znają Podboju, Reliktu ani 10 frakcji, a Wyprawę nazywają raz poziomem III, raz 2. | Przepisać zakładkę według instrukcji. | S |
| ✔ **B3** ★ | Licznik kroków zmienia się w trakcie: „Krok 1 z 2”, potem „Krok 2 z 3”. | Przed wyborem poziomu pokazać „Krok 1”, a „z 3” dopiero potem. | S |
| ✔ **B4** | „Twoje partie” liczą Potyczkę jako „Przymierze 0 · Horda 0”, choć frakcji jest dziesięć. | Pokazać wygrane i przegrane gracza, a w „Dokładnych danych” podział na frakcje. | S–M |
| ✔ **B5** | Na niskim telefonie (740×320) w Koszarach plakietka „1” zasłania przycisk „Pegaz”. | Przesunąć plakietkę. | S |
| ✔ **B6** | Kilka tekstów zostaje po polsku w wersji EN: „dochód na rundę”, „Stała:” i „za każde 2 brakujące Ż” w niektórych opisach. | Dopisać do słownika. | S |
| ✔ **B7** | Na ekranie graczy „Miejsca przy stole” jest napisane dwa razy, jedno pod drugim. | Zostawić jeden napis. | S |

## 3. Interfejs (U)

| Nr | Problem | Propozycja | Rozmiar |
|---|---|---|---|
| ✔ **U1** ★ | W Ekspedycji nazwy Wolnej Kompanii, Umarłych, Hordy i Przymierza są ciemne na ciemnym tle, prawie nieczytelne. | Nazwy jasne (kremowe), kolor frakcji w małym herbie obok. | S |
| ✔ **U2** ★ | W osadzie dochód „(+2)” przy surowcach jest prawie niewidoczny. | Jaśniejszy; „+0” może zostać przygaszone. | S |
| ✔ **U3** ★ | Legenda drzewka budynków leży wprost na trawie i zlewa się z tłem. | Ciemny pasek pod legendą. | S |
| ✔ **U4** | Na karcie bohatera przyszłe kamienie milowe są tak blade, że trudno je przeczytać, a to one mówią, po co zdobywać poziomy. | Przygasić ikonę, tekst zostawić ciemny. | S |
| ✔ **U5** | Menu, tryby, poziomy i cele nie mieszczą się na ekranie 1600×900: „Trening” oraz dolny rząd celów są ucięte ramką. | Niższe kafle na niskich ekranach albo wyraźny cień „jest więcej” na dole. | M |
| ✔ **U6** | Pusta osada to niemal sama łąka; tylko drobny tekst mówi, że buduje się w Radzie Osady. | Delikatna poświata Rady, dopóki można coś zbudować, i większy tekst. | S |
| ✔ **U7** | Na telefonie przycisk przybliżenia mapy „+” wchodzi pod górną ramkę, a „Skarby” zasłaniają pole. | Przesunąć oba na pasek boczny. | S |
| ✔ **U8** | Na telefonie w bitwie nie widać kolejki jednostek, więc nie wiadomo, kto ruszy następny. Miejsce na dolnym pasku jest. | Pokazać 4–5 najbliższych portretów. Same chipy bez zmian, zgodnie z decyzją z 17.11. | M |

## 4. Wygoda (X)

| Nr | Problem | Propozycja | Rozmiar |
|---|---|---|---|
| ✔ **X1** ★ | Trening, najlepszy start dla nowej osoby, jest ostatnim kaflem i na monitorze jest ucięty. | Dopóki gracz nie skończył żadnej partii: Trening na pierwszym miejscu z plakietką „Zacznij tutaj”. | S |
| ✔ **X2** ★ | Do gry prowadzi 6 ekranów: tryb, miejsce, poziom, mapa, cel, gracze. | „Zagraj ponownie z tymi ustawieniami” w menu: od razu ekran graczy z ostatnim wyborem. | M |
| ✔ **X3** | Przyciski menu mają na telefonie 38 px, dźwięk i pełny ekran 34×30, a jednostki na arenie ok. 28×34 (zalecane minimum to 44). | Większe pole dotyku bez zmiany wyglądu; na arenie dotknięcie wybiera najbliższą jednostkę. | S–M |
| ✔ **X4** | Część objaśnień pokazuje się po najechaniu myszą; na telefonie trzeba wiedzieć o przytrzymaniu palca. | Jednorazowa podpowiedź „przytrzymaj, żeby zobaczyć opis” na mapie i w pierwszej bitwie. | S |
| ✔ **X5** | Na telefonie karta bohatera i Opcje są dłuższe niż ekran, a „Zamknij” i „Wyjdź z gry” są na samym dole. | Stały krzyżyk w rogu każdego okna. | S |
| ✔ **X6** | Dymki bohaterów zasłaniają na telefonie część areny. | Jeden krótki dymek w pasku dolnym i wyłącznik w Opcjach. | S |
| ✔ **X7** | Mapy i areny nie da się obsłużyć samą klawiaturą. | Strzałki i Enter do wyboru pola. Warto dopiero przed wydaniem na Steam. | L |
| ✔ **X8** | Konto online: nie da się zmienić hasła, wylogować wszystkich urządzeń ani usunąć konta. | Ekran „Moje konto” z tymi trzema rzeczami. Usuwanie konta przyda się przed szerszym udostępnieniem gry. | M |
| ✔ **X9** | Zapis lokalny nie przenosi się na inne urządzenie: jest „Wczytaj z pliku”, ale nie ma przycisku, który taki plik tworzy. | „Pobierz plik” przy każdym zapisie. | S |
| ✔ **X10** | Podgląd ciosu pokazuje wynik („−5 → 7 Ż”), ale nie mówi, skąd się wziął. | Rozpisać składniki: atak, premie, pancerz, osłona. | M |
| ✔ **X11** | Narzędzie do testów (vitest) i Playwright mają starsze wersje z ostrzeżeniami. Graczy to nie dotyczy. | Aktualizacja w osobnym commicie. | M |

## 5. Rozgrywka (G)

Liczby pochodzą z partii botów: 2 strony, prostokątna mapa, poziom Normalny, zwykle po 100 gier na wiersz (Relikt 60, tury bez wydarzeń w G4 60, Boss 150). Pokazują kierunek, a nie dokładny wynik: błąd to około ±10 punktów. Ludzie grają inaczej.

| Nr | Obserwacja | Propozycja | Rozmiar |
|---|---|---|---|
| ✔ **G1** ★ | **Punkty kontrolne często kończą się bez starcia graczy.** Na mapie XS od Wyprawy do Księstwa w 76–77% gier bohaterowie stron ani razu nie walczą ze sobą, na Królestwie w 45%, na Imperium w 41%. Partia trwa 5–6 rund (10 na Królestwie i Imperium). W Podboju na mapie S bez takiej bitwy jest 32% gier na Księstwie i 3–7% na Królestwie i Imperium. | Punkt środkowy co rundę daje nagrodę temu, kto go trzyma, a bot chętniej atakuje bohatera stojącego na punkcie. Najpierw próba na symulacjach. | L |
| ✔ **G2** | **Kto wygra pierwszą bitwę bohaterów, zwykle wygrywa grę.** Na Królestwie i Imperium: 82–85% w Punktach kontrolnych, 82–84% w Podboju i 90% w Relikcie (Imperium); na Księstwie 69% w Podboju. Część wynika z tego, że silniejszy wygrywa jedno i drugie, więc nie wiem, ile z tego to efekt samej porażki. | Najpierw pomiar: te same partie z wykupem bohatera tańszym po pierwszej porażce. Zmiana zasad tylko, jeśli wyraźnie to wyrówna. | L |
| ✔ **G3** | **Boss czasem kończy się remisem.** 11% gier na Wyprawie i 18% na Księstwie (mapa XS, po 150 gier): polegli wszyscy bohaterowie albo minął limit rund. Obie strony wygrywają poza tym równie często. | Przy remisie wygrywa strona, która zadała Bossowi więcej ran. Gra już je liczy i pokazuje. | S–M |
| ✔ **G4** | **Wiele tur bez wydarzeń.** Bez bitwy i bez znaleziska mija ok. 85% tur na Wyprawie, 75% od Osady do Królestwa i 58% na Imperium. Od Osady lukę wypełniają budowanie i rekrutacja; na Wyprawie nie ma czym. | Więcej drobnych znalezisk na mapach Wyprawy (ognisko, porzucony wóz, mały skarb). | M |
| ✔ **G5** | Prastary Niedźwiedź wygrywa ok. 65% w celu Artefakt na Królestwie. | Najpierw ustalić przyczynę, potem jedna mała zmiana tylko w tym celu. | S–M |
| ✔ **G6** | Siedem poziomów i siedem celów to dla nowej osoby dużo naraz. | Plakietka „Polecane” na jednym celu każdego poziomu, np. Podbój na Księstwie i Królestwie, Relikt na Imperium. | S |

Każda zmiana z grupy G przesuwa wyniki botów, więc dostanie osobny commit, pomiar przed i po oraz przestrojenie.

### Wyniki po wdrożeniu (23.12)

- **G1:** punkt środkowy co rundę daje trzymającemu 1 PD i 1 złoto, na punktach nie stoją już strażnicy, a boty walczą o punkt, gdy przeciwnik jest o krok od wygranej. Gry bez starcia stron, mapa średnia: Wyprawa 77 → 40%, Osada 76 → 58%, Księstwo 76 → 48%, Królestwo 45 → 28%. Remisy zniknęły. Częstsze bitwy wzmocniły silniejsze armie, dlatego premie frakcji są przestrojone na wszystkich poziomach od Wyprawy do Imperium.
- **G2:** bez zmiany zasad. Wykup za pół ceny nic nie dał: zwycięzca pierwszej bitwy wygrywa 77 → 74% gier (różnica w granicach błędu), więc to skutek przewagi, a nie kary za porażkę.
- **G3:** remis z Bossem rozstrzyga liczba zadanych mu ran; remis zostaje tylko przy równej liczbie.
- **G4:** na Wyprawie są ogniska (+1 PD), porzucone wozy (skarb) i skrzynie pilnowane przez strażników. Tury bez wydarzeń: 75 → 55%.
- **G5:** bez zmiany zasad. Na większej próbie Prastary Niedźwiedź wygrywa 52–55% (nie 65%); wcześniejszy wynik był przypadkiem małej próby.
- **X11:** vitest 5, jsdom 31 i Playwright 1.66: `npm audit` nie zgłasza nic.
- **G6:** plakietka „Polecane” przy jednym celu każdego poziomu.
- **Nowe spostrzeżenie, do decyzji:** na Królestwie 37–40% gier w Artefakt i ok. 20% w Podbój kończy się limitem rund albo remisem.

## 6. Polecana kolejność

1. **Pakiet szybki:** B1–B7, U1–U4, U6, X1, X4, X5. Prawie same małe zmiany, bez wpływu na zasady.
2. **Pakiet telefon:** U7, U8, X3, X6, najlepiej razem z próbą na prawdziwym telefonie.
3. **Rozgrywka:** G3 i G6 (małe), potem próba do G1, a na końcu pomiar do G2.
4. **Reszta:** X2 i X8, dalej według uznania.
