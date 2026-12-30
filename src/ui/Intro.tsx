// Intro shown on the first launch: a short slide show with the story only (the rules are taught by the trainings and the manual). Bajdurka the Wildcat tells
// it, as she tells the campaigns and the novel. It asks the questions the campaigns answer (who broke the Spark, why the Dragon struck, what the bell means)
// and must not give the answers away: docs/swiat/UNIWERSUM.md, section 11. The slides themselves are drawn by SlideShow.tsx.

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
export const SLIDES: Array<Slide & { art: string }> = [
  {
    id: 'karczma',
    title: 'Karczma Pod Sową',
    text: ['Siadajcie bliżej ognia. Nazywam się Bajdurka i wszystko, co opowiem, wydarzyło się naprawdę. Z wyjątkiem kawałków, które zmyśliłam, żeby było wiarygodniej.'],
    art: 'ui/kampanie/dlug-poslancow-opening.webp',
    stand: ['ui/cover.jpg'],
  },
  {
    id: 'iskra',
    title: 'Iskra',
    text: ['Na początku było ciemno i zimno, i nic nie rosło. Potem z nieba spadła Iskra i pękła w locie.', 'Kto ją rozbił? Zapytajcie dowolny lud, a wskaże sąsiada.'],
    art: 'intro/iskra.jpg',
    stand: ['ui/cover.jpg'],
  },
  {
    id: 'drzewo',
    title: 'Drzewo i Relikty',
    text: ['Z największego kawałka wyrosło Kryształowe Drzewo. Osiem innych stało się Reliktami, sercami krain, a korzenie Drzewa dotarły do każdego z nich.', 'Gdzie korzeń świeci, tam bije źródło i rośnie trawa.'],
    art: 'intro/01-drzewo.jpg',
    stand: ['ui/cover.jpg'],
  },
  {
    id: 'smok',
    title: 'Noc Czarnego Smoka',
    text: ['Sto lat temu Czarny Smok uderzył w Drzewo i zostawił w pniu ranę, która nigdy się nie zagoiła.', 'Przymierze mówi, że zrobił to z zazdrości. Smok nigdy nie powiedział dlaczego.'],
    art: 'intro/02-noc.jpg',
    stand: ['cards/art/blackDragon.jpg'],
  },
  {
    id: 'dzwon',
    title: 'Dziesięć uderzeń',
    text: ['Tej wiosny dzwon na kurhanach zabił sam, dziesięć razy. Usłyszeli go tylko umarli, ale nie pamiętali już, co to znaczy.', 'A potem wszystko zaczęło gasnąć naraz.'],
    art: 'ui/kampanie/ostatnia-warta-opening.webp',
    stand: ['ui/cover.jpg'],
  },
  {
    id: 'krysztaly',
    title: 'Kryształy Opieki',
    text: ['Chore Drzewo zrzuciło trzy kryształy. Jeden ma Cyklop, drugi Gryf, trzeci Hydra.', 'Nie są źli, po prostu nie oddają tego, co wpadło im w łapy.'],
    art: 'intro/03-straznicy.jpg',
    stand: ['cards/art/cyclops.jpg', 'cards/art/griffin.jpg', 'cards/art/hydra.jpg'],
  },
  {
    id: 'ludy',
    title: 'Dziesięć ludów',
    text: ['Klanowi stygnie Kuźnia. Stadu wyschły rzeki. W Hordzie głodują wilczęta.', 'Na szlak ruszyło dziesięć ludów, a każdy ma swoją rację. I to jest cały kłopot.'],
    art: 'intro/dziesiec-ludow.jpg',
    stand: ['cards/art/goldDragon.jpg', 'cards/art/werewolfLord.jpg'],
  },
  {
    id: 'a-dalej',
    title: 'A dalej?',
    text: ['– A dalej? – pyta ktoś zza beczki z ogórkami.', 'Dalej zależy od tego, po czyjej stronie staniecie.'],
    art: 'intro/06-drzewo-czeka.jpg',
    stand: ['ui/cover.jpg'],
  },
];

export function Intro({ onClose }: { onClose: () => void }) {
  return <SlideShow label="Wprowadzenie" slides={SLIDES} onClose={() => { markSeen(); onClose(); }} />;
}
