// The Chronicle (ChronicleDialog.tsx): the peoples and the places of the world. Heroes and creatures take their words from heroLore.ts, dwellingLore.ts and
// quotes.ts. What opens an entry: src/ui/chronicle.ts. Canon: docs/swiat/UNIWERSUM.md. English: src/i18n/en/chronicle.ts.
import type { FactionId } from '../engine/data';

export interface PeopleEntry {
  text: string;
  /** What happened a hundred years ago: told once the player has found the whole song (the third finale campaign). */
  secret: string;
}

export const PEOPLES: Record<FactionId, PeopleEntry> = {
  dawn: {
    text: "Zieleń i cierpliwość wschodniego zbocza Korony: elfy, driady, jednorożce i jeden stary smok, a nad nimi Kryształowe Drzewo, ich Relikt. Leczą rany, budują niewiele i wierzą, że pilnują światła dla całego świata. Mówią o tym łagodnie i z wyższością, której sami nie słyszą.",
    secret: "Sto lat temu to oni zapraszali na Zjazd. Kiedy jeden kamień w Kręgu został pusty, zaproponowali śpiewać bez Hordy, zamiast posłać kogoś i zapytać. A gdy poczuli, że pod Górą schowano światło, rzucili na nie klątwę, też bez pytania.",
  },
  horde: {
    text: "Zachodnie zbocze to popiół po lesie, który kiedyś był czyimś domem. Wilkołaki, ogry i gobliny grzeją się tam przy Żarze pod wulkanem. Ziemia rodzi u nich coraz mniej, więc biorą cudze. Mówią krótko i śmieją się z rzeczy, z których inni płaczą.",
    secret: "Sto lat temu cała wataha siedziała przy drodze i czekała na zaproszenie. List nie przyszedł. Gdy Czarny Smok poczuł przez korzenie, że gdzieś śpiewają bez nich, poleciał na Koronę i wyrwał z Drzewa Łzę, „jako należną część”.",
  },
  herds: {
    text: "Tury, żubry, satyrowie i wszystko, co ma kopyta i nie znosi płotów. Step jest ich domem, a domem jest droga. Ich Relikt, Kamień Deszczu, leży w najstarszym wodopoju. Mówią przysłowiami o pogodzie i nie rozumieją, po co komu drzwi.",
    secret: "Starszyzna Stada jako jedyna chciała posłać do Hordy i zapytać. Nikt nie chciał czekać, więc wyszła z Kręgu, pewna, że bez jej zwrotki inni nie zaśpiewają. Zaśpiewali. Ze wstydu nie nauczyła młodych swojej zwrotki i pieśń Stada przepadła.",
  },
  clans: {
    text: "Krasnoludy mieszkają w Górze na południe od Korony, a serce Góry to Wielka Kuźnia, rozpalona od ognia Iskry. Robią maszyny z brązu, prowadzą księgi i dotrzymują umów co do słowa. Od pewnego czasu w halach robi się zimno, a cisza jest tym, czego boją się najbardziej.",
    secret: "Przez stulecie Klan zużył najwięcej światła i na Zjeździe musiałby najwięcej oddać. Przelał więc nadwyżkę do Kolosa, pustego w środku jak skarbiec, i uśpił go w głębinach. Pieśń nie widzi schowanego światła. Kuźnia dostała, zamiast oddać.",
  },
  tides: {
    text: "Trytoni, syreny, kraboludy i żółwie z wysp na wschodzie. O morzu mówią jak o krewnym, który bywa trudny, ale zawsze wraca. Ich Relikt to Perła Matka. Nie walczą siłą, tylko prądem: tego przyciągną, tamtego odsuną, rannego schowają za falą.",
    secret: "Po zerwanym Zjeździe Bractwo bało się, że skłócone ludy z lądu ruszą na jego miasta. Zawołało więc morze wyżej wzdłuż całego brzegu. Pod wodą zniknęły brody na Wielkiej Rzece i Kaplica Gości, i drogi z południa na wschód już nie było.",
  },
  undead: {
    text: "Na północnym zboczu, w kurhanach, śpią ci, którzy coś obiecali i jeszcze tego nie dopełnili. Strzegą Płomienia w Wielkiej Latarni, wstają o północy, kłaniają się i przepraszają za kurz. Nie są źli, są punktualni.",
    secret: "Stali na warcie przy Kręgu, kiedy żywi się kłócili, i milczeli, bo umarli nie mieszają się w spory żywych. Żywi by ich posłuchali. A Lisz, strażnik Księgi Gości, zeskrobał potem ze Stołu słowa Przysięgi i ukrył jedyny zapis.",
  },
  frost: {
    text: "Dwór Marzanny leży na dalekiej północy, za przełęczą. Olbrzymy, wiedźmy i rysie pilnują, żeby zima przychodziła w porę i w porę odchodziła. Mówią cicho, bo na mrozie słychać z daleka. Ich lodowy tron od tysiąca lat jest pusty.",
    secret: "W tronie leżało kiedyś Serce Lodowca. Druidzi Przymierza wykradli je nocą, „do czasu, aż tamci dorosną”, i zostawili zasuszony liść. Kiedy Zjazd się rozpadł, Dwór wrócił do siebie i zamknął bramy. „Nie nasza sprawa”.",
  },
  sands: {
    text: "Dżinny, sfinksy i koty z pustyni na południowym zachodzie. Ich pałace są większe nocą niż w dzień, a na pytanie odpowiadają pytaniem. Relikt Cesarstwa to Lampa. O tym, jak jasno świeci, dwór mówi chętnie i zawsze trochę za głośno.",
    secret: "Sfinks policzył w noc zerwanego Zjazdu, co będzie dalej: za sto lat wszystko zgaśnie. Bał się, że ostrzeżenia nikt nie posłucha, więc zamiast ostrzec, zadał światu zagadkę. Zna ją każde dziecko, a każde odpowiada źle.",
  },
  swarm: {
    text: "Pod Puszczą, a po trochu pod całym światem, ciągnie się grzybnia. Żuki, modliszki i muchomory mówią „my” i naprawdę tak myślą. Rosną tam, gdzie coś gaśnie, dlatego ludzie widzą ich zwykle w złych chwilach i wyciągają złe wnioski.",
    secret: "Rój pierwszy poczuł, że w korzeniach coś stanęło. Zebrał światło kapiące z rany Drzewa, żeby się nie zmarnowało, i nikomu nic nie powiedział. Nikt nigdy nie słucha Roju, więc po co mówić. Przez sto lat milczał i miał rację, i nic z tego nie wynikło.",
  },
  free: {
    text: "Koty, borsuki, wydry i kruki z Rozstajów, z siedzibą w Karczmie Pod Sową. Wynajmują się każdemu, kto płaci, a czasem obu stronom naraz. Nie mają Reliktu. „Nam nikt nigdy nic nie dał, więc sami sobie bierzemy” – mówią, i mówią to trochę za szybko.",
    secret: "Ich przodkowie byli posłańcami i roznosili zaproszenia na Zjazd. Posłaniec numer siedem doszedł z listem prawie do Hordy, zobaczył czekającą watahę, przestraszył się i zawrócił, „żeby pójść jutro”. Nieotwarty list schowano za drzwiami, o których się nie żartuje.",
  },
};

export interface PlaceEntry {
  id: string;
  name: string;
  text: string;
  /** Where it lies on the map picture (percent of its width and height). */
  at: [number, number];
  /** Winning any of these campaign scenarios opens it. */
  scenarios: string[];
  /** The people whose Relic lies here: winning any game with them opens it too. */
  seat?: FactionId;
}

export const PLACES: PlaceEntry[] = [
  {
    id: 'crown', name: "Kryształowe Drzewo", at: [50.0, 33.0], seat: 'dawn',
    scenarios: ['korona-switu', 'krol-bez-korony', 'rozmowa-na-szczycie', 'pekniecie'],
    text: "Rośnie na samym szczycie Korony Świata, najwyższej góry, która do nikogo nie należy, choć na jej zboczach mieszka kilka ludów. Wyrosło z największego kawałka Iskry. Jego korzenie sięgają pod stepem, pod morzem i pod kopalniami, a gdzie korzeń świeci, tam bije źródło i rośnie trawa.",
  },
  {
    id: 'source', name: "Źródło Wszystkich Rzek", at: [50.0, 41.2],
    scenarios: ['zrodlo-rzek', 'powrot-morza', 'relikt-popiolu'],
    text: "Bije spod korzeni Drzewa, w miejscu, gdzie schodzą się wszystkie korzenie świata. Wypływają z niego cztery rzeki, każda w inną stronę. Każdy lud ma dobry powód, żeby wszystkie cztery płynęły do niego.",
  },
  {
    id: 'circle', name: "Krąg Przysięgi", at: [46.7, 37.5],
    scenarios: ['pusty-stol', 'dziesiec-kamieni', 'cala-piesn', 'ktorzy-nie-przyszli'],
    text: "Dziesięć kamieni przy Źródle, po jednym na każdy lud: liść, kieł, kopyto, młot, fala, płatek śniegu, lampa, płomień, grzyb i dziesiąty znak, torba z listami i skrzydło. Obok stoi Kamienny Stół z dziesięcioma krzesłami. Na blacie wyryto kiedyś słowa. Ktoś bardzo starannie je zeskrobał.",
  },
  {
    id: 'volcano', name: "Wulkan Żaru", at: [18.5, 43.7], seat: 'horde',
    scenarios: ['skrzydla-nad-gorami', 'relikt-popiolu', 'pod-wulkanem'],
    text: "Pod wulkanem leży Żar, Relikt Hordy, a na Żarze śpi Czarny Smok. Horda chodzi obok na palcach. Od trzech lat góra kaszle i popiół spada na pola, więc na palcach chodzi się coraz trudniej.",
  },
  {
    id: 'port', name: "Port Hordy", at: [18.5, 57.7],
    scenarios: ['zboze-z-morza'],
    text: "Jedyne miejsce na zachodnim brzegu, gdzie statek może przybić i odpłynąć cały. Rozładowuje się tu zboże, jeśli dopłynie. Kiedy nie dopływa, cały port stoi na nabrzeżu i patrzy w morze, i nikt nie mówi, że jest głodny.",
  },
  {
    id: 'pass', name: "Przełęcz Szronu", at: [25.1, 22.6],
    scenarios: ['slady-na-sniegu', 'nie-nasza-sprawa'],
    text: "Droga z ziem Hordy na północ, prosto pod bramę Dworu. Brama jest z lodu i ma tysiąc lat. Za nią śnieg skrzypi inaczej: jakby ktoś szedł obok, krok w krok, i nie chciał się przedstawić.",
  },
  {
    id: 'throne', name: "Lodowy Tron", at: [53.7, 13.6], seat: 'frost',
    scenarios: ['tron-z-lodu', 'gosc-ktory-nie-wychodzi'],
    text: "W sali tronowej Dworu stoi tron, na którym nikt nie siada. W oparciu jest wgłębienie wielkości dwóch dłoni, a w nim zasuszony liść. Marzanna każe go codziennie odkurzać i nigdy nie mówi, skąd się wziął.",
  },
  {
    id: 'chapel', name: "Zatoka Gości", at: [66.8, 27.4],
    scenarios: ['ksiega-gosci'],
    text: "Tu zbierali się goście przed drogą na szczyt. Na skale stoi Kaplica z Księgą Gości, przez sto lat zalana morzem po dach. W Księdze są podpisy, odciski kopyt i mokre plamy zamiast imion, a przy jednym pustym wierszu dopisek drobnym, starannym pismem.",
  },
  {
    id: 'lantern', name: "Wielka Latarnia", at: [53.8, 28.8], seat: 'undead',
    scenarios: ['serce-dzwonu', 'lancuch-latarni', 'straz-reliktu', 'latarnia'],
    text: "Stoi na kurhanach i pali się w niej Płomień, Relikt Umarłych. Dopóki się pali, umarli pamiętają swoje imiona. Obok wisi dzwon, który co sto lat bije sam, dziesięć razy. Tej wiosny zabił.",
  },
  {
    id: 'highway', name: "Nocny Gościniec", at: [58.8, 30.5],
    scenarios: ['kamienie-drogi', 'goniec-bez-glowy'],
    text: "Droga z Zatoki Gości na szczyt Korony. Za dnia to zwykłe kamienie w trawie. W noc Zjazdu zapalał je goniec Umarłych, jeden po drugim, w pełnym galopie. Goniec wciąż jeździ. Głowę zostawił gdzieś po drodze.",
  },
  {
    id: 'glacier', name: "Lodowiec nad Świętym Lasem", at: [58.6, 35.6],
    scenarios: ['runy-w-lodzie', 'swiety-las', 'klatwa-runy'],
    text: "Wisi nad gajami Przymierza i latem poi je zimną wodą. W środku jest nisza, gładka i pusta. W lodzie wokół niej zostały odciski bosych stóp sprzed tysiąca lat i kilka liści. Rosną tylko w jednym lesie na świecie.",
  },
  {
    id: 'groves', name: "Gaje młodych Drzew", at: [66.5, 45.3],
    scenarios: ['zwiedly-lisc', 'oblezenie-gaju', 'plonaca-puszcza'],
    text: "W dolinach Przymierza rosną młode kryształowe Drzewa, dzieci tego ze szczytu. Piją z tych samych korzeni, więc chorują razem z nim. Druidzi podlewają je o świcie i liczą liście. Od niedawna nie mówią, ile naliczyli.",
  },
  {
    id: 'forge', name: "Wielka Kuźnia", at: [51.9, 53.8], seat: 'clans',
    scenarios: ['zawalona-sztolnia', 'serce-gory', 'kolos-z-glebin', 'brama-klanu'],
    text: "Serce Góry i Relikt Klanu: ogień, którego nikt nie rozpalił, bo spadł z nieba razem z Iskrą. Kiedy kuźnia pracuje, słychać ją w całym paśmie. Krasnoludy śpią przy tym huku jak dzieci. Budzi je dopiero cisza.",
  },
  {
    id: 'refuge', name: "Ostoja", at: [60.9, 51.5],
    scenarios: ['pozar-stepu', 'ostoja'],
    text: "Dolina między Puszczą a gajami, na starym szlaku Wędrówki. Stado zawsze poiło się tu w drodze na północ. Dziś stoją w niej wozy, garnki i namioty Hordy, a na skraju wypalonej łąki ktoś posadził rzepę.",
  },
  {
    id: 'tavern', name: "Karczma Pod Sową", at: [44.1, 55.8], seat: 'free',
    scenarios: ['zlecenie-pierwsze', 'swieto-swiatel', 'za-barem', 'skrytka', 'wszyscy-naraz'],
    text: "Stoi na Rozstajach, gdzie schodzą się drogi z czterech krain. Ma grube ściany, dwa wyjścia i trzecie, o którym się nie mówi. Za barem są drzwi. Wszyscy wiedzą, że są. Na drzwiach ktoś napisał kiedyś jedno słowo.",
  },
  {
    id: 'rainstone', name: "Kamień Deszczu", at: [50.2, 82.5], seat: 'herds',
    scenarios: ['suchy-wodopoj', 'echo-kopyt'],
    text: "Leży na dnie najstarszego wodopoju na stepie. Kiedy był cały, po tętencie Stada zawsze przychodził deszcz. Od stu lat jest szary i popękany, a dookoła leżą muszle z czasów, gdy woda sięgała po grzbiet tura.",
  },
  {
    id: 'pyramid', name: "Piramida z Lampą", at: [22.8, 78.6], seat: 'sands',
    scenarios: ['ostatni-miraz', 'mapa-studni'],
    text: "Złota, ogromna i najjaśniejsza na całej pustyni. W środku, za siedmioma zasłonami, świeci Lampa, Relikt Cesarstwa. Dworzanie proszą, żeby nie odsuwać zasłon. Bastia odsunęła jedną, bo jej przeszkadzała w drzemce, i nic nikomu nie powiedziała.",
  },
  {
    id: 'dune', name: "Wielka Wydma", at: [36.2, 64.7],
    scenarios: ['licytacja', 'biale-namioty', 'skarbiec-ktory-gryzie'],
    text: "Pod Wielką Wydmą jest targ, na którym kupisz wszystko oprócz odpowiedzi. Sprzedaje się tu przyprawy, dywany i cień na godziny. Od niedawna także wodę, na krople, i kupcy ściszają przy tym głos.",
  },
  {
    id: 'delta', name: "Brody Wielkiej Rzeki", at: [74.9, 81.0],
    scenarios: ['przeprawa', 'brod'],
    text: "Wielka Rzeka wpada tu do morza dziesięcioma ramionami. Dawniej przechodziło się przez nią po piasku, z młodymi i wozami. Potem morze podeszło wyżej i brody zniknęły. Drogę po dnie znają dziś tylko dzieci, bo nikt im nie powiedział, że jej nie ma.",
  },
  {
    id: 'library', name: "Zatopione miasto", at: [81.6, 40.6],
    scenarios: ['zatopione-miasto', 'wydarta-karta'],
    text: "Największe miasto Bractwa, zalane tysiąc lat temu w wojnie o światło. Stoi w nim Wielka Biblioteka. Ryby pływają między półkami i podobno niektóre umieją już czytać. Kiedy morze się cofa, dachy wychodzą z wody i dzwonią na wietrze.",
  },
  {
    id: 'pearl', name: "Perła Matka", at: [87.7, 44.9], seat: 'tides',
    scenarios: ['rafa-w-ogniu', 'powrot-morza', 'morze-pod-straza', 'zlecenie-trzecie'],
    text: "Relikt Bractwa leży w skarbcu z żywej rafy, a wokół niej, w ciepłym piasku, śpią małe trytony. Morze oddycha razem z nią, dwa razy na dobę. Ostatnio wydech jest coraz dłuższy.",
  },
  {
    id: 'giant', name: "Uśpiony olbrzym", at: [62.1, 70.9],
    scenarios: ['piesn-przodkow'],
    text: "Wzgórze na skraju Puszczy, porośnięte mchem, z dwiema jaskiniami, z których wieje ciepłem. Stado, idąc na północ, zawsze mu śpiewało, żeby się nie budził. Nasłuchał się tak długo, że zna całą pieśń na pamięć. Nikt inny już jej nie zna.",
  },
  {
    id: 'brood', name: "Matecznik", at: [72.9, 66.2], seat: 'swarm',
    scenarios: ['matecznik', 'za-duzo-nas', 'pod-korzeniami'],
    text: "Głęboko w grzybni pod Puszczą jest komora, w której Rój trzyma swoje światło i swoje najmłodsze. My ich nie liczymy, mówi Rój. My je pamiętamy. Kiedy w Mateczniku robi się ciemno, najmłodsi zapominają, że są nami.",
  },
];
