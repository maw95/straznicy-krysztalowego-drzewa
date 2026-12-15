// Intro shown on the first launch: a short slide show with the story only (the rules are taught by the trainings and the manual). Each slide's art is public/assets/intro/<id>.jpg; until that file
// exists the slide shows stand-in art that is already in the game. The slides themselves are drawn by SlideShow.tsx.

import { SlideShow, type Slide } from './SlideShow';

const KEY = 'skd-intro';

export function introSeen(): boolean {
  try {
    return localStorage.getItem(KEY) === 'seen';
  } catch {
    return true; // no storage: don't replay the intro on every visit
  }
}

function markSeen() {
  try {
    localStorage.setItem(KEY, 'seen');
  } catch {
    // storage unavailable
  }
}

/** The slide pictures hold no text, so both languages share them. */
export const slideArt = (id: string) => `intro/${id}.jpg`;

export const SLIDES: Slide[] = [
  {
    id: '01-drzewo',
    title: 'Kryształowe Drzewo',
    text: [
      'Dawno temu, zanim pierwsze rzeki odnalazły drogę do morza, pękła Pierwotna Iskra. Z jej największego okruchu wyrosło na szczycie świata Kryształowe Drzewo.',
      'Jego liście z czystego kryształu chwytały światło gwiazd i rozpraszały je po całej krainie. Dzięki niemu ziemia była żyzna, wody czyste, a każde stworzenie miało swoje miejsce.',
    ],
    stand: ['ui/cover.jpg'],
    pan: ['scale(1.18) translate(0, 4%)', 'scale(1.04) translate(0, -2%)'],
    focus: 'center 30%',
  },
  {
    id: '02-noc',
    title: 'Noc Utraconego Blasku',
    text: [
      'Sto lat temu, w środku nocy, nadleciał Czarny Smok i z całej siły uderzył w pień. Przymierze opowiada, że zrobił to z zazdrości. Smok nigdy nie powiedział dlaczego.',
      'W pniu zostało pęknięcie, a tej wiosny trzy Kryształy Opieki wypadły spomiędzy gałęzi i potoczyły się w świat. Liście gasną, a rzeki mętnieją.',
    ],
    stand: ['cards/art/blackDragon.jpg'],
    pan: ['scale(1.05) translate(-2%, 0)', 'scale(1.16) translate(2%, 1%)'],
    focus: 'center 25%',
  },
  {
    id: '03-straznicy',
    title: 'Strażnicy kryształów',
    text: [
      'Pierwszy kryształ trafił do jaskini chciwego Cyklopa. Drugi porwał Gryf do gniazda pełnego błyskotek. Trzeci zatonął w ruinach, których pilnuje wielogłowa Hydra.',
      'Strażnicy nie są ani dobrzy, ani źli — po prostu nie oddają tego, co wpadło im w łapy.',
    ],
    stand: ['cards/art/cyclops.jpg', 'cards/art/griffin.jpg', 'cards/art/hydra.jpg'],
    pan: ['scale(1.02)', 'scale(1.1)'],
    focus: 'center 25%',
  },
  {
    id: '04-przymierze-horda',
    title: 'Świt i Cień',
    text: [
      'Pierwsze ruszyło Przymierze Świtu: Złoty Smok, Król Jednorożców i Prastary Niedźwiedź. Chcą odnaleźć kryształy i oddać je Drzewu, zanim jego blask zgaśnie na zawsze.',
      'Za nimi z popiołów wyszła Mroczna Horda: wilkołaki, ogry i gobliny. Przymierze mówi, że chce ukraść światło Drzewa. Horda mówi, że jej wilczęta marzną i głodują.',
    ],
    stand: ['cards/art/goldDragon.jpg', 'cards/art/werewolfLord.jpg'],
    pan: ['scale(1.03)', 'scale(1.12)'],
    focus: 'center 25%',
  },
  {
    id: '05-ludy',
    title: 'Przebudzone ludy',
    text: [
      'Gasnące Drzewo poczuły też inne ludy. Dzikie Stado zeszło ze stepów, bo wysychają jego wodopoje. Żelazny Klan wyszedł z gór, gdy zaczęła stygnąć jego Wielka Kuźnia.',
      'Z przypływem na brzeg wyszło Bractwo Przypływu, bo bledną rafy. Każdy lud ma własny powód, żeby szukać kryształów, i własne zdanie o tym, komu powinny przypaść.',
    ],
    stand: ['cards/art/greatAurochs.jpg', 'cards/art/ironThane.jpg', 'cards/art/tritonKing.jpg'],
    pan: ['scale(1.02)', 'scale(1.1)'],
    focus: 'center 25%',
  },
  {
    id: '06-drzewo-czeka',
    title: 'Drzewo czeka',
    text: [
      'Kryształy wciąż leżą w legowiskach strażników, a ścieżki do nich za każdym razem wiodą inaczej. Kto pierwszy dotrze z nimi do Drzewa, ten zdecyduje o losie krainy.',
      'Wybierz stronę. Drzewo czeka.',
    ],
    stand: ['ui/cover.jpg'],
    pan: ['scale(1.04) translate(3%, 0)', 'scale(1.04) translate(-3%, 0)'],
    focus: 'center 40%',
  },
];

export function Intro({ onClose }: { onClose: () => void }) {
  return <SlideShow label="Wprowadzenie" slides={SLIDES.map((s) => ({ ...s, art: slideArt(s.id) }))} onClose={() => { markSeen(); onClose(); }} />;
}
