# Raport z pracy samodzielnej (noc 30.11 → 1.12.2026): backlog 105 C, D, E i dalej

Plik dla autora do przeczytania rano. Na górze najważniejsze, niżej szczegóły po kolei. Każda zmiana to osobny commit (łatwo cofnąć: `git revert <skrót>`).

## Najważniejsze w skrócie

(uzupełniane na końcu pracy)

## Decyzje, które podjąłem sam (do akceptacji)

(lista rośnie w trakcie)

## Pytania do autora

(lista rośnie w trakcie)

---

## C. Bot i wybór pomocników

**Narzędzie:** `npx tsx scripts/sim/raport-frakcji.ts ab [gier na frakcję]` gra każdą grywalną frakcję przeciw pozostałym dwa razy na tych samych grach: raz z dzisiejszym wyborem pomocników, raz z innym (tylko dla tej jednej frakcji). Wybór ustawia `SIM_PICK`: `potential` (potencjał z pojedynków, `unitPotential.ts`), `team` (zmierzony wkład w drużynie z `grupa.ts`) albo własna tabela JSON. Wybór pomocnika siedzi teraz w jednym miejscu: `src/engine/supportWorth.ts` (do drużyny i do oceny siły drużyny; garnizon ma swój wzór bez premii strzelca, bo przy wspólnym wzorze przesuwały się testy próbkowe bez zysku).

**Wynik (2400 gier na frakcję, Kontrola + Podbój, Imperium; różnica nowy − dziś, pkt proc.):**

| frakcja | dziś | wkład w drużynie | potencjał |
|---|---|---|---|
| Przymierze | 41,4% | +0,9 ±0,9 | −3,8 ±1,5 |
| Horda | 46,4% | +1,2 ±1,4 | +0,9 ±1,4 |
| Stado | 43,3% | −3,5 ±1,6 | −3,3 ±1,6 |
| Klan | 66,3% | −1,1 ±1,0 | −1,1 ±1,0 |
| Bractwo | 52,3% | −0,3 ±1,5 | +1,0 ±1,3 |

**Wniosek:** żaden z „mądrzejszych” wzorów nie gra lepiej od dzisiejszego (Ż + 1,5 × A, +2 strzelec); Stado na obu traci. Dzisiejszy wzór zostaje.

**Skąd było „bez jednostki startowej frakcja wygrywa o 6–11 pkt częściej”?** Pomiar był sprzed poprawek A i B. Po nich (raport Klanu, 1152 gry na wariant): Mosiężny Pająk +8,2, Tarczownik +1,7, Kret +0,3, czyli jednostki startowe już nie szkodzą. Problem z punktu C zniknął razem z błędami bota w A/B.

**Ciekawostka z tego samego raportu (do D/E):** w Klanie wybór jednostki poziomu 2 waży dużo: Opancerzony Niedźwiedź +3,9, Kowal Bitewny −4,3 (wybór między nimi robi ziarno gry), czyli Kowal jest wyraźnie słabszy od Niedźwiedzia. Jednostki poziomu 4+ i Iskra prawie nie występują w grach (0–3%).
