# Gleamroot: Strażnicy Kryształowego Drzewa — najczęstsze komendy.
# Node.js jest zainstalowany lokalnie w ~/.local/node, więc dopinamy go do PATH.

export PATH := $(HOME)/.local/node/bin:$(HOME)/.fly/bin:$(PATH)

GAMES ?= 1000
SIZE ?= short
MODE ?= coop
OPTIONS ?= full
BATTLE ?= arena

.DEFAULT_GOAL := help
.PHONY: rozmiar placeholders frakcja-lista help install dev build preview test test-engine test-ui test-slow test-watch typecheck check sim sim-all sim-matrix sim-battles sim-kraken sim-bossy sim-supports sim-arena sim-tabele sim-trudnosc sim-krolestwo sim-magia sim-czary sim-artefakty sim-nowe sim-diagnoza raport-frakcji report zgloszenia gry modele figurki druk silnik clean

help: ## Lista komend
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[33m%-12s\033[0m %s\n", $$1, $$2}'

node_modules: package.json package-lock.json
	npm install
	@touch node_modules

install: node_modules ## Instalacja zależności

dev: node_modules ## Gra w trybie deweloperskim (http://localhost:5173)
	npx vite

build: node_modules ## Sprawdzenie typów + wersja statyczna w dist/
	npm run build

preview: build ## Podgląd zbudowanej wersji (http://localhost:4173)
	npx vite preview

# Interface tests: the clicking ones and the music player; every other test file checks the rules.
UI_TESTS := $(wildcard tests/ui*.test.tsx) tests/music.test.ts
ENGINE_TESTS := $(filter-out $(UI_TESTS),$(wildcard tests/*.test.ts tests/*.test.tsx))

test: node_modules ## Wszystkie testy (zasady + interfejs)
	npx vitest run

test-engine: node_modules ## Tylko testy zasad (szybkie)
	npx vitest run $(ENGINE_TESTS)

test-ui: node_modules ## Tylko testy interfejsu (klikające i muzyka)
	npx vitest run $(UI_TESTS)

test-slow: node_modules ## Wszystkie testy z pełnym przeglądem bitew w interfejsie (36 ziaren zamiast 12)
	SLOW=1 npx vitest run

test-watch: node_modules ## Testy w trybie ciągłym
	npx vitest

typecheck: node_modules ## Sprawdzenie typów TypeScript
	npx tsc --noEmit -p .

check: typecheck test ## Typy + testy (przed commitem)

# A screenshot through a headless browser (its own Vite server on :5180). Q = the test hook query from App.tsx.
WIDOK ?= desktop
zrzut: node_modules ## Zrzut ekranu gry (mały), np. make zrzut Q='steps=400&until=battle&mode=pvp&seed=3' WIDOK=telefon ELEMENT=.arena-frame
	@mkdir -p .tmp
	npx tsx scripts/browser/zrzut.ts '$(Q)' --widok $(WIDOK) $(if $(ELEMENT),--element '$(ELEMENT)',)

podglad: node_modules ## Strona przeglądu frakcji: karty, animacje, dźwięki, osady (.tmp/podglad/index.html; make podglad F='herds clans')
	npx tsx scripts/podglad.ts $(F)

przeglad: node_modules ## Formularz do przeglądu dla autora: http://localhost:5190 (pytania: docs/PRZEGLAD.json)
	npx tsx scripts/przeglad/server.ts

rozmiar: ## Rozmiar pusha, gry na Pages i całego repo wobec limitów GitHuba (przed wydaniem)
	@bash scripts/rozmiar.sh

placeholders: node_modules ## Zastępcze grafiki dla jednostek frakcji bez grafiki (scripts/placeholders.ts)
	npx tsx scripts/placeholders.ts

frakcja-lista: node_modules ## Czego brakuje frakcji (karta, paczka, grafiki, wpisy), np. make frakcja-lista ID=horde
	npx tsx scripts/frakcja-lista.ts $(ID)

sprity: node_modules ## Galeria klipów 2D jednostek, zrzut do .tmp/sprity.png, np. make sprity JEDNOSTKI=troll,feniks (puste = wszystkie)
	@mkdir -p .tmp
	npx tsx scripts/browser/zrzut.ts 'sprity=$(JEDNOSTKI)' --widok wielki --skala 1 --czekaj 6000 --plik .tmp/sprity.png

sim: node_modules ## Symulacje botów (bez kości obrażeń, chyba że OPTIONS ma dice), np. make sim GAMES=500 SIZE=medium MODE=pvp OPTIONS=noabilities,dice BATTLE=board
	npx tsx scripts/simulate.ts $(GAMES) $(SIZE) $(MODE) $(OPTIONS) $(BATTLE)

sim-all: node_modules ## Symulacje wszystkich map w kooperacji: pełna gra i bez zdolności
	@for size in short medium long; do for diff in full noabilities; do \
		npx tsx scripts/simulate.ts $(GAMES) $$size coop $$diff; \
	done; done

sim-matrix: node_modules ## Wszystkie 72 warianty z diagnostyką botów, np. make sim-matrix GAMES=1000
	node --import tsx scripts/sim/matrix.ts $(GAMES) matrix

sim-battles: node_modules ## Turniej jednostek w równych warunkach (balans bohaterów, pomocników, strażników)
	node --import tsx scripts/sim/battles.ts 300

sim-kraken: node_modules ## Bohater kontra Kraken z mackami (solo i z pomocnikami); SIM_GROWN=1 daje bohatera na 3. poziomie
	node --import tsx scripts/sim/kraken.ts 100

sim-bossy: node_modules ## Cel Boss rozbity na bossów (Hydra, Cyklop, Golem, Król Burzy, Kraken): % wygranych Przymierza, np. make sim-bossy GAMES=80
	node --import tsx scripts/sim/bosses.ts $(or $(GAMES),30) $(or $(SIZES),short,long) $(or $(TABLES),coop1,coop2,pvp1,pvp2)

sim-supports: node_modules ## Pomocnicy Przymierza porównani: ten sam bohater z jednym pomocnikiem (SIM_SUPPORT=pegasus zawęża)
	node --import tsx scripts/sim/supports.ts 100

sim-trudnosc: node_modules ## Trudność botów (dzisiejszy model) na każdym poziomie złożoności, np. make sim-trudnosc GAMES=200 (ok. 2 min)
	node --import tsx scripts/sim/botLevels.ts $(or $(GAMES),100) control,boss,artifact,conquest,relic medium,long adventure,expedition,kingdom,economy,realm,empire

sim-tabele: node_modules ## Tabele: % wygranych Przymierza w każdym trybie, mapie i poziomie oraz jak przegrywa, np. make sim-tabele GAMES=300
	@mkdir -p .tmp/sim
	node --import tsx scripts/sim/matrix.ts $(GAMES) tabele > .tmp/sim/tabele.log
	node --import tsx scripts/sim/tables.ts tabele

sim-nowe: node_modules ## G2 nowych frakcji: macierz 14 par (Stada, Umarli, Klany, Szron), np. make sim-nowe GAMES=600 PAIRS=herds:dawn,clans:frost GOALS=control,conquest,relic
	node --import tsx scripts/sim/nowe-frakcje.ts $(or $(GAMES),200) $(or $(GOALS),control,conquest) $(or $(PAIRS),all)

DIAG_GOALS := control,conquest
sim-diagnoza: node_modules ## Diagnoza mechanik frakcji (liczniki z partii botów, 21 par), np. make sim-diagnoza GAMES=500 FORCE=3 OUT=.tmp/f3.json; raport: node --import tsx scripts/sim/diagnoza.ts --report .tmp/f3.json
	DIAG_FORCE=$(or $(FORCE),0) node --import tsx scripts/sim/diagnoza.ts $(or $(GAMES),200) $(or $(GOALS),$(DIAG_GOALS)) $(or $(PAIRS),all) $(or $(OUT),.tmp/diagnoza.json)

sim-magia: node_modules ## Magia eksperymentalna w całych partiach (backlog 96, 97): te same partie bez i z nowymi czarami i artefaktami, np. make sim-magia GAMES=240
	node --import tsx scripts/sim/magia.ts $(or $(GAMES),240)

sim-czary: node_modules ## Wartość każdego czaru w bitwie bohaterów (z magią eksperymentalną), np. make sim-czary GAMES=300 LEVEL=5
	node --import tsx scripts/sim/czary.ts $(or $(GAMES),300) $(or $(LEVEL),5)

sim-artefakty: node_modules ## Wartość każdego artefaktu i zestawu w bitwie bohaterów (nowe obok starych, magia eksperymentalna), np. make sim-artefakty GAMES=300 LEVEL=5
	node --import tsx scripts/sim/artefakty.ts $(or $(GAMES),300) $(or $(LEVEL),5)

sim-krolestwo: node_modules ## Poziom 3: % wygranych Przymierza i ekonomia botów (rekruci, osady, złoto), np. make sim-krolestwo GAMES=80 SIZES=short,medium
	node --import tsx scripts/sim/kingdom.ts $(or $(GAMES),40) $(or $(SIZES),short,medium,long)

sim-cele: node_modules ## Tabela: % wygranych Przymierza dla każdego celu i kształtu mapy (cele cyfrowe), np. make sim-cele GAMES=40
	node --import tsx scripts/sim/goals.ts $(or $(GAMES),40)

raport-frakcji: node_modules ## Siła frakcji w całych grach: tabela frakcji przeciw frakcji, a z F=<id> rozbicie na bohaterów, budynki i jednostki, np. make raport-frakcji F=herds GAMES=1300
	node --import tsx scripts/sim/raport-frakcji.ts $(F) $(if $(filter command line,$(origin GAMES)),$(GAMES))

sim-arena: node_modules ## Arena: każdy skład Przymierza przeciw każdemu składowi Hordy, np. make sim-arena GAMES=1000
	node --import tsx scripts/sim/arena.ts $(GAMES) normal

report: node_modules ## Odtworzenie zgłoszeń błędów z bug-reports/ (albo FILE=ścieżka.json)
	npx tsx scripts/report.ts $(FILE)

zgloszenia: node_modules ## Nowe zgłoszenia błędów i opinie z serwera gry: pobranie, odtworzenie, podsumowanie (ACK=0: bez oznaczania)
	npx tsx scripts/zgloszenia.ts $(if $(filter 0,$(ACK)),--no-ack,)

gry: node_modules ## Rozegrane partie a bot w tym samym miejscu: raport w rozgrywki/RAPORT.md (SERWER=1 dociąga partie z serwera, N=60 gier bota na partię, PLAN=1 sprawdza plan gier)
	npx tsx scripts/gry.ts --gier=$(or $(N),30) $(if $(SERWER),--serwer) $(if $(PLAN),--plan)

# Figure models for the game: source file (docs/wersja_planszowa/druk3d/figurki/z_teksturami/<faction>/<name>/<name>.glb) → unit id.
FIGURES := przymierze_zloty_smok:goldDragon przymierze_jednorozec:unicornKing przymierze_niedzwiedz:ancientBear \
	przymierze_elf:elfDruid przymierze_nimfa:nymph przymierze_pegaz:pegasus \
	horda_czarny_smok:blackDragon horda_wilkolak:werewolfLord horda_ogr:ironFistOgre \
	horda_goblin:goblinShaman horda_pajak:caveSpider horda_nietoperz:shadowBat \
	straznik_cyklop:cyclops straznik_gryf:griffin straznik_hydra:hydra dzielna_kaczka:braveDuck
RATIO ?= 0.02

modele: ## Figurki 3D do gry: docs/wersja_planszowa/druk3d/figurki/z_teksturami/<frakcja>_<postać>.glb -> public/modele/<jednostka>.glb (uproszczone także przez szwy UV, scripts/assets/simplify_model.mjs; tekstury 1024 px WebP; model ponad 2,5 MB upraszczany mocniej), np. make modele RATIO=0.02
	@mkdir -p public/modele .tmp
	@modules=$$(dirname $$(dirname $$(npx -y -p @gltf-transform/cli@4 which gltf-transform))); \
	for f in $(FIGURES); do \
		src=docs/wersja_planszowa/druk3d/figurki/z_teksturami/$${f%%:*}.glb; id=$${f##*:}; \
		if [ -f $$src ]; then \
			for ratio in $(RATIO) 0.012; do \
				MODULES=$$modules node --max-old-space-size=12000 scripts/assets/simplify_model.mjs $$src .tmp/$$id.glb $$ratio && \
				npx -y @gltf-transform/cli@4 optimize .tmp/$$id.glb public/modele/$$id.glb --simplify false \
					--texture-size 1024 --texture-compress webp --compress meshopt >/dev/null; \
				[ $$(stat -c %s public/modele/$$id.glb) -lt 2500000 ] && break; \
			done; rm -f .tmp/$$id.glb; echo "$$id: $$(du -h public/modele/$$id.glb | cut -f1)"; \
		else echo "$$id: brak modelu ($$src)"; fi; \
	done

figurki: node_modules ## Rzuty figurek 3D do instrukcji (PNG z przezroczystym tłem) z public/modele/ -> docs/wersja_planszowa/instrukcja_szablon/assets/figurki/
	npx tsx scripts/browser/figury.ts

druk: node_modules ## Pliki do druku wersji planszowej -> docs/wersja_planszowa/do_druku/ (instrukcja PDF, karty, kafelki, arena, naklejki, pudełko; ok. 1 min)
	npx tsx scripts/browser/karty.ts >/dev/null
	python3 scripts/assets/manual_build.py >/dev/null
	npx tsx scripts/browser/instrukcja.ts
	npx tsx scripts/browser/woreczki.ts
	python3 scripts/assets/druk.py

silnik: ## Silnik gry jako pakiet dla serwera, dołączony do wydania na GitHubie, np. make silnik TAG=1.3.0
	scripts/engine-package.sh $(or $(TAG),$(shell node -p "require('./package.json').version"))

clean: ## Usunięcie dist/ i plików tymczasowych
	rm -rf dist .tmp
