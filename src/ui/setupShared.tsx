// Pieces of the game setup shared by the local setup screen and the online room: level names and hints,
import type { ReactNode } from 'react';
// explanations, the faction tint of a seat, labelled rows, the option buttons and the heroes of a fresh table.

import { FACTION_HEROES, FAMILY, FACTION_NAMES, heroPool, MAP_VARIANTS, UNITS, type FactionId, type TeamId, type MapSize } from '../engine/data';
import { FACTION_PACKS, PACK_IDS, PLAYABLE_IDS } from '../engine/factions';
import { HERO_LORE } from '../content/heroLore';
import { SUPPORT_LORE } from '../content/supportLore';
import { asset, FACTION_RING, GameButton, Modal, Portrait, portrait, Ribbon } from './common';
import { hoverCard } from './hover';
import { details } from './details';
import { UnitCard } from './UnitCard';
import { StatText } from './markers';
import type { BotLevel, Level, MapShape, Mode, ObjectiveId, PlayerHelp, SeatSetup } from '../engine/types';
import { BOT_LEVEL_NAMES, BOT_LEVELS } from '../engine/types';

/** Class of an option button; the chosen one is lit. */
export const choice = (active: boolean) => `btn plate parch ${active ? 'on' : ''}`;
/** A small option button (mode, map, level, rules); the chosen one is lit. */
export const chip = (active: boolean) => `${choice(active)} chip`;

/**
 * Factions and heroes of a fresh table, the same locally and online: the arena pits the first hero of each side,
 * coop seats the Przymierze heroes in turn, and rivalry alternates the sides (Przymierze first).
 */
export const defaultHeroes = (mode: Mode, count: number): Array<{ faction: 'dawn' | 'horde'; heroId: string }> =>
  mode === 'arena'
    ? [
        { faction: 'dawn', heroId: FACTION_HEROES.dawn[0] },
        { faction: 'horde', heroId: FACTION_HEROES.horde[0] },
      ]
    : Array.from({ length: count }, (_, i) => {
        const faction = mode === 'coop' || i % 2 === 0 ? ('dawn' as const) : ('horde' as const);
        return { faction, heroId: heroPool(faction, count)[mode === 'coop' ? i % FACTION_HEROES.dawn.length : Math.floor(i / 2)] };
      });

/** The board edition keeps the printed levels: its "Łatwy" is level 0 (duels on the board). */
export const BOARD_LEVELS: Array<[Level | 'custom', string]> = [
  ['zero', 'Łatwy'],
  ['normal', 'Normalny'],
  ['hard', 'Trudny'],
  ['custom', 'Własny'],
];

/** The digital game's levels (the arena and coop; the Potyczka has DifficultyPicker). */
export const LEVELS: Array<[Level | 'custom', string]> = [...BOT_LEVELS.map((l): [Level, string] => [l, BOT_LEVEL_NAMES[l]]), ['custom', 'Własny']];

export const LEVEL_HINT: Record<Level | 'custom', string> = {
  zero: 'Krótkie pojedynki na planszy, bez zdolności, bez kości i bez rytuału, a poległego bohatera zastępuje rezerwowy — zasady do ogarnięcia w kilka minut.',
  kids: 'Te same zasady co w Równym boju, ale komputer zaczyna słabszy: mniej skarbów i słabsza Horda. Dobry na pierwsze partie.',
  normal: 'Pełna gra: bitwy 3 na 3 na arenie, zdolności i skarby.',
  hard: 'Pełna gra, a automat zła ma o jednego bohatera więcej (co najmniej trzech) i 2 losowe skarby na start, ale nie dostaje posiłków. Wyzwanie dla dorosłych.',
  veryHard: 'Jak Wyzwanie, a komputer ma jeszcze przewagę: 2 skarby więcej na start, dodatkowe surowce (drewno, ruda, Pył), 2 artefakty dla głównego bohatera i większe dochody. Dla najlepszych.',
  hell: 'Jak Udręka, ale przewaga komputera jest jeszcze większa: 3 skarby więcej na start, więcej surowców, 3 artefakty dla głównego bohatera i podwójne dochody. Tylko dla mistrzów.',
  custom: 'Wybierz sam: rodzaj bitew, ułatwienia i utrudnienia, które można dowolnie łączyć.',
};

export const ARENA_HINT = 'Jedna bitwa. Szybka (3 na 3): bohater, dwóch pomocników i 2 skarby ze wspólnej talii. Pełna (6 na 6): bohater, pięciu pomocników z puli ośmiu, artefakt i dwa czary. Ok. 5–15 minut.';

export const ARENA_LEVEL_TIPS: Record<Level, string> = {
  zero: 'Komputer wybiera pomocników i skarby na chybił trafił.',
  kids: 'Komputer wybiera pomocników i skarby na chybił trafił (w pełnej arenie 6 na 6 ma jeden dodatkowy artefakt).',
  normal: 'Komputer wybiera rozsądnie, ale nie zawsze najlepszy skarb.',
  hard: 'Komputer zawsze bierze najmocniejszych pomocników i najlepsze skarby (w pełnej arenie 6 na 6 ma jeszcze +1 many).',
  veryHard: 'Komputer gra bez błędów. W szybkiej arenie dobiera o jeden skarb więcej, a w pełnej 6 na 6 jego bohater ma więcej many, jeden czar więcej i dwa dodatkowe artefakty.',
  hell: 'Komputer gra bez błędów i ma największą przewagę. W szybkiej arenie dobiera o dwa skarby więcej, a w pełnej 6 na 6 jego bohater ma dużo więcej many, trzy czary więcej i pięć dodatkowych artefaktów, a ty wystawiasz o jednego pomocnika mniej.',
};

/** Explanations shown when hovering the setup buttons. */
export const TIPS = {
  arenaMode: 'Szybka bitwa bez mapy: dwie dowolne frakcje, z komputerem albo z drugim graczem. Bohater, dwóch pomocników i 2 skarby dobierane na zmianę ze wspólnej talii (w pełnej arenie 6 na 6: pięciu pomocników, artefakt i czary).',
  coop: 'Wszyscy gracie razem Przymierzem Świtu, a Hordę prowadzi automat według prostych zasad. Dobry wybór na pierwsze partie i do gry z dziećmi.',
  skirmish: 'Pełna gra na mapie, w której sam wybierasz poziom, mapę, cel, frakcje i graczy. Grasz przeciw komputerowi albo przeciw znajomym, możecie też grać razem w jednej frakcji.',
  pvp: 'Jedni prowadzą Przymierze Świtu, drudzy Mroczną Hordę (najwyżej 3 graczy na stronę, razem do 6). Przymierze zbiera kryształy dla Drzewa, Horda poluje na jego bohaterów albo odprawia rytuał.',
  arena: 'Bitwa przenosi się na osobną planszę areny: każda strona wystawia bohatera i dwóch pomocników, jednostki chodzą, strzelają i używają zdolności. Ok. 5–10 minut na bitwę.',
  board: 'Szybki pojedynek bez ruchu: walczą tylko dwaj bohaterowie (albo bohater ze strażnikiem, który ma wtedy mniej Życia) i na zmianę zadają ciosy. Ok. 1–2 minut.',
  dice: 'Do każdego ciosu dolicza się rzut kością −1 / 0 / +1. Więcej losowości: słabszy czasem wygra, silniejszy czasem chybi.',
  digital: 'Wersja cyfrowa: jednostki w nowej grafice 2D z animacjami, arena z poziomymi heksami, duże jednostki na dwóch polach, trupy zostają na planszy, ruch bez ataku kończy turę. Mapa świata zostaje z figurkami 3D. Wersja planszowa to wierna planszówka.',
  extraHero: 'Automat zła prowadzi o jednego bohatera więcej niż gracze. Trudniej, ale wciąż do wygrania.',
};

export const LEVEL_TIPS: Record<Level | 'custom', string> = {
  kids: 'Pełna gra jak w Równym boju (arena, zdolności, skarby), ale komputer ma łatwiej przegrać: zaczyna z mniejszą liczbą skarbów, a Horda jest słabsza. Dla początkujących i rodzin.',
  zero: 'Dla najmłodszych (od 5 lat): bitwy to szybkie pojedynki bohaterów na planszy, bez zdolności i bez kości — wystarczy porównać liczby na kartach. Nie ma rytuału, a gdy bohater polegnie, gracz bierze rezerwowego.',
  normal: 'Pełna gra: bitwy 3 na 3 na osobnej arenie, zdolności jednostek i skarby. Obrażenia zawsze równe Atakowi.',
  hard: 'Pełna gra, a automat zła dostaje jednego bohatera więcej (co najmniej trzech) i 2 losowe skarby na start, ale nie dostaje posiłków. Wyzwanie dla dorosłych.',
  veryHard: 'Jak Wyzwanie, a komputer ma jeszcze przewagę: 2 skarby więcej na start, dodatkowe surowce (drewno, ruda, Pył), 2 artefakty dla głównego bohatera i większe dochody. Dla najlepszych.',
  hell: 'Jak Udręka, ale przewaga komputera jest jeszcze większa: 3 skarby więcej na start, więcej surowców, 3 artefakty dla głównego bohatera i podwójne dochody. Tylko dla mistrzów.',
  custom: 'Sami składacie zasady: rodzaj bitew, ułatwienia i utrudnienia — wszystko można łączyć.',
};

/** The digital game has no automaton (the Horde is an ordinary bot), so its two hardest levels read differently from the board edition's. */
export const DIGITAL_LEVEL_TIPS: Partial<Record<Level | 'custom', string>> = {
  hard: 'Pełna gra, a komputer dostaje 2 losowe skarby na start. Wyzwanie dla dorosłych.',
  veryHard: 'Jak Wyzwanie, a komputer ma jeszcze przewagę: 2 skarby więcej na start, dodatkowe surowce (drewno, ruda, Pył), 2 artefakty dla głównego bohatera i większe dochody. Dla najlepszych.',
  hell: 'Jak Udręka, ale przewaga komputera jest jeszcze większa: 3 skarby więcej na start, więcej surowców, 3 artefakty dla głównego bohatera i podwójne dochody. Tylko dla mistrzów.',
};

/** The difficulty of a table's bots: its own field, or the first bot's (tables saved before 27.12.2026, an older server). */
export const tableBotLevel = (t: { botLevel?: BotLevel; seats: ReadonlyArray<{ botLevel?: BotLevel }> }): BotLevel => t.botLevel ?? t.seats.find((s) => s.botLevel)?.botLevel ?? 'normal';

/** What each difficulty of the digital Potyczka means. The plain word (łatwy, trudny) comes first, so the name alone never has to explain itself. */
export const BOT_LEVEL_TIPS: Record<BotLevel, string> = {
  kids: 'Łatwy: komputer często się myli, zbacza z drogi, uderza w słabszy cel, mija skarby. Dobry na pierwsze partie.',
  normal: 'Normalny: komputer gra porządnie, ale od czasu do czasu popełni błąd.',
  hard: 'Trudny: komputer prawie się nie myli.',
  veryHard: 'Bardzo trudny: komputer prawie się nie myli i ma przewagę: 2 skarby więcej na start, dodatkowe surowce, 2 artefakty dla bohatera i o połowę większe dochody.',
  hell: 'Skrajnie trudny: komputer nie popełnia błędów i ma ogromną przewagę: 3 skarby więcej na start (6 na poziomach bez osad), jeszcze więcej surowców, 3 artefakty dla bohatera i podwójne dochody.',
};

/** The two columns of the goals where the sides have different tasks: what each side does (the Przymierze column first). */
export const ROLE_NAMES: Record<'crystals' | 'survival', Record<'dawn' | 'horde', string>> = {
  crystals: { dawn: 'Ratują Drzewo', horde: 'Odprawiają rytuał' },
  survival: { dawn: 'Obrońcy', horde: 'Napastnicy' },
};

/** Approximate time at the table with one hero per side (simulated game length). */
const MAP_TIME: Record<MapSize, string> = { short: '20–45', medium: '25–55', long: '30–65', veryLong: '35–70', huge: '45–90', giant: '55–110', colossal: '70–140' };

export function mapTip(m: MapSize): string {
  const v = MAP_VARIANTS[m];
  const st = v.startTreasures;
  const start = st ? ` · skarby Przymierza na start: ${st.resurrections + st.others} (w Potyczce dwóch stron tylko w celach Kryształy i Przetrwanie)` : '';
  return `${v.rows} rzędów (${(v.rows * (v.rows + 1)) / 2} pól) · kryształy do zebrania: 2 przy jednym bohaterze Przymierza, 3 przy dwóch · skarby: ${v.resurrections} × Eliksir Odrodzenia + ${v.otherTreasures} inne${start} · limit ${v.roundLimit} rund · ok. ${MAP_TIME[m]} minut przy stole.`;
}

/** A button with an explanation under the right mouse button (a long press on a phone). */
export function Tip({ text, children }: { text: string; children: React.ReactNode }) {
  return <span className="tip" title={text}>{children}</span>;
}

/** Seat background tinted by faction (seats) or side (the online table): green for Przymierze, burgundy for Horda, and amber and violet for the next two factions; the colours of SIDE_RING. */
export const SEAT_TINT: Record<TeamId | FactionId | 'random', string> = {
  // A faction left to chance: sapphire blue, a colour no faction has.
  random: 'linear-gradient(100deg, rgba(52, 88, 176, 0.62), rgba(20, 34, 84, 0.58))',
  dawn: 'linear-gradient(100deg, rgba(36, 112, 64, 0.62), rgba(14, 50, 30, 0.55))',
  horde: 'linear-gradient(100deg, rgba(128, 22, 34, 0.62), rgba(52, 8, 14, 0.58))',
  third: 'linear-gradient(100deg, rgba(150, 104, 18, 0.62), rgba(62, 42, 6, 0.58))',
  fourth: 'linear-gradient(100deg, rgba(92, 52, 138, 0.62), rgba(38, 20, 62, 0.58))',
  // Dzikie Stado: leather brown.
  herds: 'linear-gradient(100deg, rgba(122, 74, 40, 0.68), rgba(54, 32, 18, 0.62))',
  // Żelazny Klan: steel and brass.
  clans: 'linear-gradient(100deg, rgba(98, 108, 124, 0.62), rgba(38, 43, 53, 0.6))',
  // Królestwo Umarłych: graphite, nearly black.
  undead: 'linear-gradient(100deg, rgba(62, 38, 106, 0.78), rgba(21, 12, 38, 0.74))',
  // Dwór Wiecznego Szronu: pearl white and ice (the UI may be pale blue, the figures may not).
  frost: 'linear-gradient(100deg, rgba(160, 196, 220, 0.62), rgba(58, 80, 96, 0.58))',
  // Wolna Kompania: rusty orange and leather.
  free: 'linear-gradient(100deg, rgba(150, 40, 72, 0.62), rgba(70, 16, 34, 0.58))',
  // Pustynne Cesarstwo: bright gold (warmer here: over the teal stone a yellow turns olive, the colour of Roj).
  sands: 'linear-gradient(100deg, rgba(222, 152, 22, 0.78), rgba(118, 74, 8, 0.72))',
  // Rój Puszczy: umbra and moss with a glow of fireflies.
  swarm: 'linear-gradient(100deg, rgba(150, 132, 62, 0.62), rgba(70, 52, 34, 0.58))',
  // Bractwo Przypływu: sea green, jade and pearl (no blue in the figures).
  tides: 'linear-gradient(100deg, rgba(72, 140, 118, 0.62), rgba(30, 64, 56, 0.58))',
};


/**
 * One layout rule for every section of the setup screens: a big centred title (`.section-title`) and under it the choices in a centred,
 * wrapping line (`.section-choices`). `Row` is the same thing under its old name (it used to put a small label beside the buttons, which
 * overlapped the next section when the buttons wrapped).
 */
export function CentredChoice({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="section">
      <div className="section-title">{label}</div>
      <div className="section-choices">{children}</div>
    </div>
  );
}
export const Row = CentredChoice;

/** Which cells (col, row of a 9×9 hex grid) a map shape fills; the pictures of the shape buttons. */
const SHAPE_FILL: Record<string, (c: number, r: number) => boolean> = {
  triangle: (c, r) => Math.abs(c - 4) <= r / 2 + 0.3,
  rectangle: () => true,
  ring: (c, r) => Math.hypot(c - 4, (r - 4) * 0.9) > 1.7 && Math.hypot(c - 4, (r - 4) * 0.9) < 4.6,
  islands: (c, r) => [[1.5, 1.5], [6.5, 2.2], [3.5, 6.8], [7, 6.5]].some(([x, y]) => Math.hypot(c - x, (r - y) * 0.9) < 1.9),
};

/** A map shape drawn from hexes. */
export function ShapeIcon({ shape, width = 64 }: { shape: string; width?: number }) {
  const fill = SHAPE_FILL[shape] ?? SHAPE_FILL.rectangle;
  const R = 6;
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    if (!fill(c, r)) continue;
    const x = (c + (r % 2 ? 0.5 : 0)) * Math.sqrt(3) * R + R;
    const y = r * 1.5 * R + R;
    const pts = [0, 1, 2, 3, 4, 5].map((i) => `${(x + R * 0.92 * Math.cos(Math.PI / 6 + (i * Math.PI) / 3)).toFixed(1)},${(y + R * 0.92 * Math.sin(Math.PI / 6 + (i * Math.PI) / 3)).toFixed(1)}`).join(' ');
    cells.push(<polygon key={`${c}-${r}`} points={pts} fill="#6FB07A" stroke="#1E3A24" strokeWidth={0.8} />);
  }
  const w = 9.5 * Math.sqrt(3) * R + R;
  const h = 8 * 1.5 * R + 2 * R;
  return <svg width={width} height={(width * h) / w} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">{cells}</svg>;
}

/** A two-line size button: a big letter code over the name (the codes live with the sizes in data.ts). */
export { SIZE_CODES } from '../engine/data';

export const SHAPE_NAMES: Record<MapShape, string> = { triangle: 'Trójkąt', rectangle: 'Prostokąt', ring: 'Pierścień', islands: 'Wyspy', custom: 'Własna mapa' };
export const SHAPE_TIPS: Record<MapShape, string> = {
  triangle: 'Mapa z planszówki: trójkąt, Drzewo na szczycie, bazy w dolnych rogach.',
  rectangle: 'Prostokąt: bazy pośrodku krótszych boków, Drzewo w środku mapy.',
  ring: 'Pierścień wokół jeziora: Drzewo i obie bazy na rogach, do każdego dwie drogi.',
  islands: 'Trzy wyspy rozdzielone wodą: bazy po bokach, Drzewo na środkowej wyspie, dojście po mostach.',
  custom: 'Gotowa, ręcznie narysowana mapa (wybierz ją obok).',
};

/**
 * The factions the screens offer in a game open to all of them: the finished ones. The development build with `?allFactions=1` offers every faction
 * (browser checks of the unfinished ones).
 */
export const openFactions = (): readonly FactionId[] => (import.meta.env.DEV && new URLSearchParams(window.location.search).get('allFactions') === '1' ? PACK_IDS : PLAYABLE_IDS);

/** A seat on the setup screen: what the engine reads, plus the two things left to chance until the game starts. */
export type SeatDraft = SeatSetup & { randomRace?: boolean; randomHero?: boolean };

/**
 * The seats as the game takes them: every "random faction" and "random hero" seat gets its draw. A random faction always comes with a random hero (the
 * heroes belong to a faction). The draw is repeated until the table is a legal one: heroes differ, a faction has at most three seats, and a rivalry has
 * at least two factions.
 */
export function resolveRandomSeats(
  seats: readonly SeatDraft[],
  o: { offered: readonly FactionId[]; heroesOf: (race: FactionId) => string[]; twoFactions: boolean; rnd?: () => number; /** The most factions at the table (a ready map has two bases). */ maxFactions?: number },
): SeatSetup[] {
  const rnd = o.rnd ?? Math.random;
  const pick = <T,>(a: readonly T[]): T => a[Math.floor(rnd() * a.length)];
  const clean = ({ randomRace: _r, randomHero: _h, ...s }: SeatDraft): SeatSetup => s;
  const drawn = (s: SeatDraft) => Boolean(s.randomRace || s.randomHero);
  if (!seats.some(drawn)) return seats.map(clean);
  const raceOf = (s: SeatSetup) => (s.race ?? s.faction) as FactionId;
  for (let attempt = 0; attempt < 400; attempt++) {
    // With four factions already seated, a seat left to chance joins one of them (a table has at most four).
    const fixed = [...new Set(seats.filter((s) => !s.randomRace).map((s) => (s.race ?? s.faction) as FactionId))];
    const most = o.maxFactions ?? 4;
    const out = seats.map((s) => (s.randomRace ? { ...clean(s), race: pick(fixed.length >= most ? fixed : o.offered) } : clean(s)));
    const taken = new Set(out.filter((_, i) => !drawn(seats[i])).map((s) => s.heroId));
    let ok = true;
    out.forEach((s, i) => {
      if (!ok || !drawn(seats[i])) return;
      const free = o.heroesOf(raceOf(s)).filter((h) => !taken.has(h));
      if (!free.length) { ok = false; return; }
      s.heroId = pick(free);
      taken.add(s.heroId);
    });
    if (!ok) continue;
    const races = out.map(raceOf);
    if (o.twoFactions && new Set(races).size < 2) continue;
    if (races.some((r) => races.filter((x) => x === r).length > 3) || new Set(races).size > most) continue;
    return out;
  }
  return seats.map(clean);
}

/**
 * The goals with two roles: a side left to chance gets one faction for all its seats, never the other side's; its heroes are left to the draw of
 * `resolveRandomSeats`.
 */
export function drawRoles(seats: readonly SeatDraft[], offered: readonly FactionId[], rnd: () => number = Math.random): SeatDraft[] {
  const sideOf = (s: SeatDraft) => (s.faction === 'horde' ? 'horde' : 'dawn');
  const race: Partial<Record<'dawn' | 'horde', FactionId>> = {};
  for (const s of seats) if (!s.randomRace) race[sideOf(s)] = (s.race ?? s.faction) as FactionId;
  for (const side of ['dawn', 'horde'] as const) {
    if (race[side]) continue;
    const free = offered.filter((f) => f !== race[side === 'dawn' ? 'horde' : 'dawn']);
    race[side] = free[Math.floor(rnd() * free.length)];
  }
  return seats.map((s) => (s.randomRace ? { ...s, race: race[sideOf(s)], randomRace: false, randomHero: true } : s));
}

/** The "random" choice of a faction or a hero: an ornate golden question mark. */
export function RandomIcon({ size }: { size?: number }) {
  return <img src={asset('ui/losowy.webp')} alt="" className="random-mark" style={size ? { width: size, height: size } : undefined} />;
}

/** The choice of a hero, the same size as the crests above it: square portraits with the names; the question mark leaves it to chance. */
export function HeroPicks({ heroes, chosen, race, isTaken, disabled = false, onPick, onRandom, onLook, tip, ...data }: {
  heroes: readonly string[]; chosen: string; race: FactionId; isTaken: (id: string) => boolean; disabled?: boolean;
  onPick: (id: string) => void; onRandom?: () => void; onLook?: (id: string) => void; tip?: string; [data: `data-${string}`]: string | number;
}) {
  return (
    <div className="faction-picks hero-picks" role="group" aria-label="Bohater" {...data}>
      {onRandom && (
        <button className={`faction-pick ${chosen === 'random' ? 'on' : ''}`} aria-label="Losowy bohater" aria-pressed={chosen === 'random'} data-hero="random" title={tip} onClick={onRandom}>
          <RandomIcon />
          <span>Losowy</span>
        </button>
      )}
      {heroes.map((h) => (
        <button key={h} className={`faction-pick ${chosen === h ? 'on' : ''}`} aria-label={`Bohater: ${UNITS[h].name}`} aria-pressed={chosen === h} data-hero={h} disabled={disabled || isTaken(h)} title={isTaken(h) ? 'Tego bohatera ma już inny gracz' : undefined} {...hoverCard(h)} onMouseEnter={() => onLook?.(h)} onClick={() => onPick(h)}>
          <img className="unit-square" src={portrait(h)} alt="" style={{ ['--ring' as string]: FACTION_RING[race] }} />
          <span>{UNITS[h].name}</span>
        </button>
      ))}
    </div>
  );
}

/** The helps a player may tick, with what each one does. */
export const HELPS: Array<{ id: PlayerHelp; name: string; text: string }> = [
  { id: 'strong', name: 'Więcej życia i ruchu', text: `Bohater ma w bitwie o ${FAMILY.extraHp} Życia więcej, a na mapie o ${FAMILY.extraMove} punkt ruchu więcej.` },
  { id: 'hints', name: 'Podpowiedzi', text: 'W turze gracza jest przycisk „Podpowiedź”. Mówi, co zrobiłby teraz komputer.' },
  { id: 'autopilot', name: 'Komputer prowadzi osady', text: 'Gracz tylko wędruje i walczy, a komputer buduje, rekrutuje i handluje. Jeśli tą samą frakcją gra ktoś bez tego ułatwienia, osadami zajmuje się on.' },
];
export const helpsOf = (s: { child?: boolean; help?: PlayerHelp[] }): PlayerHelp[] => s.help ?? (s.child ? HELPS.map((h) => h.id) : []);

/** The window with the helps of one player. */
export function HelpDialog({ name, helps, settlements, onChange, onClose }: { name: string; helps: PlayerHelp[]; /** The level has settlements, so there is something to run. */ settlements: boolean; onChange: (helps: PlayerHelp[]) => void; onClose: () => void }) {
  return (
    <Modal open onClose={onClose}>
      <div className="sheet sheet-window help-window" data-help-dialog>
        <b className="sheet-title">{`Ułatwienia: ${name}`}</b>
        <div className="help-intro">Dla dziecka albo kogoś, kto dopiero poznaje grę. Pozostali gracze grają bez zmian.</div>
        {HELPS.map((h) => {
          const off = h.id === 'autopilot' && !settlements;
          return (
            <label key={h.id} className={`help-row${off ? ' off' : ''}`}>
              <input type="checkbox" checked={!off && helps.includes(h.id)} disabled={off} data-help={h.id} onChange={(e) => onChange(HELPS.map((x) => x.id).filter((id) => (id === h.id ? e.target.checked : helps.includes(id))))} />
              <span><b>{h.name}</b><span>{off ? 'Na tym poziomie nie ma osad.' : h.text}</span></span>
            </label>
          );
        })}
        <GameButton kind="main" data-enter onClick={onClose}>Gotowe</GameButton>
      </div>
    </Modal>
  );
}

/** A part of a seat with a small heading that says what is chosen there. */
export function SeatPart({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="seat-part">
      <div className="lbl">{title}</div>
      {children}
    </div>
  );
}

/** The faction choice of the setup screens: a row of big crests with their names; the question mark (where there is a draw) comes first. */
export function FactionPicks({ offered, chosen, label, onPick, onRandom, randomLast = false, tip, ...data }: {
  offered: readonly FactionId[]; chosen: FactionId | 'random'; label: string; onPick: (f: FactionId) => void; onRandom?: () => void;
  /** The question mark in a line of its own below the crests (the narrow columns of the two-role goals: five crests, five crests, random). */
  randomLast?: boolean;
  /** What the question mark does. */
  tip?: string; [data: `data-${string}`]: string | number;
}) {
  const random = onRandom && (
        <button className={`faction-pick ${chosen === 'random' ? 'on' : ''}`} aria-label="Losowa frakcja" aria-pressed={chosen === 'random'} data-faction="random" title={tip} onClick={onRandom}>
          <RandomIcon />
          <span>Losowa</span>
        </button>
  );
  return (
    <div className={`faction-picks${randomLast ? ' random-last' : ''}`} role="group" aria-label={label} {...data}>
      {!randomLast && random}
      {offered.map((f) => (
        <button key={f} className={`faction-pick ${chosen === f ? 'on' : ''}`} aria-label={`Frakcja: ${FACTION_NAMES[f]}`} aria-pressed={chosen === f} data-faction={f} {...details(() => <FactionDetails race={f} />)} onClick={() => onPick(f)}>
          <img src={asset(`cards/crests/${f}.png`)} alt="" />
          <span>{FACTION_NAMES[f]}</span>
        </button>
      ))}
      {randomLast && random}
    </div>
  );
}

/** A small cross (remove a seat). */
export function CrossIcon({ size = 14 }: { size?: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" style={{ display: 'block' }}>
      <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/** A short description of each faction for the window under the right button on its crest. */
export const FACTION_BLURBS: Record<FactionId, string> = {
  dawn: 'Strażnicy Kryształowego Drzewa: elfy, leśne zwierzęta i smok światła. Biegają i leczą, a z jasnych zamków ruszają po kryształy.',
  horde: 'Zastępy z płonących wzgórz: ogry, wilkołaki, gobliny i smok cienia. Biją mocno i zbierają siłę z każdej walki.',
  herds: 'Wędrowne stada stepów i puszcz: tury, żubry, nosorożce i łosie, prowadzone przez satyrów. Rozpędzone spychają wrogów na głazy.',
  undead: 'Kurhany we mgle, szkielety i duchy dawnych strażników. Polegli pomocnicy wracają na arenę.',
  clans: 'Krasnoludy, mechanizmy z brązu i bojowe niedźwiedzie. Stawiają mur tarcz i kują runy na jednostkach.',
  frost: 'Olbrzymy, wiedźmy zamieci, ryś i mamut. Ich ciosy zamrażają, a zamrożony traci aktywację.',
  free: 'Zwierzoludzie z lasów i rzek, trochę zbójnicy, trochę najemnicy. Zastawiają sidła i wchodzą od tyłu.',
  sands: 'Oazy, karawany i kamienni strażnicy grobowców. Wojownik na wydmie bywa mirażem.',
  swarm: 'Grzybnia, chrząszcze i modliszki spod korzeni starego lasu. Jedna wola, wiele ciał.',
  tides: 'Trytony, syreny, kraboludy i żółwie z rafy. Wychodzą na ląd z przypływem i zabierają go ze sobą.',
};

/** Every support of a faction once: the three it starts with, the ones it recruits, the legend. */
export function supportsOf(race: FactionId): string[] {
  const pack = FACTION_PACKS[race];
  return [...pack.supports, ...pack.tierUnits.flatMap((u, i) => [u, pack.altUnits[i]]), pack.legend].filter((id, i, a) => id && a.indexOf(id) === i);
}

/** On a phone the card lies below the portraits: a tap brings it into view (nothing moves where it is already seen). */
const showCard = () => requestAnimationFrame(() => document.querySelector('[data-unit-look]')?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' }));

/** The upper right part of the seats screen: the faction picked last, the commanders of its tavern and its supports, each with a name, to look through. */
export function FactionPanel({ race, look, commanders, tavern, supports, onLook }: { race: FactionId; /** The unit shown in the window below. */ look: string | null; /** Hired in a tavern. */ commanders: string[]; /** The chosen level has taverns. */ tavern: boolean; supports: string[]; onLook: (id: string) => void }) {
  const row = (title: string, ids: string[]) => ids.length > 0 && (
    <div className="fp-group">
      <div className="lbl">{title}</div>
      <div className="fp-row">
        {ids.map((id) => (
          <button key={id} className={`fp-unit ${id === look ? 'on' : ''}`} data-look={id} aria-label={UNITS[id].name} aria-pressed={id === look} onMouseEnter={() => onLook(id)} onClick={() => { onLook(id); showCard(); }}>
            <img className="unit-square" src={portrait(id)} alt="" style={{ ['--ring' as string]: FACTION_RING[race] }} />
            <span>{UNITS[id].name}</span>
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <div className="faction-panel" data-faction-panel={race}>
      <div className="fp-head">
        <img src={asset(`cards/crests/${race}.png`)} alt="" />
        <Ribbon side={race} style={{ flex: 1, minWidth: 0 }}>{FACTION_NAMES[race]}</Ribbon>
      </div>
      {row(tavern ? 'Dowódcy z karczmy' : 'Dowódcy z karczmy (od poziomu Królestwo)', commanders)}
      {row('Pomocnicy', supports)}
    </div>
  );
}

/** The lower right part of the seats screen: the card and the story of the unit pointed at or clicked; a hint until then. */
export function UnitLook({ unitId, digital }: { unitId: string | null; digital: boolean }) {
  if (!unitId) return <div className="fp-empty" data-unit-look="">Wskaż bohatera, dowódcę albo pomocnika, a zobaczysz tu jego kartę i opis.</div>;
  return (
    <div className="fp-look" data-unit-look={unitId}>
      <UnitCard unitId={unitId} width={232} digital={digital} />
      <div className="fp-story">
        <b>{UNITS[unitId].name}</b>
        <div className="hero-lore" data-hero-lore>{HERO_LORE[unitId] ?? SUPPORT_LORE[unitId] ?? <StatText text={`${UNITS[unitId].abilityName}: ${UNITS[unitId].abilityText}`} />}</div>
      </div>
    </div>
  );
}

/** The window under the right button on a faction's crest: the name, a short description and all its supports with portraits. */
export function FactionDetails({ race }: { race: FactionId }) {
  const supports = supportsOf(race);
  return (
    <div className="plate parch" style={{ width: 320, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }} data-faction-details={race}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <img src={asset(`cards/crests/${race}.png`)} alt="" width={44} height={44} style={{ objectFit: 'contain' }} />
        <div style={{ fontWeight: 800, fontSize: 21, lineHeight: 1.1 }}>{FACTION_NAMES[race]}</div>
      </div>
      <div style={{ fontSize: 15, lineHeight: 1.3 }}>{FACTION_BLURBS[race]}</div>
      <div style={{ fontWeight: 800, fontSize: 13, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#6B4A22' }}>Pomocnicy</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
        {supports.map((id) => (
          <div key={id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, textAlign: 'center', fontSize: 12, lineHeight: 1.1, fontWeight: 700 }}>
            <Portrait unitId={id} size={44} preview={false} title={UNITS[id].name} />
            {UNITS[id].name}
          </div>
        ))}
      </div>
    </div>
  );
}

/** The painted picture of each goal: the cards of the new game and the bottom bar on phones. */
export const OBJECTIVE_ICON: Record<ObjectiveId, string> = {
  crystals: 'ui/menu/krysztaly.webp',
  control: 'ui/menu/kontrola.webp',
  survival: 'ui/menu/przetrwanie.webp',
  boss: 'ui/menu/boss.webp',
  artifact: 'ui/menu/artefakt.webp',
  conquest: 'ui/menu/podboj.webp',
  relic: 'ui/menu/relikt.webp',
};
