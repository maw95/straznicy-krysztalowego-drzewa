# Wymiary elementów fizycznej wersji gry

Wymiary wszystkich elementów z pudełka (rozdział 1 instrukcji) oraz rozmiary grafik potrzebne do druku.
Geometria pól jest wyliczona z układu plansz w grze (`src/engine/hex.ts`, `src/engine/battle.ts`),
więc wersja fizyczna i komputerowa mają te same pola.

## Zasady wspólne

- **Druk:** 300 DPI, spad **3 mm** z każdej strony, ważne napisy i liczby min. **4 mm** od linii cięcia.
- **Przeliczenie:** 1 mm = 11,81 px przy 300 DPI. Rozmiary w pikselach poniżej już zawierają spad.
- **Tektura** na kafelki i planszę: **2 mm**. Karty: papier kartonowy ok. 300 g/m², laminowane ręcznie.
- **Druk 3D:** figurki, kryształy, znacznik rundy, tor rund, okrągłe znaczniki i krople obrażeń. Grafiki do nich
  (nadruk lub naklejka na wierzch) liczy się tak samo: 300 DPI i spad 3 mm.
- **Jedno pole = jedna figurka.** Pole areny ma **34 mm** między płaskimi bokami — prawie najwięcej,
  ile mieści szerokość A3 (granica to ok. 36 mm bez żadnej ramki). Podstawka figurki ma **30 mm**,
  więc między podstawkami sąsiednich figurek zostają 4 mm (zob. `FIGURKI_SPECYFIKACJA.md`).

## Tabela zbiorcza

| Element | Ile | Wymiar netto | Grafika do druku (ze spadem) |
|---|---:|---|---|
| Kafelek mapy (teren, skarb, siedlisko, Drzewo, baza) | 121 | sześciokąt **50 mm** między płaskimi bokami (57,7 mm między rogami), wierzchołkiem do góry | **661 × 753 px** na kafelek, osobno awers i rewers |
| Plansza areny, dwustronna | 1 | **420 × 297 mm** (A3), składana raz na pół do 210 × 297 mm | **5031 × 3579 px** na stronę |
| Pole areny | 85 na stronę | sześciokąt **34 mm** między płaskimi bokami, płaskim bokiem do góry | — (siatka rysowana programowo, niżej) |
| Karta jednostki | 18 (15 + 3 karty strażników do pojedynku) | **63 × 88 mm** (od 10.12.2026; wcześniej 80 × 112 mm) — jak karta skarbu, 9 na arkuszu | **744 × 1039 px** |
| Karta skarbu | 20 | **63 × 88 mm** (standardowa karta do gry) | **815 × 1110 px** |
| Rewers karty | 5 wzorów: Przymierze, Horda, strażnicy (granatowy), strażnicy do pojedynku (błękitny), skarby — `docs/grafika/karty/rewers_*.png` | jak awers | jak awers |
| Kropla obrażeń, dwustronna („1” / „2” i „3” / „5”, druk 3D) | 16 (6 + 10) | kropla **15,6 × 20 mm**, grubość 3 mm | **255 × 307 px** |
| Znaczniki stanu (zużyta zdolność, Wzmocnienie Ataku, +3 Ataku, Żywotność, Ochrona, Unieruchomienie, Spowolnienie, Klątwa, Przyspieszenie; druk 3D) | 19 | koło **Ø 23 mm**, grubość 4 mm | **343 × 343 px** |
| Tor rund (druk 3D) | 1 | sześciokąt **150 × 144 mm**, grubość 8 mm, 24 gniazda | **1843 × 1772 px** |
| Kryształowy znacznik rundy (druk 3D) | 1 | graniastosłup sześciokątny **8 × 9,2 mm**, wys. **30 mm** | — |
| Kryształy (druk 3D) | 3 | graniastosłup sześciokątny **8 × 7 mm**, wys. **16 mm** | — |
| Figurki z podstawką (druk 3D, pliki STL autora) | 15 | podstawka 30 mm, wys. postaci 28–68 mm | — |
| Kość −1 / 0 / +1 | 1 | sześcienna **16 mm**, ścianki: −1, −1, 0, 0, +1, +1 | 6 pól po **189 × 189 px** (bez spadu) |
| Instrukcja | 1 | **A4** (210 × 297 mm), zeszyt zszywany | 2480 × 3508 px na stronę |
| Pudełko | 1 | wnętrze ok. **330 × 250 × 155 mm** dla segregatora autora 310 × 230 × 10 (wymiary od segregatora, figurek i kafelków, patrz krok 8 planu) | — |

## Druk w domu (pliki w `do_druku/`, `make druk`)

- Wszystko jest ułożone na arkuszach **A4 w 300 DPI**, z linią kontrolną 50 mm na każdym arkuszu; drukować w skali 100%.
- **Plansza areny A3** jest na 4 arkuszach A4 (po dwa na stronę). Każda połowa sięga 5 mm za środek planszy i ma tam linię
  cięcia. Obraz areny (z całą ramką) jest rozciągnięty na 410 × 297 mm, bo po przycięciu przy środku każda połowa ma 205 mm; ramka jest więc cała na zewnętrznych krawędziach (o 3,5% szersza niż w grze). Siatka jest narysowana od nowa jako regularne
  sześciokąty 34 mm (malowana siatka z gry ma lekką perspektywę), tło to obraz z gry powiększony 3,4 raza.
- **Kafelki:** 15 na arkusz, obraz 6% większy od linii cięcia (spad, 53 mm), awersy i rewersy tak samo, z białą linią cięcia 50 mm po obu stronach (rewersy w lustrzanym układzie; do 14.12.2026 rewersy miały spad 12% i brak linii, przez co po przycięciu po brzegu obrazu wychodziły 56 mm zamiast 50); między kafelkami 7 mm przerwy (na spad i nożyczki).
- **Karty:** spad 1,5 mm w kolorze brzegu karty, znaczniki cięcia na marginesach, rewersy w lustrzanym układzie; obraz rewersu jest lekko rozciągnięty do proporcji karty, żeby cała ramka zmieściła się na karcie.
- Obrazy kafelków mają w źródle ok. 340 px na kafelek (ok. 170 DPI przy 50 mm) — na papierze fotograficznym wyglądają
  dobrze, ale z bliska są lekko miękkie. Lepsze będą po wygenerowaniu grafik w docelowych rozmiarach (niżej).

## Kafelki mapy

- **Kształt:** sześciokąt wierzchołkiem do góry, 50 mm między płaskimi bokami — tak jak na mapie w grze.
  Na kafelku zmieszczą się figurka strażnika (podstawka 30 mm) i kryształ (8 mm) obok niej.
- **Liczba:** 50 Przymierza + 49 Hordy + 16 skarbów + 3 siedliska + Drzewo + 2 bazy = **121**.
- **Miejsce na stole** (sama mapa):

  | Mapa | Rzędy | Szerokość × wysokość |
  |---|---:|---|
  | Krótka | 6 | 30 × 27 cm |
  | Średnia | 8 | 40 × 36 cm |
  | Długa | 11 | 55 × 49 cm |
  | Bardzo długa | 14 | **70 × 62 cm** |

  Obok leży plansza areny (42 × 30 cm), więc na bardzo długą mapę potrzeba stołu ok. 115 × 70 cm.
- **Grafika:** obraz terenu musi wypełniać cały prostokąt 661 × 753 px, także poza sześciokątem (to spad).
  Najważniejsze elementy rysunku trzymać w okręgu o średnicy ok. 500 px wokół środka.

## Plansza areny

- **Siatka:** 13 kolumn sześciokątów płaskim bokiem do góry, kolumny po 5–7 pól, 85 pól, kolumny startowe po 5 pól.
- **Pole 34 mm** między płaskimi bokami (39,3 mm między rogami). Cała siatka zajmuje **393 × 255 mm**
  i stoi na środku planszy A3. Zostaje ramka ok. 14 mm po bokach i 21 mm u góry i u dołu — na ozdobny brzeg,
  bez miejsca na większe napisy.
- **Przeszkody:** 7 na każdej stronie, w tych samych polach co w grze (`ARENA_OBSTACLES`).
- **Siatkę i przeszkody narysować programowo** (SVG) i nałożyć na tło. Generator obrazów nie trafi
  w dokładne wymiary pól, a figurki muszą w nie wchodzić co do milimetra. Od generatora potrzebne jest
  tylko tło terenu bez siatki, 5031 × 3579 px.

## Karty

- **Karty jednostek 63 × 88 mm** (od 10.12.2026: 9 kart na arkuszu, 2 + 2 arkusze zamiast 5 + 5, mniej tuszu; wcześniej 80 × 112 mm, do 28.10 planowane 80 × 120 mm; karty z gry mają proporcje 63 : 88, więc pliki do druku mają 80 × 111,7 mm, a rewersy 2 : 3 są przycięte o 4 mm u góry i u dołu) leżą na nich krople obrażeń i znaczniki stanu. Miejsca na znaczniki na karcie
  nie zmieniamy (znaczniki Ø 23 mm mogą częściowo leżeć obok karty). Proporcje 2:3 pasują do obecnych wzorów.
- **Karty skarbów 63 × 88 mm:** standardowy rozmiar; karty są laminowane ręcznie (bez koszulek).
- **Rogi** zaokrąglone, promień 3 mm.

## Tor rund

- Sześciokąt **150 × 144 mm**, grubość 8 mm — dokładnie jak w pliku STL autora. W środku Kryształowe Drzewo,
  24 gniazda wzdłuż obwodu (po 4 na bok).
- Gniazda limitów **8, 12, 18 i 24** wyróżnione (obwódka, numer większy).
- Gniazdo mieści znacznik rundy (8 mm między bokami, 9,2 mm między rogami). Znacznik ma 30 mm wysokości,
  żeby łatwo go wyjąć z gniazda.

## Pudełko

- Wymiary przybliżone — dokładne wymiary pudełka ustal po zmierzeniu segregatora i wydrukowanych figurek (patrz krok 8 planu; figurki stoją w piance EVA 10–12 mm z otworami Ø 30 mm, bo podstawki są okrągłe Ø 30 mm).
- Wnętrze (ok. 330 × 250 × 155 mm) mieści: złożoną planszę areny (297 × 210 mm), wypraskę z 15 figurkami
  (najwyższa ma z podstawką ok. 71 mm), wytłoczone arkusze kafelków lub ich stosy, karty, tor rund i instrukcję A4.

## Stan obecnych grafik

Obecne grafiki są **za małe do druku**. Generator zwraca obrazy do ok. 1536 px, a na przykład arkusz
z 8 kafelkami ma 1448 × 1086 px, czyli ok. 340 × 385 px na kafelek przy potrzebnych 661 × 753 px
(ok. 2 razy za mało). Plansza areny ma 1448 px szerokości przy potrzebnych 5031 px (3,5 razy za mało).
Każdy element trzeba więc wygenerować osobno albo powiększyć programem do skalowania AI.
Kafelki z arkuszy są przycięte dokładnie do sześciokąta, bez spadu — nowe muszą wypełniać cały prostokąt. Proporcje wzorów kart też się różnią
(2:3, 0,71, 0,75, 0,77) — przy generowaniu nowych podawać dokładnie rozmiary z tabeli.
