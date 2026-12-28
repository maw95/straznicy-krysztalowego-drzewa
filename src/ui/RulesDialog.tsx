// In-game rules reference: summary of the rules, all unit cards, all treasure cards, shortcuts.

import { StatText } from './markers';
import { lazy, Suspense, useContext, useState } from 'react';
import { ErrorBoundary } from './ErrorBoundary';
import { FACTION_NAMES, GUARDIANS, ITEMS, type FactionId, type ItemKind } from '../engine/data';
import { SITE } from '../engine/sites';
import { KINGDOM } from '../engine/kingdom';
import { MINE_NAMES, OBJECT_NAMES, OBJECTS, SIEGE } from '../engine/economy';
import { asset, Frame, Medal, Ribbon, TileFrame } from './common';
import { CloseSeal } from './TreasureButton';
import { RulesArtifacts, RulesSpells } from './RulesCollections';
import { DigitalContext } from './statScale';
import { savedDigital } from './NewGameWizard';
import { TreasureCard } from './TreasureCard';
import { ruleUnitSections } from './rulesUnits';
import { UnitCard } from './UnitCard';

// The manual (both languages, ~130 kB of text) is a file of its own, fetched when its tab is opened.
const ManualView = lazy(() => import('./ManualView').then((m) => ({ default: m.ManualView })));

type Tab = 'rules' | 'manual' | 'units' | 'treasures' | 'artifacts' | 'spells' | 'places' | 'keys';

const TABS: Array<[Tab, string]> = [
  ['rules', 'Podstawowe zasady'],
  ['manual', 'Instrukcja'],
  ['units', 'Jednostki'],
  ['treasures', 'Skarby'],
  ['artifacts', 'Artefakty'],
  ['spells', 'Czary'],
  ['places', 'Lokacje na mapie'],
  ['keys', 'Skróty'],
];

const RULES: Array<[string, string[]]> = [
  ['Wersje i poziomy', [
    'Wersja cyfrowa jest domyślna: jednostki w grafice 2D z animacjami, arena z poziomymi heksami, duże jednostki na dwóch polach. Wersja planszowa to wierna planszówka (figurki 3D, zasady bez zmian).',
    'Siedem poziomów, każdy dodaje coś do poprzedniego: I „Spacer” (krótkie pojedynki dla najmłodszych), II „Przygoda” (zasady z planszówki), III „Wyprawa” (rozwój bohatera, artefakty, obiekty na mapie, neutralni, wybór celu i mapy), IV „Osada” (osady, złoto, rekrutacja), V „Księstwo” (drewno, ruda, Gwiezdny Pył i oblężenia), VI „Królestwo” (czary i drugi bohater), VII „Imperium” (mechaniki i legendarne jednostki frakcji, Relikt). „Własne ustawienia” pozwalają przełączać zasady osobno.',
    'Frakcji jest dziesięć: Przymierze Świtu, Mroczna Horda, Dzikie Stado, Żelazny Klan, Bractwo Przypływu, Królestwo Umarłych, Dwór Wiecznego Szronu, Pustynne Cesarstwo, Rój Puszczy i Wolna Kompania. W celach dla dwóch ról (Kryształy, Przetrwanie) dowolna z nich może ratować Drzewo albo odprawiać rytuał.',
    'Tryby: potyczka (pełna gra na mapie, 1–8 graczy, najwyżej 3 na stronę; Hordę może prowadzić komputer) i arena (jedna bitwa 3 na 3 albo 6 na 6), a do tego kampanie, Ekspedycja (osiem bitew pod rząd) i Trening. Gra lokalna z botami, hot-seat przy jednym ekranie albo online z kontem.',
  ]],
  ['Cel gry', [
    'Kryształy do Drzewa (domyślny): Przymierze Świtu wygrywa, gdy zaniesie do Kryształowego Drzewa wszystkie potrzebne kryształy (2 przy jednym bohaterze, 3 przy dwóch lub trzech). Pokonanie bohaterów Hordy nie wystarczy.',
    'Mroczna Horda wygrywa, gdy minie limit rund (8 / 12 / 18 / 24 i więcej na największych mapach), gdy polegną wszyscy bohaterowie Przymierza albo gdy ukończy rytuał przy Drzewie.',
    'Od poziomu III do wyboru: Punkty kontrolne (kto utrzyma więcej punktów przez kilka rund), Przetrwanie (fale Hordy), Boss (legowisko pośrodku mapy, wygrywa zadający ostatni cios) i Artefakt (kto zaniesie go do swojej bazy).',
    'Od poziomu V: Podbój (kto trzyma wszystkie osady na ziemi wroga). Na poziomie VII: Relikt (kto zbierze Odłamki Pierwotnej Iskry i wzniesie z nich budynek w swojej osadzie).',
  ]],
  ['Runda i ruch', [
    'W każdej rundzie każdy żyjący bohater ma jedną turę: 3 punkty ruchu (rozwój, artefakty i umiejętności mogą je zwiększyć). Teren łatwy kosztuje 1, trudny 2; góry, woda, przepaści, martwy gąszcz i ciernie są nieprzejezdne. Niewykorzystane punkty przepadają.',
    'Na jednym polu stoi najwyżej jeden bohater; wyjątek: we własnej bazie może stać kilku. Wejście na pole odkrywa pola sąsiednie. Skarb z pola trafia do wspólnego ekwipunku frakcji.',
    'Na koniec rundy kryształ na torze rund przesuwa się o jedno pole. Na większych mapach Przymierze zaczyna z kilkoma skarbami.',
    'Przytrzymany prawy przycisk myszy (na telefonie przytrzymanie palca) pokazuje szczegóły pola, jednostki albo skarbu; puszczasz i okno znika.',
  ]],
  ['Kryształy, strażnicy i neutralni', [
    'Kryształów pilnują strażnicy (Cyklop, Gryf, Hydra). Wejście na ich pole (tylko Przymierze) rozpoczyna walkę; zwycięzca podnosi kryształ, a strażnik zostawia skarb.',
    'Na mapie wyprawy stoją też grupy neutralnych: słabi (Kruszyniec, Podkopnik, Orzeł Skalny, Harpia, Szczypiec, Bagienny Pełzacz) i bossowie (Kamienny Golem, Król Burzy, Kraken). Im dalej od baz, tym silniejsza grupa i rzadsza nagroda.',
    'Kryształ oddaje się, wchodząc z nim na pole Drzewa. Jeśli stoi tam bohater Hordy, najpierw trzeba go pokonać. Kryształy poległego bohatera zostają na polu bitwy.',
    'Eliksir Odrodzenia wypity na mapie wskrzesza bohatera na wybranym wolnym polu obok pijącego albo przywraca pomocnika.',
  ]],
  ['Rozwój bohatera (od poziomu III „Wyprawa”)', [
    'Punkty doświadczenia (PD): 3 za pokonanego strażnika, 2 za wygraną walkę z bohaterem, 1 za przegraną, którą bohater przeżył, 1 za skarb, 2 za kapliczkę. Horda dostaje dodatkowo 1 PD na koniec każdej rundy.',
    'Progi poziomów to 3, 7, 12, 18, 26, 38, 56, 84 i 128 PD (poziomy 2–10). Na każdym nowym poziomie bohater wybiera jedną z trzech umiejętności; ta sama wybrana ponownie rośnie o stopień (do III).',
    'Kamienie milowe: na poziomach 3, 6 i 9 ulepsza się zdolność specjalna bohatera (cyfra II, III, IV na jej ikonie). Widać je na Karcie bohatera, którą otwiera kliknięcie portretu.',
    'Artefakty to stałe wyposażenie jednego bohatera, po jednym na miejsce: hełm, broń, zbroja, tarcza, buty, w trzech rzadkościach (zakładka „Artefakty”). Rzadszy sam zastępuje pospolitszy, reszta trafia do plecaka bez limitu miejsc. Kto pokona bohatera, zabiera mu artefakty.',
    'Artefakt leży w skrzyni, wypada ze strażnika albo przechodzi na zwycięzcę walki bohaterów. Artefaktem można się dzielić z sojusznikiem na sąsiednim polu (Karta bohatera, okno plecaka).',
  ]],
  ['Bitwa', [
    'Wejście na pole wrogiego bohatera, strażnika albo neutralnych rozpoczyna bitwę. Kosztuje tyle punktów ruchu, ile koszt terenu tego pola, a po wygranej bohater może iść dalej. Na arenie każda strona wystawia bohatera i dwóch pomocników (w poziomie 1 w wersji planszowej to pojedynek 1 na 1).',
    'Najpierw obie strony ustawiają jednostki w swoich dwóch skrajnych kolumnach (zaczyna atakujący). Co rundę każda jednostka ma jedną aktywację, od najszybszej (przy remisie pierwszy działa broniący się): ruch o tyle pól, ile wynosi Szybkość, i atak.',
    'Cios zadaje tyle obrażeń, ile wynosi Atak. Nie ma kontrataków. Strzelec strzela przez całą arenę, jeśli przeszkoda nie zasłania celu; gdy wróg stoi tuż obok, może atakować tylko jego. Latający przelatują nad przeszkodami.',
    'Zdolności bohaterów i pomocników działają raz na bitwę (Szarża Światła i Zew Krwi zawsze). Zdolności strażników działają przy każdym ataku. Skarbów używa się przed akcją własnej jednostki (ikona „Skarby” w rogu mapy i na arenie).',
    'Bitwa trwa, aż polegną wszystkie jednostki jednej strony. Ocalali odzyskują pełne Życie, polegli pomocnicy odpadają z gry, a poległego bohatera przywraca tylko Eliksir Odrodzenia.',
  ]],
  ['Automat zła', [
    'Komputer prowadzi Hordę tak samo w każdym trybie: wybiera walki, zbiera złoto, rozbudowuje osady i poluje na bohaterów.',
    'Każda jednostka atakuje wroga z najmniejszą liczbą Życia: najpierw spośród tych, których sięga bez ruchu, potem spośród tych, do których dojdzie. Przy remisie wybiera bohatera. Skarby automat zużywa przy pierwszej okazji.',
  ]],
  ['Trudność', [
    'Poziom I (w wersji planszowej „Łatwy”): krótkie pojedynki na planszy, bez zdolności i rytuału, poległego bohatera zastępuje rezerwowy. Na poziomach II–IV wszystkie trudności to pełna gra (arena 3 na 3, zdolności, skarby), a różnią się startem komputera: Łatwy zaczyna słabszy, Normalny jak w zasadach, Trudny (kooperacja) ma o jednego bohatera Hordy więcej i dwa skarby, ale bez posiłków.',
  ]],
  ['Arena', [
    'Jedna bitwa 3 na 3 bez mapy: dwie dowolne frakcje (w wersji planszowej Przymierze kontra Horda), z komputerem albo z drugim graczem. Każdy wybiera bohatera i 2 z 3 pomocników.',
    'Skarby ze wspólnej talii: na zmianę A, B, B, A wybiera się jeden z pokazanych (Horda widzi 4 karty, pozostałe frakcje 3), pozostałe wracają do talii. Każdy ma 2 skarby, ukryte do chwili użycia.',
    'Losowo: kto wybiera pierwszy (A) i na której arenie się walczy. Wygrywa strona, która ostatnia stoi na arenie.',
  ]],
];

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
/** What can lie on the map: name, tile (`tiles/<name>.jpg`, after a "+" what stands on it, as the map draws it: a picture, `crystal`, `used` or the number of a garrison), level of the game (1 Spacer … 7 Imperium) it appears from, what it does. Sorted by level, then in the order of the list. */
const PLACES: Array<[string, string, number, string]> = [
  ['Nieodkryte pole', 'back_dawn', 1, 'Zakryty kafelek z rewersem frakcji, na której ziemi leży. Odkrywasz go, gdy bohater stanie na sąsiednim polu.'],
  ['Kryształowe Drzewo', 'tree_1', 1, 'Cel Przymierza w grze o kryształy: tu oddaje się zebrane kryształy. Horda odprawia przy nim rytuał.'],
  ['Baza', 'baseDawn_1', 1, 'Stąd startują bohaterowie frakcji. W bazie może stać kilku bohaterów naraz; w grze o Artefakt trzeba tu zanieść cel.'],
  ['Kryształ ze strażnikiem', 'lairGriffin_1', 1, 'Kryształu pilnuje strażnik: Cyklop, Gryf albo Hydra. Pokonany zostawia kryształ i skarb.'],
  ['Skarb', 'treasureDawn_1', 1, 'Kto wejdzie na pole, zabiera skarb do wspólnego ekwipunku frakcji. Skarb to jednorazowa karta (zakładka „Skarby”).'],
  ['Punkt kontrolny', 'meadow_2+ikony/mapa/kontrola_none.webp', 3, 'W grze o punkty kontrolne: punkt trzyma ten, czyj bohater stoi na nim na koniec rundy. Środkowy jest wart 2 i co rundę daje 1 PD (od Osady też 1 zł), boczne są warte po 1.'],
  ['Neutralni', 'meadow_1+cards/portraits/shardling.jpg', 3, 'Grupa neutralnych jednostek strzeże pola. Walka z nimi daje PD i nagrodę; im dalej od baz, tym silniejsi.'],
  ['Legowisko Bossa', 'lairHydra_1', 3, 'W grze o Bossa: obie strony mogą go wyzywać, a jego rany zostają między walkami.'],
  ['Łatwy teren', 'forest_1', 1, 'Polana, las, step, równina i most: wejście kosztuje 1 punkt ruchu.'],
  ['Trudny teren', 'swamp_1', 1, 'Wzgórza, rzeka, bagno, jaskinia i ruiny: wejście kosztuje 2 punkty ruchu.'],
  ['Nieprzejezdny teren', 'mountain_1', 1, 'Góry, przepaść, martwy gąszcz, ciernie i głęboka woda: nie da się tu wejść, trzeba je obejść.'],
  ['Artefakt', 'highland_1+ikony/mapa/artefakt.webp', 3, 'W grze o Artefakt: leży na środku mapy, widoczny od początku. Wygrywa ten, kto zaniesie go do własnej bazy. Niosący ma o 1 punkt ruchu mniej, a gdy polegnie, upuszcza Artefakt.'],
  ['Kapliczka', 'obj_shrine', 3, SITE.texts.shrine],
  ['Obóz najemników', 'obj_camp', 3, SITE.texts.camp],
  ['Skrzynia', 'obj_chest', 3, `Pierwszy bohater, który tu stanie, dostaje artefakt (albo skarb, gdy nie ma co założyć). Od poziomu IV wybiera: artefakt albo ${KINGDOM.chestGold} zł.`],
  ['Ognisko', 'highland_1+ikony/mapa/fire.webp', 3, 'Tylko na Wyprawie. Pierwszy bohater, który tu stanie, dostaje 1 PD.'],
  ['Porzucony wóz', 'meadow_2+ikony/mapa/wagon.webp', 3, 'Tylko na Wyprawie. Pierwszy bohater, który tu stanie, znajduje skarb (albo 1 PD, gdy skarbów już zabrakło).'],
  ['Osada', 'osadaDawn_1', 4, `Daje ${KINGDOM.incomeSettlement} zł dochodu na rundę, jest bazą rekrutacji i budynków (koszary, targ, szpital, skarbiec; od poziomu V kuźnia i mury, od VI karczma i wieża maga). Neutralną osadę strzeże grupa neutralnych; zdobytą broni garnizon (do ${SIEGE.garrisonMax} jednostek).`],
  [MINE_NAMES.gold, 'obj_kopalnia', 4, `Daje ${KINGDOM.incomeMine} zł na rundę temu, kto ją trzyma (stoi na niej jego bohater albo osada obok).`],
  ['Chatka', 'obj_chatka', 5, 'Zadanie: przynieś to, o co prosi (złoto, surowce albo artefakt z plecaka), a dostaniesz nagrodę. Każda chatka tylko raz.'],
  [MINE_NAMES.wood, 'obj_tartak', 5, 'Daje drewno co rundę temu, kto ją trzyma.'],
  [MINE_NAMES.ore, 'obj_kopalnia_ruda', 5, 'Daje rudę co rundę temu, kto ją trzyma.'],
  [MINE_NAMES.dust, 'obj_zrodlo_pylu', 5, 'Daje Gwiezdny Pył co rundę temu, kto je trzyma. Pył kosztują legendarne artefakty, nauka czarów i drogie budynki.'],
  [OBJECT_NAMES.mill, 'obj_mlyn', 5, `Daje ${OBJECTS.millGold} zł bohaterowi, który tu wejdzie, a potem miele i znów płaci po ${OBJECTS.millRounds} rundach.`],
  [OBJECT_NAMES.well, 'obj_studnia', 5, 'Raz na rundę daje bohaterowi dodatkowy ruch.'],
  [OBJECT_NAMES.store, 'obj_skladnica', 5, 'Jednorazowy zapas surowców dla tego, kto pierwszy tu stanie.'],
  ['Odłamek Pierwotnej Iskry', 'obj_odlamek', 7, 'Leży na mapie od początku, widoczny dla obu stron. Bohater, który go podniesie, niesie go; komplet Odłamków przy jednym bohaterze w jego osadzie wznosi Ołtarz Iskry.'],
].sort((a, b) => (a[2] as number) - (b[2] as number)) as Array<[string, string, number, string]>;

/** The signs the map draws over a tile, in the same shape as PLACES. */
const SIGNS: typeof PLACES = [
  ['Kryształ bez strażnika', 'meadow_1+crystal', 1, 'Leży tam, gdzie poległ bohater, który go niósł. Podnosi go bohater Przymierza, który wejdzie na to pole.'],
  ['Przygaszone miejsce', 'obj_mlyn+used', 3, 'Szary znaczek u góry pola: miejsce jest już wykorzystane (np. kapliczka) albo chwilowo nieczynne (młyn, który jeszcze miele).'],
  ['Herb frakcji', 'obj_kopalnia+cards/crests/dawn.png', 4, 'Pokazuje, kto trzyma osadę, kopalnię, tartak albo źródło. Bez herbu miejsce jest niczyje.'],
  ['Liczba na osadzie', 'osadaDawn_1+3', 5, 'Tyle jednostek ma garnizon, który broni osady.'],
];

/** The whole tile of a map location, framed as on the map. */
function PlaceTile({ picture }: { picture: string }) {
  const [tile, on] = picture.split('+');
  return (
    <div className="rules-place-tile">
      <img className={`hex-clip ${on === 'used' ? 'dim' : ''}`} src={asset(`tiles/${tile}.jpg`)} alt="" />
      <TileFrame chosen={false} />
      {on === 'crystal' ? <span className="on crystal"><Medal fill="mBlue" glyph="gCrystal" size={36} /></span>
        : on === 'used' ? <span className="on used"><img src={asset('ikony/mapa/mlyn.webp')} alt="" /></span>
        : /^\d+$/.test(on ?? '') ? <span className="on count">{on}</span>
        : on && <img className={`on ${on.includes('/portraits/') ? 'token' : on.includes('kontrola_') ? 'flag' : on.includes('/crests/') ? 'holder' : ''}`} src={asset(on)} alt="" />}
    </div>
  );
}

/** One entry of the map locations: the tile, the name with its level and what it does. */
const placeRow = ([name, img, level, text]: (typeof PLACES)[number]) => (
  <div key={name} className="plate parch" style={{ padding: '10px 16px', display: 'flex', gap: 14, alignItems: 'center' }}>
    <PlaceTile picture={img} />
    <div>
      <div style={{ fontWeight: 800, fontSize: 20 }}>{name}{level > 1 && <span style={{ fontWeight: 600, fontSize: 14, marginLeft: 8, color: '#6B4A22' }}>{`od poziomu ${ROMAN[level]}`}</span>}</div>
      <div style={{ fontSize: 16, lineHeight: 1.35 }}><StatText text={text} /></div>
    </div>
  </div>
);

const KEYS: Array<[string, string]> = [
  ['Strzałki', 'wybierz pole na mapie albo na arenie'],
  ['Enter', 'zrób to, co kliknięcie w wybrane pole'],
  ['Spacja / E', 'zakończ turę (na mapie)'],
  ['Spacja', 'zakończ aktywację (w bitwie)'],
  ['U lub Ctrl+Z', 'cofnij ostatni krok na mapie'],
  ['F', 'przewiń ruchy botów'],
  ['Z', 'włącz zdolność aktywnej jednostki'],
  ['S', 'pokaż skarby w bitwie'],
  ['Ctrl', 'przytrzymany nad jednostką w bitwie: pokazuje, dokąd dojdzie i kogo dosięgnie'],
  ['D', 'dziennik'],
  ['R', 'zasady i karty'],
  ['O', 'opcje'],
  ['Esc', 'zamknij okno'],
];

export function RulesDialog({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('rules');
  /** Treasure cards in the edition being played (the menu: the edition picked last time). */
  const digitalCards = useContext(DigitalContext) || savedDigital();
  // Three cards fill the width of the dialog (min(1080px, 96vw)); on phones they stay readable and wrap.
  const cardW = Math.max(160, Math.min(320, (Math.min(1080, window.innerWidth * 0.96) - 100) / 3));
  // Cards sit at most three to a row.
  const cardRow = { display: 'flex', flexWrap: 'wrap', gap: 14, justifyContent: 'center', margin: '0 auto' } as const;
  return (
    <Frame paper className={`rules-frame ${tab === 'manual' ? 'rules-manual' : ''}`} style={{ width: 'min(1080px, 96vw)', height: '86vh' }} innerStyle={{ padding: '18px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Ribbon style={{ width: 'min(420px, 100%)', alignSelf: 'center' }}>Zasady i karty</Ribbon>
      <div className="rules-tabs" style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
        {TABS.map(([id, label]) => (
          <button key={id} className={`btn plate parch ${tab === id ? 'on' : ''}`} style={{ padding: '4px 16px', fontSize: 17 }} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>
      <div key={tab} className="scroll" style={{ flex: 1, minHeight: 0 }}>
        {tab === 'rules' && (
          <div style={{ maxWidth: 760, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {RULES.map(([title, lines]) => (
              <div key={title} className="plate parch" style={{ padding: '12px 18px' }}>
                <div style={{ fontWeight: 800, fontSize: 21, marginBottom: 6 }}>{title}</div>
                {lines.map((l) => (
                  <p key={l} style={{ margin: '0 0 6px', fontSize: 17, lineHeight: 1.35 }}>
                    <StatText text={l} />
                  </p>
                ))}
              </div>
            ))}
          </div>
        )}
        {tab === 'manual' && (
          <ErrorBoundary>
            <Suspense fallback={null}>
              <ManualView />
            </Suspense>
          </ErrorBoundary>
        )}
        {tab === 'units' && (
          <>
            {ruleUnitSections().map(({ id, units }) => (
              <div key={id} style={{ marginBottom: 18 }} data-rules-faction={id}>
                <div className="lbl" style={{ textAlign: 'center', margin: '4px 0 10px' }}>{id === 'neutral' ? 'Neutralni' : FACTION_NAMES[id as FactionId]}</div>
                <div style={{ ...cardRow, maxWidth: cardW * 3 + 28 }}>
                  {units.map((u) => (
                    <UnitCard key={u} unitId={u} width={cardW} />
                  ))}
                </div>
              </div>
            ))}
            {/* The board edition: a hero alone fights a guardian by its duel card. */}
            {!digitalCards && (
              <div style={{ marginBottom: 18 }} data-rules-duels>
                <div className="lbl" style={{ textAlign: 'center', margin: '4px 0 10px' }}>Strażnicy w pojedynku na planszy (karty z błękitnym rewersem)</div>
                <div style={{ ...cardRow, maxWidth: cardW * 3 + 28 }}>
                  {GUARDIANS.map((u) => (
                    <UnitCard key={u} unitId={u} width={cardW} duel />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
        {tab === 'treasures' && (
          <DigitalContext.Provider value={digitalCards}>
            <div style={{ ...cardRow, maxWidth: cardW * 3 + 28 }}>
              {(Object.keys(ITEMS) as ItemKind[]).map((k) => (
                <TreasureCard key={k} kind={k} width={cardW} />
              ))}
            </div>
          </DigitalContext.Provider>
        )}
        {tab === 'artifacts' && <RulesArtifacts />}
        {tab === 'spells' && <RulesSpells />}
        {tab === 'places' && (
          <div style={{ maxWidth: 760, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 10 }} data-rules-places>
            {PLACES.map(placeRow)}
            <h3 className="rules-heading">Znaczniki na polach</h3>
            {SIGNS.map(placeRow)}
          </div>
        )}
        {tab === 'keys' && (
          <div className="plate parch" style={{ maxWidth: 520, margin: '0 auto', padding: '12px 18px', display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 18px', fontSize: 17 }}>
            {KEYS.map(([k, d]) => (
              <div key={k} style={{ display: 'contents' }}>
                <b>{k}</b>
                <span>{d}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <CloseSeal onClose={onClose} />
    </Frame>
  );
}
