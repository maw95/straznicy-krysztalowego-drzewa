// Why one side wins the goal Artefakt (backlog, balance 23.12): two Normal bots, the Przymierze against the Horde; who lifts the artifact first, how often the
// first carrier wins, how many rounds and hero defeats, wins by hero and by the Horde's hero.   npx tsx scripts/sim/artefakt-wyscig.ts [tier = empire] [games = 200] [from = 0]
import './override';
import { chooseAction } from '../../src/engine/ai';
import { FACTION_HEROES } from '../../src/engine/data';
import { applyActionInPlace, activeHero, createGame, moveAllowance, moveBreakdown } from '../../src/engine/game';
import { levelSettings } from '../../src/engine/types';
import { assignSlots, raceOf } from '../../src/engine/teams';

const TIERS = ['adventure', 'expedition', 'kingdom', 'economy', 'realm', 'empire'];
const at = TIERS.indexOf(process.argv[2] ?? 'empire');
const n = Number(process.argv[3] ?? 200);
const from = Number(process.argv[4] ?? 0);
const add = (m: Record<string, number[]>, k: string, v: number) => (m[k] ??= []).push(v);
const out: Record<string, number[]> = {};
for (let k = from; k < from + n; k++) {
  const races = (k % 2 ? ['horde', 'dawn'] : ['dawn', 'horde']) as Array<'dawn' | 'horde'>;
  const slots = assignSlots(races);
  const heroes = { dawn: FACTION_HEROES.dawn[Math.floor(k / 2) % 3], horde: FACTION_HEROES.horde[Math.floor(k / 6) % 3] };
  const base = levelSettings('normal', 'pvp');
  const s = createGame({ mode: 'pvp', mapSize: 'medium', battleMode: base.battleMode, seed: 5000 + k, seatLevels: true,
    seats: races.map((race, i) => ({ name: race + i, faction: slots[i], race, controller: 'bot', heroId: heroes[race], botLevel: 'normal' })),
    rules: { ...base.rules, ruleset: 'digital', objective: 'artifact', heroGrowth: at >= 1, kingdom: at >= 2, economy: at >= 3, realm: at >= 4, experimental: at >= 4, empire: at >= 5 } } as never);
  let first: string | null = null;
  const died = { dawn: 0, horde: 0 };
  const was: Record<string, boolean> = {};
  const moves = { dawn: 0, horde: 0, dn: 0, hn: 0 };
  let turn = '';
  for (let i = 0; i < 30000 && s.phase !== 'over'; i++) {
    const a = chooseAction(s);
    if (!a) break;
    try { applyActionInPlace(s, a); } catch { applyActionInPlace(s, s.phase === 'battle' ? { type: 'endActivation' } : { type: 'endTurn' }); }
    for (const h of Object.values(s.heroes)) {
      const r = raceOf(s, h.faction) as 'dawn' | 'horde';
      if (was[h.id] && !h.alive) died[r]++;
      was[h.id] = h.alive;
      if (!first && h.crystals.includes('artifact')) { first = r; add(out, 'runda pierwszego podniesienia', s.round); }
    }
    // The move points of every new turn on the map.
    const me = s.phase === 'battle' ? null : activeHero(s);
    if (me?.alive && `${s.round}:${me.id}` !== turn) {
      turn = `${s.round}:${me.id}`;
      const race = raceOf(s, me.faction);
      // Where the points come from, up to the round in which the artifact is usually lifted.
      if (s.round <= 7) for (const label of ['Leśny Tropiciel (umiejętność)', 'artefakty (buty)', 'Wilcze Legowisko']) add(out, `ruch do rundy 7: ${race} ${label}`, moveBreakdown(s).find((x) => x.label === label)?.points ?? 0);
      if (race === 'dawn') { moves.dawn += moveAllowance(s); moves.dn++; } else { moves.horde += moveAllowance(s); moves.hn++; }
    }
  }
  const w = s.winner && raceOf(s, s.winner as never);
  const dawn = w ? (w === 'dawn' ? 1 : 0) : 0.5;
  add(out, 'Przymierze wygrywa', dawn);
  add(out, `bohater ${heroes.dawn}`, dawn);
  add(out, `przeciw ${heroes.horde}`, dawn);
  add(out, 'Przymierze podnosi pierwsze', first === 'dawn' ? 1 : 0);
  if (first) add(out, 'pierwszy niosący wygrywa', first === w ? 1 : 0);
  add(out, 'rundy', s.round);
  add(out, 'limit rund', s.round >= s.roundLimit ? 1 : 0);
  add(out, 'śmierci bohatera Przymierza', died.dawn);
  add(out, 'śmierci bohatera Hordy', died.horde);
  add(out, 'ruch Przymierza', moves.dawn / Math.max(1, moves.dn));
  add(out, 'ruch Hordy', moves.horde / Math.max(1, moves.hn));
}
if (process.env.JSON_OUT) console.log(JSON.stringify(out));
else for (const [k, v] of Object.entries(out)) console.log(k.padEnd(34), (v.reduce((a, b) => a + b, 0) / v.length).toFixed(2), `(${v.length})`);
