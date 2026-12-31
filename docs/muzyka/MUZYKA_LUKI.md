# Muzyka: luki i kandydaci na wolnych licencjach (backlog 56, kroki 1 i 2)

**21.12.2026: muzyka nowych frakcji wybrana przez autora** (Umarli: RPG - The Graveyard, Kokopelli's Graveyard Theme; Szron: When Snow Become Ashes, Fantasy: Rising Moon; Cesarstwo: The Eternal Sands, Shifting Sands of Ma-Kali; Rój: Mystery Forest, potem Dark Forest Theme (Rój zawsze zaczyna od pierwszego, `FROM_START` w `src/ui/music.ts`); Kompania: Campfire Lute, Enchanted Festival). Źródła i licencje: `assets.json`, wpis `muzyka/frakcje-oga-2112`. Tabele poniżej to stan wcześniejszy.

**31.12.2026: wybór autora jest w `docs/DECYZJE.md`; w grze sześć nowych utworów (bitwa ×2, boss, osada Przymierza, wyprawa, porażka).**

**30.12.2026: nowa runda (rozstrzygnięta 31.12).** Sześć kategorii: bitwa, oblężenie, boss, osada Przymierza, kampania i Turniej, porażka. W każdej: kandydat z grudnia do odsłuchu, linki do OpenGameArt (licencja sprawdzona na stronie, nic nie pobrane) i dwie próby naszego modelu lokalnego (`scripts/assets/muzyka_lokalna.py`, MOSS-SoundEffect: model efektów dźwiękowych, najwyżej 30 s, zapętlone). Pliki prób: `.tmp/muzyka-lokalna/`.

Stan z 4.12.2026. Nic z tego nie trafiło do `public/` ani do gry: kandydaci leżą w `.tmp/muzyka-kandydaci/` (poza gitem), autor odsłuchuje i decyduje.

## 1. Co gra ma dziś

`src/ui/music.ts` (`PLAYLISTS`, `FACTION_MUSIC`, `musicTheme` w `gameDialogs.tsx`), pliki w `public/assets/music/` (19 mp3), wpisy w `assets.json`, lista autorów w `CreditsDialog.tsx` (`MUSIC`, na dziś 8 pozycji: Halmén, HitCtrl, cesisco, Emma_MA, tcarisland, CodeManu, Cethiel, Matthew Pablo; utwory Stad, Klanu, Przypływów i Kompanii są wygenerowane, są opisane w osobnym akapicie o AI).

| Moment | Utwory | Uwagi |
|---|---|---|
| menu | Sylvan Waltz (wstęp), potem Sylvan Waltz (mapa) | |
| mapa przygody (Przymierze i ziemie bez muzyki frakcji) | Sylvan Waltz, Maddie's Mirror | Przymierze nie ma własnego motywu |
| bitwa (każda poza strażnikiem) | Fantasy Choir 1 i 2 | te same 2 utwory dla wszystkich frakcji; arena: też `battle`, poza bitwą cisza |
| strażnik (neutralni) | Fantasy Choir 3, Determined Pursuit | brak odrębnej muzyki dla legendarnych neutralnych / Bossa |
| rytuał przy Drzewie | Defeat (pętla) | |
| koniec gry | A Legend Will Rise (raz) | ten sam utwór dla każdego zwycięzcy i dla porażki Przymierza |
| ziemia i osada frakcji | Horda 2, Stada 2, Przypływy 2, Klan 2, Kompania 2 | `FACTION_MUSIC` |

## 2. Luki (12)

| # | Luka | Dlaczego to luka |
|---|---|---|
| 1 | Motyw Przymierza (ziemia i osada) | gra tylko mapą; wszystkie inne grane frakcje mają własny |
| 2 | Osada i gospodarka (zwłaszcza od poziomu IV) | ta sama muzyka co mapa, osada Przymierza nie ma niczego własnego |
| 3 | Walka z Bossem / legendarnym neutralnym | `guardian` ma 2 utwory ogólne, bez wyróżnienia najtrudniejszych walk |
| 4 | Motywy bitewne frakcji / więcej różnorodności bitew | 2 utwory na wszystkie bitwy; nawet przy rotacji powtarzają się szybko |
| 5 | Kampania i Ekspedycja | brak muzyki podróży/wyprawy, gra mapą |
| 6 | Porażka Przymierza / ekran końca przy przegranej | wygrana i przegrana grają ten sam „A Legend Will Rise” |
| 7 | Sygnał krótki: zwycięstwo w bitwie | tylko efekt dźwiękowy wyniku (`resultSound`), bez muzycznego jingla |
| 8 | Sygnał krótki: przegrana bitwa (i początek tury) | j.w. |
| 9 | Nieumarli | brak muzyki frakcji (frakcja jeszcze niewydana) |
| 10 | Mroźni (frost) | j.w. |
| 11 | Piaski (sands) | j.w. |
| 12 | Rój (swarm) | j.w. |

Arena nie jest luką: poza bitwą celowo gra cisza. Wolni (Kompania) mają już 2 utwory.
Nowe frakcje wg `src/engine/factions/index.ts`: dawn, horde, herds, undead, clans, frost, free, sands, swarm, tides. Bez muzyki: dawn (używa mapy), undead, frost, sands, swarm (razem 5).

## 3. Kandydaci (wszystko CC0 z OpenGameArt, licencja sprawdzona na stronie utworu)

Wszystkie strony: `https://opengameart.org/content/<slug>`. „Autor” to nazwa na stronie (przy kilku konto wgrywającego może różnić się od kompozytora; przed przyjęciem sprawdź stronę). CC0 nie wymaga podania autora, ale zgodnie z dotychczasową praktyką wpisujemy go w „Autorzy”.
Długość i plik: odsłuch w `.tmp/muzyka-kandydaci/`.

| # | Luka | Kandydat (pierwszy = pobrany) | Autor | Licencja | Czas | Pętla | Dlaczego pasuje |
|---|---|---|---|---|---|---|---|
| 1 | Przymierze | **Fantasy Orchestral Theme** (`fantasy-orchestral-theme`) | Snabisch | CC0 | 3:12 | nie (crescendo na końcu, trzeba przyciąć/wygasić) | melodyjna orkiestra, spokojny początek, szlachetny ton; zapas: Medieval: Exploration (`medieval-exploration`) |
| 2 | Osada | **Town Theme RPG** (`town-theme-rpg`) | Bonsaiheldin | CC0 | 1:37 | nie podano; do sprawdzenia | harfy i flety, wiejski spokój; zapas: Quaint Town (`quaint-town`, jest wersja LOOPABLE), Medieval: Market Day (`medieval-market-day`, wersja Loop) |
| 3 | Boss | **The Final Battle** (`the-final-battle`) | skrjablin | CC0 | 2:26 | tak, z słyszalną przerwą (autor pisze o tym wprost) | dramatyczna orkiestra „na ostatniego bossa”; zapas: Boss Battle Theme (`boss-battle-theme`, Ge0/CleytonRX, pętla deklarowana), Boss Battle Music (`boss-battle-music`, Juhani Junkala, pętla bez szwu, brzmienie bardziej syntetyczne) |
| 4 | Bitwy (różnorodność) | **War Theme** (`war-theme`) | spring-spring | CC0 | 4:44 | nie | „orkiestrowy motyw wojenny”; zapas: Medieval: Battle (`medieval-battle`), A Knight's Challenge (`a-knights-challenge`, tylko WAV) |
| 5 | Kampania / Ekspedycja | **Medieval: Exploration** (`medieval-exploration`) | -Ryu- | CC0 | 3:56 | nie | autor wprost: „menu i/lub eksploracja”; zapas: Brave Journey (`brave-journey`, bardziej współczesne) |
| 6 | Porażka Przymierza | **Medieval: Defeat Theme** (`medieval-defeat-theme`) | randommind (seria „Medieval”) | CC0 | 0:45 | nie (jednorazowy) | krótki, w tonie fantasy; zapas: Sad orchestral theme (`sad-orchestral-theme`, AlaNDGT), Fantasy: Lament for a Warrior's Soul (`fantasy-lament-for-a-warriors-soul`, Snabisch) |
| 7 | Sygnał: wygrana bitwy | **Victory Fanfare Short** (`victory-fanfare-short`) | Thalon | CC0 | 0:12 | n/d (jingiel) | „kilka taktów, wygrana bossa”; zapas: Medieval: Victory Theme (`medieval-victory-theme`) |
| 8 | Sygnał: przegrana bitwy | (ten sam co 6, pierwsze 5-10 s z wyciszeniem) | j.w. | CC0 | | n/d | osobnego krótkiego jingla porażki nie znalazłem; można ściąć Medieval Defeat |
| 9 | Nieumarli | **Casket** (`casket`) | Snabisch | CC0 | 1:37 | nie | „dziwna, upiorna melodia”; zapas: Moonlit Lullaby for the Lost (`moonlit-lullaby-for-the-lost`, cmentarz we mgle; długi, poetycki opis może znaczyć utwór generowany AI, niewiadome) |
| 10 | Mroźni | **Frost in the Northern Winter** (`frost-in-the-northern-winter`) | konto the-oracle, kompozytor Kaiser (wg opisu) | CC0 | 5:12 | nie | symfoniczny dark ambient; zapas: Snowfall (`snowfall`, Casimir, jest wersja Looped, „bez kliknięć”) |
| 11 | Piaski | **Desert theme** (`desert-theme`) | Retimer | CC0 | 1:38 | nie podano | minimalistyczna muzyka pustyni (nazwa pliku: caravan); zapas: Desert Settlement (`desert-settlement`, gitara), Desert_mystic (`desertmystic-dynastic-egyptian-theme-cc0`, AntumDeluge, 3 warianty) |
| 12 | Rój | **Dark Forest Theme** (`dark-forest-theme`) | josepharaoh99 | CC0 | 1:33 | nie | ponure gitara akustyczna i smyczki; **słabe dopasowanie**: nie znalazłem nic o owadach/ulu w CC0, do rozważenia generowanie w Scenario |

Odrzucone z powodu licencji lub pochodzenia: Egyptian meditation music (OGA-BY 3.0), 10 Fanfares (CC BY 3.0, chińskie), Mysterious Ambience (CC BY 3.0, możliwe, ale wymaga podania autora), „Desert calmness and fighting” (CC0, ale opis mówi o nawiązaniu do motywów z filmowej serii przygodowej, więc ryzykowne), RPG Orchestral Essentials i Town 01 (CC BY / CC BY-SA). Nie brałem niczego z CC BY-NC, ND ani SA.

## 4. Wątpliwości licencyjne

- Wszystkie 11 pobranych: CC0 wg pola „License(s)” na stronie OpenGameArt. OGA nie weryfikuje praw autorskich uploadów, więc to deklaracja wgrywającego.
- Frost in the Northern Winter: wgrywający (the-oracle) przypisuje utwór Kaiserowi; CC0 podany na stronie, ale pochodzenie warto potwierdzić przed użyciem.
- Moonlit Lullaby for the Lost i Beyond the Frozen Veil (zapasowe, niepobrane): możliwe AI, nieweryfikowane.
- The Final Battle i War Theme: konta wgrywających (skrjablin, spring-spring) nie są nazwiskami kompozytorów, strona nie podaje więcej.
- Nic z listy nie nosi nazwy innej gry.
- CC0 nie wymaga wpisu w „Autorzy”, ale do `assets.json` i okna „Autorzy” dopisujemy autora (jak dotąd).

## 5. Pobrane pliki (`.tmp/muzyka-kandydaci/`, poza gitem)

| Plik | Luka | Rozmiar | Czas |
|---|---|---|---|
| `dawn-fantasy-orchestral-theme.mp3` | 1 | 3,7 MB | 3:12 |
| `settlement-town-theme-rpg.mp3` | 2 | 1,3 MB | 1:37 |
| `boss-the-final-battle.ogg` | 3 | 2,7 MB | 2:26 |
| `battle-war-theme.ogg` | 4 | 4,9 MB | 4:44 |
| `expedition-medieval-exploration.mp3` | 5 | 9,1 MB (320 kb/s, do przekodowania na 128) | 3:56 |
| `defeat-medieval-defeat.mp3` | 6, 8 | 0,7 MB | 0:45 |
| `stinger-victory-fanfare-short.mp3` | 7 | 0,2 MB | 0:12 |
| `undead-casket.ogg` | 9 | 0,6 MB (16 kHz, brzmi wąsko) | 1:37 |
| `frost-frost-in-the-northern-winter.ogg` | 10 | 4,1 MB | 5:12 |
| `sands-desert-theme-caravan.ogg` | 11 | 2,0 MB | 1:38 |
| `swarm-dark-forest-theme.mp3` | 12 | 1,9 MB | 1:33 |

Po przyjęciu: ffmpeg (przycięcie, wejście/wyciszenie, ściszenie do poziomu reszty, 128 kb/s mp3), plik do `public/assets/music/`, wpis w `assets.json` i w `MUSIC` w `CreditsDialog.tsx`.

## 6. Proponowane podpięcie (po decyzji autora)

| # | Gdzie | Zmiana |
|---|---|---|
| 1 | `FACTION_MUSIC.dawn: [M('dawn-fantasy-orchestral-theme')]` (dziś celowo bez wpisu) | motyw ziemi i osady Przymierza; Sylvan Waltz zostaje w menu i na ziemiach neutralnych |
| 2 | nowy `Theme` `settlement` albo wpis per frakcja w `FACTION_MUSIC` | `musicTheme`: gdy otwarta osada (`settlementRace`) i frakcja bez własnej muzyki, gra `settlement` zamiast `adventure` |
| 3 | nowy `Theme` `boss` w `PLAYLISTS` | `musicTheme`: bitwa `kind === 'neutral'` ze strażnikiem legendarnym/Bossem; reszta strażników zostaje na `guardian` |
| 4 | `PLAYLISTS.battle.loop` | dopisanie War Theme (rotacja już działa); ewentualnie frakcyjne motywy bitewne dopiero po G4 |
| 5 | nowy `Theme` `expedition` | `musicTheme`: tryb kampanii/Ekspedycji na mapie |
| 6 | nowy `Theme` `defeat` (raz) | `musicTheme`: `phase === 'over'`, gdy wygrała Horda/inna frakcja niż gracz; dziś zawsze `victory` |
| 7, 8 | krótki sygnał obok `resultSound` | osobny kanał jingla (nie `MusicPlayer`, bo ten robi crossfade), głośność wg `sfx` |
| 9-12 | `FACTION_MUSIC.undead/frost/sands/swarm` | dopiero z „G4 dla frakcji X”, a w razie braku dopasowania (Rój) generowanie w Scenario |

Wszystkie nowe pliki w `GAIN` ściszyć do poziomu reszty (utwory z OGA bywają różnie wysterowane); test w przeglądarce przejść i głośności, także na telefonie (punkt 4 backlogu 56).

## 6. Drugie utwory dla Umarłych, Szronu, Cesarstwa i Roju (17.12.2026, CC0 z OpenGameArt, licencja przeczytana ze strony; nic nie trafiło do gry)

Pliki w `.tmp/muzyka-kandydaci2/` (poza gitem), razem z pierwszymi wyborami z sekcji 3 (`.tmp/muzyka-kandydaci/`). Wszystko CC0 (nadaje się do użytku komercyjnego); autora i tak wpisujemy w „Autorzy”. Odsłuch należy do autora.

| Frakcja | Utwór | Autor | Czas | Uwagi |
|---|---|---|---|---|
| Umarli | GloomeyCem (`gloomeycem`) | Tozan | 4:34 | opis mówi o „screeching bells”; sprawdzić, czy nie za ostry |
| Umarli | Dark Urban Church Theme Loop (`dark-urban-church-theme-loop`) | beardalaxy | 0:26 | tylko pętla, bez chóru |
| Szron | Beyond the Frozen Veil, wersja Loop (`beyond-the-frozen-veil`) | Synth-thetic | 2:22 | syntezator; FLAC 20 MB, do przekodowania |
| Szron | Snowfall, wersja Looped (`snowfall`) | Kistol | 0:50 | krótki, pętla bez szwu wg autora |
| Cesarstwo | Desert theme (`desert-theme`, plik caravan.ogg) | yd | 1:38 | minimalistyczny; inny wgrywający niż Retimer |
| Cesarstwo | Desert_mystic, wariant 2 (`desertmystic-dynastic-egyptian-theme-cc0`) | PolygonDan | 0:56 | egipski motyw; trzy warianty, wszystkie CC0 |
| Cesarstwo | Desert Loop (`desert-loop`) | iamoneabe | 1:04 | w stylu chiptune, opcjonalny |
| Rój | Forest Ambience (`forest-ambience`) | TinyWorlds | 0:45 | raczej tło dźwiękowe niż muzyka |
| Rój | A Dreamy Forest (`a-dreamy-forest`) | Sen | 0:45 | WAV 17 MB, spokojny, tajemniczy |

Luki: nie znaleziono CC0 z lirą korbową ani chórem (Umarli), z wiolonczelą i srebrnymi dzwonkami (Szron), z oudem i neyem (Cesarstwo) ani nic o owadach i grzybach (Rój). Odrzucone: Kokopelli's Graveyard (opis przywołuje inne dzieła), Ice Shine Bells (też CC BY 3.0), First Snow i Forgotten Lullaby (CC BY).
