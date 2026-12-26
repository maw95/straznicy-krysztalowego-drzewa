# Chatki z zadaniami: propozycja urozmaicenia (zgłoszenie #28, 26.12.2026)

**Wdrożone 26.12.2026** (NOTATKI sekcja 37). Propozycja sprzed wdrożenia poniżej. To zmiana zasad: przesuwa `golden`, wymaga nauczenia botów, strojenia poziomów, instrukcji PL i EN i
aktualizacji serwera. Wdrożenie bez wydania gry rozjechałoby też grę online, więc serwer wdrażamy razem z wydaniem.

## Jak jest teraz

Chatka (od poziomu Księstwo) chce złota, surowca albo artefaktu i płaci czymś innym wartym więcej: surowcami,
artefaktem lub PD. Załatwia się ją jednym przyciskiem, raz (`makeHut` w `src/engine/kingdom.ts`, `Hut` w `economy.ts`).

## Propozycja: cztery nowe rodzaje obok wymiany

| Rodzaj | Czego chce chatka | Nagroda | Co daje grze | Rozmiar |
|---|---|---|---|---|
| **Łowy** | pokonaj wskazaną grupę neutralnych (chatka odsłania jej pole na mapie) | artefakt albo PD i surowce | cel na mapie, powód do wyprawy w bok | M |
| **Posłaniec** | zanieś paczkę do innej, wskazanej chatki przed rundą N | złoto i Pył | wyścig z czasem, planowanie trasy | M |
| **Próba** | przyjdź bohaterem na poziomie N | czar albo artefakt | nagroda za rozwój bohatera, nic nie kosztuje | S |
| **Zaciąg** | oddaj jednego pomocnika z drużyny | mocny artefakt | trudny wybór: siła teraz albo później | S–M |

Zalecenie: zacząć od **Łowów** i **Próby**. Łowy dają najwięcej gry i korzystają z istniejących bitew z neutralnymi,
Próba jest bardzo tania. Losowanie: połowa chatek zostaje wymianą, reszta po równo nowe rodzaje.

Liczby startowe (do strojenia): Próba: poziom 3 na małych mapach, 4 na większych; nagroda warta ok. 1,5 nagrody wymiany.
Łowy: grupa z puli słabych neutralnych w odległości 2–4 pól od chatki.

## Decyzje autora (26.12.2026)

1. Wdrażamy wszystkie cztery rodzaje: Łowy, Posłaniec, Próba, Zaciąg.
2. Proporcje mniej więcej równe: wymiana i cztery nowe rodzaje po ok. 20% (zastępuje „połowa to wymiana” wyżej).
3. Chatka mówi: krótki tekst postaci do każdego zadania, PL i EN.
