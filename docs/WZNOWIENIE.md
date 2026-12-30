# AKTUALNIE (30.12.2026, 13:45): punkt 130, autor gra w PoE2; niewypchnięte

- **Karta graficzna:** `skd-straz` tworzy `.tmp/GRA`, gdy gra działa, i zatrzymuje generator; `skd-obrazy` (`.tmp/kolejka-gpu.sh`, dziennik `.tmp/kolejka-gpu.log`) czeka i po grze robi: kółka etapów, 3 znaczniki, 10 skarbów, 20 relikwii, pozy Raroga i Biesa, szerokie tła `dawn` i `horde` na próbę. Obie usługi zatrzymać na końcu.
- **Skarby i relikwie:** gałąź `robocze/skarby-relikwie` (kopia robocza w katalogu sesji), testy zielone. Na master dopiero z obrazami: `cards/treasures/cyfrowe/<skarb>.jpg`, `ikony/relikwie/<id>.webp`, `markers/{thorns,renewal,last_stand}.png`.
- **Szerokie tła aren:** `scripts/assets/arena_szeroka.py --write` oraz lista `SCENERY` w `src/ui/ArenaBoard.tsx` (kod gotowy, niezapisany w commicie, dopóki nie ma obrazów).
- **Czeka na wybór autora (formularz):** `tlo-mapy` (generator `.tmp/tla/gen.py`) i `pasek` (style `.tmp/ramki/paski.ts`). Ramka Pnącza już w grze (`src/ui/frame.css`).
- **Potem:** klip Króla Burzy (`lokalne.py free .tmp/plany/burza.json`, jedna próba), śmierć Biesa z nowej pozy, nowy Raróg w całości, formularz z obrazami i filmami.

# WCZEŚNIEJ (29.12.2026, wieczór): obie rundy uwag autora do animacji w grze; niewypchnięte
**Karta graficzna:** `skd-comfy` i `skd-kolejka` zatrzymane; po 3 minutach rusza `skd-treningi` innej sesji (3–4 godz.), do jego końca nie włączać `skd-comfy`.
**Czeka na autora:** formularz (`make przeglad`): `ataki-runda-2`, `trafienia-runda-2`, `ruch-runda-2`, `zuk-gwardzista`.
**Narzędzia (`.tmp/lokalne-wideo/`):** `w_klip.py` i `w_calosc.py` (podgląd), `take` → `paczka.py` (commit); nowa postawa: `zloz_nowa.py <id>` → `nowa_ark.py` → `wstaw_nowa.py`; film z wysokimi klatkami: `H=520 film.py`.

# WCZEŚNIEJ (29.12.2026, rano): nowe ataki, trafienia i śmierci w grze; niewypchnięte
Nic nie działa w tle (`skd-kolejka` i `skd-comfy` zatrzymane). W grze są: 83 poprawione klipy ataków, wszystkie ruchy Cyklopa, 46 ataków z listy autora, 4 śmierci, 112 trafień. Testy przechodzą, wydane 0 CU.
**Czeka na autora:** ocena filmów w formularzu (`make przeglad`): `ataki-poprawione-*`, `ataki-lista-*`, `smierci-1`, `trafienia-*`. Poprawki po uwagach: nowe ziarno w `.tmp/lokalne-wideo/<id>_atak/opis.json` (lub `_traf`), uruchomić obie usługi (`docs/POTOK_ANIMACJI.md`), spakować `paczka.py`.
**Zostało:** lista w BACKLOG 121e. Trening póz się nie udał (2 z 4 postaci), więc nowe pozy tylko ze Scenario, za zgodą autora. W prawdziwej bitwie sprawdzona jedna walka (pustynia przeciw Hordzie), reszta w podglądzie.

# WCZEŚNIEJ (28.12.2026, noc): trafienia w nowym tempie, narzędzia do nowych klipów gotowe; kolejka czeka na koniec treningu; niewypchnięte
- **Trafienia:** `scripts/animacje/trafienia.py` nadał 203 postaciom rytm szarpnięcie 110 ms → zatrzymanie 70 ms → powrót 430 ms (tylko `timing.trafienie` w `anim.json`, arkusze bez zmian). 107 klipów ma zły rysunek (lista: uruchomić skrypt bez `--write`).
- **Nowe klipy trafień, 0 CU:** `lokalne.py hit <id>` bierze pozę odchylenia ze starego klipu, `--words` robi klip z samego opisu (72 postacie, u których stara poza pochyla się do przodu: `.tmp/lokalne-wideo/traf_slowa.txt`). Przygotowane w `<id>_traf/`, ale wstrzymane: kolejka weźmie je po zmianie `opis.czeka` na `opis.json`. Najpierw pilotaż na 6 postaciach, po atakach.
- Postacie z listy autora (21.12) mają pierwszeństwo: Kuna, Żbiczka, Zajęczyca, Sroka, Wiewiórka, Tchórz, Ropuch, Bóbr, Kocur, Waran, Król Kurhanu.
- `film.py` pokazuje postacie w skali z gry, na heksach areny; `film.py out.mp4 id:trafienie` pokazuje inny klip niż atak.
- Commity: `.tmp/lokalne-wideo/zatwierdz.py` (nie zabiera cudzych linii z CHANGELOG, gdy równolegle pracuje inna sesja).

# WCZEŚNIEJ (28.12.2026): poprawki ataków po uwagach autora: pozy gotowe, 83 klipy czekają na wolną kartę; niewypchnięte
**Trening póz skończony 29.12 o 0:27, próg niespełniony (2 z 4 postaci): pozy ze Scenario, bez zgody autora żadnych CU.** Kolejka ruszyła 29.12 o 0:36 (82 klipy ataków), potem próba trafień na 6 postaciach (`<id>_traf`, `opis.czeka` → `opis.json`), dalej reszta z `traf.txt`. Potem: usunąć `.tmp/lokalne-wideo/STOP`, uruchomić `skd-comfy` i `skd-kolejka` (ok. 70 min), obejrzeć arkusze, `pack`, testy, commit, nowy film. Pozy i opisy ruchów są w `.tmp/lokalne-wideo/<id>/`, pierwsza wersja w `<id>/r1`; skale póz: `przyjmij.py`, `skale.json`.
Poprawiane: rośnięcie w zamachu (14 postaci), zamiana rąk (11: Szczurołak, Kocur, Kaczka, Rekinołak, Tchórz, Procarz, golemy, Krabolud, Homar, Rosomak), zwierzęta atakujące w miejscu (5), Świstak rzuca beczką, Cyklop stale trzyma głaz (`cyclops`, `cyclops_wrecz`, `cyclops_trafiony`, `cyclops_smierc`, `cyclops_chod`: także nowe `stoi` i `martwy`). Szczypiec bez zmian: jedne wielkie szczypce ma też na portrecie. Sposób pracy: `docs/POTOK_ANIMACJI.md`. Harpia ma stary atak.

Szczegóły dla następnej sesji (28.12):
- Start po zgodzie autora: `rm .tmp/lokalne-wideo/STOP; systemctl --user start skd-comfy skd-kolejka`; na końcu oba zatrzymać. Kolejka sama bierze brakujące klipy z `<id>/opis.json`. Generator zajmuje ok. 24 z 31 GB RAM: testy tylko przez `.tmp/testy.sh npx vitest run --maxWorkers=6`.
- Narzędzia w `.tmp/lokalne-wideo/` (Python: `~/lokalne-wideo/venv/bin/python`): `czekaj.sh <id…>` (czeka i robi arkusz przeglądu), `zrob.sh "<id>[/A/B/C][:klatki do usunięcia]"` (pakuje, testuje, commituje; `ALONE=--alone` zostawia samą postać, nie używać przy cienkiej broni, np. rapierze Kocura; `EXTRA="pliki"` dokłada pliki do commita), `zestaw.py <out.jpg> <id…>` (postawa/zamach/cios w jednej skali), `film.py <out.mp4> <id…>`. `partia.py` wpisuje do CHANGELOG „Nowe, płynne animacje ataku”: poprawki potrzebują własnego zdania.
- Do obejrzenia w każdym klipie: ta sama ręka od zamachu do ciosu, stały rozmiar, zwierzęta nie odrywają nóg, rzucony przedmiot znika z obrazka (pocisk rysuje gra).
- Cyklop: `cyclops` → `atak`, `cyclops_wrecz` → `atak_wrecz`, `cyclops_trafiony` → `trafienie`, `cyclops_smierc` → `smierc`, `cyclops_chod` → `chod`; `stoi.webp` z `cyclops/kadr.png`, `martwy.webp` z `cyclops/lezy.png`. Podmienić wszystko w jednym commicie, bo stare arkusze pokazują go bez głazu.
- Na koniec: nowe filmy w `docs/PRZEGLAD.json` (sekcja „Nowe ataki 48 postaci”, dziś pokazuje starą wersję), wpisy w `assets.json`, BACKLOG 121.
- Nieruszone: jaskrawa czerwień Ogra (portret ciemniejszy), stary atak Harpii, stary cios z bliska Goblina Szamana, ogień smoka niesprawdzony w prawdziwej bitwie.


# AKTUALNIE (27.12.2026, noc): zgłoszenia A, C, D i research 123/124 gotowe; niewypchnięte; autor kazał po skończeniu wyłączyć komputer
Nic nie działa w tle. **Zacznij od `docs/RAPORT_NOC_2026-12-26.md`** (co zrobione i pytania do autora). Backlog 125.

# AKTUALNIE (24.12.2026, wieczór): wydane **3.13.0** (Pages, GitHub Release, pakiet silnika), serwer na silniku 3.13.0 z mapami graczy
Zrobione: wprowadzenie z Bajdurką (118), kreator map graczy (120), plan wydania na Steamie (119, `docs/PLAN_STEAM.md`; niewypchnięty, repozytorium jest publiczne).
**Ustalone 24.12:** premiera na Steamie 13–14 lipca 2027. **Następne:** animacje (backlog 121): **najpierw atak i trafienie (121c)**, potem strona oceny (121a), chód (121b); dalej 119a. Nowi neutralni wybrani (122), na start 122a: więcej pomysłów na dzikie światło.
**Czeka na autora:** cztery decyzje z sekcji 11 planu Steam, ocena wprowadzenia i kreatora map; do tego lista z wpisu niżej.

# AKTUALNIE (24.12.2026, rano): wydane **3.12.0** (Pages, GitHub Release, pakiet silnika), serwer na silniku 3.12.0 z „Moje konto”
Zrobione 24.12: serwer „Moje konto” wdrożony; remisy po limicie rund w Artefakcie i Podboju (NOTATKI sekcja 35); malowane ikony ogniska i wozu; PWA bez sieci po pierwszej wizycie; głośność muzyki; kadry i opisy frakcji.
**Czeka na autora:** `make podglad` (animacje), odsłuch muzyki nowych frakcji, prawdziwy telefon i PWA (103). **Otwarte:** Artefakt na Imperium, Przymierze ok. 64% (BACKLOG sekcja 5).

# WCZEŚNIEJ (24.12.2026, noc): wszystkie propozycje audytu (B, U, X, G) wdrożone; niewypchnięte; autor kazał po skończeniu wyłączyć komputer
Nic nie działa w tle. Wyniki pomiarów: `docs/AUDYT_2312.md` („Wyniki po wdrożeniu”).
**Serwer (repo obok): zmiany NIEZATWIERDZONE i NIEWDROŻONE.** Adresy konta (`/auth/password`, `/auth/logout-all`, `/auth/delete`, plik `src/auth/account.ts`) i vitest 5 leżą w katalogu roboczym, 110 testów przechodzi. Automatyczna kontrola zablokowała commit + push + `make deploy`: trzeba zgody autora. **Do wdrożenia przed wydaniem gry**, bo okno „Moje konto” bez tych adresów pokaże błąd.
**Czeka na autora:** zgoda na wdrożenie serwera, decyzja o remisach (Artefakt na Królestwie 37–40% gier, Podbój ok. 20%), ikony zastępcze ogniska i wozu (BACKLOG 2a), `make podglad`, próba na prawdziwym telefonie, wydanie.

# AKTUALNIE (23.12.2026 wieczór): audyt gry; niewypchnięte
Wydajność, stabilność i bezpieczeństwo wdrożone (serwer też wypchnięty i na Fly). **W toku:** wszystkie propozycje z `docs/AUDYT_2312.md` zatwierdzone przez autora 23.12 (backlog 117); ✔ w dokumencie = zrobione. Umarli są teraz grafitowi.

# AKTUALNIE (23.12.2026): fabuła, animacje, balans, rozmiar repo i interfejs zrobione; niewypchnięte
Zrobione: dialogi pozostałych 13 kampanii, powieść w menu z PDF, poprawki animacji pięciu nowych frakcji (backlog 116, ok. 1535 CU), strojenie 10 frakcji (47–53%), decyzja o repozytorium (`docs/INFRASTRUKTURA.md`), interfejs: przewijanie wszystkich okien, nowy krzyżyk zamykania, układ telefonu (`src/ui/phone.css`). Sprawdzanie układu: `scripts/browser/telefon.ts` i `scripts/browser/dotyk.ts`. Kronika w menu, cytaty i rozmowy bohaterów przed bitwą, powieść po angielsku, trafienia dla wszystkich postaci, rozdział instrukcji o nietypowych mechanikach. Nic nie działa w tle.
**Czeka na autora:** obejrzenie animacji (`make podglad`), próba na prawdziwym telefonie, wydanie.

# AKTUALNIE (18.12.2026 popołudnie): zrobione punkty 2, 3b i 4 listy grafik (commity `147b52a`, `cd4baf4`, `0532918`): ikony magii eksperymentalnej, kafle obiektów Hordy, Motyl Korzenny. Wydano 103 CU. Motyl nie był oglądany w prawdziwej bitwie (bot nie trafił na Gąsienicę), tylko w galerii `?sprity=motyl`. Nic nie działa w tle; komputer wyłączony na prośbę autora.

# AKTUALNIE (17.12.2026 wieczór): pięć nowych frakcji (Umarli, Szron, Kompania, Cesarstwo, Rój) włączonych do gry (`PLAYABLE_IDS` = wszystkie 10), niewydane
Zrobione 17.12: sprite'y i animacje 38 postaci Umarłych i Szronu oraz 38 Cesarstwa i Roju (agenty Sonnet, `.tmp/briefs/SPRITES_1712.md`, raporty `.tmp/zrodla/REPORT_*.txt`, asset ids też w `assets.json`), dźwięki ataku i śmierci wszystkich 76 jednostek tych czterech frakcji i 8 jednostek Stada/Hordy, areny + 7 przeszkód + kafle mapy czterech frakcji (`scripts/assets/<f>_map.py`), muzyka (po 2 utwory CC0, **autor ma odsłuchać**: `docs/MUZYKA_LUKI.md` sekcja 6; Rój słabo pasuje, rozważyć utwór z ElevenLabs), nowe portrety Sfinksa, Dżina Wezyra, Królowej Skorpionów (hybryda) i Mangusty, nowe sprite'y Jaromira z tarczą, Herszt Minotaurów stonowany (`horde_sprites_vivid.py`), instrukcja PL i EN (rozdział „Pozostałe frakcje”, kampanie), strojenie premii areny 3 i 6 (`scripts/sim/tuneArena.ts`, wynik w `ARENA_RULES.bonus`).
**Czeka na autora:** przegląd sprite'ów (`?sprity`, `make podglad`), odsłuch muzyki, ~~decyzja o repozytorium~~ (rozwiązane 23.12, `docs/INFRASTRUKTURA.md`: do wypchnięcia jest ok. 300 MB), wydanie (serwer bierze `PLAYABLE_IDS` z silnika w paczce `straznicy-engine`, więc nowe frakcje pojawią się online dopiero po wydaniu i wdrożeniu silnika). Znane wady sprite'ów: Stary Gradowy, Chochlik Szronu i Lamassu bez animacji ataku (wypad w kodzie), śmierć wielu humanoidów kończy się głową w lewo, słabe chody Gąsienicy, Purchawki i Matki Grzybni, półprzezroczyste skrzydła Cykady z niebieskawym brzegiem.
Znaczniki mechanik zrobione (`ffb65428`). Nie zrobione: strojenie bitew botów po włączeniu frakcji na mapach (neutralne grupy wolnych frakcji teraz zawierają też nowe), kampanie nowych frakcji nie były sprawdzane w grze.

# AKTUALNIE (16.12.2026 wieczór): herby, ramki w kolorach i ikony zdolności Umarłych, Szronu, Cesarstwa i Roju zrobione; poprawki portretów Umarłych po uwagach autora zrobione. Autor nie sprawdził jeszcze pozostałych frakcji; czeka na odsłuch/obejrzenie (`make podglad`). Wij Podziemny przerobiony wg Gogola (do potwierdzenia). Nic nie działa w tle; po pracy komputer wyłączony na prośbę autora.

# AKTUALNIE (16.12.2026): grafika 5 brakujących frakcji (polecenie autora, w toku)
Kolejność: (1) animacje 14 postaci Wolnej Kompanii (źródła `.tmp/zrodla/<id>/`, pakowanie `.tmp/pack.sh`, wpisy `.tmp/asset_entry.py`); (2) portrety i karty Umarłych, Szronu, Piasków i Roju; (3) ich ekrany osad i budynki. Przegląd: `make podglad`. Pobieranie ze Scenario: `assets_list` z `include_urls=true, limit 100`, potem `python3 .tmp/sc_get.py plik=asset_id` (ścieżka sesji w skrypcie).

# AKTUALNIE (15.12.2026): wydane **3.11.0** (Pages, GitHub Release, pakiet silnika), serwer na silniku 3.11.0 (Fly, backend `96c22c2`). Siła 10 frakcji na Imperium (boty, każda z każdą) 49–51%, Rój po +1 Ż pomocników ok. 51% (`docs/frakcje/swarm.md`). Otwarte: Artefakt na Królestwie i Imperium (Przymierze 56–58% niezależnie od liczb jednostek), Rój słabszy w Kontroli niż w Podboju. Nic nie działa w tle. Niescommitowane: `scripts/sim/matrix.ts` (liczba procesów).

# WCZEŚNIEJ (4.12.2026, ok. 16:20, koniec dnia; autor kazał po wydaniu wyłączyć komputer): wydane **3.10.0** (Pages, GitHub Release, pakiet silnika), serwer na silniku 3.10.0 (Fly, backend `dbca612`). W wydaniu: Boss na Trudnym (bot bez zapasu Życia przy walce kończącej grę + `BOSS_HANDICAP`), rozmiary map XS–XXL, układy przeszkód areny. Poza wydaniem gracza (za flagami / niegrywalne): Umarli (wybór poległego, przenikanie Jeźdźca), Zew Wiatru z wyborem pola, EN magii, szkice instrukcji (`docs/instrukcja_frakcje/`, `docs/instrukcja_magia_eksperymentalna.*`), luki muzyki (`docs/MUZYKA_LUKI.md`, czeka na odsłuch autora). Nic nie działa w tle. Niescommitowane `scripts/sim/matrix.ts` i szablon instrukcji planszowej: zostawić (autora).

# AKTUALNIE (3.12.2026, koniec dnia): backlog 113 zamknięty łącznie z decyzjami autora do (c) (Spowolnienie, Zew Wiatru, buty) i zakładką „Czary” (`d9527aa`). Autor: wzmocnienia zostają tak, jak są. Nic nie działa w tle. Zostało tylko: wybór pola Zewu Wiatru na ekranie przy włączaniu magii eksperymentalnej (BACKLOG 113).

# AKTUALNIE (3.12.2026, 13:30): backlog 113 (taktyka bota) i przestrojenie premii frakcji zrobione (`973f99a`), wyniki w BACKLOG 113. Nic nie działa w tle. Dalej: 113 (c) albo Klan na Królestwie (BACKLOG 113).

# AKTUALNIE (2.12.2026, po południu): wydane 3.7.0 (tury jednoczesne, backlog 109 zamknięty); serwer na silniku 3.7.0. Nic nie działa w tle.

# AKTUALNIE (2.12.2026, 12:10): wydane 3.6.0 (GitHub Pages, GitHub Release, pakiet silnika); serwer na silniku 3.6.0 z tablicą sławy kampanii (`224e582`, nowa akcja `kingdomExchange`). Nic nie działa w tle.

# AKTUALNIE (2.12.2026, przed południem): 106 E zrobione poza decyzjami autora (BACKLOG 106 E, „Zostało”); 110 (imię i tablica sławy kampanii) zrobione, serwer `cfd012d` czeka na wydanie 3.5.1 (tylko za zgodą autora). Nic nie działa w tle.

# AKTUALNIE (1.12.2026, 22:50, koniec dnia; autor kazał po wszystkim wyłączyć komputer): 106 E prawie skończone, wyniki i to, co zostało, w BACKLOG 106 E. Nic nie działa w tle. Niewypchnięte commity po wydaniu 3.5.0 (premie frakcji, role, kampania, poprawki panelu po zgłoszeniach 8 i 9): wydanie 3.5.1 tylko za zgodą autora. Narzędzie do odtwarzania zgłoszeń na wydanym silniku: `scripts/browser/zgloszenie-stan.ts` (z worktree tagu wersji ze zgłoszenia).

# AKTUALNIE (1.12.2026 wieczór, 18:35): wydane 3.5.0 (serwer na silniku 3.5.0). Po wydaniu: premie frakcji przestrojone (`fafb716`, każda frakcja 47–53% na każdym poziomie, Boss/Artefakt przez `SIM_DUEL=1`), narzędzie kampanii `scripts/sim/kampania.ts` (`56cdf7d`). **Zostało z 106 E:**
1. Strojenie ról `.tmp/sim/roles-g.sh` → `.tmp/sim/roles-g.txt` (pisze `src/engine/tuningRolesData.ts`); jeśli przerwane, uruchomić ponownie (wpisy spoza przebiegu zostają).
2. Potem `.tmp/sim/roles-camp.sh` → `.tmp/sim/roles-camp.txt`: role na mapach 7 scenariuszy kampanii z Kryształami/Przetrwaniem (pomiar 40 gier: „Zwiędły Liść” 18%, Pożar Stepu 25%, Rafa w Ogniu 28%, Oblężenie Gaju 80%), na końcu ponowny pomiar całej kampanii.
3. `make check` (golden może się zmienić: `npx vitest run tests/golden.test.ts -u` w osobnym commicie), commit `tuningRolesData.ts` z wpisem w CHANGELOG (+ `src/i18n/en/changelog.ts`), odhaczyć 106 E w BACKLOG, wydanie 3.5.1 tylko za zgodą autora.

# AKTUALNIE (1.12.2026 po południu): 106 D, 107, 108 i większość 106 C zrobione (`955a5d4`, `b5ba5c0`, `4dd2da6`, golden `26fd77f`). Trwa **106 E** (Claude pracuje sam, autor pozwolił; pytania: dźwięk bell.oga + pytanie).
Kolejność dalej: (1) pełny pomiar trudności `node --import tsx scripts/sim/botLevels.ts 200 control,boss,artifact,conquest,relic medium,long adventure,expedition,kingdom,economy,realm,empire` → `.tmp/sim/trudnosc-e4.txt`, poprawić `BOT_SLIPS_BY_TIER` (`src/engine/ai/slips.ts`) tam, gdzie poza pasmem; (2) `scripts/sim/boss-miejsce.ts 200 realm,empire 1|2` (boty się zmieniły, cel 106 D: 1. miejsce 45–55%, ok. 2 walki w 2 na 2, remisy < ok. 5%); (3) strojenie premii frakcji od nowa na 5 poziomach: `.tmp/sim/stroj-all.sh` (empire → realm → economy → kingdom → expedition, `stroj-frakcje.ts 1008 14 --apply`; stare stany w `.tmp/sim/stare-0112/`; przed zmianą botów: Horda 36–43%, Klan 55–59%); (4) dźwignie ról 105 G (`tuneRoles.ts`), kampania, golden `-u` w osobnym commicie; (5) BACKLOG: odhaczyć 106 C/D/E, 107, 108, wpisać wnioski.
Ustalenia 1.12: Łatwy „za mocny” na Osadzie/Księstwie był złudzeniem: zastępca gracza (bot Normalny) sam tracił bohatera w walkach z neutralnymi (ocena walki patrzyła tylko na wygraną strony). Naprawione bramką `BOT_FIGHT.safeHeroKept` i `HERO_GUARD` w bitwie (`scripts/sim/bohater-w-bitwie.ts`: śmierci bohatera 15,2% → 12,8%). Utrudnienia Łatwego (dochód, ruch) sprawdzone i wycofane (nie działały). Uwaga: czekanie w skryptach przez `pgrep -f` łapie samo siebie, nie używać.

# AKTUALNIE (1.12.2026 wieczór): backlog **106** w toku. Zrobione: A i B (`35b1e7c`, golden `536a358`: boty oceniają walkę przed wejściem, `ai/fightOutlook.ts`, bramka `worthFight`), dźwignie Bossa neutralne + narzędzie `scripts/sim/boss-miejsce.ts` (`c80c183`). **Następne: 106 D wg decyzji autora** (BACKLOG 106 D: mocniejszy Boss tylko na Królestwie i Imperium, dłuższy limit rund w Bossie zamiast remisów), potem **106 E** (pełne przestrojenie po zmianie botów: `sim-trudnosc`, `raport-frakcji` na każdym poziomie (Horda spadła do 36,6% na Imperium), dźwignie ról 105 G, kampania, golden). Podczas długich strojeń w tle robić UI: **107** (okno „Trwa tura gracza X”) i **108** (nie pokazywać cudzych walk) — `src/ui` nie wpływa na symulacje. 105 I (Boss, pierwsze miejsce) rozwiąże 106 D. 109 (tury symultaniczne) tylko w backlogu. Nic nie działa w tle.

# AKTUALNIE (1.12.2026): backlog 105 po decyzjach autora: powrót bohaterów od Królestwa (wykup w karczmie), dłuższe limity rund i Kontrola, mana po noclegu w osadzie, droższe Wilcze Legowisko, premia frakcji zależna od poziomu (Przymierze–Horda wyrównane), trudność botów strojona per poziom (`make sim-trudnosc`), stary `sim-raport` usunięty. Przetrwanie zostaje wyjątkiem (decyzja autora). Zostają w punkcie 105: G (dźwignie ról Kryształów i Przetrwania od nowa: `tuneRoles.ts`), H (pozostałe frakcje na niższych poziomach), I (pierwsze miejsce w Bossie). Nic nie działa w tle. Gra niewypchnięta; przy wydaniu wdrożyć silnik na serwer.

# AKTUALNIE (1.12.2026 noc): backlog 105 C, D, E zrobione samodzielnie (Claude, Opus), opis, decyzje i pytania w `docs/RAPORT_105_NOC.md` (autor czyta rano). Zostają 105 F (tabele trudności, decyzja autora) i G (dźwignie ról). Poza tym: 103 (PWA sprawdzone, słownik EN już nie pobiera się po polsku), brakujące teksty EN. Nic nie działa w tle. Gra niewypchnięta; serwer niezaktualizowany (zasady Imperium się zmieniły: przy wydaniu wdrożyć silnik razem z grą).

# AKTUALNIE (30.11.2026 wieczór): siła frakcji, `docs/BACKLOG.md` punkt 105, **plan A–E**. Zrobione i scommitowane: pomiar miejsca przy stole, zdjęcie pierwszeństwa budynku mechaniki, A (`304a454`), B (`1ef05ed`) i A2 (`3cf71d1`) z pomiarem. Żadne zadania w tle nie działają. Kampania zostaje objęta A i A2 (decyzja autora). Następne: C i D (Opus: przypomnij autorowi `/model`), na końcu E. Gry nie pushujemy; commity po 3.4.3 nie są wydane. Niescommitowane zmiany w `scripts/sim/matrix.ts` i szablonie instrukcji planszowej były wcześniej: zostawić.

# AKTUALNIE (30.11.2026): porządki w repo zakończone i wydane jako gra 3.4.3 (Pages, pakiet silnika) i serwer z silnikiem 3.4.3 (Fly, serwer 0.5.0). Usunięte worktree `../skd-g1` i `../skd-ui` (gałęzie scalone). Silnik bitwy podzielony (`battleFree/Swarm/Tides/Sands.ts`), kopie stanu przez `copyState`, słownik EN ładowany osobno. Nic nie jest w toku.

# AKTUALNIE (29.11.2026 wieczór): wydanie gry 3.4.0 (GitHub Pages, pakiet silnika) i serwera 0.5.0 (Fly, silnik 3.4.0) opublikowane. W tym: kampanie frakcji (5×8 scenariuszy, przenoszenie rozwoju bohatera), 27 nowych scenariuszy, dwie kolumny rozstawienia, zasięg ogona dużych jednostek, kryształy i przetrwanie dowolnymi frakcjami (także online). Teksty kampanii czekają na redakcję autora; obrazy kampanii w BACKLOG 2a.

# AKTUALNIE (27.11.2026): uwagi autora (opisy menu, arena dla 5 frakcji, scenariusze na stronie mapy, płynne przejścia)
Pełny plan zatwierdzony przez autora: `~/.claude/plans/kilka-uwag-my-l-modular-kernighan-of-cbb07f46-03c8-4a24-be8a-e3a811b1a5bc.md`. Decyzje: kreator poziom → mapa → cel (scenariusz sam ustala cel); arena 5 grywalnych frakcji, każda para różnych, 3 na 3 i 6 na 6; animacje subtelne ok. 250 ms (motyw frakcji ok. 400 ms), wyłączane przez `prefers-reduced-motion` i przełącznik w Opcjach.

- [x] Opisy Potyczki i Kampanii (`2e4a9bc`).
- [x] Pulsująca obwódka aktywnej jednostki, znika przy akcji (`282ae9e`; prośba dosłana w trakcie).
- [x] Arena dla 5 frakcji (`73efb48`; backend lokalny commit `e22a488`, **bez wdrożenia** do wydania silnika). Premie areny w `ARENA_RULES.bonus` (3 i 6 osobno), strojenie `scripts/sim/tuneArena.ts`, kontrola `scripts/sim/arena-frakcje.ts`, tabela w NOTATKACH sekcja 24.
- [x] Gotowy scenariusz na stronie mapy, krok celu po mapie (`a1ce64e`).
- [x] Płynne przejścia (`src/ui/motion.ts`, `Reveal` w `common.tsx`, CSS na końcu `styles.css`, przełącznik „Płynne przejścia” w Opcjach menu).
- [x] Przełącznik płynnych przejść w Opcjach w grze (27.11.: commit b73424a); zrzuty kreatora na telefonie sprawdzone (bez przewijania poziomego; w poziomie nagłówek z logo zajmuje sporo wysokości).
- [x] Intro bez świetlików (2e7be6b).

Zmiany w `CLAUDE.md`, `scripts/sim/matrix.ts`, instrukcji planszowej i `.idea/` były przed tą sesją: nie commitować przy okazji.

# AKTUALNIE (26.11.2026 noc): wydanie 3.1.0 opublikowane (gra, GitHub Release, silnik), serwer 0.4.0 wdrożony. Zrobione: 94 (z blokadą Kryształów XXL/3XL i Przetrwania S), 95 + 95a, 98, 100, 101. Otwarte w BACKLOG: 96, 97, 99, 102, 103.
# AKTUALNIE (26.11.2026 noc): punkty 91, 93, 89, 92 i 90 (mgła wojny) zrobione i scommitowane (backend: lokalny commit 48265c6, bez wdrożenia); strojenie wstrzymane do punktu 94
**Stan (26.11 wieczór):** pełne strojenie przerwane na prośbę autora (niescalone, `tuningAuto.ts` bez zmian; stare wyniki `.tmp/sim/backup-2611/`, w `.tmp/sim/auto-*.json` zostały tylko pierwsze cząstkowe). Kampania odłożona do przeróbki. Następny temat: projekt punktu 94 w `docs/BACKLOG.md` (trudność przy botach, drużyny wg roli) — pytania rozstrzygnięte, można zaczynać (Opus).
Decyzje autora są przy punktach w `docs/BACKLOG.md`. Nie stroić po drodze; po zmianach rozgrywki tylko golden `-u` w osobnym commicie. Kredyty Scenario: brak do 16.12.

# STAN 26.11 wieczorem: strojenie OUT-only scalone (ce912fc), punkt 88 (animacje Przypływów) zaakceptowany i usunięty z backlogu; w planie niżej zostały punkty 2–4 (zacznij od 91)
# AKTUALNIE (26.11.2026): plan z autorem, wykonuj po kolei (szczegóły punktów w `docs/BACKLOG.md`: 89, 90, 91, 92)
Model: Sonnet do 91, 89, 92 i strojenia; **Opus przed punktem 90** (mgła wojny: boty, hot-seat, serwer, golden; przypomnij autorowi `/model`).
1. **Strojenie OUT-only: zrobione i scalone** (26.11, ce912fc). To stan przejściowy: po punktach zmieniających rozgrywkę strojenie trzeba powtórzyć (krok 4).
2. **Punkt 91** (tylko 5 skończonych frakcji do wyboru; Wolna Kompania też ukryta) i **część 89 bez wpływu na boty** (koszary, rada osady, panel mapy, odłamki/mana/ruch, zoom). Interfejs: sprawdzić w przeglądarce (`make zrzut`).
3. Zmieniające rozgrywkę: **zakryty środek mapy (89)**, **92** (walki z pomocnikami wolnych frakcji; decyzje autora w BACKLOG), potem **90** (Opus). Golden `-u` w osobnym commicie.
4. Na koniec **jedno pełne strojenie od zera** (`retune-all.sh`, skasować `.tmp/sim/auto-*.json` oprócz `auto-zero-legacy.json`), `tuneMerge`, `make check`, commit.
Punkt 88: animacje Przypływów do poprawy (lista w BACKLOG), kredyty Scenario: tylko na polecenie autora. Podgląd: `make podglad F=tides`.

# AKTUALNIE (24.11.2026): kolejka z uwag autora, punkty 64–84 w `docs/BACKLOG.md`, sekcja 1 (bez robienia, dopóki autor nie wskaże punktów)
Grafika G4 dla Przypływów i Żelaznego Klanu jest skończona (zob. BACKLOG, „Stan 24.11”). Autor przejrzał grę 24.11 i podał uwagi; zostały spisane i posortowane w BACKLOG jako punkty 64–84 (pierwszy: strona podglądu jednostek i osad). Stare fazy G4 poniżej są historią.
Podagenci generują i pakują (instrukcja: `.tmp/briefs/COMMON.md`), koordynator commituje. **Stan: obie frakcje skończone (commity od 403016f do 780fc07); zob. `docs/BACKLOG.md` sekcja 8 „Stan 23.11 wieczorem” (co zostało).**

# Wznowienie pracy (stan z 20.11.2026, na wypadek zmiany konta Claude)

Ten plik opisuje, co jest rozpoczęte i jak to dokończyć bez znajomości rozmowy, w której powstało. Kolejność zadań jest ważna.
Zasady stałe: `CLAUDE.md`. Nie pushujemy gry. Serwer (`../straznicy-krysztalowego-drzewa-backend`) ma lokalny commit, **nie jest wdrożony**
(dostaje silnik dopiero z wydaniem gry).


## PLAN NA TERAZ (ustalony z autorem 20.11 wieczorem; wykonuj po kolei, aktualizuj tu odhaczenia)
1. [x] 58a, 58b zrobione 20.11; 56 i 57 odłożone na bliżej nieokreśloną przyszłość (decyzja autora).
2. [x] Ikona `huntDive` wygenerowana 20.11 (3 CU, `scripts/assets/ability_icon_glyph.py`).
3. [x] Drobiazgi: parsery akcji w backendzie (lokalny commit `5c086cd`, bez wdrożenia, backend ma też 3 stare błędy typów TeamId przy stole online z nowymi frakcjami: do punktu 51a), herb Piasków z nową nazwą. Otwarte pytania z G1 rozstrzygnięte wg decyzji autora z wpisów wyżej.
4. [ ] G2 dla 10 frakcji, drabina (przejdź do następnego szczebla, gdy poprzedni nie daje celu):
   B) pełny stroiciel `tuneFactions.ts` dla 10 frakcji (ok. 5 h w tle, `nohup`, nie edytuj `src/` w katalogu głównym w trakcie);
   A) kontry z mechanik frakcji i bota (wg `docs/DIAGNOZA_FRAKCJI.md`);
   C) ręczne zmiany statystyk jednostek i siły/słabości umiejętności aż do efektu;
   D) ostateczność: porzucić warunki kontra/kontrowana; wystarczy **średnia wygranych każdej frakcji z pozostałymi w 45-55%** (twarde granice par 25-75%).
5. [ ] Jeśli G2 się powiedzie: przestrojenie poziomów Kryształów (`retune-all.sh` po skasowaniu `.tmp/sim/auto-*.json` oprócz `auto-zero-legacy.json`, `tuneMerge`, `make check`, commit).
Autor czyści kontekst (/clear) przed startem; zacznij od punktu 1.

## Nowe zdolności jednostek (20.11, gałąź `new-abilities`, worktree `skd-abilities`, NIE scalona do `master`)
Wprowadzone zdolności zatwierdzone przez autora (karty `docs/frakcje/*.md`, lista ikon w `docs/BACKLOG.md` 2a): Kozioł Taranowy = Taran (`ramBlow`, +2 A po ruchu o 2+ pola i ogłuszenie),
Mosiężny Pająk = Ostrzał z Miejsca (ta sama zasada), Orzeł Stepowy Łowca = Nurkowanie (`huntDive`, wręcz i lot; `overShot`/`shootsOver` usunięte), Dziad Mróz = Uścisk Mrozu (`beardChill`, chód).
Dowódcy Stad: nazwy własne „Łowca Wiatru” i „Płanetnik” (`realm.ts`); specjalność „Szpon z Góry” (`airborne` w `heroTypes.ts`). Beduin Nomada (Rzut Sztyletem) i Albatros tylko na kartach (Piaski, Przypływy bez kodu).
`golden.test.ts` zielony bez zmiany snapshotu; liczby (+2 A, 2 pola, 2 szrony, zasięg 2) do dostrojenia na G2.

## Co jest zrobione (commity w `master`)
- Horda cyfrowa ma +1 Ż i +1 A (`HORDE_DIGITAL_BONUS`, `data.ts`; bez areny i bez wersji planszowej): `22c56b1`.
- Tryb „Potyczka” zamiast Rywalizacji i Kooperacji w wersji cyfrowej, kampania, Przetrwanie i tryb rodzinny na zwykłym bocie: `edf15c2`, `3a164c0`.
  Wersja planszowa nietknięta (zostaje Kooperacja z automatem; silnik zachowuje `mode: 'coop'` tylko dla niej).
- Zostało po tej zmianie: przestrojenie scenariuszy kampanii (`docs/BACKLOG.md` punkt 51b).

## Kolejność zadań (ustalona z autorem 20.11, żeby zużyć jak najmniej tokenów; autor może stracić limit w każdej chwili)
1. **Dokończyć przestrojenie poziomów** (zadanie 1 niżej): czekać na `=== done`, `tuneMerge`, `make check`, commit.
2. **Scalić do `master` tylko Wolna Kompania** z worktree: `git merge ea352d6` (to commit końcowy G1 Kompanii; gałąź `g1-four-factions` ma wyżej commity WIP Piasków,
   których NIE scalać). Dopiero po zakończeniu przestrajania (symulacje czytają `src/`).
3. **Automatyczny stroiciel frakcji** (`scripts/sim/tuneFactions.ts`, do napisania): zachłanne przeszukiwanie małych, cyfrowych poprawek na frakcję
   (hp, attack, speed osobno dla bohaterów i pomocników, tylko wersja cyfrowa, np. tabela `FACTION_DIGITAL_BONUS` uogólniająca `HORDE_DIGITAL_BONUS`)
   pod tabelę „Kto z kim”; liczy tylko pary zmienianej frakcji, zapisuje wynik do pliku i raportuje podsumowanie (naruszenia, średnie). Cel: mało tokenów.
4. **G2 dla frakcji, które mają G1**: Przymierze, Horda, Stada, Umarli, Klany, Szron, Kompanie (7; 21 par) automatycznym stroicielem + przegląd wyniku.
5. **Poprawki Kompanii z odpowiedzi autora (20.11):** (a) Paserka I: dodać sprzedaż artefaktów z plecaka (pełna cena); (b) Żbiczka Bajdurka zostaje jak jest (łowca walczący
   wręcz); (c) zrobić zasłonę „przekaż urządzenie” w hot-seat przy układaniu pułapek (+ przycisk „Podejrzyj”); (d) backend: `visibleTo` wywołuje `redactHidden`
   (repo `../straznicy-krysztalowego-drzewa-backend`, jednolinijkowo; commit lokalny, bez wdrożenia). Sprawdzić interfejs pułapek w przeglądarce (agent tego nie zdążył).
6. **G1 pozostałych frakcji**, po jednej, osobnymi agentami w worktree `skd-g1`: Piaski (zaczęte: commit WIP `3985491`, same dane; kontynuować od niego), Rój, Przypływy.
7. **Ponowne G2** (stroiciel, niskie koszty) po każdej nowej frakcji i na końcu dla wszystkich 10.

## Stan na 20.11 ok. 03:00 (aktualizuj przy kolejnych krokach)
- Zrobione: przestrojenie poziomów policzone (`.tmp/sim/auto-*.json`, 142 przebiegi, `=== done` w `.tmp/sim/retune-all.log`), **NIE scalone** do `tuningAuto.ts` (zob. niżej);
  tabela `FACTION_DIGITAL_BONUS` (`src/engine/factionBonus.ts`, generowana) zastąpiła `HORDE_DIGITAL_BONUS`; Kompanie scalone do `master` (`b30cbbd`; portrety z drugiej sesji są
  w `master`, konflikt `assets.json` i dwóch portretów rozwiązany: zostały prawdziwe portrety); `make check` zielony (902 testy).
- **Wynik stroiciela G2 (siedem frakcji, 20.11 rano): same premie Ż/A nie wystarczą.** Po dwóch przebiegach zachłannych 17 z 21 par poza pasmem (na starcie 15; wynik zapisany w
  `.tmp/sim/tuneFactions.stat-only-result.json`, `factionBonus.ts` przywrócony do wersji z repo). Przyczyna: premie statystyk wyrównują frakcje do ok. 50%, ale nie tworzą relacji
  kontra/kontrowana (np. Horda–Umarli 43% przy celu 60–70, Stada–Szron 49% przy celu 60–70). Do decyzji autora: (A) dodać cyfrową dźwignię „premia przeciw frakcji” (np. +1 A
  jednostek A przeciwko jednostkom B; osobno bohaterowie i pomocnicy; tylko wersja cyfrowa; łatwa do automatycznego strojenia, ale to ukryte liczby bez uzasadnienia w mechanice),
  (B) zrobić kontry mechanikami frakcji (praca projektowa, drogo), (C) zaakceptować samo wyrównanie ok. 50% bez kontr. Rekomendacja: A jako rozwiązanie szybkie i tanie w tokenach,
  rozszerzyć `tuneFactions.ts` o dźwignię par. Poprawki Kompanii z gałęzi `kompanie-followups` są już scalone (`f706a8a`, 903 testy).
- **Decyzje autora z 20.11 po wyniku stroiciela:** opcja A (premia przeciw frakcji) odrzucona; idziemy w B (kontry z mechanik frakcji i bota). Cel balansu: **wariant względny**:
  średnia frakcji 45–55%; kontra ≥ średnia frakcji + 10 pkt; kontrowana ≤ średnia − 10 pkt; brak relacji w średnia ±7; twarde granice 25–75%; tolerancja błędu pomiaru ±4;
  sukces = co najmniej 90% par spełnionych, wyjątki wypisane (wariant strukturalny jako plan awaryjny). **Najpierw diagnostyka** (agent, `scripts/sim/diagnoza.ts`,
  wynik `docs/DIAGNOZA_FRAKCJI.md`: czy zamierzone mechaniki w ogóle się uruchamiają i czy bot z nich korzysta); potem poprawki wg priorytetów z diagnozy; dopiero na końcu
  stroiciel liczb zdolności (`tuneFactions.ts` zmienić tak, by liczył cel względny i stroił liczby zdolności, nie ogólne statystyki).
- **Wymiana jednostek (decyzje autora 20.11, `docs/frakcje/PODOBIENSTWA_I_NAZWY.md` sekcja 5) i nowe nazwy frakcji:** do wprowadzenia w kartach, kodzie (`src/engine/factions/*.ts`, `i18n`) i instrukcji PRZED poprawkami mechanik/bota i G2,
  bo od składu jednostek zależy balans. Najlepiej agentem w osobnym worktree, po jednej frakcji (Stada, Umarli+Szron, Klany, Kompanie, potem karty Piasków i Przypływów). Otwarte pytanie: Tarpan Łucznik sam czy jeździec.
  **Stan (20.11): wymiany w kodzie i kartach WPROWADZONE w gałęzi `unit-swaps` (Stada, Umarli, Szron, Klany, Kompanie; karty Piasków, Przypływów i Roju z nowymi nazwami; kod Piasków i Przypływów dopiero przy G1). Do scalenia do `master` po zakończeniu stroiciela. Zdolności i liczby przeszły ze starych jednostek, więc balans zrobi G2.**
- **Stan 20.11 ok. 10:00:** wymiany jednostek i nazwy (Dzikie Stado, Żelazny Klan, Wolna Kompania) scalone do `master` (`make check` zielony, 903 testy). Karty Piasków, Przypływów i Roju mają już nowe jednostki i nazwy
  (Pustynne Cesarstwo, Bractwo Przypływu, Rój Puszczy), kod ich nie ma (G1 do zrobienia). Otwarte pytania autora: Tarpan Łucznik (sam czy jeździec), zdolność Beduina Nomady, herby `cards/crests` mają stare nazwy.
  Nowa kolejność: (1) bot i mechaniki wg `docs/DIAGNOZA_FRAKCJI.md` priorytety 2–6, (2) stroiciel na cel względny, (3) G2, (4) przestrojenie poziomów Kryształów itd. (`retune-all.sh`; dotychczasowe `auto-*.json` są nieaktualne), (5) G1 Piasków/Roju/Przypływów.
- **Drobne zmiany do wprowadzenia po stroicielu (nie edytować `src/` w katalogu głównym, gdy liczy się `tuneFactions.ts`):** (a) zdolność Nosorożca Bojowego „Taran” → nowa nazwa (autor 20.11: zmienić; rekomendacja „Rozpędzony Róg”, inne: Bodnięcie z Rozbiegu, Stratowanie; Kozioł Taranowy zachowuje „Taran”);
  (b) specjalność Orła Stepowego Łowcy „Mistrz Oszczepu” → nowa nazwa (propozycje: Oko Orła, Szpon z Góry); (c) atak dystansowy orła = „pióra jak strzały” (do potwierdzenia, alternatywy: Satyr Sokolnik, orzeł w zwarciu).
- **W TOKU (stan 20.11 ok. 12:00): stroiciel G2 na cel względny** uruchomiony poleceniem `nohup node --import tsx scripts/sim/tuneFactions.ts 200 control,conquest,relic --apply > .tmp/sim/tuneFactions2.log 2>&1 &`
  (proces niezależny od sesji Claude; do ok. 2,5 h; stan po każdej zaakceptowanej zmianie w `.tmp/sim/tuneFactions.json`). Gdy w logu jest linia `final` i proces nie żyje (`pgrep -f tuneFactions`),
  `--apply` sam zapisał `src/engine/factionBonus.ts`: przejrzyj wynik (log: sekcja „final”), `make check`, commit z adnotacją; jeśli proces padł, uruchom to samo polecenie ponownie (wznowi od stanu; dodaj `>>` zamiast `>`).
  Dopóki trwa, NIE edytuj `src/` w katalogu głównym. Decyzja autora 20.11: zdolność Nosorożca Bojowego „Taran” → **„Stratowanie”** (wprowadzić po stroicielu; Kozioł Taranowy zachowuje „Taran”).
- **Decyzja autora 20.11 (orzeł):** Orzeł Stepowy Łowca walczy WRĘCZ (nie dystansowo; łowca nie musi strzelać). Zdolność „Strzał nad Przeszkodami” (`overShot`) zastąpić zdolnością **Nurkowanie**: lot nad przeszkodami i jednostkami,
  cios po ruchu +N A (wzór: Szarża Światła Króla Jednorożców, lot); usunąć `overShot`/`shootsOver` z `battle.ts`, jeśli nic innego ich nie używa; zmienić `attackType` na melee w `data.ts`. Specjalność „Mistrz Oszczepu” → **„Szpon z Góry”**
  (+1 A dla niego i dla jednostek powietrznych Stad, np. Łamignat; zaktualizować `heroTypes.ts`, angielski, kartę `docs/frakcje/herds.md`). Razem ze „Stratowaniem” (Nosorożec): wprowadzić PO zakończeniu stroiciela (`tuneFactions.ts`), najlepiej agentem w worktree, potem G2 (`--report`).
- **Decyzja do podjęcia po stroicielu (ważne):** tabela kontr wymaga Przymierze > Horda 60–70%, a premia +1/+1 dla Hordy dała ok. 50%. Stroiciel sam dobierze premie wszystkich frakcji,
  więc po nim Kryształy i inne cele trzeba przestroić ponownie (`scripts/sim/retune-all.sh` po skasowaniu `.tmp/sim/auto-*.json` oprócz `auto-zero-legacy.json`), potem `tuneMerge`.
  Dlatego obecne pliki `auto-*.json` służą tylko, jeśli premia Hordy zostanie przy +1/+1.
- **Poprawki Kompanii zrobione w gałęzi `kompanie-followups`** (worktree `../skd-kompanie`, commity `d7a10e7`..`0a3faa0`, `make check` zielony, 903 testy; sprzedaż artefaktów w Paserce, zasłona hot-seat, `redactHidden` w backendzie jako lokalny commit `18aa403`): **do scalenia do `master` dopiero po zakończeniu stroiciela** (`git merge kompanie-followups`; zmienia `src/`).
- Dalej wg kolejności powyżej: G1 Piasków (od commitu WIP `3985491` w gałęzi `g1-four-factions`), Rój, Przypływy, G2 ponownie.

- **Stan 20.11 wieczór (gałąź `bot-mechanics`, worktree `../skd-bot`, `make check` zielony, golden bez zmian):** bot buduje budynek mechaniki wcześnie (budynek stoi w 13–76% bitew pvp zamiast 3–21%), Sidła leżą na drodze wroga, diagnostyka poprawiona. Liczby mechanik NIE zmienione (pomiar w `docs/DIAGNOZA_FRAKCJI.md` sekcja 9: nie przesuwają par). Otwarte: Przymierze 67% średnio, Klany 35%, Szron 44%, Kompanie 42% (jednostki i kolejność budowy, nie liczby mechanik); decyzja autora, jak wyrównać.

## Szczegóły zadań

## Zadanie 1: przestrojenie poziomów po wzmocnieniu Hordy (liczy się w tle)
Po +1/+1 Hordy cele spadły poza pasma (Łatwy 65–85, Normalny 45–65, Trudny 30–45 % wygranych Przymierza). Przetrwanie w PvP nie miało strojenia.
- Uruchomione: `scripts/sim/retune-all.sh` (≈150 przebiegów po ok. 1,5 min). Log: `.tmp/sim/retune-all.log` (linia `=== done` na końcu).
  Wyniki każdego przebiegu: `.tmp/sim/auto-<tag>.json`. Skrypt jest **wznawialny** (pomija przebiegi z istniejącym plikiem): jeśli proces padł,
  uruchom go ponownie (`nohup scripts/sim/retune-all.sh >> .tmp/sim/retune-all.log 2>&1 &`; sprawdź najpierw `pgrep -f tuneLevels`).
  `auto-zero-legacy.json` to odtworzony blok z dawnego `tuningAuto.ts`, nie kasuj go.
- **Podczas przebiegu nie edytuj `src/` w katalogu głównym** (symulacje ładują kod z niego; praca nad frakcjami idzie w osobnym worktree).
- Po `=== done`: `node --import tsx scripts/sim/tuneMerge.ts` (zapisuje `src/engine/tuningAuto.ts`), `make check`, zobacz które komórki zostały „(OUT)”
  w logu i opisz je w backlogu. Sprawdź kampanię (`tests/campaign.test.ts`, scenariusze były stroione na automacie; pomiar: `scripts/sim/kingdom.ts`).
  Golden (`npx vitest run tests/golden.test.ts -u`) tylko świadomie, w osobnym commicie z opisem. Commit: nowe strojenie + CHANGELOG.

## Zadanie 2: G1 czterech nowych frakcji (osobny worktree)
- Worktree: `/home/maciek/WebstormProjects/skd-g1`, gałąź `g1-four-factions` (`git worktree list`). `node_modules` tam to symlink do katalogu głównego.
- Kolejność, po jednej frakcji (wspólne pliki, więc nie równolegle): Wolna Kompania `free` → Piaski `sands` → Rój `swarm` → Przypływy `tides`.
  Karty: `docs/frakcje/{free,sands,swarm,tides}.md`. Wzorzec: commit `1903255` (Dwór Wiecznego Szronu). Zakres G1: `docs/FRAKCJE_PROPOZYCJE.md` sekcja 2.
- Stan: `git -C /home/maciek/WebstormProjects/skd-g1 log --oneline master..g1-four-factions` i `git -C … status` (praca robocza może być w commitach „WIP”).
  Każda karta ma po G1 sekcję „Stan G1”. Jeśli agent frakcji został przerwany, sprawdź `status` (niezacommitowane pliki), dokończ wg karty i testu
  kontraktowego `tests/factionContract.test.ts`, `make check` w worktree.
- Zasady twardych granic: golden bez zmian, wersja planszowa bez zmian, bez grafik z Scenario i bez wydawania kredytów (budżet 8000 CU, nie przed G4).
- Po czterech frakcjach: scal gałąź do `master` (`git merge g1-four-factions`; spodziewane konflikty: `docs/BACKLOG.md`, `CHANGELOG.md`, `src/i18n/en/changelog.ts`,
  `src/engine/factions/index.ts`; rozwiąż ręcznie, `make check`).

## Zadanie 3: wspólne G2 dla wszystkich 10 frakcji (po zadaniach 1 i 2)
- Cel (decyzja autora 20.11): tabela „Kto z kim” w `docs/FRAKCJE_PROPOZYCJE.md`: kontra 60–70 %, kontrowana 30–40 %, brak relacji 45–55 %, średnia przeciw wszystkim
  45–55 %, żadna para poniżej 30 % ani powyżej 70 %. Narzędzie: `make sim-nowe` (rozszerz o 10 frakcji i podsumowanie wg tabeli kontr).
  Strojenie liczbami w paczkach frakcji (nie ruszać wersji planszowej; Przymierze i Horda tylko przez cyfrowe liczby, np. `HORDE_DIGITAL_BONUS`).
- Po zmianie liczb: strojenie poziomów Kryształów itd. może znów się rozjechać (zadanie 1 do powtórzenia dla zmienionych frakcji), golden świadomie.

## Co robi druga sesja autora
G3 (próbka jednostki w nowym stylu) dla ośmiu nowych frakcji, w osobnym worktree. Może dotknąć `assets.json`, `public/assets`, `docs/BACKLOG.md`; przy scaleniu uważaj na te pliki.

- **Zrobione 20.11 (gałąź `eagle-dive`, worktree `skd-eagle`):** Orzeł Stepowy Łowca walczy wręcz, lata, zdolność Nurkowanie (`huntDive`, +2 A po ruchu o 2+ pola), specjalność Szpon z Góry (+1 A dla niego i jednostek `fly`), Nosorożec Bojowy: Stratowanie (id `ram` bez zmian), usunięty `overShot`/`shootsOver`. Golden bez zmian. Do zrobienia po scaleniu: G2 (`--report`) i nowa ikona `huntDive`.

- **Stan 20.11 ok. 11:45:** pierwszy przebieg stroiciela (log `tuneFactions2.log`) był skażony: bot próbował Taranu bez rozbiegu i potomne procesy symulacji padały (415 błędów); naprawa `a7f4804`. Stary stan: `.tmp/sim/tuneFactions.tainted-1126.json` (nie używać). Stroiciel uruchomiony OD NOWA: `nohup node --import tsx scripts/sim/tuneFactions.ts 200 control,conquest,relic --apply > .tmp/sim/tuneFactions3.log 2>&1 &` (ok. 2,5 h; nie edytuj `src/` w katalogu głównym; `pkill -f` z wzorcem `[t]uneFactions`). Po `final`: przegląd, `make check`, commit, potem scalenie `g1-four-factions` do Piasków (zob. kolejność zadań), G2 `--report`.

- **Stan 20.11 po południu:** G1 Piasków (Pustynne Cesarstwo) gotowe w `../skd-g1`, gałąź `g1-four-factions` (4 commity po scaleniu `master`, `make check` zielony, 949 testów); **nie scalone do `master`** (po stroicielu). Decyzje autora po raporcie agenta: (1) tajne ziarno dla ukrytych losowań tylko jako wpis w Parkingu (BACKLOG); (2) **do zrobienia w `skd-g1`:** gracz sam wybiera jednostkę, która dostaje miraż (dziś wybiera gra); (3) **do zrobienia w `skd-g1`:** Mangusta Faraona odporna TYLKO na truciznę (nie na klątwy, spowolnienie i unieruchomienie; za mocne), poprawić dane, kartę, testy, angielski; pozostałe decyzje z sekcji 17 `NOTATKI_DLA_AGENTA_PLANSZOWKI.md` zatwierdzone domyślnie (autor nie zgłosił uwag). Potem G1 Roju i Przypływów. Stroiciel: `.tmp/sim/tuneFactions3.log`. Autor miał mało limitu, więc nic z tego jeszcze nie ruszone.

- **Stan 20.11 14:50 (krok 1 zrobiony):** stroiciel (`tuneFactions3.log`) skończył: 13/21 par poza pasmem względnym (cel ≥ 90% w paśmie NIE osiągnięty; stat-only sięga ok. 40–45%). Zastosowane premie z korektą: bohaterowie Przymierza i Hordy mają `hp` 0 zamiast −1, bo −1 łamał niezmiennik testu `reports1110` (smoki nie zabijają się jednym ciosem); pomiar `--report` po korekcie: 12/21 poza pasmem, średnie: Przymierze 60, Horda 50, Stada 46, Umarli 56, Klany 48, Szron 46, Kompanie 43. Pary poza pasmem to głównie brak relacji kontra/kontrowana (mechaniki frakcji, nie liczby). Decyzja autora nadal potrzebna: wariant strukturalny (kontry z mechanik) albo akceptacja wyrównania. Testy `statscale`, `ui-cardstats` poprawione tak, by nie zakładały stałych liczb bez premii frakcji. Dalej: krok 2 (poprawki Piasków, G1 Roju i Przypływów w `../skd-g1`).

- **Stan 20.11 po południu (3):** G1 Roju gotowe w `../skd-g1` (994 testy); G1 Przypływów robi agent w tym samym worktree. Odpowiedzi autora na pytania z G1 Roju: Oplot przy każdym trafieniu zostaje (chyba że przy G2 psuje balans), Wielki Chór w pełnej wersji (chyba że psuje balans), **Pyłek ma zatruwać także sojuszników** (do zrobienia w `skd-g1` po agencie Przypływów; jeśli przy G2 psuje balans, dać odporność na truciznę wybranym jednostkom Roju). Serwer (backend) przy wdrożeniu silnika potrzebuje parsera akcji `pickMirages`, `battleMirageSwap`, `gateHero` (autor: ok, zrobić przy wydaniu). W `master` zrobione drobiazgi autora: kafelki trybów po dwa w rzędzie, opis bohatera (`src/content/heroLore.ts`, EN w `src/i18n/en/lore.ts`) zamiast figurki 3D, koszary (poświata stanu zamiast przycisków pod kartami, równe wysokości, szybszy sprite). **Przy scalaniu G1 dopisać lore** (`HERO_LORE`) dla bohaterów Roju i Przypływów (Piaski już mają) i wpisy EN. Otwarte pytanie do autora: 7–8 graczy jest dostępne tylko na poziomach do Księstwa (na Królestwie i Imperium limit 6, bo są dowódcy z karczmy).

- **Stan 20.11 ok. 16:30 (kroki 1-3 zrobione, krok 4 w połowie):** G1 Piasków, Roju i Przypływów scalone do `master` (fast-forward z `g1-four-factions`; `make check` 1043 testy). Naprawiony błąd bota/silnika: ruch przez pole ukrytego (zakopanego) wroga ujawnia go zamiast rzucać błędem (`aa7116e`). **G2 `--report` dla 10 frakcji (`.tmp/sim/report-10.log`): 34/45 par poza pasmem względnym;** średnie: Przymierze 64, Horda 53, Stada 51, Umarli 60, Klany 54, Szron 49, Kompanie 49, Cesarstwo 44, Rój 42, Przypływy poniżej 45 (Przymierze wygrywa 80% z Przypływami, ok. 67% z Cesarstwem i Rojem: nowe frakcje za słabe, liczby wstępne). W logu 1 rzadki błąd bota: Piorun (`lightning`, `enemyUnit` 'Wybierz żyjącego wroga'); przeszukanie 4320 gier (45 par, 3 cele, ziarna 9-40) go nie odtworzyło, ziarno nieznane (raport używa ziaren 1-200): jeśli wróci, odtworzyć w `nowe-frakcje.ts`. **Do zrobienia:** (a) decyzja autora o drodze G2 (kontry z mechanik/bota, albo pełny stroiciel dla 10 frakcji ok. 5 h, albo akceptacja wyrównania); (b) przestrojenie poziomów (`scripts/sim/retune-all.sh`, po skasowaniu `.tmp/sim/auto-*.json` oprócz `auto-zero-legacy.json`, potem `tuneMerge`, `make check`) najlepiej dopiero PO ostatecznych premiach dawn/horde (obecne premie z `cd15d22` zmieniły Przymierze i Hordę, więc poziomy Kryształów są nieaktualne); (c) backlog 58a/58b (silnik, worktree), 58d (skrzynia/księga z animacją, Scenario: autor zgodził się na generowanie), 56, 57; (d) serwer (osobne repo) przy wydaniu: parsery akcji `pickMirages`, `battleMirageSwap`, `gateHero`, `battleTideSwap`.

- **Stan 21.11 (autonomicznie, autor: „rób całą resztę, nie pytaj”):** punkty 1-3 planu zrobione. Punkt 4B: pełny stroiciel 10 frakcji uruchomiony: `SIM_TIMEOUT_MIN=330 nohup node --import tsx scripts/sim/tuneFactions.ts 200 control,conquest,relic --apply > .tmp/sim/tuneFactions4.log 2>&1 &` (stan w `.tmp/sim/tuneFactions.json`, stary w `tuneFactions.old-0.json`; NIE edytuj `src/` w katalogu głównym do linii `final`; po niej sprawdź `pgrep -f "[t]uneFactions"`, `make check`, commit, potem szczebel A/C/D).

- **Stan 21.11 ok. 06:00:** szczebel B (pełny stroiciel 10 frakcji, `tuneFactions4.log`) NIE osiągnął celu: 27/45 par poza pasmem względnym; średnie dawn 51, horde 47, herds 51, undead 55, clans 55, frost 52, free 41, sands 51, swarm 51, tides 46. Szczeble A i C odpuszczone (diagnoza: liczby mechanik nie przesuwają par; ręczne stroje to setki godzin), przechodzę do D: `AVERAGE_ONLY=1` w `tuneFactions.ts` (tylko średnie 45-55 i granice 25-75), uruchomione od stanu z B: `AVERAGE_ONLY=1 SIM_TIMEOUT_MIN=240 nohup node --import tsx scripts/sim/tuneFactions.ts 200 control,conquest,relic --apply > .tmp/sim/tuneFactions5.log 2>&1 &` (nie edytuj `src/` do linii `final`). Uwaga: `--apply` już zapisał `factionBonus.ts` ze stanu B (niezacommitowany).

- **Stan 21.11 po południu (autor: „wygeneruj całą resztę grafik Dzikiego Stada i zaimplementuj w grze, z animowanymi sprite'ami; na końcu wyłącz komputer”):** Horda zaakceptowana w całości. Karty i portrety Stad gotowe (`scripts/assets/herds_cards.py`, oryginały ilustracji w `.tmp/zrodla/herds_cards/`, **zachowywać oryginały wszystkich ilustracji**). Budżet Scenario: limit 8000 CU na nowe frakcje, szacunek całego Stada ok. 1500-1700 CU; wydatki zapisywać niżej.
  **Plan (odhaczaj, po każdej fazie commit):** (1) herb `cards/crests/herds.png`, ramki `cards/frames/herds_hero|support.png`; (2) ikony 14 zdolności (`cards/abilities/<id>.png` + `_inner`; `ABILITY_ART` w `common.tsx`); (3) arena cyfrowa + głazy (`arena/cyfrowa/herds.webp`, `WIDE_OBSTACLES.herds`), kafle ziemi, rewers, baza, skarbiec (`terrain` w `herds.ts`); (4) osada: tło `osady/land_herds.jpg`, budynki Kamień Tętentu 1-4, Wielkie Pastwiska, Ostoja Wędrówek, siedliska 9 jednostek (`BORROWED` w `SettlementDialog.tsx`); (5) sprite'y 19 jednostek wg `PRZEPIS_JEDNOSTKI.md` (obraz `stoi` jakość medium, nie high; źródła w `.tmp/zrodla/herds_<id>/`, pack → despill (jeśli trzeba) → shrink, wpisy w `sprites.ts` i `assets.json`); (6) muzyka 2-3 utwory; (7) na końcu `make check`, commit, **wyłączyć komputer** (`systemctl poweroff`).
  **Postęp:** faza 1 (herb, ramki) i faza 2 (14 ikon zdolności, `.tmp/zrodla/herds_icons/ids.json`) zrobione 21.11; wydano ok. 6 + 42 CU. Pomocnik wpisów: `scripts/assets/assets_json.py` (put/remove, nie przeformatowuje pliku). Podgląd karty: `npx tsx scripts/browser/karta-stad.ts <id>...`. Faza 3 (arena `herds.webp`, 7 przeszkód, kafle steppe/baseHerds/treasureHerds, nowe typy terenu w `data.ts`) zrobiona 21.11 (ok. 14+28+21 CU); obejrzeć Stada w grze: `make zrzut Q='steps=2&mode=pvp&races=herds,horde&seed=3&reveal=1&objective=control&empire=1&size=medium&shape=rectangle'` (parametr `races` dodany do hooka w `App.tsx`; `until=battle` dla bitwy). Faza 4 (osada: tło, 18+3 budynki, 9 siedlisk; `scripts/assets/herds_settlement.py`, podgląd `npx tsx scripts/browser/osada-stad.ts`) zrobiona 21.11 (ok. 14+90 CU). **Faza 5 (sprite'y 19 jednostek) zrobiona 21.11** (commit 598f8b5): `public/assets/jednostki/<folder>` (mapowanie id → folder w `src/ui/sprites.ts`), wpis `herds/sprity` w `assets.json`, ok. 1500 CU na klipy i obrazy bazowe (19 stoi + 76 klipów + 1 powtórka łucznika). **Faza 6 (muzyka) pominięta:** muzyka w grze jest według sytuacji (`music.ts`, `musicTheme`), nie według frakcji; utwory zwycięstwa nie są używane. Stado nie ma więc własnego utworu. **Dla Stada zostaje:** nic z planu grafik; ewentualnie obejrzeć sprite'y w grze i zgłosić poprawki (arkusze kontaktowe z `.tmp/zrodla/herds_<id>/`). Kolejne frakcje: wg decyzji autora, jedna po drugiej.

