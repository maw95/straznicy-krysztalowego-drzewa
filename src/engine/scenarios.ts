// Ready scenarios (backlog 98): a hand-made map with its goal, size and level of complexity, picked from a list as in the classic games
// (the new-game wizard's "Gotowy scenariusz"). A scenario only fills in the switches that already exist (tier, goal, shape 'custom' and its
// map, map size); the seats, the factions and the levels of the bots are chosen at the table as in any Potyczka.

import type { MapSize } from './data';
import { CUSTOM_MAPS } from './customMaps';
import type { Tier } from './presets';
import type { ObjectiveId } from './types';

export interface Scenario {
  id: string;
  /** The map (customMaps.ts / scenarioMaps.ts); the scenario takes its name and its rows from it. */
  mapId: string;
  mapSize: MapSize;
  /** The level of complexity ('adventure' is Przygoda, or Spacer with `level: 'zero'`). */
  tier: Exclude<Tier, 'custom'>;
  objective: ObjectiveId;
  /** Spacer (level I): the scenario plays level 0's rules (duels on the board); it is listed under the Spacer card, not under Przygoda. */
  level?: 'zero';
  /** A few sentences for the scenario's page: the mood and what the map asks for. */
  description: string;
}

export const SCENARIOS: Scenario[] = [
  { id: 'krag-kamieni', mapId: 'krag-kamieni', mapSize: 'short', tier: 'expedition', objective: 'control', description: 'Mały krąg, krótka partia: trzy punkty kontrolne tuż obok siebie, więc walka zaczyna się od pierwszej rundy. Dobry na szybką rozgrywkę.' },
  { id: 'ciesnina', mapId: 'ciesnina', mapSize: 'medium', tier: 'expedition', objective: 'crystals', description: 'Klasyczna opowieść o kryształach na mapie z dwiema cieśninami. Mosty są wąskie: Horda może je bronić, Przymierze musi je przejść.' },
  { id: 'brod-trzech-rzek', mapId: 'brod-trzech-rzek', mapSize: 'medium', tier: 'expedition', objective: 'crystals', description: 'Kryształy leżą po obu brzegach rzek. Każdy bród to wąskie gardło, a strażnicy lubią stać tuż przy wodzie.' },
  { id: 'dolina', mapId: 'dolina', mapSize: 'medium', tier: 'expedition', objective: 'control', description: 'Otwarta dolina z dwoma grzbietami: punkty kontrolne trzeba utrzymać, a skały dzielą pole na trzy drogi.' },
  { id: 'klepsydra', mapId: 'klepsydra', mapSize: 'long', tier: 'expedition', objective: 'survival', description: 'Przymierze broni przesmyku przy Drzewie, a fale Hordy napływają z szerokiej krainy po drugiej stronie. Wytrzymaj do końca.' },
  { id: 'przelecz-wichrow', mapId: 'przelecz-wichrow', mapSize: 'long', tier: 'expedition', objective: 'boss', description: 'W sercu przełęczy śpi potwór. Obie strony chcą zadać mu ostatni cios, a skalne przejścia sprzyjają zasadzkom.' },
  { id: 'blizniacze-doliny', mapId: 'blizniacze-doliny', mapSize: 'medium', tier: 'kingdom', objective: 'crystals', description: 'Pierwsze osady i złoto: każda dolina ma swoje kopalnie, a kryształy czekają po obu stronach grzbietów.' },
  { id: 'wyspy-mgiel', mapId: 'wyspy-mgiel', mapSize: 'long', tier: 'kingdom', objective: 'artifact', description: 'Artefakt leży na środkowej wyspie. Mosty nie stoją naprzeciw siebie, więc droga z łupem do domu jest długa i kręta.' },
  { id: 'krete-wawozy', mapId: 'krete-wawozy', mapSize: 'long', tier: 'economy', objective: 'conquest', description: 'Osady ukryte w zakrętach wąwozów: zdobądź je i utrzymaj, zanim wróg zbierze surowce na oblężenie.' },
  { id: 'pierscien-gor', mapId: 'pierscien-gor', mapSize: 'veryLong', tier: 'economy', objective: 'control', description: 'Kotlina w pierścieniu gór i tylko dwie bramy do środka. Kto utrzyma punkty w kotlinie, ten wygra, ale gospodarka toczy się na zewnątrz.' },
  { id: 'lasy-pograniczne', mapId: 'lasy-pograniczne', mapSize: 'veryLong', tier: 'realm', objective: 'crystals', description: 'Wielka puszcza, dwóch bohaterów na stronę i magia: kryształy są rozrzucone daleko, więc liczy się każdy czar i każda droga na skróty.' },
  { id: 'delta', mapId: 'delta', mapSize: 'veryLong', tier: 'realm', objective: 'artifact', description: 'Trzy koryta rzeki i mosty w nieoczywistych miejscach. Artefakt trzeba donieść do domu, a magia przeciwnika może zablokować każdy most.' },
  { id: 'wielki-step', mapId: 'wielki-step', mapSize: 'huge', tier: 'empire', objective: 'relic', description: 'Ogromna równina i Odłamki Pierwotnej Iskry rozsiane po całym stepie. Pełnia mechanik frakcji: zbierz Odłamki i wznieś Relikt.' },
  { id: 'szczyt-swiata', mapId: 'szczyt-swiata', mapSize: 'giant', tier: 'empire', objective: 'conquest', description: 'Największa mapa gry. Osady leżą daleko od siebie, drogi są długie, a każda twierdza jest warta oblężenia. Na długi wieczór.' },
  // Added 29.11.2026: at least five scenarios for every goal, and the first ones for Spacer and Przygoda.
  { id: "laka-swietlikow", mapId: "laka-swietlikow", mapSize: "short", tier: "adventure", objective: "crystals", level: 'zero', description: "Pierwszy spacer: mała łąka, krótka droga do Drzewa i kilku strażników. Dobra na pierwszą grę z dzieckiem." },
  { id: "strumyki", mapId: "strumyki", mapSize: "short", tier: "adventure", objective: "crystals", level: 'zero', description: "Mała mapa z dwoma strumykami: przez wodę prowadzą tylko kładki. Uczy, że czasem trzeba obejść przeszkodę." },
  { id: "ogrod-dziadka", mapId: "ogrod-dziadka", mapSize: "short", tier: "adventure", objective: "crystals", level: 'zero', description: "Ogród pełen kamiennych grządek i krętych ścieżek. Trochę dłuższa droga, ale wciąż krótka partia dla najmłodszych." },
  { id: "trzy-wzgorza", mapId: "trzy-wzgorza", mapSize: "medium", tier: "adventure", objective: "crystals", description: "Klasyczne kryształy na mapie z trzema wzgórzami: każda dolina prowadzi do Drzewa inną drogą. Dobra pierwsza mapa z pełnymi bitwami." },
  { id: "stary-mlyn", mapId: "stary-mlyn", mapSize: "medium", tier: "adventure", objective: "crystals", description: "Rzeki z mostami przesuniętymi względem siebie: droga do Drzewa wije się, a Horda może przeciąć ją w dwóch miejscach." },
  { id: "kamienny-las", mapId: "kamienny-las", mapSize: "long", tier: "adventure", objective: "crystals", description: "Większa mapa usiana kamiennymi słupami: wiele krótkich ścieżek i dużo miejsc na zasadzkę. Dłuższa partia na poziomie Przygoda." },
  { id: "rozstaje", mapId: "rozstaje", mapSize: "medium", tier: "kingdom", objective: "control", description: "Pierwsze osady i punkty kontrolne na skrzyżowaniu dróg: złoto z osad pozwala zrekrutować wojsko, które utrzyma flagi." },
  { id: "wieze-straznicze", mapId: "wieze-straznicze", mapSize: "veryLong", tier: "realm", objective: "control", description: "Punkty kontrolne rozrzucone szeroko, a do tego magia i drugi bohater: jeden trzyma flagi, drugi zbiera surowce albo poluje na wroga." },
  { id: "szesc-kopcow", mapId: "szesc-kopcow", mapSize: "huge", tier: "empire", objective: "control", description: "Największa bitwa o flagi: pełnia mechanik frakcji, Relikt w tle i punkty kontrolne daleko od siebie. Na długi wieczór." },
  { id: "ostatni-most", mapId: "ostatni-most", mapSize: "medium", tier: "expedition", objective: "survival", description: "Przymierze broni się za rzeką: każdy most to wąskie gardło, którego można bronić. Fale Hordy napływają z otwartej równiny." },
  { id: "oblezony-gaj", mapId: "oblezony-gaj", mapSize: "long", tier: "kingdom", objective: "survival", description: "Przetrwanie z osadami: złoto z tyłów pozwala uzupełniać drużynę, a skały zmuszają Hordę do ataku przez trzy przejścia." },
  { id: "mur-cierni", mapId: "mur-cierni", mapSize: "veryLong", tier: "economy", objective: "survival", description: "Przetrwanie z gospodarką: surowce za murem pozwalają budować i rekrutować, a Horda szuka słabej bramy." },
  { id: "noc-dlugich-cieni", mapId: "noc-dlugich-cieni", mapSize: "veryLong", tier: "realm", objective: "survival", description: "Bez murów i bram: dwóch bohaterów i magia muszą zatrzymać fale na otwartym terenie. Najtrudniejsze przetrwanie." },
  { id: "legowisko-hydry", mapId: "legowisko-hydry", mapSize: "medium", tier: "expedition", objective: "boss", description: "Potwór na wyspie pośrodku jeziora: groble są krótkie, więc obie strony szybko staną do walki o ostatni cios." },
  { id: "gniazdo-burzy", mapId: "gniazdo-burzy", mapSize: "long", tier: "kingdom", objective: "boss", description: "Boss z osadami: zbierz złoto i drużynę, zanim ruszysz zakosami na grań. Kto wejdzie za wcześnie, ten zostanie zrzucony." },
  { id: "kuznia-golema", mapId: "kuznia-golema", mapSize: "veryLong", tier: "economy", objective: "boss", description: "Boss w sercu krainy kopalń: ruda i drewno płyną z całej mapy, a potwór czeka na tego, kto pierwszy zbierze siłę." },
  { id: "glebina-krakena", mapId: "glebina-krakena", mapSize: "veryLong", tier: "realm", objective: "boss", description: "Boss na wyspie: magia i drugi bohater pomogą przejść mosty, a wróg czyha, żeby odebrać ostatni cios." },
  { id: "grobowiec-krola", mapId: "grobowiec-krola", mapSize: "long", tier: "expedition", objective: "artifact", description: "Artefakt pośrodku labiryntu korytarzy: zdobyć go łatwo, gorzej z doniesieniem do domu, gdy wróg zna skróty." },
  { id: "zatopiona-biblioteka", mapId: "zatopiona-biblioteka", mapSize: "veryLong", tier: "economy", objective: "artifact", description: "Artefakt w ruinach pośród wody, a gospodarka wokół: tartaki i kopalnie na brzegach, kładki przez rozlewisko." },
  { id: "skarbiec-olbrzymow", mapId: "skarbiec-olbrzymow", mapSize: "huge", tier: "empire", objective: "artifact", description: "Artefakt na ogromnej mapie z pełnią mechanik: daleko do skarbca i jeszcze dalej z powrotem. Każdy czar i każda mechanika frakcji się liczą." },
  { id: "pogranicze", mapId: "pogranicze", mapSize: "long", tier: "economy", objective: "conquest", description: "Podbój przez rzekę: każda osada za brodem jest łatwa do zajęcia i trudna do utrzymania. Surowce zdecydują, kto pierwszy przejdzie na drugi brzeg." },
  { id: "krolewski-trakt", mapId: "krolewski-trakt", mapSize: "veryLong", tier: "realm", objective: "conquest", description: "Podbój z dwoma bohaterami: trakt pośrodku jest najszybszy, ale boki pozwalają obejść wroga i uderzyć w jego osady." },
  { id: "siedem-twierdz", mapId: "siedem-twierdz", mapSize: "huge", tier: "empire", objective: "conquest", description: "Wielki podbój z pełnią mechanik: osady za skalnymi wałami, długie drogi i oblężenia. Na bardzo długi wieczór." },
  { id: "krater-iskry", mapId: "krater-iskry", mapSize: "huge", tier: "empire", objective: "relic", description: "Relikt w kraterze: wał skał wokół środka ma cztery przejścia, a Odłamki leżą i w kraterze, i poza nim." },
  { id: "archipelag-odlamkow", mapId: "archipelag-odlamkow", mapSize: "huge", tier: "empire", objective: "relic", description: "Relikt na archipelagu: Odłamki rozsiane po wyspach, mosty jako jedyne drogi. Magia i mechaniki frakcji pomagają skracać trasy." },
  { id: "zamarzniete-pustkowie", mapId: "zamarzniete-pustkowie", mapSize: "veryLong", tier: "empire", objective: "relic", description: "Relikt na mniejszej mapie: krótsze drogi do Odłamków i szybsza walka o budowę Reliktu. Na wieczór krótszy niż zwykle." },
  { id: "korona-swiata", mapId: "korona-swiata", mapSize: "giant", tier: "empire", objective: "relic", description: "Relikt na gigantycznej mapie: góry dzielą świat na krainy, rzeki przecinają drogi, a Odłamki leżą w każdym zakątku. Gra na kilka wieczorów." },
];

/** The scenarios listed under a card of the wizard: its level of complexity, and for Spacer and Przygoda (both 'adventure') which of the two. */
export const scenariosFor = (tier: Tier, spacer = false): Scenario[] => SCENARIOS.filter((s) => s.tier === tier && Boolean(s.level === 'zero') === (tier === 'adventure' && spacer));

export const SCENARIO_BY_ID: Record<string, Scenario> = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

/** The name of a scenario: its map's. */
export const scenarioName = (s: Scenario): string => CUSTOM_MAPS[s.mapId]?.name ?? s.id;
