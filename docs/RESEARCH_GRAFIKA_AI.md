# Research: jak gry robione z AI osiągają dobrą grafikę i animacje (backlog 123)

Stan na 26.12.2026. Nic nie wygenerowano i nie wydano ani jednego CU.

**Ograniczenia tego researchu.** Działała tylko zwykła wyszukiwarka i pobieranie stron (Firecrawl i Perplexity zwracały błąd klucza). Część stron odmówiła dostępu (403: wpis zwycięzcy Vibe Jam na Medium, cennik Tripo Studio). Filmików nie oglądałem: oceniam tylko to, co opisano tekstem. Ceny i licencje sprawdź przed zakupem.

## 1. Wnioski

1. **Ładne gry „vibe coding” to prawie zawsze prawdziwe 3D w przeglądarce (Three.js), a nie animacje 2D z wideo.** Wygląd robią: modele z generatora (najczęściej Tripo), **gotowe animacje z biblioteki** nałożone na szkielet (ruchu nie wymyśla model), światło, kamera i efekty z kodu.
2. **Drugi nurt to „wszystko z kodu”** (siatki, tekstury, efekty tworzone w przeglądarce). Robi wrażenie na krótkim nagraniu, ale dotyczy głównie strzelanek i kosztuje bardzo dużo tokenów.
3. **Nie znalazłem żadnego udokumentowanego przykładu gry z malowanymi postaciami 2D i płynnymi animacjami z AI w naszej skali** (ok. 200 postaci). Kto pisze o animacji klatkowej z AI, pisze o tych samych kłopotach co my: postać się zmienia, broń zmienia długość, atak się rozmywa.
4. **3D nie będzie u nas dużo tańsze na postać** (rząd 1 USD wobec ok. 0,5–0,9 USD dziś). Zysk jest gdzie indziej: ta sama postać w każdej klatce, dokładny moment ciosu, poprawka ruchu bez nowego losowania, nowe animacje prawie za darmo. Koszt: inny styl obrazu, ręczne sprzątanie, słabo ze zwierzętami i skrzydłami.
5. **Najtańsza poprawa jest w kodzie** (punkt 121c): tempo, zatrzymanie przy ciosie, smuga, błysk, cząsteczki.

## 2. Przykłady: udokumentowane i nieudokumentowane

### Proces pokazany (można sprawdzić)

| Przykład | Co pokazano | Czego to nie dowodzi |
|---|---|---|
| [Tripo „vibe gaming playbook”](https://github.com/TripoGrowthLab/vibe-gaming-interactive-playbook) | Cały przepis: projekt → gra z klocków → lista modeli → modele Tripo → szkielet Mixamo → animacje z biblioteki lub „Text to Motion” → sprawdzenie w three.js. Trzy grywalne przykłady. Spisane kłopoty: animacje zmieniają nazwy, ślizgają się stopy, ręce przenikają przez grube postacie, pozy w powietrzu wychodzą źle. | To materiał producenta. Modeli w repozytorium nie ma. Koszt w kredytach niepodany. |
| [Dreamspun, devlog z Epic AI MegaJam](https://fleet.itch.io/dreamspun/devlog/1781519/2026-epic-ai-megajam-devlog) | Koncept (ChatGPT) → Tripo → czyszczenie w Blenderze → tekstury w Substance → Mixamo → silnik. Autor: modele „zaskakująco użyteczne”, ale **postać zajęła większość dnia**; wideo-AI do sprite'ów odrzucił jako osobny projekt. | Jedna postać, Unreal, autor zna Blendera. |
| [Shumer, strzelanka z jednego promptu](https://decrypt.co/374560/dumbest-ai-prompt-claude-beat-careful-game-design) | Prompt i kod opublikowane; inni powtórzyli. Wszystko generowane w przeglądarce. Metoda: podwykonawcy + surowy krytyk porównujący zrzuty z wzorcem, wiele godzin w pętli. | Krytyk do końca wybierał prawdziwą grę (wynik ok. 5/10). Gatunek dobrze znany modelom. Krytyczny głos: [nagranie to nie gra](https://www.gamemakers.com/p/one-prompt-full-build-bull-shit). |
| [Próba z jednego promptu (Pujari)](https://chetanpujari.substack.com/p/i-let-claude-opus-5-build-a-full) | Gra się buduje i działa. | „Dobrze wyglądało na zrzucie, źle w ruchu”; poprawy grafiki nie pokazano. |
| [Devlog o sprite'ach z AI (Japonia)](https://note.com/yuto_kure/n/n616217f7d74c?hl=en) | Klatki ładne osobno, w ruchu postać „płynie”. Obejście: ruch wzięty z gotowych sprite'ów CC0, AI podmienia tylko wygląd. | Pikselowe postacie ludzkie. |
| [sprite-gen](https://github.com/aldegad/sprite-gen) (otwarte narzędzie) | Dwie drogi: paski klatek z modelu obrazu albo wideo → pętla. Sami piszą, że chód i bieg są eksperymentalne. | Małe, proste postacie; brak porównań jakości. |
| [Dead Cells: 3D renderowane do sprite'ów](https://80.lv/articles/case-study-dead-cells-character-art-pipeline) | Sprawdzony w wydanej grze sposób: model 3D, animacja na pozach kluczowych, render do klatek. | Sprzed AI, modele robił grafik. |

### Sam efekt, bez pokazanego procesu

Zwycięzcy [Vibe Jam 2026](https://gamesbyai.win/blog/vibe-jam-2026-top-five/) (Three.js; kod pisany przez Claude Code, Codex, Cursor). Dwie najczęściej cytowane gry miały według [zestawienia nilo.io](https://nilo.io/articles/best-ai-vibe-coded-games) modele z Tripo, dźwięki ElevenLabs i muzykę Suno. **O animacjach i o tym, ile było ręcznej pracy, nic nie wiadomo.** To samo dotyczy większości filmików z X i YouTube: traktuję je jako reklamę.

## 3. Drogi produkcji

### A. Wideo-AI → klatki (to, co mamy)
Nie znalazłem nic wyraźnie lepszego: [nasz potok](POTOK_ANIMACJI.md) (poza kotwicząca, wycinanie tła, pętla) jest na poziomie publicznych narzędzi lub wyżej. Pomaga: więcej póz wymuszonych obrazem, mniej „wymyślania” przez model. Przeniesienie ruchu z nagrania (Kling Motion Control, Wan Animate) dotyczy głównie postaci dwunożnych; [Kling wymienia też część zwierząt](https://vercel.com/docs/ai-gateway/capabilities/video-generation/motion-control) i odradza pozy leżące. Testów na czworonogach w grach nie znalazłem.

### B. Kilka rysowanych póz + ruch w kodzie
Zamiast 30 klatek z wideo: stoi, zamach, cios (2 nowe obrazy), a resztę robi kod: skok do pozy, zatrzymanie 60–90 ms, smuga po broni, błysk, kurz, lekkie ściśnięcie i rozciągnięcie. To moja propozycja, nie znalazłem dla niej opisanego przykładu w podobnej grze; klasyczna porada „game feel” to [hit-stop, odrzut i wstrząs](https://dkliao.itch.io/the-art-of-screenshake-recreation/devlog/451576/quick-breakdown-of-all-the-effects). Ryzyko: wygląda „komiksowo”. Gięcia siatki całego obrazu już próbowaliśmy i odrzuciliśmy (rozciągało rogi i łapy); ściśnięcie całej sylwetki to co innego.

### C. Szkielet 2D (Spine, DragonBones, StretchyStudio)
- [Spine](https://esotericsoftware.com/spine-purchase): Essential ok. 69 USD (bez siatek), Professional ok. 379 USD; biblioteka odtwarzająca wymaga licencji.
- [StretchyStudio](https://github.com/MangoLion/stretchystudio): darmowy (MIT), w przeglądarce, auto-szkielet, eksport do Spine 4.0; młody projekt bez wydań.
- [See-through](https://github.com/shitagaki-lab/see-through) (Apache-2.0, licencji modeli nie sprawdziłem): tnie obraz na warstwy, ale **powstał dla postaci anime**; na potworach niesprawdzony.
- DragonBones: stanu nie potwierdziłem.
**Ocena: nie polecam.** Automat działa dla ludzi w anime, a my mamy smoki, pająki i hydry; ręczne cięcie 200 obrazów to miesiące.

### D. Obraz → model 3D → szkielet → render do sprite'ów (lub 3D na żywo)
- [Tripo API](https://developers.tripo3d.ai/): model 0,20–0,30 USD, szkielet 0,25, animacja z biblioteki 0,10.
- [Meshy API](https://docs.meshy.ai/en/api/pricing): model 20–30 kredytów, szkielet 5, animacja 3. W przeglądarce [szkielet i animacje za 0 kredytów](https://docs.meshy.ai/en/webapp/pricing) (część klipów w płatnym planie).
- [Szkielet Meshy](https://docs.meshy.ai/en/api/rigging): tylko dwunożne i czworonogi; u czworonogów chód i bieg mogą wrócić puste; do 380 tys. trójkątów.
- Mixamo: darmowe, tylko postacie ludzkie z budowy (z wiedzy ogólnej, nie z wyszukiwania).
- Otwarte: [UniRig](https://github.com/VAST-AI-Research/UniRig) (MIT, także nietypowe szkielety), [TRELLIS.2](https://github.com/yoslo59/TRELLIS-Studio) (MIT, ale koder DINOv3 ma osobną licencję); wymagają mocnej karty graficznej, nie sprawdzałem.
- Skrzydła, węże, wiele głów: **nie znalazłem wiarygodnych przykładów**.

**Ważne: mamy już 16 teksturowanych modeli** figurek (`docs/wersja_planszowa/druk3d/figurki/z_teksturami/`, lżejsze w `public/modele/`), m.in. Ogr, Władca Wilkołaków, Goblin Szaman (wszystkie trzy są na liście złych ataków z punktu 121), Niedźwiedź, Pegaz, Gryf, smoki. Nie mają szkieletu.

**Sprite'y z renderu czy 3D na żywo?** U nas sprite'y: `SpriteLayer` i pakowanie arkuszy zostają, telefon nic nie traci. Modele na żywo to kości, więcej pamięci i inny wygląd całej areny.

### E. Efekty w kodzie i shadery
Przenosi się od razu i pasuje do każdej drogi: cząsteczki trafienia, smugi, poświata wokół sylwetki, cień pod stopami, pył przy lądowaniu, wstrząs areny, świetliki i mgła w tle. Arenę rysujemy na płótnie 2D, więc proste rzeczy nie wymagają shaderów.

## 4. Koszty: nasze i inne

Nasza postać: obraz `high` 14 + chód 15 + atak 15 + trafienie ok. 7 + śmierć 15 ≈ **66 CU, z powtórkami 80–100 CU** (zgodnie z rozliczeniami z [BACKLOG](BACKLOG.md): 45–102 CU). Według [cennika Scenario](https://help.scenario.com/en/articles/pricing-plans/) 1 CU to ok. 0,0075–0,01 USD.

| Sposób | Koszt na postać | Całość dla ok. 200 postaci | Praca ręczna |
|---|---|---|---|
| Dziś (wszystkie klipy) | 80–100 CU ≈ 0,6–1 USD | to już wydane | mała |
| Sam nowy atak z wideo | 15 CU, z powtórkami ok. 21 ≈ 0,2 USD | ok. 4 100 CU ≈ 30–40 USD | mała |
| Pozy kluczowe (2 obrazy) + kod | ok. 8 CU, z powtórkami 11 ≈ 0,1 USD | ok. 2 200 CU | mała; kod raz |
| 3D przez Tripo API (model, szkielet, 4 animacje) | ok. 0,85–0,95 USD za próbę | ok. 180 USD bez powtórek | **duża** (czyszczenie, sprawdzanie każdej) |
| 3D z naszych 16 modeli, szkielet Mixamo lub web Meshy | 0 CU, ok. 0 USD | tylko 16 postaci | średnia, raz skrypt renderu |

Pieniądze nie są tu barierą; są nią czas na sprzątanie i spójność stylu. Rozliczenie 3D w Scenario (w CU) nie jest nigdzie opublikowane; można je zobaczyć przed uruchomieniem w kalkulatorze Scenario.

## 5. Licencje i Steam

| Narzędzie | Prawo do gry komercyjnej | Uwaga |
|---|---|---|
| Scenario (plan płatny) | tak | jak dotąd |
| Meshy | plan darmowy: CC BY 4.0 (podpis autora); płatny: prywatna licencja, pełne użycie ([źródło](https://docs.meshy.ai/en/webapp/pricing)) | darmowy plan ogranicza pobieranie (źródła zewnętrzne) |
| Tripo | płatny: tak; darmowy: wyniki publiczne i **nie** do użytku komercyjnego (źródła się różnią, [pomoc Tripo](https://www.tripo3d.ai/help/privacy-policy/how-to-use-tripo-models-commercially)) | zapisać kopię regulaminu |
| Mixamo | bez opłat w grach; nie wolno rozdawać surowych plików ([forum Adobe](https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400), treści oficjalnego FAQ nie pobrałem) | **do repozytorium tylko gotowe sprite'y**, nie pliki animacji |
| Hunyuan3D | **licencja wyklucza Unię Europejską** ([treść](https://huggingface.co/tencent/Hunyuan3D-2.1/blob/main/LICENSE)) | nie używać, także przez platformy, bez sprawdzenia warunków |

**Steam:** trzeba ujawnić treści z AI, które trafiają do gry i które widzi gracz, także grafikę przygotowaną wcześniej ([ankieta Valve](https://partner.steamgames.com/doc/gettingstarted/contentsurvey)). Od stycznia 2026 narzędzi przyspieszających pracę (np. asystent kodu) nie trzeba wymieniać ([PC Gamer](https://www.pcgamer.com/software/ai/steam-updates-ai-disclosure-form-to-specify-that-its-focused-on-ai-generated-content-that-is-consumed-by-players-not-efficiency-tools-used-behind-the-scenes/)). Sprite'y z modeli 3D zrobionych przez AI też się ujawnia. Zob. [PLAN_STEAM](PLAN_STEAM.md), sekcja 7.

## 6. Proponowane piloty (w tej kolejności)

### Pilot 1: „cios w kodzie” (0 CU)
To punkt 121c rozszerzony o efekty: moment ciosu na postać, wolny zamach i szybkie uderzenie, zatrzymanie, smuga/łuk, iskry i kurz, ostre szarpnięcie przy trafieniu. Na 6 postaciach: Troll Jaskiniowy, Ogr, Władca Wilkołaków, Wół Piżmowy, Odyniec, Albatros. **Wynik:** porównanie „przed/po” obok siebie. **Zaliczone**, gdy autor przesunie większość ze „źle” na „średnio” lub lepiej. Nie naprawi znikającej broni.

### Pilot 2: „sprite z naszego modelu 3D” (0 CU)
Ogr lub Władca Wilkołaków (dwunożny) i Prastary Niedźwiedź (czworonóg). Kroki: szkielet (Mixamo dla dwunożnego; Meshy w przeglądarce dla obu; autor loguje się sam), animacje atak i trafienie, skrypt renderu w three.js (stała kamera z boku, światło jak na arenie) → klatki → nasze arkusze. **Najpierw jedna klatka „stoi”** obok obecnego sprite'a: jeśli styl nie pasuje, kończymy po godzinie. **Zaliczone**, gdy ruch jest wyraźnie lepszy, a styl nie razi obok innych postaci. Ryzyko: modele powstały pod druk, więc ruch ramion i broni przy ciele może się rozrywać; darmowy plan Meshy może nie pozwolić pobrać wyniku.

### Pilot 3: „pozy kluczowe” (ok. 35 CU, limit 50; tylko za zgodą autora)
Troll Jaskiniowy, jeden czworonóg (Odyniec), jeden lotnik (Albatros lub Ćma Pyłowa): po 2 obrazy (zamach, cios) jako edycje obrazu „stoi”, Flare `medium` 4 CU. 3 × 2 × 4 = 24 CU + zapas 40%. To trzecia metoda z punktu 121d, więc **warto zrobić ją przed metodami wideo** (tamte: 19–46 CU za jeden klip).

**Rekomendacja:** zacząć od pilota 1, równolegle próbna klatka z pilota 2. Całej grafiki nie przenosić na 3D przed premierą: 200 postaci z ręcznym sprzątaniem nie zmieści się w terminie obok reszty planu. Jeśli pilot 2 wyjdzie bardzo dobrze, 3D tylko dla postaci dwunożnych ze zwiastuna i dema, o ile styl na to pozwoli.

## 7. Czego nie udało się sprawdzić
- Wpisu zwycięzcy Vibe Jam (403) i żadnego procesu animacji w grach z tego konkursu.
- Cen planów Tripo Studio i miesięcznych cen Meshy z oficjalnych stron.
- Jakości auto-szkieletu dla skrzydlatych, wężowych i wielogłowych stworzeń.
- Czy See-through i StretchyStudio działają na postaciach fantasy.
- Kosztu 3D i P-Video Animate przez Scenario w CU (poza wyceną z backlogu).
- Czy otwarte modele (UniRig, TRELLIS.2) ruszą na komputerze autora.
