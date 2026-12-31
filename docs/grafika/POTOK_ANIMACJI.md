# Potok animacji jednostek (wideo z AI)

Stan na 4.11.2026, po teście na Złotym Smoku. Decyzje: `DECYZJE.md`. Skrypt czyszczący: `scripts/animacje/clean_frames.py`.

## Zestaw animacji na jednostkę

- **Stoi:** nieruchomy obraz (bez animacji bezczynności).
- **Ruch:** jednostka chodząca: pętla chodu (jeden klip). Jednostka latająca: **wzbicie, lot (pętla), lądowanie**; wzbicie i lądowanie
  trwają tyle samo niezależnie od dystansu, pętla lotu jest powtarzana tyle razy, ile trzeba. Prędkość przesuwania po planszy ustala kod.
- **Atak:** klip (3 s, tylko klatka początkowa); jednostka wraca do pozy stojącej, więc klip domyka się sam. Test: zionięcie Złotego Smoka.
- **Trafienie:** w kodzie (drgnięcie, błysk, cofnięcie); filmik tylko jeśli efekt nie wystarczy (jeszcze nie testowane).
- **Śmierć:** klip, ostatnia klatka zostaje na planszy jako trup (trup nie zajmuje heksa). Wskrzeszenie = ten sam klip od tyłu.
- Jednostka jest zwrócona w jedną stronę; druga strona to odbicie lustrzane w kodzie.

## Kroki

1. **Obraz bazowy** (Scenario, GPT Image 2.5 Flare, 1024 px): jednostka z boku na tle. Do wideo jednostka musi być na jednolitym
   **niebieskim tle** (`#0000FF`), zajmować do ok. 56% kadru (margines na skrzydła i ogon), stopy na stałej linii (y = 860 z 1024).
   Najprościej złożyć to lokalnie z PNG z przezroczystością (PIL), bez generowania od nowa.
2. **Pozy kotwiczne** (osobne obrazy, Flare, jakość `medium`, ok. 4 CU, z obrazem bazowym jako odniesieniem): np. martwa jednostka,
   poza lotu ze skrzydłami w górze. Zawsze sprawdzić liczbę kończyn (raz brakowało łapy).
3. **Wideo:** P-Video 2 (`model_pruna-p-video-2`), 720p, 24 kl./s, `saveAudio: false`, `promptUpsampling: false`, klatka początkowa
   (`image`) i opcjonalnie końcowa (`lastFrameImage`). Dokładnie 5 CU za sekundę (2 s = 10 CU, 3 s = 15 CU). Obrazy trzeba wgrać
   (`upload_asset` + `curl -X PUT` na wskazany adres + `upload_asset_complete`).
4. **Wycięcie tła:** `ffmpeg -vf "chromakey=0x0000ff:0.18:0.05" in.mp4 dir/f%03d.png`, potem `scripts/animacje/clean_frames.py`.
   ffmpeg: `pip install --target <katalog> imageio-ffmpeg` daje binarkę (systemowego ffmpeg nie ma).
5. **Pętla i złączenia:** dobierać punkty cięcia po różnicy obrazów (histogram różnicy kanału alfa lub jasności); ruch w punkcie
   cięcia ma jeszcze trwać (różnica między sąsiednimi klatkami > 4), inaczej jednostka „zastyga” na styku faz.

## Lekcje

- Deformacja jednego obrazu (siatka) daje rozciąganie rogów, łap i ogona: odrzucona.
- Wymuszenie dwóch skrajnych póz (klatka początkowa i końcowa) w krótkim klipie kończy się „cięciem” w 2 klatkach i trzymaniem
  pozy końcowej: ruch ma sens tylko tam, gdzie poza się naprawdę zmienia (wzbicie, śmierć). Do pętli machania lepiej dać
  **tylko klatkę początkową** i 3 s ruchu, a pętlę wyciąć w kodzie.
- Kotwica „w locie” musi być prawdziwą pozą lotu, nie stojącym obrazem przesuniętym w górę.
- Zielone tło i filtr `despill` psują złoto; niebieskie tło + `B = min(B, G)` działa.
- Filtr treści blokuje opisy przemocy (zablokowały: „struck down”, „collapses”, „crashes heavily”, „final”, „strength gives out”) i
  **mimo to nalicza koszt**. Działało: „sinks down heavily”, „settles down”, „defeat animation”, „rears up with a mighty roar”.
- Plan Starter: 2 równoległe zadania wideo. Ruch w klipach bywa skupiony na początku, potem poza jest statyczna.

- Atak (zionięcie, 4.11): działa za pierwszym razem z samą klatką początkową: wzięcie zamachu głową, wystrzał ognia, powrót do pozy. Ogień
  jest w klipie (czerwono-pomarańczowy, dobrze się wycina), ale ucina go prawa krawędź kadru: przy następnych klipach ataku dać
  jednostkę bliżej lewej strony kadru albo ogień dorobić w kodzie (cząsteczki) i prosić model tylko o ruch głowy.

## Pamięć i płynność (10.11.2026)

- Arkusz długiego klipu po spakowaniu (512 px, 73 klatki) ma ok. 19 megapikseli (80 MB po zdekodowaniu). Przeglądarka dekodowała go na głównym wątku
  przy pierwszym rysowaniu (200–400 ms zacięcia w środku ataku), nie mieściła w pamięci dekodera więcej niż kilku takich arkuszy i dekodowała je w kółko.
  Stąd przycinanie animacji walki, a w najgorszym razie spóźniona śmierć.
- Dlatego po `pack_unit.py` każdy folder przechodzi przez `python3 scripts/animacje/shrink_unit.py public/assets/jednostki/<folder>` (skala 0,75, co druga klatka,
  w `anim.json` `step: 2`, `fps: 12`; skrypt odmawia ponownego uruchomienia na tym samym folderze). Nowa jednostka powinna przejść ten krok od razu.
- Gra (`sprites.ts`) dekoduje arkusze z wyprzedzeniem poza głównym wątkiem (`createImageBitmap`), w kolejności: atak, trafienie, śmierć, reszta; jednostka stoi już na
  planszy, a klip, którego arkusz jeszcze nie dotarł, po prostu się nie rysuje. Po zmianie składu jednostek na planszy arkusze nieobecnych są zwalniane.
  `SpriteLayer` miesza dwie sąsiednie klatki (przezroczystość), więc ruch jest płynny przy 60 Hz mimo 12 klatek na sekundę w arkuszu.

## Gdzie to leży w repozytorium

Zaakceptowany zasób trafia do repo w tej samej sesji (CLAUDE.md, „Assets”), z wpisem w `assets.json`.
- `public/assets/jednostki/<jednostka>/`: arkusze klatek WebP z alfą (`stoi`, `martwy` jako pojedyncze obrazy; `atak`, `lot`, `wzbicie`,
  `smierc` jako siatka po 8 kolumn, klatki zapisane wierszami) i `anim.json` (rozmiar klatki, liczba klatek, 24 kl./s).
- `docs/grafika/jednostki/<jednostka>/`: obrazy źródłowe na niebieskim tle (potrzebne jako klatka początkowa nowych klipów).
- Skrypt: `python3 scripts/animacje/pack_unit.py <ffmpeg> <katalog z mp4 i png> <wyjście> 320 8` (wycięcie tła, czyszczenie, arkusze).
- Rozmiar: klatka 320 px zamiast 512, WebP jakość 70: ok. 3,5 MB na jednostkę (512 px dawało 7,3 MB; przy ok. 40 jednostkach
  to różnica ponad 150 MB). Surowych mp4 nie trzymamy w gicie (7,5 MB na jednostkę); master to Scenario, a arkusze są wersją końcową.
- Wspólny kadr: skrzydła w locie i ogień sięgają krawędzi, więc przycinanie do prostokąta jednostki nic nie daje; trzeba
  zostawiać margines już przy generowaniu.

## Koszty (rzeczywiste)

Obraz Flare 1024 px: `high` ok. 14 CU, `medium` 4 CU. Klip: 5 CU za sekundę (draft 3 CU/s). Test Złotego Smoka kosztował łącznie
ok. 215 z 1500 CU (w tym kilka nieudanych prób i 2 klipy zablokowane filtrem).

## Zasoby testu (konto Scenario, zespół `team_zDf2maTQWeujYog6ZCYKPQia`, projekt `proj_uSX9K6bwwMNRjZA1FdLS5Wit`)

Atak (zionięcie): `asset_Y1RiMpb9834DzTc3aqZ5TjdW` (15 CU, jedna próba). Smok stojący na niebieskim: `asset_2F3Uz19Nd1s3DUPbtBFHFP1k`; martwy: `asset_VcfZ5tSUi7CgFx6hQyR9tm8y`; poza lotu A (skrzydła w górze):
`asset_M2cndZ3T5VE7p2hFQ1eTrQkt`; wzbicie: `asset_RpGYdAfrRqmiBtfRuUhnWPAm`; lot: `asset_9wWhDweBKfAkRo1MkpdFnMXe`; śmierć:
`asset_iWH8hy8x76PoBVbEhJ6tf26W`. Lądowanie = wzbicie od tyłu (bez klipu). Licencja: plan płatny, pełna komercyjna (`DECYZJE.md`).

## Fioletowa obwódka po wycięciu tła (21.11.2026)

- Klatki z szybkim ruchem (kula magii, końce skrzydeł) mają po wycięciu niebieskiego tła fioletowo-żółtą obwódkę. Jeśli paleta jednostki nie ma niebieskiego ani fioletu:
  po `pack_unit.py` uruchom `python3 scripts/animacje/despill_blue.py public/assets/jednostki/<folder>` (przezroczyste stają się piksele z niebieskim wyraźnie ponad zielonym),
  dopiero potem `shrink_unit.py`. Kolejność: pack → despill → shrink.
- Martwy: ostatnia klatka klipu śmierci (`ffmpeg -sseof -0.045`), bez osobnego obrazu i bez `lastFrameImage`: 0 CU, bez problemów z filtrem treści.
- Koszt Szamana, Pająka i Nietoperza w nowej palecie: ok. 236 CU razem (3 obrazy bazowe high po ok. 14, poza stojąca Nietoperza ok. 4, 17 klipów po 10-15).

- **Nietoperz Cienia (21.11.2026): nowa poza „stoi” i klipy nie wyszły dobrze.** Wyprostowany nietoperz na ziemi (jak pingwin) był o 30% wyższy od dawnego, przysadzistego, a atak i zawis miały półprzezroczyste, rozmyte skrzydła. Zamiast generować od nowa, stare animacje zostały przekolorowane na nową paletę: `python3 scripts/animacje/recolor_bat.py` (czyta oryginały z gita, mapuje śliwkowe futro na grafitowo-brązowe, karmazynowe skrzydła na rdzawe; 0 CU). Wniosek: jeśli stary ruch był dobry, a zła jest tylko paleta, **przekoloruj sprite'y** (mapowanie odcieni w HSV) zamiast generować klipy (ok. 55-70 CU na jednostkę). Wygenerowane klipy leżą w `.tmp/zrodla/new_shadowBat/` (niewykorzystane).

## Animacja elementu interfejsu z wideo: skrzynia i księga czarów (23.11.2026)

Okna skrzyni skarbów i księgi czarów otwierają się z zamkniętego przedmiotu (wieko się unosi, okładka odchyla). Nie jest to jednostka z `pack_unit.py`,
tylko jeden arkusz klatek w jednym rzędzie, przełączany w CSS. Sprawdzona kolejność:

1. **Obraz początkowy i końcowy.** Dwa obrazy tego samego przedmiotu (zamknięty, otwarty) w tym samym kadrze i na tym samym jednolitym tle; ten drugi najlepiej
   jako edycja pierwszego (obraz referencyjny), żeby korpus się nie różnił.
2. **Klip.** `model_pruna-p-video-2` z `image` (początek) i `lastFrameImage` (koniec), 3 s, 720p, ok. 15 CU za klip. Model sam wykonuje ruch między obrazami
   i korpus zostaje nieruchomy, rusza się tylko wieko albo okładka.
3. **Klatki.** `ffmpeg` wyciąga klip do PNG (24 kl./s); do arkusza wybieramy 12 klatek, gęściej tam, gdzie ruch jest szybki (skrzynia: 0, 3, 6, … 28, 34, 72;
   księga: 0, 4, 8, … 36, 42, 72), a ostatnia to klatka końcowa.
4. **Tło.** Wycięte wypełnieniem od krawędzi (flood fill z rogów, próg ok. 5), nie maską koloru: dzięki temu wnętrze przedmiotu o podobnym kolorze zostaje.
5. **Arkusz.** Jeden rząd, `12 x szerokość klatki`, WebP (skrzynia 12 x 600x556, księga 12 x 640x551). Wpis w `assets.json` z numerami klatek.
6. **CSS.** Element `.chest-art` / `.book-art` ma `background: url(arkusz) 100% 0 / 1200% 100%` i animację `steps(1, end)`, która w kolejnych procentach czasu
   ustawia `background-position` na `k × 9,0909%` (k = 0…11). Zamykanie to ta sama animacja w odwrotnej kolejności (`chest-frames-out`, `book-frames-out`).
   Treść okna (skarby, czary, przyciski) pojawia się dopiero po 70% czasu otwierania (`chest-content-in`). `prefers-reduced-motion` wyłącza animację.

**Czego nie robić:** edycja pojedynczych klatek (maska, osobne obrazy części ruchomych i nieruchomych, własne poświaty) dawała „pływający” korpus i
nieregularną poświatę; wygląda gorzej niż jeden klip z modelu wideo. Jeśli ruch jest zły, wygeneruj klip jeszcze raz (15 CU), a nie łataj klatek.
Dawne statyczne tła (`chest_bg.webp`, `spellbook_bg.webp`) zostały usunięte.

## Animacje lokalne: atak z trzech ruchów, 0 CU za klip (28.12.2026)
Klipy powstają na komputerze autora (RTX 4070, 12 GB), w Scenario maluje się tylko pozy. Autor obejrzał próbę na Trollu i kazał zrobić tak pozostałe postacie.

**Zasada.** Atak to trzy osobne klipy między malowanymi obrazami: A postawa → zamach (17 klatek), B zamach → cios (17), C cios → postawa (25). Powrót jest własnym ruchem; **klatek odtwarzanych od tyłu nie używamy** (autor to odrzucił), wyginania obrazka w kodzie też nie.
**Ruch pasuje do broni (uwaga autora 28.12):** topory, maczugi, młoty i kilofy biją od góry; włócznie, trójzęby, piki i bosaki **pchają prosto**, nigdy nie zataczają łuku nad głową; mieczem można ciąć od góry, ciąć z boku albo pchnąć, więc różnicuj to między postaciami; rapier kłuje. W pozie zamachu do pchnięcia ostrze musi wskazywać cel (inaczej model zrobi z tego zamach), a w opisie ruchu dopisz „the weapon stays level and points to the right all the time, it is never raised or swung”. Sprawdź gotowy klip: Król Trytonów mimo opisu „thrusts” machnął trójzębem nad głową.
**Pozy.** Cztery postacie na jednej siatce 2×2 (2048×2048, GPT Image 2.5 Flare, medium): 5 CU za siatkę, osobno zamach i cios, czyli 2,5 CU na postać. Do porównania: jeden klip w Scenario kosztował kilkanaście–kilkadziesiąt CU i nie dawało się go tanio powtórzyć.
**Klipy.** Wan 2.2 I2V A14B (GGUF Q5_K_M) z LoRA lightx2v (4 kroki), pierwsza i ostatnia klatka, 640×640: 40–55 s za klip, jedna wersja zwykle wystarcza, dalsze przez `"seeds"` w `opis.json` (`"first": true` = poza kolejką).

**Postać idzie albo rośnie podczas ataku:** pole `"lock": [[x0, y0, x1, y1], …]` w `opis.json` (ułamki `kadr.png`, od 0 do 1) zostawia te fragmenty takie jak na stojącym obrazku, w każdej klatce. Zaznacz same nogi stojące w miejscu, a poza polem zostaw nogę i głowę, które mają się ruszać (za szerokie pole ucina ruch). Sprawdzone 29.12 na Hydrze, Kostusze, Roku, Lamassu, Manguście i Cykadzie.
**Tło** spokojne, niebieskie (70, 95, 150). Nasycone tło przecieka na postać w szybkim ruchu (żółte i czerwone ręce).
**Rytm** jest w `anim.json`: `timing.atak` = czas każdej klatki (`ms`) i chwila trafienia (`hit`); `boxes.atak` = własny, większy kadr klipu, żeby broń nad głową się mieściła bez przerabiania innych arkuszy. Zamach ok. 480 ms, cios 260 ms, zatrzymanie 90 ms, powrót 720 ms.

**Pozy bez Scenario (29.12):** stare ataki mają zwykle dobrą klatkę zamachu i dobrą klatkę ciosu, złe są tylko rytm i powrót puszczony od tyłu. `lokalne.py attack plan.json` wyjmuje te dwie klatki jako pozy do `<id>_atak/` (0 CU); potem kolejka i `pack <id>_atak 1 1 1`. Numery klatek wybiera się z pasków obecnego klipu. Lista autora z 21.12: `.tmp/lokalne-wideo/plan_lista.py`.

**Jak to uruchomić:** `scripts/animacje/lokalne.py` (opis poleceń na górze pliku; Pythonem z `~/lokalne-wideo/venv`). Kolejno `frame` → pozy w Scenario → `poses` → `opis.json` → `queue` → `sheet` (wybór wersji) → `pack` → podgląd `npx tsx scripts/browser/atak.ts <id>` (rysuje prawdziwa warstwa gry). ComfyUI i kolejka działają jako osobne usługi, więc zamknięcie aplikacji ich nie przerywa:
- **Zanim policzysz ruch, obejrzyj postawę, zamach i cios obok siebie w jednej skali** (uwagi autora 28.12): (1) postać nie może rosnąć w zamachu, porównaj głowę i tułów, nie obrys z bronią; (2) broń przez cały atak trzyma ta sama ręka co w postawie; malarz rozumie „ręka po lewej/prawej stronie obrazka”, nie „dalsza ręka”; (3) zwierzę atakuje w miejscu, wszystkie nogi na ziemi, bez biegu i skoku; (4) rzucany przedmiot widać już w postawie, nie pojawia się znikąd.
- **Miotacze i strzelcy:** pocisk rysuje gra, więc klatki z lecącym pociskiem wyrzuć (`--drop B11,B12`) i pakuj z `--alone` (zostawia tylko postać, usuwa oderwane strzępy). Nie używaj `--alone` przy cienkiej broni (rapier): może ją odciąć. Strzał bez błysku i dymu trzeba napisać wprost w opisie ruchu.
```bash
systemd-run --user --unit=skd-comfy --working-directory=$HOME/lokalne-wideo/ComfyUI $HOME/lokalne-wideo/venv/bin/python main.py --listen 127.0.0.1 --port 8188 --disable-auto-launch
```
```bash
systemd-run --user --unit=skd-kolejka --working-directory=$PWD $HOME/lokalne-wideo/venv/bin/python scripts/animacje/lokalne.py queue
```
Zatrzymanie: `systemctl --user stop skd-kolejka skd-comfy`.

**Pamięć (lekcja z nocy 28.12):** generator zajmuje ok. 24 z 31 GB RAM. Równoległe testy gry wyczerpały resztę, system zamknął generator razem z aplikacją i przepadło 6,5 godziny pracy. Gdy kolejka działa, testy puszczaj z limitem: `systemd-run --user --scope -p MemoryMax=5G -p MemorySwapMax=0 npx vitest run --maxWorkers=4`.
**Pozy wychodzą większe niż postać stojąca:** `poses` wyrównuje pole ciała (`--fit`, zwierzęta `1.0`).

**Trafienie (28.12.2026).** Ma wyglądać jak szarpnięcie do tyłu od ciosu z przodu: 180 ms do najdalszego punktu, 100 ms zatrzymania, 620 ms powrotu (od 29.12; wcześniejsze 110, 70, 430 było dla autora za szybkie). Rytm starych klipów ustawia `scripts/animacje/trafienia.py --write` (klatki z 0 ms nie są pokazywane, arkusz bez zmian). Nowy klip: `lokalne.py hit <id>` (poza z najdalszej klatki starego klipu, dwa ruchy) albo `lokalne.py hit <id> --words` (jeden klip z opisu, gdy stara poza pochyla się do przodu); potem `queue`, `sheet <id>_traf`, `pack <id>_traf 1 - 1` albo `- - 1`.

**Nowy ruch bez żadnej pozy (29.12.2026, 0 CU).** `lokalne.py free plan.json` robi film ruszający od postawy, prowadzony samym opisem; `take <folder> <ziarno> <klatka zamachu> <klatka ciosu>` bierze z niego pozy i drogę do ciosu, a powrót powstaje osobno. Postać i skala są wtedy na pewno te same, co w postawie. Nową postawę (`SKD_UNITS`) składa się w kopii folderu i wkłada do gry, gdy gotowe są wszystkie jej ruchy.
**Karta jest jedna:** przed startem sprawdź `systemctl --user list-units 'skd*'`; dwa zadania naraz wyczerpują RAM i stoją w miejscu.

### Wnioski z 31.12
- Namalowana poza musi stać w tym samym miejscu co postawa: wyrównaj ją do tylnych stóp i do ziemi, inaczej postać robi krok.
- Cienkie linie (cięciwa) model gubi: rysuje je skrypt na gotowych klatkach (`scripts/animacje/cieciwa.py`).
- Zwierzę maluj w dwóch pozach: zamach (przysiad) i cios (dęba, łapa w przód). Cios najlepiej przemalować z dobrej klatki starego ataku.
- Fioletowe resztki tła czyści `scripts/animacje/bez_fioletu.py <folder>` na gotowych arkuszach.

## Nowa jednostka bez Scenario: obrazy, ruch i dźwięk na komputerze autora (30.12.2026)
Tak powstało dziewięć dzikich jednostek neutralnych (Bazyliszek, Utopiec, Topielica, Leszy, Bies, Kikimora, Raróg, Lawowy Ślimak, Światłożerca), za 0 CU.

1. **Obrazy:** `scripts/animacje/grafiki.py <plan.json> --seeds 1,2,3` (FLUX.2 klein 4B, Apache 2.0, z naszymi LoRA `styl`, `portrety`, `ikony`), w tej samej usłudze skd-comfy co klipy. Kilka–kilkanaście sekund na obraz. Najpierw karta, potem postać z boku na gładkim niebieskim tle.
2. **Obraz wzorcowy (`refs`)** trzyma wygląd: z karty robi się postać na pole walki, a z postaci pozę leżącą, zamach i cios. Bez wzorca każdy obraz pokazuje inną istotę. Gdy poza nie chce się zmienić, pomaga drugi wzorzec z samą pozą albo opis bez wzorca. Dwuznaczne słowa model rozumie dosłownie („ring of dew” = pierścionek).
3. **Wycięcie:** `scripts/animacje/wytnij.py` (tło jako gładkie pole, więc działa też dla fioletowych i niebieskich postaci: `--violet`).
4. **Założenie jednostki:** wpis w `SPRITES` (`src/ui/sprites.ts`), plan z obrazami i opisami ruchu, `scripts/animacje/nowa_jednostka.py start plan.json` (tworzy folder w grze i zamawia atak w trzech ruchach, trafienie, chód albo lot i śmierć), `lokalne.py queue`, obejrzenie klipów, `nowa_jednostka.py pack plan.json`.
5. **Dźwięki:** MOSS-SoundEffect v2.0 (OpenMOSS, Apache 2.0, wolno użyć w płatnej grze), `scripts/assets/dzwieki_lokalne.py`, potem `scripts/assets/unit_sounds.py`. Osobne środowisko w `~/lokalne-wideo/dzwieki` (ok. 11 GB). Stable Audio odrzucone: wymaga konta, przyjęcia warunków i rejestracji przy użyciu komercyjnym.

**Kolejność:** obrazy wszystkie naraz, potem klipy, potem dźwięki. Przełączenie między modelem obrazów i wideo trwa kilka minut, a dźwięki potrzebują wolnej karty (ok. 8 GB).

## Ogień smoków (29.12.2026)
Osobna animacja z wideo zamiast rysunku w kodzie (uwaga autora): `public/assets/efekty/ogien_smoka.webp`, składa ją `scripts/animacje/ogien.py` z dwóch klipów Wan 2.2 na czarnym tle (zapłon i wygasanie oraz ciągły strumień; w `opis.json` pole `raw: true` wysyła sam opis, bez zdań o postaci). Kod (`src/ui/dragonFire.ts`) rozciąga ją od paszczy do celu, dodaje blask na ziemi i iskry. Miejsce paszczy: `FIRE_MOUTH` w `SpriteLayer.tsx`. Ogień namalowany w starych klipach usuwa `scripts/animacje/bez_ognia.py`; nowy klip smoka generuj z otwartą paszczą **bez** ognia.

## Obrazy lokalne: wnioski z 30.12
- **Szerokie tła aren** (`scripts/assets/arena_szeroka.py <frakcja|all> --seed N [--write]`, 0 CU, ok. 1,5 min na arenę): stary obraz rozcięty w wolnej ziemi, brzegi z drzewami odsunięte, ziemia między nimi dołożona ze złożonych odbić; model maluje tylko pasy nad i pod dołożoną ziemią. Pierwsza wersja (nowy krajobraz po bokach) odrzucona przez autora 30.12: zamalowany brzeg obrazu wchodził pod skrajne heksy. Do proporcji 1,8 : 1 gra rozciąga zwykły obraz do ramki (`.arena-ground` w `frame.css`). Nowa arena = wpis w `LAND`.
- **Zmiana broni postaci** (Szronowy Paź): gdy model źle trzyma łuk, pomaga wzór pozy z innej postaci gry i wzór wyglądu **bez broni**; obraz z błędną bronią użyty jako wzór powtarza błąd. Niebieska broń: tło klipów zielone i maska z jednolitego tła, bo `wytnij.py` usuwa niebieskie części.
- **Postać bez nóg**: słowa „no legs” i „wings forward” dorabiają łapy; działa „snake-bird, limbless, smooth belly without any limbs” i ruch samą szyją. Łapę z gotowego obrazu usuwa się poleceniem „Remove the front leg…” z tym obrazem jako wzorem.
- **Ta sama postać na karcie**: gdy model na karcie dorabia szczegóły, lepiej złożyć kartę z wyciętej postaci i osobno namalowanego nieba.
- **Rogi i inne twarde części w pozie leżącej** muszą mieć długość jak na stojąco, inaczej w klipie śmierci rosną; najpewniej przenieść je ze stojącej postaci.
- **Ogień na niebieskim tle** zostawia fioletowe brzegi: czyścić przed zleceniem klipów, nie po.
- Karta graficzna: najpierw wszystkie obrazy, potem wszystkie klipy; na zmianę traci się ok. 40 s przy każdym przełączeniu modeli.
- **Arena powtarza ten sam obiekt** (młyn cztery razy): maluj bez wzoru, `arena_szeroka.py <frakcja> --no-ref`. Barwy boków dopasowuje do środka `tone()`. Arena bez nieba dostaje w opisie „seen steeply from above, no horizon”.
- **Śmierć psuje się pod koniec**, gdy leżąca poza za bardzo różni się od tego, co klip sam wymyślił (martwy ptak podnosił skrzydło): utnij klip na dobrej klatce i z niej zrób `martwy.webp`. Żar gaśnie w numpy, bez generatora.
- **Barwy uciekają w złoto** przy ogniu: dopisz do opisu „feathers stay black like charcoal in every frame, never golden, never bright”.
- **Trafienie postaci bez nóg:** nie blokować dołu ciała (`lock`), bo góra się od niego odrywa (uwaga autora do Króla Burzy); słowa „without legs” w opisie ruchu dorabiają nogi, lepiej „one thick whirling column of cloud, like a genie made of smoke”. „A gust hits him” dorabia obcą chmurę.

## Stojące jednostki (klip `zyje`)

Od 31.12.2026 każda stojąca jednostka się rusza: oddech, włosy, płaszcz, a u wiszących w powietrzu machanie skrzydłami. Jeden klip na postać, od postawy do postawy, 33 klatki z Wan 2.2 (ok. 1,5 minuty na karcie autora, 0 CU).

1. `P=~/lokalne-wideo/venv/bin/python; $P scripts/animacje/stojace.py start [id ...]` zapisuje zlecenia (bez nazw: wszystkie, które klipu nie mają), a `lokalne.py queue` je liczy.
2. `$P scripts/animacje/stojace.py check` mierzy każdy gotowy klip: czy stopy stoją w miejscu, czy postać nie rośnie, czy koniec pasuje do początku, czy w ogóle coś się rusza; arkusze w `.tmp/stojace/`.
3. `$P scripts/animacje/stojace.py pack` wkłada do gry tylko klipy bez zarzutu. Zły klip: inne ziarno (`start <id> --seed 2`) albo własne słowa w `.tmp/stojace/slowa.json` (`{"id": "tekst"}`).

W arkuszu jest 12 klatek (u latających 20), a gra przenika jedną w drugą, więc ruch jest płynny. Po każdym ruchu lub ciosie pętla zaczyna się od postawy, a na początku bitwy każda jednostka jest w innym miejscu pętli. Wyłącznik: Opcje, „Stojące postacie się ruszają” (`src/ui/idleMotion.ts`); domyślnie wyłączone, gdy system prosi o ograniczenie ruchu. Armata krasnoludów stoi bez ruchu.
