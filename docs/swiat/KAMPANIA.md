# Kampanie fabularne

Stan: 29.11.2026. Każda z pięciu grywalnych frakcji ma własną kampanię z ośmiu scenariuszy (decyzja autora z 29.11: jedna kampania na frakcję, co najmniej 8 scenariuszy, rozwój bohatera przechodzi między scenariuszami). Stara kampania „Powrót Światła” (cztery scenariusze Świtu, w praktyce drugi trening) została usunięta. Tryb Ekspedycja zostaje osobny.

| Frakcja | Kampania | Bohaterowie | Wrogowie |
|---|---|---|---|
| Przymierze Świtu | Korzenie Świtu | Prastary Niedźwiedź, Król Jednorożców, Złoty Smok | Horda, Stado, Przypływy, Klan |
| Mroczna Horda | Głód Popiołu | Władca Wilkołaków, Ogr Żelazna Pięść, Czarny Smok | Świt, Przypływy, Klan, Stado |
| Dzikie Stado | Wielka Wędrówka | Pędziwiatr, Satyr Rogogłos, Wielki Tur | Horda, Przypływy, Klan, Świt |
| Żelazny Klan | Ostatnia Kuźnia | Strażniczka Przełęczy, Tan Żelaznobrody, Matka Run | Horda, Stado, Przypływy, Świt |
| Bractwo Przypływu | Pieśń Głębin | Syrena Pieśniarka, Koralowy Żmij, Król Trytonów | Horda, Klan, Świt, Stado |
| Królestwo Umarłych (ukryta do premiery frakcji) | Ostatnia Warta | Król Kurhanu, Bezgłowy Jeździec, Latarniczka Mgieł | Horda, Stado, Świt, Przypływy, Klan |
| Dwór Wiecznego Szronu (ukryta) | Skradzione Serce | Ryś Śnieżny, Marzanna, Jarl Szronu | Horda, Stado, Klan, Przypływy, Świt |
| Pustynne Cesarstwo (ukryta) | Zagadka bez Odpowiedzi | Bastia Cienista, Królowa Skorpionów, Dżin Wezyr | Horda, Stado, Przypływy, Klan, Świt |
| Rój Puszczy (ukryta) | Szept Grzybni | Chrząszcz Goliat, Królowa Modliszek, Śniący Muchomor | Świt, Klan, Horda, Stado, Przypływy |
| Wolna Kompania (ukryta) | Dług Posłańców | Żbiczka Bajdurka, Kruk Wieszczek, Borsuk Saper | Przypływy, Horda, Klan, Świt, Stado |

Każda kampania idzie po drabinie poziomów: rozdziały 1–2 Wyprawa, 3–4 Osada, 5–6 Księstwo, 7 Królestwo, 8 Imperium (Relikt). Cele się zmieniają (artefakt, punkty kontrolne, przetrwanie, boss, podbój, Relikt; kryształy tylko w parze Świt–Horda, bo silnik tak wymaga: `checkSides` w `game.ts`). Dwa scenariusze Hordy dają graczowi drugą rolę celu (`second`: rytuał przy Drzewie, fale w przetrwaniu).

## Podejście

- **Dane generowane z jednego źródła.** Treść (PL i EN obok siebie) i mapy są w `scripts/kampanie/<frakcja>.py`; `python3 scripts/kampanie/gen.py` sprawdza mapy (spójność lądu, jedna baza każdej strony, `*` = pole notatki „wejście”) i zapisuje `src/engine/campaigns/<frakcja>.ts` oraz cały `src/i18n/en/campaign.ts`. **Nie edytuj wygenerowanych plików ręcznie**: popraw `.py` i uruchom generator.
- **Silnik prawie nie wie o kampanii.** `scenarioSetup` (`src/engine/campaign.ts`) składa zwykłe `SetupOptions` (rywalizacja, `seatLevels`, rasy przez `seatTable`, poziom przez `resolveTier`/`withRuleset`), dopisuje znacznik `campaign` i **`heroStart`**: jedyną nową opcję silnika (`applyHeroStart` w `game.ts`), która daje bohaterowi umiejętności, założone artefakty, czary i doświadczenie na start. Bez `heroStart` nic się nie zmienia (golden bez zmian).
- **Rozwój bohatera między scenariuszami.** Po wygranej `carryFrom` zapisuje dla bohaterów frakcji gracza (bez dowódców z karczmy): PD, umiejętności, założone artefakty, czary. Przed scenariuszem `carryBefore` składa stan z wygranych wcześniejszych scenariuszy (każdy bohater osobno), a `heroStartFor` ogranicza go rozdziałem (`CHAPTER_GROWTH`): limit poziomu (nadmiar umiejętności i PD obcięty), próg PD (bohater, który dołącza później, wybiera brakujące umiejętności na starcie). Bohater wroga dostaje PD rozdziału. Plecak przepada, żeby nie gromadzić artefaktów bez końca.
- **Postęp w `localStorage`** (`src/ui/campaignProgress.ts`): `skd-campaign` (wygrane), `skd-campaign-heroes` (rozwój po każdym wygranym scenariuszu), `skd-campaign-level` (trudność: Łatwy/Normalny/Trudny = poziom bota). Nic nie trafia na serwer.
- **Ekrany:** `CampaignScreen` (przyciski z herbami → dwie kolumny: scenariusze i obraz z opisem; kliknięty scenariusz pokazuje po prawej „rozkazy”: mapę, wstęp, cel, poziom, wroga, bohatera z tym, co przynosi, i przycisk „Wyrusz”), `CampaignOver` (wynik, co bohater zabiera ze sobą, „Następny scenariusz”). Obraz kampanii to zastępczo krajobraz osady frakcji (lista do wygenerowania w BACKLOG 2a).
- **Teksty** są szkicem napisanym przez AI do redakcji przez autora.

- **Slajdy, portret, decyzje (15.12).** `opening` i `closing` kampanii oraz opcjonalny `slide` scenariusza (zwrot akcji) rysuje `SlideShow.tsx` (wspólny z wprowadzeniem). Bez własnych slajdów generator bierze opis kampanii i pierwszy akapit zakończenia. `speaker` scenariusza zmienia portret przy tekście (domyślnie bohater). `choice` to decyzja po wygranej: dwa wyjścia, pierwsze (A) coś oddaje i ma `cost`, czyli o tyle stopni `balanceOf` trudniejszy jest następny scenariusz (`burdenOf`, w ustawieniach gry `campaign.burden`; serwer sprawdza, że koszt zgadza się z decyzją, więc po wydaniu musi dostać nowy silnik). Wybory: `localStorage` `skd-campaign-choices`.
- **Finał:** `finale: 1–5` w kampanii (`campaignOpen`: po wszystkich kampaniach frakcji, potem po kolei), `faction` w scenariuszu zmienia frakcję gracza (`leadOf`). Menu pokazuje kampanie frakcji, które gracz może wybrać (`openFactions`), a finał dopiero, gdy dostępne są wszystkie; w wersji deweloperskiej `?allFactions=1` pokazuje wszystko.

- **Finał gotowy (23.12):** `scripts/kampanie/finale1–5.py` i `epilogue.py` (`finale_common.py`: wspólny akapit zasad i lustrzane mapy). `foe` w scenariuszu wybiera bohatera wroga (także dowódcę z karczmy). Rozwój bohaterów: `FINALE_GROWTH`, a `carryBefore` bierze go ze wszystkich wcześniejszych kampanii. Pomoc w ostatniej bitwie: `aidFor` (`LAST_AID`), serwer sprawdza ją przez `burdenAllowed`. Epilog: `src/engine/epilogue.ts`.
- **Rozmowy w trakcie gry (23.12):** `scripts/kampanie/talks.py`, id scenariusza → sceny (runda albo `'foe'`/`'me'` = poległ bohater tej strony; mówiący: id jednostki, `'me'`, `'foe'` albo `None` = narrator). Bohater wroga jest losowany z frakcji, więc kwestie `'foe'` muszą pasować do każdego. Podgląd: `npx tsx scripts/browser/fabula.ts`.

## Jak dodać albo zmienić scenariusz

1. Popraw lub dopisz scenariusz w `scripts/kampanie/<frakcja>.py` (cel, poziom, bohater, wróg, teksty PL/EN, mapa, notatki: `(runda albo '*', None albo 'me', tytuł, tekst)`; opcjonalnie `speaker`, `slide=dict(title, text=[...])`, `choice=dict(text, options=[dict(label, after, cost=1), dict(label, after)])`).
2. `python3 scripts/kampanie/gen.py` (wypisze błędy map).
3. `make check` (testy kampanii grają każdy scenariusz botami do końca); podgląd: `npx tsx scripts/browser/kampania.ts [id kampanii]`.

## Ekspedycja (tryb roguelike)

Osobny tryb (`src/engine/expedition.ts`, `src/ui/ExpeditionScreen.tsx`, `expeditionRun.ts`): osiem bitew na arenie 6 na 6 pod rząd, jedno życie. Zamiast 8–10 różnych map każdy etap ma innego przeciwnika (boss: Czarny Smok) i rosnące przewagi komputera (`ArenaHandicap`: mana, czary, artefakty), a po wygranej gracz wybiera jedną z trzech relikwii (`rules.arenaBoost`: więcej many, czar, artefakt). Ten sam ziarno daje tych samych przeciwników i oferty, na tym stoi „Wyprawa dnia” (ziarno z daty). Profil i wyprawa w toku w `localStorage` (odblokowywanie bohaterów po wyprawach), wynik dnia na serwerze (`POST/GET /daily`, serwer sprawdza datę i zakres, nie odtwarza gry). Pomiar: bot jako gracz wygrywa etapy w 67–88%.
