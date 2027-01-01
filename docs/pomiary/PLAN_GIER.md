# Plan gier do nauki bota i sprawdzenia balansu

Powstał 30.12.2026. Balans mierzymy dotąd tylko grami botów. Te partie pokażą, jak grę przechodzi człowiek i co robi inaczej niż bot.

## Jak grać

1. Uruchom grę lokalnie jak zwykle (`make dev`).
2. Kliknij numer gry w tabeli. Gra zaczyna się od razu z tymi ustawieniami, a kolejne kliknięcie to nowa partia z innym układem mapy.
3. Graj normalnie, żeby wygrać. Graj **bez Autoplay**, podpowiedzi bota i panelu testowego: zapisałyby się jako Twoje decyzje. Cofanie ruchu jest w porządku.
4. Nic nie trzeba zapisywać ani wysyłać. Każda gra na serwerze deweloperskim trafia sama do folderu `rozgrywki/` (przerwana też).
5. Przegraną partię dokończ albo zostaw, ale nie zaczynaj jej od nowa po to, by wygrać: przegrane uczą najwięcej.
6. Po graniu napisz „przeanalizuj gry”.

Gry spoza planu też się zapisują i też się przydadzą.

**Ręczne ustawianie (1.01.2027, np. na opublikowanej stronie, gdzie linki `?plan=` nie działają):** kolumna „mapa” używa starych nazw wielkości: „średnia” to dziś w grze „Bardzo mała”, a „duża” to „Mała”. Gry 1 i 2 autor zagrał na dzisiejszej „Średniej”, więc ręcznie ustawiane gry (także L1–L5) gramy wszystkie na „Średniej”. Raport i tak rozgrywa bota na ustawieniach z zapisu; tylko kolumna „bot wygrywa” dotyczy mniejszych map. „Kontrola” nazywa się w grze „Punkty kontrolne”. **Na stronie trzeba być zalogowanym**, inaczej wersja 3.16.0 nie wyśle partii na serwer. Gry 1 i 2 są zagrane (31.12, obie wygrane).

## Kolejność

Graj od góry. **Pierwsze 5** dotyka dziesięciu frakcji, pięciu celów i pięciu poziomów zasad. **Pierwsze 10** daje Ci każdą frakcję po razie. **Całe 20** daje każdą frakcję dwa razy po Twojej stronie i dwa razy po stronie komputera.

### Gry 1–5

| gra | zasady | cel | grasz | przeciwnik | trudność | mapa | bot na Twoim miejscu wygrywa | rund u bota | czego się z niej dowiem |
|---|---|---|---|---|---|---|---|---|---|
| [1](http://localhost:5173/?plan=1) | Osada | Kontrola | **Przymierze Świtu** (Złoty Smok) | Mroczna Horda (Władca Wilkołaków) | Wyzwanie | średnia, prostokąt | 22% | 4 | punkt odniesienia: najprostsze zasady z osadą |
| [2](http://localhost:5173/?plan=2) | Królestwo | Podbój | **Żelazny Klan** (Matka Run) | Pustynne Cesarstwo (Dżin Wezyr) | Wyzwanie | średnia, prostokąt | 48% | 10 | gospodarka, magia i oblężenia przy równych szansach |
| [3](http://localhost:5173/?plan=3) | Imperium | Relikt | **Rój Puszczy** (Królowa Modliszek) | Dwór Wiecznego Szronu (Marzanna, Pani Zimy) | Wyzwanie | średnia, prostokąt | 18% | 14 | wszystkie warstwy zasad; bot gra tu słabo |
| [4](http://localhost:5173/?plan=4) | Wyprawa | Artefakt | **Dzikie Stado** (Pędziwiatr, Wódz Antylop) | Królestwo Umarłych (Król Kurhanu) | Równy bój | średnia, prostokąt | 45% | 5 | poziom Równy bój: czy grasz lepiej niż zwykły bot |
| [5](http://localhost:5173/?plan=5) | Księstwo | Boss | **Wolna Kompania** (Borsuk Saper) | Bractwo Przypływu (Król Trytonów) | Udręka | średnia, prostokąt | 13% | 6 | jak bardzo przewaga komputera na Udręce jest odczuwalna |

### Gry 6–10

| gra | zasady | cel | grasz | przeciwnik | trudność | mapa | bot na Twoim miejscu wygrywa | rund u bota | czego się z niej dowiem |
|---|---|---|---|---|---|---|---|---|---|
| [6](http://localhost:5173/?plan=6) | Królestwo | Podbój | **Mroczna Horda** (Czarny Smok) | Żelazny Klan (Tan Żelaznobrody) | Równy bój | średnia, pierścień | 25% | 20 | długa partia, w której bot sobie nie radzi |
| [7](http://localhost:5173/?plan=7) | Imperium | Podbój | **Królestwo Umarłych** (Latarniczka Mgieł) | Przymierze Świtu (Król Jednorożców) | Udręka | średnia, prostokąt | 5% | 11 | bot prawie zawsze przegrywa: czy Udręka nie jest za trudna |
| [8](http://localhost:5173/?plan=8) | Osada | Kontrola | **Bractwo Przypływu** (Sefiran Plamisty) | Rój Puszczy (Śniący Muchomor) | Wyzwanie | duża, prostokąt | 50% | 7 | dwie frakcje z mechanikami planszy na dużej mapie |
| [9](http://localhost:5173/?plan=9) | Królestwo | Artefakt | **Dwór Wiecznego Szronu** (Jarl Szronu) | Wolna Kompania (Kruk Wieszczek) | Wyzwanie | średnia, prostokąt | 25% | 11 | Szron i Kompania: ukryte pułapki przeciwko człowiekowi |
| [10](http://localhost:5173/?plan=10) | Księstwo | Podbój | **Pustynne Cesarstwo** (Królowa Skorpionów) | Dzikie Stado (Wielki Tur, Ojciec Stada) | Wyzwanie | średnia, wyspy | 50% | 7 | mapa z wyspami: czy bot dobrze wybiera drogi |

### Gry 11–20

| gra | zasady | cel | grasz | przeciwnik | trudność | mapa | bot na Twoim miejscu wygrywa | rund u bota | czego się z niej dowiem |
|---|---|---|---|---|---|---|---|---|---|
| [11](http://localhost:5173/?plan=11) | Imperium | Relikt | **Żelazny Klan** (Strażniczka Przełęczy) | Królestwo Umarłych (Bezgłowy Jeździec) | Równy bój | duża, prostokąt | 70% | 15 | długa rozbudowa; bot wygrywa tu często |
| [12](http://localhost:5173/?plan=12) | Wyprawa | Kontrola | **Rój Puszczy** (Chrząszcz Goliat) | Mroczna Horda (Ogr Żelazna Pięść) | Wyzwanie | średnia, pierścień | 70% | 7 | czy szybka Kontrola na niskim poziomie ma sens |
| [13](http://localhost:5173/?plan=13) | Królestwo | Boss | **Przymierze Świtu** (Prastary Niedźwiedź) | Dwór Wiecznego Szronu (Ryś Śnieżny) | Udręka | średnia, prostokąt | 10% | 18 | długi wyścig do Bossa z przewagą komputera |
| [14](http://localhost:5173/?plan=14) | Imperium | Podbój | **Wolna Kompania** (Żbiczka Bajdurka) | Pustynne Cesarstwo (Bastia Cienista) | Piekło | średnia, prostokąt | 5% | 9 | czy Piekło da się wygrać |
| [15](http://localhost:5173/?plan=15) | Księstwo | Artefakt | **Bractwo Przypływu** (Koralowy Żmij) | Żelazny Klan (Matka Run) | Równy bój | średnia, prostokąt | 37% | 7 | Artefakt przy równych szansach |
| [16](http://localhost:5173/?plan=16) | Osada | Boss | **Mroczna Horda** (Władca Wilkołaków) | Bractwo Przypływu (Sefiran Plamisty) | Wyzwanie | duża, pierścień | 28% | 8 | Boss na mapie pierścieniu |
| [17](http://localhost:5173/?plan=17) | Królestwo | Kontrola | **Królestwo Umarłych** (Bezgłowy Jeździec) | Wolna Kompania (Borsuk Saper) | Wyzwanie | średnia, wyspy | 53% | 12 | bot prawie nie ma tu wyborów: co robisz inaczej |
| [18](http://localhost:5173/?plan=18) | Imperium | Kontrola | **Dzikie Stado** (Satyr Rogogłos) | Rój Puszczy (Królowa Modliszek) | Udręka | średnia, pierścień | 48% | 11 | mechaniki Stada i Roju w Imperium |
| [19](http://localhost:5173/?plan=19) | Wyprawa | Boss | **Pustynne Cesarstwo** (Dżin Wezyr) | Przymierze Świtu (Złoty Smok) | Udręka | duża, prostokąt | 17% | 6 | Boss bez osad |
| [20](http://localhost:5173/?plan=20) | Księstwo | Podbój | **Dwór Wiecznego Szronu** (Marzanna, Pani Zimy) | Dzikie Stado (Pędziwiatr, Wódz Antylop) | Równy bój | duża, prostokąt | 78% | 9 | kontrola: tu powinno być łatwo |

### Gry z żywym graczem (1.01.2027)

Online, „Potyczka”, dwie osoby, bez komputera, bez Autoplay, tury jednoczesne jak domyślnie. Każdy gra zalogowany albo nie: serwer zapisuje grę online sam, po zakończeniu.

| gra | zasady | cel | Ty | drugi gracz | mapa | czego się z niej dowiem |
|---|---|---|---|---|---|---|
| L1 | Osada | Kontrola | Przymierze Świtu (Złoty Smok) | Mroczna Horda (Władca Wilkołaków) | średnia, prostokąt | to samo co gra 1, ale z człowiekiem; dobra na rozgrzewkę |
| L2 | Królestwo | Podbój | Rój Puszczy (Chrząszcz Goliat) | Wolna Kompania (Kruk Wieszczek) | średnia, prostokąt | u botów najsilniejszy bohater na jednego z najsłabszych |
| L3 | Królestwo | Podbój | Wolna Kompania (Kruk Wieszczek) | Rój Puszczy (Chrząszcz Goliat) | średnia, prostokąt | L2 z zamianą stron: oddziela siłę bohatera od umiejętności gracza |
| L4 | Imperium | Kontrola | Żelazny Klan (Strażniczka Przełęczy) | Królestwo Umarłych (Król Kurhanu) | średnia, pierścień | wszystkie warstwy zasad przy wyrównanych frakcjach |
| L5 | Księstwo | Boss | Dwór Wiecznego Szronu (Jarl Szronu) | Bractwo Przypływu (Sefiran Plamisty) | średnia, prostokąt | wyścig do Bossa między ludźmi |

Gdy starczy czasu tylko na dwie: L2 i L3.

### Areny, gdy jest mało czasu

Same bitwy, sześć na sześć. Najszybszy sposób, żeby nauczyć bota walki.

| gra | grasz | przeciwnik | trudność | bot na Twoim miejscu wygrywa |
|---|---|---|---|---|
| [A1](http://localhost:5173/?plan=A1) | **Żelazny Klan** (Tan Żelaznobrody) | Rój Puszczy (Chrząszcz Goliat) | Wyzwanie | 35% |
| [A2](http://localhost:5173/?plan=A2) | **Pustynne Cesarstwo** (Bastia Cienista) | Przymierze Świtu (Król Jednorożców) | Wyzwanie | 18% |
| [A3](http://localhost:5173/?plan=A3) | **Dwór Wiecznego Szronu** (Ryś Śnieżny) | Mroczna Horda (Czarny Smok) | Udręka | 17% |
| [A4](http://localhost:5173/?plan=A4) | **Bractwo Przypływu** (Król Trytonów) | Królestwo Umarłych (Latarniczka Mgieł) | Udręka | 13% |

Kolumna „bot na Twoim miejscu wygrywa” to 60 gier bota, który gra najlepiej, jak umie (błąd ok. ±13 punktów).

## Co z tego wyjdzie

`make gry` pisze raport `rozgrywki/RAPORT.md`:

- **każda Twoja decyzja** obok tej, którą w tej samej chwili podjąłby bot,
- **każda bitwa** rozegrana jeszcze 12 razy przez bota od tego samego początku: widać, które wygrywasz wyraźnie taniej, i od nich zacznę poprawki bota,
- **cała partia** rozegrana 30 razy przez bota na Twoim miejscu: ile razy wygrywa i jak szybko rośnie jego strona,
- co robisz częściej, a co rzadziej (budowa, rekrutacja, targ, czary, skarby).

**Czego się z tego nie dowiemy:** 5–20 gier jednej osoby nie zmierzy siły frakcji co do kilku procent. Do tego dalej służą symulacje, ale z botem, który gra bardziej jak człowiek. Więcej gier dadzą dopiero gracze na serwerze.

## Gry z serwera

Serwer zapisuje całe partie, bez nazw graczy: gry online po zakończeniu (albo gdy wszyscy wyjdą) i gry lokalne zalogowanych graczy razem z wynikiem do rankingu. `make gry SERWER=1` dociąga nowe i dodaje je do raportu. Gry niezalogowanych nie są wysyłane. Partie grane w starszej wersji zasad raport wypisuje osobno, bo nie zawsze odtwarzają się dzisiejszym silnikiem.

Plan jest w kodzie w `src/ui/planGames.ts`; `make gry PLAN=1` sprawdza go botem.
