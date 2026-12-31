import { OBJECTIVES } from '../engine/objectives';
import { downloadFile, fileName } from './download';
import { readLastTable, saveLastTable } from './lastTable';
import { TrainingScreen } from './TrainingScreen';
import { CampaignScreen } from './CampaignScreen';
import { ExpeditionScreen } from './ExpeditionScreen';
import { MyMapsScreen } from './MyMapsScreen';
import { MapEditor } from './MapEditor';
import { saveMap, type StoredMap } from './playerMapStore';
import { basesOf, PLAYER_MAP_ID } from '../engine/customMaps';
import { sizeOfMap, trialSides, withPlayerMap, type PlayerMap } from '../engine/playerMaps';
import { createGame } from '../engine/game';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FACTION_HEROES, FACTION_NAMES, heroPool, MAP_SIZE_ORDER, MAX_PVP_PLAYERS, SECRET_HEROES, UNITS, type FactionId, type MapSize } from '../engine/data';
import { FACTION_PACKS } from '../engine/factions';
import { COMMANDERS } from '../engine/realm';
import { MAX_TEAMS, raceOf, seatTable, SIDES_GOALS, TEAM_IDS, teamsOf } from '../engine/teams';
import { readyMaps } from '../engine/customMaps';
import { layerSwitches, resolveTier, withRuleset, type CustomLayer, type Tier } from '../engine/presets';
import { blockReason, optionBlock, playersPerSide } from '../engine/blocks';
import { arenaSetup, DEFAULT_RULES, levelSettings, type BattleMode, type BotLevel, type Level, type MapShape, type Controller, type Mode, type ObjectiveId, type SeatSetup, type SetupOptions } from '../engine/types';
import { Logo, useCoverArt } from './Logo';
import { setShareGames, shareGames } from './shareGames';
import { asset, Frame, Ribbon, GameButton } from './common';
import { describeSave, parseSave, type SaveFile } from './saves';
import { journalStats } from './journal';
import { tutorialEnabled, setTutorialEnabled } from './Tutorial';
import { autoFullscreen, fullscreenSupported, setAutoFullscreen } from './fullscreen';
import { withTransition } from './motion';
import { details } from './details';
import { DifficultyLine, DifficultyPicker } from './DifficultyPicker';
import { inkShift } from './growthUi';
import { CrossIcon, defaultHeroes, FactionDetails, FactionPanel, FactionPicks, HelpDialog, helpsOf, HeroPicks, drawRoles, openFactions, RandomIcon, resolveRandomSeats, ROLE_NAMES, SEAT_TINT, SeatPart, supportsOf, UnitLook, Tip, TIPS, type SeatDraft, tableBotLevel } from './setupShared';
import { NewGameWizard } from './NewGameWizard';
import { deleteNamedSave, listNamedSaves, type NamedSave } from './saves';
import { readRun } from './expeditionRun';
import { STAGES, stageOf } from '../engine/expedition';
import type { TableConfig } from '../online/api';

/** The goals the factions beyond Przymierze and Horda may play (the ones made for any number of sides). */

/**
 * Fresh seats: the first player is a person, the rest are bots. A rivalry of the digital game starts with two seats: the player and a computer (more are added
 * on this screen); the board edition keeps two people (both players of a two-sided game).
 */
const defaultSeats = (mode: Mode, count: number, digital = true, drawRace = false): SeatDraft[] => {
  const seats: SeatDraft[] = defaultHeroes(mode, Math.max(count, mode === 'pvp' ? 2 : 1)).map(({ faction, heroId }, i) => {
    const human = mode === 'pvp' && !digital ? i < 2 : i === 0;
    return { name: !human ? (i === 1 ? 'Komputer' : `Komputer ${i}`) : `Gracz ${i + 1}`, faction, race: faction, controller: human ? 'human' : 'bot', heroId, ...(mode !== 'arena' ? { randomRace: mode === 'pvp' && drawRace, randomHero: true } : {}) };
  });
  return seats;
};

/** The longest name of a player (it has to fit in the panels of the map). */
export const PLAYER_NAME_MAX = 16;

/** The pages of the menu: the first choice, the mode, where to play, the new-game wizard, the saved games, the seats at the table. */
type Step = 'home' | 'mode' | 'where' | 'wizard' | 'load' | 'table' | 'campaign' | 'expedition' | 'training' | 'maps';


const TIER_NAMES: Record<TableConfig['tier'], string> = { adventure: 'Przygoda', expedition: 'Wyprawa', kingdom: 'Osada', economy: 'Księstwo', realm: 'Królestwo', empire: 'Imperium', custom: 'Własne ustawienia' };
/** What the last table was, in a few words. */
const againLabel = (t: TableConfig): string => (t.mode === 'arena' ? 'Arena' : `${t.level === 'zero' ? 'Spacer' : TIER_NAMES[t.tier]} · ${OBJECTIVES[t.objective].name}`);

export function SetupScreen({ onJourney, session, online, onOnline, onStart, onLoad, autosave, onRules, onTesters, onStats, onIntro, onChangelog, onCredits, onNovel, onChronicle, chronicleNews = 0, start }: { /** The page the menu opens on (the list of trainings, after one of them); missing = the first page. */ start?: 'training'; /** The page of the campaigns or of the Tournament came up or went away (its music). */ onJourney?: (on: boolean) => void; session: boolean; online: { label: string; title: string }; onOnline: (intent: 'new' | 'load', table?: { mode: Mode; digital: boolean }) => void; onStart: (s: SetupOptions) => void; onLoad: (s: SaveFile) => void; autosave: SaveFile | null; onRules: () => void; onTesters: () => void; onStats: () => void; onIntro: () => void; onChangelog: () => void; onCredits: () => void; onNovel: () => void; onChronicle: () => void; /** Chronicle entries opened and not read yet. */ chronicleNews?: number }) {
  const cover = useCoverArt();
  // Both read and replay saved games: once per visit to the menu, not on every hover and keystroke.
  const stats = useMemo(journalStats, []);
  const saveLabel = useMemo(() => autosave && describeSave(autosave), [autosave]);
  /** The Expedition run in progress (it keeps itself between battles; "Wczytaj grę" only leads back to it). */
  const expeditionRun = useMemo(() => { const r = readRun(); return r && !r.lost ? r : null; }, []);
  const fileRef = useRef<HTMLInputElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  /** The map open in the map editor. */
  const [editing, setEditing] = useState<StoredMap | null>(null);
  /** A player's map this table cannot be dealt on (too tight for these seats). */
  const [mapError, setMapError] = useState(false);
  const [tutorial, setTutorial] = useState(tutorialEnabled());
  const [fullscreen, setFullscreen] = useState(autoFullscreen);
  const [mode, setMode] = useState<Mode>('coop');
  const [, setCount] = useState(1);
  const [seats, setSeats] = useState<SeatDraft[]>(defaultSeats('coop', 1));
  /** The goals with two roles (crystals, survival): the faction each role column plays (any two different factions; Przymierze and Horda at first). */
  const [roleRace, setRoleRace] = useState<Record<'dawn' | 'horde', FactionId>>({ dawn: 'dawn', horde: 'horde' });
  /** A role column whose faction is drawn at the start (its place in `roleRace` is then only a stand-in, different from the other column's). */
  const [roleRandom, setRoleRandom] = useState<Record<'dawn' | 'horde', boolean>>({ dawn: false, horde: false });
  const [mapSize, setMapSize] = useState<MapSize>('short');
  const [battleMode, setBattleMode] = useState<BattleMode>('arena');
  // The shuffle seed is no longer a menu choice: every game gets a fresh random one.
  const [seed] = useState(() => Math.floor(Math.random() * 1e6));
  const [sharing, setSharing] = useState(shareGames);
  const [step, setStepNow] = useState<Step>(start ?? 'home');
  const journey = step === 'campaign' || step === 'expedition';
  useEffect(() => {
    onJourney?.(journey);
    return () => onJourney?.(false);
  }, [journey, onJourney]);
  // A new page starts at its title, also when the last one was scrolled down to its "Dalej" (phones).
  useLayoutEffect(() => {
    if (!screenRef.current) return;
    screenRef.current.scrollTop = 0;
    // On a phone the whole document scrolls, not the screen (jsdom has no scrollIntoView).
    screenRef.current.scrollIntoView?.({ block: 'start' });
  }, [step]);
  /** A change of the menu's page cross-fades. */
  const setStep = (s: Step) => withTransition(() => setStepNow(s));
  /** What the first page was clicked for: a new game or a saved one (both then ask where to play). */
  const [intent, setIntent] = useState<'new' | 'load'>('new');
  const [lastTable, setLastTable] = useState<TableConfig | null>(null);
  /** The table of the last game started in this browser: the first page offers it again. */
  const [again] = useState(readLastTable);
  const [named, setNamed] = useState<NamedSave[]>(listNamedSaves);
  const [rules, setRules] = useState({ ...DEFAULT_RULES });
  const [level, setLevel] = useState<Level | 'custom'>('normal');
  /** The digital Potyczka: the difficulty of all the bots (chosen on the wizard's map page). */
  const [botLevel, setBotLevel] = useState<BotLevel>('normal');
  /** The seats were reached past the wizard (the last table again, an own map from the list): the difficulty is chosen there. */
  const [pastWizard, setPastWizard] = useState(false);
  /** The digital edition (2D units, its rules) or the board edition (3D figures, the board game's rules); remembered in this browser. */
  const [digital, setDigitalState] = useState(true);
  /** The mode picked on the menu's second page (the wizard goes on from it); Kampania and Turniej have pages of their own. */
  const [wizardMode, setWizardMode] = useState<Mode>('coop');
  /** The goal of an adventure game (the digital edition only): the crystals, or the control points. */
  const [objective, setObjective] = useState<ObjectiveId>('crystals');
  const [shape, setShape] = useState<MapShape>('triangle');
  const [growth, setGrowth] = useState(false);
  const [layer, setLayer] = useState<CustomLayer>('none');
  const [noHorde, setNoHorde] = useState(false);
  const [arenaSize, setArenaSize] = useState<3 | 6>(3);
  /** The complexity level of a digital adventure (presets.ts): decides which of the switches below the player may change. */
  const [tier, setTier] = useState<Tier>('adventure');
  const [customId, setCustomId] = useState(readyMaps()[0]?.id);
  /** The faction in the upper right window, and the unit pointed at or clicked, in the lower one (none until then). */
  const [panelRace, setPanelRace] = useState<FactionId>('dawn');
  const [look, setLook] = useState<string | null>(null);
  const showUnit = (id: string) => { setLook(id); setPanelRace(UNITS[id].side as FactionId); };
  const showFaction = (race: FactionId) => { setPanelRace(race); if (look && UNITS[look].side !== race) setLook(null); };
  /** The seat whose window of helps is open. */
  const [helpFor, setHelpFor] = useState<number | null>(null);
  // Easter egg: five clicks on a Dawn crest wake up the Brave Duck (remembered in this browser).
  const [duck, setDuck] = useState(() => { try { return localStorage.getItem('skd-duck') === '1'; } catch { return false; } });
  const crestClicks = useRef(0);
  const crestClick = (f: FactionId, i: number) => {
    if (f !== 'dawn' || duck || ++crestClicks.current < 5) return;
    try { localStorage.setItem('skd-duck', '1'); } catch { /* private mode: only for this visit */ }
    setDuck(true);
    update(i, { heroId: SECRET_HEROES.dawn[0] });
    showUnit(SECRET_HEROES.dawn[0]);
  };
  /** The heroes a side may choose from: those of its faction. */
  /** The fourth hero of each faction is always on offer in a digital rivalry (the other modes have the three heroes). */
  const heroPoolOf = (race: FactionId) => (mode === 'pvp' && digital ? heroPool(race, MAX_PVP_PLAYERS) : FACTION_HEROES[race]);
  const heroesOf = (race: FactionId) => (duck ? [...heroPoolOf(race), ...SECRET_HEROES[race]] : heroPoolOf(race));

  const arena = mode === 'arena';
  const update = (i: number, patch: Partial<SeatDraft>) => setSeats(seats.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  /** A hero already taken by another seat (a seat that leaves its faction or hero to chance takes none yet). */
  const takenBy = (heroId: string, i: number) => seats.some((s, j) => j !== i && !s.randomRace && !s.randomHero && s.heroId === heroId);
  /** How many seats the table may have: a coop game up to three (the three heroes), a rivalry up to eight; the arena has its two. */
  const minSeats = mode === 'pvp' ? 2 : 1;
  const maxSeats = mode === 'coop' ? 3 : mode === 'pvp' ? 8 : seats.length;
  /** A new seat for `list`: a computer, of the first faction nobody plays yet (a coop seat plays Przymierze like the others), or of the faction given. */
  const seatFor = (list: SeatDraft[], side?: 'dawn' | 'horde', given?: FactionId): SeatDraft => {
    const used = list.map(raceAt);
    const race: FactionId = given ?? (side ? roleRace[side] : undefined) ?? (mode === 'pvp' ? offered.find((f) => !used.includes(f)) ?? offered[list.length % offered.length] : raceAt(list[0]));
    const pool = heroPoolOf(race);
    const heroId = pool.find((h) => !list.some((x) => !x.randomRace && !x.randomHero && x.heroId === h)) ?? pool[0];
    const bots = list.filter((x) => x.controller === 'bot').length;
    return { name: bots ? `Komputer ${bots + 1}` : 'Komputer', faction: mode === 'pvp' ? (side ?? 'dawn') : list[0].faction, race, controller: 'bot', heroId, randomRace: side ? roleRandom[side] : mode === 'pvp' && !given && offered.length > 2, randomHero: true };
  };
  const addSeat = (side?: 'dawn' | 'horde') => {
    if (seats.length >= maxSeats) return;
    // The role columns name the side of the new seat.
    setSeats([...seats, seatFor(seats, side)]);
  };
  /** The role columns: the seat goes over to the other side (its hero is drawn again there). */
  const swapRole = (i: number) => {
    const side = seats[i].faction === 'dawn' ? 'horde' : 'dawn';
    const race = roleRace[side];
    update(i, { race, faction: side, randomRace: roleRandom[side], randomHero: true, heroId: FACTION_HEROES[race].find((h) => !takenBy(h, i)) ?? FACTION_HEROES[race][0] });
  };
  /** A role column takes another faction (taking the other column's faction swaps the two): its seats get that faction and a hero of it. */
  const pickRoleRace = (side: 'dawn' | 'horde', race: FactionId) => {
    const other = side === 'dawn' ? 'horde' : 'dawn';
    const next = { ...roleRace, [side]: race, ...(roleRace[other] === race ? { [other]: roleRace[side] } : {}) } as Record<'dawn' | 'horde', FactionId>;
    const draw = { ...roleRandom, [side]: false };
    setRoleRace(next);
    setRoleRandom(draw);
    showFaction(race);
    const used: string[] = [];
    setSeats(seats.map((x) => {
      const col = x.faction === 'horde' ? 'horde' : 'dawn';
      const r = next[col];
      const heroId = heroPoolOf(r).find((h) => !used.includes(h)) ?? heroPoolOf(r)[0];
      used.push(heroId);
      return { ...x, race: r, randomRace: draw[col], randomHero: true, heroId };
    }));
  };
  /** A role column leaves its faction to chance: all its seats get the drawn one. */
  const drawRole = (side: 'dawn' | 'horde') => {
    setRoleRandom({ ...roleRandom, [side]: true });
    setSeats(seats.map((x) => ((x.faction === 'horde' ? 'horde' : 'dawn') === side ? { ...x, randomRace: true, randomHero: true } : x)));
  };
  /** The faction a seat takes. The arena has no mirror matches: taking the opponent's faction swaps the two. */
  const pickRace = (i: number, race: FactionId) => {
    const mine = seats[i].randomRace || raceAt(seats[i]) === race ? offered.find((f) => f !== race)! : raceAt(seats[i]);
    const seatOf = (s: SeatDraft, r: FactionId, j: number): SeatDraft => ({ ...s, race: r, faction: r as SeatDraft['faction'], randomRace: false, randomHero: true, heroId: FACTION_HEROES[r].find((h) => !takenBy(h, j)) ?? FACTION_HEROES[r][0] });
    setSeats(seats.map((s, j) => (j === i ? seatOf(s, race, j) : arena && !s.randomRace && raceAt(s) === race ? seatOf(s, mine, j) : s)));
  };
  const removeSeat = (i: number) => seats.length > minSeats && setSeats(seats.filter((_, j) => j !== i));
  /** The goal the game will be played for (a tier may force one): the crystals goal is the story of Przymierze and Horda only. */
  const resolved = resolveTier(tier, { objective, shape, customMapId: customId, growth, ...(tier === 'custom' && growth ? layerSwitches(layer) : {}) });
  const goal = resolved.objective;
  /** The digital rivalry (Potyczka): the difficulty belongs to the bots (backlog 94), the same for all of them. */
  const levelsAtBots = digital && mode === 'pvp';
  /** The goals where the two sides have different tasks: the seats sit in two columns named by the role, not by a faction to pick. */
  const roleGoal = levelsAtBots && (goal === 'crystals' || goal === 'survival') ? goal : null;
  /** The race of a seat (the seats of this screen always name one). */
  const raceAt = (s: SeatSetup): FactionId => s.race ?? raceOf(null, s.faction);
  /**
   * The factions a seat may take: Przymierze and Horda in every goal, the other factions only in the goals that have been made for any number of sides
   * (control, boss, conquest, relic; the other goals are stories of Przymierze and Horda, or have not been tested with more) and in the digital arena.
   * Coop and the board edition have the old pair. A side is a faction: players who pick the same one play one side.
   */
  const offered: readonly FactionId[] = digital && (arena || SIDES_GOALS.includes(goal)) ? openFactions() : (TEAM_IDS as readonly FactionId[]);
  /** The table as the engine reads it: every seat has the slot of its faction (the first two factions play the first two sides). */
  // A seat left to chance counts as the race of the first fixed seat here (the draw comes at the start), and more than four fixed factions cannot sit at one table.
  // In the goals with two roles a column is drawn whole, so its stand-in faction already says who plays with whom.
  const loose = (s: SeatDraft) => Boolean(s.randomRace) && !roleGoal;
  const fixedRaces = new Set(seats.filter((s) => !loose(s)).map(raceAt));
  // A ready map (a scenario) has two bases: two factions at most. The player's own map has two to four.
  const maxFactions = shape !== 'custom' ? MAX_TEAMS : lastTable?.customMap ? basesOf(lastTable.customMap).length : 2;
  const tooMany = mode === 'pvp' && fixedRaces.size > maxFactions;
  const anchor = raceAt(seats.find((s) => !loose(s)) ?? seats[0]);
  const table = mode !== 'coop' && !tooMany ? seatTable(seats.map((s) => (loose(s) ? { ...s, race: anchor } : s))) : seats;
  /** The sides in play: the factions seated at the table (coop and the arena have two). */
  const playing = teamsOf({ setup: { mode, seats: table } });
  const drawing = seats.some(loose);
  /**
   * The blocks of the wizard (backlog 103, src/engine/blocks.ts) that depend on the players a side: a ready level holds the start (with a button that seats
   * a bot on every side that has one player), the custom settings only warn. Seats left to chance count as spread evenly over the factions.
   */
  const resolvedShape = resolveTier(tier, { objective, shape, customMapId: customId, growth }).shape;
  const perSide = mode === 'coop' ? seats.length : drawing ? Math.floor(seats.length / Math.max(2, fixedRaces.size)) : playersPerSide({ mode, seats: table });
  const block = digital && mode !== 'arena' && resolvedShape !== 'custom' ? optionBlock({ objective: goal, size: mapSize, shape: resolvedShape, perSide }) : null;
  const blocked = Boolean(block) && tier !== 'custom';
  /** One more computer on every side that has a single player (coop: a second Przymierze seat; the Horde follows). */
  const fillSides = () => {
    let list = seats;
    if (mode === 'coop') list = [...list, seatFor(list)];
    // Seats left to chance: more of them, until the even spread gives every side two.
    else if (drawing) while (list.length < 2 * Math.max(2, fixedRaces.size) && list.length < maxSeats) list = [...list, seatFor(list)];
    else for (const side of new Set(table.map((x) => x.faction))) {
      const at = table.map((x, i) => (x.faction === side ? i : -1)).filter((i) => i >= 0);
      if (at.length === 1) list = [...list, roleGoal ? seatFor(list, raceAt(seats[at[0]]) as 'dawn' | 'horde') : seatFor(list, undefined, raceAt(seats[at[0]]))];
    }
    setSeats(list.slice(0, maxSeats));
  };
  const valid =
    !tooMany &&
    !blocked &&
    seats.every((s, i) => s.randomRace || s.randomHero || !takenBy(s.heroId, i)) &&
    // A faction left to chance is drawn legal (at least two factions in a rivalry, at most three seats of one).
    (mode === 'coop' || drawing || new Set(seats.map(raceAt)).size >= 2) &&
    (drawing || playing.every((f) => table.filter((s) => s.faction === f).length <= 3));
  const startGame = () => {
    if (lastTable) saveLastTable({ table: levelsAtBots ? { ...lastTable, botLevel } : lastTable, seats });
    const r = resolveTier(tier, { objective, shape, customMapId: customId, growth, ...(tier === 'custom' && growth ? layerSwitches(layer) : {}) });
    // The seats left to chance are drawn now.
    const drawn = resolveRandomSeats(roleGoal ? drawRoles(seats, openFactions()) : seats, { offered, heroesOf: heroPoolOf, twoFactions: mode !== 'coop', maxFactions });
    // The story of the crystals plays Przymierze first and Horda second: a draw that put the Horde first moves its seats behind.
    // With role columns the first column's seats go first, so that their faction takes the first role (seatTable gives the first faction the first slot).
    const ordered = mode === 'pvp' && roleGoal ? [...drawn].sort((a, b) => Number(b.faction === 'dawn') - Number(a.faction === 'dawn')) : mode === 'pvp' && r.objective === 'crystals' ? [...drawn].sort((a, b) => Number(raceAt(b) === 'dawn') - Number(raceAt(a) === 'dawn')) : drawn;
    // A level stays only at the bots of a digital rivalry.
    const leveled = ordered.map(({ botLevel: _old, ...x }) => (levelsAtBots && x.controller === 'bot' ? { ...x, botLevel } : x));
    const finalTable = mode === 'pvp' ? seatTable(leveled) : drawn;
    const sides = teamsOf({ setup: { mode, seats: finalTable } });
    const started = withRuleset(arena ? arenaSetup(seatTable(drawn), seed, level === 'custom' ? 'normal' : level, arenaSize) : { mode, mapSize, battleMode, seed, seats: mode === 'pvp' ? finalTable : drawn.map(({ race: _r, ...x }) => x), rules: { ...rules, extraEvilHero: mode === 'coop' && rules.extraEvilHero, ...(noHorde && mode === 'coop' && r.objective === 'boss' ? { noHorde: true } : {}) } }, digital, r.objective, r.shape, r.customMapId, r.growth, r.kingdom, r.economy, r.realm, r.empire);
    // Three and more sides (when there are enough factions) play on a rectangle map big enough for them.
    const minSize: MapSize = sides.length >= 4 ? 'long' : 'medium';
    const sizes = MAP_SIZE_ORDER;
    const table = levelsAtBots ? { ...started, seatLevels: true } : started;
    if (lastTable?.customMap) {
      // A tight map may fail on one seed and work on the next.
      for (let i = 0; i < 6; i++) {
        const own = withPlayerMap({ ...table, seed: table.seed + i }, lastTable.customMap);
        try {
          createGame(own);
        } catch {
          continue;
        }
        return onStart(own);
      }
      return setMapError(true);
    }
    onStart(sides.length > 2 ? { ...table, mapShape: 'rectangle' as const, mapSize: sizes[Math.max(sizes.indexOf(table.mapSize), sizes.indexOf(minSize))] } : table);
  };
  /** The wizard is done: its choices become this screen's state, and the seats come next. */
  const applyWizard = (t: TableConfig) => {
    const preset = levelSettings(t.level, t.mode);
    const count = t.seats.length;
    setLastTable(t);
    setMapError(false);
    setDigitalState(t.digital);
    setMode(t.mode);
    setCount(count);
    // A faction is drawn by default where the goal lets every faction play (the story of the crystals is Przymierze against Horda).
    const goalOf = resolveTier(t.tier, { objective: t.objective, shape: t.shape, customMapId: t.customMapId, growth: t.growth === true }).objective;
    setSeats(defaultSeats(t.mode, count, t.digital, SIDES_GOALS.includes(goalOf) && t.digital && t.mode !== 'arena'));
    setRoleRace({ dawn: 'dawn', horde: 'horde' });
    setRoleRandom({ dawn: false, horde: false });
    setMapSize(t.mapSize);
    setLevel(t.level);
    setBotLevel(tableBotLevel(t));
    setPastWizard(false);
    setBattleMode(t.battleMode ?? preset.battleMode);
    setRules({ ...preset.rules, ...(t.rules ?? {}) });
    setTier(t.tier);
    setObjective(t.objective);
    setShape(t.shape);
    if (t.customMapId) setCustomId(t.customMapId);
    setGrowth(t.growth === true);
    setLayer(t.layer ?? 'none');
    setNoHorde(t.noHorde === true);
    setArenaSize(t.arenaSize === 6 ? 6 : 3);
    setStep('table');
  };
  /** "Zagraj" at a map of the player's own: its level and goal, straight to the seats. */
  const playMap = (map: PlayerMap) => {
    setIntent('new');
    setWizardMode('pvp');
    setEditing(null);
    applyWizard({ mode: 'pvp', digital: true, tier: map.play.tier, objective: map.play.objective, shape: 'custom', customMapId: PLAYER_MAP_ID, customMap: map, mapSize: sizeOfMap(map), level: 'normal', seats: defaultHeroes('pvp', trialSides(map, map.play).length).map((seat) => ({ ...seat, bot: false })) });
    setPastWizard(true);
  };
  const playAgain = () => {
    if (!again) return;
    setIntent('new');
    setWizardMode(again.table.mode);
    applyWizard(again.table);
    setBotLevel(again.table.botLevel ?? tableBotLevel({ seats: again.seats }));
    setPastWizard(true);
    setSeats(again.seats);
    // The columns of the goals with two roles show the factions of the seats.
    const raceOn = (side: 'dawn' | 'horde') => again.seats.find((s) => (s.faction === 'horde' ? 'horde' : 'dawn') === side)?.race ?? side;
    setRoleRace({ dawn: raceOn('dawn'), horde: raceOn('horde') });
    const drawnOn = (side: 'dawn' | 'horde') => again.seats.some((s) => (s.faction === 'horde' ? 'horde' : 'dawn') === side && s.randomRace);
    setRoleRandom({ dawn: drawnOn('dawn'), horde: drawnOn('horde') });
  };
  const backBtn = (to: Step) => <button className="btn plate parch" style={{ height: 52, padding: '0 28px', fontSize: 20 }} onClick={() => setStep(to)}>← Wstecz</button>;
  const menuLinks = (
    <div className="menu-links" data-menu-links>
      <GameButton icon="zasady" small onClick={onRules}>Zasady i karty</GameButton>
      <GameButton icon="kurtyna" small onClick={onIntro}>Wprowadzenie</GameButton>
      <GameButton icon="pioro" small onClick={onNovel} data-novel-open>Powieść</GameButton>
      <GameButton icon="dziennik" small onClick={onChronicle} data-chronicle-open title={chronicleNews ? `Nowe wpisy: ${chronicleNews}` : 'Ludy, postacie i miejsca, które już znasz'}>
        <span>Kronika</span>{chronicleNews > 0 && <b className={`chron-count ${chronicleNews > 9 ? 'wide' : ''}`}><span style={{ transform: `translateY(${inkShift(chronicleNews).toFixed(3)}em)` }}>{chronicleNews}</span></b>}
      </GameButton>
      <button className="btn plate parch btn-testers" style={{ padding: '6px 14px', fontSize: 16 }} onClick={onTesters} title="Informacje dla testerów, statystyki i uwagi dla twórcy">Dla testerów</button>
    </div>
  );
  /** The save as a file: to take a game to another device ("Wczytaj z pliku" there). */
  const fileBtn = (name: string, save: SaveFile) => <button className="btn plate parch" data-save-file style={{ padding: '6px 12px', fontSize: 15 }} aria-label={`Pobierz plik zapisu ${name}`} title="Plik z zapisem: wczytasz go na innym urządzeniu przyciskiem „Wczytaj z pliku”." onClick={() => downloadFile(`${fileName(name)}.json`, JSON.stringify(save))}>Pobierz plik</button>;
  const pickWhere = (where: 'here' | 'online') => {
    if (where === 'online') return onOnline(intent, { mode: wizardMode, digital });
    setStep(intent === 'new' ? 'wizard' : 'load');
  };
  const seatRow = (s: SeatDraft, i: number) => (
      <div key={i} className="well seat-row" style={{ background: SEAT_TINT[s.randomRace ? 'random' : raceAt(s)], transition: 'background 0.35s' }}>
        <div className="seat-head">
          <span className="seat-crest">
            {s.randomRace ? <RandomIcon size={44} /> : <img src={asset(`cards/crests/${raceAt(s)}.png`)} alt="" title={FACTION_NAMES[raceAt(s)]} onClick={() => crestClick(raceAt(s), i)} {...details(() => <FactionDetails race={raceAt(s)} />)} style={{ width: 46, height: 46, objectFit: 'contain', filter: 'drop-shadow(0 3px 3px rgba(0,0,0,0.5))' }} />}
          </span>
          <label className="seat-field"><span className="lbl">Nazwa gracza</span>
            <input type="text" maxLength={PLAYER_NAME_MAX} value={s.name} onChange={(e) => update(i, { name: e.target.value })} className="seat-name" aria-label="Imię gracza" />
          </label>
          <label className="seat-field"><span className="lbl">Kto gra</span>
            <select value={s.controller} aria-label="Kto gra" onChange={(e) => update(i, { controller: e.target.value as Controller })}>
              <option value="human">Człowiek</option>
              <option value="bot">Komputer (bot)</option>
            </select>
          </label>
          {digital && mode === 'pvp' && s.controller === 'human' && (
              <button className={`btn plate parch seat-help${helpsOf(s).length ? ' on' : ''}`} data-seat-help={i} aria-label={`Ułatwienia: ${s.name}`} onClick={() => setHelpFor(i)}>
                {helpsOf(s).length ? `Ułatwienia: ${helpsOf(s).length}` : 'Ułatwienia'}
              </button>
          )}
          {roleGoal && (
            <Tip text={`Przejdź do drużyny: ${ROLE_NAMES[roleGoal][s.faction === 'dawn' ? 'horde' : 'dawn']}`}>
              <button className="btn plate parch seat-swap" aria-label="Przejdź do drugiej drużyny" data-swap-seat={i} onClick={() => swapRole(i)}>⇄ Zmień drużynę</button>
            </Tip>
          )}
          {i > 0 && seats.length > minSeats && (
            <Tip text="Usuń gracza">
              <button className="seat-remove" aria-label={`Usuń gracza ${s.name}`} data-remove-seat={i} onClick={() => removeSeat(i)}><CrossIcon /></button>
            </Tip>
          )}
        </div>
        {((mode === 'pvp' && !roleGoal) || (arena && digital)) && (
          <SeatPart title="Frakcja">
          <FactionPicks
            label="Frakcja" data-seat-factions={i} offered={offered} chosen={s.randomRace ? 'random' : raceAt(s)}
            onPick={(f) => { pickRace(i, f); showFaction(f); }}
            onRandom={() => update(i, { randomRace: true, randomHero: true })} tip="Losowa frakcja (i bohater): wylosuję ją przy starcie gry"
          />
          </SeatPart>
        )}
        <SeatPart title="Bohater">
          <HeroPicks
            data-seat-heroes={i} race={raceAt(s)} heroes={s.randomRace ? [] : heroesOf(raceAt(s))} chosen={s.randomHero || s.randomRace ? 'random' : s.heroId} isTaken={(h) => takenBy(h, i)}
            onPick={(h) => { update(i, { heroId: h, randomHero: false }); showUnit(h); }} onLook={showUnit} onRandom={() => update(i, { randomHero: true })} tip="Losowy bohater: wylosuję go przy starcie gry"
          />
        </SeatPart>
      </div>
  );
  /** Nobody has finished a game in this browser yet: the training comes first on the menu. */
  const newcomer = stats.finished === 0;
  const trainingCard = (
    <button className={`opt-card${newcomer ? ' start-here' : ''}`} data-training-open onClick={() => setStep('training')}>
      <span className="opt-card-img"><img src={asset('ikony/menu/trening.webp')} alt="" /></span>
      <span className="opt-card-title">Trening</span>
      {newcomer && <span className="opt-card-start">Zacznij tutaj</span>}
      <span className="opt-card-text">Krótkie gry z prowadzeniem krok po kroku, po jednej na każdy poziom złożoności. Dobry początek, jeśli grasz pierwszy raz.</span>
    </button>
  );
  const modeCard = (m: Mode, title: string, img: string, text: string) => (
    <button key={m} className="opt-card" data-mode={m} onClick={() => { setWizardMode(m); setLastTable(null); setStep('where'); }}>
      <span className="opt-card-img"><img src={asset(`ui/menu/${img}.webp`)} alt="" /></span>
      <span className="opt-card-title">{title}</span>
      <span className="opt-card-text">{text}</span>
    </button>
  );
  if (editing) {
    return (
      <MapEditor
        key={editing.key}
        initial={editing.map}
        onChange={(map) => saveMap(map, editing.key) !== null}
        onBack={() => { setEditing(null); setStep('maps'); }}
        onPlay={playMap}
      />
    );
  }

  return (
    <div ref={screenRef} className="screen slate screen-enter setup-screen" data-step={step} style={{ alignItems: 'center', paddingTop: 16, gap: 18 }}>
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {/* The box cover: the Tree in the middle, Przymierze on the left, the Horde on the right. */}
        <img src={cover} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top', opacity: 0.42 }} />
      </div>
      <div className="menu-top" style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <h1 style={{ margin: 0, lineHeight: 0 }}>
          <Logo style={{ height: step === 'home' ? 'clamp(90px, calc(15 * var(--vh)), 150px)' : 'clamp(60px, calc(10 * var(--vh)), 100px)' }} />
        </h1>
        {step !== 'table' && menuLinks}
      </div>

      {step === 'home' && (
        <div className="main-row setup-row" style={{ position: 'relative', width: '100%', maxWidth: 1100 }}>
          <Frame crest className="grow" innerClass="slate scroll" innerStyle={{ padding: '17px 26px', display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div className="home-big" data-wizard-page="home">
              <button className="opt-card home-card" data-new-game onClick={() => { setIntent('new'); setDigitalState(true); setLastTable(null); setStep('mode'); }}>
                <span className="opt-card-img"><img src={asset('ikony/menu/nowa_gra.webp')} alt="" /></span>
                <span className="opt-card-title">Nowa gra</span>
                <span className="opt-card-text">Wybierz tryb, poziom złożoności i mapę, a potem frakcje i bohaterów.</span>
              </button>
              <button className="opt-card home-card" onClick={() => { setIntent('load'); setStep('where'); }}>
                <span className="opt-card-img"><img src={asset('ikony/menu/wczytaj.webp')} alt="" /></span>
                <span className="opt-card-title">Wczytaj grę</span>
                <span className="opt-card-text">Wróć do zapisanej partii.</span>
              </button>
            </div>
            {again && (
              <button className="btn plate parch play-again" data-play-again onClick={playAgain} title="Od razu miejsca przy stole, z ostatnim trybem, poziomem, mapą, celem i graczami.">
                Zagraj ponownie z tymi ustawieniami <small>{againLabel(again.table)}</small>
              </button>
            )}
            {loadError && <div style={{ fontSize: 15, color: '#F08A7A', textAlign: 'center' }}>{loadError}</div>}
            {/* The tester's record in this browser sits on the first page: it is the place a returning player lands on. */}
            <div className="home-foot">
              <div className="home-foot-links">
                <button className="app-version" title="Historia zmian" onClick={onChangelog}>
                  Wersja {__APP_VERSION__}
                </button>
                <button className="app-version" title="Autorzy muzyki, grafiki i gry" onClick={onCredits} data-credits-open>
                  Autorzy
                </button>
                <button className="app-version" data-board-open title="Wierna planszówka: zasady bez zmian, malowana arena i figurki 3D" onClick={() => { setIntent('new'); setDigitalState(false); setLastTable(null); setStep('mode'); }}>
                  Wersja planszowa
                </button>
                <button className="app-version" data-share-games aria-pressed={sharing} title="Skończone gry trafiają do twórcy bez nazw graczy: służą do wyrównywania sił i uczenia komputera. Kliknij, żeby to zmienić." onClick={() => { setShareGames(!sharing); setSharing(!sharing); }}>
                  {sharing ? 'Wysyłanie gier: włączone' : 'Wysyłanie gier: wyłączone'}
                </button>
              </div>
              <div className="stats-box" aria-label="Twoje partie">
                <div className="stats-title">Twoje partie</div>
                <div className="stats-grid">
                  <span>Rozegrane</span>
                  <b>{stats.finished}</b>
                  <span>Kooperacja</span>
                  <b>
                    <span className="win">{stats.coop.won} wygr.</span> · <span className="loss">{stats.coop.lost} przegr.</span>
                  </b>
                  <span>Potyczka</span>
                  <b>
                    <span className="win">{stats.skirmish.won} wygr.</span> · <span className="loss">{stats.skirmish.lost} przegr.</span>
                  </b>
                  {stats.arena.won + stats.arena.lost > 0 && (
                    <>
                      <span>Arena</span>
                      <b>
                        <span className="win">{stats.arena.won} wygr.</span> · <span className="loss">{stats.arena.lost} przegr.</span>
                      </b>
                    </>
                  )}
                  <span>Procent wygranych</span>
                  <b>{stats.winRate === null ? '—' : `${stats.winRate}%`}</b>
                  <span>Punkty</span>
                  <b className="points">{stats.points}</b>
                  {stats.reports > 0 && (
                    <>
                      <span>Zgłoszone błędy</span>
                      <b>{stats.reports}</b>
                    </>
                  )}
                </div>
                <button className="btn plate parch stats-more" onClick={onStats}>
                  Dokładne dane
                </button>
              </div>
            </div>
          </Frame>
        </div>
      )}

      {step === 'campaign' && <CampaignScreen onStart={onStart} onBack={() => setStep('mode')} onNovel={onNovel} />}
      {step === 'training' && <TrainingScreen onStart={onStart} onBack={() => setStep('mode')} />}
      {step === 'maps' && <MyMapsScreen onBack={() => setStep('mode')} onEdit={setEditing} onPlay={playMap} />}
      {step === 'expedition' && <ExpeditionScreen onStart={onStart} onLoad={onLoad} onBack={() => setStep('mode')} />}
      {step === 'mode' && (
        <Frame crest style={{ width: 'min(1100px, calc(96 * var(--vw)))', position: 'relative' }} innerClass="slate scroll" innerStyle={{ padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Ribbon style={{ width: 'min(520px, calc(90 * var(--vw)))', alignSelf: 'center' }}>Jaki tryb gry?</Ribbon>
          {!digital && <div style={{ fontSize: 14, color: 'var(--muted)', textAlign: 'center', marginTop: -6 }}>Wersja planszowa</div>}
          <div className={`opt-grid compact ${digital ? 'two' : 'three'}`} data-wizard-page="mode">
            {digital && newcomer && trainingCard}
            {digital && modeCard('pvp', 'Potyczka', 'rywal', TIPS.skirmish)}
            {!digital && [modeCard('pvp', 'Rywalizacja', 'rywal', TIPS.pvp), modeCard('coop', 'Kooperacja', 'koop', TIPS.coop), modeCard('arena', 'Arena', 'arena', TIPS.arenaMode)]}
            {digital && (
              <>
                <button className="opt-card" data-campaign-open onClick={() => setStep('campaign')}>
                  <span className="opt-card-img"><img src={asset('ikony/menu/kampania.webp')} alt="" /></span>
                  <span className="opt-card-title">Kampania</span>
                  <span className="opt-card-text">Dziesięć frakcji i dziesięć opowieści po osiem scenariuszy, a po nich pięć kampanii finałowych. Bohaterowie zachowują doświadczenie, umiejętności, artefakty i czary między scenariuszami.</span>
                </button>
                {modeCard('arena', 'Arena', 'arena', TIPS.arenaMode)}
                <button className="opt-card" data-expedition-open onClick={() => setStep('expedition')}>
                  <span className="opt-card-img"><img src={asset('ikony/menu/ekspedycja.webp')} alt="" /></span>
                  <span className="opt-card-title">Turniej</span>
                  <span className="opt-card-text">Osiem bitew na arenie pod rząd, jedno życie i relikwie po każdej wygranej. Jest też turniej dnia z rankingiem.</span>
                </button>
                <button className="opt-card" data-maps-open onClick={() => setStep('maps')}>
                  <span className="opt-card-img"><img src={asset('ui/menu/wlasne.webp')} alt="" /></span>
                  <span className="opt-card-title">Moje mapy</span>
                  <span className="opt-card-text">Kreator map: narysuj własną, sprawdź ją z botami, zagraj na niej i wyślij znajomym.</span>
                </button>
                {!newcomer && trainingCard}
              </>
            )}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>{backBtn('home')}</div>
        </Frame>
      )}
      {step === 'where' && (
        <Frame crest style={{ width: 'min(900px, calc(96 * var(--vw)))', position: 'relative' }} innerClass="slate scroll" innerStyle={{ padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Ribbon style={{ width: 'min(520px, calc(90 * var(--vw)))', alignSelf: 'center' }}>{intent === 'new' ? 'Gdzie grasz?' : 'Skąd wczytać grę?'}</Ribbon>
          <div className="opt-grid" data-wizard-page="where">
            <button className="opt-card" onClick={() => pickWhere('here')}>
              <span className="opt-card-img"><img src={asset('ui/menu/komputer.webp')} alt="" /></span>
              <span className="opt-card-title">Ten komputer</span>
              <span className="opt-card-text">Z botami albo z kimś przy jednym ekranie. Bez konta.</span>
            </button>
            <button className="opt-card" onClick={() => pickWhere('online')} title={online.title}>
              <span className="opt-card-img"><img src={asset('ui/menu/internet.webp')} alt="" /></span>
              <span className="opt-card-title">Przez internet</span>
              <span className="opt-card-text">{session ? 'Z innymi graczami, z rankingiem i zapisami na koncie.' : 'Wymaga konta: zalogujesz się albo założysz konto.'}</span>
            </button>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center' }}>{backBtn(intent === 'new' ? 'mode' : 'home')}</div>
        </Frame>
      )}

      {step === 'wizard' && (
        <NewGameWizard online={false} mode={wizardMode} digital={digital} initial={lastTable ? { ...lastTable, botLevel } : undefined} onBack={() => setStep('where')} onFinish={applyWizard} />
      )}

      {step === 'load' && (
        <Frame crest style={{ width: 'min(900px, calc(96 * var(--vw)))', position: 'relative' }} innerClass="slate scroll" innerStyle={{ padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Ribbon style={{ width: 'min(520px, calc(90 * var(--vw)))', alignSelf: 'center' }}>Zapisane gry</Ribbon>
          <div data-wizard-page="load" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {expeditionRun && (
              <div className="well" data-load-expedition style={{ padding: '8px 14px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <b style={{ color: '#F3D27A' }}>{expeditionRun.daily ? `Turniej dnia ${expeditionRun.daily}` : 'Turniej w toku'}</b>
                  <div style={{ fontSize: 14, color: 'var(--muted)' }}>{`Etap ${stageOf(expeditionRun.cleared).index + 1} z ${STAGES} · relikwie: ${expeditionRun.relics.length}`}</div>
                </div>
                <GameButton kind="main" icon="wczytaj" small onClick={() => setStep('expedition')}>Wznów</GameButton>
              </div>
            )}
            {autosave && (
              <div className="well" style={{ padding: '8px 14px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <b style={{ color: '#F3D27A' }}>Ostatnia partia (autozapis)</b>
                  <div style={{ fontSize: 14, color: 'var(--muted)' }}>{saveLabel}</div>
                </div>
                <button className="btn prim" style={{ padding: '6px 18px', fontSize: 17 }} onClick={() => onLoad(autosave)}>Wczytaj</button>
                {fileBtn('Ostatnia partia', autosave)}
              </div>
            )}
            {named.map((n) => (
              <div key={n.id} className="well" style={{ padding: '8px 14px', display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <b style={{ color: '#F3D27A' }}>{n.name}</b>
                  <div style={{ fontSize: 14, color: 'var(--muted)' }}>{new Date(n.savedAt).toLocaleString('pl-PL', { dateStyle: 'short', timeStyle: 'short' })} · {describeSave(n.save)}</div>
                </div>
                <button className="btn prim" style={{ padding: '6px 18px', fontSize: 17 }} onClick={() => onLoad(n.save)}>Wczytaj</button>
                {fileBtn(n.name, n.save)}
                <button className="btn plate parch" style={{ padding: '6px 12px', fontSize: 15 }} aria-label={`Usuń zapis ${n.name}`} onClick={() => { deleteNamedSave(n.id); setNamed(listNamedSaves()); }}>Usuń</button>
              </div>
            ))}
            {!autosave && !expeditionRun && named.length === 0 && <div style={{ textAlign: 'center', color: 'var(--muted)', fontStyle: 'italic' }}>Brak zapisanych gier. W trakcie partii zapiszesz ją w Opcjach („Zapisz grę”) albo przy wyjściu z gry.</div>}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap' }}>
            {backBtn('where')}
            <button className="btn plate parch" style={{ height: 52, padding: '0 24px', fontSize: 18 }} onClick={() => fileRef.current?.click()}>Wczytaj z pliku</button>
          </div>
          {loadError && <div style={{ fontSize: 15, color: '#F08A7A', textAlign: 'center' }}>{loadError}</div>}
        </Frame>
      )}
      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json"
        style={{ display: 'none' }}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          try {
            onLoad(parseSave(await f.text()));
          } catch (err) {
            setLoadError((err as Error).message);
          }
        }}
      />

      {step === 'table' && helpFor !== null && seats[helpFor] && (
        <HelpDialog name={seats[helpFor].name} helps={helpsOf(seats[helpFor])} settlements={digital && Boolean(resolved.kingdom)} onChange={(help) => update(helpFor, { help, child: undefined })} onClose={() => setHelpFor(null)} />
      )}
      {step === 'table' && (
        <div className="main-row setup-row" style={{ position: 'relative', width: '100%', maxWidth: 1400 }}>
          <Frame crest className="grow" innerClass="slate scroll" innerStyle={{ padding: '20px 26px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Ribbon style={{ width: 'min(520px, calc(90 * var(--vw)))', alignSelf: 'center' }}>Miejsca przy stole</Ribbon>
            {!digital && <div style={{ fontSize: 14, color: 'var(--muted)', textAlign: 'center', marginTop: -6 }}>Wersja planszowa</div>}
            {levelsAtBots && seats.some((s) => s.controller === 'bot') && (pastWizard ? <DifficultyPicker value={botLevel} onChange={setBotLevel} /> : <DifficultyLine value={botLevel} />)}
            {roleGoal ? (
              <div className="role-columns" data-role-columns>
                {(['dawn', 'horde'] as const).map((side) => (
                  <div key={side} className="role-col" data-role-col={side} style={{ '--team-tint': SEAT_TINT[roleRandom[side] ? 'random' : roleRace[side]] } as React.CSSProperties}>
                    <div className="role-col-head">
                      {roleRandom[side] ? <RandomIcon size={34} /> : <img src={asset(`cards/crests/${roleRace[side]}.png`)} alt="" />}
                      <span className="lbl">{ROLE_NAMES[roleGoal][side]}</span>
                    </div>
                    <div className="lbl">Frakcja drużyny</div>
                    <FactionPicks
                      randomLast label="Frakcja drużyny" data-role-factions={side} offered={openFactions()} chosen={roleRandom[side] ? 'random' : roleRace[side]}
                      onPick={(f) => pickRoleRace(side, f)} onRandom={() => drawRole(side)} tip="Losowa frakcja drużyny (i bohaterowie): wylosuję ją przy starcie gry"
                    />
                    <div className="lbl">Gracze</div>
                    {seats.map((s, i) => ((s.faction === 'horde' ? 'horde' : 'dawn') === side ? seatRow(s, i) : null))}
                    {seats.length < maxSeats && (
                      <button className="btn plate parch seat-add" data-add-seat={side} onClick={() => addSeat(side)}><span className="plus">+</span> Dodaj gracza</button>
                    )}
                  </div>
                ))}
              </div>
            ) : seats.map(seatRow)}
            {seats.length < maxSeats && mode !== 'arena' && !roleGoal && (
              <button className="btn plate parch seat-add" data-add-seat onClick={() => addSeat()}><span className="plus">+</span> Dodaj gracza</button>
            )}
            {mode === 'coop' && (
              <div style={{ fontSize: 15, color: 'var(--muted)' }}>
                Zło prowadzi automat: tylu bohaterów Hordy, ilu bohaterów Przymierza{rules.minEvilHeroes > 1 ? `, ale co najmniej ${rules.minEvilHeroes === 2 ? 'dwóch' : rules.minEvilHeroes}` : ''}
                {rules.extraEvilHero ? ' — i jeszcze jeden' : ''}.{rules.hordeRespawn ? ' Gdy polegną wszyscy, w bazie Hordy pojawia się kolejny.' : ''}
              </div>
            )}
            <div className="lbl" style={{ marginTop: 6 }}>Opcje</div>
            <label style={{ fontSize: 16 }}>
              <input
                type="checkbox"
                checked={tutorial}
                onChange={(e) => {
                  setTutorial(e.target.checked);
                  setTutorialEnabled(e.target.checked);
                }}
              />{' '}
              Samouczek (podpowiedzi w pierwszej partii)
            </label>
            {fullscreenSupported() && (
              <label style={{ fontSize: 16 }} data-fullscreen-control title="Gra przechodzi na pełny ekran przy pierwszym kliknięciu albo klawiszu — jak F11 w przeglądarce. Esc wraca do okna.">
                <input
                  type="checkbox"
                  checked={fullscreen}
                  onChange={(e) => {
                    setFullscreen(e.target.checked);
                    setAutoFullscreen(e.target.checked);
                  }}
                />{' '}
                Pełny ekran przy uruchomieniu
              </label>
            )}
            {block && (
              <div role="alert" className={`table-block${blocked ? '' : ' warn'}`} data-table-block={blocked ? 'hold' : 'warn'}>
                {blockReason(block).map((line) => <span key={line}>{line}</span>)}
                {blocked && block.players === 1 && <span>Dodaj drugiego gracza albo bota po każdej stronie.</span>}
                {blocked && block.players === 2 && <span>Zostaw po jednym graczu na stronę albo zmień mapę.</span>}
                {blocked && !block.players && <span>Wróć i zmień mapę albo cel.</span>}
                {blocked && block.players === 1 && seats.length < maxSeats && (
                  <button className="btn plate parch" data-fill-sides onClick={fillSides} style={{ padding: '4px 16px', fontSize: 16 }}>{mode === 'coop' ? 'Dodaj drugiego gracza (bota)' : 'Dodaj bota do każdej strony'}</button>
                )}
              </div>
            )}
            {mapError && <div role="alert" style={{ textAlign: 'center', color: '#F3A27A', fontSize: 16 }} data-map-error>Na tej mapie nie da się ułożyć gry przy takim stole. Usuń gracza albo zmień mapę w kreatorze.</div>}
            {tooMany && <div role="alert" style={{ textAlign: 'center', color: '#F3A27A', fontSize: 16 }} data-too-many>{`Przy stole może być najwyżej ${maxFactions} frakcje: zmień frakcję jednego z graczy albo zostaw ją losową.`}</div>}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap', marginTop: 8 }}>
              {backBtn('wizard')}
              <GameButton kind="main" icon="korona" disabled={!valid} onClick={startGame}>
                Rozpocznij grę
              </GameButton>
            </div>
          </Frame>
          <div className="side faction-side">
            <Frame className="fp-frame" innerClass="slate scroll" innerStyle={{ padding: '14px 18px' }}>
              <FactionPanel
                race={panelRace} look={look} onLook={showUnit}
                tavern={Boolean(resolved.realm)} commanders={digital && !arena ? Object.values(COMMANDERS[panelRace]) : []} supports={digital ? supportsOf(panelRace) : FACTION_PACKS[panelRace].supports}
              />
            </Frame>
            <Frame className="fp-frame look" innerClass="slate scroll" innerStyle={{ padding: '14px 18px' }}>
              <UnitLook unitId={look} digital={digital} />
            </Frame>
          </div>
        </div>
      )}
    </div>
  );
}
