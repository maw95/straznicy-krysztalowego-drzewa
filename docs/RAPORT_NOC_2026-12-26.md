# Raport z nocy 26.12.2026

Wszystko jest w lokalnych commitach; nic nie zostało wypchnięte ani wdrożone, żadne CU nie wydane. `make check` przechodzi
(2180 testów), audyt ekranów (`telefon.ts`, mały telefon poziomo i laptop) 0 z 104 z usterkami, `dotyk.ts` przeszedł.

## Zrobione ze zgłoszeń

**A. Błędy:** znaczniki trucizny i ognia; fioletowe pola Szalonego Skoku z podpowiedzią; samouczek nie ogłasza wygranej w trakcie
walki, nie wraca po wczytaniu do kroku 1 i ma ikony zamiast „zł”; strzałka przewijania w ucięciu prawego panelu; poprawiony napis
przy unieruchomieniu; błąd w podsumowaniu bitwy z takimi samymi strażnikami.
**Zawieszenia bota nie odtworzyłem:** silnik czekał na ruch gracza, a klepsydra to prawdopodobnie ikona przycisku „Koniec”.
Naprawiłem słabość, która mogła chować obwódkę aktywnej jednostki. Gdyby się powtórzyło, zgłoś od razu.

**C. Wygoda:** „Zbuduj” na klikniętym budynku; po budowie powrót do osady, budynek wyrasta z dźwiękiem; po postawieniu
siedliska otwiera się okno z werbunkiem.
**Nie zrobione: nowe zadania w chatkach.** To zmiana zasad (golden, boty, strojenie, serwer); propozycja z czterema rodzajami
czeka na Twój wybór w `CHATKI_ZADANIA.md`.

**D. Grafika:** większy żubr i inne duże bestie; przeszkody mieszczą się w polach; nowa klepsydra (rysowana w kodzie).

## Research

- **Grafika i animacje** (`RESEARCH_GRAFIKA_AI.md`): nie ma udokumentowanej gry z malowanym 2D i płynnymi atakami z AI w naszej
  skali; efektowne gry „vibe coding” to głównie 3D w Three.js, a tam gdzie animacja klatkowa zawiodła, zastępowano ją ruchem w
  kodzie. Proponowane piloty: (1) cios i efekty w kodzie, 0 CU; (2) wygięta głowa u 3 czworonogów, 0 CU (próbne GIF-y w
  `.tmp/research-anim/`, obejrzyj przed decyzją); (3) próbna klatka z modelu 3D (wymaga Twojego logowania); (4) 2 pozy
  kluczowe na 3 postaciach, ok. 35 CU, tylko za zgodą.
  Ograniczenia: filmików nie obejrzano; wyszukiwarki Perplexity i Firecrawl zwracały błąd klucza (warto sprawdzić).
- **UI i UX** (`RESEARCH_UI_UX.md`): brakuje jednego zestawu części (okno, przycisk, karta, dymek, ikony). Lista „zmienić / dodać /
  usunąć” z priorytetami i kolejnością wdrażania; prawie wszystko za 0 CU, ok. 25 CU na ikony. Cudze gry oceniane ze zrzutów i
  opisów, nie z grania.

## Znalezione przy researchu, jeszcze nienaprawione (warto od razu)

1. Telefon poziomo: dymek samouczka wychodzi poza ekran.
2. Wybór umiejętności na telefonie: karty pod zgięciem przez długi opis PD.
3. Hot-seat: spod okna umiejętności przebija ekran przekazania urządzenia.

Widziane tylko przez hak testowy w przeglądarce bez ekranu.

## Pytania do Ciebie

1. Chatki: które rodzaje zadań (proponuję Łowy i Próbę)?
2. UI: ocena zagrożenia przed bitwą słowem, czy słowem i liczbami?
3. UI: Rada Osady jako ładniejsze medaliony, czy drzewo z gałęziami (ok. 20–40 CU)?
4. UI: ramy i przycisk główny w barwie frakcji, czy zielono-złote?
5. Ile CU na ikony (proponuję 25)?
6. Które piloty animacji?
