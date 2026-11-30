// Balancer of the playable factions on whole games (backlog 105 E): greedy steps over the digital bonuses (factionBonus.ts) until the mean win rate
// of every playable faction against the others lies within TARGET ± BAND. Each step measures the table with raport-frakcji.ts (the same games every
// time) and moves the faction farthest from the target by one point of Życie of its supports (then Atak of its supports, then Życie of its heroes).
// Usage: npx tsx scripts/sim/stroj-frakcje.ts [games per pair = 1008] [steps = 14] [--apply]
//   SIM_GOALS as in raport-frakcji (default here control,conquest,relic); SIM_BAND (default 3). Saves its state in .tmp/sim/stroj-frakcje.json after
//   every step (start again to continue); --apply writes src/engine/factionBonus.ts at the end.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { FACTION_PACKS, PLAYABLE_IDS } from '../../src/engine/factions';
import { FACTION_DIGITAL_BONUS, type FactionBonus } from '../../src/engine/factionBonus';

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const GAMES = Number(args[0] ?? 1008);
const STEPS = Number(args[1] ?? 14);
const BAND = Number(process.env.SIM_BAND ?? 3);
const GOALS = process.env.SIM_GOALS ?? 'control,conquest,relic';
const STATE = '.tmp/sim/stroj-frakcje.json';
const ids = [...PLAYABLE_IDS];

type Bonus = Record<string, FactionBonus>;
interface State { bonus: Bonus; history: Array<{ means: Record<string, number>; move?: string }> }
const start: State = existsSync(STATE) ? JSON.parse(readFileSync(STATE, 'utf8')) : { bonus: Object.fromEntries(Object.entries(FACTION_DIGITAL_BONUS).map(([k, v]) => [k, structuredClone(v)])), history: [] };

function measure(bonus: Bonus): Record<string, number> {
  const out = execFileSync('node', ['--import', 'tsx', 'scripts/sim/raport-frakcji.ts', String(GAMES)], {
    env: { ...process.env, SIM_GOALS: GOALS, SIM_OVERRIDE: JSON.stringify({ digitalBonus: bonus }) },
    encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'],
  });
  const means: Record<string, number> = {};
  for (const id of ids) {
    const line = out.split('\n').find((l) => l.startsWith(FACTION_PACKS[id].short.slice(0, 10).padEnd(10)) && l.includes('±'));
    if (!line) throw new Error(`Brak wiersza ${id}:\n${out}`);
    means[id] = Number(line.match(/([\d.]+)% ±/)![1]);
  }
  return means;
}

/** The lever a faction moves next: the one it has moved least so far, in the order support Życie, support Atak, hero Życie. */
function lever(st: State, id: string): ['support' | 'hero', 'hp' | 'attack'] {
  const used = (tag: string) => st.history.filter((h) => h.move?.startsWith(`${id} ${tag}`)).length;
  const order: Array<['support' | 'hero', 'hp' | 'attack']> = [['support', 'hp'], ['support', 'hp'], ['support', 'attack'], ['hero', 'hp']];
  const counts = order.map(([k, s]) => used(`${k}.${s}`));
  // Two Życie steps for every Atak step and every hero step.
  if (counts[0] < 2 * (counts[2] + 1)) return order[0];
  return counts[2] <= counts[3] ? order[2] : order[3];
}

const st = start;
mkdirSync('.tmp/sim', { recursive: true });
for (let step = st.history.length; step <= STEPS; step++) {
  const means = measure(st.bonus);
  const far = [...ids].sort((a, b) => Math.abs(means[b] - 50) - Math.abs(means[a] - 50))[0];
  const line = ids.map((id) => `${FACTION_PACKS[id].short} ${means[id].toFixed(1)}`).join(' · ');
  const entry: State['history'][number] = { means };
  if (Math.abs(means[far] - 50) <= BAND || step === STEPS) {
    st.history.push(entry);
    writeFileSync(STATE, JSON.stringify(st, null, 1));
    console.log(`krok ${step}: ${line} — ${Math.abs(means[far] - 50) <= BAND ? 'wszystkie w paśmie' : 'koniec kroków'}`);
    break;
  }
  const [kind, stat] = lever(st, far);
  const delta = means[far] > 50 ? -1 : 1;
  st.bonus[far][kind][stat] += delta;
  entry.move = `${far} ${kind}.${stat} ${delta > 0 ? '+1' : '-1'}`;
  st.history.push(entry);
  writeFileSync(STATE, JSON.stringify(st, null, 1));
  console.log(`krok ${step}: ${line} → ${entry.move}`);
}
console.log(JSON.stringify(st.bonus));

if (process.argv.includes('--apply')) {
  const path = 'src/engine/factionBonus.ts';
  const src = readFileSync(path, 'utf8');
  const body = Object.entries(st.bonus).map(([k, v]) => `  ${k}: {hero: { hp: ${v.hero.hp}, attack: ${v.hero.attack} }, support: { hp: ${v.support.hp}, attack: ${v.support.attack} } },`).join('\n');
  writeFileSync(path, src.replace(/export const FACTION_DIGITAL_BONUS[^=]*= \{[\s\S]*?\n\};/, (m) => `${m.slice(0, m.indexOf('{') + 1)}\n${body}\n};`));
  console.log(`Zapisano ${path}.`);
}
