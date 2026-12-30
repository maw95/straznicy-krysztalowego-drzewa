# Barwy przewodnie frakcji

Każda frakcja ma **jedną** barwę przewodnią. W niej jest tkanina herbu, klejnot na górze proporca i pole rewersu kafelków mapy;
złoto (ramka herbu, ciernie na rewersie, godło) zostaje złote u wszystkich. Herb nie może być wielobarwny.
Źródło wartości: `GUIDE` w `scripts/assets/crests_barwy.py` (strona poglądowa: `python3 scripts/assets/proporce_frakcji.py` → `.tmp/proporce/index.html`).

| Frakcja (`id`) | Barwa | Hex | Skąd |
|---|---|---|---|
| Przymierze Świtu (`dawn`) | szmaragdowa zieleń | `#2F8F4E` | tabela w docs/archiwum/FRAKCJE_PROPOZYCJE.md |
| Mroczna Horda (`horde`) | karmazyn | `#B22234` | j.w. (bordo), rozjaśnione |
| Dzikie Stado (`herds`) | skórzany brąz | `#7A4A28` | decyzja autora 27.12 (było: ochra) |
| Królestwo Umarłych (`undead`) | prawie czarny fiolet | `#2E1C4E` | decyzja autora 27.12; wcześniej grafit (23.12) i popielata zieleń |
| Żelazny Klan (`clans`) | stal | `#6A7686` | decyzja autora 27.12: po staremu, trochę ciemniej (było `#7C8896`) |
| Wolna Kompania (`free`) | burgund | `#6B1A33` | decyzja autora 26.11 (docs/frakcje/free.md) |
| Dwór Wiecznego Szronu (`frost`) | perła / srebro | `#C9D6E2` | j.w. („biel / lodowy błękit”, lód nigdy niebieski w figurach); 27.12: na kartach jaśniej, litery na pasku ciemne |
| Pustynne Cesarstwo (`sands`) | jasne złoto | `#F0C22E` | decyzja autora 27.12 (było `#D9A93C`); w herbie, na rewersie i w tle miejsca odrobinę cieplejsze, bo w cieniu żółć zielenieje |
| Rój Puszczy (`swarm`) | mech i oliwka | `#8A8330` | `SEAT_TINT` (oliwka z umbrą); tabela mówi „fiolet-brąz”, ale herb i osada są oliwkowe |
| Bractwo Przypływu (`tides`) | morska zieleń (jadeit) | `#20927C` | j.w. |

## Co jest w tych barwach, a co jeszcze nie

- Herby (`cards/crests/<id>.png`): tkanina i klejnot w barwie przewodniej (Umarli i Rój przebarwieni, herb Klanu narysowany od nowa:
  młot na kowadle, bez pierścienia run, wyśrodkowany). Skrypt: `scripts/assets/crests_barwy.py --frames` (poprawia też herby w rogach ramek kart).
- Rewersy kafelków (`tiles/back_<id>.jpg`): układ jak u Hordy, godło wprost na polu, bez medalionu. Skrypt: `scripts/assets/rewersy_kafelkow.py`.
  Przymierze i Horda mają własne, ręcznie wybrane rewersy i skrypt ich nie rusza.
- Herb Królestwa Umarłych (17.12, od nowa): złoty kurhan z kamiennym wejściem i wiszącą latarnią na grafitowej tkaninie (do 23.12 popielatozielonej); całe godło jest złote
  (poprzedni miał zielony płomień, brązowe kamienie i czarną tkaninę). Kurhan i latarnia to Wieczna Warta oraz nazwy osad (Latarniany Gród, Siedem Kopców).
- **Ramki kart, wstążki, przyciski** (23.12, uwagi autora): jeden skrypt `scripts/assets/barwy_ui.py`. Proporzec w rogu karty to u wszystkich proporzec
  Przymierza (ten sam kształt, rozmiar i miejsce) w barwie frakcji, z samym godłem z herbu; nic nie jest naklejane na stary proporzec. Wstążki (`ui/wstazka_<id>.webp`),
  materiał przycisków (`ui/cloth_<id>.jpg`), obwódki portretów (`FACTION_RING` w `src/ui/common.tsx`) i klejnoty narożników mają te same barwy: Szron perłowy
  z ciemnymi literami (był granat), Umarli grafitowi (był fiolet; obwódka portretu jaśniejsza, `#62666F`, żeby było ją widać na ciemnym tle; klejnoty z onyksu), Rój oliwkowy (był morski), Przypływ jadeitowy (był błękit), Klan stalowy.
- **27.12:** herby Stada, Cesarstwa i Klanu, klejnoty narożników i tło okien Stada przebarwia też `barwy_ui.py` (`crests`, `corners`, `slate`); zaczyna od obrazów sprzed zmiany
  (commit `BEFORE` w skrypcie), więc można go puszczać wiele razy. Potem `lekkie_webp.py`. Umarli też stamtąd.
- **27.12, druga runda uwag:** herb Roju to kuty grzyb w żuwaczkach jelonka na jaśniejszej oliwkowej tkaninie (`swarm_crest`, godło `scripts/assets/godlo_roju.webp`; wybór autora, bo okrągły grzyb z kropkami był zbyt bajkowy); klejnoty Klanu stalowoszare
  (`GEM`, `CORNER`), jego karty i rewers jaśniejsze; tło okien (`SLATE`) Cesarstwa bardziej żółte, Szronu dużo jaśniejsze i perłowe (kremowe litery mają na nich ciemny cień, `styles.css`);
  rewers Szronu prawie biały. Umarli: **prawie czarny fiolet** (wybór autora po obejrzeniu pełnych kompletów w czerni i w fiolecie); obwódka portretu jaśniejsza (`#5E4391`), żeby było ją widać na ciemnym tle. `OUT` w obu skryptach zapisuje próbę obok gry.
- **29.12 (uwagi autora), Rada Osady:** linie drzewka to u wszystkich frakcji cienka złota nić z cieniem (wybór autora: wariant A), bez klejnotów i wzorów w poprzek; przy wybranym budynku płynnie pojawia się i znika słaba, szeroka poświata w barwie frakcji (`.tree-light`; wyraźny pasek był zbyt silny). Podświetlenie wybranego budynku: `FACTION_GLOW` w `src/ui/common.tsx`. Obręcze budynków `ui/rada/ring_<id>.webp` (lokalny model, `scripts/animacje/obrecze.py`) trzymają się jednego stylu (wzór autora: Przymierze i Umarli): smukły wieniec, drobne zdobienia równo po całym okręgu, bez klejnotów i bez dużych ozdób (pierwsza wersja z rogami, koroną i promieniami była zbyt wielka i napakowana). Przymierze liście dębu; Horda czerwony lakierowany pierścień z drobnymi kłami (ciernie były zbyt podobne do Umarłych); Stado pleciony rzemień, kość i pióra; Umarli czarne ciernie; Klan stalowa plecionka; Kompania mosiężny laur z burgundową wstążką; Szron oszronione gałązki; Cesarstwo złote płatki lotosu; Rój korzenie, mech i grzybki; Przypływ srebrne fale, wodorosty i perły.
