# Instrukcja: magia eksperymentalna (szkic do wklejenia)

**Wklej, gdy magia eksperymentalna (flaga `experimental`, docs/MAGIA_ZYWIOLOW.md) wejdzie do gry.** Do tego czasu `src/content/instrukcja.pl.md` opisuje tylko to, co jest w wydaniu.
Jak wkleić:

1. Rozdział `## Magia` w `src/content/instrukcja.pl.md` zastąp całością od nagłówka `## Magia` poniżej (stare czary, które tu powtórzono, zostają bez zmian, dochodzą szkoły i nowe czary).
2. Dwa akapity z części „Artefakty” (niżej, po rozdziale) dopisz na końcu `### Artefakty` w rozdziale „Bohaterowie i rozwój”.
3. Zaktualizuj `@słowa:` (linia pod nagłówkiem `## Magia` jest już gotowa) i `@słowa:` rozdziału „Bohaterowie i rozwój” (dodaj: wtajemniczenie, zestawy, kaptur, pielgrzym).
4. Tę samą zmianę zrób w `instrukcja.en.md` (gotowy tekst: `docs/instrukcja_magia_eksperymentalna.en.md`) w tym samym commicie; `tests/manual.test.ts` porównuje rozdziały obu plików.
5. Liczby pochodzą z kodu (`src/engine/spellsElemental.ts`, `magic.ts`, `artifactsElemental.ts`, `growth.ts`), a nie z dokumentu projektowego; teksty „obrażeń” na ekranie przeliczają się na skalę bitwy, więc w grze mogą wyglądać na większe.

---

## Magia
@słowa: magia, czar, czary, mana, księga czarów, wieża maga, krąg, szkoła, żywioł, ogień, woda, powietrze, ziemia, czwarty krąg, kryształowa iglica, wtajemniczenie, moc czarów, wymiana, magiczny pocisk, leczenie, spowolnienie, kamienna skóra, kula ognia, zryw, grom, klątwa, tarcza, natchnienie, wizja, przyspieszenie, wrota, rój iskier, żar gniewu, płonący krąg, okrzyk płomienia, piętno popiołu, gorączka bitwy, gniew słońca, żar odrodzenia, czysta rosa, mroźny dotyk, szronowy oddech, tafla jeziora, ulewa odnowy, okowy lodu, przypływ dusz, wielka zmarzlina, lekki krok, podmuch, zew wiatru, wiązka iskier, wicher natarcia, szlak wiatru, nawałnica, wichry przeznaczenia, kamienne stopy, uścisk korzeni, kryształowa łuska, pył kryształu, drżenie ziemi, serce góry, kryształowa cytadela, wyrok skały, zgaszenie uroku, wyssanie many

Każdy bohater ma **manę**: 3 i jeszcze 1 za każdy swój poziom (mędrcy o 3 więcej). Na koniec rundy wraca 1 punkt many, a bohater, który **kończy turę we własnej osadzie** (nocuje w niej), odzyskuje całą manę. Bohaterowie główni od początku znają **Magiczny Pocisk**; kolejnych czarów uczy **wieża maga** (budynek osady; każde ulepszenie otwiera kolejny **krąg**: Wielka wieża maga drugi, Arcywieża maga trzeci, a czwarty **Kryształowa Iglica**). Czar pierwszego kręgu kosztuje 3 zł, drugiego 5 zł i 1 Pył, trzeciego 8 zł i 2 Pyły, czwartego 12 zł i 3 Pyły. Czwarty poziom wieży kosztuje 14 zł, 5 rudy i 6 Pyłu. Uczy się bohater, którego jest tura.

### Szkoły żywiołów
Czary dzielą się na cztery **szkoły**: **Ogień** (atak i obrażenia), **Woda** (leczenie, chłód, kontrola), **Powietrze** (szybkość, ruch, pioruny) i **Ziemia** (obrona i wytrwałość), oraz **czary ogólne** bez szkoły (Magiczny Pocisk, Wizja, Wrota, Zgaszenie Uroku, Wyssanie Many). Stare czary też mają szkołę: Ogień to Kula Ognia i Natchnienie, Woda to Leczenie, Spowolnienie i Klątwa, Powietrze to Zryw, Grom i Przyspieszenie, Ziemia to Kamienna Skóra i Tarcza.

**Każda wieża maga uczy dwóch szkół**, własnych dla swojej osady (stałych przez całą grę): okno osady pokazuje „Szkoły tej wieży”. Wieża uczy czarów tych dwóch szkół i czarów ogólnych, aż do kręgu równego jej poziomowi. Kto chce całej księgi, musi mieć wieże w kilku osadach.

**Moc czarów** to bonus do obrażeń i leczenia: +1 za każde 3 poziomy bohatera, +1 dla mędrca, a także artefakty i umiejętność Wtajemniczenie (niżej). Moc szkoły Wody wzmacnia też Spowolnienie.

### Czary w bitwie
W swojej aktywacji bohater rzuca **jeden czar**, oprócz ruchu i ataku: wybierz czar z paska „Czary”, a potem wskaż cel. Cyfry niżej to liczby podstawowe, bez mocy czarów. **Wymiana** to czar, w którym cel zyskuje jedną cechę kosztem innej; można go rzucić na sojusznika i na wroga.

**Czary ogólne i stare**
- **Magiczny Pocisk** (2 many): 3 obrażenia w dowolnego wroga.
- **Leczenie** (2, Woda): sojusznik odzyskuje 4 Życia.
- **Spowolnienie** (1, Woda): wróg ma −2 do Szybkości w tej i w dwóch następnych rundach bitwy, więc rusza się też później w kolejce; skraca też zdolności ruchowe (lot, odskok, skok, teleport). Ponowny czar nie sumuje się, tylko odnawia czas.
- **Kamienna Skóra** (2, drugi krąg, Ziemia): do końca bitwy ciosy w sojusznika są o 1 słabsze.
- **Kula Ognia** (3, drugi krąg, Ogień): 2 obrażenia w cel i wszystkich stojących obok, także twoich.
- **Zryw** (3, drugi krąg, Powietrze): sojusznik od razu dostaje dodatkową aktywację.
- **Grom** (4, trzeci krąg, Powietrze): 5 obrażeń w wybranego wroga, piorun przeskakuje na najbliższego innego (2 obrażenia).
- **Klątwa** (3, trzeci krąg, Woda): wróg ma −1 Ataku do końca bitwy.
- **Tarcza** (3, trzeci krąg, Ziemia): pierwszy cios w wybranego sojusznika jest całkowicie pochłonięty.
- **Natchnienie** (3, trzeci krąg, Ogień): sojusznik ma +2 Ataku w następnej aktywacji.
- **Zgaszenie Uroku** (2, drugi krąg): zdejmuje z wybranej jednostki działanie czarów: z wroga wzmocnienia, z sojusznika osłabienia.
- **Wyssanie Many** (2, trzeci krąg): wrogi bohater traci 3 many, a twój odzyskuje 2.

**Ogień**
- **Rój Iskier** (2, pierwszy krąg): 2 obrażenia w wybranego wroga i 1 w każdego wroga obok niego.
- **Żar Gniewu** (1, pierwszy krąg): wymiana: cel ma +2 Ataku do końca bitwy, ale każdy cios w niego zadaje o 1 więcej.
- **Płonący Krąg** (3, drugi krąg): 4 obrażenia każdemu wrogowi stojącemu obok bohatera.
- **Okrzyk Płomienia** (2, drugi krąg): wybrany sojusznik i sojusznicy obok niego mają +2 Ataku w następnym ataku.
- **Piętno Popiołu** (3, trzeci krąg): wróg płonie: na początku dwóch swoich następnych aktywacji traci po 2 Życia.
- **Gorączka Bitwy** (4, trzeci krąg): wszyscy sojusznicy mają +1 Ataku do końca bitwy, ale każdy traci 1 Życia (nikt od tego nie pada).
- **Gniew Słońca** (6, czwarty krąg): 6 obrażeń w wybranego wroga i wrogów obok niego, 3 obrażenia we wrogów dwa pola dalej. Sojusznikom nic się nie dzieje.
- **Żar Odrodzenia** (5, czwarty krąg): każdy sojusznik, który padnie w tej bitwie, raz wstaje z pełnym Życiem.

**Woda**
- **Czysta Rosa** (2, pierwszy krąg): sojusznik odzyskuje 2 Życia i pozbywa się spowolnień, korzeni, trucizny, płomieni, ogłuszenia i osłabień.
- **Mroźny Dotyk** (2, pierwszy krąg): wymiana: cel ma −2 Ataku do końca bitwy (nie mniej niż 1), ale odzyskuje 3 Życia.
- **Szronowy Oddech** (3, drugi krąg): wybrany wróg i wrogowie obok niego dostają po 1 obrażeniu i mają −2 Szybkości w następnej aktywacji.
- **Tafla Jeziora** (1, drugi krąg): najbliższy atak z dystansu w wybranego sojusznika nie zadaje obrażeń.
- **Ulewa Odnowy** (2, trzeci krąg): każdy sojusznik odzyskuje 3 Życia.
- **Okowy Lodu** (3, trzeci krąg): wróg dostaje 2 obrażenia i traci następną aktywację.
- **Przypływ Dusz** (4, czwarty krąg): do 3 ostatnio poległych pomocników wstaje z pełnym Życiem obok bohatera, a każdy sojusznik odzyskuje 3 Życia. Raz na bitwę.
- **Wielka Zmarzlina** (6, czwarty krąg): każdy wróg dostaje 2 obrażenia, nie może się ruszyć w swojej następnej aktywacji, a do końca bitwy ma −2 Szybkości.

**Powietrze**
- **Lekki Krok** (1, pierwszy krąg): wymiana: cel ma +2 Szybkości, ale −1 Ataku do końca bitwy.
- **Podmuch** (1, pierwszy krąg): wróg w odległości do 3 pól od bohatera dostaje 2 obrażenia i zostaje odepchnięty o 2 pola.
- **Zew Wiatru** (1, drugi krąg): wybrany sojusznik przelatuje na wolne pole w odległości do 4 od bohatera, najlepiej tuż obok wroga (najchętniej groźnego i kruchego). Gracz sam wskazuje pole lądowania; komputer wybiera je za siebie.
- **Wiązka Iskier** (3, drugi krąg): wybrany wróg i dwaj najbliżsi mu inni wrogowie dostają po 1 obrażeniu.
- **Wicher Natarcia** (3, trzeci krąg): wszyscy sojusznicy mają +1 Szybkości do końca bitwy i +2 Ataku w następnym ataku.
- **Szlak Wiatru** (3, trzeci krąg, na mapie): w tej turze każde pole kosztuje bohatera 1 punkt ruchu.
- **Nawałnica** (6, czwarty krąg): każdy wróg dostaje 4 obrażenia.
- **Wichry Przeznaczenia** (4, czwarty krąg): każdy sojusznik (nie bohater) dostaje od razu dodatkową aktywację, jeden po drugim, i ma +3 Ataku w następnym ataku.

**Ziemia**
- **Kamienne Stopy** (2, pierwszy krąg): wymiana: ciosy w wybraną jednostkę są o 2 słabsze do końca bitwy, ale ma ona −2 Szybkości.
- **Uścisk Korzeni** (1, pierwszy krąg): wróg dostaje 1 obrażenie i nie może się ruszyć w swojej następnej aktywacji.
- **Kryształowa Łuska** (2, drugi krąg): sojusznik ma +3 maks. Życia i +3 Życia do końca bitwy.
- **Pył Kryształu** (2, drugi krąg): następny atak wybranego wroga i każdego wroga obok niego jest o 3 słabszy.
- **Drżenie Ziemi** (3, trzeci krąg): każdy nielatający wróg w odległości do 3 pól od wybranego wroga dostaje 3 obrażenia.
- **Serce Góry** (3, trzeci krąg): do końca bitwy sojusznik jest odporny na spowolnienie, korzenie, ogłuszenie i przesunięcie, a ciosy w niego są o 2 słabsze.
- **Kryształowa Cytadela** (6, czwarty krąg): do końca bitwy każdy sojusznik ma +1 maks. Życia i +1 Życia, a ciosy w niego są o 1 słabsze.
- **Wyrok Skały** (5, czwarty krąg): pomocnik wroga (nie bohater), który ma najwyżej 9 Życia, pada od razu; silniejszy dostaje 4 obrażenia.

Jednostki odporne na dany efekt (na przykład na ogień, lód, korzenie albo odepchnięcie) go nie dostają, a dziennik walki to zapisuje.

### Czary na mapie
W turze bohatera: **Wizja** (2 many) odkrywa pola w promieniu 3, **Przyspieszenie** (2) daje +2 punkty ruchu w tej turze, **Wrota** (4, drugi krąg) przenoszą bohatera do najbliższej własnej osady i kończą jego ruch, a **Szlak Wiatru** (3, trzeci krąg) sprawia, że w tej turze każde pole kosztuje 1 punkt ruchu.

### Wtajemniczenie
Od poziomu Królestwo bohater może przy awansie wybrać **Wtajemniczenie** jednej ze szkół: **Ognia, Wody, Powietrza albo Ziemi**. To umiejętność o trzech stopniach:
1. Czary tej szkoły są o 1 silniejsze.
2. Czary tej szkoły kosztują 1 many mniej (najmniej 1).
3. Premia szkoły. **Ogień:** po czarze ognia bohater ma +1 Ataku w swoim następnym ataku. **Woda:** czar wody leczy też bohatera o 2 Życia. **Powietrze:** raz na bitwę po czarze powietrza bohater może rzucić drugi czar w tej samej aktywacji. **Ziemia:** po czarze ziemi ciosy w bohatera są o 1 słabsze do jego następnej aktywacji.

---

## Do wklejenia w „Artefakty” (rozdział „Bohaterowie i rozwój”)

Magia ma też własne artefakty: **29 nowych przedmiotów** (pospolitych, rzadkich i legendarnych), wśród nich pięć **zestawów**, które działają już od dwóch części. Karta bohatera pokazuje, ile części zestawu nosisz („2/3 zestawu”).

| Zestaw | Części | Próg 2 części | Próg kompletu |
|---|---|---|---|
| **Szaty Kręgu Gwiazd** | Kaptur Wieszcza (hełm: +2 many, +2 Życia), Płaszcz Gwiazd (zbroja: +1 many na koniec rundy), Kostur Korzenia (broń: czary +2 mocy, −1 Ataku) | +1 moc czarów | raz na bitwę drugi czar w tej samej aktywacji |
| **Klejnoty Żywiołów** | Berło Żaru (broń: +1 Ataku, ogień +1 mocy), Szata Toni (zbroja: +1 Życia, woda +1), Sandały Wichru (buty: +1 Szybkości, powietrze +1), Tarcza Głazu (tarcza: Obrona 1, ziemia +1) | +2 many | (4 części) +1 moc wszystkich czarów |
| **Krwawa Przysięga** | Maska Gniewu (hełm: +2 Ataku, pierwszy atak w bitwie jeszcze +2; −1 Szybkości), Ostrze Krwi (broń: +3 Ataku, −1 Życia), Buty Pędu (buty: +2 Szybkości, +1 Ataku, −1 Życia) | +2 Ataku | bohater, który pokona wroga, odzyskuje 6 Życia |
| **Strój Łowcy Czarów** | Kaptur Ciszy (hełm: wrogie czary rzucone w bohatera są o 1 słabsze), Lustrzany Puklerz (tarcza: Obrona 1, pierwszy wrogi czar w bohatera nie działa), Buty Mgły (buty: +1 Szybkości, ataki z dystansu zadają bohaterowi o 1 mniej) | wrogi bohater zaczyna bitwę z 2 manami mniej | każdy czar wroga daje bohaterowi +1 Ataku do końca bitwy |
| **Strój Pielgrzyma** (pospolity) | Kapelusz Pielgrzyma (hełm: odkrywa pola w promieniu 1 na początku tury), Płaszcz Podróżny (zbroja: +1 Życia, +1 many na koniec rundy), Buty Pielgrzyma (buty: +1 punkt ruchu na mapie) | kapliczki i obozy dają +1 PD | +1 punkt ruchu |

**Pojedyncze artefakty magii:** Opaska Nowicjusza (hełm, +2 many), Hełm Zapaleńca (hełm, +2 Ataku, −1 Szybkości), Korona Gałęzi (legendarny hełm, czary +2 mocy, +2 many), Różdżka z Leszczyny (broń, czary +1 mocy), Topór Rozłupania (broń, +2 Ataku, −1 Szybkości), Sztylet Żmii (broń, +1 Ataku, każdy cios bohatera zatruwa), Młot Gromu (legendarna broń, +3 Ataku, pierwszy cios w bitwie ogłusza cel), Płaszcz Skupienia (zbroja, +1 many na koniec rundy), Skorupa Żółwia (zbroja, Obrona 2, −1 Szybkości), Zbroja Odbicia (legendarna zbroja, +2 Życia, pierwszy wrogi czar rzucony w bohatera trafia rzucającego), Puklerz z Kolcami (tarcza, Obrona 1, wróg, który trafi bohatera w zwarciu, traci 1 Życia; −1 Ataku), Ciężkie Buty (Obrona 1, −1 Szybkości), Buty Cienia (+1 Szybkości, ataki z dystansu zadają bohaterowi o 1 mniej).
