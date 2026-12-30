// How hard each motif of neutral groups is, tier by tier: the same hero teams against every motif (bots on both sides).
// Usage: node --import tsx scripts/sim/motywy.ts [tier 0-2] [fights per motif=300]
import { groupPower, encounterUnits, type EncounterTier } from '../../src/engine/encounters';
import { ENCOUNTER_MOTIFS, UNITS, type EncounterMotif, type FactionId } from '../../src/engine/data';
import { PLAYABLE_IDS } from '../../src/engine/factions';
import { fightGuards } from '../../tests/helpers/guards';
import { Rng } from '../../src/engine/rng';

const tier = Number(process.argv[2] ?? 1) as EncounterTier;
const N = Number(process.argv[3] ?? 300);
const pct = (w: number, n: number) => `${Math.round((100 * w) / Math.max(1, n))}%`;
for (const motif of Object.keys(ENCOUNTER_MOTIFS) as EncounterMotif[]) {
  let won = 0;
  let power = 0;
  const lead: Record<string, { w: number; n: number }> = {};
  for (let i = 0; i < N; i++) {
    const units = encounterUnits(tier, motif, new Rng(1000 * tier + i + 1));
    const r = fightGuards(i + 1, PLAYABLE_IDS[i % PLAYABLE_IDS.length] as FactionId, tier, units);
    const c = (lead[units[0]] ??= { w: 0, n: 0 });
    c.n++;
    if (r.won) { won++; c.w++; }
    power += groupPower(units);
  }
  console.log(`tier ${tier} ${motif.padEnd(7)} hero wins ${pct(won, N).padStart(4)}  power ${(power / N).toFixed(1)}  ` + Object.entries(lead).map(([id, c]) => `${UNITS[id].name} ${pct(c.w, c.n)} (${c.n})`).join(', '));
}
