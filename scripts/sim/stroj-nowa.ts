// G2 of a faction that is not playable yet: greedy steps over its digital bonus (factionBonus.ts FACTION_DIGITAL_BONUS) until its mean win rate
// against the playable factions lies within 50 ± SIM_BAND (default 3), on whole bot games at Imperium (raport-frakcji.ts <faction>, base games only).
// The playable factions keep their bonuses. Step order like stroj-frakcje.ts: Życie of the supports (2 at a time when far off), then their Atak
// (once Życie has moved 4 from the start), then Życie of the heroes.
// Usage: npx tsx scripts/sim/stroj-nowa.ts <faction> [games = 1000] [steps = 10]     (SIM_WORKERS, SIM_GOALS as in raport-frakcji)
// SIM_TIER=expedition|kingdom|economy|realm tunes the faction's bonus of that level (TIER_BONUS), starting from its entry or the Imperium's bonus.
// Prints every step and the line to write into FACTION_DIGITAL_BONUS; state in .tmp/sim/stroj-nowa-<faction>.json (start again to continue).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { FACTION_DIGITAL_BONUS, TIER_BONUS, type FactionBonus } from '../../src/engine/factionBonus';

const f = process.argv[2];
const GAMES = Number(process.argv[3] ?? 1000);
const STEPS = Number(process.argv[4] ?? 10);
const BAND = Number(process.env.SIM_BAND ?? 3);
const TIER = process.env.SIM_TIER && process.env.SIM_TIER !== 'empire' ? process.env.SIM_TIER : null;
const STATE = `.tmp/sim/stroj-nowa-${f}${TIER ? `-${TIER}` : ''}.json`;
if (!f) throw new Error('Podaj frakcję.');

interface Step { bonus: FactionBonus; mean: number; perFoe: string }
const start: FactionBonus = (TIER ? TIER_BONUS[TIER]?.[f as never] : undefined) ?? FACTION_DIGITAL_BONUS[f as never] ?? { hero: { hp: 0, attack: 0 }, support: { hp: 0, attack: 0 } };
const steps: Step[] = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : [];

function measure(b: FactionBonus): { mean: number; perFoe: string } {
  const out = execFileSync('node', ['--import', 'tsx', 'scripts/sim/raport-frakcji.ts', f, String(GAMES)], {
    env: { ...process.env, SIM_PARTS: '-', SIM_OVERRIDE: JSON.stringify({ ...JSON.parse(process.env.SIM_OVERRIDE ?? '{}'), ...(TIER ? { tierBonus: { [TIER]: { [f]: b } } } : { digitalBonus: { [f]: b } }) }) },
    maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'ignore'],
  }).toString();
  const mean = Number(/Wygrane \(remis = pół\):\s+([\d.]+)%/.exec(out)?.[1]);
  const perFoe = /^przeciwnik\s+(.*)$/m.exec(out)?.[1] ?? '';
  if (!Number.isFinite(mean)) throw new Error(`Nie ma wyniku:\n${out}`);
  return { mean, perFoe };
}

const line = (b: FactionBonus) => `${f}: {hero: { hp: ${b.hero.hp}, attack: ${b.hero.attack} }, support: { hp: ${b.support.hp}, attack: ${b.support.attack} } },`;
let b: FactionBonus = steps.length ? steps[steps.length - 1].bonus : start;
for (let i = steps.length; i < STEPS; i++) {
  const r = measure(b);
  steps.push({ bonus: b, ...r });
  mkdirSync('.tmp/sim', { recursive: true });
  writeFileSync(STATE, JSON.stringify(steps, null, 1));
  console.log(`${f} krok ${i}: ${r.mean.toFixed(1)}%  ${JSON.stringify(b)}  |  ${r.perFoe}`);
  const off = r.mean - 50;
  if (Math.abs(off) <= BAND) break;
  // Two steps of the same sign the other way round means it crossed: stop at the closer one.
  const prev = steps[steps.length - 2];
  if (prev && (prev.mean - 50) * off < 0 && Math.abs(prev.mean - 50) <= BAND + 2 && Math.abs(off) <= BAND + 2) break;
  const dir = off < 0 ? 1 : -1;
  const size = Math.abs(off) > 10 ? 2 : 1;
  const next: FactionBonus = { hero: { ...b.hero }, support: { ...b.support } };
  if (Math.abs(next.support.hp + dir * size - start.support.hp) <= 4) next.support.hp += dir * size;
  else if (Math.abs(next.support.attack + dir - start.support.attack) <= 2) next.support.attack += dir;
  else next.hero.hp += dir;
  b = next;
}
const best = [...steps].sort((x, y) => Math.abs(x.mean - 50) - Math.abs(y.mean - 50))[0];
console.log(`=== ${f}${TIER ? ` (${TIER})` : ''}: najbliżej 50%: ${best.mean.toFixed(1)}%\n  ${line(best.bonus)}\n  ${best.perFoe}`);
