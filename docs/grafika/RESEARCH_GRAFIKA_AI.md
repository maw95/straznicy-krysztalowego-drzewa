# Research: jak gry robione z AI osiągają dobrą grafikę i animacje (backlog 123)

Stan na 26.12.2026, drugi (pogłębiony) przebieg. Nic nie wygenerowano, nie wydano ani jednego CU, nigdzie się nie rejestrowano.

**Jak czytać oznaczenia.**
- **[spr.]**: przeczytane u źródła (strona producenta, repozytorium, rejestr paczek) albo sprawdzone własną próbą.
- **[wt.]**: ze źródła wtórnego (streszczenie, portal, sam wynik wyszukiwarki).
- **[niespr.]**: nie udało się potwierdzić, nie opierać na tym decyzji o pieniądzach.

**Ograniczenia.** Filmików nie obejrzano. Perplexity i wyszukiwarka Firecrawl zwracały błąd klucza. Medium (wpis zwycięzcy Vibe Jam) i regulamin Tripo odmówiły dostępu (403).

## 1. Wnioski

1. **Nadal nie ma udokumentowanego przykładu gry z malowanymi postaciami 2D i płynnymi atakami z AI w naszej skali** (ok. 200 postaci). Tam, gdzie animacja klatkowa się nie udała, autorzy zastępowali ją **ruchem w kodzie**: [Codex Mortis na Steamie](#2-gry-i-udokumentowane-procesy) rusza postaciami shaderem, a zwycięzca Vibe Jam porusza częściami modelu kodem, bez szkieletu.
2. **Efektowne gry „vibe coding” to głównie prawdziwe 3D w Three.js** (modele z generatora lub tworzone kodem, światło, kamera, efekty). Tego wyglądu nie da się przenieść na nasze malowane figurki inną drogą niż przejście na 3D.
3. **„Jeden obraz → automatyczny szkielet 2D” w 2026 bardzo się rozwinęło, ale dla postaci anime-ludzi.** Narzędzia potrzebują obrazu pociętego na warstwy; automat do cięcia (See-through) jest trenowany na anime, a auto-szkielety na układzie ludzkim. Dla naszych smoków, hydr i pająków nie jest to gotowa droga.
4. **Własna próba (0 CU): delikatne wygięcie samej głowy i karku wygląda czysto na czworonogu** (Odyniec). **Wycięcie broni bez domalowania się rozsypuje** (Troll). Szczegóły w punkcie 4.
5. **3D nie rozwiąże ataków stworzeń.** Gotowe animacje (ponad 90) są dla dwunożnych; czworonogi, ptaki, węże dostają automatyczny szkielet i najwyżej chód.
6. **Najtańsza poprawa to nadal kod** (punkt 121c): moment ciosu na postać, nierówne tempo, zatrzymanie, smuga, iskry. Część tego gra już ma (skok do przodu, odchylenie, drżenie, błysk, płomień smoków).

## 2. Gry i udokumentowane procesy

### Nazwane gry

| Gra | Jak zrobiona grafika i ruch | Wartość dla nas |
|---|---|---|
| [A Game About Capybaras Delivering Food](https://levels.io/vibe-jam-2026-winners-quality), 1. miejsce Vibe Jam 2026 (25 tys. USD) [spr. wynik] | Koncepty (Grok, GPT), po min. 3 widoki → modele Tripo, tekstury GPT Images, Three.js. **Bez szkieletu**: kod obraca koła i głowę, dodaje drżenie. Styl PS1, mgła, cząsteczki. Ok. 15 dni. [wt.: [omówienie wpisu autora](https://wpnews.pro/news/how-i-made-25k-in-15-days-with-a-game-built-by-claude-code); [inne zestawienie](https://nativefirst.ai/blog/agent-built-games-2026/) mówi o szkielecie Tripo] | Efekt robi styl + kamera + drobny ruch z kodu, nie animacje. |
| [Codex Mortis](https://store.steampowered.com/app/4084120/CODEX_MORTIS/), wydana na Steamie; 83% pozytywnych ze 109 recenzji; ujawnia AI w kodzie, grafice, dźwięku [spr.] | TypeScript + PixiJS; pikselowe grafiki z ChatGPT. **Animacja postaci się nie udała, zastąpił ją „kołyszący” shader** [wt.: [TweakTown](https://www.tweaktown.com/news/109355/codex-mortis-is-a-100-percent-ai-made-roguelite-bullet-hell-and-its-proving-divisive-as-hell-too/index.html)]. Część graczy krytykuje animację i grafikę. | Najbliższy nam stos. Dowód, że ruch w kodzie da się wydać, i ostrzeżenie o odbiorze. |
| [Aiden's Revenge](https://notesbylex.com/fable-5-2-one-shotted-my-nephews-dream-game), beat'em up z rysunków dziecka [spr.] | Arkusze klatek z ChatGPT Images 2.5 (ok. 500 obrazów), ElevenLabs. Sposobu animacji i jakości ruchu nie opisano. | Arkusze klatek z modelu obrazu działają w prostym stylu. |
| [Battle Drones](https://simonwillison.net/2026/Oct/20/battledrones/), RTS [spr.] | Najpierw sprite'y z API OpenAI, potem port na Three.js; modele budowane kodem. O animacji mało. | „3D z kodu” dobre dla maszyn i budynków. |
| [Courier Quest, Void Balls i inne](https://nativefirst.ai/blog/agent-built-games-2026/) [wt.] | Kupione zestawy modeli; sprite'y z Flux; Cordon 9 i Saltline: wszystko z kodu. | Kupione, spójne zasoby to częsty skrót. |

Pozostali laureaci [Vibe Jam 2026](https://levels.io/vibe-jam-2026-winners-quality) (m.in. Null Range za oprawę, Tiny Skies za dopracowanie): **procesu animacji nikt nie opisał**.

### Opisane przepisy

| Źródło | Co pokazano | Czego nie dowodzi |
|---|---|---|
| [Tripo „vibe gaming playbook”](https://github.com/TripoGrowthLab/vibe-gaming-interactive-playbook) | Projekt → gra z klocków → modele Tripo → Mixamo lub „Text to Motion” → test w three.js. Spisane kłopoty: ślizganie stóp, ręce przez grube postacie. | Materiał producenta. |
| [Dreamspun (Epic AI MegaJam)](https://fleet.itch.io/dreamspun/devlog/1781519/2026-epic-ai-megajam-devlog) | Koncept → Tripo → Blender → Substance → Mixamo. **Jedna postać zajęła większość dnia**; sprite'y z wideo-AI odrzucone. | Jedna postać, znajomość Blendera. |
| [sprite-gen](https://github.com/aldegad/sprite-gen) (Apache-2.0) | Jeden obraz → paski klatek albo wideo (Grok Imagine) → automatycznie wycięta pętla. Chód i bieg sami oznaczają jako eksperymentalne. | Małe, proste postacie. |
| [agent-sprite-forge](https://github.com/0x0funky/agent-sprite-forge) (MIT) | Atak z wideo; **zepsute klatki są wykrywane i przemalowywane pojedynczo**; cios przypięty w czasie; każda duża poza może być malowana osobno wg klatek kluczowych z wideo. Ich test: 4 z 12 klatek zepsute przed poprawką. | Głównie pixel art. **Warty podpatrzenia dla 121d.** |
| [Devlog o sprite'ach z AI (Japonia)](https://note.com/yuto_kure/n/n616217f7d74c?hl=en) | Klatki ładne osobno, w ruchu postać „płynie”. Ruch wzięty z gotowych sprite'ów CC0, AI podmienia wygląd. | Pikselowi ludzie. |
| [Scenario: arkusze klatek](https://help.scenario.com/en/articles/create-spritesheets-with-scenario/) | Atak z dwóch klipów (stoi → poza ataku i z powrotem), potem wybór 16 póz. | Dwa klipy = dwa razy koszt. |
| [Dead Cells](https://80.lv/articles/case-study-dead-cells-character-art-pipeline) | Wydana gra: model 3D, pozy kluczowe, render do klatek. | Sprzed AI, modele od grafika. |

## 3. Drogi produkcji

### A. Wideo-AI → klatki (to, co mamy)
[Nasz potok](docs/grafika/POTOK_ANIMACJI.md) jest na poziomie publicznych narzędzi lub wyżej. Do podpatrzenia: wymuszanie pozy końcowej obrazem (zamach i cios jako cele), ściskanie ataku do 12–20 wybranych klatek z przypiętym ciosem, przemalowanie tylko zepsutych klatek zamiast nowego losowania całości.

Ceny wideo **poza Scenario** ([fal.ai](https://fal.ai/pricing), za sekundę) [spr.]: Veo 3.1 Fast 0,15 USD, Kling v3 0,14, Kling 2.5 Turbo / 2.6 0,07, Wan 3.0 i Grok Imagine Video 0,05, Grok Imagine Video 1.5 0,01, PixVerse V6 0,005. Czyli klip 3 s za 0,015–0,45 USD wobec naszych ok. 0,11–0,15 USD (15 CU). **Tańszy model nie usunie problemu znikającej broni**, a wymagałby nowego konta i przeróbki potoku.

Przeniesienie ruchu z nagrania (Kling Motion Control, Wan Animate) dotyczy głównie dwunożnych; [Kling wymienia też część zwierząt](https://vercel.com/docs/ai-gateway/capabilities/video-generation/motion-control) [spr. w pierwszym przebiegu].

### B. Ruch w kodzie + ewentualnie 2 rysowane pozy
Stoi, zamach, cios (2 nowe obrazy), resztę robi kod: skok do pozy, zatrzymanie 60–90 ms, smuga, błysk, kurz, lekkie ściśnięcie i rozciągnięcie. Gotowego przykładu w podobnej grze nie znaleziono; same techniki to klasyka ([hit-stop, odrzut, wstrząs](https://dkliao.itch.io/the-art-of-screenshake-recreation/devlog/451576/quick-breakdown-of-all-the-effects); [3 klatki + kamera wystarczały](https://honestdan.itch.io/cattenburg/devlog/197385/adding-juice-to-combat-in-cattenburg) [wt.]).

### C. Szkielet / wygięcie jednego namalowanego obrazu (2D)

Trzy różne rzeczy, które łatwo pomylić:

1. **Wygięcie siatki całego obrazu** (bez cięcia). Nie ma dziur, bo nic nie jest odsłaniane. Działa dla małych ruchów: łeb, kark, ogon, oddech, skrzydło o kilka stopni.
2. **Wycinanka / szkielet z warstwami.** Duży ruch broni czy łapy, ale **każdą zasłoniętą część trzeba domalować**.
3. **2.5D typu Live2D** (obracanie głowy, fizyka włosów). Ładny „oddech”, nie cios.

Narzędzia (gwiazdki i daty z GitHuba, 26.12):

| Narzędzie | Co robi | Licencja | Uwaga |
|---|---|---|---|
| [See-through](https://github.com/shitagaki-lab/see-through) (6,4 tys. ★) | Jeden obraz → do 23 warstw z domalowanym tłem | kod Apache-2.0 [spr.]; licencje dwóch z trzech modeli [niespr.] | Trenowany na **anime**, zestaw części ludzkich. 8–16 GB pamięci karty; jest [demo online](https://huggingface.co/spaces/24yearsold/see-through-demo). |
| [rig-parts](https://github.com/rig-c/parts) + [rig-c](https://github.com/rig-c/core) | Warstwy z See-through → siatki, kości, klipy w formacie Spine; kontrole liczbowe dla agenta | MIT [spr.]; odtwarzacz Spine ma własne warunki | Od 09.2026, mało użytkowników, opis: „z jednego obrazu anime”. |
| [Rigby2D](https://github.com/jaisurya-dev-art/rigby2d) (720 ★) | Darmowy edytor jak Spine: auto-szkielet, siatki, IK, arkusze klatek, **własne odtwarzacze JS/PixiJS**, serwer MCP, czyta Spine i DragonBones | MIT lub Apache-2.0 [spr.] | Od 10.2026. [AutoRig nie tnie płaskiego obrazu](https://rigby2d.com/docs/autorig.html) i zakłada układ ludzki; łapy, ogon, skrzydła tylko jako dodatki [spr.]. |
| [Bone-2D](https://github.com/iamgatz/Bone-2D) (120 ★) | Edytor w przeglądarce: siatki z wagami, eksport m.in. do arkusza klatek | MIT [spr.] | Alternatywa dla Spine przy ręcznej pracy. |
| [StretchyStudio](https://github.com/MangoLion/stretchystudio) (550 ★) | Obraz → siatki i szkielet w przeglądarce | MIT [spr.] | Ostatnia zmiana 04.2026; auto-szkielet oparty na wykrywaniu pozy człowieka. |
| [Spine](https://esotericsoftware.com/spine-purchase) | Standard branżowy | Professional 379 USD [spr.]; Essential ok. 69 USD bez siatek [wt.] | Żeby wydać grę z ich odtwarzaczem, trzeba mieć licencję edytora w chwili włączania go do gry ([warunki](https://esotericsoftware.com/spine-runtimes-license)). |
| [Rig Hero](https://github.com/enoch3712/rig-hero-skill) (MIT) | Skill dla agenta: koncept + osobno rysowane części → Spine; ruch z wideo | MIT [spr.] | Pokazują pająka z 59 kośćmi (nagranie z istniejącej gry, nie dowód automatu). Tylko sztywne części. |
| [spine-animation-ai](https://github.com/GenielabsOpenSource/spine-animation-ai) (940 ★) | Skill Claude do Spine | **PolyForm Noncommercial: nie wolno użyć w naszej grze** [spr.] | Popularny, łatwo się naciąć. |
| [AnimatedDrawings (Meta)](https://github.com/facebookresearch/AnimatedDrawings) | Animowanie rysunków dzieci | MIT | **Zarchiwizowane 09.2025**, tylko sylwetka człowieka. Nie dla nas. |

**Ocena.** Pełny automat (obraz → rozcięte części → szkielet) dla naszych stworzeń nie istnieje, a ręczne cięcie 200 obrazów to miesiące. **Ma sens wąski wariant: własny, prosty skrypt wyginający wybrany fragment (łeb, kark, ogon, korpus) i wypalający klatki do naszych arkuszy.** Bez bibliotek, bez zmian w grze, 0 CU. Na postać trzeba wskazać punkt obrotu i granicę (kilka liczb).

### D. Obraz → model 3D → szkielet → render do sprite'ów (lub 3D na żywo)

Ceny [Tripo API](https://developers.tripo3d.ai/en/pricing) [spr.]: model z obrazu 0,20–0,40 USD (droższe serie P do 1,10), test szkieletu 0, szkielet 0,25, każda animacja 0,10. [Meshy API](https://docs.meshy.ai/en/api/pricing) [spr.]: model z teksturą 15–30 kredytów, szkielet 5, animacja 3.

**Zwierzęta i stwory:**
- Tripo ma [typy szkieletu](https://developers.tripo3d.ai/en/docs/animations-rig): dwunożny, czworonóg, 6 i 8 nóg, ptak, wąż, wodny, inne [spr.]. Stwory wymagają modelu szkieletu v2.5.
- Ponad 90 gotowych animacji jest **dla dwunożnych** [spr.]; dla pozostałych typów po jednym chodzie, dla ptaków nic [wt.]. Ataki czworonoga trzeba układać ręcznie (Blender albo skrypt obracający kości).
- [Meshy](https://docs.meshy.ai/en/api/rigging): tylko dwunożne i czworonogi; u czworonogów chód i bieg mogą wrócić puste.
- Niezależnych testów jakości auto-szkieletu stworzeń **nie znaleziono**.

**Darmowe, na własnym komputerze** (wymagają mocnej karty, nie sprawdzano): [TRELLIS.2](https://github.com/microsoft/TRELLIS.2) (model, MIT; koder DINOv3 ma osobną licencję), [UniRig](https://github.com/VAST-AI-Research/UniRig) i nowszy [SkinTokens](https://github.com/VAST-AI-Research/SkinTokens) (szkielet także dla nietypowych kształtów, MIT), [Puppeteer](https://github.com/Seed3D/Puppeteer) (Apache-2.0). Gotowy zestaw dla agenta, testowany na 6 GB: [asset-kicking-skills](https://github.com/barretV/asset-kicking-skills) (MIT).

**Mamy już 16 teksturowanych modeli** (`docs/wersja_planszowa/druk3d/figurki/z_teksturami/`, lżejsze w `public/modele/`), m.in. Ogr, Władca Wilkołaków, Goblin Szaman (wszystkie trzy na liście złych ataków z punktu 121), Niedźwiedź, Pegaz, Gryf, smoki. Nie mają szkieletu.

**Sprite'y z renderu czy 3D na żywo?** U nas sprite'y: `SpriteLayer` i pakowanie arkuszy zostają, telefon nic nie traci.

### E. Efekty w kodzie

`SpriteLayer.tsx` rysuje na płótnie 2D i ma już: skok do przodu (`lunge`), odchylenie (`recoil`), drżenie i błysk przy trafieniu, obrys, płomień smoków. Brakuje:

| Efekt | Jak | Biblioteka |
|---|---|---|
| Moment ciosu na postać (dziś wspólne `IMPACT_AT = 0.45`) | liczba w opisie sprite'a | żadna |
| Wolny zamach, szybki cios | nierówny czas klatek | żadna |
| Zatrzymanie 60–90 ms | pauza klipu obu postaci | żadna |
| Ściśnięcie i rozciągnięcie przy stopach | `ctx.scale` | żadna |
| Smuga / łuk ciosu, iskry, kurz | kilkadziesiąt linii na płótnie (jak płomień smoków) | żadna; gotowe: [canvas-confetti](https://www.npmjs.com/package/canvas-confetti) (ISC), [tsParticles](https://www.npmjs.com/package/@tsparticles/engine) (MIT) |
| Wstrząs areny | przesunięcie całego płótna | żadna |
| Shadery (rozpływ przy śmierci, fala, poświata) | tylko po przejściu na WebGL | [PixiJS 8.24](https://pixijs.com) + [pixi-filters 6.1](https://www.npmjs.com/package/pixi-filters) (MIT) |
| Cząsteczki w 3D (widok figurek) | | [three.quarks](https://www.npmjs.com/package/three.quarks) (MIT) |

Wersje i licencje paczek sprawdzone w rejestrze npm. **Przechodzenie na PixiJS nie jest potrzebne** dla nic z pierwszych sześciu wierszy.

### F. Gotowe generatory sprite'ów

| Usługa | Cena | Uwaga |
|---|---|---|
| [Ludo.ai](https://ludo.ai/pricing) | przy płatności rocznej 15 USD/mies. (4800 kredytów/rok), Pro 35 USD (12 000); animacja sprite'a 1,5–20 kredytów, czyli ok. 0,05–0,75 USD [spr.] | licencji komercyjnej na stronie cen brak [niespr.] |
| [AutoSprite](https://www.autosprite.io/pricing) | 12 USD/mies. (ok. 100 arkuszy), 29 USD (ok. 300) [spr.] | warunki komercyjne [niespr.] |
| PixelLab | od 12 USD/mies. [wt.] | pixel art, nie nasz styl |

Żadna nie pokazuje, że radzi sobie lepiej z malowanym stworem z bronią niż modele, które już mamy w Scenario. **Nie polecam nowej subskrypcji.**

## 4. Własna próba (0 CU)

Skrypt `.tmp/research-anim/demo.py` (samo Pillow), wyniki w `.tmp/research-anim/`: `porownanie.png` (cztery wiersze klatek) i GIF-y. Wszystkie z tym samym rytmem: zamach ok. 0,4 s, szarpnięcie 40 ms, zatrzymanie 110 ms, powrót.

| Plik | Metoda | Ocena z klatek |
|---|---|---|
| `odyniec_kod.gif` | cała sylwetka: cofnięcie, wypad, ściśnięcie, łuk i iskry | Czytelne, bez zniekształceń, dość „sztywne”. |
| `odyniec_siatka.gif` | wygięcie siatki tylko łba i karku + wypad | **Najlepszy wynik**: łeb się unosi i bodzie w dół, kły i nogi nienaruszone. |
| `troll_kod.gif` | cała sylwetka | Czytelne jako pchnięcie, ale maczuga nie uderza. |
| `troll_wycinanka.gif` | maczuga z ręką wycięta i obracana | **Porażka**: maczuga przechodzi za głową, więc rozpada się na dwa kawałki i zostają urwane brzegi. Bez domalowania zasłoniętych części się nie da. |

Zastrzeżenia: dwie postacie, ocena z nieruchomych klatek (GIF-y trzeba obejrzeć w ruchu), granice wycięcia i wagi dobrane ręcznie. Wcześniej odrzuciliśmy gięcie siatki, bo rozciągało rogi i łapy; różnica tutaj to **mały kąt i waga tylko na łbie**.

## 5. Koszty: nasze i inne

Nasza postać: obraz `high` 14 + chód 15 + atak 15 + trafienie ok. 7 + śmierć 15 ≈ **66 CU, z powtórkami 80–100 CU** ([BACKLOG](BACKLOG.md): 45–102 CU). Według [cennika Scenario](https://help.scenario.com/en/articles/pricing-plans/) 1 CU to ok. 0,0075–0,01 USD.

| Sposób | Koszt na postać | Dla ok. 200 postaci | Praca ręczna |
|---|---|---|---|
| Dziś (wszystkie klipy) | 80–100 CU ≈ 0,6–1 USD | już wydane | mała |
| Sam nowy atak z wideo | ok. 21 CU ≈ 0,2 USD | ok. 4100 CU ≈ 30–40 USD | mała |
| Efekty w kodzie | 0 | 0 | kod raz + moment ciosu na postać |
| Wygięcie łba/korpusu skryptem | 0 | 0 (tylko postacie, którym pasuje) | kilka liczb i przegląd na postać |
| Pozy kluczowe (2 obrazy) + kod | ok. 11 CU ≈ 0,1 USD | ok. 2200 CU | mała |
| Wycinanka z domalowanymi warstwami (ciało bez broni + broń) | ok. 11 CU | tylko postacie z bronią | średnia |
| 3D przez Tripo API (model, szkielet, 4 animacje) | ok. 0,95 USD za próbę | ok. 190 USD bez powtórek | **duża**; ataki stworów ręcznie |
| 3D z naszych 16 modeli (Mixamo / web Meshy) | ok. 0 | tylko 16 postaci | średnia + skrypt renderu |

Pieniądze nie są tu główną barierą; są nią czas na przegląd i spójność stylu. Ceny 3D w CU Scenario nie są opublikowane (widać je przed uruchomieniem).

## 6. Licencje i Steam

| Narzędzie | Do gry komercyjnej | Uwaga |
|---|---|---|
| Scenario (plan płatny) | tak | jak dotąd |
| Meshy | darmowy: CC BY 4.0 (podpis); płatny: pełne użycie ([źródło](https://docs.meshy.ai/en/webapp/pricing)) | |
| Tripo | płatny: tak; darmowy: **nie** ([pomoc](https://www.tripo3d.ai/help/privacy-policy/how-to-use-tripo-models-commercially)) [wt.] | regulaminu nie pobrano (403); zapisać kopię przed użyciem |
| Mixamo | bez opłat w grach; nie rozdawać surowych plików ([forum Adobe](https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400)) [wt.] | do repozytorium tylko gotowe sprite'y |
| Hunyuan3D | **[licencja wyklucza Unię Europejską](https://huggingface.co/tencent/Hunyuan3D-2.1/blob/main/LICENSE)** | nie używać |
| Rigby2D, Bone-2D, StretchyStudio, rig-c, Rig Hero, agent-sprite-forge | tak (MIT / Apache-2.0) | format Spine ≠ odtwarzacz Spine: odtwarzacz Esoteric wymaga licencji |
| spine-animation-ai | **nie** (PolyForm Noncommercial) | |
| See-through | kod Apache-2.0 | przed użyciem sprawdzić licencje wszystkich modeli |

**Steam** ([ankieta Valve](https://partner.steamgames.com/doc/gettingstarted/contentsurvey)) [spr.]: ujawnia się treści zrobione z pomocą AI, które trafiają do gry i które widzi lub słyszy gracz (grafika, dźwięk, teksty, tłumaczenia), także przygotowane wcześniej. Narzędzia przyspieszające pracę (asystent kodu) nie są przedmiotem ankiety. Sprite'y z modeli 3D od AI i klatki wygięte skryptem z grafik AI też się ujawnia. Zob. [PLAN_STEAM](docs/technika/PLAN_STEAM.md), sekcja 7.

## 7. Proponowane piloty (w tej kolejności)

### Pilot 1: „cios w kodzie” (0 CU)
Punkt 121c z efektami z tabeli w punkcie 3E: moment ciosu na postać, wolny zamach i szybkie uderzenie, zatrzymanie, łuk, iskry, kurz, ostre szarpnięcie przy trafieniu. Na 6 postaciach: Troll Jaskiniowy, Ogr, Władca Wilkołaków, Wół Piżmowy, Odyniec, Albatros. **Wynik:** „przed/po” obok siebie. **Zaliczone**, gdy większość przejdzie w ocenie autora ze „źle” na „średnio” lub lepiej. Nie naprawi znikającej broni.

### Pilot 2: „wygięty łeb” (0 CU)
Trzy czworonogi bez broni: Odyniec, Wół Piżmowy, Baran Gromu. Skrypt (rozwinięcie próby z punktu 4) wypala nowe `atak.webp` i `trafienie.webp` do podglądu, obok obecnych klipów. **Zaliczone**, gdy autor woli nowy klip w co najmniej 2 z 3 przypadków. Jeśli tak: przejrzeć, ile postaci z listy 121 się kwalifikuje.

### Pilot 3: „sprite z naszego modelu 3D” (0 CU)
Ogr lub Władca Wilkołaków (dwunożny). **Najpierw jedna klatka „stoi”** z renderu obok obecnego sprite'a: jeśli styl nie pasuje, koniec po godzinie. Potem szkielet (Mixamo lub Meshy w przeglądarce; logowanie po stronie autora), atak i trafienie, render do arkuszy. Niedźwiedzia dopiero po udanym dwunożnym: atak trzeba będzie ułożyć ręcznie. Ryzyko: modele powstały pod druk, ramiona i broń przy ciele mogą się rozrywać.

### Pilot 4: „pozy kluczowe” (ok. 35 CU, limit 50; tylko za zgodą autora)
Troll Jaskiniowy, jeden czworonóg, jeden lotnik (Albatros lub Ćma Pyłowa): po 2 obrazy (zamach, cios) jako edycje obrazu „stoi”, Flare `medium` 4 CU; 24 CU + zapas. To trzecia metoda z punktu 121d, więc **zrobić ją przed metodami wideo** (19–46 CU za klip). Dla Trolla jako wariant: osobno ciało bez maczugi i sama maczuga (2 edycje), ruch z kodu.

**Rekomendacja.** Zacząć od pilotów 1 i 2 (oba darmowe, mieszczą się w obecnym kodzie i formacie arkuszy), przy okazji jedna próbna klatka z pilota 3. Płatny pilot 4 tylko dla postaci, którym darmowe metody nie pomogą (głównie z bronią). Nie kupować Spine ani subskrypcji generatorów i nie przenosić gry na 3D ani PixiJS przed premierą.

## 8. Czego nadal nie udało się sprawdzić
- Żadnej gry z malowanymi postaciami 2D i dobrymi animacjami z AI w dużej skali.
- Filmików z X i YouTube (tam może być proces, którego nie ma w tekście).
- Oryginału wpisu zwycięzcy Vibe Jam i regulaminu Tripo (403).
- Jak See-through, StretchyStudio i rig-parts radzą sobie z malowanym potworem (wymaga próby; demo See-through jest online, ale to wysłanie naszej grafiki na zewnątrz, więc decyzja autora).
- Jakości auto-szkieletu dla skrzydlatych, wężowych i wielogłowych stworzeń.
- Licencji komercyjnych Ludo.ai i AutoSprite; licencji dwóch modeli See-through.
- Czy otwarte modele 3D (TRELLIS.2, SkinTokens) ruszą na komputerze autora.
