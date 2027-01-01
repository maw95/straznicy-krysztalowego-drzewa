# Historia zmian

Co się zmieniało w kolejnych wersjach gry. Wersja to tag w repozytorium (np. `1.1.0`) i pole `version` w `package.json`; numer widać w menu głównym, a kliknięcie go otwiera tę historię w grze.

Każdy wpis to jeden commit, a skrót commita stoi w nawiasie na końcu wpisu (commit nie zna własnego skrótu, więc dopisuję go w następnym commicie albo przy tagowaniu). Zmiany, które nie trafiły jeszcze do żadnej wersji, są w sekcji „W przygotowaniu”. Nagłówek wersji ma postać `## numer — RRRR-MM-DD`, bo gra czyta ten plik.

## W przygotowaniu

## 3.17.1 — 2027-01-01

- Poprawka: w wersji 3.17.0 pole bitwy na stronie gry było czarne; tło areny znowu widać.

## 3.17.0 — 2027-01-01

- Klan: Wartownik z Brązu ma 10 Życia i 4 Ataku (było 8 i 3), więc nie jest już słabszy od Opancerzonego Niedźwiedzia. (`3a04641f`)
- Mapa: kopalnia rudy na pustyni ma własny obraz, wcześniej wyglądała jak źródło Pyłu. (`fa8180fc`)
- Klan: Kret z Brązu ma 5 Życia i 3 Ataku, kopie na 7 pól i może uderzyć po wynurzeniu. Mosiężny Pająk, Gundar, Łuczniczka Karawany i Świetlikowa Łuczniczka mają premię za stanie dopiero od drugiej aktywacji bez ruchu. (`f14ae447`)
- Zasady: strzelec może podejść do wroga i uderzyć go wręcz w tej samej aktywacji. Strzał nadal wymaga stania w miejscu. (`f14ae447`)
- Mapa: żadne pole nie jest już odcięte górami i przepaściami. Skrzynie, kopalnie i inne miejsca zawsze da się odwiedzić (wcześniej zdarzało się to na co dwudziestej piątej mapie). (`a920b9b1`)
- Muzyka: drugi utwór do walk z bossami i drugi utwór w osadzie Przymierza Świtu. (`561969ad`)
- Menu, „Twoje partie”: nowy wygląd. Paski zwycięstw i przegranych z ikonami trybów, pierścień z procentem wygranych i rangi za punkty: od Brązu po Legendę. (`3a04641f`)
- Osady: rozbudowane koszary wszystkich frakcji są całe (wcześniej miały uciętą wieżę i zasłaniały kuźnię), a nad murami nie wiszą już skrawki trawy i brązowe plamy. (`5e226dbf`)
- Wybór pomocników przed bitwą mówi, skąd się biorą miejsca w drużynie. (`cf04af60`)
- Karta bohatera: typ i specjalność mają ikony, podpisy i objaśnienia. (`cf04af60`)
- Targ i Paserka pokazują, który bohater handluje, i pozwalają go zmienić. Podgląd wymiany to teraz duże symbole surowców. (`cf04af60`)
- Wieża maga: wybierasz, który bohater się uczy (główny czy dowódca), czary są ułożone kręgami, a przy każdym stoi znak jego żywiołu. (`cf04af60`)
- Ocena walki: „niemożliwa” nie pojawia się już przy walce, którą drużyna wygrywa, choć ginie w niej bohater. Teraz to walka „groźna”. (`a62c232e`)
- Wybór pomocników przed bitwą: karty są ułożone od najsłabszej do najsilniejszej jednostki. (`ee6f9a5e`)
- Przy rozstawianiu jednostek zasięg pod klawiszem Ctrl liczy się z miejsca, na którym jednostka właśnie stoi. (`1253243d`)
- Dźwięk ataku Mosiężnego Pająka nie spóźnia się już względem strzału. (`ca105996`)
- Stojące jednostki zaczynają się ruszać: oddychają, a wiszące w powietrzu machają skrzydłami. Na razie sześć postaci, reszta w drodze. Ruch można wyłączyć w Opcjach. (`eddca878`)
- Harpia na arenie wygląda jak na swoim portrecie: skrzydła zamiast rąk, bez zbroi, nowe ruchy (wzbicie, lot, kopnięcie szponem, trafienie, śmierć). (`aa4bf872`)
- Menu, „Twoje partie”: liczą się Potyczka, Arena i Turniej, bez kampanii i treningów. Zniknął licznik zgłoszonych błędów, a „Dokładne dane” pokazują też turnieje i najdalszy etap. (`c274b4a2`)
- Artefakty można przeciągać między plecakiem a ekwipunkiem bohatera, myszą albo palcem. (`11c96a92`)
- W bitwie przy strzelcu widać podpowiedź, że w jednej aktywacji może się ruszyć albo strzelić, ale nie jedno i drugie. (`1553cfdf`)
- Poprawka: opisy pancerza i run podają prawdziwe liczby (Runa Kamienia daje pancerz 3, a nie 1). (`c402b1a0`)
- Pancerz ma własny symbol (tarcza) w opisach i przy jednostkach w bitwie, gdzie widać jego aktualną wartość. (`c402b1a0`)
- Rada osady: przycisk „Zbuduj” pod najniższym budynkiem nie jest już ucięty. (`fd2ff059`)
- Poziom walki i nazwa przeciwnika mają nowe tabliczki: kolorowa emalia w cienkiej złotej ramce. (`21f96c0b`)
- Ramki w menu głównym są takie same jak w rozgrywce (złote pnącza), a ich rogi mają pełną złotą listwę i pęk liści. (`0cecadc4`)
- Ramki w menu głównym i przy tworzeniu gry mają zaokrąglone rogi. (`e6fcc8f9`)
- Mantykora Zmierzchu nie rośnie już podczas ataku. (`e324681a`)
- Oblężenia mają własny marsz. (`50c76f5e`)
- Okno z nowościami po aktualizacji: „X” i tytuł są zawsze widoczne, przewija się tylko lista. Na telefonie „X” leży na pergaminie, a pergaminowe okna mieszczą się równo na ekranie. (`9472fd01`)
- Nowa muzyka: dwa utwory bitewne, osobny utwór walk z bossami, muzyka osady Przymierza, wędrówki w kampaniach i Turnieju oraz przegranej. (`419a244e`)
- Skończone gry bez konta też trafiają na serwer, bez nazw graczy: pomagają wyrównywać siły i uczyć komputer. Informacja jest na ekranie startowym, a wyłącznik na dole menu i w Opcjach. (`a99d1836`)
- Przycisk „Wprowadzenie” w menu ma swój medalion. (`05be84d1`)
- Mantykora Zmierzchu przysiada, staje dęba i uderza łapą z pazurami. Szronowy Paź stoi pewnie, naciąga cięciwę i strzela, a Salamandra Popiołu nie ma już fioletowych smug przy pysku. (`796a0d5c`)
- Wyrównane siły frakcji: mocniejsi pomocnicy Roju na Osadzie, Stada na Księstwie i Kompanii na Królestwie. W Punktach kontrolnych na dużych mapach komputer na Udręce i w Piekle ma na start więcej skarbów. (`94351236`)
- Błędny Ognik po śmierci gaśnie i blednie, bez fioletowej plamy na ziemi. (`4c550110`)
- Mantykora Zmierzchu uderza łapą i wraca do tej samej pozy, a Salamandra Popiołu kuli się po ciosie. (`2b65e877`)
- Motyl Korzenny ginie wyraźnie: spada na ziemię i zostaje z rozłożonymi skrzydłami. (`d7e72cec`)
- Orzeł Stepowy Łowca, Łamignat Stepowy i Albatros wzbijają się i lądują szybciej, tak jak inne ptaki. (`edc46f92`)
- Szronowy Paź pada razem z łukiem, Centaur ma nowe trafienie, a Bezgłowy Jeździec staje dęba i uderza mieczem. (`6b621c49`)
- Nowa, czytelna śmierć Podkopnika i Skolopendry Głębin; Orzeł Stepowy Łowca atakuje szponami. (`72bcdc49`)
- Harpia stoi na ziemi, wzbija się, leci i ląduje; ma nowy atak, trafienie i śmierć. Sowa Świtu ma nowy, żywszy atak szponami. (`b203b224`)
- Nazwy bohaterów w kreatorze drużyn nie nachodzą na siebie, a złoty pasek przewijania nie pojawia się, zanim otworzy się okno. (`ae9fa3fc`)
- Orzeł Skalny i Gryf siedzą na ziemi, wzbijają się, lecą i lądują; atak zaczynają i kończą na ziemi. Mają też nowe trafienie i śmierć. (`aab57c41`)
- Każda gra na komputerze autora i każda ukończona gra na serwerze (bez nazw graczy) jest zapisywana w całości, żeby sprawdzać na niej balans i uczyć komputer lepszej gry. (`75f675ad`)
- Żbiczka Bajdurka naprawdę skacze w Szalonym Skoku. Nowe śmierci: Bojowy Nosorożec i Herszt Minotaurów. Nowe trafienia: Szronowy Paź i Piekielny Ogar. (`b91ba9cc`)
- Mapa działa płynniej: złote paski przewijania nie obciążają już przeglądarki w każdej klatce, a ruch myszy odświeża tylko te pola, które się zmieniają. (`ae1cbe0b`)
- Nowe, pełne ataki: Strażniczka Przełęczy (nie traci już głowy), Ośmiornica Atramentowa (biczuje mackami), Król Burzy, Kret z Brązu, Bastia, Gargulec, Bojowy Nosorożec, Baran Gromu i Wiwerna Cienia. Trafiony Król Burzy porusza się spokojniej. (`0bf2b1d2`)
- Feniks Świtu i Srebrny Lis nie zmieniają już kolorów w czasie ataku. (`783ed551`)
- Nowa karta bohatera: postać na tle swojej krainy między miejscami na artefakty, duże liczby Życia, Ataku, Szybkości i many (takie, z jakimi bohater naprawdę wchodzi do bitwy, z umiejętnościami i artefaktami), a umiejętności jako medaliony z opisem. (`81ac376e`)
- Słowa z zasad (Trucizna, Pancerz, Unieruchomienie, Zderzenie i inne) są podkreślone w opisach jednostek, skarbów, czarów i budynków. Po najechaniu pokazuje się krótkie objaśnienie, a karta pod prawym przyciskiem ma objaśnienia od razu pod spodem. (`03627e22`)
- Poziom jednostki na karcie jest teraz małą rzymską cyfrą na dole ramki. Mają go też strażnicy, według ich prawdziwej siły w walce; VII to strażnik silniejszy od każdego pomocnika (Król Burzy). (`89776f77`)
- Strzał z Gałęzi Wiewiórki działa też bez Kruka: +1 Ataku przeciw wrogowi, którego w tej rundzie trafił już ktoś z jej strony. Sroka Złodziejka ma o 1 Życia więcej. (`89776f77`)
- Bitwa jest czytelniejsza: znaczniki efektów są mniejsze i stoją za plecami jednostki, zamiast zasłaniać jej głowę. Smuklejszy pasek życia odsuwa się na bok, gdy ktoś stoi pod nim. Kolejka ma większe, prostokątne portrety w kolorze strony i wyraźny znak następnej rundy. (`509bef8a`)
- Nowe, wyraźniejsze ikony ośmiu znaczników w bitwie: Życie, Atak, Prędkość, spowolnienie, klątwa, pajęczyna, zużyta zdolność i tarcza. Premia Złotego Smoka ma ten sam znak co każda premia ataku. (`1dcba6a9`)
- Opcje są podzielone na działy: Gra, Dźwięk, Wygląd i język, Zapis i osobno skróty klawiszowe. Doszła wielkość interfejsu: 100, 115 albo 130% (na komputerze). Najmniejsze napisy w grze mają teraz co najmniej 14 pikseli. (`5e46c9b8`)
- Zakryte pola mapy są ciemniejsze niż odkryte; jasne rewersy (Szron, Cesarstwo, Klan) przyciemniono mocniej, żeby każda frakcja wyglądała równo. (`8cc6e0d9`)
- Osady w panelu mapy są kaflami z obrazkiem miasta: klik otwiera osadę, kowadło mówi, że stać Cię na budowę, hełm, że czekają rekruci, a kompas pokazuje osadę na mapie. Osobny przycisk „Wejdź do osady” zniknął. (`bc02ea80`)
- Szalony Skok Żbiczki Bajdurki wygląda jak skok: przelatuje łukiem nad jednostkami i przeszkodami (tak samo Kulan Stepowy). Podgląd ciosu z fioletowego pola pokazuje już premię +1 do ataku (sam cios zawsze ją miał). (`bd8a551b`)
- Sroka Złodziejka okrada teraz każdego: jej pierwszy cios w bitwie daje frakcji 1 zł (w bohatera 2 zł), a okradziony ma −1 Ataku w następnym ataku. Karta Wiewiórki Łuczniczki wyjaśnia, kto oznacza cel: Kruk Wieszczek swoim Okiem Kruka. (`20734415`)
- Umiejętności bohatera w panelu mapy leżą pod swoim nagłówkiem, a karta pomocnika ma obok roli drobną rzymską cyfrę: poziom jednostki (I–VI). (`46fe6bc5`)
- Jednostka, której jest tura, świeci lekko pulsującą żółtą poświatą, tak samo pola pod nią; zniknęły żółte kółko i ostra obwódka. Ctrl nad strzelcem pokazuje teraz wszystkie pola, w które trafi z miejsca (wcześniej brakowało tych, na które mógł też wejść), działa na obu polach dużej jednostki i wyjaśnia kolory. (`e6824f7c`)
- Znaczki efektów w bitwie pokazują prawdziwą liczbę: znak dodatkowego życia mówił zawsze „+4”, nawet gdy dodano więcej. Liczba jest teraz drobnym, jasnym napisem przy znaczku, bez ramki. (`9fa4c6e8`)
- Okno pola na mapie pokazuje prawdziwe Życie i Atak strażnika, takie jak w bitwie (dotąd od poziomu Wyprawa były trzy razy za małe). Macka to część Krakena: nie ma jej już na liście jednostek ani wśród strażników. (`fde6b6d7`)
- Rada Osady: siedlisko zamknięte przez wybór drugiego ma nowy znaczek, zabite deski zamiast czerwonego krzyżyka. (`f0827460`)
- Opisy celów gry są krótkie i proste: najwyżej dwa zdania. Szczegółowe zasady każdego celu są w instrukcji, w rozdziale „Cele gry”. (`c70f06ec`)
- Opis Targu w Radzie Osady mówi, że można tam wymieniać surowce, a opis Dużego targu podaje, o ile lepszy jest kurs wymiany. (`f73e4145`)
- Szronowy Paź strzela z łuku: ma lodowy łuk i kołczan zamiast włóczni i latarni, na karcie i na polu walki, z nowymi animacjami i dźwiękiem. (`8a393dfe`)
- Chatka na mapie: gdy bohater na nią wejdzie, od razu otwiera się okno z zadaniem, nagrodą i przyciskami. Zamknięte okno otwiera ponownie przycisk w panelu bocznym. (`1c4e1224`)
- Przyciski muzyki i pełnego ekranu to teraz same cienkie złote znaki, bez ramki i tła. Stoją trochę niżej i bardziej w lewo, więc nie nachodzą na ramkę ekranu. (`727b8716`)
- Okna (osada, Turniej, zmiana tury, opcje) mają prostą złotą ramkę bez ozdób w rogach, tak jak mapa i pole walki. (`5c6a1f68`)
- Raróg wygląda od nowa: ptak z żaru o wężowym ogonie, bez łap. Zionie ogniem, a pokonany opada na ziemię i gaśnie jak węgiel. (`83ee46b6`)
- Król Burzy przy trafieniu cały odchyla się do tyłu, jego chmury rozrywają się i zaraz zbierają z powrotem; nie widać już stóp ani płaszcza. (`ed677257`)
- Pole walki wypełnia cały ekran: na szerszym ekranie arena ma po prostu więcej wolnej ziemi, a drzewa i skały stoją przy jego brzegach. Zniknęły lustrzane odbicia obrazu wokół planszy. (`c687b45f`)
- Bies po śmierci kładzie głowę na ziemi i zachowuje róg. (`237d2365`)
- Pasek osady na laptopie nie ucina już podpowiedzi w połowie zdania, gdy obok stoi bohater z pełnym garnizonem. (`cd0a0d67`)
- Nowy pasek przewijania: smukły, skręcany złoty pręt na cienkiej nici zamiast grubego paska w ciemnym rowku. (`7ad61d17`)
- Tło mapy świata nie jest już rozpikselowane: za kafelkami widać krainę twojej frakcji we mgle, miękką na każdym ekranie. (`aa895110`)
- Mapa świata i pole walki mają nową ramkę: złotą gałązkę z listkami przy samej krawędzi ekranu, bez ozdób w rogach. Jednostki po bokach walki dostały większe karty: z Życiem na pasku, ikonami efektów i portretami rezerwy. (`8cf4f119`)
- Lawowy Ślimak nie ma już oka na głowie: patrzy oczami na czułkach. (`f72c7352`)
- Trafiona Armata Klanów podrywa lufę, która grzechocze w jarzmie osobno od kół; załoga ucieka jak dotąd. (`50a07834`)
- Nowa czcionka w całej grze: teksty mają krój Fondamento, a tytuły Eagle Lake. (`578dd5a5`)
- Nagłówki sekcji są wszędzie pisane rozstrzelonymi wielkimi literami, a nad paskiem poziomu bohatera stoi nagłówek „Doświadczenie”. (`578dd5a5`)
- Koszary na niskim laptopie: pasek surowców nie zasłania już przycisku „Rekrutuj”. (`ffe8f518`)
- Dziesięć nowych skarbów w wersji cyfrowej: Fiolka Mrozu, Ognista Fiolka, Zwój Słabości, Sieć Łowcy, Krople Rosy, Eliksir Szału, Dzwon Jedności, Runa Cierni, Runa Odnowy i Pióro Feniksa. (`e5359949`)
- W Turnieju jest 20 relikwii zamiast 6. Nowe wzmacniają bohatera, drużynę albo osłabiają wroga, a dwie dają skarb w każdej bitwie. Kryształ Many daje teraz także 2 Ż. (`e5359949`)
- Etapy Turnieju to teraz malowane medaliony: zielone przed tobą, złote po wygranej i czerwony dla bossa. Wszystkie relikwie mają nowe, bogato zdobione obrazy. (`a847f383`)
- Okno Turnieju pokazuje prawdziwe Życie bohaterów (było pięć razy za duże). (`e5359949`)
- Dziewięć nowych dzikich istot na mapach: Bazyliszek, Utopiec, Topielica, Leszy, Bies, Kikimora, Raróg, Lawowy Ślimak i Światłożerca. Każda ma własną zdolność, kartę, animacje i głos; opisy są w Zasadach. (`4517f3b6`)
- Każdy strzelec ma własny namalowany pocisk: bełt, kamień, kulę, harpun, sopel, flakon, atrament albo magię w kolorze swojej frakcji. Pocisk wylatuje z broni i obraca się w locie. (`a234099e`)
- Wieżyczka osady strzela namalowaną strzałą, a katapulta rzuca głazem z łyżki. (`a234099e`)
- Każdy bitewny czar żywiołów ma własną animację: na przykład burzową chmurę, ogniste skrzydła, falę dusz albo lodowe łańcuchy. (`a234099e`)
- Mangusta Faraona w ataku rzuca się nisko do przodu całym ciałem i gryzie; szyja już się nie wydłuża. (`42f70bf1`)
- Król Burzy trafiony odchyla się do tyłu, a za jego plecami kłębią się chmury zamiast płaszcza. (`1ef8083c`)
- Olbrzym Gradu przekłada kulę do prawej ręki i nią rzuca, a nowa kula pojawia się w prawej ręce i wraca do lewej. (`4321a87a`)
- Jak Lodowcowy w ataku staje dęba i spada na wroga z opuszczonymi rogami; futro porusza się na całym ciele. (`b1d0e804`)
- Lamassu w ataku staje dęba, bije skrzydłami i uderza kopytami; ciało już się nie wydłuża. (`1c927d3e`)
- Hydra atakuje trzema głowami po kolei: każda pochyla się do przodu w innej chwili i pod innym kątem. (`7f933fe5`)
- Okno etapu Turnieju wygląda zupełnie inaczej: droga z rzymskimi numerami, karty obu bohaterów naprzeciw siebie i relikwie z własnymi obrazami. (`489a4d15`)
- Turniej ma w menu nową ikonę: złoty puchar na arenie. (`489a4d15`)
- Ekspedycja nazywa się teraz Turniej, a wyprawa dnia to turniej dnia. Rozpoczęte wyprawy grają dalej. (`600e3757`)
- Nowa kolejność trybów w menu: Potyczka, Kampania, Arena, Turniej, Moje mapy, Trening. (`600e3757`)
- Muzyka z menu nie gra już w tle, gdy zaczyna się walka: zawsze słychać tylko jeden utwór. (`00afcd24`)
- Trafiona Armata Klanów podskakuje i klekocze na kołach, a załoga ucieka jak dotąd. (`0c641c97`)
- Włócznia Szakalogłowego Strażnika nie wydłuża się już podczas ataku. (`d143937a`)
- Strzały łuczników to teraz namalowane pociski: wylatują z łuku w chwili puszczenia cięciwy, lecą lekkim łukiem i obracają się do celu. (`ed5d4590`)
- Elf Druid, Nimfa i Arcydruid Sędziwój rzucają pociskiem z zielonego światła i liści, który rozbłyskuje na celu. (`04957dd5`)
- Obrażenia, trafienie i śmierć widać dopiero wtedy, gdy pocisk doleci do celu. (`04957dd5`)
- Uścisk Korzeni ma własną animację: z pękniętej ziemi wyrastają cierniste korzenie. (`04957dd5`)
- Cesarska Cykada tnie przednimi nogami i nie rośnie już podczas ataku. (`b49c18dc`)
- Mangusta Faraona gryzie, wyciągając szyję; łapy stoją w miejscu. (`0dbb24f5`)
- Lamassu uderza przednimi kopytami, nie robiąc przy tym kroków. (`9d1a1e68`)
- Ptak Rok atakuje, bijąc potężnymi skrzydłami. (`9e2b5465`)
- Kostucha kosi na ukos: bierze zamach znad ramienia i prowadzi ostrze łukiem aż do ziemi. (`031515e0`)
- Hydra z Zatopionych Ruin atakuje, stojąc w miejscu: każda z trzech głów rusza się inaczej, a sylwetka już nie rośnie. (`e5eb33d1`)
- Szakalogłowy Strażnik pcha włócznią poziomo, jedną ręką; w drugiej trzyma tarczę. (`fa4a0e18`)
- Olbrzym Gradu i Cyklop rzucają wolniej, z cięższym zamachem. (`8f0036bf`)
- Trafiony Król Burzy wygina się do tyłu i nie wyrasta mu już płaszcz. (`7037f26f`)
- Trafiona Armata Klanów podskakuje na kołach razem z przestraszoną załogą. (`eee5aa86`)
- Jak Lodowcowy atakuje rogami, nie przestępując z nogi na nogę. (`d09eca3a`)
- Poprawiona reakcja na trafienie: Armata Klanów. (`d18acd28`)
- Poprawiona animacja ataku: Cyklop Błyskotek. (`be6e4b46`)
- Głowy ruszają się niezależnie w czasie chodu: Hydra z Zatopionych Ruin. (`65ea15d1`)
- Poprawiona reakcja na trafienie: Cesarska Cykada. (`bdc2b227`)
- Poprawione animacje ataku: Olbrzym Gradu i Szakalogłowy Strażnik. (`67f31541`)
- Żuk Gwardzista stoi prosto z włócznią i tarczą i ma nowe animacje: pchnięcie włócznią, trafienie, chód i śmierć. (`2fcb4954`)
- Poprawione reakcje na trafienie: Hydra z Zatopionych Ruin, Ważka Łowczyni, Lamassu i Król Burzy. (`4c52b5a1`)
- Poprawione animacje ataku: Hydra z Zatopionych Ruin, Cesarska Cykada, Kostucha i Ptak Rok. (`f0f5dac4`)
- Lot w takim samym rozmiarze jak na ziemi: Ważka Łowczyni. (`e347ed27`)
- Błyskawice przebiegają przez chmury całego ciała, gdy jednostka stoi: Król Burzy. (`9aefbb2f`)
- Nowy lot: pełny rozmiar i mocne uderzenia skrzydeł: Ważka Łowczyni i Cesarska Cykada. (`ab8d75e3`)
- Poprawione animacje ataku: Jak Lodowcowy, Harpia, Lamassu i Mangusta Faraona. (`19c260d9`)
- Wolniejsze trafienia: Indrik i Jak Lodowcowy. (`ada48522`)
- Wyraźniejsze animacje trafienia: Krabolud Tarczownik i Ślimak Pancerny. (`a2889df5`)
- Nowe animacje wzbicia się do lotu: Ważka Łowczyni i Cesarska Cykada. (`9fe83e65`)
- Jednostka, która żyje także wtedy, gdy stoi (ruszają się chmury i błyskawice): Król Burzy. (`448d5237`)
- Goblin Szaman wygląda teraz jak goblin z tego samego plemienia co Procarz i ma nowe animacje. (`cce068b8`)
- Upiorna Łuczniczka stoi spokojnie z opuszczonym łukiem i napina go dopiero do strzału. (`890ce9ef`)
- Hydra ma nową postać, podobną do tej z karty, i nowe animacje. (`36592eb9`)
- Wyraźniejsze animacje trafienia: Koralowy Żmij i Ośmiornica Atramentowa. (`dfe4d52e`)
- Poprawione animacje ataku (broń nie zmienia ręki, Królowa Skorpionów kłuje ogonem): Kocur Fechmistrz, Gronostaj Dworski, Szakalogłowy Strażnik i Królowa Skorpionów. (`d65938b5`)
- Wyraźniejsze animacje trafienia: Waran Wieżowy, Indrik, Pan Zwierząt, Jak Lodowcowy, Król Burzy, Marzanna, Pani Zimy, Ogr Żelazna Pięść, Pogromca Olbrzymów, Satyr Rogogłos, Sfinks Strażnik, Sefiran Plamisty, Skolopendra Głębin, Szronowy Paź i Troll Jaskiniowy. (`7fda445f`)
- Poprawione animacje ataku (postać nie rośnie, broń nie zmienia ręki): Troll Jaskiniowy, Władca Wilkołaków, Ryś Śnieżny, Rycerz Lodowej Gwardii, Chrząszcz Goliat, Ważka Łowczyni i Olbrzym Gradu. (`997fa6be`)
- Tła okien są gładkie i ostre także na dużych ekranach. Okna Wolnej Kompanii mają burgund zamiast brązu, a Pustynne Cesarstwo ma ciemne, czytelne litery na złotych oknach, wstęgach i przyciskach. (`9ff4548c`)
- Złoty Smok, Czarny Smok i Feniks Świtu zieją teraz prawdziwie wyglądającym ogniem: strumień się zapala, bije w cel i gaśnie w iskrach. (`94b97f62`)
- Goblin Procarz ma spokojniejsze kolory, pasujące do reszty Hordy, a skrzydła Ważki Łowczyni i Cesarskiej Cykady nie mają już fioletowych obwódek w locie. (`81ee733e`)
- Kapitan Zgrzyt ma nowy dźwięk śmierci: słychać w nim głos, a nie pisk. (`ff2fdb77`)
- Rada Osady: każda frakcja ma własne, smukłe obręcze wokół budynków (wieniec dębu Przymierza, ciernie Umarłych, stalowa plecionka Klanu, oszronione gałązki Szronu, perły i wodorosty Przypływu, czerwony pierścień z kłami Hordy). Budynki łączy cienka złota nić z cieniem, a przy wybranym budynku płynnie rozświetla się kolorem frakcji. (`c147da6f`)
- Bitwa: trafienia wszystkich postaci są spokojniejsze (ok. 0,9 s zamiast 0,6 s), więc widać, co się dzieje. (`feb894aa`)
- Nowe animacje otrzymania trafienia (wyraźne szarpnięcie i spokojny powrót): Armata Klanów, Ślimak Pancerny, Sefiran Plamisty, Lamassu i Indrik, Pan Zwierząt. (`950138f8`)
- Nowe animacje otrzymania trafienia (wyraźne szarpnięcie i spokojny powrót): Satyr Rogogłos, Sfinks Strażnik, Skolopendra Głębin, Skorpion Piaskowy, Słoń z Bębnem, Srebrny Lis, Stary Gradowy, Strażniczka Przełęczy, Szaman Morok, Szczypiec, Szkielet Łucznik, Szronowy Paź, Trytoński Harpunnik, Wielki Tur, Ojciec Stada, Turzy Zagończyk, Upiorna Łuczniczka, Koralowy Żmij, Władca Wilkołaków, Borgar Dwa Topory, Wół Piżmowy, Żółw Skorupiak, Żubr Puszczański i Żuk Bombardier. (`ae9a35c4`)
- Nowe animacje otrzymania trafienia (wyraźne szarpnięcie i spokojny powrót): Macka Krakena, Mamut Wiecznej Zimy, Mangusta Faraona, Mantykora Zmierzchu, Marzanna, Pani Zimy, Matka Grzybni, Matka Run, Arcydruid Sędziwój, Młody Tur, Morska Wiedźma, Mosiężny Pająk, Mrówka Wojowniczka, Nietoperz Cienia, Nosorożec Bojowy, Ogr Żelazna Pięść, Opiekun Drzewa, Orzeł Skalny, Płanetnik, Podkopnik, Pogromca Olbrzymów, Pokutny Mnich, Prastary Niedźwiedź, Ptak Rok, Purchawka, Rusałka Szronu i Ryś Śnieżny. (`1ceb071a`)
- Nowe animacje otrzymania trafienia (wyraźne szarpnięcie i spokojny powrót): Harpia, Harpunniczka, Homar Pancerny, Hydra z Zatopionych Ruin, Jak Lodowcowy, Jarl Szronu, Jeżozwierz, Kamienny Golem, Kapitan Zgrzyt, Ojciec Popielnik, Kobra Królewska, Kościany Smok, Kozioł Taranowy, Krabolud Tarczownik, Król Burzy, Król Jednorożców, Król Trytonów, Królowa Modliszek, Kruszyniec, Kulan Stepowy, Gundar Zza Tarczy, Latarniczka Mgieł, Lisz, Łoś Rogacz, Łuczniczka Karawany i Łucznik Wydm. (`4ba42f16`)
- Nowe animacje otrzymania trafienia (wyraźne szarpnięcie i spokojny powrót): Żbiczka Bajdurka, Zajęczyca Zielarka, Sroka Złodziejka, Wiewiórka Łuczniczka, Tchórz Smrodnik, Ropuch z Hakownicą, Kocur Fechmistrz, Waran Wieżowy, Król Kurhanu, Albatros, Pędziwiatr, Wódz Antylop, Arkar, Astrolog Pustyni, Bagienny Pełzacz, Baran Gromowładny, Behemot Zagłady, Bezgłowy Jeździec, Biały Jeleń, Błędny Ognik, Czarny Smok, Duch Zorzy, Dzielna Kaczka, Dżin Wezyr, Goblin Szaman, Gronostaj Dworski i Gryf Złodziej Skarbów. (`fba660f8`)
- Nowa, płynna animacja ataku: Strzyga. (`2f0b13c0`)
- Nowe animacje śmierci (postać powoli upada, zamiast od razu leżeć): Szronowy Paź, Szakalogłowy Strażnik, Śniący Muchomor i Muchomor Gwardzista. (`e1fcba51`)
- Nowe, płynne animacje ataku (szybki cios i spokojny powrót), kolejne postacie: Szkielet Łucznik, Skolopendra Głębin, Jarl Szronu, Krokodyl Oazowy, Ślimak Pancerny, Śniący Muchomor, Gronostaj Dworski, Kostucha, Pszczoła Królowa, Nawiedzona Zbroja, Strach Polny, Ryś Śnieżny, Mrówka Wojowniczka, Kamienny Strażnik Grobowca, Jak Lodowcowy, Chochlik Szronu, Zjawa Pokutnika, Muchomor Gwardzista i Olbrzym Gradu. (`8462bb48`)
- Nowe, płynne animacje ataku (szybki cios i spokojny powrót), dalsze postacie: Skorpion Piaskowy, Chrząszcz Goliat, Szakalogłowy Strażnik, Mangusta Faraona, Szkielet Halabardnik, Ptak Rok, Grzybowy Wróżbita, Wielbłądzi Książę, Beduin Nomada, Tancerka Fata Morgany, Stary Gradowy, Żuk Gwardzista, Wij Podziemny, Rycerz Lodowej Gwardii, Ważka Łowczyni, Świetlik i Królowa Skorpionów. (`62803409`)
- Nowe, płynne animacje ataku (szybki cios i spokojny powrót zamiast ruchu puszczonego od tyłu): Kuna Rębajło, Żbiczka Bajdurka, Zajęczyca Zielarka, Wydra Przemytniczka, Sroka Złodziejka, Łasica Nożowniczka, Bóbr Inżynier, Waran Wieżowy i Król Kurhanu. (`24b806b3`)
- Nowe animacje trafienia (szarpnięcie do tyłu od ciosu z przodu i spokojny powrót): Kuna Rębajło, Bóbr Inżynier, Alabastrowy Odyniec, Troll Jaskiniowy, Herszt Minotaurów i Goblin Procarz. (`2e0e2f79`)
- Cyklop Błyskotek trzyma głaz przez cały czas: nowa postawa, rzut, cios wręcz, trafienie, chód i śmierć. (`9b6c733e`)
- Poprawione ataki (zwierzęta atakują w miejscu, postacie nie rosną w zamachu): Homar Pancerny, Alabastrowy Odyniec, Wół Piżmowy, Młody Tur, Żółw Skorupiak i Bagienny Pełzacz. (`2b644a19`)
- Poprawione ataki (stały rozmiar postaci, ta sama ręka od zamachu do ciosu, spokojny powrót): Władca Wilkołaków, Szczurołak, Rafowy Golem, Dzielna Kaczka, Krabolud Tarczownik, Jeżozwierz, Rekinołak, Kamienny Golem, Goblin Procarz, Rosomak Zabijaka, Tchórz Smrodnik, Kocur Fechmistrz i Świstak Petardnik. (`dd4dd996`)
- Poprawione ataki (stały rozmiar postaci, broń cały czas w tej samej ręce, spokojny powrót): Troll Jaskiniowy, Ogr Żelazna Pięść, Herszt Minotaurów, Wódz Gniewosz, Młody Olbrzym Szronu, Borsuk Saper, Krasnoludzki Tarczownik, Kowal Bitewny, Tan Żelaznobrody, Stary Górmistrz, Gwardia Młota, Borgar Dwa Topory i Behemot Zagłady. (`a1420e07`)
- Bitwa: trafiona postać odskakuje teraz szybkim szarpnięciem i spokojnie wraca do postawy. Wcześniej każde trafienie wyglądało jak powolny ukłon. Nowe tempo mają prawie wszystkie postacie. (`3f47772b`)
- Bitwa: skarby i czary brzmią tak, jak działają. Błyskawica w Butelce i Grom trzaskają piorunem, ogień bucha, lód trzeszczy, wiatr świszczy, eliksiry bulgoczą, a rogi grają. Wcześniej przy skarbie lub czarze, który ranił wroga, słychać było cios albo strzał jednostki mającej turę (strzelcowi wylatywała nawet strzała). Czary komputera i graczy online też teraz słychać. (`12f917f8`)
- Dziennik zdarzeń ma nowe, malowane pieczęcie przy wpisach (ruch, walka, śmierć, skarb, kryształ, zwycięstwo, zdolność), a znak garnizonu przy osadzie to teraz malowane skrzyżowane miecze. Nowe obrazki dostały też Kacza Furia Dzielnej Kaczki oraz znaczniki mirażu i szronu w bitwie. (`db540c86`)
- Królowa Skorpionów, która walczy sama, zostaje zakopana do końca swojej pierwszej tury. Wcześniej gra odkrywała ją zaraz po rozstawieniu, więc nie miała szans na zasadzkę. (`25129fa2`)
- Bitwa: znaczniki stanów nad jednostkami (ogłuszenie, płonięcie, okop, ukrycie, sidła, zagadka, oślepienie, skorupa, perłowa tarcza i inne) to teraz malowane medaliony zamiast prostych rysunków, a zakopana Królowa Skorpionów ma nowy znacznik. Dwadzieścia zdolności ma nowe, malowane ikony, między innymi Podkop, Nurkowanie, Pajęcze Sidła, Runiczny Rdzeń i Lisi Uskok, a Ropuch z Hakownicą dostał własną ikonę Huku Hakownicy. (`d48996c8`)
- Kto na arenie wpadnie na ukrytego wroga (zakopaną Królową Skorpionów, Jenota Szpiega), odkrywa go i kończy turę. Wcześniej mógł jeszcze w tej samej turze podejść i go zaatakować. (`ec569fd1`)
- Władca Wilkołaków ma na polu bitwy te same stonowane barwy co na portrecie, a Kruk Wieszczek nie góruje już nad innymi postaciami. (`21d9e809`)
- Nowe, płynne animacje ataku (zamach, cios, powrót do postawy): Kocur Fechmistrz i Mosiężny Pająk. (`beb2cf5b`)
- Nowe, płynne animacje ataku (zamach, cios, powrót do postawy): Ćma Pyłowa, Motyl Korzenny, Dzielna Kaczka, Młody Olbrzym Szronu, Tchórz Smrodnik, Świstak Petardnik, Szczypiec, Młody Tur, Goblin Procarz, Cyklop Błyskotek, Żabi Skoczek i Borgar Dwa Topory. (`8bd6d83e`)
- Zwykły kryształ ma nowy symbol: błękitny kryształ w złotej, zdobionej oprawie. Widać go na mapie, przy bohaterze, który go niesie, i w „Lokacjach na mapie”. (`9d93f559`)
- Nowe, płynne animacje ataku (zamach, cios, powrót do postawy): Kamienny Golem, Rafowy Golem, Krabolud Tarczownik, Homar Pancerny, Alabastrowy Odyniec, Wół Piżmowy, Jeżozwierz, Żółw Skorupiak i Albatros. (`d8b07806`)
- Mapa świata: pola zaznaczone przez grę rozświetla teraz miękkie, złote światło od krawędzi do środka zamiast bladoniebieskiej obwódki. Tak wygląda osada wybrana z listy i pole wskazane strzałkami, a pola wybrane Magiczną Mapą świecą na fioletowo i mają znak mapy. (`8bd6d83e`)
- Cel Artefakt: na mapie leży teraz złota korona z fioletowym klejnotem, ta sama co na karcie wyboru celu, zamiast starego symbolu kryształu. Koronę widać też przy bohaterze, który ją niesie, i w „Lokacjach na mapie”, a opisy pól mówią o Artefakcie, nie o krysztale. (`124bbb2e`)
- Mapa świata: kliknięte pole nie dostaje już grubej, bladoniebieskiej obwódki. Pole osady wybranej z listy „Osady” rozświetla się na chwilę, żeby było widać, gdzie ona leży. (`173a2920`)
- Nowe, płynne animacje ataku (zamach, cios, powrót do postawy): Morska Wiedźma, Szaman Morok, Kruk Wieszczek, Płanetnik, Goblin Szaman, Władca Wilkołaków, Szczurołak, Behemot Zagłady i Bagienny Pełzacz. (`f13cc7ce`)
- Nowe, płynne animacje ataku (zamach, cios, powrót do postawy): Rycerz Lodowej Zbroi. (`608429de`)
- Nowe, płynne animacje ataku (zamach, cios, powrót do postawy): Krasnoludzki Tarczownik, Kowal Bitewny, Rosomak Zabijaka, Borsuk Saper, Rekinołak, Stary Mors Kapitan i Król Trytonów. (`2a18cf0b`)
- Nowe, płynne animacje ataku (zamach, cios, powrót do postawy): Ogr Żelazna Pięść, Gwardia Młota, Stary Górmistrz i Tan Żelaznobrody. (`63e343a7`)
- Herszt Minotaurów, Jaromir Setna Próba i Wódz Gniewosz mają nowe, płynne animacje ataku: pełny zamach, mocny cios i spokojny powrót do postawy. (`e5a3f722`)
- Złoty Smok, Czarny Smok i Feniks Świtu zieją prawdziwym ogniem: szeroki strumień płomieni z iskrami i dymem rozlewa się na celu. Zniknęły różowe i białe plamy przy paszczach smoków. (`d5bd787e`)
- Troll Jaskiniowy ma nową, płynną animację ataku: bierze zamach maczugą zza głowy, uderza z rozmachem i osobnym ruchem wraca do postawy. Cios trafia dokładnie wtedy, gdy maczuga ląduje przed nim. (`a6abcded`)

## 3.16.0 — 2026-12-28

- Artefakt i Boss: frakcja, która nie ma dla tych celów osobnych premii, gra teraz z premiami swojego poziomu gry, a nie z premiami z Imperium. (`d3e8fc7a`)
- Menu główne: liczba nowości przy Kronice stoi w okrągłym znaczku, dokładnie na jego środku. Polecany cel gry jest teraz pierwszy na liście, ma cieplejsze tło ze złotą poświatą i granatową plakietkę „Polecane” napisaną ozdobnym pismem. (`41aefa05`)
- Portrety i karty dowódców Hordy (Wódz Gniewosz, Kapitan Zgrzyt, Szaman Morok) mają teraz ciemniejsze, ogniste barwy, takie same jak bohaterowie i pomocnicy tej frakcji. (`b174129f`)
- Miejsca przy stole (cele „Kryształy do Drzewa” i „Przetrwanie”): każda drużyna ma teraz własną ramkę z tłem i herbem w barwach wybranej frakcji, więc obie kolumny nie zlewają się już w jedną tabelę. (`8db54d10`)
- Karta Ogra Żelaznej Pięści: obrazek jest lekko oddalony i przesunięty, więc głowa ogra nie dotyka już górnej krawędzi. (`307dd226`)
- Karty jednostek: jednostka, która i lata, i strzela (np. Ćma Pyłowa, Świetlik, Wampir), ma teraz na karcie symbol strzelca zamiast skrzydła. W bitwie trucizna i zwiększony atak mają nowe, malowane medaliony. (`c243e5b9`)
- Mapa świata: znaczniki na polach mają znów kształt wycinka koła, a walkę oznacza nowa ikona mieczy. Portrety nie mają już twardych ramek: od ich brzegu na zewnątrz i do środka rozchodzi się miękka poświata w barwie frakcji, u aktywnego bohatera biała. W oknie przed walką nagroda jest większa i ma ikonę doświadczenia. (`81047e45`)
- Okienko „Trwa tura gracza…” to teraz postrzępiony pergamin, taki jak inne okna z pergaminu, a klepsydra jest mniejsza i nie dotyka już jego krawędzi. (`6b5b4cc4`)
- Mapa świata: znaczki obiektów w górnym rogu pól są dużo większe i czytelne, a przy kopalni, tartaku i źródle widać surowiec, który dają. Koszt ruchu stoi w okrągłym znaczku w dolnym rogu pola, a walkę oznaczają malowane miecze. Aktywny bohater ma miękką, białą poświatę, ramki portretów w barwie frakcji są rozmyte, a pole pod bohaterem nie ma już niebieskiej obwódki. (`beee7bc2`)
- Okno przed walką na mapie pokazuje karty przeciwników zamiast ich nazw. Prawy przycisk myszy (na telefonie przytrzymanie palca) powiększa kartę. Przy ataku na osadę bez bohatera okno pokazuje jej garnizon. (`f204793a`)
- Liczby przy ikonach skarbów i księgi czarów są napisane ozdobnym pismem Eagle Lake i stoją na małych medalionach w złotym pierścieniu, takim samym jak ikony, zamiast na czerwonych plakietkach. (`34e8e00e`)
- Ikony skarbów i księgi czarów w rogu mapy i areny nie mają już podpisów „Skarby” i „Magia”. (`c0703a20`)
- Mapa świata: dolny pasek przypomina, co zostało w tej turze: który bohater może się jeszcze ruszyć i w których osadach stać Cię na budynek albo nową jednostkę. Gdy nic nie zostało, pasek mówi, że możesz zakończyć turę. (`ecd71a2b`)
- Instrukcja: poziomy złożoności mają w tabeli te same numery co w grze, od I (Spacer) do VII (Imperium). (`d177a078`)
- Główne przyciski w menu i na ekranach przed grą („Dalej”, „Nowa gra”, „Zajmij miejsce”) są teraz granatowe zamiast zielonych. W partii nadal mają barwę Twojej frakcji. (`3b9bec3b`)
- Zasady i karty: „Lokacje na mapie” mają dwa brakujące pola (Artefakt i nieodkryte pole) oraz nową część „Znaczniki na polach”: herb frakcji, liczba garnizonu, kryształ bez strażnika i przygaszone miejsce. Poprawione opisy: młyn płaci raz na 3 rundy, a ze skrzyni od poziomu IV można wziąć złoto. (`7e832edd`)
- Malowana klepsydra zastąpiła starą ikonę także na przycisku „Koniec” w bitwie i w dzienniku. (`21c2fc58`)
- Mapa świata: heksy przylegają do siebie i do złotej ramki mapy: zniknęły odstępy między polami, małe romby w ich rogach i pusty pasek przy ramce. (`eec2b718`)
- Panel bohatera na mapie: portret jest większy i kwadratowy, z zaokrąglonymi rogami, a obok niego stoi nazwa gracza i pod nią nazwa bohatera. Mana i ruch mają nowe, malowane ikony i liczniki „X/Y” zamiast rzędu kryształów. Numer poziomu stoi zawsze na środku tarczy, a pod paskiem doświadczenia jest tylko ikona i „X/Y”. Plecak jest większy i podpisany, a puste miejsce na buty jest tak samo ciemne jak pozostałe. (`eec2b718`)
- Telefon: przy wyborze bohatera przy stole portrety i imiona nie nachodzą już na siebie. W rankingu online przycisk „Arena 6 na 6” wygląda tak jak pozostałe. (`454aa62a`)
- Zasady i karty: w „Lokacjach na mapie” każde miejsce ma teraz cały kafelek, taki jak na mapie. Teren ma trzy wpisy: łatwy, trudny i nieprzejezdny, a mury, wieża maga i karczma zniknęły z listy, bo to nie są miejsca na mapie. (`a8a08bde`)
- Mapa świata: tor rund działa jak zegar w każdej grze. Jedno okrążenie to zawsze cała gra, a cztery barwy to jej ćwiartki; tarcza, ramki na klejnoty i kreski są namalowane od nowa. Do 24 rund każda runda ma swój klejnot, w dłuższych grach są złote kreski, a cztery długie stoją tam, gdzie na zegarze 12, 3, 6 i 9. Bieżącą rundę zawsze pokazuje diament, a barwne pola zdobi roślinny ornament. Zamiast podpisu „Runda X z Y” numer rundy i limit stoją na ozdobnej tabliczce w rogu ramy. (`c6e4af75`)
- Mapa świata: dolny pasek jest prostszy: zniknęły z niego cel, runda i „Tura: Gracz 1”, które powtarzały to, co widać obok, a złoto i surowce stoją teraz po lewej. Gdy ruszają się boty, pasek mówi, który. Na telefonie cel i runda zostały i mają nowe, malowane ikony. (`ff9d74a1`)
- Ekrany przed grą (wybór trybu, mapy, miejsc przy stole, kampania, trening, gra przez internet) mają ramki z ciemnego szkła, tak jak pierwsza strona menu: lekko prześwituje przez nie okładka. (`b32e40a3`)
- Pasek przewijania wygląda teraz tak samo w każdej przeglądarce, także w Firefoksie. Nie zasłania już treści, ozdób w rogach ramek, przycisku „Skarby” ani ramki mapy świata w Kronice. (`33e85277`)
- Zasady i karty: „Lokacje na mapie” pokazują teraz obrazki, które naprawdę widać w grze: kafelki mapy, jednostki i budynki osady zamiast starych okrągłych znaczków. Wieża maga i karczma mają osobne wpisy. (`b7d679fe`)
- Opisy: Życie to teraz wszędzie symbol serca, także tam, gdzie zostawała litera „Ż” (np. „wstaje z pełnym Ż”), i w oknach, które nie pokazywały symboli: w księdze czarów i przy kamieniach milowych bohatera. Kryształowa Łuska i Kryształowa Cytadela mają czytelniejsze opisy. (`07a0061e`)
- Zasady i karty: artefakty można filtrować po miejscu (hełm, broń, zbroja, tarcza, buty) i po rzadkości, a oba filtry można łączyć. (`d66648ca`)
- Zasady i karty: zakładka „Lokacje na mapie” podaje właściwe poziomy, od których pojawiają się miejsca (np. Osada od poziomu IV, Chatka od V), i zapisuje je cyframi rzymskimi, tak jak reszta gry. (`41bb1331`)
- Wstążki z tytułami w menu i na ekranach przed grą są teraz granatowe, tak jak tło. W partii nadal mają barwę Twojej frakcji. (`802c9580`)
- Mapa i trudność: przyciski poziomów trudności wyglądają teraz jak przyciski wielkości mapy: duże zwierzę u góry, a pod nim nazwa poziomu. (`057284bf`)
- Zasady i karty: zakładki „Artefakty” i „Czary” pokazują wreszcie wszystko, także 29 artefaktów, 5 zestawów i 34 czary magii żywiołów. Zestawy są na górze zakładki, każdy na własnej karcie z ikonami potrzebnych części. Przy każdym czarze widać jego szkołę, a listę można filtrować po kręgu i po szkole. (`c1808840`)
- Angielskie karty jednostek: długie opisy umiejętności mieszczą się teraz w całości na karcie, ostatnia linijka nie jest już ucięta. (`de18cef6`)
- Menu główne i ekrany przed grą mają teraz granatowe tło zamiast morskiego, które wyglądało jak barwa Bractwa Przypływu. Na pierwszej stronie menu ramka jest z ciemnego szkła: lekko prześwituje przez nią okładka. (`7cf657d7`)
- Menu główne: ramka z „Nowa gra” i „Wczytaj grę” ma teraz wysokość swojej zawartości, więc na dużym ekranie nie ma w niej pustego miejsca i widać więcej okładki. (`b3a91256`)
- Karty jednostek: nazwa jednostki i nazwa jej umiejętności są teraz napisane tym samym, pogrubionym pismem Eagle Lake, a nazwy jednostek mają na wszystkich kartach jeden rozmiar. (`4c406611`)
- Pięć poziomów trudności z nowymi nazwami: Sielanka (królik), Równy bój (wilk), Wyzwanie (niedźwiedź), Udręka (smok) i zupełnie nowe Piekło (diabeł). W Piekle komputer nie popełnia błędów, ma podwójne dochody, więcej skarbów i surowców na start i trzy artefakty, a wygrana daje dwa razy tyle punktów co na Wyzwaniu. Wersja planszowa zostaje przy nazwach z wydrukowanej instrukcji. (`e3bc51d9`)
- Potyczka: trudność wybierasz teraz raz, dla wszystkich komputerowych graczy, w kroku „Mapa i trudność”, a nie osobno przy każdym bocie. Przy stole widać wybrany poziom. (`e3bc51d9`)
- Każdy pomocnik ma teraz własny opis, tak jak bohaterowie i dowódcy. Widać go obok karty przy wyborze frakcji i w Ekspedycji, a także w Kronice. (`63790d41`)
- Wybór frakcji: w panelu po prawej nie ma już opisu frakcji, więc jest więcej miejsca na dowódców i pomocników. Opis jest nadal pod prawym przyciskiem myszy na herbie. (`5faaac90`)
- Okładka: Złoty Smok ma obie przednie łapy na swoim miejscu i z wyraźnymi szponami, Gryf ma orle łapy z policzalnymi pazurami, dłoń Cyklopa nie jest już kanciasta, Hydra ma jedną porządną łapę i ogon zamiast zniekształconej kończyny, a ręka Goblina Szamana ma właściwą długość. (`27d4e3fc`)
- Okładka: poprawione dłonie i łapy. Niedźwiedź ma po pięć pazurów i normalne oczy, Złoty Smok wyraźne szpony, Wilkołak po pięć palców, dłonie Elfa Druida i Nimfy są naturalne, a Gryf nie ma już zębów. (`e7fa8932`)
- Nazwy czarów i zestawów artefaktów też mają ozdobne pismo Eagle Lake: w księdze czarów, na mapie, w osadzie, w karcie bohatera i w zasadach. (`8f269e31`)
- Nazwy artefaktów, skarbów, zdolności i umiejętności bohaterów są teraz napisane ozdobnym pismem Eagle Lake, tak jak tytuły: na kartach, w skrzyni, w bitwie, w karcie bohatera, na targu i w zasadach. (`2610d5e9`)
- Arena bitwy: podświetlone pola są spokojniejsze. Mają mniej zaokrąglone rogi, węższą poświatę i stonowane ramki, więc nie odciągają wzroku od jednostek. (`7796c6af`)
- Ekspedycja: wybór frakcji i bohatera wygląda teraz tak jak miejsca przy stole. Wybierasz herb, potem portret, a obok widzisz frakcję, jej pomocników oraz kartę i opis bohatera. Nad wyborem jest szlak ośmiu etapów, a wyprawa dnia ma własne miejsce z rankingiem. (`ce42ef2c`)
- Okładka jest teraz namalowana w jednym stylu: wszystkie postacie mają te same, widoczne pociągnięcia pędzla, trochę delikatniejsze niż na początku. (`ea8147cc`)
- Areny bitew: przeszkody wszystkich frakcji dokładniej zakrywają pola, które blokują. Mury i inne przeszkody ustawione po skosie leżą teraz wzdłuż swoich pól, a niskie skały, wydmy i zaspy wypełniają całe pole. (`dc6ebcca`)
- Okładka: Pegaz ma dwa skrzydła, Nimfa nie trzyma już laski Elfa Druida, Gryf nie ma ciemnych kropek, a postacie Hordy są wyraźne, z porządnie namalowanymi rękami, futrem i zbroją. (`b7a50102`)
- Czternaście jednostek zajmuje teraz na polu bitwy dwa pola i jest większych: Królowa Skorpionów, Wielbłądzi Książę, Łucznik Stepowy, Centaur, Żubr Puszczański, Wół Piżmowy, Jak Lodowcowy, Turzy Zagończyk, Młody Tur, Alabastrowy Odyniec, Salamandra Popiołu, Król Burzy, Kulan Stepowy i Pędziwiatr. Nie da się ich odepchnąć, za to łatwiej je otoczyć. (`881f32c6`)
- Ekran startowy i tło menu: w szerokim oknie okładka nie ucina już od góry Złotego i Czarnego Smoka. (`f30ec12f`)
- Miejsca przy stole: panel po prawej to teraz dwa okna. W górnym jest wybrana frakcja z podpisanymi portretami dowódców i pomocników, w dolnym karta i opis jednostki, którą wskażesz albo klikniesz. (`c5c18e5a`)
- Wybór mapy: oznaczenia wielkości (XS, S, M…) są zapisane ozdobnym pismem. (`3bd5b729`)
- Poprawione obrazy kart: Nimfa ma ładniejsze dłonie, Gryf nie ma już ciemnych kropek, a Kościany Smok jest pokazany z bliska. (`c718c789`)
- Złoty Smok, Król Jednorożców, Prastary Niedźwiedź, Elf Druid, Nimfa i Pegaz mają nowe portrety i ilustracje kart, malowane w tym samym stylu co reszta Przymierza Świtu. (`2077f07a`)
- Okna mają nowy pasek przewijania: wąski, złoty, w ciemnym rowku. Widać go od razu, także na pergaminie. (`33e85277`)
- Miejsca przy stole: tytuł ekranu jest teraz w ramce, na wstążce i ozdobnym pismem, jak na pozostałych stronach. Na telefonie każda strona nowej gry otwiera się od góry. (`e80fac39`)
- Królestwo Umarłych ma nową barwę: prawie czarny fiolet. Zmieniły się herb, karty, kafelki, wstążki, przyciski i tło okien. (`f6eac3c2`)
- Miejsca przy stole: przycisk „Ułatwienia” otwiera okienko, w którym każde ułatwienie włączasz osobno: więcej życia i ruchu, podpowiedzi albo osady prowadzone przez komputer. Przydadzą się dziecku i komuś, kto dopiero poznaje grę. (`1f805869`)
- Miejsca przy stole: portrety bohaterów są tak duże jak herby i mają podpisane imiona, a panel po prawej pokazuje dowódców, których najmiesz w karczmie. (`1f805869`)
- Rój Puszczy ma nowy herb: ciężki, kuty ze złota grzyb w żuwaczkach wielkiego żuka, na oliwkowej tkaninie, także na kartach i kafelkach. Okna Cesarstwa są bardziej żółte, okna i kafelki Szronu dużo jaśniejsze, a Żelazny Klan ma stalowoszare klejnoty i jaśniejsze karty. (`e4f79f14`)
- Nowa okładka na ekranie startowym i w tle menu: Przymierze i Horda tuż przed bitwą, między nimi Kryształowe Drzewo, a na dole trzej strażnicy. Obraz jest szeroki i jaśniejszy, więc na komputerze i na telefonie trzymanym poziomo widać wszystkie postacie. (`80055c26`)
- Cyklop, Hydra i Gryf mają nowe portrety: są dziksi i groźniejsi. Tak samo wyglądają teraz na obrazie z wprowadzenia, gdzie Cyklop miał troje oczu, a Hydra pięć głów. (`80055c26`)
- Kreator map: komunikaty w trakcie gry. Słowa narratora albo rozmowa postaci, jak w kampanii, pokażą się w wybranej rundzie, po wejściu bohatera na wskazane pole albo na początku lub końcu walki. (`7f0a1292`)
- Kreator map: „Ustawienia pola” pozwalają wybrać, kto dokładnie pilnuje pola, jaki artefakt leży w skrzyni, jaki to skarb i jakie budynki już stoją w osadzie albo bazie. Każdej stronie ustawisz też złoto, surowce i skarby na start. (`3b5e271c`)
- Kreator map: mapa może mieć trzy albo cztery bazy i gra na niej wtedy tyle frakcji. Nowa symetria „Ćwiartki” rysuje cztery części mapy naraz, a próba z botami pokazuje wyniki każdej bazy. (`fb974c50`)
- Barwy frakcji łatwiej odróżnić: Dzikie Stado jest skórzanobrązowe, Pustynne Cesarstwo jasnozłote, Żelazny Klan ma trochę ciemniejszą stal, a karty Dworu Wiecznego Szronu są jaśniejsze. (`18311df7`)
- Miejsca przy stole: każde pole ma podpis (nazwa gracza, kto gra, poziom trudności, frakcja, bohater). W Kryształach i Przetrwaniu herby stoją po pięć w rzędzie, a losowa frakcja pod nimi. (`1f805869`)
- Menu: tytuły kafelków (Nowa gra, Wczytaj grę, tryby, poziomy, mapy), „Twoje partie” i nagłówki wyborów są zapisane ozdobnym pismem. Na telefonie trzymanym pionowo kafelki pierwszej strony są niższe i mieszczą się w ramce. (`e6b1c6a3`)
- Wybór frakcji: większe herby z nazwami pod spodem, a losową frakcję i losowego bohatera oznacza ozdobny złoty znak zapytania zamiast kostki. Panel po prawej pokazuje nazwę i opis frakcji, jej pomocników oraz kartę tego, kogo wskażesz. (`1f805869`)
- Cele Kryształy do Drzewa i Przetrwanie: frakcję każdej drużyny można zostawić losowi. Cała drużyna dostaje tę samą, zawsze inną niż przeciwnicy. (`e872b389`)
- Cel Artefakt: w potyczce można teraz grać każdą frakcją, nie tylko Przymierzem i Hordą. (`fd4a9c0f`)
- Podgląd mapy przed scenariuszem, w potyczce i w kampanii, to teraz mapa zwiadowcy: rysunek tuszem i akwarelą na pergaminie, z legendą. Pokazuje kształt krainy, bazy, cel, rzeki z przeprawami i większe pasma skał, a im bliżej wroga, tym jest bledszy; resztę odkrywasz w grze. „Moje mapy” mają ten sam wygląd i pokazują wszystko, co na nich jest. (`d8c24642`)
- Tytuł wybranego scenariusza, w potyczce i w kampanii, jest zapisany ozdobnym pismem. (`b2b79166`)
- Ekran tytułowy: hasło jest zapisane ozdobnym pismem, przycisk Start ma granatowe tło, złotą ramę i kryształy po bokach, w barwach logo, a zbędny opis pod przyciskiem zniknął. (`7fb8ba3c`)
- Nowa ikona gry w karcie przeglądarki i na ekranie telefonu lub komputera: sam błękitny kryształ w złotej oprawie zamiast całego logo, czytelny także w małym rozmiarze. (`9ab7edcc`)
- Arena: nowa siatka pól, jakby wyryta w ziemi, i spokojniejsze kolory. Zasięg ruchu to jeden stalowobłękitny obszar z miękką obwódką, wrogowie w zasięgu są rdzawi, pola rozstawienia brązowe w złotej obwódce, a cele czarów fioletowe. Pola z przeszkodami są przyciemnione zamiast żółtych ramek. (`e70fa16e`)
- Mapa: drogę przebytą w tej rundzie pokazują ślady butów odciśnięte w ziemi, im starsze, tym bledsze. Widać trasy wszystkich twoich bohaterów, ślady nie znikają po bitwie ani po zmianie bohatera, a cofnięty krok znika z mapy. (`e70fa16e`)
- Okienko oczekiwania na ruch przeciwnika ma nową, malowaną klepsydrę: piasek przesypuje się ziarno po ziarnie, a potem klepsydra się obraca. (`cccbca2d`)

## 3.15.0 — 2026-12-27

- Nowy wygląd wszystkich okien: zasady, dziennik, historia zmian, kronika, powieść, statystyki, konto, karta bohatera, plecak i rozmowy postaci są na starym pergaminie i zamyka je sam krzyżyk, a wiadomości z gry sam przycisk. Przyciski w całej grze mają jeden kształt i ozdobne pismo, a najważniejsze (Zakończ turę, Wejdź do osady, Rekrutuj, Atakuj i inne) medalion z ikoną. (`fcf928b6`)
- Mapa: grube złote ramki kafelków zastąpiła cienka podwójna linia ze złotym ćwiekiem na każdym złączu, a ilustracje są większe. Krzyżyk zamykający okna jest teraz malowany i ozdobny: z kości na ciemnym tle, z onyksu na pergaminie. (`279ecd4e`)
- Nowy wygląd okien, pierwsza część: samouczek (podpowiada Żbiczka Bajdurka), karty umiejętności i pytania są na starym pergaminie, a przyciski mają jeden kształt, ozdobne pismo i, te ważne, medalion z ikoną. Umiejętność wybierasz, klikając całą kartę. Krzyżyk zamykający okna jest smuklejszy, a Opcje zamyka tylko on, bez osobnego przycisku. Enter zamyka okno także zaraz po otwarciu go myszką. (`a21df61d`)
- Okno awansu mieści się na telefonie: trzy karty umiejętności widać obok siebie bez przewijania, a zasady zdobywania doświadczenia otwiera przycisk „?”. Dymek samouczka nie wychodzi już poza ekran. Przy grze na jednym urządzeniu wybór umiejętności i skarbu czeka, aż następny gracz potwierdzi, że to on patrzy. (`53d5bd67`)
- Wersja angielska: opisy treningów w kreatorze gry są przetłumaczone w całości. (`e01480b4`)

## 3.14.0 — 2026-12-26

- Ważka Łowczyni i Cesarska Cykada w bezruchu stoją na ziemi, a ruszając się wzbijają się, lecą i lądują, jak inne latające. (`e8eba153`)
- Rada Osady ma nowy wygląd: budynki w malowanych medalionach ze znaczkiem stanu (ptaszek, młotek, strzałka, sakiewka, kłódka, krzyżyk) i w ozdobnych ramkach, których kolor nadal mówi, co można zrobić. Cena w trzech surowcach mieści się w jednej linii. (`e7324202`)
- Nowe dźwięki: śmierć Kaliny Cichej Cięciwy i Kapitana Zgrzyta oraz atak Behemota Zagłady i Wiwerny Cienia. (`9c30d8ef`)
- Przed bitwą: na ekranie wyboru pomocników widać słowem, jak trudna będzie walka. (`8af18f7c`)
- Miecze na mapie i przy garnizonie oraz przycisk „Przewiń” mają medaliony w stylu gry zamiast znaków tekstowych. (`8af18f7c`)
- Chatki mają nowe zadania: łowy na wskazanych strażników, paczka do drugiej chatki na czas, próba doświadczenia i zaciąg, obok dawnej wymiany. Mieszkaniec każdej chatki mówi, czego chce. (`9d2cf0a2`)
- Trening: samouczek nie ogłasza już wygranej w trakcie walki, po wczytaniu zapisu nie wraca do pierwszego kroku, a złoto i surowce w jego tekstach to ikony. (`fc974285`)
- Mapa: ucięty prawy panel pokazuje strzałkę, że da się go przewinąć, a kryształy ruchu nie są już przycięte z lewej. (`2544be03`)
- Bitwa: widać znaczniki trucizny i ognia; pola osiągalne tylko Szalonym Skokiem są fioletowe; obwódka aktywnej jednostki nie znika po nieudanym podejściu z atakiem; poprawiony napis przy unieruchomieniu i błąd w podsumowaniu bitwy z kilkoma takimi samymi strażnikami. (`dd8e7b72`)
- Osada: przycisk „Zbuduj” jest teraz na klikniętym budynku w drzewku. Po budowie wracasz do widoku osady i widzisz, jak budynek wyrasta na swoim miejscu; po postawieniu siedliska od razu dostajesz propozycję werbunku. (`9bfe1280`)
- Arena: żubr, wół piżmowy, tury i alabastrowy odyniec są wyraźnie więksi. (`8424f0d6`)
- Arena: przeszkody mieszczą się w polach, które blokują. (`2bb62111`)
- Nowa klepsydra w okienku oczekiwania na ruch przeciwnika: w złoconej oprawie, z sypiącym się piaskiem. (`68a0838b`)

## 3.13.0 — 2026-12-24

- Kreator map: w menu „Nowa gra”, potem „Moje mapy” narysujesz własną mapę. Malujesz teren, ustawiasz bazy, osady, kopalnie, skarby i strażników, a lustro rysuje drugą połowę za ciebie. Gra od razu mówi, co poprawić, i na życzenie rozgrywa na mapie 20 partii botów, żeby sprawdzić, czy strony mają równe szanse. Mapę wyślesz znajomemu jako kod albo plik. Na swojej mapie zagrasz też przy stole online, a po zalogowaniu przeniesiesz mapy na inne urządzenie przez konto. (`5fe6687`)
- Nowe wprowadzenie: osiem slajdów, które opowiada Żbiczka Bajdurka, od pęknięcia Iskry po dziesięć ludów na szlaku. Dwa nowe malowane obrazy: Iskra i obozy dziesięciu ludów wokół Korony Świata. (`9a57b57`)

## 3.12.0 — 2026-12-24

- Artefakt i Podbój rzadziej kończą się remisem. Gdy minie limit rund, w Artefakcie wygrywa strona, która dłużej go niosła, a w Podboju ta, która trzyma więcej osad na ziemi wroga (przy równej liczbie: która trzymała je dłużej). (`cf7e367`)
- Ognisko i porzucony wóz na mapie Wyprawy mają malowane ikony, takie jak skrzynie i skarby. (`cf7e367`)
- Gra zainstalowana na telefonie otwiera się bez internetu już po pierwszej wizycie (dotąd potrzebna była druga), a w Opcjach na Androidzie jest wskazówka, jak ją zainstalować, gdy przeglądarka sama tego nie proponuje. (`cf7e367`)
- Muzyka w bitwach i walkach ze strażnikami ma wyrównaną głośność: utwory nie są już raz ciszej, raz głośniej. (`cf7e367`)
- Siła frakcji w Potyczce wyrównana na nowo na każdym poziomie od Wyprawy do Imperium (każda wygrywa ok. 47–53% gier), bo częstsze bitwy wzmocniły silniejsze armie. (`8e1adb0`)
- Punkty kontrolne: punkt środkowy daje trzymającej go stronie co rundę 1 PD (od Osady także 1 złoto), na punktach nie stoją już strażnicy, a boty walczą o nie do końca. Starć między stronami jest znacznie więcej. (`8e1adb0`)
- Wyprawa: na mapie są nowe znaleziska: ognisko (+1 PD), porzucony wóz ze skarbem i skrzynie pilnowane przez strażników. (`afddd61`)
- Boss: gdy mija limit rund albo polegną wszyscy bohaterowie, wygrywa strona, która zadała Bossowi więcej ran (dotąd remis). (`afddd61`)
- Kreator gry pokazuje plakietkę **Polecane** przy jednym celu każdego poziomu. (`afddd61`)
- **Zagraj ponownie z tymi ustawieniami** w menu: od razu miejsca przy stole, z ostatnim trybem, poziomem, mapą, celem i graczami. Przy każdym zapisie jest też **Pobierz plik**, żeby przenieść grę na inne urządzenie. (`afddd61`)
- Podgląd ciosu mówi, skąd wziął się wynik: atak, premie albo kary i to, co zatrzymała osłona celu. (`afddd61`)
- Mapę i arenę można obsłużyć **klawiaturą**: strzałki wybierają pole, Enter działa jak kliknięcie. (`afddd61`)
- **Moje konto** (gra online): zmiana hasła, wylogowanie na wszystkich urządzeniach i usunięcie konta razem z zapisami i punktami. (`afddd61`)
- Poprawione nieaktualne teksty: podstawowe zasady znają wszystkie siedem poziomów, dziesięć frakcji, Podbój i Relikt, a kampanii jest dziesięć i pięć finałowych. (`cec365a`)
- Czytelniejsze menu i okna: krzyżyk w rogu każdego okna, wszystkie kafle wyboru widać bez przewijania, nowi gracze mają Trening na pierwszym miejscu, Rada Osady świeci, gdy można coś zbudować, a nazwy frakcji w Ekspedycji, dochód w osadzie, legenda budynków i przyszłe kamienie milowe są wyraźne. „Twoje partie” liczą wygrane każdą frakcją. (`cec365a`)
- Telefon: w bitwie widać pięć następnych jednostek, przyciski mapy i skarby nie wchodzą pod ramkę, przyciski mają większe pole dotyku, dotknięcie tuż obok wroga go atakuje, a kwestie bohaterów nie zasłaniają areny (można je też wyłączyć w Opcjach). Przy pierwszej grze pojawia się podpowiedź o przytrzymaniu palca. (`cec365a`)
- Poprawki bezpieczeństwa w pakietach, z których budowana jest gra. (`b1f6787`)
- Gra szybciej się wczytuje i pobiera mniej danych: obrazki kart i ikon są cztery razy lżejsze, gra nie pobiera części 3D, gdy jej nie pokazuje, a po nowej wersji ściąga się tylko to, co się zmieniło, a nie wszystko od nowa. (`5544b6c`)
- Gra jest odporniejsza: błąd ruchu komputera nie zatrzymuje już partii, zamiast pustej strony po awarii jest okno z przyciskiem „Odśwież grę”, rozpoczęcie nowej gry nie kasuje niedokończonej (trafia do zapisów jako „Poprzednia partia”), a gdy brakuje miejsca na zapis, gra o tym mówi. (`51863a1`)
- Gra online sama zauważa zerwane połączenie (np. po uśpieniu telefonu) i łączy się ponownie, a gdy otworzysz ją w drugiej karcie, w pierwszej jest przycisk „Graj tutaj”. (`d450fa9`)
- Bitwy na telefonie zajmują dużo mniej pamięci: postacie z poprzedniej bitwy są od razu zwalniane, a na małym ekranie animacje są trzymane w mniejszym rozmiarze, więc przeglądarka nie powinna już zamykać gry. (`51ea1b2`)
- Karty wszystkich frakcji mają w rogach taki sam proporzec jak karty Przymierza i Hordy (dotąd spod nowego herbu wystawał stary), a każda frakcja ma jedną barwę na herbie, karcie, wstążce i przyciskach: Szron jest perłowy, Umarli grafitowi jak sztandary na murach ich osady, Rój oliwkowy, Przypływ jadeitowy. (`5ff84b6`)
- Powieść jest też po angielsku: w grze i jako PDF, z mapą świata po angielsku. Język książki zmienia się razem z językiem gry. (`35a6f35`)
- Każda postać w grze ma teraz własną animację trafienia: 47 postaci, które dotąd tylko lekko się przechylały, odchyla się od ciosu i wraca do pozy. Młody Olbrzym Szronu ma trafienie zrobione od nowa. (`123a070`)
- Instrukcja w grze ma nowy rozdział „Nietypowe mechaniki krok po kroku”: szron, miraż, sidła, grzybnia, odepchnięcie, mur tarcz, przypływ i Wieczna Warta wyjaśnione na przykładach, z radą, jak z nimi walczyć, i słowniczkiem stanów. (`e222349`)
- Kronika w menu głównym: mapa świata, dziesięć ludów, bohaterowie i istoty, odkrywane w trakcie gry. Wygrane wcześniej scenariusze kampanii też się liczą. (`7db3973`)
- Każda jednostka i każdy artefakt ma swój cytat, a bohaterowie na początku bitwy odzywają się do siebie zależnie od tego, kto stoi naprzeciwko. (`7db3973`)
- Balans celu Artefakt: Król Jednorożców nie ma w nim dodatkowego punktu ruchu na mapie, bo na Imperium ten jeden krok zbyt często rozstrzygał wyścig. W pozostałych celach nic się nie zmienia. (`3b3cda6`)
- W menu głównym i na liście kampanii jest teraz „Powieść”: cała historia świata gry do czytania w grze, rozdział po rozdziale, z obrazami kampanii i zapamiętanym miejscem, a także do pobrania jako PDF. (`edf6690`)
- Gra ma nowe pismo, to samo co mapa świata i książka z powieścią: EB Garamond w tekstach i ozdobne Eagle Lake w tytułach. Fonty są teraz częścią gry, więc działają też bez internetu. (`3c4f4b8`)
- Kampanie finału i epilog mają własne malowane obrazy: 25 nowych scen, od nocy dziesięciu świateł nad Koroną po nasiono, które kiełkuje przy brodzie. (`5eeb7f5`)
- Królestwo Umarłych: jedenaście postaci ma nowe ataki, dziewięć prawdziwe trafienia. Wampir i Kościany Smok stoją na ziemi, wzbijają się do lotu i lądują, a pokonany smok rozsypuje się na własne kości. (`9753b2f`)
- Dwór Wiecznego Szronu: Stary Gradowy i Chochlik mają pierwsze prawdziwe ataki, sześć innych postaci nowe, Dziad Mróz i Młody Olbrzym nową śmierć, a siedemnaście postaci odchyla się po trafieniu. (`05404d5`)
- Balans: siły wszystkich dziesięciu frakcji wyrównane od nowa na poziomach Osada, Księstwo, Królestwo i Imperium, już z magią żywiołów. Najwięcej zyskuje Rój Puszczy na Królestwie. Cztery scenariusze kampanii są bliżej równej walki. (`8cfb68e`)
- Rój Puszczy: nowe ataki trzynastu postaci (Bombardier strzela z dyszy nad głową, Purchawka wypuszcza chmurę zarodników), Skolopendra Głębin i Cesarska Cykada animowane od nowa, nowa śmierć Muchomora Gwardzisty i Gąsienicy Korzennej, a Śniący Muchomor rusza się i pada spokojniej. (`2954609`)
- Pustynne Cesarstwo: nowe ataki dwunastu postaci (Skorpion bije żądłem, Książę strzela z łuku, Lamassu ma wreszcie własny atak), Kobra pełznie, Ptak Rok stoi na ziemi, wzbija się i ląduje, a Czerw Pustyni zakopuje się w piasku i wynurza u celu. (`c721cf8`)
- Okna mają nowy przycisk zamykania: malowany złoty krzyżyk z klejnotem w barwie frakcji zamiast białego krzyżyka na czerwonym kółku. (`70979cf`)
- Wszystko, co nie mieści się na ekranie, da się teraz przewinąć: lista kampanii, scenariusze i ich opis, karta bohatera przy wyborze graczy, logowanie i listy oddziałów w bitwie 6 na 6 na niskim laptopie. (`70979cf`)
- Telefon: cienkie ramki i niskie paski zostawiają dużo więcej miejsca na mapę i bitwę, karty w menu stoją po dwie w rzędzie, drzewko budynków otwiera się w czytelnej wielkości i przesuwa się palcem, przycisk „Rekrutuj” w koszarach nie chowa się pod złotem, a „Zgłoś błąd” jest w Opcjach. Pierwsze stuknięcie po przesunięciu mapy już nie przepada. (`70979cf`)
- Wolna Kompania: ośmioro postaci ma nowe ataki z zamachem i prawdziwym ciosem, a dziesięcioro po trafieniu wyraźnie odchyla się do tyłu. (`6ff6121`)
- Postacie rozmawiają w trakcie gry we wszystkich piętnastu kampaniach: po dwie sceny w każdym scenariuszu, w tym jedna po pokonaniu bohatera wroga. Można się z nich dowiedzieć, czego naprawdę chce druga strona. (`d3fb0cd`)
- Finał historii: pięć nowych kampanii po osiem scenariuszy (Szare Lato, Nieotwarty List, Pieśń Kamieni, Wielkie Scalenie, Ostatni Zjazd), otwieranych po wygraniu dziesięciu kampanii frakcji. Prowadzą je na zmianę bohaterowie wszystkich frakcji, w ostatniej bitwie pomagają ci, którym wcześniej pomogłeś, a historię zamyka epilog z dziesięciu slajdów zależny od wszystkich decyzji gracza. (`6721ec0`)
- Fabuła może teraz toczyć się także w trakcie gry: narrator opowiada z pergaminu, a postacie rozmawiają ze sobą w okienkach z imieniem i portretem mówiącego. (`49776f8`)
- Kampanie frakcji zgadzają się z powieścią o świecie gry: w Hordzie są wilkołaki, nie wilki, Łza Drzewa świeci na zielono, pożar w kampanii Dzikiego Stada wybucha na łąkach w dolinie między Puszczą a gajami Przymierza, a tętent z Kryształowego Dzwonu rozsuwa chmury nad zboczem Korony. (`1eedc12`)
- Opowieści wszystkich dziesięciu kampanii frakcji są poprawione tak, żeby świat był spójny: wspólna mapa wokół Korony Świata, dziesięć kamieni w kręgach, Źródło pod Drzewem na szczycie, każdy lud ma swój Relikt, a każde zakończenie mówi, co tej samej nocy zgasło u sąsiada. (`54dbc23`)
- Budynek, który wznosi się z kompletu Odłamków, nazywa się teraz Ołtarz Iskry (np. Sanktuarium Iskry, Krypta Iskry), żeby nie mylił się z samą Pierwotną Iskrą z opowieści; w kampanii Świtu Łza Drzewa to żywica z serca pnia. (`09ddc00`)
- Magia żywiołów wchodzi do gry od poziomu Królestwo: cztery szkoły (Ogień, Woda, Powietrze, Ziemia), 34 nowe czary, czwarty krąg i czwarty poziom wieży maga (Kryształowa Iglica), umiejętność Wtajemniczenie oraz 29 nowych artefaktów i 5 zestawów, które działają już od dwóch części. Każda wieża uczy dwóch szkół. Instrukcja opisuje wszystko w rozdziałach „Magia” i „Bohaterowie i rozwój”. (`9bca8f2`)
- Opisy czarów pokazują obrażenia, które czar naprawdę zadaje: Magiczny Pocisk, Kula Ognia i Grom pisały o większych liczbach, niż zadawały, a odmiana się zgadza („3 punkty”, „6 punktów obrażeń”). (`155104c`)
- Nowe czary magii żywiołów mają w bitwie własne efekty: płomienie, lodowe odłamki, wicher i kryształy wyrastające z ziemi, a czary podobne do starych (leczenie, tarcza, piorun) ich zabarwione wersje. Grom, Klątwa, Tarcza i Natchnienie znów pokazują swój efekt w bitwie. (`0d6771d`)
- Nowa muzyka na ziemiach i w osadach Królestwa Umarłych, Dworu Wiecznego Szronu, Pustynnego Cesarstwa, Roju Puszczy i Wolnej Kompanii: utwory wybrane przez autora spośród darmowych utworów z OpenGameArt, z podpisem autorów w oknie „Autorzy”. W Roju zawsze najpierw gra Mystery Forest. (`74f29f7`)
- Jak Lodowcowy atakuje teraz jak należy: bierze zamach głową i uderza rogami przed siebie, zamiast schylać się do ziemi. (`ff4bc9c`)
- Wersja planszowa: kafelki mapy leżą w czterech woreczkach S, M, L i XL (na dłuższą mapę bierze się wszystkie mniejsze), a kafelki skarbów kładzie się po połowie z każdego koloru rewersu. Instrukcja do druku i naklejki na woreczki są gotowe. (`bb6080e`)
- Do gry wchodzi pięć nowych frakcji: Królestwo Umarłych, Dwór Wiecznego Szronu, Wolna Kompania, Pustynne Cesarstwo i Rój Puszczy. Można nimi grać w Potyczce, Arenie, Ekspedycji i online, każda ma własną kampanię, a ich pomocnicy spotykają bohaterów na mapie. Instrukcja opisuje je w rozdziale „Pozostałe frakcje”. (`0b97e61`)
- Arena: nowe znaczniki mechanik: szron na jednostce, miraż i zakopana Królowa Skorpionów (widoczne dla właściciela), malowana grzybnia Roju oraz Ślad Zamieci Rysia na polach areny. (`ffb6542`)
- Magia żywiołów (na razie tylko w panelu testowym): każdy z 34 nowych czarów, 29 nowych artefaktów i 4 Wtajemniczenia mają już własną ikonę zamiast pożyczonej. (`147b52a`)
- Ziemie Hordy mają własne obiekty na mapie (kapliczka, obóz, skrzynia, studnia, tartak, kopalnie, młyn i inne) na spalonej, popielatej ziemi zamiast zielonych obiektów Przymierza. (`cd4baf4`)
- Rój: Gąsienica Korzenna po przepoczwarzeniu wygląda w bitwie jak Motyl Korzenny (własna figura z animacjami lotu, ataku i upadku oraz własny portret). (`0532918`)
- Arena: premie do Życia i Ataku wyrównują teraz wszystkie dziesięć frakcji (3 na 3 w przedziale ok. 44–54%, 6 na 6 ok. 39–60%). (`188e342`)
- Komputer nie zawiesza już bitwy, gdy zaplanował akcję na polu zajętym przez ukrytą jednostkę (miraż Cesarstwa, zakopana Królowa Skorpionów, ukryte jednostki): taka aktywność po prostu się kończy. (`be5dd20`)
- Umarli, Szron, Cesarstwo i Rój mają muzykę ziemi i osady (po dwa utwory z wolnych licencji CC0); autorzy są w oknie „Autorzy”. (`2e1ccb5`)
- Królestwo Umarłych, Dwór Wiecznego Szronu, Pustynne Cesarstwo i Rój Puszczy mają własne areny z własnymi przeszkodami oraz własne kafle mapy (ziemia, baza, skarbiec, teren i obiekty), a ekran osady i tło mapy pokazują ich własne krajobrazy. (`cef429a`)
- Pustynne Cesarstwo i Rój Puszczy mają na planszy własne figury z animacjami chodu lub lotu, ataku i śmierci (wszystkie 38 postaci); trafienie pokazuje odrzut, a Lamassu atakuje wypadem zamiast osobnej animacji. (`24e6cff`)
- Królestwo Umarłych i Dwór Wiecznego Szronu mają na planszy własne figury z animacjami chodu lub lotu, ataku i śmierci (wszystkie 38 postaci); trafienie pokazuje odrzut. Stary Gradowy i Chochlik Szronu atakują bez osobnej animacji (zamiast niej wypad). (`c67a879`)
- Wszystkie jednostki Królestwa Umarłych, Dworu Wiecznego Szronu, Pustynnego Cesarstwa i Roju Puszczy mają własne dźwięki ataku i śmierci. (`fef33ba`)
- Jaromir Setna Próba ma na planszy tarczę (jak na portrecie), nowe figury i mocniejszą animację ataku: zamach mieczem na wysokości piersi z uniesioną tarczą. (`d30869d`)
- Pustynne Cesarstwo: Sfinks Strażnik jest teraz całym sfinksem (lwie ciało, skrzydła, ludzka twarz), Dżin Wezyr wyraźnie dżinem z dymnym ogonem i magią piasku, Królowa Skorpionów hybrydą kobiety i skorpiona, a Mangusta Faraona jest sama na portrecie (bez kobry). (`02c72e2`)
- Opiekun Drzewa, Odyniec, Centaur, Jeżozwierz, Szczurołak, Piekielny Ogar, Salamandra Popiołu i Herszt Minotaurów mają własne dźwięki ataku i śmierci. (`4125845`)
- Herszt Minotaurów na planszy nie jest już czerwony jak z filtra: kolory figury są stonowane do ciemnego żelaza i brązu, jak na portrecie. (`a0f9a71`)
- Czarny Smok, Władca Wilkołaków i Ogr Żelazna Pięść mają nowe, stonowane ilustracje i portrety w stylu Procarza i Mantykory; Szczurołak nie jest już ucięty, a Piekielny Ogar, Herszt Minotaurów, Wiwerna Cienia i Behemot są trochę dalej w kadrze. (`8fd98be`)
- Brama w murze Żelaznego Klanu ma dokończone wieże z kopułkami i wieniec z klejnotem (była ucięta od góry), a koszary i kuźnia Klanu stoją tak, żeby jak najmniej się z nią nakładać. (`8c5f6ef`)
- W osadach Kompanii i Hordy kuźnia stoi dalej od koszar i nie nakłada się na nie, a z koszar zniknęły resztki kuźni (młyn Kompanii, palenisko Hordy); w osadzie Kompanii przesunięto też budynek unikalny z prawego górnego rogu. (`8e960bc`)
- Na murach osad (poziom 2) proporce niosą teraz godła własnych frakcji, wyhaftowane w tkaninę w barwach frakcji: rogi Stada, lis Kompanii, drzewo Przymierza, hełm Hordy, młot z kowadłem Klanu, trójząb z muszlą Przypływu, kurhan Umarłych, koronę Szronu, oko Piasków i grzyb Roju. (`fe99b24`)
- Herb Królestwa Umarłych jest cały złoty (kurhan z latarnią) na popielatozielonej tkaninie, a ramki kart Klanu i Pustynnego Cesarstwa mają kolory przewodnie swoich frakcji (stal i złoto). (`c1a41d5`)
- Rewersy kafelków Klanu, Kompanii i Szronu nie mają już szarych plam w złotych godłach, a rewers Pustynnego Cesarstwa jest złoty zamiast oliwkowego. (`c1a41d5`)
- Herby frakcji mają jeden kolor przewodni: klejnot na górze proporca i tkanina pasują do frakcji (Umarli, Rój, Kompania, Piaski, Przypływ), a herb Żelaznego Klanu jest większy, wyśrodkowany i bez pierścienia. (`4e5219d`)
- Rewersy kafelków mapy wszystkich frakcji mają układ jak u Hordy (godło wprost na polu, bez kółka); Królestwo Umarłych, Dwór Szronu, Pustynne Cesarstwo i Rój Puszczy dostały własne rewersy. (`4e5219d`)
- Mury osad nie są już przezroczyste na końcach, a mury Klanu i Królestwa Umarłych mają własny wygląd zamiast czaszek byków. (`ac55e6f`)
- Osady dziewięciu pozostałych frakcji mają układ budynków z pilota Stad, wysoki mur z bramą i wieżami w stylu swojej frakcji oraz żywsze kolory. (`22f2c55`)
- Osada Stad ma nowy układ budynków: stoją na gruncie w terenie, bez „wiszących” w górnym rzędzie. (`a50fa9d`)
- Obraz osady nie rozmywa się już i nie ciemnieje pod drzewkiem budowy i koszarami ani po bokach szerokiego ekranu. (`b8b493d`)
- Osada Stad ma wysoką palisadę z bramą, wieżami i ochrowymi proporcami, a jej obraz żywsze kolory i ostrzejsze budynki. (`8b1ae3c`)
- Ekrany osad są jaśniejsze: zniknęło przyciemnienie od brzegów i u góry obrazu. (`9b60ce7`)
- Osady wszystkich dziesięciu frakcji są teraz malowanymi obrazami: budynki, siedliska, mur i fosa stoją w terenie, ze wspólnym światłem i cieniami. (`4d538ac`)

- Królestwo Umarłych, Dwór Wiecznego Szronu, Pustynne Cesarstwo i Rój Puszczy mają własne herby, ramki kart w kolorze frakcji i malowane ikony wszystkich umiejętności. (`0699ecc`)
- Królestwo Umarłych: poprawione karty i portrety (Kapitan Warty bez wąsów, Pokutny Mnich jako nieumarły, nowe Zjawa Pokutnika, Błędny Ognik i Wij Podziemny, lepiej wykadrowane portrety Halabardnika, Lisza, Kostuchy i Kościanego Smoka). (`0699ecc`)
- Królestwo Umarłych, Dwór Wiecznego Szronu, Pustynne Cesarstwo i Rój Puszczy mają własne ekrany osady: swoją ziemię, budynki, mury i siedliska jednostek. (`d435aac`)
- Karty i portrety wszystkich jednostek Królestwa Umarłych, Dworu Wiecznego Szronu, Pustynnego Cesarstwa i Roju Puszczy mają już malowane obrazy zamiast zastępczych. (`c7385f9`)
- Wolna Kompania: wszystkie 19 postaci ma już animacje chodu, ataku, trafienia i upadku (14 nowych, od Kuny Rębajło po Warana Wieżowego). (`badde2b`)
- Wolna Kompania (frakcja w przygotowaniu): Łasica Nożowniczka ma animacje w bitwie, Wydra Przemytniczka i Łasica nowe dźwięki, a Borsuk Saper pada wolniej. (`e478897`)
- Nowe obrazy: ikona celu Artefakt (w tej samej ramce co pozostałe cele), własna ikona karty Trening i nowe Kryształowe Drzewo na pierwszym slajdzie wprowadzenia oraz na ekranie tytułowym telefonu. (`98e7826`)
- Wprowadzenie i część tekstów fabularnych opowiadają teraz jedną, spójną historię: skąd wzięło się Kryształowe Drzewo, co wydarzyło się sto lat temu i dlaczego Horda wyszła z popiołów. Poprawione też opisy w kampaniach Przymierza i Klanu (po polsku i angielsku). (`db16929`)
- Dowódcy z karczmy mają własne imiona zamiast ogólnych nazw. Przymierze: Jaromir Setna Próba (dawniej Rycerz Świtu), Kalina Cicha Cięciwa (Łowczyni Gaju) i Arcydruid Sędziwój (Mędrzec Gaju). Horda: Wódz Gniewosz (Wódz Hordy), Kapitan Zgrzyt (Kapitan Kuszników) i Szaman Morok (Szaman Cieni). Klan: Borgar Dwa Topory (Wojownik Klanu), Gundar Zza Tarczy (Kusznik Gór) i Ojciec Popielnik (Kapłan Kuźni). Bractwo: Koralin Strażnik Rafy (Trytoński Strażnik). Jaromir, Borgar i Gundar mają też nowe opisy. Statystyki i zdolności bez zmian. (`0dc2e00`)
- Kampanie: każda zaczyna się i kończy pełnoekranowym slajdem z opowieścią, obok tekstu stoi portret bohatera, a raz w kampanii po wygranym scenariuszu podejmujesz decyzję fabularną. Hojniejsze wyjście ma swoją cenę w następnym scenariuszu, a historia ją zapamięta. (`d54be2f`)
- Pięć nowych kampanii po osiem scenariuszy dla frakcji w przygotowaniu: Ostatnia Warta (Królestwo Umarłych), Skradzione Serce (Dwór Wiecznego Szronu), Zagadka bez Odpowiedzi (Pustynne Cesarstwo), Szept Grzybni (Rój Puszczy) i Dług Posłańców (Wolna Kompania). Razem z dotychczasowymi opowiadają jedną historię. Pojawią się w menu razem z frakcjami. (`7e3172c`)
- Nowe dźwięki 15 postaci Szronu, Cesarstwa i Roju: Szronowa Wiedźma i Dziad Mróz atakują magią, a nie jęczą; w atakach Chochlika, Rycerza Lodowej Zbroi, Chrząszcza Goliata, Żuka Gwardzisty i Mrówki Wojowniczki słychać uderzenie; Młody Olbrzym uderza bez krzyku, Skorpion Piaskowy kłuje żądłem, Astrolog Pustyni i Matka Grzybni rzucają czary; Królowa Modliszek ginie z owadzim skrzekiem, Rusałka Szronu z dźwiękiem pękającego lodu, a Łucznik Wydm i Świetlikowa Łuczniczka ciszej. (`b7039ce`)
- Nowe obrazy opowieści: wprowadzenie ma pięć nowych slajdów (Noc Czarnego Smoka, strażnicy kryształów, Przymierze i Horda, trzy ludy, Drzewo czekające o zmierzchu), a każda z dziesięciu kampanii frakcji ma własny obraz na początek i na zakończenie; obraz początku jest też obrazem kampanii w menu. W bitwie rozwiany miraż Cesarstwa, Wielki Chór Roju i przemiana gąsienicy w motyla mają własne efekty świetlne. (`25ab076`)

## 3.11.0 — 2026-12-15

- Szklany Dzwoneczek (Rusałka Szronu, frakcja w przygotowaniu) działa na miraż Pustynnego Cesarstwa tak jak na jednostkę, którą miraż udaje. Wcześniej gra zgłaszała błąd, który zdradzał miraż, a komputer się na nim zatrzymywał. (`00ad0d5`)
- Rój Puszczy (frakcja w przygotowaniu) jest lekko wzmocniony na Imperium: pomocnicy mają +1 Życia. W grach botów wygrywa teraz ok. 51% gier zamiast 49%. (`c47b225`)
- Boss i Artefakt w Potyczce: Przymierze i Horda są wyrównane osobno dla każdego celu i poziomu złożoności. Przymierze wygrywało w nich od 27% (Artefakt na Przygodzie) do 46% gier, teraz 47–52%. Wyjątek to Artefakt na Królestwie i Imperium, gdzie Przymierze wygrywa ok. 56% gier niezależnie od siły jednostek (do zbadania). (`545c485`)
- Żbiczka Bajdurka ma 8 Życia zamiast 5: jako bohaterka główna walczy wręcz i ginęła w co drugiej bitwie (Kompania z nią wygrywała 40% gier, teraz ok. 47%). (`ccad67a`)
- Duża jednostka, której odskok albo podkop położyłby drugi heks na ukrytym wrogu (np. zakopanej Królowej Skorpionów), odsłania go i zostaje na miejscu, jak przy zwykłym ruchu (wcześniej gra zgłaszała błąd). (`4c72259`)
- Ekspedycja: zapisany przebieg z Syreną Pieśniarką dalej gra Bractwem Przypływu (po jej zejściu do karczmy dostałby jednostki Przymierza). Instrukcja i opisy frakcji mają nowy podział na bohaterów i dowódców, a angielskie imiona Wolnej Kompanii są wszędzie takie same. (`11ecb43`)
- Trzej dowódcy z karczmy awansowali na bohaterów do wyboru na starcie: Żbiczka Bajdurka (Wolna Kompania), Bastia Cienista (Pustynne Cesarstwo) i Sefiran Plamisty (Bractwo Przypływu). W ich miejsce do karczmy zeszli bohaterowie tego samego typu: Ruda Atamanka, Sfinks Strażnik i Syrena Pieśniarka (kampania Przypływów zostaje z Syreną jako bohaterką fabuły). (`82fbd3c`)
- Wersja planszowa, pliki do druku: rewersy kafelków mapy mają ten sam spad co awersy (53 mm) i białą linię cięcia 50 mm, więc po przycięciu mają ten sam rozmiar (wcześniej rewersy wychodziły 56 mm, awersy 52 mm). (`38ce783`)
- Rozmiary w bitwie (zgłoszenia testera): Opancerzony Niedźwiedź nieco mniejszy, Wół Piżmowy większy, Pogromca Olbrzymów wyraźnie większy (jego wysoka włócznia robiła z niego małą figurkę). (`3fb2be0`)
- Karty Pegaza: kadr z szerszym niebem, głowa nie chowa się już pod sztandarem frakcji. Wersja planszowa: pomocnicy Hordy (Goblin Szaman, Pająk Jaskiniowy, Nietoperz Cienia) wracają na kartach do starych, jaśniejszych portretów; gra cyfrowa zostaje przy nowych. (`a9f878f`)
- Podgląd zasięgu po Ctrl: strzelec ma na niebiesko pola, do których może dojść, a na czerwono resztę swojej linii strzału (bez nakładania się kolorów). (`7ab10c0`)

- Szarża Światła (i inne bonusy za ruch): gdy najedziesz kursorem na drugą stronę stojącego obok wroga, podgląd ataku liczy już ruch dookoła i pokazuje premię. (`b8f8563`)

- Cel Boss w Potyczce: do wyboru są wszystkie frakcje (Stado, Klan, Bractwo i reszta), nie tylko Przymierze i Horda. (`49103b1`)

- Cel Boss: pokonanie komputerowych rywali nie kończy już gry. Kto został, musi jeszcze pokonać Bossa; remis jest tylko wtedy, gdy polegną wszyscy bohaterowie wszystkich stron. (`067cf89`)

## 3.10.0 — 2026-12-04

- Cel Boss: komputer na Trudnym i Bardzo trudnym gra mądrzej. Gdy wygrana kończy grę (Boss albo ostatni bohater rywala), nie czeka już, aż bohater wyjdzie z walki prawie bez ran, więc gry rzadziej kończą się remisem na limicie rund. Do tego dostaje na start jeden losowy skarb więcej (Trudny poza Wyprawą, Bardzo trudny wszędzie), bo bez tego gracz wygrywał z Trudnym za często. (`4ea58b6`)

- Arena w wersji cyfrowej: przeszkody stoją w jednym z 9 układów, innym w każdej bitwie (te same obrazki krainy, rozstawione od nowa). Każdy układ sprawdzony: przejście między połówkami zawsze otwarte, bez zamkniętych kieszeni, wolne pola rozstawienia i tyle samo osłony po obu stronach. (`133ecda`)

- Nowa skala wielkości map w wersji cyfrowej: XS (8 rzędów), S (11), M (14), L (17), XL (20) i nowa, największa XXL Gigantyczna (24 rzędy, 300 pól, limit 42 rund). Najmniejsza mapa planszówki (6 rzędów) nie jest już do wyboru w wersji cyfrowej; wersja planszowa zostaje przy swoich czterech rozmiarach S–XL. Zapisane gry i stoły online grają dalej bez zmian. (`f43c6fd`)

- Animacja śmierci na arenie: jednostka nie maleje już podczas upadku ani jako zwłoki (znikł limit szerokości zwłok małych jednostek). (`5325e64`)

- Rada Osady: wieża maga tłumaczy, że czary się kupuje przyciskiem „Naucz się”, że wieża musi stać w osadzie Twojej frakcji (bohater nie musi w niej być) i do którego kręgu uczy. Nieaktywny przycisk podpowiada, czego brakuje. To samo w instrukcji. (`98c3ef9`)

- Salamandra Popiołu jest większa na arenie: dłuższy, niski kształt nie zmniejsza jej już do połowy rozmiaru innych jednostek trzeciego poziomu. (`00c1bc5`)

- Gra online: pokój przy stole przewija się, gdy miejsc jest dużo (6, 8 graczy) i nie mieszczą się na ekranie. Panele boczne też się przewijają. (`c4be6db`)

- Gra online: miejsca przy stole w pokoju wyglądają jak w grze lokalnej. Frakcję wybierasz herbami, bohatera portretami, a poziom bota zwierzętami, zamiast listy rozwijanej. (`5d1d2fc`)

## 3.9.0 — 2026-12-03

- Ekspedycja: grasz dowolnym bohaterem dowolnej frakcji (wszyscy, także Dzielna Kaczka, są dostępni od razu). Na każdym etapie stajesz przeciw losowej innej frakcji niż Twoja (nigdy tej samej dwa razy z rzędu), a ostatni etap to boss: przywódca wylosowanej frakcji. Wybór bohatera jest pogrupowany według frakcji. (`a1728be`)

## 3.8.0 — 2026-12-03

- Zasady i karty: nowa zakładka „Czary” ze wszystkimi czarami, pogrupowanymi według kręgów (ikona, koszt many, czy rzuca się je w bitwie czy na mapie, działanie), oraz skąd się je bierze i jak działa mana. (`8d5897c`)
- Spowolnienie działa dłużej: wróg ma −2 do Szybkości w tej i w dwóch następnych rundach bitwy (wcześniej tylko w następnej aktywacji), więc rusza się też później w kolejce; ponowny czar odnawia czas. (`28d3135`)
- Buty Wędrowca dają +2 Szybkości (było +1), Skrzydlate Sandały +2 Szybkości i +1 punkt ruchu na mapie (było +1 Szybkości). (`28d3135`)
- Eksperyment, jeszcze niewidoczny w grze: Zew Wiatru przerzuca sojusznika na wolne pole w odległości do 4 od bohatera, najlepiej tuż obok groźnego i kruchego wroga (wcześniej tylko obok bohatera); Spowolnienie jest silniejsze o moc magii Wody. (`28d3135`)
- Kontrola na poziomie trudności Łatwy (Przygoda, Wyprawa, Osada, Księstwo): komputer myli się rzadziej, bo gracz wygrywał tam 93–98% gier; teraz ok. 70–80%. (`61d9e33`)
- Pięć frakcji jeszcze niegrywalnych (Umarli, Szron, Kompania, Piaski, Rój) przestrojonych po zmianie Kontroli i premii grywalnych: każda wygrywa 47–53% gier z grywalnymi na każdym poziomie. (`3a2412f`)
- Premie frakcji przestrojone po zmianie Kontroli: Imperium: Klan +1 Życia jednostek; Osada: Przymierze +1 Życia jednostek, Klan zostaje przy dotychczasowych liczbach; Wyprawa: Horda wyraźnie słabsza (jednostki 5 Życia i 1 Atak zamiast 9 i 3, bohater bez dodatkowego Życia), Przymierze i Klan +1 Życia jednostek. Każda z pięciu grywalnych frakcji wygrywa teraz 47–53% gier na każdym poziomie. (`8e06f4b`)
- Kontrola: komputer najpierw walczy o punkty kontrolne, a do grup neutralnych zbacza tylko wtedy, gdy nie przegrywa na punktach, nie stoi na punkcie i środek jest bezpieczny; gdy bohater przeciwnika poległ i czeka na wykup, od razu zajmuje punkty. Wcześniej silniejsze frakcje traciły na takich wycieczkach tury i bohaterów (na Osadzie Klan wygrywał przez to 56% gier, teraz ok. 51%). (`4f420e0`)
- Poprawka: gdy jednostka zabiła skarbem (np. Zwojem Magicznej Strzały) Kruszyńca, a jego Rozprysk zabił ją samą, bitwa stawała (komputer próbował ruszyć poległą jednostką); teraz jej aktywacja się kończy. (`6783e37`)
- Premie frakcji przestrojone pod nową taktykę komputera: Horda dostaje w Imperium +2 Życia i +1 Atak dla jednostek, Stado i Klan na poziomie Gospodarka −1 Życia; Przymierze w trybach Boss i Artefakt jest nieco słabsze (Imperium, Królestwo, Gospodarka). (`973f99a`)
- Komputer walczy w bitwie rozważniej: gdy wróg ma mocniejszych strzelców, ustawia walczących wręcz z przodu i rusza na nich od razu, a gdy sam ma mocniejszych, stawia ich z tyłu, osłania wytrzymałymi jednostkami i czeka na wroga; szybka jednostka nie wchodzi tam, gdzie wróg uderzy pierwszy, i nie szarżuje sama w gromadę wrogów, zanim dojdą wolniejsi sojusznicy; najpierw bije groźnych i kruchych wrogów, a nie wytrzymałych. (`a5b7ad7`)
- Eksperyment, jeszcze niewidoczny w grze: strojenie nowych czarów i artefaktów (słabe wzmocnione, za mocne osłabione, wymiany nie kosztują już tyle Życia); poprawka: bohater zabity własnym czarem odbitym przez Zbroję Odbicia kończy aktywację. (`c3aa0bf`)
- Królestwo i Imperium: komputer używa w bitwie czarów Zryw i Spowolnienie, uczy się Zrywu i buduje szpital pod pierwszą wieżę maga (wcześniej często nie miał wieży, bo czekał na poległego). (`4b3b4cf`)
- Eksperyment, jeszcze niewidoczny w grze: magia żywiołów (Ogień, Woda, Powietrze, Ziemia), 34 nowe czary, czwarty krąg i czwarty poziom wieży maga (Kryształowa Iglica), wieże uczące dwóch szkół, zdolności Wtajemniczenia, 29 nowych artefaktów i 5 zestawów z premiami za część kompletu. Na razie tylko w symulacjach i panelu testowym. (`abce617`)

## 3.7.0 — 2026-12-02

- Gra online, Potyczka cyfrowa: tury jednoczesne. Dopóki strony nie mogą się spotkać, grają naraz i nie czekają na siebie; gdy gracz skończy rundę, widzi „Czekamy na: …”. Gdy dwie strony mogą się spotkać, grają już po kolei (na stałe). Założyciel stołu może to wyłączyć w pokoju (domyślnie włączone). (`8062a22`)

## 3.6.0 — 2026-12-02

- Frakcje jeszcze niedostępne w grze (Umarli, Szron, Piaski, Rój, Kompania) mają wstępnie wyrównaną siłę: każda wygrywa 47–53% partii z frakcjami grywalnymi na każdym poziomie złożoności. (`0a69dfa`, `3c975e3`)
- Targ: wymiana surowców to jedna część okna „oddaję – dostaję”: wybierasz, co oddajesz (złoto, drewno, rudę albo Pył), co chcesz dostać i ile; okno od razu pokazuje wynik. Surowiec za surowiec wymieniasz bez złota, po własnym kursie targu: 2 drewna za 1 rudę, 4 drewna albo rudy za 1 Pył, 1 Pył za 2 drewna albo rudy (duży targ: 3 za 2, 3 za 1, 1 za 3). Wymiana stoi na górze okna, pod nią „Kupno artefaktów” i nowa „Sprzedaż artefaktów”: bohater, którego jest tura, sprzedaje artefakty z plecaka za połowę ceny (Paserka Kompanii nadal płaci całą). Surowcami handluje się tylko na zbudowanym targu (dotąd można je było kupić drożej w każdej osadzie). (`058f6f5`, `0a220b3`)
- Okna budynków w osadzie mają u góry wstęgę w kolorze frakcji z nazwą budynku zamiast małego napisu. (`058f6f5`)
- Kampania Pieśń Głębin, scenariusz Latarnie: Klan zaczyna ze słabszym bohaterem, bo scenariusz był za trudny (bot w roli gracza wygrywał 36% partii, teraz 48%). (`78b09b1`)
- Kampania: cztery scenariusze, które były za trudne albo za łatwe, są wyrównane: w Ostoi, na Szlaku Bursztynowym i w Wojnie o Rudę bohater wroga zaczyna słabszy, a w Pieśni Przodków mocniejszy. Bot w roli gracza wygrywa w nich teraz 50–57% partii na poziomie Normalnym (dotąd 28–33% i 83%). (`f2bcea2`)
- Kampania: przed pierwszym scenariuszem wpisujesz swoje imię, a każdy wygrany scenariusz daje punkty za zwycięstwo, szybkość, ocalałego bohatera i armię, pomnożone przez trudność (liczy się najlepszy wynik scenariusza). Na stronie kampanii jest tablica sławy: przejścia na tym urządzeniu, także w toku, oraz wyniki wszystkich zalogowanych graczy (serwer odtwarza każdą wygraną partię). (`1619ccf`)
- Kryształy i Przetrwanie wyrównane od nowa po zmianach botów i premii frakcji: gdzie strona zbierająca kryształy (albo broniąca się) była za słaba, dostaje teraz także przewagę ekonomiczną (strona polująca zaczyna bez złota i surowców, a ona z zapasem), zastępstwo poległego bohatera, a w Kryształach na końcu bohatera z wyższym poziomem na start i dłuższy rytuał Hordy (4–5 rund). Między szczeblami, które zabierają kryształ, są stopnie pośrednie (Horda dostaje wtedy 1–3 skarby), bo jeden kryształ mniej przeważał partię. W paśmie wyrównania jest 227 z 266 tabel Kryształów (było 103) i 198 z 245 tabel Przetrwania (było 177); scenariusze kampanii z Kryształami i Przetrwaniem są wyrównane osobno. W kampanii rozwój przenosi tylko bohater scenariusza (nie jego zastępca). (`abea7b1`, `c3eaa20`)
- Mapa, prawy panel: gdy wszystko się nie mieści (np. przy wielu osadach), środek panelu się przewija, a „Zakończ turę” zostaje zawsze widoczny na dole; przy więcej niż 3 osadach lista pokazuje 3 i „+N więcej”. W trybie rodzinnym w turze dziecka zamiast przycisku wejścia do osady stoi wyraźna plakietka, kto zarządza osadami (dorosły z drużyny albo autopilot). (`fc5d371`)
- Frakcje wyrównane od nowa po zmianach w zachowaniu botów: w Potyczce o punkty kontrolne, podbój i relikt każda frakcja wygrywa 47–53% partii na każdym poziomie od Wyprawy do Imperium (dotąd Horda tylko 37–43%, Klan 55–59%). Horda ma mocniejszych pomocników (najwięcej na niższych poziomach), Klan trochę słabszych. W Bossie i Artefakcie Przymierze i Horda wygrywają po 47–53% (dotąd Przymierze do 56%). (`fafb716`)

## 3.5.0 — 2026-12-01

- Artefakt: na starcie widać samo pole Artefaktu, a pola wokół niego trzeba odkryć jak resztę mapy (dotąd były odsłonięte). (`2662cb1`)
- Mapa, prawy panel: Odłamki Iskry, mana i ruch stoją w jednej linii pod portretem bohatera i nazwą gracza, a lista osad to osobna sekcja z ramką i napisem „Osady” (jak „Cele”). (`2e4fbc8`)
- Punkty kontrolne: na starcie widać same punkty, a pola wokół nich trzeba odkryć jak resztę mapy (dotąd były odsłonięte). Rewersy zakrytych pól Hordy mają zawsze herb Hordy, także gdy Horda siedzi przy stole na pierwszym miejscu (dotąd miała wtedy rewersy Przymierza). (`b1a8c2c`)
- Widok osady: pod wstęgą z nazwą osady nie ma już podpisu, a w Radzie Osady zniknął opis pod legendą drzewka. Przybliżone drzewko budynków może teraz przesuwać się pod wstęgę z nazwą osady, zamiast być ucięte pod nią. (`0aaf0b7`)
- Poziom bota przy miejscach przy stole wybierasz teraz czterema ikonami z podpisami (zając – Łatwy, wilk – Normalny, niedźwiedź – Trudny, smok – Bardzo trudny) zamiast listy; wybrany poziom świeci na złoto, domyślnie wilk. (`fa25bae`)
- Boty dbają o swojego bohatera jak gracz: tam, gdzie poległy bohater nie wraca (przed Królestwem), nie wchodzą w walki, z których bohater wyszedłby ledwo żywy, a pomyłka czy pośpiech pod koniec partii nie wpycha ich w walkę, w której bohater zginie. W bitwie ranny bohater nie staje tam, gdzie wróg może go dobić, pomocnicy zasłaniają go i biją najpierw tych, którzy mu zagrażają, a eliksir leczenia trafia najpierw do niego. W Bossie bot atakuje „na osłabienie” tylko wtedy, gdy sojusznik jest blisko, żeby dobić. Bot Trudny od Osady w górę popełnia czasem drobne błędy (był mocniejszy, niż powinien). (`4dd2da6`)
- Gdy czekasz na ruch bota albo innego gracza online, na środku ekranu pojawia się okienko „Trwa tura gracza…” z herbem jego frakcji i klepsydrą. Walk, w których nie gra nikt przy twoim ekranie (bot ze strażnikami albo z innym botem, online walki innych graczy), już nie oglądasz: rozgrywają się w tle, a wynik widać na mapie i w dzienniku. (`b5ba5c0`)
- Boss w Potyczce na Królestwie i Imperium jest dużo mocniejszy (2,5 raza więcej Życia, więcej przy kilku graczach po stronie, +3 Ataku) i wymaga przygotowania: zwykle trzeba go osłabić w jednej walce i dobić w następnej. Limit rund w tym celu jest tam dłuższy (2,5 raza), więc remisów jest mniej. Niższe poziomy bez zmian. (`955a5d4`)
- Poziomy trudności botów dostrojone do poziomu złożoności: Łatwy na Królestwie i Imperium jest trochę mniej łatwy, a Bardzo trudny od Wyprawy w górę trochę mniej bezlitosny (każdy poziom bota mieści się teraz w swoim paśmie). (`a9a5423`)
- Boty rozważniej wybierają walki: zanim wejdą do walki z bohaterem, strażnikiem, obrońcami osady albo Bossem, rozgrywają ją w myślach i nie atakują, jeśli by przegrały. Wyjątek: w Bossie bohater, który ma w drużynie sojusznika, może zaatakować, gdy wyraźnie osłabi Bossa, a sojusznik go dobije. Tury botów mogą przez to trwać trochę dłużej. (`35b1e7c`)
- Wszystkie frakcje są wyrównane także na niższych poziomach: w Potyczce o punkty kontrolne i podbój na Wyprawie, Osadzie, Księstwie i Królestwie każda frakcja ma własne premie poziomu i wygrywa 47–53% partii (dotąd od 40% Hordy na Osadzie do 58% Klanu). Boss i Artefakt zachowują dotychczasowe premie Przymierza i Hordy. (`652d09a`)
- Potyczka Przymierza z Hordą na niższych poziomach jest wyrównana: na poziomach Przygoda i Wyprawa Przymierze nie ma już kary −1 Ataku, a na Osadzie i Księstwie także Horda ma mniejszą premię. Dotąd Przymierze wygrywało tam tylko 20–45% partii (premie frakcji były strojone na Imperium). (`40914c3`)
- Królestwo i Imperium: dłuższy limit rund w celach Punkty kontrolne, Podbój, Boss i Artefakt (półtora raza) oraz w Relikcie (dwa razy), bo polegli bohaterowie wracają i partie trwają dłużej. (`2c3feb7`)
- Wilcze Legowisko (Horda) kosztuje więcej: 8 zł, 4 drewna, 2 rudy i 2 Pyły (było 4 zł i 3 drewna). Działa jak dotąd. (`4612887`)
- Mana od poziomu Królestwo: bohater, który kończy turę we własnej osadzie, odzyskuje całą manę. Krąg Gaju (Przymierze) napełnia wtedy manę do dwukrotności maksimum, zamiast odnawiać ją przy wejściu na pole osady. (`5f77f77`)
- Królestwo i Imperium: śmierć bohatera nie kończy gry. Poległego bohatera, także głównego, wykupuje się w karczmie ile razy trzeba (główny: 8 zł + 3 zł za poziom, dowódca jak dotąd), a strona bez żywych bohaterów gra dalej, dopóki ma osadę. W celu Punkty kontrolne trzeba utrzymać przewagę o 2 rundy dłużej. (`5688d5a`)
- Dzikie Stada: skok z Ostoi Wędrówek do osady bez Ostoi działa (kończył się błędem, także u gracza komputerowego). (`71bbb46`)
- Wersja angielska: przetłumaczone kilkanaście tekstów, które zostawały po polsku (m.in. dochód surowców, postęp poziomu bohatera, opis zdobywania PD, komunikaty w bitwie i przy stole). (`2abe683`)
- Gra po polsku wczytuje się szybciej: słownik angielski (ok. 0,9 MB) pobiera się teraz tylko przy języku angielskim. Gra zainstalowana jako aplikacja (PWA) rejestruje tryb offline także przy wolnym wczytywaniu. (`64d703b`)
- Arena 6 na 6: wyrównane frakcje (Klan wygrywał 64% bitew, Stado 41%; teraz każda frakcja 48–52%). (`718b58f`)
- Wyrównana siła frakcji w wersji cyfrowej: pomocnicy Klanu mają −2 Życia i −1 Ataku, Bractwa −1 Życia, a Stada +1 Życia względem dotychczasowych premii. W pełnych grach komputera każda frakcja wygrywa teraz 49–52% partii. (`dae77c3`)
- Wyrównane pary jednostek drugiego poziomu (wersja cyfrowa): Kowal Bitewny 9 Ż i 3 A, Szczurołak 6 Ż i 3 A, Krabolud Tarczownik 7 Ż i 3 A, Srebrny Lis 7 Ż. Dotąd przegrywały z drugą jednostką swojego poziomu. (`cf7df25`)
- Budynki frakcji na poziomie Imperium są bardziej przydatne: Szkółka Drzewa daje też +1 zł na rundę, Krąg Gaju co rundę przywraca do drużyny poległego pomocnika poziomu 1–2 (i wymaga teraz Szpitala zamiast Wieży maga), Latarnia Morska daje +1 zł na rundę, a Ostoja Wędrówek daje pomocnikom Stada +1 Życia w bitwach i przenosi bohatera do dowolnej własnej osady. (`6fa2ac3`)
- Mechaniki frakcji na poziomie Imperium są mocniejsze i komputer buduje je wcześnie: Tętent Stada daje +1 Ataku po rozbiegu, Mur Tarcz Klanu działa już przy jednym sąsiedzie (a przy dwóch chroni o 2), Żądza Krwi Hordy działa dwa razy na bitwę od pierwszego poziomu, a Przypływ Bractwa ma falę, która na początku każdej rundy leczy rannego przy wrogu i cofa go za świeżego sojusznika. Kapliczka Świtu, Sala Tarcz i Świątynia Pływów wymagają teraz tylko Koszar. (`44ec168`)
- Potyczka dwóch stron i kampania w celach Punkty kontrolne, Boss, Artefakt, Podbój i Relikt: druga strona nie dostaje już dodatkowego punktu doświadczenia co rundę, więc obie strony rozwijają się na tych samych zasadach. (`82dff69`)
- Komputer w Kryształach i Przetrwaniu gra według miejsca przy stole, a nie frakcji: pierwsza strona dowolnej frakcji zbiera kryształy i niesie je do Drzewa (dotąd tego nie robiła, jeśli nie była Przymierzem), a Przymierze na drugim miejscu nie bierze już przeciwników za sojuszników. (`1ef05ed`)
- Potyczka dwóch stron i kampania w celach Punkty kontrolne, Boss, Artefakt, Podbój i Relikt: miejsce przy stole nie daje już przywilejów. Przegrywa strona, która straci wszystkich bohaterów (dotąd kończyło to grę tylko dla pierwszej strony), a pierwsza strona nie dostaje już skarbów na start. (`82dff69`)
- Komputer gra mocniej na poziomie Imperium: nie stawia już budynku mechaniki frakcji zaraz po koszarach kosztem wszystkiego innego, tylko najpierw bierze jednostki i budynki dochodu. (`9402a18`)
- Arena i Ekspedycja: w tle przygotowań do bitwy (wybór pomocników, skarbów, artefaktów i czarów) oraz ekranu końcowego widać teraz tę samą planszę, na której toczy się walka, a nie starą, planszową. (`9402a18`)
- Bitwy Ekspedycji toczą się teraz tak jak w Potyczce: na dużej arenie, z animowanymi jednostkami i według zasad wersji cyfrowej (dotąd na starej, małej planszy z portretami w kółkach). Bitwa rozpoczęta przed tą zmianą dokończy się po staremu. (`9923018`)
- Doświadczenie za wygraną walkę liczy się teraz ze zmierzonej siły bojowej pokonanych, a nie tylko z ich Życia i Ataku: strzelcy, latający i jednostki z mocnymi zdolnościami dają więcej, powolni i słabi mniej. Przeciętna nagroda zostaje taka jak była. (`0704cd4`)
- Szalony Skok Żbiczki Bajdurki sięga teraz o 2 pola dalej niż jej szybkość (dotąd zawsze 3 pola), więc naprawdę pozwala doskoczyć dalej, niż dojdzie pieszo, także gdy Żbiczka przyspieszy. (`df47a96`)
- Podkop i odskok na pole, na którym kryje się niewidoczny wróg, odsłaniają go, zamiast kończyć się błędem. (`57035d4`)
- Naprawione trzy błędy, które mogły zatrzymać bitwę: ruch dużej jednostki ogonem na ukrytego wroga odsłania go zamiast kończyć się błędem, miraż dużego sojusznika pojawia się tylko tam, gdzie się mieści, a Beduin pod sterami komputera nie próbuje rzutu sztyletem po ruchu w sąsiada. (`265a685`)
- Komputer wybiera cel dla Arkara i Strażniczki Przełęczy także pod kątem wroga stojącego za nim, którego cios też dosięgnie. (`4cf6c50`)
- Kulan Stepowy pod sterami komputera przeskakuje przez jednostki i głazy tylko po to, by uderzyć, i nie wyrywa się już samotnie przed stado. (`e3c1f03`)
- Komputer składa Przysięgę Tarczy dopiero wtedy, gdy przed końcem rundy wróg może jeszcze uderzyć któregoś z sojuszników obok Tana. (`f995563`)
- Komputer zaczął używać Lamentu (Wampir, Pokutny Mnich, Szronowa Wiedźma) już przy jednym wrogu w zasięgu, a kopacze frakcji (Kret z Brązu, Stary Górmistrz, Podkopnik) wychodzą Podkopem obok strzelca, którego nie dosięgliby pieszo. (`f6a0980`)
- Komputer lepiej odskakuje po ataku (np. Pegaz, Srebrny Lis, Centaur, Wydry, Gryf): rusza tylko na bezpieczniejsze pole, a gdy takiego nie ma, zachowuje zdolność na później. (`cfe0359`)
- Komputer przestał marnować zdolności, które mu szkodziły: ścian i tamy nie stawia przed własnymi strzelcami, nie odpycha wrogów bez potrzeby (Ściana Wody, Uderzenie Skrzydeł, Błędne Światło), nie wrzuca sojusznika samotnie przez Piaskową Bramę, a Bastia kładzie się tylko wtedy, gdy nie ma kogo uderzyć. (`0b98f0d`)
- Komputer mądrzej używa przyspieszeń Dzikiego Stada (Róg Wędrówki, Skoczny Rytm, Pieśń Stepu): zachowuje je do chwili, gdy dzięki nim wojownik dosięgnie wroga. (`3c017f1`)
- Każda z 204 jednostek ma zmierzony potencjał bojowy: wynik ponad 400 tysięcy symulowanych pojedynków, w którym liczą się też szybkość, latanie, strzał i zdolność. Na razie to tabela do balansu; gra jeszcze z niej nie korzysta. (`4a6397f`)
- Doświadczenie za wygraną walkę zależy od siły pokonanych: słabe stwory dają mniej, strażnik z eskortą ok. 3 PD jak dotąd, boss i silna drużyna wroga więcej. Okno przed walką mówi, ile PD da zwycięstwo. (`50ed43d`)
- Bohater główny i dowódca dzielą jedną turę: kliknięcie portretu pod „Drugi bohater” albo klawisz Tab przełącza między nimi w dowolnej chwili, każdy zachowuje swoje punkty ruchu, a „Zakończ turę” kończy turę obu (ostrzega, jeśli któryś mógłby jeszcze iść). Świeżo najęty dowódca rusza od następnej rundy; jego kartę otwiera prawy przycisk. (`45c72b1`)
- Dowódcy z karczmy nie mają już osobnych imion: nazywają się tak jak ich karta (np. Turzy Zagończyk, Płanetnik), bez podwójnych nazw w rodzaju „Płanetnik, Płanetnik”. (`0d39fda`)
- Instrukcja wyjaśnia, że siedlisko należy do całej frakcji: działa w każdej jej osadzie, także zdobytej później, a zwykłe budynki stawia się w każdej osadzie osobno. (`75455cf`)
- Duża jednostka (np. Nosorożec Bojowy) po kliknięciu wroga ustawia się tak, jak pokazał podgląd, i od razu uderza; dotąd gra obracała ją ogonem do wroga, jednostka nie sięgała celu i jej aktywacja kończyła się bez ataku. (`4b8269b`)

## 3.4.3 — 2026-11-30

- Każdy ruch w grze i ocena trudności walki (w dymku i oknie przed walką) liczą się szybciej: stan gry kopiuje się kilka razy szybciej niż dotąd. (`0daa27b`)
- Komputer myśli szybciej (o około jedną czwartą w grach z osadami i frakcjami), a gra dokładnie tak samo jak dotąd. (`3bd09c4`)
- Instrukcja w grze (Zasady i karty → Instrukcja) wczytuje się dopiero po otwarciu jej zakładki, więc sama gra startuje szybciej. (`189938f`)
- Gra wczytuje się szybciej: główny plik gry jest o jedną trzecią mniejszy, bo słownik angielski pobiera się tylko przy grze po angielsku, a tłumaczenie ekranu zapamiętuje przetłumaczone teksty. (`797500a`)
- Porządki w repozytorium: ustawienia edytora i zgłoszenia błędów od testerów nie są już publikowane razem z kodem gry; usunięte nieaktualne dokumenty, nieużywane grafiki, stare skrypty i nieużywany kod; silnik bitwy i główny ekran gry podzielone na mniejsze pliki, a importy typów uporządkowane (zasady bez zmian). (`8e41f15`)

## 3.4.2 — 2026-11-29

- Okno osady: klejnoty w ozdobnej ramce dolnego paska (garnizon, złoto) mają kolor frakcji gracza, jak narożniki ramek, zamiast zawsze niebieskiego. (`17f4e64`)
- Poprawka: w oknie artefaktu (prawy przycisk myszy), w premii zestawu i przy wyborze artefaktu przed areną złoto ma znowu swój symbol zamiast „zł” (np. Kaftan Poborcy, Kapelusz Kupca, Buty Handlarza, Strój Kupca). (`845cde5`)

## 3.4.1 — 2026-11-29

- Wybór kampanii pokazuje duży procent ukończenia (0%, 13%, 25%…) zamiast „0 z 8 scenariuszy”. Na ekranie kampanii trudność jest teraz na górze, nad scenariuszami: trzy duże przyciski Łatwy, Normalny i Trudny z zającem, wilkiem i niedźwiedziem, jak w Potyczce. (`60bc3db`)

## 3.4.0 — 2026-11-29

- Gra online: cele „Kryształy do Drzewa” i „Przetrwanie” można grać przy stole dowolnymi dwiema frakcjami; przy każdym miejscu widać jego rolę (pierwsza frakcja przy stole ratuje Drzewo albo się broni). (`4d5f3d1`)
- Potyczka: cele „Kryształy do Drzewa” i „Przetrwanie” można grać dowolnymi dwiema frakcjami. Każda kolumna drużyny przy stole ma wybór herbu frakcji, a kolumny nazywają się teraz „Ratują Drzewo” i „Odprawiają rytuał” (kryształy) oraz „Obrońcy” i „Napastnicy” (przetrwanie). (`0fbb238`)
- Kampanie od nowa: każda z pięciu frakcji ma własną kampanię z ośmiu scenariuszy (Korzenie Świtu, Głód Popiołu, Wielka Wędrówka, Ostatnia Kuźnia, Pieśń Głębin), od Wyprawy po Imperium, z kilkoma bohaterami frakcji i wrogami z różnych frakcji. Ekran kampanii pokazuje herby frakcji, a potem dwie kolumny: scenariusze i opowieść; kliknięty scenariusz pokazuje rozkazy (mapa, wstęp, cel, wróg, bohater). Bohaterowie zabierają do kolejnych scenariuszy doświadczenie, umiejętności, założone artefakty i czary (z limitem poziomu na rozdział), a trudność komputera wybiera się na ekranie kampanii. Stara kampania „Powrót Światła” została usunięta. (`00fcbfb`)
- 27 nowych gotowych scenariuszy: każdy cel ma ich teraz co najmniej pięć, a Spacer i Przygoda dostały pierwsze własne mapy (Łąka Świetlików, Strumyki, Ogród Dziadka Grzyba, Trzy Wzgórza, Stary Młyn, Kamienny Las). Gotowy scenariusz wybiera się teraz także na poziomach Spacer i Przygoda. (`65618ad`)
- Przed bitwą na arenie każda strona ustawia jednostki w dwóch skrajnych kolumnach zamiast jednej, bo coraz więcej jednostek zajmuje dwa heksy. Duża jednostka mieści się cała w tych kolumnach: kliknięcie zewnętrznej kolumny kładzie tam ogon, a wewnętrznej głowę. Umiejętność Taktyk dodaje kolejne kolumny jak dotąd. (`feb795d`)
- Zasięg ruchu dużych (dwuheksowych) jednostek pokazuje teraz wszystkie heksy, które jednostka może zająć, także te, na które sięgnie tylko jej ogon: ostatni niebieski heks stoi już tuż przy celu, który da się zaatakować. Kliknięcie heksu ogona ustawia jednostkę tak, żeby ogon na nim stanął. (`a2712ee`)
- Trening „Wyprawa” (gra o flagi) nie ma już strażników kryształów na mapie; grupy neutralnych zostają. (`5b5cdfa`)
- Lewy klik na jednostce nie otwiera już jej karty (także na portrecie bohatera na mapie w trybach bez rozwoju): kartę pokazuje prawy przycisk myszy albo przytrzymanie palca. (`1935544`)
- Ctrl nad strzelcem pokazuje teraz tylko to, co trafi z miejsca, w którym stoi (po ruchu nie strzela): pola za przeszkodami już się nie podświetlają, a przy wrogu obok czerwone są tylko sąsiednie pola. (`1f56f53`)
- Na arenie Mosiężny Pająk jest trochę większy, a Nietoperz Cienia trochę mniejszy. (`62f5784`)
- Niedźwiedź Żelaznego Klanu nazywa się teraz Opancerzony Niedźwiedź i jest duży: zajmuje dwa heksy (w próbach botów Klan z nim wygrywa tak samo często jak przedtem). (`9372677`)
- Okno siedliska w osadzie: można w nim od razu zrekrutować jednostkę, obok karty stoi krótka opowieść o siedlisku (każde z 90 ma własną), przycisk „Zamknij” jest w środku okna, większy krzyżyk nie nachodzi na ozdobnik ramki, a napis „Zbudowane” zniknął. Krzyżyk i „Zamknij” tak samo wyglądają w oknach innych budynków. (`df14c4d`)
- Cel „Boss”: od początku widać tylko samo legowisko (z jego obrazem zamiast ciemnej dziury), a pola wokół trzeba odkryć jak resztę mapy. (`19bc1e0`)
- Ozdobniki ramek: romb na środku górnej krawędzi ma kolor klejnotów z narożników (czyli frakcji przy ekranie) i leży dokładnie na środku ramki, a z narożników zniknęły proste „ucięte” kawałki linii za zawijasami. (`1e5f20d`)
- Tłem mapy świata (i ekranu „Przekaż urządzenie”) jest teraz ostry, malowany krajobraz ziemi frakcji przy ekranie zamiast rozpikselowanego obrazu z zamkiem. (`242f5b6`)
- Ekran „Przekaż urządzenie” całkowicie zakrywa mapę: heksy i interfejs następnego gracza nie prześwitują, także w chwili pojawiania się ekranu. (`3df311b`)
- Lista osad obok mapy pokazuje zamiast małych miniatur herby frakcji, na której ziemi stoi osada (przejęta osada Hordy ma herb Hordy). (`f455672`)
- Płynne przejścia ekranów są teraz zawsze włączone: przełącznik zniknął z menu i z Opcji w grze (nadal wyłącza je systemowe „ogranicz ruch”). (`07b8d8b`)
- Na ekranie wyboru trybu gry „Trening” stoi na końcu. (`c767d98`)
- Po treningu przycisk „Lista treningów” wraca do listy treningów, a nie do menu głównego. (`8986ab1`)
- Koniec z dymkami po najechaniu myszką: wyjaśnienia (cen, przycisków, celów, rundy, punktów ruchu, skarbów, opcji kreatora) i karty jednostek pokazuje przytrzymany prawy przycisk myszy, a na telefonie przytrzymany palec; okienko znika po puszczeniu przycisku (poprawia to też podpowiedź przy kształcie i wielkości mapy, która zostawała na ekranie). (`ef9f573`)
- Ocena trudności walki pokazuje się teraz przy każdym przeciwniku na mapie (pod prawym przyciskiem myszy), także poza zasięgiem ruchu w tej turze. (`1b4c0fb`)
- Trening: przyciski w dymku prowadzenia („Wyłącz prowadzenie” i przeniesienie dymka w górę lub w dół) mają wygląd pasujący do gry. (`c264081`)
- Treningi są prostsze: nie ma w nich komputerowego przeciwnika (ani jego bohatera i stolicy), a w treningach z jednym kryształem do zaniesienia na mapie stoi tylko jeden strażnik kryształu. (`65cc48b`)
- Ocena trudności walki liczy się szybciej: próbne walki kończą się, gdy pozostałe nie mogłyby już zmienić wyniku. Same oceny się nie zmieniły. (`caa4ef5`)
- Po bitwie, razem z jej wynikiem, słychać fanfarę zwycięstwa albo dźwięk porażki z perspektywy osoby przy ekranie: gdy walczy jeden człowiek, wygrana lub przegrana (obojętnie, kto atakował), gdy dwóch ludzi walczy przy jednym ekranie, fanfara, online każdy słyszy swoją stronę, a walk samych botów nie słychać. Muzyka na ten czas cichnie. (`5b68295`)
- Walka ze strażnikami przy jednym ekranie: gdy ruszają się strażnicy, kolory interfejsu nie przeskakują już na frakcję pierwszego gracza. (`6b35766`)
- Ocena trudności walki na mapie („Łatwa”, „Wyrównana”, „Groźna”, „Niemożliwa”) jest teraz ostrożniejsza i bliższa prawdy. Gra rozgrywa walkę kilka razy, także z drobnymi błędami po twojej stronie i z innym szczęściem, nie zużywa twoich skarbów, a walkę, w której ginie bohater, liczy jako przegraną. „Łatwa” znaczy: wygrana za każdym razem i z zapasem Życia. Wcześniej jedna na trzy „łatwe” walki kończyła się w naszych próbach źle. (`f2fe82b`)
- Mroczna Horda ma nowe motywy muzyczne (na swojej ziemi i w osadzie), grane na zmianę: „Laments of the War” (Cethiel) i „Colossal Boss Battle Theme” (Matthew Pablo). „Defeat” zostaje przy rytuale u Drzewa. (`709d494`)
- Po przegranej walce wynik bitwy pokazuje się jeszcze na arenie, a gdy gracz wypada z gry (nie ma żywego bohatera i nic go nie przywróci), osobne okno mówi dlaczego i słychać dźwięk porażki. Kolory frakcji i ekran „Przekaż urządzenie” zmieniają się dopiero po zamknięciu tych okien; wcześniej ekran przekazania potrafił wyskoczyć przed wynikiem walki. (`8aee7d5`)
- Trening: ikony poziomów na liście treningów nie mają już prostokątnych ramek. (`4e3be33`)
- Rada Osady: drzewko budynków można przybliżać i oddalać (przyciski + i −, kółko myszy, na telefonie dwa palce) i przesuwać. Miniatury fosy i murów pokazują teraz środek budowli (schody przez fosę, bramę z wieżyczkami) zamiast cienkiego paska. (`a453848`)
- Eliksir Odrodzenia (na mapie i w bitwie) otwiera na środku ekranu duże okno z kartami jednostek, które można wskrzesić: kliknięcie zaznacza kartę, „Gotowe” zatwierdza, a krzyżyk w rogu albo kliknięcie poza oknem je zamyka. Bohater wskrzeszony już raz jest na liście wyszarzony. (`209fcaa`)

## 3.3.0 — 2026-11-27

- Kreator nowej gry blokuje tylko połączenia celu z mapą, które według nowego pomiaru (400 gier na każde) są wyraźnie nierówne: na przykład Przetrwanie na małym i średnim trójkącie albo Artefakt na małym pierścieniu są wyszarzone. Inne są nierówne tylko przy jednym graczu na stronę (na przykład Podbój na małej mapie, Kryształy na ogromnych i gigantycznych wyspach): karta celu ma dopisek, a strona miejsc wstrzymuje start i jednym przyciskiem dodaje bota po każdej stronie. Kryształy na ogromnej i gigantycznej mapie oraz Przetrwanie na małej są znowu dostępne w pozostałych kształtach. Przy własnych ustawieniach gra tylko ostrzega. (`ca993ed`)
- Wprowadzenie opowiada tylko fabułę: sześć slajdów o Drzewie, strażnikach i ludach, które ruszyły po kryształy (zasady uczy trening i instrukcja). Obrazy slajdów są na razie zastępcze. (`7a2d2b8`)
- Trening: w menu (Nowa gra → Trening) jest krótka gra z prowadzeniem krok po kroku (siedem treningów, po jednym na poziom: Spacer: pojedynek ze strażnikiem; Przygoda: ruch po mapie, strażnik, bitwa na arenie, zdolności, skarby i droga do Drzewa; Wyprawa: doświadczenie, awans i umiejętności, kapliczka, skrzynia z artefaktem i punkty kontrolne; Osada: złoto, budowa koszar, rekrutacja, kopalnia i przejęcie osady; Księstwo: surowce, targ i wymiana, budynek za rudę, garnizon, tartak albo kopalnia rudy; Królestwo: typ i specjalność bohatera, karczma, dowódca i czar w bitwie; Imperium: siedlisko i wybór jednostki, Odłamki i Pierwotna Iskra). Dymek trenera można przenieść na dół ekranu. Dymek u góry mówi, co zrobić, pole na mapie pulsuje, a kliknięcia, o które krok nie prosi, są wstrzymane. Nowy gracz widzi przy pierwszym uruchomieniu okno powitalne z propozycją treningu i zasadą „jeśli czegoś nie rozumiesz, kliknij prawym przyciskiem myszy”. (`15fa92e`, `acad878`, `4810aaa`, `b83aa2d`, `9734dcf`, `d81b3e6`)
- Bohaterowie wyrównani w obrębie każdej frakcji (wersja cyfrowa; planszówka bez zmian), zgodnie z rolami: Złoty Smok Ż 7 i A 5 (uderza z powietrza Słonecznym Blaskiem), Srebrna Wilczyca Ż 10 i A 5, Władca Wilkołaków Ż 9, Ogr Żelazna Pięść A 3, Wielki Tur Ż 10, Pędziwiatr A 5, Baran Gromowładny A 5, Tan Żelaznobrody A 3, Matka Run Ż 6 (do tego premie frakcji). Wilczyca i Mantykora Zmierzchu wzmacniają teraz zdolność na poziomach 3, 6 i 9 jak reszta bohaterów Przymierza i Hordy: Wilcza Rodzina daje +2, +2, +3 A, a trucizna Mantykory działa przez 3, 3, 4 aktywacje. Wcześniej najlepszy bohater frakcji wygrywał o ok. 20 punktów częściej niż najsłabszy; teraz różnice mieszczą się w kilku punktach. (`e52abb3`)
- Koniec walki: ostatni atak nie jest już spowity kolorowym filtrem, a okna wyskakują pojedynczo — najpierw wynik walki, po jego zamknięciu znalezisko, strona fabuły, artefakt, wybory bohatera, a na końcu ekran końca gry (razem z muzyką zwycięstwa). (`563b3c3`)
- Opcje w grze mają teraz przełącznik „Płynne przejścia”, tak jak Opcje menu. (`b73424a`)
- Intro bez latających świetlików, tak jak menu, ustawienia i ekran online. (`2e7be6b`)

## 3.2.1 — 2026-11-27

- Kreator: wielkości mapy nie są już wyszarzone przed wyborem celu (Kryształy do Drzewa nie wchodzą na Ogromną i Gigantyczną, Przetrwanie na Małą), a przy wyborze celu niedostępne cele są wyszarzone z dopiskiem. W krokach, gdzie cel jest z góry znany, dopisek pod zablokowanym rozmiarem nie przesuwa już przycisków.
- Przejścia między ekranami menu tylko przenikają się, bez przesuwania: tło nie „skacze” razem z treścią.
## 3.2.0 — 2026-11-27

- Płynne przejścia: ekrany menu i kroki kreatora przenikają się, sekcje (np. lista scenariuszy i wybór kształtu mapy) rozwijają się i zwijają, a kolory interfejsu przy zmianie frakcji na mapie i w bitwie płynnie przechodzą jedne w drugie. Można je wyłączyć w Opcjach menu („Płynne przejścia”); wyłącza je też systemowe „ogranicz ruch”.
- Kreator nowej gry: „Gotowy scenariusz” przeniósł się z kroku poziomu złożoności na krok „Jaka mapa?”, obok „Losowa”: po „Losowa” wybierasz kształt i wielkość, po „Gotowy scenariusz” widzisz listę scenariuszy wybranego poziomu (scenariusz ma własny cel, więc krok celu jest pomijany). Krok celu następuje teraz po mapie.
- Arena: obok Przymierza i Hordy walczą też Dzikie Stado, Żelazny Klan i Bractwo Przypływu, w dowolnej parze różnych frakcji, w arenie 3 na 3 i 6 na 6 (też online); na ekranie miejsc wybierasz frakcję każdej strony, a bitwa toczy się na arenie jednej z nich. Dla wyrównania szans frakcje mają na arenie własne drobne premie do Życia i Ataku.
- Bitwa: żółta obwódka aktywnej jednostki powoli pulsuje (zanika i wraca), a znika w chwili kliknięcia ruchu lub ataku; wraca dopiero, gdy plansza znieruchomieje.
- Menu wyboru trybu: opis Potyczki nie mówi już tylko o Przymierzu i Hordzie, a opis Kampanii zapowiada historie kolejnych frakcji.
- Zbliżający się limit rund: gdy zostają trzy rundy, tor rund i pozostałe pola pulsują na bursztynowo (w ostatniej rundzie na czerwono), pod torem pojawia się ostrzeżenie (na telefonie przy liczniku rund), a na początku twojej tury słychać dzwon, w ostatniej rundzie ponury sygnał.
- Tor rund: w partiach dłuższych niż 24 rundy kryształ nie znika po 24. rundzie, tylko zaczyna drugie okrążenie od pierwszego pola.
- Mroczna Horda ma własny motyw: na jej ziemi i w jej osadzie grają na zmianę utwory „Defeat” i „The Fallen” (dotąd grała tam muzyka mapy).
- Koniec gry: na ekranie z wynikiem znów gra utwór „A Legend Will Rise”, niezależnie od tego, kto wygrał (przy wyłączonej muzyce zostaje krótka fanfara).
- Mapa świata: widok można przesunąć poza lewą i górną krawędź mapy, tak żeby wyciągnąć pola spod toru rund; bohater, który znalazłby się pod torem, jest odsłaniany sam.
- Mapa świata: tor rund zasłania pola także dla myszy: kliknięcie w tor nie rusza już bohatera na polu pod spodem.
- Mapa świata: pola mapy zajmują całą ramkę (bez wolnego pasa u góry, a na mapach innych niż trójkąt także z lewej), a tor rund leży nad nimi; pole pod torem można wskazać i kliknąć.
- Mapa świata: tor rund ze znacznikiem jest mniejszy o około jedną czwartą.

## 3.1.1 — 2026-11-27

- Opublikowana gra: panele interfejsu znów mają łupkowe tło w kolorze frakcji (zamiast niego widać było jednolite złote). (`6ab95bd`)

## 3.1.0 — 2026-11-26

- Kreator: Kryształy do Drzewa nie są dostępne na mapie Ogromnej i Gigantycznej, a Przetrwanie na Małej (przy tych wielkościach jednej strony nie dało się wyrównać). Przycisk jest wyszarzony, z dopiskiem „Rozmiar niedostępny dla tego celu”.
- Kryształy do Drzewa i Przetrwanie: role są wyrównane osobno dla każdej mapy, liczby graczy i poziomu złożoności (gdy dwa jednakowe boty grają obie role, każda strona wygrywa mniej więcej co drugą partię). W Przetrwaniu Horda szuka Przymierza na środku mapy, gdy go nie widzi we mgle (dotąd czekała i Przymierze wygrywało prawie zawsze).
- Gotowe scenariusze: w potyczce nowa karta „Gotowy scenariusz” prowadzi do listy jak w klasycznych grach strategicznych (filtr wielkości, tabela, podgląd mapy, opis i warunki zwycięstwa). Jest 14 scenariuszy na ręcznie narysowanych mapach, od małego „Kręgu Kamieni” po gigantyczny „Szczyt Świata”, każdy z własnym celem i poziomem. Gotowe mapy nie są już wybierane na stronie mapy.
- Wersja planszowa: strzelec, który w swojej aktywacji się ruszył, już nie strzela (tak jak w wersji cyfrowej), a w zamian strzelcy Przymierza mają +1 do Ataku (Elf Druid: A 2). Zmiana jest na kartach i w instrukcji do druku.
- Rozstawianie wojsk: gdy jednostka jest zaznaczona, kliknięcie innej własnej jednostki zamienia je miejscami (dotąd zmieniało tylko zaznaczenie).
- Bitwa: jednostka, której jest teraz kolej (a przy rozstawianiu wybrana jednostka), ma cienką złotą obwódkę wokół całej sylwetki.
- Boty: poziomy przestrojone przy założeniu, że gracz gra mniej więcej jak bot Normalny. Normalny myli się teraz częściej (mniej więcej co czwartą decyzję w miejscach, w których bot może się pomylić), Łatwy jeszcze częściej, a Trudny i Bardzo trudny grają bez błędów, więc są wyraźnie mocniejsze od Normalnego.

## 3.0.0 — 2026-11-26

- Potyczka: trudność wybiera się przy każdym bocie (Łatwy, Normalny, Trudny, Bardzo trudny; także bot w drużynie z tobą), a nie dla całej gry. Gra samych ludzi nie ma trudności ani ułatwień dla nikogo. W celach Kryształy do Drzewa i Przetrwanie miejsca przy stole stoją w dwóch kolumnach podpisanych rolą (np. „Zbierają kryształy” i „Bronią Drzewa”), a przycisk ⇄ przenosi gracza do drugiej drużyny. Ranking liczy najwyższy poziom botów grających przeciwko tobie. Na stole online poziom ustawia się tak samo, przy każdym bocie.
- Boty: słabszy bot (Łatwy, Normalny) czasem myli się w konkretnych miejscach: zbacza z drogi na mapie, uderza w gorszy cel, rusza się bez patrzenia na zagrożenie, mija skarb, wybiera drugą w kolejności umiejętność albo odpuszcza zakup. Trudny gra najlepiej, jak umie, Bardzo trudny ma do tego przewagi komputera.
- Mgła wojny: każda frakcja odkrywa mapę dla siebie. Gracz widzi tylko pola odkryte przez własną frakcję (pole raz odkryte zostaje widoczne razem z tym, kto na nim stoi), boty planują tylko na tym, co odkryła ich frakcja, a dziennik pokazuje własne wpisy, bitwy z udziałem gracza i wspólne zdarzenia. Wydanie planszowe zostaje ze wspólną mapą.
- Mapa: połowa grup strażników (spotkania i obrońcy neutralnych osad) to teraz pomocnicy frakcji, którą nikt w tej partii nie gra, o sile zbliżonej do neutralnych i z tą samą nagrodą; najsilniejszym grupom może przewodzić legenda frakcji.
- Mapa: w celach bez Kryształowego Drzewa środkowe pole jest na starcie zakryte jak reszta (chyba że cel sam je pokazuje: punkt kontrolny, legowisko Bossa, Artefakt).
- Zasady i karty, zakładka „Jednostki”: karty są podzielone tylko według frakcji (pięć skończonych, na końcu neutralni); w każdej najpierw bohaterowie, potem dowódcy, potem pomocnicy od najniższego poziomu. Są teraz wszystkie jednostki tych frakcji.
- Wybór frakcji (nowa gra i stół online) pokazuje tylko pięć skończonych: Przymierze, Hordę, Dzikie Stado, Żelazny Klan i Bractwo Przypływu. Pozostałe wrócą, gdy dostaną grafikę.
- Wolna Kompania: Wydra Przemytniczka ma animowaną figurę na polu bitwy (chód, strzał z kuszy, trafienie, śmierć).
- Osada Bractwa Przypływu: proporce na murach i chorągiew siedliska Homara Pancernego też są w morskim kolorze frakcji.
- Osady: proporce Bractwa Przypływu (koszary, targ, rada osady, skarbiec) mają morski kolor frakcji zamiast zielonego, a proporce i płótna Dzikiego Stada na budynkach i siedliskach są bursztynowe zamiast czerwonych.
- Wolna Kompania: portrety i karty Jenota Szpiega i Świstaka Petardnika są kadrowane szerzej: widać całą głowę w kapturze i sztylet oraz całą głowę i beczkę z prochem.
- Wolna Kompania: portret i karta Warana Wieżowego pokazują głowę i wieżyczkę z łucznikami (karta kadrowała szyję i nogę); karty pozostałych postaci Kompanii mają to samo kadrowanie co portrety.
- Wolna Kompania: nowe dźwięki po uwagach: śmierć Sroki, Ropucha i Kocura (teraz po kociemu), atak Tchórza (rzut i tłuczona butla), Bobra (uderzenie siekierki), Jenota (cięcie sztyletu) i Świstaka (lont zakończony wybuchem).
- Wolna Kompania: Ruda Atamanka, Borsuk Saper i Kruk Wieszczek mają animowane figury na polu bitwy (ruch, atak, trafienie, śmierć; Kruk wzbija się i lata). Pozostałe postaci Kompanii to na razie żetony z portretami.
- Wolna Kompania ma własną arenę i mapę: leśny obóz przy zrujnowanym młynie z siedmioma rodzajami przeszkód, jesienne kafle (polana, kryjówka, skarbiec, teren i obiekty) z burgundowym rewersem, malowane znaczniki sideł i Oka Kruka oraz własne dźwięki sideł, oznaczenia, ładunku, tamy i kradzieży sakiewki.
- Bractwo Przypływu: trafienia Syreny Pieśniarki, Żółwia Skorupiaka, Kapłanki Pereł, Trytońskiego Strażnika i Żabiego Skoczka są prawdziwymi animacjami z wyraźnym odrzutem (Albatros reaguje na ziemi, nie w locie), Strażnik dźga w ataku trójzębem, a Lewiatan jest wężem czołgającym się po lądzie, z całym ciałem w kadrze, bez wody.
- Bractwo Przypływu: Lewiatan jest teraz ogromnym wężem morskim ze zwojami nad wodą (nowy obraz i wszystkie animacje), Harpunniczka ma jedno długie pchnięcie harpunem w ataku, a ona i Trytoński Harpunnik naprawdę upadają twarzą do ziemi, zamiast siadać.
- Poziomy trudności w Potyczce: dostrojone kolejne komórki poza pasmem (największe mapy, Łatwy i Przetrwanie), dzięki czemu mniej ustawień wychodzi za łatwo lub za trudno.
- Bractwo Przypływu: trafienia Trytońskiego Strażnika, Żabiego Skoczka, Kraboluda, Morskiej Wiedźmy i Albatrosa są teraz prawdziwymi animacjami (postać cofa się od ciosu i wraca do pozy), a nie odchyleniem rysowanym w kodzie.
- Interfejs: Rada Osady ma surowce i przycisk wyjścia wewnątrz zielonej ramki o stałej wysokości (bez karty jednostki), w koszarach surowce stoją obok przycisku wyjścia, z panelu mapy zniknął opis zaznaczonego kafelka, pod imieniem bohatera są Odłamki jako ikona i „0 / 0 / 5”, mana z większą ikoną przed liczbami i ruch jako romby z napisem „Ruch 2/3”, a mapa startuje z największym przybliżeniem (większym niż dotąd).
- Stroiciel poziomów trudności: premię wyrównującą Hordy da się teraz odbierać po trzeciej części zamiast od razu całej, a na największych mapach Normalny i Trudny mogą korzystać z rezerwowego bohatera i częściowo odebranej premii Hordy (same skarby nic tam nie dawały).
- Poziomy trudności w Potyczce przestrojone po zmianach mapy i wzmocnieniu Hordy: na mapach od krótkiej do długiej Łatwy, Normalny i Trudny trafiają w zamierzone pasma wygranych; największe mapy jeszcze czekają na dokładniejsze strojenie.
- Wolna Kompania ma własną barwę, burgund: herb, proporce na budynkach i palisadzie, ramki kart, wstążka i obwódka portretu nie są już zielone jak u Przymierza.
- Wolna Kompania: osada stoi teraz na wyspie wśród jesiennych rozlewisk rzeki (trzciny, wierzby, czółna, bobrowe tamy we mgle) zamiast na leśnej polanie podobnej do Przymierza.
- Wolna Kompania: Kruk Wieszczek chodzi teraz na dwóch nogach w szacie jak reszta kompanii, Waran Wieżowy idzie prosto na gracza z otwartą paszczą, Kocur Fechmistrz jest cały rudy, a Bóbr Inżynier ma białe zęby; portrety Borsuka Sapera, Zajęczycy Zielarki, Jenota Szpiega i Świstaka Petardnika są lepiej wyśrodkowane.
- Wolna Kompania: dwa własne utwory (lutnia przy ognisku i zbójnicka ballada) grają w osadzie i na ziemi Kompanii; każda z 19 postaci ma własny dźwięk ataku i śmierci.
- Wolna Kompania: własna osada (leśna polana przy zrujnowanym młynie, wszystkie budynki, Warsztat Sideł, Paserka, Szlaki Przemytnicze, fosa i palisada, 9 siedlisk jednostek) oraz własny herb i ramki kart.
- Wolna Kompania: własne ilustracje kart i portrety wszystkich 19 postaci oraz malowane ikony 13 zdolności (Fortel, Okop, Oko Kruka, Kieszonkowiec, Strzał z Gałęzi, Tama, Ukryty, Ładunek, Riposta, Smrodliwa Mikstura, wieżyczka Warana, Szalony Skok, Furia Ran).
- Bractwo Przypływu: bohater Wąż Morski nazywa się teraz Koralowy Żmij.
- Bractwo Przypływu: Albatros stoi na ziemi i wzbija się do lotu, w którym macha skrzydłami; Lewiatan jest widoczny w całości (cztery płetwiaste łapy i ogon, nie sama głowa z wody); nowe dźwięki śmierci Króla Trytonów, Syreny, Trytońskiego Strażnika, Harpunniczki, Żółwia i Rekinołaka (bez plusku wody) oraz ataku Harpunniczki (kobiecy głos), Rekinołaka, Homara i oba dźwięki Koralowego Żmija.
- Bractwo Przypływu: nowe ataki Króla Trytonów, Koralowego Żmija, Starego Morsa Kapitana, Trytońskiego Strażnika, Harpunniczki, Żółwia Skorupiaka, Trytońskiego Harpunnika, Kraboluda, Rekinołaka, Homara Pancernego i Rafowego Golema (prawdziwy zamach i cios przed siebie); nowe śmierci Króla, Syreny, Morsa, Strażnika, Żabiego Skoczka, Kraboluda, Rekinołaka i Kapłanki Pereł (padają twarzą do ziemi, bez siadania) oraz Rafowego Golema (rozsypuje się w stertę koralu).
- Bractwo Przypływu: nowe kadry portretów (Syrena, Koralowy Żmij, Sefiran, Trytoński Harpunnik, Krabolud, Ośmiornica, Rekinołak, Kapłanka Pereł, Homar Pancerny); Syrena i Morska Wiedźma rzucają w przeciwnika kulę morskiej wody zamiast pluskać wodą; trafienia Syreny, Trytońskiego Strażnika, Żółwia, Żabiego Skoczka, Kraboluda, Kapłanki Pereł i Morskiej Wiedźmy to płynne odchylenie od ciosu; wolniejszy chód Homara Pancernego.
- Poziomy trudności: dwie nowe dźwignie dla poziomu Łatwego – Horda może walczyć bez cyfrowej premii wyrównującej, a w celu Kryształy (w ostateczności) Drzewu wystarczy oddać o jeden kryształ mniej. Strojenie z ich użyciem jeszcze trwa.
- Osada Stad: Karczma trochę niżej i w prawo.
- Osada Hordy: Wielka kuźnia odsunięta od Popielnej Jamy, Karczma trochę wyżej.
- Osady: mury i fosa ciągną się przez całą szerokość osady; budynki Przymierza, Stad, Hordy, Klanu i Przypływów przestawione według uwag autora (m.in. nic nie stoi na skałach, siedliska nie chowają się za murem).
- Strojenie poziomów: zastępca za poległego bohatera Przymierza jest dźwignią wyłącznie poziomu Łatwego.
- Stroiciel poziomów trudności: usunięte martwe szczeble, nowe dźwignie (Przetrwanie, Boss, doświadczenie, zapasowy bohater) szukane drobnymi krokami i sprawdzanie wyników na innych losowaniach; nic jeszcze nie przestrojono.
- Poziomy trudności w Potyczce da się teraz stroić dokładniej: nowe, drobniejsze pokrętła (długość Przetrwania, życie Bossa, doświadczenie startowe i zapasowy bohater Przymierza); nic jeszcze nie przestrojono, więc gra gra tak jak dotąd.
- Osady: Fosa i Mury z wieżyczkami to teraz szeroki pas przy wejściu do osady, przed wszystkimi budynkami (nowe obrazki dla pięciu frakcji).
- Poziomy trudności w Potyczce przestrojone po wzmocnieniu Hordy: Łatwy i Normalny są znów bliżej zamierzonych szans wygranej na większości map i celów (Trudny bez zmian; Kryształy i Przetrwanie na dużych mapach wciąż wymagają dalszego strojenia).
- Osady: każda frakcja ma własne rozmieszczenie budynków dopasowane do swojego tła (nic nie stoi na wodzie, skałach ani w powietrzu), ważniejsze budynki i siedliska wyższych poziomów są większe, a podłoże pod budynkami wtapia się w teren; Mroczna Horda ma nowe tło osady z szeroką równiną.
- Panel testowy: scena „Okno osady z pełnym drzewkiem” stawia też siedliska jednostek wszystkich poziomów (na poziomie Imperium).
- Wojownik Klanu: nowa śmierć – pada do przodu jak długi, twarzą do ziemi (wcześniej najpierw siadał).
- Wojownik Klanu: nowy atak – jeden mocny, szybki cios toporem z zamachu znad głowy.
- Osady: wszystkie budynki są dużo większe i rozstawione szerzej na całym terenie osady; Żelazny Klan ma nowe tło osady – kamieniołom w górach.
- Kret z Brązu: nowy atak bez zniekształceń – maszyna dwa razy wypada do przodu z kręcącym się wiertłem.
- Żelazny Klan: nowe animacje – Tan i Stary Górmistrz uderzają przed siebie (nie w ziemię), Pogromca Olbrzymów robi samo pchnięcie włócznią bez kroków, a Tan, Pogromca, Gwardia Młota i Wartownik z Brązu przy śmierci padają na ziemię do końca.
- Kusznik Gór: przy śmierci jego tarcza przechyla się i pada płasko na ziemię obok niego.
- Gwardia Młota: z ataku zniknął biały błysk na młocie i pył po uderzeniu.
- Żelazny Klan: trafienia Tana, Matki Run, Kreta z Brązu, Niedźwiedzia w Zbroi, Wartownika, Pogromcy Olbrzymów, Gwardii Młota i Kowala Bitewnego to teraz płynne odchylenie od ciosu z przodu i powrót do postawy (bez drgającej, migoczącej sylwetki); wolniejsza śmierć Tarczownika i trafienie Skarbnika, szybsza śmierć Kowala.
- Kryształowe Drzewo stoi na mapie tylko w celu „Kryształy do Drzewa”. W Punktach kontrolnych, Bossie, Artefakcie, Przetrwaniu, Podboju i Relikcie jego pole jest zwykłym terenem, a w Kontroli, Bossie i Artefakcie punkt środkowy, legowisko Bossa i Artefakt stoją dokładnie w środku mapy (wcześniej obok Drzewa, więc na mapie były dwa „środki”).
- Ikony zdolności Dzikiego Stada, Żelaznego Klanu i Bractwa Przypływu są teraz malowane i kolorowe, w stylu ikon Przymierza i Hordy (42 nowe ikony zamiast jednokolorowych symboli).
- Mapa przygody: każda frakcja ma tartak i kopalnię rudy niedaleko osady startowej, jest mniej nieprzejezdnych pól (skał i przepaści) i trochę więcej walk z neutralnymi; na dużych mapach (także dla 3 i 4 stron) zawsze leżą osady do zdobycia (wcześniej przy niektórych układach terenu znikały wszystkie).
- Instrukcja w grze (PL i EN) ma nowy rozdział o Dzikim Stadzie, Żelaznym Klanie i Bractwie Przypływu: mechaniki frakcji, bohaterowie, jednostki i budynki osad.
- Walka ma nowe efekty mechanik frakcji: fale przy zamianie miejsc, wodna lina harpuna, perłowa tarcza, Skorupa, Ściana Wody i Wir Głębin u Bractwa Przypływu; odepchnięcia, zderzenia, szarże i ryki Dzikiego Stada oraz rozbłysk run Żelaznych Klanów, wszystko z własnymi dźwiękami.
- Żelazne Klany: poprawione animacje i dźwięki według uwag (zamachy w atakach, upadki i rozpad maszyn przy śmierci, trafienia jako cofnięcie od ciosu z przodu), nowe dźwięki m.in. Tana, Matki Run, Strażniczki, Wojownika, Kapłana, Pogromcy, Skarbnika, Gwardii Młota i Kowala.
- Pole walki Żelaznego Klanu to teraz podziemna sztolnia (żyły rudy, tory wózków, drewniane stemple, latarnie); przeszkody: skalna ściana z belkami, głazy z rudą, rumowisko i wózek z rudą.
- Osada Żelaznego Klanu ma nowe tło z szerokim, płaskim kamiennym placem: Rada Osady i budynki stoją na nim, a nie „wiszą w powietrzu”.
- Gra online: przy stole w Potyczce (cele Punkty kontrolne, Podbój, Relikt) każde miejsce może wybrać dowolną z dziesięciu frakcji, do czterech stron; serwer sprawdza stół i pilnuje map.
- Baran Gromowładny zajmuje teraz dwa pola i jest narysowany w dużym rozmiarze, jak inni duzi bohaterowie.
- Doświadczenie ma własną ikonę (złota gwiazda z szafirem): po zdobyciu PD nad bohaterem unosi się „+X ★”, a w panelu bohatera i w powiadomieniu ikona zastępuje słowo „PD”.
- Skrzynia skarbów i Księga czarów: jedne, duże zdobione strzałki do przewracania stron; w skrzyni skarby i strzałki są wyśrodkowane na czerwonym polu wnętrza, skarby tego samego rodzaju leżą w jednej ikonie z „×3”, a te, których można teraz użyć, są na początku.
- Prawy przycisk myszy (na telefonie przytrzymanie) na budynku w osadzie albo w Radzie Osady pokazuje okienko: nazwa, poziom, opis, cena i skutek następnego poziomu.
- Koszary: przy każdej karcie pomocnika jest ikona koszar z cyfrą wymaganego poziomu (1 albo 2), a gdy koszary są za niskie, ikona czerwienieje i podpowiedź mówi „Zablokowane do poziomu koszar 2”.
- Koszary i główne okno osady: surowce w jednej linii w jednym formacie „ikona X (+X)” (złoto też), większe ikony i czcionka, bez ciemnego tła pod paskiem w koszarach.
- Mapa na trzy strony: jeden kafelek terenu trzeciej frakcji nie leży już osobno wśród cudzych ziem (strefy są zawsze w jednym kawałku).
- Wariant z bohaterem rezerwowym (dzieci): bohater wskrzeszony Eliksirem Odrodzenia wraca do swojego gracza, zamiast zostać bez właściciela (gracz prowadzi wtedy dwóch bohaterów).
- Mantykora Zmierzchu jest duża: zajmuje dwa heksy, jak inne wielkie bestie Hordy.
- Walka na planszy głównej: skarby do użycia mają obok nazwy ikony.
- Eliksir Odrodzenia: bohaterowie, którzy już raz wrócili, są w oknie wyboru wyszarzeni z podpowiedzią, dlaczego nie można ich wskrzesić ponownie.
- Dzikie Stado, kolejne poprawki: Satyr Rogogłos dmie w róg prawą ręką, a laska zostaje nieruchoma; Orzeł Stepowy i Łamignat stoją w pozie z początku ataku; wzbicie Łamignata jest wolniejsze; trafienie Słonia z Bębnem pokazuje szarego słonia (był mamut); Pędziwiatr ryczy groźnie, a nie jak koza, a śmierć Łamignata to krzyk orła.
- Dzikie Stado, poprawki po przeglądzie: śmierć jednostek to teraz upadek na bok (nie siadanie ani kładzenie się), trafienie to cofnięcie od ciosu (nie atak), Satyr Rogogłos dmie w róg, ataki Barana, Żubra, Arkara i Łosia są energiczne, Orzeł Stepowy i Łamignat stoją na ziemi i startują do lotu, a Słoń z Bębnem nie biegnie już po trafieniu; nowe dźwięki Pędziwiatra, Barana, Zagończyka, Młodego Tura, Łamignata (jak orzeł), Słonia, Łosia i Indrika.
- Opis artefaktu „Trzewiki z Kory” mówi teraz o efekcie (odporność na korzenie, sidła, chwyt i spowolnienie), a nie o stworzeniach, które je zadają.
- Na liście osad w panelu mapy i na flagach punktów kontrolnych każda frakcja ma własny medalion (herb na polu w kolorze frakcji); wcześniej frakcja grająca na trzecim lub czwartym miejscu przy stole, np. Bractwo Przypływu, miała tam puste miejsce.
- Okno „Od Twojej ostatniej tury” zniknęło: przy stole kilku graczy pokazywało każdemu, co zrobili jego przeciwnicy (bitwy, skarby, śmierci). Dziennik zdarzeń zostaje.
- Kolory frakcji w interfejsie: obwódki portretów Bractwa Przypływu są turkusowe (były łososiowe), wstęga Żelaznego Klanu jest stalowoszara (była fioletowa), a w grze wstęgi okien („Znaleziono skarb!”, skrzynia, nowy poziom, dziennik) i główne przyciski („Zakończ turę”, „Do ekwipunku”…) mają kolor frakcji gracza zamiast zawsze zielonego.
- Sefiran Plamisty na arenie jest większy: wąż był o połowę mniejszy od innych bohaterów i ginął na polu.
- Wszystkie 19 postaci Żelaznego Klanu mają animowane sprite'y (stanie, chód, atak, śmierć, trafienie): Tan Żelaznobrody, Matka Run, Mosiężny Pająk, Niedźwiedź w Zbroi, Armata Klanów, Kolos Kuźni i pozostałe
- Żelazny Klan ma własną mapę i arenę: górską halę zamiast łąki, własny rewers kafli, twierdzę i skarbiec, kafle i obiekty w klimacie kamiennej twierdzy (kapliczka przodków, kopalnie, studnia, skrzynia, młyn), arenę na górskiej przełęczy z siedmioma rodzajami przeszkód i własny kamienny mur Fortyfikacji Kolosa
- Żelazny Klan ma własną osadę: tło kamiennej twierdzy w przełęczy, 18 własnych budynków, Salę Tarcz, Runiczną Kuźnię, Głęboką Sztolnię i siedliska dziewięciu jednostek
- Żelazny Klan ma własną muzykę (spokojne kowadła z chórem na mapie i w osadzie oraz marsz młotów z rogami), dźwięki ataku i śmierci wszystkich 19 postaci oraz własne dźwięki wykucia runy, Muru Tarcz i ogłuszenia
- Żelazny Klan ma własny herb (młot na kowadle), ramki kart w stalowym brązie, 12 własnych ikon zdolności (Przysięga Tarczy, Runa Kamienia, Taran, Fortyfikacja i inne) i ikony run w Runicznej Kuźni; kolor frakcji zmienił się z różowego na stalowy
- Wszystkie 19 postaci Bractwa Przypływu mają animowane sprite'y (stanie, chód lub lot, atak, śmierć, trafienie): Król Trytonów, Syrena Pieśniarka, Koralowy Żmij, Albatros, Lewiatan i pozostałe
- Bractwo Przypływu ma własną mapę i arenę: plażę zamiast łąki, własny rewers kafli, przystań i skarbiec, kafle i obiekty w klimacie wybrzeża (kapliczka muszlowa, obóz, studnia, skrzynia, tartak, kopalnie) oraz arenę na rafie w czasie odpływu z siedmioma rodzajami przeszkód (rafy, wrak, sieci, wodorosty, kałuża)
- Bractwo Przypływu ma własną muzykę (dwa utwory: spokojna harfa na mapie i w osadzie oraz marsz z rogiem z muszli), dźwięki ataku i śmierci wszystkich 19 postaci i własne dźwięki zamiany miejsc, przyciągnięcia harpunem i perłowej tarczy; dźwięki ataku i śmierci dostały też wszystkie 19 postaci Dzikiego Stada
- Bractwo Przypływu ma własną osadę: tło zatoki w czasie odpływu, 18 własnych budynków, Świątynię Pływów, Perłowe Ławice, Latarnię Morską i siedliska dziewięciu jednostek
- Bractwo Przypływu ma własny herb, jadeitowe ramki kart i 15 własnych ikon zdolności (Ściana Wody, Pieśń Syreny, Wir, Odpływ i inne); przycisk „Przypływ” na pasku aktywacji ma ikonę, a kolor frakcji zmienił się z niebieskiego na koralowy
- Żelazny Klan i Bractwo Przypływu mają własne ilustracje kart i portrety wszystkich 19 postaci (krasnoludzka przełęcz i rafa w czasie odpływu); Kozioł Taranowy, Pogromca Olbrzymów, Armata, Wartownik z Brązu, Wojownik Klanu i Albatros przerysowane na prośbę autora
- Obwódka wokół portretu bohatera ma kolor jego frakcji (np. pomarańczowy u Dzikich Stad), a nie kolor strony przy stole (czerwony dla Hordy); dotyczy mapy świata, panelu bohatera i widoków bitwy.
- W skrzyni dwa sąsiednie skarby o długiej nazwie (np. dwa „Wielkie Eliksiry Uzdrowienia”) nie stykają już podpisów.
- Nowy nick w grze online ma 3–16 znaków (było 3–20), tak jak imię gracza przy jednym stole; konta z dłuższym nickiem logują się jak dotąd.
- Wersja angielska: puste miejsce w panelu bohatera („brak” umiejętności) i nagłówek „Pomocnicy” w oknie frakcji są przetłumaczone, a nie zostają po polsku.
- Karty Jeża, Wiwerny Cienia i Srebrnego Lisa mają ten sam bliższy kadr ilustracji co ich portrety (głowa i postać na pierwszym planie).
- Pakiet gry jest mniejszy o ok. 200 KB: usunięte zostały stare, nieużywane tła okien skrzyni i księgi czarów.
- Nazwa gracza jest dobrze widoczna: w panelu bohatera na mapie stoi pod herbem i portretem (pogrubiona, w kolorze strony, do 16 znaków), a w dolnym pasku jest duży napis „Tura: Gracz 1” z nazwą frakcji pod spodem; w ustawieniach imię gracza ma najwyżej 16 znaków.
- Srebrna Wilczyca wygląda jak bohater: na karcie, w portrecie i na arenie ma elfią zbroję ze srebra i złota z zielonym kryształem, hełm z półksiężycem i zieloną pelerynę; sprite jest nowy (chód, atak, śmierć, trafienie) i większy niż u zwykłych pomocników.
- Opisy miejsc na mapie (młyn, kopalnie, chatka, składnica) i koszt budowy siedlisk w osadzie pokazują złoto i surowce jako ikony, a nie słowa „zł”, „drewno”, „ruda”.
- Prawy przycisk myszy na złocie w dolnym pasku pokazuje dochód samego złota, a na ikonie drewna, rudy albo Gwiezdnego Pyłu dochód właśnie tego surowca; podpowiedzi surowców mają nazwy z wielkiej litery (Drewno, Ruda).
- Panel bohatera na mapie pokazuje manę jako „7/7” z ikoną many zamiast słowa „Mana”.
- Cel „Podbój”: w pasku i w panelu napis to „Przejęte osady wroga: 0 / 1” bez nazwy frakcji; w panelu przy każdym wierszu stoi herb strony.
- Księga czarów jest wyższa i ma proporcje zwykłej księgi z dwiema pionowymi stronami: czary stoją po sześć na stronie, dwanaście na rozkładówce (ikona, nazwa i „Koszt: 2 kropla many”), bez znacznika kosztu przy ikonie; mana to jeden licznik na górze księgi; okno otwiera się z zamkniętej księgi, której okładka odchyla się wokół grzbietu (klatki z krótkiego filmu), a przy zamykaniu zamyka się z powrotem.
- Znacznik przy przycisku „Magia” pokazuje teraz liczbę czarów, które można rzucić w tej chwili (starcza many i nic innego nie stoi na przeszkodzie), a nie ilość many; mana jest w podpowiedzi przycisku i w oknie księgi.
- Czwarty bohater frakcji można wybrać też przy stole online w potyczce cyfrowej.
- Czwarty bohater każdej frakcji (np. Srebrna Wilczyca Przymierza, Mantikora Hordy) jest zawsze do wyboru w potyczce cyfrowej, a nie dopiero przy siedmiu i ośmiu graczach.
- Poprawka: dodanie piątego gracza (i wybór pięciu różnych frakcji) nie wywala już gry błędem; przy stole może być najwyżej cztery frakcje, a przy czterech różnych frakcjach miejsce z losową frakcją losuje jedną z nich.
- Nowa okładka gry (tło menu): ten sam układ, ale postacie mają aktualne projekty (nietoperz, pająk i goblin szaman w poważnej palecie), a elf druid ma pięć palców.
- Wybór frakcji i bohatera: kostka losowania jest pierwszą ikoną z lewej i domyślnie wybraną (gdy w celu gry mogą grać wszystkie frakcje); miejsce z losową frakcją ma niebieskie tło, którego nie ma żadna frakcja; prawy klik na ikonie frakcji pokazuje okno z jej nazwą, opisem i portretami wszystkich jej pomocników.
- Okładka gry w tle menu głównego, ustawień i gry online stoi nieruchomo: bez przesuwania na boki i bez świetlików.
- Klejnoty w narożnikach ramek mają kolor frakcji gracza przy ekranie (szmaragd Przymierza, rubin Hordy, bursztyn Stada itd.), tak jak tło paneli; w menu zostają niebieskie.
- Karty jednostek i bohaterów pokazują ten sam kadr ilustracji co ich okrągłe portrety (głowa i postać na pierwszym planie) dla wszystkich frakcji, a nie sztywny środek ilustracji.
- Nowe kadry portretów: Pegaz (widać całą głowę), Biały Jeleń (bliżej: głowa, poroże i szyja), Rycerz, Łowczyni i Mędrzec Świtu (oddalone, cała ilustracja) oraz Pięść-Ogr; pozostałe portrety Przymierza i Hordy bez zmian.
- Kafle z lokacjami (kopalnie, kapliczki, obozy, skrzynie, chatki, młyny, studnie, składnice, odłamki, źródła pyłu, tartaki) mają na górze mały znacznik w kształcie wycinka heksa (szpic u góry, łuk u dołu) z ikoną lokacji, wyszarzony, gdy lokacja jest zużyta; herb właściciela jest mniejszy i leży tuż przy dolnej krawędzi kafla.
- Panele i okna na ciemnym tle (tekstura „łupek”) mają kolor frakcji gracza przy ekranie: zieleń Przymierza, bordo Hordy, ochra Stada, szarozieleń Umarłych, stal Klanów, lodowy błękit Szronu, rdzawa pomarańcz Kompanii, piasek Piasków, umbra i mech Roju, morska zieleń Przypływów; przy grze przy jednym ekranie zmienia się po przekazaniu urządzenia, a w menu i ustawieniach zostaje dawny zielono-niebieski.
- Kafle z obiektami (kopalnia, kapliczka, obóz, skrzynia, chatka, młyn, studnia, składnica, odłamek, źródło pyłu, tartak) mają w panelu, w dymku prawego kliknięcia i w opisie dla czytników nazwę obiektu, a nie terenu (teren jest w drugiej linii); herby właścicieli na kaflach są mniejsze.
- Znacznik kosztu ruchu na kaflach jest mniejszy: obejmuje cyfrę z niewielkim marginesem zamiast dużego pustego pergaminu.
- Skrzynia skarbów to teraz pełna, malowana skrzynia: najpierw widać ją zamkniętą, potem wieko się unosi (klatki z krótkiego filmu; dół skrzyni stoi nieruchomo), a skarby leżą w rzędzie na czerwonym aksamicie w środku (po 6 na stronie, strzałki „← 2/3 →”). Skarby to same ikony z nazwą pod spodem; lewy klik używa skarbu, prawy pokazuje szczegóły. Zamiast „Zamknij” jest złoty krzyżyk w kółku (także Esc). Księga czarów ma ten sam układ ikon, a jej wygląd i animacja zmienią się osobno.
- Dzikie Stado ma własną muzykę (dwa utwory: bębny i róg w galopie oraz spokojna wędrówka): gra w osadzie Stada i gdy bohater stoi na ziemi Stada, zamiast ogólnej muzyki mapy.
- Ekran miejsc przy stole: na początku jest dwóch graczy (człowiek i komputer), kolejnych dodajesz przyciskiem „Dodaj gracza”, a małym krzyżykiem usuwasz; frakcję i bohatera wybierasz ikonami, a kostka losuje je przy starcie gry. Liczbę graczy nie wybiera się już w kreatorze (poza grą online).
- Mapa dzieli się między strony na równe części (różnica najwyżej jeden kafelek) przy każdym kształcie i liczbie stron, a przy trzech i czterech stronach bazy leżą możliwie najdalej od siebie.
- Dzikie Stado ma własną stronę mapy: ochrowy rewers kafli ze skrzyżowanymi rogami zamiast zielonego rewersu Przymierza, stepowe wzgórza, rzeki, mosty, góry, przepaści i nieużytki oraz stepowe wersje kapliczki, obozu najemników, skrzyni, studni, tartaku, kopalń, źródła pyłu, chatki, składnicy, odłamka, młyna i osady.
- Słoń z Bębnem Dzikiego Stada jest teraz prawdziwym szarym słoniem sawannowym (bez futra, z ochrowym malowaniem), a nie mamutem: nowa karta, portret, siedlisko w osadzie i animowana figurka w bitwie.
- Portrety bohaterów i jednostek Dzikiego Stada mają ciaśniejsze kadry (głowa i barki zamiast całej sylwetki z daleka).
- Z mapy świata zniknęła wstęga z napisem „Kraina Kryształowego Drzewa”.
- Wszystkie dziewiętnaście jednostek Dzikiego Stada ma animowane figurki w bitwie (chód lub lot, atak, trafienie, śmierć) zamiast statycznych obrazków.
- Osada Dzikiego Stada ma własny wygląd: tło stepu z kamiennym kręgiem na horyzoncie, koczownicze budynki (namioty, szałasy, palisady, wieża szamana), trzy budynki unikalne (Kamień Tętentu, Wielkie Pastwiska, Ostoja Wędrówek) i siedliska jednostek, zamiast pożyczonych obrazów Przymierza.
- Dzikie Stado ma własną arenę (step z kamiennymi kręgami, menhirami, kopcami z czaszką i głazami) oraz własne kafle mapy: step, obozowisko i skarbiec.
- Czternaście zdolności Dzikiego Stada (Rogi Przodków, Róg Wędrówki, W Biegu, Byczy Łeb, Skoczny Rytm, Skok po Turniach, Niewzruszony, Lot na Strzelców, Stratowanie, Rozpęd, Przebicie, Bęben Wędrówki, Rykowisko, Ziemia Drży) ma własne ikony zamiast pożyczonych.
- Dzikie Stado ma własny herb (skrzyżowane rogi nad odciskiem kopyta) i ochrowe ramki kart bohaterów i pomocników zamiast pożyczonych zielonych ramek Przymierza.
- Dzikie Stado ma nowe ilustracje kart i portrety wszystkich 19 jednostek (bohaterowie, dowódcy, pomocnicy i legenda Indrik) w stepowym stylu złotego zmierzchu, zamiast zastępczych liter.
- Goblin Szaman i Pająk Jaskiniowy mają nowe figurki na planszy i nowe animacje (ruch, atak, trafienie, śmierć), a Nietoperz Cienia dotychczasowe animacje w nowych barwach (grafitowo-brązowe futro, rdzawe skrzydła), zgodne z ich nowymi portretami.
- Pająk Jaskiniowy i Nietoperz Cienia mają nowe, poważne ilustracje i portrety (ciemny węgiel, rdza i żar zamiast fioletu i jaskrawej czerwieni); ich figurki na planszy mają tę samą paletę.
- Jednostki Hordy poziomów 2-5 i Behemot Zagłady na planszy mają wyraźnie żywsze barwy (były bardzo ciemne i mało czytelne).
- Portrety pomocników Hordy mają lepszy kadr: Szczurołak, Piekielny Ogar i Herszt Minotaurów jak na pierwotnych portretach, ale jaśniejsi; Goblin Procarz, Troll Jaskiniowy i Gargulec mają nowe ilustracje i portrety, na których widać większą część postaci; Goblin Szaman ma nową, poważną ilustrację w kolorach Procarza zamiast kreskówkowej.
- Balans dziesięciu frakcji: premie cyfrowe dostrojone tak, by każda frakcja wygrywała średnio 45-55% gier z pozostałymi (Przymierze 54%, Kompanie i Przypływy 45%).
- Zwój Teleportacji rzucony na pole, na którym leży ukryty (zakopany) wróg, nie kończy już gry błędem: wróg wychodzi z ukrycia, nikt się nie przenosi, a zwój zostaje w plecaku.
- Centaur, Opiekun Drzewa i Biały Jeleń mają nowe ilustracje i portrety: widać całą głowę i sylwetkę (wcześniej głowa była ucięta albo widać było tylko głowę jelenia).
- Osiem jednostek ma własne ikony zdolności zamiast pożyczonych: Srebrny Lis, Driada Łuczniczka, Biały Jeleń, Goblin Procarz, Gargulec, Troll Jaskiniowy, Wiwerna Cienia i Behemot Zagłady.
- Feniks Świtu przy ataku zieje ogniem w cel.
- Koszary: latające jednostki (Pegaz, Sowa, Feniks, Gargulec, Wiwerna Cienia) w podglądzie grają płynną pętlę: wzbicie się, lot, lądowanie, atak.
- Gra na siedmiu i ośmiu graczy jest dostępna na każdym poziomie (także Królestwo i Imperium), razem z czwartymi bohaterami frakcji w wyborze.
- Koszary: ramka z kartami jednostek zajmuje całą wysokość ekranu, a stan złota i przycisk wyjścia są wewnątrz niej, po prawej stronie, więc wszystkie karty po lewej mieszczą się bez przewijania.
- Wstążki („Wygrywa: …”, nagłówki okien) i ramki portretów bohaterów na ekranie wyboru mają teraz kolor frakcji, a nie miejsca przy stole: każda z dziesięciu frakcji ma własny kolor, więc Przymierze w drugim miejscu nie ma już czerwonej wstążki, a Horda zielonych ramek. Muzyka końca gry gra zawsze, niezależnie od tego, kto wygrał.
- Wyrównanie frakcji w grze cyfrowej (G2 dla wszystkich dziesięciu): premie Życia i Ataku bohaterów i pomocników zostały dostrojone tak, by średnia wygranych każdej frakcji z pozostałymi mieściła się w 45-55%; Piaski, Rój i Przypływy dostały własne premie.
- Piorun, który pierwszym wyładowaniem zabija jednostkę z efektem śmierci (np. Purchawkę) i przez to także drugi cel, nie kończy się już błędem.
- Nurkowanie Orła Stepowego Łowcy ma własną ikonę (orzeł w pikowaniu) zamiast pożyczonej ikony Nurkowania Gryfa.
- Spowolnienie i zimno skracają teraz także zdolności ruchowe jednostek: odskok (Pegaz, Lis, Centaur, Wydra), Szalony Skok Żbiczki i teleport (Podkop, Król Burzy) są krótsze o tyle, o ile spowolniona jednostka straciła Szybkości, a unieruchomiona nie odskakuje ani się nie teleportuje.
- Zakopana Królowa Skorpionów (i inni ukryci wrogowie) zostaje ujawniona, gdy ktoś wpadnie na nią po drodze; wcześniej taki ruch kończył się błędem (bot, który jej nie widzi, planował drogę przez jej pole).
- Rój Puszczy: Pyłek Purchawki zatruwa po jej śmierci wszystkie sąsiednie jednostki, także sojusznicze (wcześniej tylko wrogów); bot Roju nie staje obok Purchawki, która może paść, a zagrożona Purchawka odsuwa się od swoich.
- Nowa frakcja w rywalizacji (wersja robocza): Bractwo Przypływu, lud rafy i odpływu: trytoni, syreny, kraboludy, żółwie i węże morskie. Ze Świątynią Pływów jednostka Bractwa, zanim się ruszy, może zamienić się miejscami z sojusznikiem obok (przycisk „Przypływ”): ranny cofa się, świeży wchodzi, a na wyższych poziomach dostaje pancerz i obie się leczą. Harpunnicy, Syrena, Koralowy Żmij i Lewiatan ściągają wrogów ku sobie, Król Trytonów i Albatros odpychają, Żółw chowa się w skorupie, Rekinołak i Morska Wiedźma przestawiają jednostki, a Kapłanka Pereł daje tarczę, która pochłania ciosy. Mają bohaterów (ze Starym Morsem Kapitanem), dowódców z karczmy (z Sefiranem Plamistym), jednostki, budynki osady (Świątynia Pływów, Perłowe Ławice, Latarnia Morska) i własną Iskrę (perłowa tarcza dla każdej jednostki od początku bitwy); grafika jest na razie zastępcza, a liczby nie są jeszcze zrównoważone.
- Nowa frakcja w rywalizacji (wersja robocza): Rój Puszczy, podziemne królestwo grzybni, chrząszczy i modliszek. Pola areny, na których Rój stał, walczył i na których ktoś padł, porasta grzybnia: Rój jest na niej silniejszy, a z kolejnymi poziomami Serca Grzybni wróg, który na niej stanie, zostaje zatruty, a Rój się na niej leczy. Mrówki i Chrząszcz Goliat biją mocniej w grupie, Purchawka po śmierci zatruwa sąsiadów (wrogów i sojuszników), Gąsienica Korzenna przepoczwarza się w latającego motyla, Matka Grzybni sieje grzybnię, a Cesarska Cykada swoim chórem odbiera wrogom ruch. Mają bohaterów (z Pszczołą Królową), dowódców z karczmy, jednostki, budynki osady (Serce Grzybni, Ogród Grzybów, Podziemne Korytarze) i własną Iskrę (grzybnia na swoich polach i na środku areny od początku bitwy); grafika jest na razie zastępcza, a liczby nie są jeszcze zrównoważone.
- Pustynne Cesarstwo: Odporność na Jad Mangusty Faraona chroni już tylko przed trucizną; klątwy, spowolnienia i unieruchomienia (też Hipnoza Kobry) działają na nią jak na inne jednostki.
- Pustynne Cesarstwo: to gracz wybiera, które jednostki dostają miraż: przy ustawianiu wojsk kliknij „Miraże”, wskaż pomocników i „Zatwierdź miraże” (gra proponuje najcenniejszych, bot wybiera sam); przeciwnik nadal nie wie, która figura jest prawdziwa.
- Nowa frakcja w rywalizacji (wersja robocza): Pustynne Cesarstwo, pustynne imperium dżinów, sfinksów, skorpionów i kamiennych strażników grobowców. Pałac Mirażu stawia na arenie miraże: atrapy jego jednostek, których przeciwnik nie odróżni od prawdziwych (atak w miraż przepada, a miraż znika); Królowa Skorpionów zaczyna bitwę zakopana w dowolnym miejscu swojej połowy, Szakalogłowy Strażnik i Bastia Cienista uderzają w wroga, który do nich podejdzie, a Beduin Nomada raz na bitwę rzuca sztyletem. Mają bohaterów (z Wielbłądzim Księciem), dowódców z karczmy, jednostki, budynki osady (Pałac Mirażu, Szlak Karawan, Brama Wydm) i własną Iskrę (po rozstawieniu obu stron przestawiają jeszcze 2 jednostki); grafika jest na razie zastępcza, a liczby nie są jeszcze zrównoważone.
- Koszary: karty jednostek mają jednakową wysokość i mieszczą się bez przewijania; stan jednostki pokazuje poświata (zielona: w drużynie, żółta: do zrekrutowania, niebieska: siedlisko do zbudowania, czerwona: niedostępne) zamiast przycisków pod kartami, a kupno i rekrutacja są w panelu po prawej; pod półką jest legenda kolorów.
- Koszary: animowany sprite jednostki pokazuje się od razu (stoi, dopóki nie wczytają się ruch i ciosy), nie zostaje na nim poprzednia jednostka, a potrzebne arkusze wczytują się równolegle.
- Wybór bohatera: zamiast obracającej się figurki 3D przy karcie bohatera pojawia się krótki opis (lore) postaci.
- Menu główne, wybór trybu w wersji cyfrowej: cztery kafelki (Potyczka, Arena, Kampania, Ekspedycja) układają się po dwa w rzędzie.
- Balans frakcji w wersji cyfrowej (wersja robocza): automatyczny stroiciel dobrał małe premie Życia i Ataku dla bohaterów i pomocników siedmiu frakcji; zmiana dotyczy tylko wersji cyfrowej.
- Ikony w menu głównym, kreatorze nowej gry, czarach, drzewku frakcji i umiejętnościach mają jednakową ramkę wzorowaną na ikonie „Księstwo”; naprawione ramki „Podbój” i „Relikt” (były przycięte).
- Ekran bitwy: pasy boczne pokazują herb frakcji zamiast wstążki z nazwą (nazwa jest w podpowiedzi), a wstążka nad areną zniknęła (numer rundy jest w pasku aktywacji).
- Na mapie świata pole zajęte przez sojusznika nie pokazuje już liczby punktów ruchu: wejść na nie nie można, więc traktujemy je jak pole zablokowane (także jako drogę).
- Okno końca gry pokazuje duży herb zwycięskiej frakcji nad wstążką „Wygrywa”.
- Autoplay sam zamyka okna z wynikami (podsumowanie bitwy, znaleziony skarb, artefakt, strona opowieści, kronika rundy) po kilku sekundach, bez klikania; okna z decyzją i koniec gry zostają.
- Bot nie próbuje już Taranu Kozła Taranowego, gdy po drodze nie złapał rozbiegu (wcześniej taki cios kończył symulację błędem).
- Nowe zdolności jednostek (wersja robocza): Kozioł Taranowy ma Taran (po biegu o 2 pola cios zadaje więcej i ogłusza), Mosiężny Pająk Ostrzał z Miejsca, Orzeł Stepowy Łowca walczy wręcz i ma Nurkowanie (lata nad przeszkodami i jednostkami, po ruchu o 2 pola cios zadaje +2 A; jego specjalność to Szpon z Góry: +1 A dla niego i jednostek powietrznych), Nosorożec Bojowy ma Stratowanie zamiast Taranu (dowódcy Stad nazywają się teraz Łowca Wiatru i Płanetnik), a Dziad Mróz chodzi i ma Uścisk Mrozu (wróg w zasięgu 2 pól dostaje 2 szrony).
- Nowe nazwy i jednostki w nowych frakcjach (wersja robocza): Dzikie Stado (Kulan Stepowy, Łucznik Stepowy, Wół Piżmowy, Arkar, Łamignat Stepowy, Orzeł Stepowy Łowca i Płanetnik), Wampir i Strzyga w Królestwie Umarłych, Dziad Mróz w Dworze Wiecznego Szronu, Mosiężny Pająk i Kozioł Taranowy w Żelaznym Klanie oraz Sroka Złodziejka i Świstak Petardnik w Wolnej Kompanii (Kocur Fechmistrz idzie na poziom 3, Jenot Szpieg na 5); zdolności i siły bez zmian.
- Boty rozwijają swoją frakcję szybciej (wersja robocza): zaraz po koszarach i pierwszej jednostce odkładają złoto i kupują surowce na budynek mechaniki frakcji (Kapliczka, Jama Krwi, Kamień Tętentu, Kurhan, Sala Tarcz, Pałac Szronu, Warsztat Sideł), więc mechaniki częściej działają w bitwach; Wolne Kompanie układają Sidła na drodze wroga, tuż przed linią środkową areny.
- Nowe nazwy i jednostki w nowych frakcjach (wersja robocza): Dzikie Stado (Kulan Stepowy, Tarpan Łucznik, Wół Piżmowy, Arkar, Łamignat Stepowy, Orzeł Stepowy Łowca i Płanetnik), Wampir i Strzyga w Królestwie Umarłych, Dziad Mróz w Dworze Wiecznego Szronu, Mosiężny Pająk i Kozioł Taranowy w Żelaznym Klanie oraz Sroka Złodziejka i Świstak Petardnik w Wolnej Kompanii (Kocur Fechmistrz idzie na poziom 3, Jenot Szpieg na 5); zdolności i siły bez zmian.
- Poprawka: po ustawieniu Sideł przed bitwą Wolnych Kompanii znaczniki pułapek na arenie nie rysują się już podwójnie.
- Wolne Kompanie przy jednym ekranie: gdy dwie osoby grają na tym samym komputerze, układanie ukrytych Sideł jest zasłonięte ekranem „Przekaż urządzenie”, a własne Sidła na arenie widać dopiero po kliknięciu „Podejrzyj Sidła” w swojej turze.
- Paserka Wolnych Kompanii skupuje teraz artefakty z plecaka aktywnego bohatera za pełną cenę targową (2 / 5 / 10 zł za zwykły / rzadki / legendarny), a przycisk „Sprzedaj” jest w oknie osady; dotychczasowa zniżka na rynku znika. Bot Kompanii sprzedaje zbędne artefakty.
- Nowe portrety jednostek pierwszego poziomu ośmiu nowych frakcji (wersja robocza): Satyr Dudziarz, Zjawa Pokutnika, Krasnoludzki Tarczownik i Chochlik Szronu zastępują zastępcze plakietki, a Wiewiórka Łuczniczka, Mangusta Faraona, Purchawka i Trytoński Harpunnik czekają na frakcje, które dopiero powstają.
- Nowe portrety legend ośmiu nowych frakcji (wersja robocza): Indrik (Dzikie Stada), Kościany Smok (Królestwo Umarłych), Kolos Kuźni (Żelazne Klany), Mamut Wiecznej Zimy (Dwór Wiecznego Szronu) w kartach i oknach w miejsce zastępczych plakietek, oraz gotowe portrety Warana Wieżowego, Czerwia Pustyni, Cesarskiej Cykady i Lewiatana dla frakcji, które dopiero powstają.
- Nowy tryb „Potyczka” zastępuje w wersji cyfrowej Rywalizację i Kooperację: pełna gra na mapie, w której wybierasz cel, poziom, mapę, frakcje i graczy. Samotny gracz gra przeciw Hordzie prowadzonej przez zwykłego bota (ten sam bot we wszystkich trybach), a ty i znajomi możecie grać razem przeciw komputerowi albo przeciw sobie. Kampania, Przetrwanie i tryb rodzinny działają na tym samym bocie; „Dodatkowy bohater Hordy” i „Boss bez Hordy” znikają, a w Bossie i Artefakcie brak rozstrzygnięcia w limicie rund to remis. Wersja planszowa zostaje bez zmian, z Kooperacją.
- Horda w wersji cyfrowej jest wzmocniona: każda jej jednostka (bohaterowie i pomocnicy) ma +1 Ż i +1 A w bitwach na mapie (na arenie bez zmian, a wersja planszowa nie jest ruszana). Wcześniej Przymierze wygrywało z Hordą w kontroli, podboju i relikcie ok. 66% gier botów, teraz ok. 50% na każdej mapie.
- Dostrojenie nowych frakcji (wersja robocza): Dzikie Stada, Królestwo Umarłych, Żelazne Klany i Dwór Wiecznego Szronu wygrywają teraz z Przymierzem w 41–47% gier, a między sobą w 41–57% (wcześniej Stada i Umarli ledwie 30–35%, a Klany i Szron wyraźnie dominowały nad słabszymi).
- Nowa frakcja w rywalizacji (wersja robocza): Wolne Kompanie, zwierzoludzie z lasów i obejść: koty, borsuki, kruki, wydry, kuny, ropuchy. Przed bitwą kładą na swojej połowie areny ukryte sidła (wróg ich nie widzi, dopóki nie zadziałają: wchodzący dostaje obrażenia i kończy ruch), Kruk oznacza cel, a reszta bije w niego mocniej; Jenot Szpieg zaczyna bitwę niewidoczny. Mają bohaterów (z Wydrą Przemytniczką), dowódców z karczmy (z Żbiczką Bajdurką), jednostki, budynki osady (Warsztat Sideł, Paserka, Szlaki Przemytnicze) i własną Iskrę (dwie dodatkowe pułapki w każdej bitwie); grafika jest na razie zastępcza, a liczby nie są jeszcze zrównoważone. Gra się nimi tylko w rywalizacji (Kontrola, Podbój, Relikt), nie w koopie ani online.
- Nowa frakcja w rywalizacji (wersja robocza): Dzikie Stada, wędrowne stada stepów, które walczą rozpędem: odpychają wrogów, a ten, kto uderzy w głaz, krawędź areny albo inną jednostkę, dostaje obrażenia. Mają bohaterów, jednostki, budynki osady (Kamień Tętentu, Wielkie Pastwiska, Ostoja Wędrówek) i własną Iskrę; grafika jest na razie zastępcza, a liczby nie są jeszcze zrównoważone. Przy stole mogą siedzieć dowolne dwie do czterech frakcji w celach Kontrola, Podbój i Relikt.
- Nowa frakcja w rywalizacji (wersja robocza): Królestwo Umarłych, baśniowe kurhany we mgle. Ich Wieczna Warta podnosi poległych pomocników z powrotem na arenę (bohaterowie nie wstają), a jednostki osłabiają wrogów, ignorują pancerz i wysysają manę bohaterom. Mają bohaterów, jednostki, budynki osady (Kurhan Wiecznej Warty, Ossuarium, Dzwonnica Zaduszna) i własną Iskrę, która chroni przed trucizną, klątwami i spowolnieniami; grafika jest na razie zastępcza, a liczby nie są jeszcze zrównoważone. Gra w celach Kontrola, Podbój i Relikt.
- Dzikie Stada: Ostoja Wędrówek ma wreszcie przycisk w oknie osady (kliknij budynek, wybierz osadę, do której przenosi się bohater).
- Nowa frakcja w rywalizacji (wersja robocza): Żelazne Klany, krasnoludy z gór, mechanizmy z brązu i opancerzone niedźwiedzie. Stoją w szyku, a jednostka obok sojuszników dostaje mniej obrażeń (Mur Tarcz); w Runicznej Kuźni kują trwałe runy (+1 A, +1 Ż albo pancerz) na swoich pomocnikach, a runa zostaje przy jednostce nawet po jej śmierci. Mają bohaterów, jednostki, budynki osady (Sala Tarcz, Runiczna Kuźnia, Głęboka Sztolnia) i własną Iskrę (pancerz dla wszystkich); grafika jest na razie zastępcza, a liczby nie są jeszcze zrównoważone. Gra w celach Kontrola, Podbój i Relikt.
- Nowa frakcja w rywalizacji (wersja robocza): Dwór Wiecznego Szronu, lodowy dwór Marzanny, Pani Zimy. Każdy cios jednostki Dworu nakłada szron, a przy progu cel zamarza i traci aktywację (Pałac Szronu ulepsza ten efekt); do tego lodowe ściany, porywanie wrogów i spowolnienia. Mają bohaterów (z Rysiem Śnieżnym), jednostki (z Mamutem Wiecznej Zimy), budynki osady (Pałac Szronu, Kryształowa Grota, Wieża Zamieci) i własną Iskrę, przez którą wrogowie zaczynają bitwę ze szronem; grafika jest na razie zastępcza, a liczby nie są jeszcze zrównoważone. Gra się nimi tylko w rywalizacji (Kontrola, Podbój, Relikt), nie w koopie ani online.
- Dwór Wiecznego Szronu: dowódca-łowca nazywa się teraz Tropicielka Mroźnych Puszcz (dawniej Łowczyni z Gronostajem), a jej specjalność Oko Tropicielki.

## 2.17.1 — 2026-11-18

- Własne ustawienia: poziom mechanik (Bez osad, Osady i złoto i dalsze) da się wreszcie wybrać; wcześniej przycisk wracał na „Bez rozwoju”.
- Kreator nowej gry nie wspomina już o wersji cyfrowej w podpisie kroku („Krok 2 z 5”); wersję planszową nadal widać.
## 2.17.0 — 2026-11-18

- Imperium: kafelki z Odłamkami Pierwotnej Iskry są na początku zakryte jak wszystkie inne (poza Drzewem i polami startowymi); Odłamek widać dopiero po odkryciu pola.
## 2.16.0 — 2026-11-18

- Mantykora Zmierzchu i Srebrna Wilczyca mają własne dźwięki ataku i śmierci.
- Wprowadzenie: polskie slajdy 08–11 pokazują nowe menu (kroki, siedem poziomów, cele z Podbojem i Relikt), a slajd o online mówi o ośmiu graczach; obrazy slajdów odświeżone z aktualnej gry.
## 2.15.1 — 2026-11-18

- Poprawka wydania 2.15.0: angielskie tłumaczenie wpisu o dopisanych tłumaczeniach w historii zmian.

## 2.15.0 — 2026-11-18

- Angielska wersja gry: dopisane brakujące tłumaczenia (nowi czwarci bohaterowie i ich zdolności, siedliska Gniazdo Feniksa i Jaskinia Zagłady, podpisy w drzewku Rady Osady i w koszarach, komunikat o Eliksirze Odrodzenia).
- Nowi czwarci bohaterowie przy 7–8 graczach: Srebrna Wilczyca (Przymierze, Wilcza Rodzina: +1 A na cel sąsiadujący z jej sojusznikiem) i Mantykora Zmierzchu (Horda, Jadowity Kolec: trafiony wróg traci Ż przez dwie aktywacje), z ilustracją karty, portretem i animacjami. Dzielna Kaczka zostaje sekretnym bohaterem, a Wódz Hordy dowódcą z karczmy.
- Angielska wersja gry pokazuje angielską okładkę z logo oraz angielskie obrazy we wprowadzeniu (cel, wędrówka, bitwa, tryby, menu, poziomy, cele, pokój online, arena).

## 2.14.0 — 2026-11-18

- Nowe ikony celów „Punkty kontrolne” (trzy kopce ze sztandarami i złotymi promieniami między nimi) i „Boss” (czarny smok na stosie złota) w kreatorze: malowane medale w stylu pozostałych ikon celów.
- Menu: pierwsza strona ma po jednym dużym przycisku w rzędzie z większymi ikonami, strona trybów układa się po trzy i dwa przyciski, a na stronach poziomu złożoności i celu gry nic nie jest zaznaczone na starcie. Opisy kształtów i wielkości mapy pokazują się tylko po kliknięciu prawym przyciskiem (na telefonie po przytrzymaniu), nie po zwykłym kliknięciu.
- Nowy układ menu: po „Nowa gra” wybierasz tryb (Rywalizacja, Kooperacja, Arena, Kampania albo Ekspedycja), potem „Ten komputer” albo „Przez internet”, a dalej poziom złożoności, cel, mapę i graczy. Znika ekran wyboru wersji: wersję planszową uruchomisz małym linkiem „Wersja planszowa” na pierwszej stronie menu. Wielkość mapy wybierasz teraz razem z kształtem mapy, a Arena nie pyta już o poziom złożoności.
- Wyjście z bitwy Ekspedycji nie daje już darmowej powtórki: zwykła wyprawa zachowuje bitwę w stanie, w jakim ją zostawiłeś, a na stronie wyprawy jest przycisk „Wróć do bitwy”. Wyjście z bitwy wyprawy dnia kończy ją, a liczą się etapy przebyte do tej pory. Okno wyjścia mówi, co się stanie.
- Zapisy Kampanii i Ekspedycji: scenariusz kampanii zapiszesz i wczytasz jak każdą partię, a lista „Zapisane gry” podpisuje go („Kampania: Pierwsza dolina”). Wyprawa w toku ma na liście wpis „Ekspedycja w toku” z przyciskiem „Wznów”. W bitwie Ekspedycji nie ma ręcznego zapisu, bo wyprawa ma jedno życie i sama zapisuje się między bitwami.

## 2.13.0 — 2026-11-18

- Nowe ikony złota, drewna, rudy i Gwiezdnego Pyłu: malowane w stylu reszty gry, bez okrągłego medalu i konturu, każda z własną sylwetką (stos monet, związane kłody, szara skała, fioletowy pył).

- Rada Osady: większa czcionka w kafelkach budynków i dużo większe ikony cen (z liczbą obok); Pierwotna Iskra stoi w wolnym rogu drzewa, więc całe drzewko może być większe. Poprawiony róg szyny przy parach „lub” (znikła wystająca kreska pod zaokrągleniem).

- Ikona gry w karcie przeglądarki i w zainstalowanej aplikacji jest większa (logo wypełnia całą szerokość, bez pustych pasów po bokach) i ma przezroczyste tło.

- Ikony Życia, Ataku i Szybkości mają kolor otaczającego tekstu (jasny w jasnym, ciemny w ciemnym, kolorowy w kolorowym), a nie zawsze czarny.

- Rada Osady, drzewko: układ jak drzewo rodzinne. Budynek stoi obok swoich dzieci, a rodzic na środku ich rzędu; linie rozgałęziają się z jednej szyny, a pary „lub” (siedliska) łączą się nawiasem na wejściu i jedną wspólną szyną na wyjściu, zamiast czterech krzyżujących się linii. Linie nigdzie na siebie nie nachodzą, w obu frakcjach.

- Podpowiedzi po najechaniu myszą (cena, zdolność, skrót klawiszowy, powód zablokowanego przycisku) pokazują się w pergaminowej dymce w stylu gry, a nie w szarym okienku przeglądarki.

- Eliksir Odrodzenia: każdy bohater może wstać dzięki niemu tylko raz na partię (na mapie i w bitwie); pomocników limit nie dotyczy.

- Jeżozwierz i Gargulec: opis Kolców brzmi „każdy, kto zaatakuje go wręcz, traci 3 Ż” (z ikoną życia) zamiast „dostaje 3 obrażenia”.

- Koszary: karty po lewej są większe (poziom 1 stoi w jednej kolumnie, gdy okno jest dość wysokie), animowana jednostka po prawej jest większa i gra pętlę „około 3 sekundy ruchu, chwila bez ruchu, atak, chwila odpoczynku”, a pod dużą kartą jest przycisk rekrutacji albo budowy siedliska.


- Rada Osady, kolory: wybudowany budynek, który ma jeszcze wyższy poziom, jest zawsze turkusowy (brakujące surowce pokazuje czerwona cena); beż oznacza budynek w pełni rozbudowany, a pomarańcz nowy budynek, na który brakuje surowców. Linie drzewka: każdy budynek-rodzic ma własny tor w szczelinie między kolumnami, więc linie różnych budynków biegną równolegle i nie nakładają się (np. Legowisko Jeżozwierzy nie wygląda już, jakby wymagało Targu i Skarbca).

- Złoto, surowce i statystyki są wszędzie ikonami, a nie słowami: zamiast „3 zł”, „2 drewna”, „+1 A”, „Życie 5 · Atak 4” widać liczbę z ikoną. Dotyczy dziennika, podpowiedzi, samouczka, okna osady (ceny na przyciskach, opisy budynków), chatek, Zasad i instrukcji w grze.

## 2.12.0 — 2026-11-18

- Telefon, arena walki: widać całą arenę, także dolny rząd heksów; przyciski + i − przybliżają ją (po przybliżeniu arenę przewijasz palcem). Czarne pasy po bokach znikły: tło areny jest rozmytym, przyciemnionym obrazem tej samej areny, a obraz areny łagodnie zanika na brzegach zamiast powielonej kopii.
- Telefon, ramki: ozdobniki w rogach dolnych pasków nie zasłaniają już pierwszych i ostatnich słów.
- Telefon, bitwa: przyciski „Magia” i „Skarby” są sporo mniejsze i leżą niżej, tuż nad dolnym paskiem; gdy otwierasz księgę czarów albo plecak skarbów, dolny pasek się chowa, a księga i plecak mieszczą się w całości na niskim ekranie.
- Telefon poziomo: ekran wyboru pomocników mieści się na niskim ekranie (karty się zmniejszają, przycisk „Do bitwy!” jest widoczny).
- Skrzynia: przycisk wyboru złota pokazuje „3” z ikoną złota zamiast „3 zł”.
- Telefon, mapa świata: przyciski + i − oraz ikona „Skarby” są mniejsze; dolny pasek z opisem ostatnio dotkniętego pola zniknął (opis pola zostaje w panelu bohatera); szczegóły bohatera (imię obok portretu, mana, gracz i ruch pod spodem na całą szerokość) nie rozjeżdżają się już w wąskim panelu.
- Figurki 3D (arena walki i mapa świata) są tylko w wydaniu planszowym; wydanie cyfrowe zostaje przy swoich animowanych jednostkach i portretach, a przełącznik „Figurki 3D” w Opcjach pokazuje się tylko w planszowym.
- Telefon: ikony pełnego ekranu i muzyki w prawym górnym rogu są dużo mniejsze i bez tła oraz obwódek (jasny znak z cieniem, czytelny na każdym obrazie).
- Telefon, menu główne: sekcja „Twoje partie” stoi nad linkami „Wersja” i „Autorzy”.

## 2.11.0 — 2026-11-18

- Czary w bitwie: gdy celujesz czarem (Magiczny Pocisk, Kula Ognia, Grom, Leczenie), nad wrogiem albo sojusznikiem widać wynik czaru (np. „−18 → 22 Ż”, „pokona”, „+3 → 10 Ż”), a nie obrażenia zwykłego ataku aktywnej jednostki. Czary nie liczą pancerza, więc liczba jest dokładnie tą, którą czar zdejmie.
- Wielki skarbiec ma własny, większy obraz w osadzie: to ten sam skarbiec co zwykły (Przymierze: złota kopuła i zielone sztandary, Horda: czarna warownia z lawą), ale wyższy i bogatszy, z większą górą złota i skrzyń.
- Rada Osady: budynek, który stoi i który stać cię ulepszyć (np. Targ na Duży targ), ma turkusową ramkę, strzałkę ▲ z nazwą ulepszenia i jego ceną; w legendzie jest „można ulepszyć”. Beżowy to wybudowany, którego nie stać cię jeszcze ulepszyć albo który jest na najwyższym poziomie.
- Rada Osady: zablokowane budynki mają zwykłą, ciągłą ramkę, ikony surowców w cenach są większe i czytelne, a Pierwotna Iskra stoi osobno w prawym górnym rogu drzewka, niepołączona z niczym. Kliknięte siedlisko pokazuje własną nazwę, opis („Umożliwia wykupienie Sowy Świtu jako pomocnika.”), kartę jednostki, cenę i przycisk „Zbuduj”. Dolny panel z opisem jest mały, ciemny, w złotej ramce z narożnikami, a zamiast „Wyjdź z osady” jest tylko przycisk powrotu do osady: ikona wyjścia obrócona strzałką w lewo.
- Skarbiec można ulepszyć: Wielki skarbiec (6 zł, 2 rudy i 1 Pył) przynosi +2 zł na rundę zamiast +1 zł.
- Koszary: karty jednostek są większe (rosną razem z oknem), po prawej stronie widać kartę wybranej jednostki i jej animację, w której ruch i atak następują po sobie w pętli, a jednostka ma na niej swój prawdziwy rozmiar z pola bitwy (smok jest większy od druida).
- Koszary to pełnoekranowy ekran: karty jednostek ustawione według poziomów (od 1 do 6, oba siedliska każdego poziomu obok siebie), pod każdą karta jej stan i przycisk (rekrutuj, zbuduj siedlisko, w drużynie, wykluczone), a po wybraniu karty widać animowaną jednostkę z jej życiem, atakiem, szybkością i zdolnością.
- Ekran osady: dolny pasek ma ozdobną złotą ramkę ze wszystkich stron (grafika zamiast CSS), a „Wyjdź z osady” to okrągła ikona z drzwiami i strzałką. Wstążki z nazwami (np. nazwa osady) są nowe: malowany jedwab ze złotym haftem, w kolorze frakcji (Przymierze zielony, Horda czerwony, neutralni niebieski, fioletowy czeka na kolejne frakcje).
- Drzewko Rady Osady przebudowane: linie proste z zaokrąglonymi zgięciami pod kątem prostym zamiast strzałek, kolory stanów (beżowy wybudowany, zielony do zbudowania, bursztynowy brak surowców, szary brak budynku, czerwony zablokowany), koszty jako liczby z ikonami, podgląd tego, jak budynek będzie wyglądał, oba siedliska każdego poziomu obok siebie ze znaczkiem „lub”, a Pierwotna Iskra jest w drzewku od początku (tu ją kupujesz). Siedliska stworzeń mają własne grafiki budynków i stoją w krajobrazie osady. Jednostka 6 poziomu ma teraz swoje siedlisko (Gniazdo Feniksa, Jaskinia Zagłady: 6 zł, 3 rudy, 2 pyły, po siedlisku 5 poziomu); Iskra pojawia się w krajobrazie dopiero po wzniesieniu.
- Okna w osadzie (targ, szpital, kuźnia i inne) mają ozdobną złotą ramkę z narożnikami zamiast beżowej z brązową obwódką, krzyżyk w rogu i zamykają się też kliknięciem poza oknem. Przyciski wymiany, sprzedaży i budowy siedlisk mają złotą obwódkę i niebieski gradient zamiast szarego tła z czarną ramką.
- Ekran osady przebudowany na wzór Heroes III: wybudowane budynki stoją w krajobrazie jak jego część (różnej wielkości, na swoich miejscach, bez podpisów i ramek), po najechaniu świeci złota poświata wzdłuż ich sylwetki, a niewybudowanych nie widać. Wybudowane siedliska stworzeń też stoją w krajobrazie. Budować i rozbudowywać można tylko w Radzie Osady. Kliknięcie koszar i Rady otwiera osobny ekran, a pozostałych budynków okno. Dolna część ekranu to jeden ozdobny pasek przy krawędzi z garnizonem, bohaterem, złotem i opisem budynku pod myszką; okno osady mieści się już w ekranie, więc „Wyjdź z osady” zawsze widać.
- Instrukcja gry komputerowej ma pełne tłumaczenie na angielski: przy angielskim języku gry „Zasady i karty” → „Instrukcja” pokazuje angielski tekst z tym samym spisem treści i wyszukiwarką; nazwy poziomów, jednostek i budynków są takie same jak w grze.
- Poziomy złożoności są numerowane cyframi rzymskimi (Spacer I … Imperium VII) wszędzie: w nazwach poziomów, oknie zasad, podpowiedziach „Własnych ustawień”, dzienniku, instrukcji i na liście stołów online.
- Kreator: poziomy złożoności zamiast „Poziom 0…6” w opisie mają ozdobną cyfrę rzymską w rogu karty (Spacer I, Przygoda II, … Imperium VII), a „Własne ustawienia” znak zapytania. Wszystkie odznaki są tej samej wielkości i okrągłe (także „VII”).
- Nowa instrukcja gry komputerowej w „Zasady i karty” → „Instrukcja”: opisuje wszystkie poziomy (od Spaceru do Imperium), tryby, cele, kampanię, Ekspedycję i grę online. Ma spis treści z linkami do rozdziałów i wyszukiwarkę po słowach kluczowych (pomija polskie litery i końcówki). Instrukcja planszówki do druku zostaje dostępna na dole strony. Na razie tylko po polsku.
- Kreator: przyciski liczby graczy mają większe cyfry w tych samych kolorach co kody wielkości mapy (S, M, L).
- Kreator: przyciski wielkości mapy mają jednakowy rozmiar, a „Bardzo duża” mieści się w jednej linii.
- Poziom trudności „Bardzo trudny” ma nową ikonę (głowa smoka z przodu).
- Wybór poziomu gry: nowa ikona „Księstwa” (dwór z młynem, tartakiem, wozem z rudą i katapultą).
- Wybór poziomu gry: ikony „Królestwo” i „Imperium” nie pokazują już kawałków sąsiednich ikon na brzegach.
- Menu główne: nowe ikony przycisków „Nowa gra”, „Kampania”, „Ekspedycja” i „Wczytaj grę”; przyciski mają jednakowy rozmiar i stoją po dwa w rzędzie.
- Angielska wersja gry ma własne logo: „Gleamroot: Wardens of the Crystal Tree” (ekran startowy, menu, kreator i ekran online).
- Przyciski zmiany języka to same flagi, bez beżowego tła i ramki.

## 2.10.0 — 2026-11-17

- Balans poziomów 4–6, trudność Trudny: komputer jest silniejszy na krótkich mapach (tam gracz wygrywał za łatwo), a w rywalizacji na średnich i długich mapach nieco słabszy (tam wygrywał za rzadko).

- Rywalizacja dla 7 i 8 graczy (po czterech na stronę): każda frakcja dostaje czwartego bohatera (Przymierze: Dzielna Kaczka, Horda: Wódz Hordy). Stoły na 7–8 graczy są dostępne na poziomach do Księstwa (na poziomach z karczmą ci bohaterowie są dowódcami do wynajęcia), także online.

- Ekspedycja (nowa karta w menu nowej gry): osiem bitew na arenie 6 na 6 pod rząd, jedno życie. Po każdej wygranej wybierasz jedną z trzech relikwii (więcej many, dodatkowy czar, dodatkowy artefakt), a komputer rośnie w siłę z etapu na etap; na końcu czeka Czarny Smok. Wyprawa zapisuje się sama, profil (ukończone wyprawy, najlepszy wynik) odblokowuje kolejnych bohaterów, a „Wyprawa dnia” ma ten sam przebieg dla wszystkich i ranking dla zalogowanych.

- Aplikacja (PWA): grę można zainstalować z przeglądarki (Opcje → „Zainstaluj grę”; na iPhonie: Safari → „Udostępnij” → „Dodaj do ekranu początkowego”), otwiera się na pełnym ekranie, a po pierwszej wizycie działa także bez internetu przeciw komputerowi. Nowe wydanie gry podmienia starą kopię samo.

- Arena 6 na 6 działa też online: opcja „Wielkość bitwy” w kreatorze stołu online, napis „Arena 6 na 6” w pokoju i osobny ranking (zakładki pod tabelą rankingu).

## 2.9.0 — 2026-11-17

- Telefon: kreator przechodzi dalej po wyborze celu i mapy, nowa strona zawsze zaczyna się od góry, przyciski „Wstecz” i „Dalej” oraz przyciski poziomów mają równe rozmiary. Po rozpoczęciu gry na telefonie poziomo pasek i panel boczne są mniejsze, więc mapa i arena mają więcej miejsca.

- Kampania „Powrót Światła”: cztery scenariusze Przymierza Świtu na ręcznie rysowanych mapach, z fabułą, wskazówkami i odblokowywaniem kolejnych (karta „Kampania” w menu nowej gry).

- Gra mówi po angielsku i po polsku. Język wybiera się klikając flagę w prawym górnym rogu ekranu startowego i menu (albo w Opcjach, także w trakcie gry); na początku jest taki, jak w przeglądarce, a wybór gra zapamiętuje.

- Telefon: opisy, które na komputerze widać po najechaniu myszą (mana, punkty ruchu, dochód, pola mapy), pokazują się po dotknięciu. Przyciski na dolnym pasku, lista osad i plecak bohatera mają 44 px.

- Osada wygląda jak miasto z Heroes III: budynki stoją tarasami wokół Rady Osady, a bohater, który jest w osadzie, ma w niej swój portret. Samouczek i instrukcja opisują okno osady i drzewko budynków.

- Imperium: Koszary stoją w każdej osadzie od początku, a siedliska jednostek wiszą w drzewku pod Koszarami jedno za drugim (siedlisko wyższego poziomu wymaga niższego; wybór jednej jednostki wyklucza drugą).

- Poziom Imperium: zamiast drzewek frakcji każda frakcja ma własne budynki. Przymierze: Kapliczka Świtu (Blask Świtu, 4 poziomy), Szkółka Drzewa (drewno) i Krąg Gaju (pełna mana). Horda: Jama Krwi (Żądza Krwi, 4 poziomy), Szabrownia (złoto z łupów) i Wilcze Legowisko (+1 ruch). Bez Kapliczki lub Jamy frakcja nie ma swojej mechaniki. Wszystko widać w drzewku pod Radą Osady.

- Arena: w pełnej 6 na 6 sam wybierasz dwa czary dla bohatera (z sześciu). Łatwy komputer jest trochę mocniejszy w 6 na 6, a na poziomie Bardzo trudny w szybkiej arenie 3 na 3 dobiera o jeden skarb więcej.

- Budynki w osadzie: koniec z limitem „jeden budynek na rundę” na wszystkich poziomach gry. Budować można tyle, na ile starcza złota i surowców.

- Na telefonie trzymanym poziomo dolny pasek mapy nie gubi już przycisków „Opcje” i „Zgłoś błąd” (zawija się do drugiego rzędu), a przyciski muzyki, pełnego ekranu i przybliżania mapy mają 44 px, tyle co palec.

- Rada Osady ma własne obrazy: altana z liści i kryształu u Przymierza, warowna sala wojenna z paleniskiem u Hordy.

- Osada otwiera się na cały ekran. Rada Osady na krajobrazie pokazuje drzewko budynków: co jest wybudowane, co można kupić, co jest za drogie i co czeka na inny budynek (z liniami zależności).

- Budynki osady tworzą drzewo: Kuźnia, Fosa i Mury oraz Szpital wymagają najpierw Koszar, Wieża maga Szpitala, a Karczma Targu (przycisk pokazuje, czego brakuje).

- Statystyki i punkty: pełna arena 6 na 6 liczy się osobno od szybkiej 3 na 3 (własny wiersz w tabeli) i daje o połowę więcej punktów za wygraną.

- Arena 6 na 6, poziom Bardzo trudny: komputer gra bez błędów, a jego bohater ma więcej many, jeden czar więcej i dwa dodatkowe artefakty (wygrane gracza w symulacjach ok. 24%).

- Arena „6 na 6 (pełna)” (kreator, tryb Arena, gra bez sieci): każda strona wybiera bohatera i pięciu pomocników z puli ośmiu, bohater bierze artefakt do wyboru z trzech i dostaje dwa czary z kręgów I–II.

- Nowe ozdobniki okien: złote narożniki ramek z szafirem, Księga czarów jako otwarta księga ze skórzaną okładką i dwiema stronami, okno skarbów jako otwarta skrzynia z czerwonym aksamitem.

- Okno „Zasady i karty” jest aktualne: w Jednostkach są pomocnicy z rekrutacji, dowódcy z karczmy i legendarne jednostki poziomów 3–6, w Artefaktach zestawy z premiami, a Lokacje na mapie mają osadę, kopalnie, chatkę, młyn, studnię, składnicę, mury i Odłamek Iskry z informacją, od którego poziomu występują.

- Okno osady: garnizon jest stale widoczny (nie dopiero pod murami): trzy miejsca na jednostki, krótka zasada (broni osady pod nieobecność bohatera, wróg musi go pokonać, w bitwie dowodzi nim właściciel) i przyciski „Zostaw w garnizonie” / „Zabierz do drużyny”.

- Mapa: dwuklik (na telefonie dwa szybkie dotknięcia) na własną osadę otwiera jej okno, także gdy bohater stoi gdzie indziej; pojedynczy klik zaznacza pole i po chwili rusza bohatera jak dotąd.

- Lista osad w panelu bocznym mapy nie ma już beżowego tła: w każdym wierszu miniaturka osady (inna dla Przymierza i Hordy), nazwa i liczba jednostek garnizonu.

- Nowe ikony poziomów Wyprawa, Osada i Księstwo w kreatorze nowej gry (malowane medale w stylu pozostałych) oraz nowe ikony i animacje czarów Grom, Klątwa, Tarcza, Natchnienie i Przyspieszenie.

- Własne ustawienia: ekran pojawia się od razu po wyborze karty (przed trybem) i ma pięć sekcji: poziomy i mechaniki (osady, surowce, magia, Relikt), bohater (ruch 2–5), bitwa, limit rund bitwy oraz horda i skarby; ustawienia zależne od trybu (dodatkowy bohater Hordy) są na stronie graczy. Gry na własnych ustawieniach nie dają punktów rankingu.

- Kreator nowej gry: wszystkie sekcje (liczba graczy, wielkość mapy, trudność, a także ustawienia własne) mają ten sam układ: duży tytuł i pod nim przyciski wyśrodkowane w jednej linii, bez nachodzenia na siebie.

- Magia: trzy kręgi czarów. Nowa „Arcywieża maga” (trzecie ulepszenie wieży, 11 zł + 4 rudy + 4 Pyły) uczy czarów trzeciego kręgu: Grom, Klątwa, Tarcza i Natchnienie; w pierwszym kręgu pojawia się Przyspieszenie (+2 ruchu na mapie). Komputer też ich używa.

- Bardzo trudny: komputer nie ma już więcej Życia jednostek; zamiast tego zaczyna z dodatkowymi surowcami (3 drewna, 3 rudy, 2 Pyłu) i dwoma artefaktami dla głównego bohatera, nadal z większymi dochodami i 2 skarbami więcej.

- Obrona osady: garnizon bez bohatera prowadzi w bitwie gracz-właściciel (wybór jednostek, rozstawienie i ruchy), a nie komputer; przy kilku graczach tej strony ten, którego bohater ruszał się ostatnio (człowiek przed botem).

- Relikt: Pierwotną Iskrę może wznieść tylko bohater, który sam niesie wszystkie Odłamki i stoi we własnej osadzie. Odłamki można przekazać sojusznikowi na tym samym lub sąsiednim polu (przycisk „Przekaż Odłamki” w panelu bohatera); komputer też je zbiera u jednego bohatera.

- Punkty rankingu za wygraną na poziomie Bardzo trudnym to 1,5 razy punkty za tę samą grę na Trudnym (na arenie 5 zamiast 4).

- Gdy w celu Kontrola, Podbój lub Relikt upłynie limit rund i żadna strona nie ma przewagi (remis), gra kończy się remisem zamiast wygraną Hordy; to samo w celach Boss i Artefakt w PvP (w koopie nadal przegrywacie, gdy upłynie limit rund); w grze o kryształy limit rund nadal wygrywa Horda.

- Komputer używa Zwoju Teleportacji: skacze na pomoc sojusznikowi przyciśniętemu przez silniejszego lub kilku wrogów, a gdy nikt nie jest w zasięgu, skraca sobie drogę do przeciwnika.

- Dolny pasek złota i surowców (drewno, ruda, Pył) nie ma już tła ani ramki, a ikony i liczby są dużo większe.

- Strona `?sprity` pokazuje wszystkie animacje jednostek (chód, lot, atak, trafienie, śmierć, odrodzenie) w pętli, w rozmiarze z areny, z linią stóp i możliwością zwolnienia; przydatna do oceny klipów bez rozgrywania bitwy.

- Mapa przygody: kapliczki, obozy najemników, skrzynie, kopalnie (złota, rudy, Pyłu), tartak, chatki, młyny, studnie, składy i Odłamki Iskry mają własne kafelki z unikalnymi grafikami zamiast okrągłych ikon na polu.

- Właściciela kopalni lub osady pokazuje duży herb jego frakcji (ten sam co na karcie bohatera); obiekt bez właściciela nie ma żadnego znaku.

- Bitwa: przyciski „Magia” i „Skarby” mają ten sam rozmiar, obwódkę i kolory; „Magia” ma malowaną księgę czarów zamiast różdżki. „Magia” otwiera duże okno w stylu księgi czarów (ikony, nazwy, koszt i opis czarów), a „Skarby” okno w stylu drewnianej skrzyni (to samo okno jest teraz na mapie).

- Mapa: w panelu bocznym jest rząd „Drugi bohater”: klik w jego portret otwiera jego kartę.

- Nowe ikony poziomów trudności (królik, wilk, niedźwiedź, smok): rysunki od autora zamiast prostych sylwetek.

## 2.8.0 — 2026-11-16

- Okno osady (poziom Imperium): każde siedlisko jednostki ma własną ikonę, a trzy stopnie drzewka frakcji (Przymierza i Hordy) mają ikony.

- Srebrny Lis, Driada Łuczniczka, Biały Jeleń i Sowa Świtu mają prawdziwe animacje; Wódz Hordy dostał animację ataku.

- Behemot Zagłady, Feniks Świtu, Goblin Procarz, Troll Jaskiniowy, Gargulec i Wiwerna Cienia mają prawdziwe animacje (chód lub lot, atak, trafienie, śmierć).

- Ramki okien mają nowe, proste narożniki (złoty łuk z niebieskim kryształkiem) dopasowane do ramki.

- Okładka (menu gry i wydruk): bez starego napisu u góry, z aktualnym logo Gleamroot.

- Oblężenie: mur, brama i wieżyczki mają teraz wygląd frakcji obrońcy: biały marmur ze złotem i zielenią u Przymierza, czarne żelazo z kolcami i czerwonymi sztandarami u Hordy.

- Troll Jaskiniowy ma animację ataku, a Driada Łuczniczka i Feniks Świtu animację trafienia (z łukiem w ręce). Odrodzenie Feniksa z popiołów gra teraz własny klip na arenie.

- Efekty świetlne: czary bitewne (Magiczny Pocisk, Leczenie, Spowolnienie, Kamienna Skóra, Kula Ognia, Przyspieszenie), uderzenia katapulty i fosa w oblężeniu, odrodzenie Feniksa oraz na mapie czary Wizja i Wrota, podniesienie Odłamka i wzniesienie Pierwotnej Iskry mają teraz własne animowane efekty.

- Dowódcy poziomu 5 (Łowczyni Gaju, Mędrzec Gaju, Kapitan Kuszników, Szaman Cieni) mają prawdziwe animacje chodu, ataku, trafienia i śmierci.

- Ranking: wygrana na poziomie Królestwo liczy się z mnożnikiem 1,45, a na poziomie Imperium 1,55 (Księstwo 1,35), bo na wyższych poziomach jest więcej do rozegrania.

- Poziom trudności wybiera się teraz w każdym trybie, także w rywalizacji (Trudny i Bardzo trudny: komputerowi przeciwnicy ze skarbami, większym Życiem i dochodami) i na arenie; w grze online też (stół może mieć Bardzo trudny).

- Nowy poziom trudności „Bardzo trudny”: jak Trudny, ale komputer ma przewagę: jednostki o 20% więcej Życia, o 2 losowe skarby więcej na start i o połowę większe dochody (poziomy z osadami). W kooperacji (Horda) i przy stole z botami; na arenie komputer ma o 20% więcej Życia. Poziom Trudny jest teraz dostępny także w rywalizacji.

- Wybór trudności: ikony poziomów (królik, wilk, niedźwiedź) są teraz jednokolorowymi rysunkami wektorowymi, większymi, nad nazwą poziomu (jak litery S, M przy wyborze mapy). Poziom Trudny ma niedźwiedzia zamiast smoka.

- Arena: czary rzuca się teraz z okna „Magia” (fioletowa ikona różdżki obok „Skarbów” w prawym dolnym rogu; pokazuje manę). W oknie widać wszystkie czary bohatera, a te, na które brakuje many, są wyszarzone.
- Arena: przy wyborze celu czaru znika zasięg ruchu i ataku jednostki; możliwe cele mają fioletową obwódkę, a nad nimi kursor zmienia się w różdżkę. Esc anuluje wybór czaru.

- Targ (poziom Księstwo i wyżej): można wymienić 1 surowiec na 1 inny jednym kliknięciem (sprzedaż i kupno po cenach targu, widać dopłatę w złocie). Sprzedaż surowców za złoto i kupno zostają jak były.

- Mapa przygody: kopalnia, tartak i źródło Pyłu przejęte przez frakcję mają przy ikonie jej chorągiewkę (zieloną dla Przymierza, czerwoną dla Hordy). W oknie dochodu kopalnie mają nazwę i „pole” zamiast samych współrzędnych.

- Mapa przygody: gdy bohater weźmie złoto lub surowce (młyn, składnica, skrzynia, chatka, łup), nad jego polem unosi się napis z ikoną, np. „+2 zł”, i gra dźwięk monet.

- Mapa przygody: prawy przycisk myszy na polu z osadą, kopalnią, tartakiem, młynem, składnicą, studnią, chatką albo Odłamkiem pokazuje teraz także ten obiekt (nazwę, co daje i do kogo należy), a nie tylko typ pola i koszt ruchu.

- Prawy przycisk myszy (albo długie przytrzymanie na telefonie) na artefakcie w oknie „Wyposażenie i plecak” i na lalce wyposażenia pokazuje okienko z jego opisem: nazwa, miejsce, rzadkość, tekst i premia zestawu.

- Arena: podczas bitwy nie widać już paska ze złotem i surowcami na dole ekranu (nie jest tam potrzebny); na mapie przygody pasek zostaje.

- Arena: podświetlony zasięg (po przytrzymaniu Ctrl) uwzględnia teraz także ogon jednostek dwupolowych (smoków, niedźwiedzia…), więc pokazuje wszystkie pola, które naprawdę może zaatakować.

- Rycerz Świtu i Wódz Hordy mają prawdziwe animacje (Wódz bez ataku; chód, trafienie, śmierć), a zdolność Odrodzenie z Popiołów Feniksa własną ikonę.

- Dowódcy, jednostki legendarne i alternatywne z poziomów 5–6 mają własne dźwięki ataku i śmierci (16 jednostek, 32 nagrania).

- Samouczek ma kroki dla poziomów Królestwo (dowódca, czary) i Imperium (Odłamki, drzewko frakcji, siedliska).

- Dowódcy, jednostki legendarne i alternatywne (16 jednostek poziomów 5–6) stoją na arenie jako malowane postacie zamiast żetonów z portretem. Na razie bez animacji: postać przesuwa się, cios trafia od razu.

- Poziomy 4–6: nowe dźwięki (katapulta, strzał wieżyczki, fosa, podniesienie Odłamka, wzniesienie Pierwotnej Iskry, Wrota, najem dowódcy), własne karty w kreatorze dla Podboju, Reliktu, Królestwa i Imperium, ikony mechanik frakcji, garnizonu i siedlisk, obrazek rozbudowanej wieży maga oraz pełne ilustracje Feniksa Świtu i Behemota Zagłady.

- Imperium: **dwie jednostki na każdym z poziomów 2–5 i siedliska**. Frakcja wybiera, którą jednostkę danego poziomu chce mieć, budując jej siedlisko w koszarach; drugie siedlisko tego poziomu jest wtedy wykluczone do końca gry. Osiem nowych jednostek: Srebrny Lis, Sowa Świtu, Driada Łuczniczka i Biały Jeleń u Przymierza; Goblin Procarz, Gargulec, Troll Jaskiniowy i Wiwerna Cienia u Hordy. Komputer też wybiera siedliska.

- Imperium: **mechaniki frakcji, drzewko frakcji i legendarne jednostki**. Przymierze ma Blask Świtu (co rundę bitwy leczy najciężej ranną jednostkę), Horda Żądzę Krwi (po śmierci wroga wszystkie jej jednostki biją mocniej). Obie mechaniki rozwija trzystopniowe drzewko frakcji kupowane w osadzie za złoto i Gwiezdny Pył. W rozbudowanych koszarach czeka jedna legendarna jednostka: Feniks Świtu (odradza się raz na bitwę) albo Behemot Zagłady (trafia dwóch wrogów naraz).

- Nowy poziom 6 **„Imperium”** (początek): **Odłamki Pierwotnej Iskry** i cel **Relikt**. Odłamki leżą na mapie, bohater zabiera je wejściem na pole, a zwycięzca bitwy bohaterów przejmuje Odłamki pokonanego. Frakcja z kompletem Odłamków wznosi w swojej osadzie Sanktuarium (Przymierze: +2 Życia dla wszystkich jednostek) albo Czarną Kuźnię (Horda: +1 Ataku). W celu „Relikt” ten budynek wygrywa grę. Komputer zbiera Odłamki, poluje na niosących i buduje.

- Królestwo: **typy bohaterów, specjalności i rozgałęzienia umiejętności**. Wojownik zyskuje Życie z każdym poziomem, łowca Atak co dwa poziomy, mędrzec manę i moc czarów. Każdy bohater ma własną specjalność (np. dodatkowy ruch, złoto za wygrane bitwy, mocniejsze czary). Moc, Hart, Lekkość i Dowódcę można dokończyć na dwa sposoby: przy trzecim stopniu pojawia się dodatkowa karta rozgałęzienia. Poziomy 1–4 bez zmian.

- Królestwo: **magia**. Bohaterowie mają manę i rzucają czary: w bitwie jeden na aktywację (Magiczny Pocisk, Leczenie, Spowolnienie, Kamienna Skóra, Kula Ognia, Zryw), na mapie Wizję i Wrota do własnej osady. Czarów uczy nowy budynek, wieża maga; bohaterowie główni znają Magiczny Pocisk od początku, a mędrcy czarują mocniej. Komputer też czaruje.

- Nowy poziom 5 **„Królestwo”** (początek): **drugi bohater**. W karczmie (nowy budynek) każdy gracz najmuje jednego dowódcę: wojownika, łucznika albo mędrca z własnym imieniem. Dowódca ma własny pionek, turę, doświadczenie, umiejętności i artefakty. Gdy polegnie, traci artefakty, ale można go wykupić w karczmie; śmierć bohatera głównego pozostaje ostateczna. Komputer też najmuje dowódców. W kreatorze gry są karty „Królestwo” i (na razie pusta) „Imperium”.

- Tryb rodzinny na poziomach Osada i Księstwo: **autopilot warstw**. Dziecko wędruje i walczy, a gospodarką zajmuje się dorosły z tej samej frakcji (autopilot nie wydaje już wspólnego złota za jego plecami) albo, gdy dorosłego nie ma, autopilot. W turze dziecka okno osady jest zamknięte i widać, kto nią zarządza.

- Księstwo: nowy cel gry **Podbój**. Wygrywa strona, która na koniec rundy trzyma wszystkie osady na ziemi wroga (jego stolicę i osady na jego połowie mapy); przy limicie rund liczy się, kto trzyma ponad połowę. Komputer zdobywa osady, szturmuje garnizony i broni swoich. Cel wybiera się w kreatorze gry przy poziomie Księstwo.

- Księstwo: **obrona osady**. Bohater może zostawić w swojej osadzie do trzech pomocników jako garnizon; wróg musi ich pokonać, żeby osadę zająć. Nowy budynek **Fosa** (kolce: kto wejdzie, traci turę i Życie) rozbudowuje się w **Mury z wieżyczkami**: mur z bramą zatrzymuje piechotę, a dwie wieżyczki co rundę strzelają do napastników. Atakujący dostaje **katapultę**: jeden strzał na rundę burzy mur, wieżyczkę albo (po dwóch trafieniach) bramę. Komputer zostawia w osadach nadwyżkę pomocników i umie szturmować mury.

- Księstwo: nowe miejsca na mapie. **Młyn** daje 2 zł co 3 rundy, **Leśna składnica** oddaje raz zapas surowca, **Studnia Wędrowców** dodaje bohaterowi 2 punkty ruchu (raz na rundę). Przycisk zadania w chatce jest wyszarzony, gdy nie masz tego, o co chatka prosi.

- Księstwo: nowy budynek **Kuźnia** (za rudę; pomocnicy całej frakcji dostają +1 do Ataku, po rozbudowie także +1 do Życia) i **wymiana surowców** w osadzie (brakujący surowiec kupisz za złoto, z targiem taniej; targ skupuje nadwyżki). Komputer też z nich korzysta, więc nie siedzi już na stosie złota, gdy brakuje mu drewna. Wygrana w Księstwie daje nieco więcej punktów rankingu niż w Osadzie.

- Osada: wyrównana siła pomocników Przymierza. Jeżozwierz (8 Ż, 3 A) jest teraz mocniejszy od pomocników poziomu 1, Alabastrowy Odyniec (12 Ż, 5 A) i Opiekun Drzewa (15 Ż, 6 A) wyraźnie mocniejsi od Centaura, więc ceny 3/5/8/12 zł odpowiadają sile.

- Poziom 4 „Księstwo”: chatki z zadaniami. Bohater stojący w chatce może oddać złoto, surowiec albo artefakt z plecaka i dostać więcej: złoto, surowiec, doświadczenie albo artefakt (raz na chatkę). Komputer też je załatwia. Nowa ikona chatki; rozdział 18 instrukcji opisuje poziom 4.

- Poziom 4 „Księstwo” (początek): drewno, ruda i Gwiezdny Pył obok złota. Surowce dają tartaki, kopalnie rudy i źródła Pyłu rozsiane po mapie (kto wejdzie, trzyma je, póki ktoś inny nie przejmie); budynki kosztują złoto i surowce, drugi poziom budynku i legendarny artefakt na targu także Gwiezdny Pył, a w rundzie można zbudować tylko jeden budynek. Komputer to rozumie i gra na poziomie 4 do końca. W dolnym pasku i w oknie osady widać zapasy i dochód surowców, a ceny budynków i artefaktów pokazują, czego brakuje. Nowe ikony: tartak, kopalnia rudy, źródło Gwiezdnego Pyłu, drewno, ruda i Pył.

- Osada: pomiar siły rekrutów obu frakcji i ceny sprawdzone symulacjami (zostają bez zmian); wyniki Łatwego, Normalnego i Trudnego mieszczą się w pasmach.

- Nowe nazwy poziomów w grze, instrukcji i opisach: poziom 0 to „Spacer” (dawniej Zerówka), poziom 3 to „Osada” (dawniej Królestwo). Nazwa „Królestwo” przejdzie na poziom 5. Wcześniejsze wpisy tej historii zostają ze starymi nazwami.

- Królestwo liczy się do rankingu i do „Twoich partii”: punkty jak na poziomie 2 (ta sama trudność, zmierzona symulacjami), powiększone o jedną czwartą, bo partie trwają dłużej.

- Królestwo: Normalny i Trudny przestrojone po zmianie zachowania komputera (zakupy z dowolnego miejsca), a bardzo długa mapa dostała własne strojenie. Normalny: Przymierze wygrywa 51–67%, Trudny (kooperacja): 34–45%.

- Królestwo na Łatwym: komputer zaczyna słabszy, a Przymierze dostaje na Łatwym dodatkowe złoto na rundę („Pomoc na Łatwym poziomie” w rozbiciu dochodu). Przymierze wygrywa tam ok. 65–80% partii (dwóch graczy na średniej mapie nieco poniżej pasma).

- Łatwy na poziomach 1–3 jest wystrojony na arenie: komputer zaczyna słabszy (mniej skarbów, a w koopie bez posiłków Hordy), Przymierze wygrywa na nim ok. 65–76% partii. Punkty za wygraną na Łatwym są o jeden stopień trudności niższe niż na Normalnym.

- Instrukcja, okno zasad i wstęp opisują poziom 0 (Zerówkę) oraz trudność jako warunki startowe komputera.

- Królestwo: komputer kupuje i rekrutuje z dowolnego miejsca, tak jak człowiek (wcześniej robił zakupy tylko stojąc w osadzie, więc prawie nie korzystał z ekonomii). Kupuje najsilniejszego rekruta, na którego go stać, a gdy ma już wszystkich słabszych, rozbudowuje koszary po najmocniejszych. Na długich mapach komputer ma teraz średnio 2–3 awansowanych rekrutów na grę i wygrywa o kilka punktów procentowych rzadziej.

- Poziom 0 „Zerówka”: dawny Łatwy (krótkie pojedynki na planszy, bez zdolności i kości, bez rytuału) jest teraz osobnym poziomem dla najmłodszych, ze swoją kolumną punktów. Na poziomach 1–3 „Łatwy” gra się już pełnymi bitwami na arenie, a o trudności decydują warunki startowe komputera. Stare zapisy partii z dawnym Łatwym nie wczytają się jako poziom 0.

## 2.7.0 — 2026-11-14

- Królestwo: osady znalezione na mapie mają własne kafelki (osada Przymierza i osada Hordy), a nie wzór zwykłego terenu.
- Nowa grafika menu i kreatora: ikony dla „Ten komputer”, „Przez internet”, „Cyfrowa”, „Planszowa”, „Kooperacja”, „Rywalizacja”, „Arena”, „Przygoda”, „Własne ustawienia”, „Kryształy”, „Przetrwanie”, „Boss”, „Losowa” i „Gotowa”. Poziomy trudności mają zwierzęta: królik (Łatwy), wilk (Normalny), smok (Trudny). Ikona plecaka bohatera jest nowa.
- Licznik skarbów w rogu mapy jest ozdobnym medalionem (złota obwódka, czerwona emalia, czytelna czcionka szeryfowa) zamiast płaskiego czerwonego kółka.
- Kreator nowej gry: bez ramek wokół ikon przy dużych przyciskach; wybór kształtu mapy jest wycentrowany („Wybierz kształt”, „Wybierz mapę”), a kształty mają obrazki ułożone z heksów. Rozmiar mapy to większe, wycentrowane przyciski z dużym skrótem (S, M, L, XL, XXL, 3XL) nad nazwą. Zmiana nazw: Krótka → Mała, Długa → Duża, Bardzo długa → Bardzo duża.
- Walka: Centaur strzela strzałą (lecącą w stronę celu), a nie kulą energii jak czarodzieje.
- Portrety Centaura i Opiekuna Drzewa mają już widoczne twarze (nowy kadr z oryginałów).
- Królestwo: do osady nie trzeba już dochodzić. W prawym panelu jest lista własnych osad: pierwsze kliknięcie pokazuje osadę na mapie, drugie otwiera jej okno, w którym można budować, rekrutować i kupować z dowolnego miejsca (w turze bohatera).
- Dolny pasek: zniknął podgląd dziennika (przycisk „Dziennik” jest teraz w „Opcjach”, skrót D działa jak dawniej), a w Królestwie stoi tam złoto w skrócie, np. „2 (+2)”; prawy przycisk myszy pokazuje, skąd bierze się dochód.
- Mapa świata: kółko myszy przybliża i oddala (wokół kursora), a przeciąganie lewym przyciskiem przewija mapę; przeciągnięcie nie jest kliknięciem heksa. Ikony osad i kopalń są większe, kopalnie mają złotą poświatę (były słabo widoczne na drobnej mapie).
- Poziom „Królestwo”: strojenie trudności. Dotąd poziom Normalny i Trudny w Królestwie grały bez żadnych poprawek trudności; teraz Horda i Przymierze dostają skarby startowe dobrane z symulacji (cel „Kryształy”), tak że Przymierze wygrywa na Normalnym około 45–65% gier, a na Trudnym około 30–45%.

## 2.6.0 — 2026-11-14

- Poziom „Królestwo”: samouczek tłumaczy złoto, osady, drużynę i zestawy artefaktów, w instrukcji jest nowy rozdział 17 o ekonomii, a w trybie rodzinnym zakupy dziecka robi autopilot (zaznaczenie „Dziecko” oznacza zgodę rodzica).
- Okno osady wygląda jak w Heroes III: krajobraz frakcji (Przymierze albo Horda) z obrazkami budynków. Niezbudowane stoją jako place budowy, koszary, targ i szpital mają dwa stany (zwykły i rozbudowany), skarbiec jeden. Zakupy brzmią: monety przy kupnie, stukot młotka przy budowie. Osiem nowych pomocników ma karty, ikony zdolności i animacje; dwanaście elementów zestawów artefaktów ma ikony.
- Poziom „Królestwo”: cztery zestawy artefaktów po trzy elementy (Strój Gajowego, Rynsztunek Brzasku, Pancerz Wartownika, Strój Kupca), rzadkie, wypadają ze skrzyń i z Targu tylko na tym poziomie. Pełny komplet (3 z 3) daje premię; karta bohatera pokazuje „2/3 zestawu”, a Targ oznacza elementy zestawu. Boty też zbierają zestawy.
- Poziom „Królestwo”: osiem nowych pomocników do wykupienia w koszarach, po czterech na frakcję (poziomy 2–5; poziomy 4 i 5 w rozbudowanych koszarach). Przymierze: Jeżozwierz (Kolce), Centaur (Strzał i Galop), Alabastrowy Odyniec (Czołowe Natarcie), Opiekun Drzewa (Korzenie Drzewa). Horda: Szczurołak (Zatruty Pazur), Piekielny Ogar (Obława), Salamandra Popiołu (Pożoga), Herszt Minotaurów (Bitewny Szał). Ceny na razie robocze (3, 5, 8 i 12 zł). Dochód: każda osada, także startowa, daje 2 zł na rundę (skarbiec +1).
- Gra szybciej startuje przy kolejnych wejściach: rzadko zmieniane części programu (tabele strojenia, biblioteka React) są w osobnych plikach, które przeglądarka zachowuje po wydaniu nowej wersji. Główny plik programu zmalał z 1089 do 565 kB.
- Gra online ma poziom „Własne ustawienia”: założyciel pokoju może przełączyć wszystko jak w grze lokalnej: rozwój bohatera, rodzaj bitew (arena albo pojedynek), ułatwienia, utrudnienia, rzut kością, dodatkowego bohatera Hordy i remis inicjatywy, a do tego wybrać cel i kształt mapy. Pozostali gracze widzą te ustawienia w pokoju. Serwer przyjmuje tylko dozwolone przełączniki, a partie na własnych zasadach nie liczą się do rankingu.
- Okno ze szczegółami pod prawym przyciskiem myszy pokazuje się tylko, dopóki go trzymasz; puszczasz przycisk i okno znika (wcześniej po krótkim kliknięciu zostawało do następnego kliknięcia).
- Mniej podpowiedzi na wierzchu: nie ma okienka po najechaniu myszą na pole mapy ani na portret bohatera w panelu gry i w wyborze frakcji i bohatera. Szczegóły pokazuje przytrzymany prawy przycisk (na telefonie przytrzymanie palca).
- Plecak bohatera nie ma już limitu miejsc (dotąd 4): każdy artefakt, który nie trafia na bohatera, ląduje w plecaku, a zdobycz po pokonanym bohaterze przechodzi w całości.
- Panel po prawej stronie mapy jest uporządkowany: znika wstążka z nazwą frakcji (sztandar stoi obok portretu bohatera), rząd portretów wszystkich bohaterów i napis „jeszcze żadnej (pierwsza na poziomie 2)” (jest „brak”). Kliknięcie portretu bohatera otwiera Kartę bohatera, a pod „Artefakty” jest podgląd pięciu miejsc i ikona plecaka, która otwiera okno z samym wyposażeniem i plecakiem.
- Karta bohatera ma nowy układ: z lewej prawdziwa karta bohatera z tarczą poziomu i paskiem doświadczenia nad nią (tekst „Poziom 1 · PD 0 / 3”), pośrodku wyposażenie i plecak, z prawej umiejętności, a na dole „Kamienie milowe”: zdolność specjalna i jej ulepszenia na poziomach 3, 6 i 9 (cyfry II–IV na ikonie, strzałki, wyszarzone do czasu zdobycia poziomu).
- Skarby frakcji nie zajmują już miejsca w panelu bocznym: w prawym dolnym rogu mapy jest ikona skarbu z licznikiem i podpisem „Skarby”, która otwiera okno do oglądania i używania skarbów. Ta sama ikona zastąpiła przycisk „Skarby” w bitwie.
- Przycisk „Dla testerów” (dawniej „INFO DLA TESTERÓW”) ma inny kolor niż reszta menu, a okno pod nim ma aktualną treść: zgłoszenia i uwagi idą na serwer same, nic nie trzeba pobierać ani wysyłać ręcznie.
- Opcje w grze: tempo botów to suwak (także w pokoju online), na dole duży czerwony przycisk „Wyjdź z gry” z pytaniem „Czy na pewno chcesz wyjść z gry?”. Znikły ziarno partii i eksporty partii i dziennika, a tempo botów nie jest już w ustawieniach przed grą.
- Do 6 graczy: w rywalizacji gra od 2 do 6 osób (po trzech bohaterów na stronę), w kooperacji do 3 bohaterów Przymierza. Boty rozgrywają takie partie do końca na każdej mapie.
- Nowe menu: najpierw duże przyciski „Nowa gra” i „Wczytaj grę”, potem wybór „Ten komputer” albo „Przez internet”. Nowa gra to kreator z osobnym ekranem na każdą decyzję i dużymi przyciskami z obrazkiem i opisem: wersja (cyfrowa jest domyślna), poziom (Przygoda, Wyprawa, Królestwo wkrótce, Własne ustawienia), tryb (Kooperacja, Rywalizacja, Arena), cel gry, mapa (Losowa z kształtem albo Gotowa: Cieśnina, Dolina; gotowa mapa ma jeden rozmiar, więc rozmiaru się nie wybiera), a na końcu liczba graczy, wielkość mapy i trudność. Przyciski „Zasady i karty”, „Wprowadzenie” i „Dla testerów” stoją pod logo na każdym ekranie menu.
- Gra online: w menu są „Nowa gra” (ten sam kreator co na komputerze, na końcu powstaje stół) i „Dołącz do gry” (kod pokoju), a na dole czerwony przycisk „Wstecz”; zniknął przycisk „Gra na tym komputerze”. W pokoju widać podsumowanie ustawień stołu, a założyciel może je zmienić przyciskiem „Zmień ustawienia”, po czym wybiera się frakcję i bohatera.
- Zapisy gry pod własną nazwą (na tym komputerze): „Zapisz grę” w Opcjach, „Zapisz i wyjdź” przy wyjściu z gry (obok „Wyjdź bez zapisu” i „Anuluj”) i lista zapisów w „Wczytaj grę” z przyciskami „Wczytaj” i „Usuń” (do 20 zapisów, ten sam zapis nazywa się raz).
- „Zasady i karty” są aktualne: karty dziewięciu neutralnych jednostek (słabi i bossowie), skarby w nazwach wersji cyfrowej, nowe zakładki „Artefakty” (wszystkie 15 z opisami) i „Lokacje na mapie” oraz odświeżone „Podstawowe zasady” (wersje i poziomy, cele, kamienie milowe, plecak bez limitu, przytrzymany prawy przycisk).
- Telefon: po wejściu do partii gra prosi o obrót telefonu poziomo (tam, gdzie przeglądarka pozwala, blokuje ekran w poziomie; mały przycisk „Graj w pionie” zostawia pionowy układ). Panel bohatera po prawej mieści się na niskim ekranie bez przewijania: mniejszy sztandar i portret, pięć miejsc na artefakty w jednym rzędzie, mniejsza tarcza poziomu.
- Gotowe mapy mogą mieć fabułę: okienka z tekstem otwierają się po wyzwalaczu (numer rundy, tura frakcji, wejście bohatera na pole albo pokonanie jednostki). Silnik pilnuje, żeby każda notatka pokazała się raz, także w grze online i po wczytaniu zapisu; opis formatu jest w dokumentacji zasad.
- Okna mają ozdobne narożniki (złoto z szafirami i listowiem, namalowane w Scenario) zamiast samej płaskiej złotej ramki.
- Wprowadzenie ma aktualne obrazy (zrzuty prawdziwej gry zamiast starych grafik z błędami: mapa z równymi kafelkami, arena, menu) i nowe slajdy: dwie wersje gry, poziomy złożoności, cele gry, online i hot-seat oraz arena.
- Gra online da się zapisać: założyciel pokoju zapisuje partię pod własną nazwą w Opcjach albo przy wyjściu z gry („Zapisz i wyjdź”). Zapisy leżą na jego koncie (do 20); „Wczytaj grę” → „Przez internet” (albo „Wczytaj grę” w menu online) otwiera nowy pokój z zapisaną partią: ustawień i bohaterów nie da się zmienić, gracze zajmują miejsca i gra idzie dalej od zapisanego momentu.
- Poziom 3 „Królestwo”, silnik: złoto wspólne dla frakcji, osady (startowa na bazie i do zdobycia z neutralnymi obrońcami, po równo na obu stronach mapy), kopalnie złota, dochód co rundę, budynki (koszary, targ, szpital, skarbiec), rekrutacja pomocników, targ z artefaktami, wskrzeszanie w szpitalu, skrzynia do wyboru (artefakt albo złoto) i drużyna do pięciu pomocników; boty kupują i wracają do osad. Ekran osady dojdzie w następnym kroku.
- Poziom „Królestwo” jest do wybrania w kreatorze (też przy stołach online): na pasku jest złoto z dochodem na rundę (przytrzymany prawy przycisk pokazuje, skąd), na mapie medale osad (Przymierza, Hordy, bez właściciela) i kopalni złota, a stojąc w swojej osadzie wchodzisz do jej okna: koszary, targ z artefaktami za złoto, szpital i skarbiec. Skrzynia pyta, czy bierzesz artefakt, czy złoto.

## 2.5.0 — 2026-11-12

- Gra ma nową nazwę: **Gleamroot: Strażnicy Kryształowego Drzewa**. Nowe logo (to samo kryształowe drzewo, wielki napis „Gleamroot” i pod nim dotychczasowy tytuł) jest na ekranie tytułowym, w menu i na ekranie gry online; nowa nazwa jest też w karcie przeglądarki, w oknach „Autorzy” i „Dla testerów” oraz w instrukcji.
- Boty lepiej korzystają ze skarbów w bitwie: do tej pory nigdy nie używały Rogu Odwagi, Rogu Strażników, Klepsydry Czasu i Butów Wiatru (ok. jedna trzecia zdobytych skarbów szła na marne), teraz bohater dmucha w róg przed ciosem, pomocnik ze Rogiem Strażników atakuje dwa razy, a Klepsydra daje bohaterowi drugi ruch, gdy nie dosięga wroga. Przeciwnicy i boty zastępujące graczy są przez to nieco groźniejsi (wygrane Przymierza w symulacjach wzrosły zwykle o 1–3 punkty).
- Naprawiony cel „Boss” z Krakenem: boty nie wchodziły w jego legowisko (gra stała w miejscu do limitu rund i wygrywała Horda). Teraz Kraken jest tak samo trudnym bossem jak Hydra, Cyklop, Golem i Król Burzy (Przymierze wygrywa z nim w 50–70% gier).
- Karty jednostek i skarbów otwierają się prawym przyciskiem myszy (na telefonie długim przytrzymaniem) i zostają na ekranie do następnego kliknięcia gdziekolwiek. Samo najechanie pokazuje tylko małą podpowiedź: nazwę i liczby (Życie, Atak, Szybkość) albo nazwę skarbu.
- Efekty Króla Burzy wyglądają jak prawdziwa błyskawica: Pole Naładowane iskrzy trzeszczącą energią, a teleport (też ze Zwoju Teleportacji) to słup światła z pierścieniem, zamiast rysowanych kresek.
- Ciosy w walce wręcz brzmią różnie: do miecza doszły trzy nowe dźwięki (cięcie, ciężkie uderzenie, rozdarcie) losowane przy każdym ciosie. Krok bohatera, podniesienie kryształu i oddanie go Drzewu miały już swoje dźwięki.
- Macka Krakena ma własną ilustrację karty, portret i ikonę zdolności zamiast pożyczonych od Krakena i Strażnika.
- Pegaz jest mocniejszy w wersji cyfrowej (5 Życia i 3 Ataku zamiast 4 i 2): symulacje pokazały, że z nim drużyna wygrywała wyraźnie rzadziej niż z Elfem Druidem i Nimfą. Wersja planszowa bez zmian.
- Kraken nie stoi już bezczynnie: jego głowa strzela strugą wody w każdego wroga w zasięgu wzroku, a obok niego stoją jeszcze dwie macki, krab i błotny stwór (jak obok Króla Burzy Harpia i Orzeł). Walka jest groźna, ale podobnie trudna dla każdego z trzech bohaterów.
- W oknie „Autorzy” jest trzech autorów gry: Maciej Woźniak (pomysł, zasady, wykonanie), Aleksandra Szestowicka (pomoc przy fabule) i Zuzanna Woźniak (autorka Dzielnej Kaczki).

## 2.4.0 — 2026-11-12

- Ogr Żelazna Pięść ma na figurce kolczastą maczugę z portretu: nosi ją na ramieniu, zamachuje się nią przy ataku i siada z nią, gdy polegnie. Nowe animacje powstały ze Scenario.

- Każda z 26 jednostek ma własny dźwięk ataku i własny dźwięk śmierci (smok ryczy i zieje, golem się kruszy, kaczka kwacze, Kraken ryczy pod wodą i tak dalej). Dźwięki powstały ze Scenario (ElevenLabs); głośność reguluje suwak efektów.

- Największe rozmiary map nazywają się teraz po prostu „Ogromna” i „Gigantyczna” (bez dopisków XL i XXL).

- Nowy suwak „Szybkość animacji” w opcjach: normalnie, szybko (1,6×), bardzo szybko (2,5×). Skraca ruchy, ciosy, efekty i pauzy w walce, a wybór zostaje zapamiętany.

- Czytelniejsza podpowiedź walki na mapie: zamiast kilku linii tekstu widać nazwę pola, czerwoną plakietkę z przeciwnikiem i kolorową plakietkę trudności (zielona łatwa, żółta wyrównana, czerwona groźna, czarna niemożliwa). Ta sama plakietka jest w oknie prawego przycisku na polu z przeciwnikiem i w oknie potwierdzenia walki. Bohater bez pomocników dostaje trudniejszą ocenę, bo walka liczy się dla niego naprawdę samotnie.

- Trudność walki na mapie: po najechaniu na strażników lub wrogiego bohatera, do których dojdziesz w tej turze, podpowiedź mówi, jak potoczyłaby się walka: łatwa, wyrównana, groźna albo niemożliwa. Gra rozgrywa taką walkę botami po obu stronach na kopii partii, więc liczą się poziom bohatera, umiejętności, artefakty, skarby, pomocnicy i zdolności jednostek. To ocena orientacyjna: gracz może zagrać lepiej lub gorzej niż bot.

- Naprawiony rzadki błąd botów: smok, który nie mógł zionąć ogniem (drugi cel byłby sojusznikiem), podawał mimo to drugi cel, a gra odrzucała taki atak i walka z botem mogła stanąć.

- Kamienna Skóra Kamiennego Golema jest słabsza: zmniejsza każdy cios o 3 (w Wyprawie), nie o 6. Elf z Atakiem 6 zadaje mu teraz 3 obrażenia zamiast 1.

- Leśny Tropiciel (i odpowiedniki Hordy) na III stopniu daje +3 punkty ruchu na mapie; wcześniej III stopień dawał tyle samo co II (+2).

- Teleportacja wygląda jak teleportacja: jednostka blednie i maleje tam, gdzie stała, po czym pojawia się w nowym miejscu, a w obu miejscach błyska filar światła z pierścieniem i iskrami (niebieskie dla Króla Burzy, fioletowe dla Zwoju Teleportacji). Wcześniej jednostka po prostu przelatywała.
- Pola, które Król Burzy zostawia po teleportacji, mają grafikę pola elektrycznego (niebieska poświata i migające błyskawice) zamiast żółtego heksa. Podpowiedź pokazuje prawdziwe obrażenia (×3 w Wyprawie).

- Odrastanie Bagiennego Pełzacza i Hydry pokazuje się osobno: najpierw znacznik obrażeń od ciosu (np. −6), chwilę później leczenie (+5), zamiast jednego znacznika z różnicą (−1).

- Rzut Cyklopa: animacja trafienia, iskry i znacznik obrażeń pokazują się dopiero, gdy kamień doleci do celu, a nie w chwili wypuszczenia go z rąk.

- Muzyka rytuału cichnie, gdy tylko rytuał przestaje trwać (np. po pokonaniu bohatera Hordy przy Drzewie), a nie dopiero na końcu rundy.

- Poległe jednostki nie zmniejszają się już po śmierci: leżą w tej samej skali co żywe (Cyklop i Hydra były rysowane o 30% mniejsze). Zwłoki małych jednostek nadal mają limit szerokości dwóch heksów, ale luźniejszy niż dotąd.

- Jednostka dwupolowa (np. Jednorożec), która podchodzi do wroga, pokazuje na żółto dwa heksy: pole głowy i pole ogona, więc widać, gdzie stanie cała.

- Jednostka walcząca wręcz, która stoi już obok wroga i jeszcze się nie ruszyła, może go „obejść”: wskaż krawędź heksa po drugiej stronie wroga, a podświetli się pole, z którego uderzy (jednostka tam podejdzie i zaatakuje). Wskazanie strony, z której już stoi, bije od razu, jak dotąd.

- Jednostka strzelająca, która musi uderzyć sąsiada, pokazuje kursor miecza zamiast strzały.

- Kursor ataku (miecz lub strzała) widać teraz na całym heksie wroga, także w jego środku. Wcześniej w środku pojawiał się zwykły kursor, a atak „świecił” tylko przy krawędziach.

- Miażdżący Głaz Cyklopa: gra mówi teraz, dlaczego cel nie został odepchnięty (jednostki dwupolowe, np. Niedźwiedź, są za ciężkie; albo nie ma za nim wolnego pola), a opis zdolności o tym wspomina.

- Jednostka dwupolowa (np. Jednorożec) nie przechodzi już przez lukę szerokości jednego pola między dwiema jednostkami lub przeszkodami: ogon musi się gdzieś zmieścić na każdym polu trasy, nie tylko na polu docelowym.

- Lekkość Wiatru (i odpowiedniki Hordy) na III stopniu daje +3 do Szybkości bohatera w bitwie; wcześniej III stopień dawał tyle samo co II (+2).

- Opisy zdolności w Wyprawie pokazują prawdziwe liczby: Rozprysk Kruszyńca rani o 3 (nie o 1), Kamienna Skóra Golema zmniejsza cios o 6 (nie o 2), a Wyładowanie Króla Burzy zadaje 3 (nie 1). Silnik liczył dobrze, mylił się tylko opis.

## 2.3.0 — 2026-11-11

- Cel „Boss” w kooperacji (lokalnie i online): można wybrać „Bez Hordy, wszyscy przeciw Bossowi”. Horda nie ma wtedy bohaterów, a wszyscy gracze razem biją samego Bossa, który ma o jedną piątą więcej Życia. Działa też online (wybiera właściciel pokoju).

- Neutralni na mapie Wyprawy: obok strażników kryształów stoją grupy dziewięciu nowych potworów, im dalej od baz, tym groźniejsze, a nagrodą jest skarb i artefakt (zwykły, rzadki albo legendarny). Słabi: Kruszyniec (po śmierci rozpryskuje się), Podkopnik (wychodzi spod ziemi tuż przy bohaterze), Orzeł Skalny (nurkuje z rozbiegu), Harpia (boli od tyłu), Szczypiec (chwyta i nie puszcza), Bagienny Pełzacz (odrasta). Bossowie: Kamienny Golem (twarda skóra, a po utracie połowy Życia trzęsienie), Król Burzy (teleportuje się, zostawia naładowane pola i razi tych, którzy go uderzą z bliska) i Kraken (nietykalny, dopóki żyją jego macki). Mają własne ilustracje kart, portrety i ikony zdolności; na planszy też mają własne figurki z animacjami ruchu, ataku, trafienia i śmierci.

- Mapy XL („ogromna”) i XXL („gigantyczna”) w wersji cyfrowej, w grze lokalnej i online: trójkąt o 17 i 20 rzędach (153 i 210 pól), większe prostokąty, pierścienie i wyspy, więcej skarbów, miejsc na mapie i rund (limit 30 i 36). Poziomy trudności przestrojone symulacjami, żeby Przymierze wygrywało tyle samo co na mniejszych mapach. Za wygraną na XL i XXL jest więcej punktów rankingowych (do 40). Planszówka zostaje przy czterech rozmiarach.

- Gra online: w pokoju można wybrać poziom gry. Obok „Poziomu 1: Przygoda” jest „Poziom 2: Wyprawa” z wyborem celu (kryształy, punkty kontrolne, przetrwanie, boss, artefakt) i kształtu mapy (trójkąt, prostokąt, pierścień, wyspy, własna mapa); w Wyprawie bohaterowie zdobywają doświadczenie jak w grze lokalnej (zgłoszenie autora, 11.11). Poziom „Własne” zostaje na razie tylko w grze lokalnej.

## 2.2.0 — 2026-11-11

- Umiejętności: pięć nowych (Strzelec, Taktyk, Zwiadowca, Łowca skarbów, Uczony) ma własne malowane ikony zamiast pożyczonych.
- Czarny Smok: Ognisty Oddech w wersji cyfrowej rani też sojusznika, który stoi w linii za trafionym wrogiem (decyzja autora). Boty biorą to pod uwagę i nie zionią w swoich. Planszówka bez zmian.
- Menu: nowy przycisk „Autorzy” (obok numeru wersji) z listą autorów muzyki, licencjami (CC BY, CC0), informacją o użyciu AI przy grafice i dźwiękach oraz użytym oprogramowaniu.
- Życie ma własną skalę: w Wyprawie Życie jest teraz ×5 (Atak nadal ×3), więc bohater potrzebuje 2–4 ciosów, żeby pokonać innego bohatera (dawniej mocny cios, np. Szarża Jednorożca, zabijał bohatera jednym uderzeniem). Wszystkie liczby Życia i leczenia (Czarny Smok ma 35 Ż, Niedźwiedź 60 Ż) są odpowiednio większe.
- Bitwa: koniec walki jest płynny. Ostatni cios nie odbudowuje już areny (znikało „wygaszenie ekranu”, a jednostki odwracały się i zaczynały ruch od nowa), zwycięzca nie obraca się, a trup Złotego Smoka nie jest mniejszy, Czarnego nie jest dwa razy większy niż za życia.
- Bitwa: kursor ataku (miecz, strzała, różdżka) pojawia się na całym heksie jednostki, także na pierwszym heksie dużej jednostki i na dole heksa małej. Różdżka jest teraz malowana i pokazuje się też przy używaniu skarbów na jednostce.
- Bitwa: ataki magiczne (Goblin Szaman, Elf Druid, Nimfa) mają własny dźwięk. Goblin jest nieco większy, nogi Króla Jednorożców krótsze.
- Mapa: punkty kontrolne mają malowane znaczniki (szary sztandar, zielono-złoty Przymierza, czerwono-żelazny Hordy; środkowy z dodatkowym pierścieniem) zamiast wektorowych.
- Bitwa: strzelcy walczą wręcz, gdy cel stoi obok. Elf Druid, Goblin Szaman i Cyklop mają osobny klip ataku z bliska (laska, laska, zamach ręką), a strzała albo głaz lecą tylko na odległość.
- Zgłoszenia z 10.11: Horda może wyzywać strażników we wszystkich celach poza „Kryształami” (w trybie punktów kontrolnych, przetrwania, artefaktu i bossa strażnik to zwykła walka). Dotąd mogła tylko w „Kryształach”, gdzie to ma sens.
- Zgłoszenia z 10.11: panel bohatera pokazuje, z czego składają się punkty ruchu (podstawa, Leśny Tropiciel, buty, niesiony Artefakt −1; podpowiedź nad paskiem ruchu) i dopisuje „Artefakt spowalnia: −1 ruchu”. To tłumaczy „3 zamiast 4” i „0 po polu za 2”.
- Zgłoszenia z 10.11: okno wyboru umiejętności wyjaśnia, skąd awans (ostatnio zdobyte PD z powodami i tabelka, co daje PD).
- Zgłoszenia z 10.11: opis zdolności po najechaniu na przycisk w bitwie pokazuje liczby w skali gry (Nocna Zasadzka: +9 A zamiast +3).
- Zgłoszenia z 10.11: Powietrzny Zryw Pegaza (i inne skoki) liczy zasięg od bliższego z dwóch pól dużej jednostki, więc Pegaz skacze naprawdę o 3 pola.
- Zgłoszenia z 10.11: w bitwie bok ataku wybiera się krawędzią heksa pod kursorem także na dużych jednostkach (Hydra, smoki): liczy się ten z dwóch heksów, nad którym jest kursor, i sąsiad od strony kursora.
- Zgłoszenia z 10.11: rozmiary figurek: Czarny Smok dorównuje Złotemu, Goblin Szaman jest naprawdę niski, Pająk mieści się w swoim heksie, Gryf jest większy.
- Bitwa: animacje nie przycinają się. Arkusze animacji jednostek są trzy razy lżejsze (107 → 38 MB), dekodują się z wyprzedzeniem zamiast w środku ciosu, a sąsiednie klatki są płynnie mieszane. Dawniej pierwszy cios, trafienie i śmierć każdej jednostki zacinały grę na 0,2–0,4 s (a przy słabszej karcie dłużej), co wyglądało jak spóźniona animacja śmierci.
- Bitwa: ostatni cios walki zawsze pokazuje animację ataku. Dotąd po kliknięciu ostatniego ciosu ekran czekał kilka sekund (do limitu 6 s) na cios, który się nie zaczął, i dopiero potem pokazywał śmierć.
- Artefakty: plecak i przekazywanie. Bohater nosi do 4 artefaktów w plecaku; trafia tam to, czego nie zakłada od razu (dawniej zamieniało się w skarb), a zwycięzca walki bohaterów zabiera też plecak pokonanego. W swojej turze w „Karcie bohatera” można kliknąć artefakt i go założyć, zdjąć albo przekazać sojusznikowi stojącemu na sąsiednim polu.
- Skarby w wersji cyfrowej: cztery karty, które brzmiały jak wyposażenie, mają nowe nazwy (i trzy nowe obrazki), żeby nie myliły się z artefaktami: Miecz Bohatera → Eliksir Mocy, Buty Wiatru → Eliksir Chyżości, Tarcza Strażnika → Zwój Tarczy, Kamień Ochrony → Runa Ochrony. Działają tak samo; planszówka bez zmian.
- Artefakty: pięć miejsc (hełm, broń, zbroja, tarcza, buty) i trzy rzadkości (zwykły, rzadki, legendarny), 15 artefaktów o jednej nazwie i obrazku dla obu frakcji. Nowe efekty: tarcze dają Obronę 1 / 2 / 3 (każdy cios słabszy, ale zabiera co najmniej 1; legendarna Egida Drzewa dzieli też pierwszy cios na pół), Kolczuga Cierni rani atakującego w zwarciu, Ostrze Łowcy bije mocniej rannych, Hełm Dowódcy wzmacnia pomocników, Korona Zwiadowcy odkrywa pola w promieniu 2, Trzewiki Trapera znoszą koszt trudnego terenu, Hełm Olbrzyma daje dużo Życia kosztem Szybkości. Zwycięzca walki bohaterów zabiera artefakty pokonanego (te, które poprawiają jego wyposażenie). Nowa „Karta bohatera” (przycisk przy artefaktach): portret, liczby w bitwie, wyposażenie ułożone jak na postaci, opisy artefaktów i umiejętności.
- Mapa: malowane okrągłe znaczniki na kafelkach (kapliczka, obóz najemników, skrzynia z artefaktem, skarb) zamiast prostych medalików.
- Bitwa, grafika jednostek: Nietoperz Cienia siedzi (i jest większy), Pegaz i Czarny Smok stoją na ziemi; do lotu wzbijają się i po nim lądują. Nowe ataki: Pegaz i Król Jednorożców uderzają kopytami i rogiem zamiast biec, Gryf bije szponami, Pająk Jaskiniowy (większy) staje dęba i kąsa, Cyklop podnosi i ciska głaz, który leci przez arenę. Goblin Szaman jest niższy. Elf Druid, Goblin Szaman i Władca Wilkołaków po śmierci leżą na boku albo brzuchu, głową w prawo.
- Mapa: zakryte pola nie mrugają już pojedynczo. Mgła nad nimi przeskakiwała raz na minutę (pętla animacji miała szew), a że każde pole zaczyna w innej chwili, wyglądało to jak błysk na jednym zakrytym kafelku. Błysk nie zdradzał skarbów, ale mylił.
- Rozwój bohatera: sprawdzony symulacjami (progi PD, umiejętności, kamienie milowe). Żaden bohater ani kamień milowy nie wychodzi poza szum; liczby bez zmian.
- Karty bohaterów w grze z rozwojem pokazują osiągnięty kamień milowy: pod opisem zdolności dopisana jest linia „Poziom N: …” z aktualnymi liczbami.
- Rozwój bohatera: kamienie milowe na poziomach 3, 6 i 9 wzmacniają własną zdolność bohatera (np. Szarża Światła Króla Jednorożców: +2 → +3 → +4 → +5 do Ataku; Czarny Smok oddycha na 9. poziomie dwa razy w bitwie; Dzielna Kaczka leczy się po zabiciu wroga). Awans na kamień milowy zapisuje się w dzienniku.
- Rozwój bohatera: Łowca skarbów (Skarbnik Gaju / Nos Hieny) pozwala po walce ze strażnikiem wybrać skarb zamiast losu: 1 z 2, 1 z 3, a na III stopniu 2 z 3. Uczony (Mądrość Drzewa / Pamięć Przodków) daje +1/+2/+3 PD za każdą wygraną walkę.
- Rozwój bohatera: trzy nowe umiejętności ze stopniami I–III. Strzelec (Oko Łucznika / Krzywy Łuk) daje strzelcom +1/+2/+3 do Ataku; Taktyk (Sztuka Wojny / Zasadzka) pozwala ustawić jednostki przed bitwą o 1/2/3 kolumny dalej; Zwiadowca (Orle Oko / Ślepia Wilka) odkrywa na starcie tury pola w promieniu 2/3/4. Medale na razie pożyczają ikony innych umiejętności.
- Rozwój bohatera: poziomy 6–10. Kolejne progi doświadczenia to 26, 38, 56, 84 i 128 PD łącznie, więc wysokie poziomy są rzadkie (poziom 10 wymaga bardzo długiej wyprawy).
- Rozwój bohatera: umiejętności mają stopnie I–III. Wybranie umiejętności, którą bohater już ma, podnosi jej stopień (np. Moc daje +1, +2, +3 do Ataku). Przy awansie wśród propozycji jest zawsze co najmniej jedno rozwinięcie, jeśli bohater ma coś do rozwinięcia.
- Wyprawa (poziom 2 i wyżej): Życie i Atak wszystkich jednostek są trzy razy większe (np. Prastary Niedźwiedź ma 36 Ż), a wszystkie premie, zdolności i skarby odpowiednio większe. Gra przebiega tak samo, ale pozostawia miejsce na drobniejsze premie i obronę. Przygoda (poziom 1) i planszówka bez zmian.
- Muzyka: uzupełnione źródła i licencje wszystkich utworów (część wymaga podania autora, ekran „Autorzy” w przygotowaniu).
- Walka: wroga jednostkę zasłoniętą przez własnych sojuszników można zaatakować, klikając w jej heks (wcześniej klik w pole przykryte ramką stojącego przed nią sojusznika nic nie robił); kursor miecza i wybór strony ataku działają tak samo.
- Wersja cyfrowa: obrót jednostki nie wygląda już jak obrót kartki papieru: obraz zwęża się tylko do połowy, jednostka lekko podskakuje i przechyla się w stronę obrotu (prawdziwy klip obrotu nadal czeka na grafikę).
- Wersja cyfrowa: Pegaz zajmuje dwa heksy (jak Jednorożec i Smoki) i jest narysowany odpowiednio większy.
- Walka: gdy włączysz zdolność, którą rzuca się na jednostkę (Dar Życia Nimfy, Pajęcze Sidła), kursor zmienia się w różdżkę nad każdą jednostką, na której da się ją użyć.
- Tryb Boss: przy legowisku Bossa nie ma już ikony kryształu ani napisu „Leży tu kryształ” (w tym trybie kryształy nie są potrzebne).
- Koniec bitwy: okno wyboru umiejętności po awansie (i dźwięk awansu) czeka teraz na koniec pokazu ostatniego ciosu i animacji śmierci, tak jak okna skarbu i podsumowania; wcześniej wyskakiwało od razu na arenie. Dziennik z początku tury nie otwiera się już sam w grze z samymi botami (jest przycisk „Dziennik”).
- Nowe malowane grafiki: woda między wyspami (zamiast gładkiego gradientu), puste miejsca na artefakty (miecz, tarcza, but w brązowych medalionach) oraz tarcza poziomu bohatera, która z każdym poziomem jest bogatsza: szare żelazo, brąz, srebro, złoto z szafirami, a na 5. poziomie złote skrzydła z błękitnymi kryształami i poświatą. Numer poziomu jest na środku tarczy.
- Wersja cyfrowa: polegli (np. Władca Wilkołaków) nie leżą już na trzech heksach ani za wysoko: trup jednostki jednopolowej jest ograniczony do szerokości dwóch heksów i leży na linii stóp, a animacja śmierci płynnie do tego dochodzi.
- Koniec gry: po zwycięstwie (Hordy i Przymierza) gra tylko dźwięk zwycięstwa albo porażki; stare utwory zwycięstwa nie nakładają się już na niego.
- Wersja cyfrowa: dwupolowe jednostki da się atakować z każdej strony, także od strony ogona, a dwupolowy atakujący liczy podejście całym swoim ciałem. Kursor miecza pojawia się też nad polem ogona, nie tylko nad głową.
- Wersja cyfrowa: Szaman Goblinów (i inni strzelcy) ma ten sam Atak na karcie przy wyborze pomocników i w podglądzie karty, co na arenie; wcześniej te widoki pokazywały wartość z wydrukowanej karty.
- Efekty dźwiękowe: cios mieczem, strzał z łuku, czar (zdolność), kroki idących jednostek, kliknięcie przycisku, znaleziony skarb, awans bohatera, wygrana i przegrana. W opcjach jest osobny suwak i przełącznik „Efekty”, niezależny od muzyki.
- Dźwięki mapy przygody: krok bohatera, podniesienie kryształu i oddanie go Drzewu.
- Balans: poziomy trudności wszystkich celów (kryształy, punkty kontrolne, przetrwanie, boss, artefakt, z rozwojem bohatera i bez) przestrojone automatycznie na wygrane Przymierza: Łatwy 65–85%, Normalny 45–65%, Trudny 30–45%. Obejmuje wszystkie kształty map (trójkąt, prostokąt, pierścień, wyspy, Cieśnina, Dolina).
- Balans, drugi przebieg: Kryształy na Dolinie oraz Artefakt i Boss na wyspach przestrojone dokładniej (200 gier na komórkę); mniej poziomów poza pasmem, Cieśnina bez zmian.
- Umiejętności i artefakty mają własne, malowane ikony (medaliony: miecz, serce, skrzydło, sztandar, kompas, skrzynia; miecz, zbroja i buty w dwóch poziomach: brąz i złoto z fioletem).
- Rozwój bohatera stał się czytelny: pod portretem jest pasek poziomu i PD (ile masz, ile brakuje do następnego poziomu), ikony umiejętności i trzy miejsca na artefakty (broń, zbroja, buty; puste są zaznaczone). Za każde zdobyte PD pojawia się notka, za co. Zdobycie artefaktu ogłasza osobna karta z opisem, źródłem (skrzynia, strażnik, pokonany bohater) i wyjaśnieniem, czym artefakt różni się od skarbu. Umiejętności do wyboru to teraz karty z ikonami i ozdobną ramką. Wyjaśnienia są też w samouczku i w „Zasadach i kartach”.
- Gra online: stany od serwera są pokazywane po kolei, każdy po zakończeniu animacji poprzedniego (cios, trafienie, śmierć, ruch). Wcześniej ekran przeskakiwał i pokazywał dwa ciosy naraz albo kończył bitwę przed ostatnim ciosem.
- Punkty kontrolne, boss i artefakt: strażnicy już nie pilnują kryształów (pokonany nic nie zostawia), a pasek na dole pokazuje postęp celu zamiast kryształów.
- Animacje bitwy: jednostki obracają się płynnie (zamiast przeskoku na lustrzane odbicie), zawsze są zwrócone w stronę ruchu i celu, a kolejność to ruch, obrót, atak. Komputer czeka z następną akcją, aż skończy się pokaz poprzedniej (cios, trafienie, śmierć), więc ataki nie nakładają się. Okno znalezionego skarbu i podsumowanie bitwy pojawiają się dopiero po pokazie ostatniego ciosu. Czarny Smok jest tak duży jak Złoty.
- Samouczek zna cel gry: w przetrwaniu, punktach kontrolnych, bossie i artefakcie pierwsza podpowiedź mówi, o co naprawdę chodzi, a nie o kryształy i Drzewo.
- Cel „Przetrwanie”: strażnicy zostali, ale już nie chronią kryształów (pokonany nic nie zostawia), a w miejscu kafelka Drzewa jest zwykłe pole. Na dole ekranu licznik przetrwanych rund zamiast kryształów. Poziomy trudności przestrojone.
- Mapa „Wyspy”: kanały między wyspami to teraz widoczna od początku woda (nowy kafelek), więc od razu widać trzy wyspy, a mosty to luki w wodzie. Wcześniej kanał był kolumną ukrytych pól i mapa wyglądała jak zwykły prostokąt.
- Wersja cyfrowa: karta strzelca (np. Elfa Druida) pokazuje Atak z premią strzelca (+1), czyli tyle, ile jednostka naprawdę zadaje, a nie tylko wartość wydrukowaną.
- „Leśny Tropiciel” (i „Nocny Zwiadowca”) daje dodatkowy punkt ruchu od razu po wyborze, a nie dopiero w następnej turze. Pasek ruchu bohatera na mapie pokazuje teraz wszystkie punkty (też te z umiejętności, pomocy dla dziecka i wyposażenia), np. cztery zamiast trzech.
- Balans wersji cyfrowej po naprawie Nocnej Zasadzki: przestrojone poziomy z rozwojem bohatera (Łatwy był za trudny, Trudny w kooperacji dla dwóch graczy za łatwy) i kilka komórek bez rozwoju.
- Naprawiono Nocną Zasadzkę Nietoperza Cienia: dodatkowe obrażenia (+3) nie były doliczane do ciosu, który jej używał, choć podgląd je pokazywał. Boty z nietoperzem biją teraz tak, jak mówi karta.
- Menu główne podzielone na trzy ekrany: najpierw wybór wersji (planszowa albo cyfrowa, z opisem), potem ustawienia gry (tryb, poziom, cel, kształt i wielkość mapy, trudność, liczba graczy), na końcu miejsca przy stole z opcjami (samouczek, pełny ekran). „Twoje partie” ze statystykami zostały na pierwszym ekranie. Ziarno losowania zniknęło z menu. Wszystkie własne ustawienia (rozwój bohatera, rodzaj bitew, ułatwienia, utrudnienia, remis inicjatywy) są teraz pod poziomem „Własne ustawienia”, a trudność to tylko Łatwy, Normalny i Trudny.
- Tryb rodzinny w kooperacji (wersja cyfrowa): przy miejscu gracza można zaznaczyć „Dziecko”. Bohater dziecka ma więcej życia i ruchu, a przycisk „Podpowiedź” mówi, co zrobiłby komputer, i podświetla pole na mapie.
- Ekran startu (wersja cyfrowa): wybór poziomu gry. „Poziom 1: Przygoda” to prosta gra z planszówki, „Poziom 2: Wyprawa” odblokowuje cele, kształty map i rozwój bohatera, a „Własne ustawienia” pozwalają przełączać wszystko osobno.
- Rozwój bohatera: artefakty (broń, zbroja, buty) znajdowane w skrzyniach na mapie, u pokonanych strażników i po wygranych walkach; na mapie pojawiają się też kapliczki (punkty doświadczenia) i obozy najemników (wracają polegli pomocnicy).
- Wersja cyfrowa, opcja „Rozwój bohatera”: bohaterowie zbierają punkty doświadczenia z bitew i skarbów, awansują do 5 poziomu i przy każdym awansie wybierają jedną z trzech umiejętności (większa siła, życie, szybkość, ruch na mapie, wsparcie pomocników albo skarb).
- Narzędzie dla autora: `make sim-cele` pokazuje w minutę i pół, jak często wygrywa Przymierze w każdym celu i na każdym kształcie mapy.
- Wersja cyfrowa: kształt mapy „Wyspy” (trzy wyspy rozdzielone wodą, dojście po mostach) oraz gotowe, ręcznie narysowane mapy „Cieśnina” i „Dolina”, wybierane w ekranie startu.
- Nowy cel przygody w wersji cyfrowej, „Artefakt”: w środku mapy leży Artefakt, a wygrywa strona, której bohater zaniesie go do własnej bazy. Niosący idzie wolniej, a poległy upuszcza Artefakt na polu, więc wróg może go przejąć.
- Nowy cel przygody w wersji cyfrowej, „Boss”: w środku mapy leży legowisko potężnego Bossa, którego wyzywają obie strony; rany Bossa zostają między walkami, a wygrywa ten, kto zada ostatni cios.
- Wersja cyfrowa: nowe kształty mapy przygody, „Prostokąt” (Drzewo w środku, bazy po bokach) i „Pierścień” (obręcz wokół jeziora, do Drzewa wiodą dwie drogi). Wybierasz je w ekranie startu; Przymierze dostaje na nich skarby na start, żeby szanse były wyrównane.
- Nowy cel przygody w wersji cyfrowej, „Przetrwanie” (kooperacja): trzeba utrzymać przy życiu choć jednego bohatera przez kilka rund, a co dwie rundy w bazie Hordy pojawia się kolejny bohater. Wybierasz go w ekranie startu obok „Punktów kontrolnych”.
- Silnik: przywrócony przełącznik „jednostki zasłaniają strzał” (domyślnie wyłączony). Symulacje pokazały, że nie zmienia balansu, więc w grze strzał zasłaniają tylko przeszkody.
- Nimfa w wersji cyfrowej wygląda jak na swoim portrecie (miętowo-seledynowe włosy, korona z kwiatów i pnączy, złote ozdoby); nowe są wszystkie jej animacje (chód, atak, trafienie, śmierć), a śmierć nie ma już podwójnego upadku.
- Dzielna Kaczka: nowa animacja trafienia, skrzydła nie rozmywają się już w trakcie uderzenia.
- Ogr Żelazna Pięść: po śmierci leży w tej samej zgarbionej pozie, w której kończy się animacja, więc nie ma już skoku przy przejściu.
- Elf Druid: zielono-złota fala liści w ataku rozpływa się na brzegu kadru zamiast urywać się twardą krawędzią.
- Złoty Smok: płomień w ataku rozpływa się na prawym brzegu kadru zamiast urywać się twardą krawędzią.
- Czarny Smok ma nowy klip ataku: płomień jest wyraźniejszy i na prawym brzegu kadru rozpływa się zamiast urywać twardą krawędzią.
- Wydanie cyfrowe: jednostka, która rusza i od razu uderza (kliknięcie dalekiego wroga), najpierw dolatuje na miejsce, a dopiero potem atakuje i pokazują się obrażenia; poprawiona też śmierć, która przy niektórych ciosach odtwarzała się dwa razy (jednostka upadała, wstawała i upadała znowu).
- Na ekranie nowej gry jest przełącznik „Wersja: Cyfrowa / Planszowa” we wszystkich trybach (arena, kooperacja, przeciwko sobie); domyślna jest cyfrowa, a wybór gra pamięta. Bitwy w wersji cyfrowej mają jednostki w grafice 2D także w przygodzie, mapa świata zostaje z figurkami 3D.
- Wersja cyfrowa: komputer układa ogon dużej jednostki taktycznie, po stronie odwróconej od wrogów (głowa patrzy na nich), zamiast brać pierwsze wolne pole.
- Gra online: założyciel pokoju wybiera przy stole „Wersja: Cyfrowa / Planszowa” (domyślnie cyfrowa); działa po wdrożeniu serwera z nowym silnikiem.
- Wersja cyfrowa: jednostki 2D są rysowane w rozdzielczości ekranu (z uwzględnieniem powiększenia planszy i gęstości pikseli), więc nie wyglądają już na rozpikselowane.
- Wersja cyfrowa: klatki animacji jednostek są ostrzejsze (512 px zamiast 320 px, wyższa jakość kompresji); grafika jednostek waży łącznie ok. 104 MB.
- Wersja cyfrowa ma własne liczby bohaterów: Złoty Smok bije najmocniej (7 A, ale tylko 7 Ż), Prastary Niedźwiedź ma najwięcej życia (12 Ż, wolny), Król Jednorożców jest najszybszy (10 S); Czarny Smok dostaje 6 A. Planszówka zostaje bez zmian, a w symulacjach każdy bohater wygrywa na arenie 48–52% gier.
- Wersja cyfrowa: karty bohaterów na ekranie nowej gry i przed bitwą na arenie pokazują cyfrowe Życie, Atak i Szybkość (np. Jednorożec ma 10 S).
- Pod maską: cel gry (kryształy do Drzewa i rytuał Hordy) jest teraz wymiennym modułem, żeby można było dodawać nowe cele; wyniki gier bez zmian.
- Wersja cyfrowa: na ekranie nowej gry (kooperacja, rywalizacja) jest wybór „Cel”: kryształy do Drzewa albo „Punkty kontrolne” — trzy punkty na mapie (środkowy wart 2, boczne po 1); kto trzyma więcej punktów przez kilka rund z rzędu, wygrywa. Punkty oznaczają sztandary na mapie, a panel „Cele” i pasek na dole pokazują, kto ile trzyma i jak długo.
- Wersja cyfrowa: wyrównany poziom trudności przygody. Na bardzo długiej mapie w dwóch graczy jest trudniej (Horda startuje ze skarbami), Trudny na punktach kontrolnych dla jednego gracza jest łatwiejszy, a wygrane Przymierza w kooperacji i rywalizacji mieszczą się w pasmach: Łatwy 70–90%, Normalny 45–65%, Trudny 30–50%. Gra planszowa bez zmian.
- Wczesna wersja wydania cyfrowego, do wybrania na ekranie nowej gry w trybie Arena („Zasady: Cyfrowe (w budowie)”): arena z poziomymi heksami jak w Heroes III, ciemniejsze tła z różnymi przeszkodami (także zajmującymi dwa pola, jedna pod skosem), wszystkie 16 jednostek jako animowana grafika 2D (chód lub lot, atak, trafienie, śmierć, zostają jako trupy), duże jednostki na dwóch polach, cienkie paski życia, obrażenia pokazują się w chwili uderzenia animacji, a po ostatnim ciosie widać jeszcze chwilę śmierć przed wynikiem. W tym trybie ruch bez ataku kończy turę (strzelec nie może ruszyć się i strzelić, ma za to +1 do ataku). Zasady klasyczne zostają bez zmian.
- Dzielna Kaczka ma już swój malowany portret i prawdziwą figurkę 3D (zamiast tymczasowych rysunków); ikony umiejętności Kaczej Furii są jeszcze tymczasowe.
- Sekret: pięć kliknięć w herb Przymierza na ekranie nowej gry budzi Dzielną Kaczkę — kruchego (3 Ż), bardzo szybkiego (10 S) bohatera z atakiem 6 i umiejętnością Kacza Furia: gdy jej atak zabije wroga, od razu aktywuje się jeszcze raz.
- Instrukcja (w grze i do druku) nie ma już strony z okładką: okładka segregatora jest osobnym plikiem, a instrukcja zaczyna się od wiadomości od autora.
- Wersja do druku: w folderze `do_druku/` leżą też okładka segregatora (`okladki_przod_tyl_grzbiet.pdf`) i żółte logo na pudełko (`logo_zolte_120mm.pdf`, `logo_zolte_przezroczyste.png`).
- Wersja do druku: z planszy areny zniknął napis „tnij tu: środek planszy”, który zostawałby widoczny na przyciętej połowie; linia cięcia leży w pasku, który się odcina.
- Wersja do druku: rewersy kart (jednostek i skarbów) mają całą ramkę zamiast uciętych brzegów, kafelki mapy mają 7 mm przerwy zamiast 4 mm, a plansza areny ma całą ramkę także na bokach, górze i dole.
- Okładka w lepszej jakości (pełne 300 DPI zamiast powiększanego obrazka): ostrzejsza w menu głównym, w instrukcji w grze i w wersji do druku.
- Nowa okładka (zmienione widoki niektórych postaci): w menu głównym gry, na okładce instrukcji w grze i w wersji do druku.
- Plan wersji planszowej: okładka segregatora (przód, tył, grzbiet 10 mm) i żółte logo na przezroczystym tle na pudełko, z uwagą, na czym je wydrukować.
## 2.1.0 — 2026-10-29

- Instrukcja, rozdział 17: wariant „na szybko” podaje farby w kolorze frakcji (zieleń, bordo, granat) i ten sam kolor na podstawkę; wariant „porządniej” ma pełną paletę z nazwami farb na wszystkie 15 figurek, cienie i wskazówki mieszania; z nagłówka zniknęła uwaga o drukarce.
- Plan wersji planszowej: lżejsze pudełko — sklejka topolowa 3 mm (dno 4 mm), listewki 10 × 10 w narożnikach, wyjmowana półka nad figurkami, figurki w piance EVA 10 mm z otworami Ø 35 mm (sześciokątna podstawka 30 mm ma 34,6 mm między rogami, więc otwornica 30 mm nie wystarczy), orientacyjna waga i lista cięcia.
- Instrukcja (poprawki): okładka nie jest liczona do numeracji stron; „Przymierze Świtu” na stronie opowieści ma zielony nagłówek; nazwa gry i rozdziału w stopce nie są już „przekreślone” linią ramki; liczby przy znacznikach („× 6”) zawsze stoją w osobnej linii; punkt „Skarby i strażnicy” w przygotowaniu ma numer 4 (kolejne przesunięte); bazy Przymierza i Hordy mają przezroczyste tło; obrazki aren pokazują aktualny układ przeszkód i obwódki; strona „Słowo na drogę” bez linijek „Drogi / Droga” i „Autor gry”; nowy rozdział 17 „Malowanie figurek” (malowanie na szybko drybrushem albo porządniej, techniki, sprzęt i farby) na jednej stronie; na gęstych stronach więcej zapasu, żeby tekst nie wychodził poza ramkę.
- Menu główne: w panelu po prawej karta jednostki jest teraz na górze, a pod nią większa figurka 3D.
- Wersja do druku: `make druk` robi gotowe PDF-y na drukarkę domową (A4, 300 DPI) — instrukcję, karty jednostek i skarbów z rewersami, 121 kafelków mapy z rewersami, dwustronną planszę areny na 4 arkuszach, naklejki na znaczniki z drukarki 3D, kość i tor rund, okładkę, logo i etykiety na pudełko i grzbiet segregatora.
- Instrukcja: nowa strona „Rady na pierwsze wyprawy” (wskazówki dla Przymierza, Hordy i na arenę); karty jednostek mają w wersji do druku 8 × 11,2 cm — tak jak karty w grze.
- Instrukcja ma 40 stron: na drugiej stronie miejsce na wiadomość od autora, „Zasady w obrazkach” (cała gra w ośmiu obrazkach na pierwszą partię), przykład tury na mapie i przykład początku bitwy krok po kroku. Przygotowanie mówi, jak rozłożyć karty skarbów (stos skarbów mapy i talia skarbów), a rozdział 7 nie twierdzi już, że bitwa kończy ruch.
- Wersja do druku: wszystko, co potrzebne do papierowej wersji gry (wymiary, figurki do druku 3D, instrukcja do edycji), jest teraz w jednym folderze `docs/wersja_planszowa/`.
- Punkty za partię z ustawieniem „pojedynki na planszy”: od kiedy Złoty Smok używa w pojedynku Słonecznego Blasku, to ustawienie wyraźnie ułatwia grę Przymierzu, więc wygrana Przymierza daje mniej punktów, a wygrana Hordy w rywalizacji więcej. Instrukcja (rozdział 13) mówi, komu pojedynki sprzyjają.
- Instrukcja: karty strażników do pojedynku (błękitny rewers) — w liście elementów (18 kart jednostek), przy strażnikach (z obrazkami kart), w zasadach pojedynku i w ściągawce.
- Karty strażników do pojedynku są w grze: w pojedynku strażnik pokazuje swoją kartę pojedynkową (błękitna obwódka, napis „Pojedynek”), a wszystkie trzy są w „Zasadach i kartach → Jednostki”. Zwykła karta strażnika nie ma już liczby Życia w nawiasie.
- **Zmiana zasad:** w pojedynku na planszy strażnik walczy osobną kartą: Cyklop ma Kamienną Skórę (każdy cios w niego o 1 mniej, 14 Życia), Gryf Złodziejski Szpon (gdy zrani, odzyskuje 1 Życie, 10 Życia), a Hydra Odrastające Głowy (na początku swojej aktywacji odzyskuje 2 Życia, 12 Życia). Bot Przymierza w pojedynku używa Słonecznego Blasku.
- Figurki 3D: wszystkie 15 z nowych modeli autora (także Pegaz, Pająk Jaskiniowy, Hydra i Król Jednorożców), każda poniżej 2,5 MB. W instrukcji każda frakcja ma swoją stronę: większe figurki bohaterów, pod nimi mniejsze figurki pomocników.
- Figurki 3D obracają się wolniej, a ruch ma dwie fazy: najpierw obrót w miejscu, potem przesunięcie (tak samo przed atakiem: obrót do celu, potem cios).
- Areny: przeszkody nie wchodzą już na sąsiednie pola (podwójne są obrócone wzdłuż swoich dwóch pól), a ich obwódka jest ciemnożółta na obu arenach.
- Figurki 3D nie mają już kolorowej poświaty — tylko aktywna figurka ma cienką żółtą obwódkę wokół podstawki.
- Instrukcja, rozdział 1: krople obrażeń są dwustronne (6 × „1” / „2”, 10 × „3” / „5”), a znaczników Żywotności i Ochrony jest po jednym — tyle, ile naprawdę może być potrzebne w jednej bitwie. Róg Odwagi oznacza się dwoma znacznikami Wzmocnienia Ataku.
- Instrukcja: figurki są pokazane jako rzuty modeli 3D z gry, każda podpisana, a strażnicy na osobnej stronie. Narzędzia: `make figurki` robi te rzuty od nowa.
- Figurki 3D: nowe, dokładniejsze modele 11 jednostek (Goblin Szaman jest przy tym kilka razy lżejszy); Cyklop, Gryf, Hydra i Władca Wilkołaków mają figurki także w wersji z GitHuba.
- Bitwa: Złoty Smok po Słonecznym Blasku ma własny znacznik „+3 Ataku” (znika po jego ataku), Eliksir Żywotności ma nowy znacznik „+4”, a pasek aktywacji pokazuje znaczniki aktywnej jednostki. Oba znaczniki są też w instrukcji.
- Instrukcja, rozdział 1: lista elementów z pudełka ma rozmiary (kafelki, plansza, karty, figurki, kryształy, tor rund) i nowy znacznik „+3 Ataku” Złotego Smoka.
- Wersja do druku: wymiary znaczników (Ø 23 mm), kropli obrażeń, toru rund, znacznika rundy i kryształów są już ostateczne — wszystkie te elementy będą drukowane w 3D.
- **Zmiana zasad:** bitwa nie kończy już ruchu. Wejście na pole wrogiego bohatera albo strażnika kosztuje tyle punktów ruchu, ile koszt terenu tego pola (jak każdy krok), a po wygranej bohater może iść dalej. Zasada jest też w instrukcji i w „Zasadach i kartach”.
- Figurki 3D: na mapie i na arenie bohaterowie i pomocnicy stoją jako trójwymiarowe figurki — obracają się w stronę ruchu, odwracają do celu przy ataku, a pierścień wokół podstawki pokazuje stronę, aktywną jednostkę i cel. W menu obok karty bohatera obraca się jego figurka. Na słabszym sprzęcie figurki można wyłączyć w Opcjach. Mają je wszystkie jednostki, także strażnicy kryształów — na mapie stoją przy pilnowanym krysztale.
- Nowe portrety Hydry i wszystkich jednostek Mrocznej Hordy — na kartach, w kolejce bitwy, w oknie szczegółów i przy wyborze bohatera, a także w instrukcji.
- Telefon, mapa świata: mapa zajmuje całą ramkę (runda jest na dolnym pasku), można ją przybliżać i oddalać przyciskami +/− albo dwoma palcami, a na początku tury mapa sama przewija się do aktywnego bohatera.
- Opis pola na mapie nie zasłania już planszy: myszką pojawia się po chwili jako mała notka obok pola, a na ekranie dotykowym dotknięte pole jest opisane w jednym pasku na dole mapy.
- Telefon trzymany poziomo: okna (zasady, opcje, dziennik) mają mniejsze marginesy, więc mieści się w nich więcej.
- Telefon trzymany poziomo: mapa albo arena z lewej, panel z prawej, wszystko na jednym ekranie. Na arenie telefon pokazuje same pola (bez szerokiej malowanej ramki), więc heksy są większe; ostatni atak jest opisany na dole areny, a nie pod tytułem bitwy.
- Boty lepiej oceniają atak na pole z kilkoma bohaterami: liczą się z obrońcą o największym Życiu, tak jak gra.
- Silnik gry działa kilka razy szybciej (symulacje ok. 8×), a wynik każdej partii jest identyczny — pilnuje tego nowy test „złotych” partii.
- Narzędzia: `make zrzut` robi mały zrzut ekranu gry w przeglądarce bez okna (desktop, telefon pionowo i poziomo, cały ekran albo jeden element).
- Narzędzia: `make sim` domyślnie bez kości obrażeń (opcja `dice`), `make sim-tabele` działa na czystym repo, nowe `make test-slow`, a `make test-engine` i `make test-ui` uruchamiają wszystkie swoje testy.
- Podgląd obrażeń nad wrogiem liczy dokładnie tak jak gra (np. Ogr z Kamieniem Ochrony: Twardogłowy działa przed Kamieniem, więc cios za 2 pokazuje −0), a gdy cios przyjmie Opiekun Gaju, podgląd to mówi.
- Zapis partii w trybie Arena jest w menu opisany jako „Arena”, a nie „Rywalizacja”.
- Esc zamyka każde okno (także czat, „Dla testerów”, „Od Twojej ostatniej tury” i znaleziony skarb), a skróty literowe nie działają, gdy jakieś okno jest otwarte.
- Figurki na mapie i na arenie są większe (mogą lekko wchodzić na sąsiednie pola), a zamiast jednolitych pierścieni otacza je delikatna, rozmyta poświata w kolorze strony.
- Bitwa: przycisk „Zasięg wrogów” zastępuje Ctrl — przytrzymany nad dowolną jednostką pokazuje, dokąd może dojść (niebieskie pola) i kogo dosięgnie (czerwone).
- Figurka obok karty bohatera w menu nie miga już przy szybkim przełączaniu bohaterów, a menu nie tworzy przy tym coraz to nowych płócien 3D.
- Bitwa przy szybkich botach: animacje ataków już się nie zacinają — figurka robi wypad przy każdym ataku, a liczby obrażeń i ślady ciosów znikają jak trzeba. Na telefonie arena nie przewija się po każdym trafieniu, tylko gdy zmienia się aktywna jednostka.
- Druga partia w tej samej sesji nie pokazuje już na starcie fałszywego „Znaleziono skarb!”, a podsumowanie „Od Twojej ostatniej tury” nie miesza wpisów z poprzedniej partii.
- Gra online: napis „Utracono połączenie z serwerem — łączę ponownie…” pojawia się tylko wtedy, gdy gra naprawdę łączy się ponownie (a nie np. po wygaśnięciu sesji).
- Strzelec, który ma wroga tuż obok, widzi nad nim kursor strzały, a nie miecza — i tak strzela, a nie bije wręcz.
- Narzędzia: `make modele` robi lekkie figurki do gry z modeli do druku (ok. 1–1,5 MB zamiast 120–200 MB); galeria `?figury` pokazuje każdą z czterech stron.
- Narzędzia: testy interfejsu korzystają ze wspólnych pomocników (`tests/helpers/ui.ts`: przygotowanie jsdom, szukanie przycisków, zamykanie okien).
- Mapa świata: ślad drogi bohatera i odsłanianie pól liczone porządniej (bez zmian w wyglądzie).
- Narzędzia: powtarzające się rozmiary przycisków są klasami CSS (`btn-bar`, `chip`, `btn-dialog`…), wygląd bez zmian.
- Narzędzia: domyślni bohaterowie przy nowym stole są wspólni dla gry lokalnej i pokoju online (`defaultHeroes`).

## 2.0.1 — 2026-10-23

- „Zgłoś błąd” wysyła zgłoszenie prosto do twórcy gry, razem z partią — także z gry online. Opinie z „Dla testerów” wysyła przycisk „Wyślij do twórcy” (bez internetu wciąż można pobrać plik); „Dla testerów” jest teraz także w menu gry online (`03e0e5a`).
- Narzędzia: `make zgloszenia` pobiera z serwera nowe zgłoszenia błędów i opinie, odtwarza błędy i podsumowuje opinie (`03e0e5a`).
- Po wydaniu nowej wersji gra raz pokazuje okienko „Nowa wersja — co nowego” ze zmianami od Twojej ostatniej wizyty (`5deeb5b`).
- „Historia zmian” nie pokazuje już numerów technicznych przy niektórych wpisach (`5deeb5b`).

## 2.0.0 — 2026-10-23

- Narzędzia: `make sim-tabele` — czytelne tabele z % wygranych Przymierza w każdym trybie, mapie i poziomie oraz z tym, jak przegrywa (wybici bohaterowie, rytuał, limit rund) (`0f1b64f`).
- Gra online (wersja próbna): przycisk „Gra online” w menu — konto (nick i hasło), pokój z kodem dla znajomych, ustawienia stołu, zajmowanie miejsc i czat; partię we wszystkich trybach prowadzi serwer gry. W trakcie gry: czat, odliczanie, gdy ktoś się rozłączy, i „Oddaj botowi”. Podczas `npm run dev` gra łączy się z serwerem uruchomionym lokalnie (`d73b84d`).
- Gra online: tempo botów ustawia założyciel pokoju (w lobby i w Opcjach) dla wszystkich graczy; na przycisku „Czat” liczba nowych wiadomości (`a503c65`).
- Narzędzia: `make silnik` — silnik gry jako pakiet dołączony do wydania na GitHubie; z niego korzysta serwer gry online (`9fbbe08`).
- Dokumentacja: `docs/INFRASTRUKTURA.md` — gdzie działa gra i serwer, jak wydawać wersje i wdrażać zmiany (`112849c`).
- Punktacja i rozpoznawanie poziomu przeniesione do silnika gry, żeby serwer liczył ranking tak samo jak gra (`125e876`).
- Menu „najpierw online”: na starcie „Zaloguj się / Nowe konto / Graj bez konta” (bez konta — tylko gra na tym komputerze; wybór zapamiętany), a po zalogowaniu menu z „Nowy pokój”, kodem pokoju, „Gra na tym komputerze”, rankingiem top 10 (puchary dla miejsc 1–3, własne miejsce pod tabelą), listą graczy online z „Zaproś” i ogólnym czatem. Zaproszenia wyskakują w rogu ekranu (z dźwiękiem i odliczaniem), a gry przeciw komputerowi skończone po zalogowaniu trafiają do rankingu (`3f86dc5`).
- Bitwa: ikony statystyk w listach jednostek po bokach areny (i pod kartami w pojedynku) są białe, czytelne na ciemnym tle, i odsunięte od paska Życia (`f79eb4c`).
- Szczegóły pod prawym przyciskiem, jak w Heroesach: przytrzymanie prawego przycisku na polu mapy (teren, koszt ruchu, kryształ ze strażnikiem, skarb, stojący tam bohaterowie), jednostce na arenie (karta z bieżącymi wartościami, Życie, efekty), portrecie albo skarbie pokazuje okienko, a puszczenie je chowa. Krótkie kliknięcie prawym (np. na touchpadzie) zostawia okienko do następnego kliknięcia; na telefonie — przytrzymanie palca (`6b17291`).
- Kursory: złote także na polach mapy i areny i na jednostkach w bitwie (wcześniej systemowe); kursor mówi, co zrobi kliknięcie — but (ruch), miecz (atak wręcz, także strzelca na sąsiada), strzała (strzał), przekreślona strzała (przeszkoda zasłania cel, z podpowiedzią nad celem) (`5e90c41`).
- Arena: obrysy pól nie nachodzą już na siebie — każdy róg pola liczony z perspektywy planszy na jego własnej wysokości, więc sąsiednie pola mają wspólne krawędzie (`c36cbdb`).
- Enter w okienkach naciska ich przycisk potwierdzenia albo zamknięcia (np. „Dalej”, „Do ekwipunku”, „Zamknij”, „Zakończ turę” w pytaniu); okienka bez takiego przycisku zamyka. Nie działa na ekranie końca gry, żeby nie zacząć nowej przypadkiem (`167e25c`).
- Bitwa: atak jednym kliknięciem — jednostka walcząca wręcz klika wroga w zasięgu ruchu, podchodzi i atakuje. Stronę wybiera się kursorem (część wroga, w którą celuje mysz, jak w Heroes III); pole, z którego nastąpi atak, świeci się na złoto, a nad wrogiem widać obrażenia. Na telefonie pierwsze dotknięcie pokazuje pole, drugie atakuje (`34556ea`).
- Kursory z nowych grafik: zwykły, but (ruch), skrzydło (ruch jednostki latającej w bitwie), miecz, strzała i przekreślona strzała; miecz i strzały obracają się w stronę ataku — miecz od pola, z którego jednostka uderzy, strzały od strzelca do celu (na mapie miecz od bohatera do pola z walką) (`77e1693`, `c80f70b`).
- Prawy przycisk nigdy nie otwiera menu przeglądarki (należy do gry); w polach tekstowych kopiowanie i wklejanie działa skrótami Ctrl+C / Ctrl+V (`bcde321`).
- Arena: równa złota siatka pól rysowana przez grę na planszy — na malowanych arenach sąsiednie heksy miały osobne obwódki, które nie zawsze leżały na sobie (podwójne krawędzie, jasne pola startowe nachodzące na sąsiadów) (`7a97561`).

## 1.3.0 — 2026-10-22

- Narzędzia: przebudowa instrukcji (`scripts/assets/manual.py`) nadpisuje pliki zamiast kasować folder, przez co działający serwer deweloperski pokazywał w zakładce „Instrukcja” menu gry zamiast instrukcji (`9b73c58`).
- Notatki projektowe: zasady nowego trybu Arena (`d8f75e1`).
- Arena, część 1: zasady w silniku gry (wybór pomocników, losowanie skarbów A, B, B, A ze wspólnej talii, jedna bitwa) i bot na trzech poziomach; ekrany jeszcze w budowie (`4cbdc11`).
- Narzędzia: symulacje balansu Areny (`scripts/sim/arena.ts`): każdy skład Przymierza przeciw każdemu składowi Hordy (`d227c4b`).
- Arena, część 2: tryb „Arena (jedna bitwa)” w menu — przeciw komputerowi (Łatwy / Normalny / Trudny) albo drugiemu graczowi; ekran przed walką, losowanie skarbów (przy dwóch graczach zakryte, dopóki strona ich nie odsłoni), ekran końca; w „Twoich partiach” osobny wiersz Areny i 1 / 2 / 3 pkt za wygraną z komputerem (`86a53c2`).
- Instrukcja: nowy rozdział 15 „Arena — szybka bitwa” (ściągawka to teraz rozdział 16) i sekcja Areny w „Podstawowych zasadach”; w notatkach wyniki symulacji Areny (`3309c1e`).
- Notatki projektowe: punkty za Arenę (1 / 2 / 3) zaakceptowane (`b064e71`).
- Narzędzia: symulacje Areny przyjmują zmiany testowe (`SIM_OVERRIDE`) i zapisują wyniki do porównań (`1a42647`).
- Narzędzia: porównywanie zestawów zmian jednostek z wynikami wyjściowymi na Arenie i w całej grze (`scripts/sim/tune.ts`) oraz testowe warianty zdolności Zew Krwi i Twardogłowy (domyślnie wyłączone) (`7c8a91f`).
- Notatki projektowe: założenia i ustalenia nowego balansu jednostek (bez budżetu statystyk, specjalizacje, limit ±5 punktów) (`adcc12f`).
- Balans jednostek: Władca Wilkołaków S 7, a Zew Krwi daje +1 A do każdego ataku na rannego wroga (zamiast raz na bitwę +2 A); Król Jednorożców S 8 i Szarża Światła +2 A; Ogr Żelazna Pięść Ż 10 (`40372c7`).
- Arena: przy losowaniu skarbów Horda widzi 4 karty zamiast 3 (bez tego Przymierze wygrywało ok. 55% starć); okienko wyboru mieści 4 karty w jednym rzędzie (`0bcd3d5`).
- Bitwa: chodzące jednostki nie przechodzą już przez pola zajęte przez sojuszników (zgłoszenie z 22 października 2026); opis w „Podstawowych zasadach” (`e684e4c`).
- Instrukcja i punkty po nowym balansie: statystyki i zdolności w rozdziale 2 (z nowymi obrazkami kart Wilkołaka, Jednorożca i Ogra), zasada ruchu w bitwie, 4 karty dla Hordy na Arenie, przeliczone tabele trudności w rozdziale 13 i oceny w punktach; w notatkach wyniki balansu i lista zmian dla wersji papierowej (`bdf0d90`).

## 1.2.0 — 2026-10-22

- Historia zmian w repozytorium: lista commitów w każdej wersji (`1667367`).
- Instrukcja, rozdział 13: tabele trudności tylko dla poziomów Łatwy, Normalny i Trudny; w rywalizacji osobne kolumny Przymierza i Hordy w kolorach frakcji (`1cb09f8`).
- Menu: remis inicjatywy jest teraz ustawieniem Własnego poziomu (domyślnie obrońca pierwszy), samouczek stoi nad zasadami testowymi (`14d9a91`).
- Menu, „Twoje partie”: procent wygranych, punkty za wygrane (długość mapy × zmierzona trudność, najwyżej 30) i okienko „Dokładne dane” z tabelą według trybu, mapy i poziomu. Nieukończone partie się nie liczą (`0047738`).
- Wprowadzenie przy pierwszym uruchomieniu: pokaz slajdów z opowieścią i podstawowymi zasadami (grafiki w przygotowaniu); przycisk „Wprowadzenie” w menu pokazuje je ponownie (`eca6c54`).
- Poprawiona podpowiedź w menu o liczbie bohaterów automatu zła (`c237c05`).
- Kooperacja na poziomach Łatwym i Normalnym: automat zaczyna z tyloma bohaterami Hordy, ilu jest graczy, a gdy polegną wszyscy, w bazie Hordy pojawia się kolejny. Poziom Trudny bez zmian (`a46d086`).
- Instrukcja i punkty uwzględniają posiłki Hordy: rozdziały 4, 12 i 13, nowe oceny trudności kooperacji (`d621403`).
- Notatki projektowe: wyniki symulacji posiłków Hordy zaakceptowane (`19b98db`).
- Historia zmian w grze: kliknięcie numeru wersji w menu głównym otwiera okienko z wersjami, datami i zmianami; ten plik prowadzony po polsku (`54c7e38`).
- Wprowadzenie z prawdziwymi ilustracjami (9 slajdów, JPG zamiast PNG: 3,6 MB zamiast 24,6 MB) i łagodniejszy ruch kamery (`e5920d6`).
- Pełny ekran jak F11: przycisk w prawym górnym rogu (obok muzyki) i ustawienie „Pełny ekran przy uruchomieniu” — gra przechodzi na pełny ekran przy pierwszym kliknięciu albo klawiszu; Esc wraca do okna (`b54281e`).
- Ekran tytułowy przy każdym otwarciu gry: logo, hasło i przycisk START, który włącza pełny ekran i muzykę, a za pierwszym razem prowadzi do wprowadzenia (`cdfb484`).
- Ekran tytułowy wczytuje w tle muzykę menu i (przy pierwszym uruchomieniu) grafiki wprowadzenia, więc po kliknięciu START nic nie doczytuje się na oczach gracza (`9167c7a`).
- Poprawione grafiki: nowa okładka (tło menu i ekranu tytułowego, okładka instrukcji) i nowe ilustracje pięciu slajdów wprowadzenia (strażnicy, jak wygrać, wędrówka, bitwa, tryby gry) (`bb144e7`).
- Poprawka: zamknięcie dziennika zdarzeń wywracało grę („Błąd interfejsu: n is not a function”) w nowszych przeglądarkach opartych na Chrome, np. Operze; zgłosił Filip (`d3e3f39`).
- Narzędzia: analiza zgłoszeń (`make report`) czyta też pliki testerów z „INFO DLA TESTERÓW” i pokazuje ich uwagi (`b96531b`).
- Poprawka: liczba na kropli obrażeń w bitwie stoi teraz na środku kropli i nie wystaje poza nią (cyfry równej wysokości, mniejsza czcionka dla liczb dwucyfrowych) (`e6484e6`).

## 1.1.0 — 2026-10-22

- Balans: szybkości bez remisów (Przymierze parzyste, Horda nieparzyste), prostszy automat zła, poziomy Łatwy i Trudny, limity rund 8 / 12 / 18 / 24, skarby Przymierza na start na długich mapach, 6 Eliksirów Odrodzenia (`51f6d15`).
- Interfejs: numer wersji w menu, poziom Łatwy, tor rund z 24 gniazdami, animacja chodzenia jednostek na arenie (`36cd3ec`).
- Grafika: areny z przeszkodami dopasowanymi do pól (dwie zajmują po 2 pola), nowe znaczniki i tor rund, portret Zwoju Magicznej Strzały, arkusze figurek (`7911897`).
- Instrukcja 1.1: nowe zasady i poziomy, skarby automatu, figurki, tabele trudności (`bd6f9bf`).
- Zgłoszenia błędów od testerów z 21 października 2026 (`9b41cce`).

## 1.0.0 — 2026-10-21

- Pierwsza wersja cyfrowego prototypu: silnik zasad, boty, gra na jednym urządzeniu, mapa przygody i bitwy na arenie (`5f86ad0`).
- Usprawnienia interfejsu: animacje bitew, odkrywanie skarbów, wygląd kart (`cddb9b0`).
- Wiele zmian w zasadach, interfejsie i grafice, zapis gry, samouczek (`3d3c4bb`).
- Gra dostępna w przeglądarce przez GitHub Pages (`84b5a7d`).
- Poprawka konfiguracji publikacji (`0b4120e`).
- Wersja 1.0: muzyka, informacje dla testerów i dziennik partii, znaczniki w bitwie (`d3e25d9`).
