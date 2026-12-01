// Who wins the goal Boss from which seat, and how (backlog 105 I): Przymierze–Horda, two Normal bots, seats swapped every other game.
// Usage: [BHP=<Boss Życie factor>] npx tsx scripts/sim/boss-miejsce.ts <tier = expedition> [games = 200] [map = medium]
//   Prints the first seat's wins, how the games ended (the Boss or the heroes' deaths) and the sequences of fights with the Boss (A = first seat).
import { chooseAction } from '../../src/engine/ai';
import { FACTION_HEROES, type FactionId } from '../../src/engine/data';
import { applyActionInPlace, createGame } from '../../src/engine/game';
import { levelSettings } from '../../src/engine/types';
import { assignSlots } from '../../src/engine/teams';
import { Rng } from '../../src/engine/rng';
const TIERS = ['adventure', 'expedition', 'kingdom', 'economy', 'realm', 'empire'];
const [tier, n0, size] = [process.argv[2] ?? 'expedition', Number(process.argv[3] ?? 200), process.argv[4] ?? 'medium'];
const at = TIERS.indexOf(tier);
const agg = { first: 0, firstHitFirst: 0, firstHitterWins: 0, fights: [0, 0], arrivalRound: [0, 0], draws: 0, games: 0, oneFight: 0, slainRound: 0, killerFightsMore: 0, hpTaken: [0,0] };
const pat: Record<string, number> = {};
for (let k = 0; k < n0; k++) {
  const rng = new Rng(k * 7919 + 17);
  const races: FactionId[] = k % 2 ? ['horde', 'dawn'] : ['dawn', 'horde'];
  const slots = assignSlots(races);
  const used = new Set<string>();
  const hero = (r: FactionId) => { const h = rng.pick(FACTION_HEROES[r].filter((x) => !used.has(x))); used.add(h); return h; };
  const base = levelSettings('normal', 'pvp');
  const s = createGame({ mode: 'pvp', mapSize: size, battleMode: base.battleMode, seed: k + 1, seatLevels: true,
    seats: races.map((race, i) => ({ name: race + i, faction: slots[i], race, controller: 'bot', heroId: hero(race), botLevel: 'normal' })),
    rules: { ...base.rules, ruleset: 'digital', objective: 'boss', bossHpFactor: Number(process.env.BHP ?? 1), ...(at >= 1 ? { heroGrowth: true } : {}), ...(at >= 2 ? { kingdom: true } : {}), ...(at >= 3 ? { economy: true } : {}), ...(at >= 4 ? { realm: true } : {}), ...(at >= 5 ? { empire: true } : {}) } } as any);
  let firstHitter: string | null = null; const fights: Record<string, number> = {}; const arrive: Record<string, number> = {};
  let inBossBattle = false; const seq: string[] = [];
  for (let i = 0; i < 30000 && s.phase !== 'over'; i++) {
    const a = chooseAction(s); if (!a) break;
    try { applyActionInPlace(s, a); } catch { applyActionInPlace(s, s.phase === 'battle' ? { type: 'endActivation' } : { type: 'endTurn' }); }
    const b = s.battle as any;
    const boss = b && s.boss && b.mapHex === s.boss.at;
    if (boss && !inBossBattle) { const t = b.attacker; fights[t] = (fights[t] ?? 0) + 1; arrive[t] ??= s.round; firstHitter ??= t; seq.push((t === slots[0] ? 'A' : 'B') + s.round); }
    inBossBattle = Boolean(boss);
  }
  agg.games++;
  const w = s.winner as string | null;
  if (!w || w === 'draw') { agg.draws++; continue; }
  if (w === slots[0]) agg.first++;
  if (firstHitter === slots[0]) agg.firstHitFirst++;
  if (firstHitter && w === firstHitter) agg.firstHitterWins++;
  agg.fights[0] += fights[slots[0]] ?? 0; agg.fights[1] += fights[slots[1]] ?? 0;
  agg.arrivalRound[0] += arrive[slots[0]] ?? 0; agg.arrivalRound[1] += arrive[slots[1]] ?? 0;
  const other = w === slots[0] ? slots[1] : slots[0];
  if ((fights[w] ?? 0) > (fights[other] ?? 0)) agg.killerFightsMore++;
  agg.slainRound += s.round;
  const why = s.boss!.slain ? 'boss' : 'heroes'; if (why === 'boss') { const key = seq.map((x) => x[0]).join('') + '>' + (w === slots[0] ? 'A' : 'B') + (seq.length > 1 && seq.at(-1)!.slice(1) === seq.at(-2)!.slice(1) ? ' (ta sama runda)' : ''); pat[key] = (pat[key] ?? 0) + 1; } (agg as any)[why] = ((agg as any)[why] ?? 0) + 1; if (why === 'heroes' && w === slots[0]) (agg as any).heroesFirst = ((agg as any).heroesFirst ?? 0) + 1; if (why === 'boss' && w === slots[0]) (agg as any).bossFirst = ((agg as any).bossFirst ?? 0) + 1;
}
const d = agg.games - agg.draws;
console.log(`${tier} ${size}: ${agg.games} gier, remisy ${agg.draws}; 1. miejsce wygrywa ${(100*agg.first/d).toFixed(0)}%; 1. miejsce pierwsze u Bossa ${(100*agg.firstHitFirst/d).toFixed(0)}%; pierwszy u Bossa wygrywa ${(100*agg.firstHitterWins/d).toFixed(0)}%`);
console.log(`walki z Bossem średnio 1./2.: ${(agg.fights[0]/d).toFixed(2)} / ${(agg.fights[1]/d).toFixed(2)}; runda pierwszej walki 1./2.: ${(agg.arrivalRound[0]/d).toFixed(1)} / ${(agg.arrivalRound[1]/d).toFixed(1)}; zabójca walczył więcej ${(100*agg.killerFightsMore/d).toFixed(0)}%; runda końca ${(agg.slainRound/d).toFixed(1)}`);
console.log(`koniec przez Bossa ${(agg as any).boss ?? 0} (1. miejsce ${(agg as any).bossFirst ?? 0}), przez śmierć bohaterów ${(agg as any).heroes ?? 0} (1. miejsce ${(agg as any).heroesFirst ?? 0})`);
console.log(Object.entries(pat).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => `${k}: ${v}`).join('\n'));
