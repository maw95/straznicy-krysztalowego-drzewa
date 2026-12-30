// Studies the games people played: how the author's (and the players') games went against what the bot would do in the same place. Report: rozgrywki/RAPORT.md,
// everything in numbers: rozgrywki/analiza.json (to dig in: each differing decision with the number of its move).
// Games: rozgrywki/*.json (written by the development server at each game played there, vite.config.ts) and, with --serwer, the new ones from the game server.
// Usage: npx tsx scripts/gry.ts [--serwer] [--gier=30] [file …]     or: make gry, make gry SERWER=1, make gry N=60
//   --gier: how many whole games the bot plays in the person's place (error of its win rate at 30: about ±18 points; it tells "easy" from "hard", not more).
//   --plan: no games are read; the plan's games are played by the bot, to check that they start, how long they are and how hard (docs/pomiary/PLAN_GIER.md); --tylko=1,2,A1 picks some.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { FACTION_NAMES, UNITS } from '../src/engine/data';
import { ruleTier } from '../src/engine/game';
import { BOT_LEVEL_NAMES, type Action, type BotLevel, type SetupOptions } from '../src/engine/types';
import { PLAN, plannedSetup } from '../src/ui/planGames';
import { botInstead, studyGame, type Growth, type PlayedGame, type Study } from './gry/analiza';

const DIR = 'rozgrywki';
const args = process.argv.slice(2);
const N = Number(args.find((a) => a.startsWith('--gier='))?.slice(7) ?? 30);

const GOALS: Record<string, string> = { crystals: 'Kryształy', control: 'Kontrola', survival: 'Przetrwanie', boss: 'Boss', artifact: 'Artefakt', conquest: 'Podbój', relic: 'Relikt' };
const TIER: Record<string, string> = { adventure: 'Przygoda', expedition: 'Wyprawa', kingdom: 'Osada', economy: 'Księstwo', realm: 'Królestwo', empire: 'Imperium' };
const MOVES: Partial<Record<Action['type'], string>> = {
  moveHero: 'ruch bohatera', endTurn: 'koniec tury', switchHero: 'zmiana bohatera', chooseSkill: 'wybór umiejętności', chooseTreasure: 'wybór skarbu', equipArtifact: 'założenie artefaktu',
  unequipArtifact: 'zdjęcie artefaktu', passArtifact: 'przekazanie artefaktu', useMapItem: 'skarb na mapie', selectSupports: 'wybór pomocników', deployUnits: 'rozstawienie', battleMove: 'ruch w bitwie',
  battleAttack: 'atak', battleAbility: 'zdolność', battleItem: 'skarb w bitwie', endActivation: 'koniec aktywacji', kingdomBuild: 'budowa', kingdomRecruit: 'rekrutacja', kingdomHeal: 'leczenie',
  kingdomBuyArtifact: 'kupno artefaktu', kingdomSellArtifact: 'sprzedaż artefaktu', kingdomTrade: 'handel', kingdomSwap: 'zamiana surowców', kingdomExchange: 'wymiana surowców', kingdomDwelling: 'siedlisko',
  kingdomLearn: 'nauka czaru', battleSpell: 'czar w bitwie', mapSpell: 'czar na mapie', kingdomHire: 'najęcie dowódcy', kingdomRansom: 'wykup bohatera', kingdomGarrison: 'garnizon', battleCatapult: 'katapulta',
  hutDeliver: 'oddanie zlecenia', chestTake: 'skrzynia', kingdomForgeRune: 'runa', kingdomRefuge: 'Ostoja', sneakHero: 'przemyt', gateHero: 'Brama Wydm', pickGear: 'wybór artefaktu (arena)', pickSpells: 'wybór czarów (arena)',
};
const move = (t: string) => MOVES[t as Action['type']] ?? t;
const unit = (id: string) => UNITS[id]?.name ?? id;
const pct = (x: number) => `${Math.round(x * 100)}%`;
const signed = (x: number) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(2).replace('.', ',')}`;
const levelOfFoes = (s: SetupOptions): BotLevel | null => (s.seats.find((x) => x.controller === 'bot')?.botLevel ?? (s.mode === 'arena' ? (s.botLevel as BotLevel) : undefined)) ?? null;
const tierName = (s: SetupOptions) => (s.mode === 'arena' ? 'Arena' : (TIER[ruleTier(s.rules)] ?? ruleTier(s.rules)));

function localGames(files: string[]): PlayedGame[] {
  return files.flatMap((f) => {
    const d = JSON.parse(readFileSync(f, 'utf8'));
    const save = d.save ?? d;
    if (!save.setup || !Array.isArray(save.actions)) return [];
    return [{ name: f.replace(/^.*\//, '').replace(/\.json$/, ''), source: d.source ?? 'local', setup: save.setup, actions: save.actions, result: d.result ?? null, version: d.commit ?? d.gameVersion ?? save.version, dirty: d.dirty, plan: d.plan, startedAt: d.startedAt, updatedAt: d.updatedAt } as PlayedGame];
  });
}

/** The new games of the server, each saved as a file of ours; access is the logged-in `fly`, as in scripts/zgloszenia.ts. */
async function fetchServer() {
  const APP = 'straznicy-backend';
  const run = (command: string) => execFileSync('fly', ['ssh', 'console', '--app', APP, '--command', command], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 256 * 1024 * 1024 });
  for (let i = 0; i < 10 && !(await fetch(`https://${APP}.fly.dev/health`).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 2000));
  mkdirSync(DIR, { recursive: true });
  for (let total = 0; ; ) {
    const found = run('node /app/dist/reports-cli.js games').match(/---BEGIN GAMES---\s+([\s\S]*?)\s+---END GAMES---/);
    if (!found) throw new Error('Serwer nie odpowiedział listą partii (czy jest na nim wersja, która je zapisuje?).');
    const games = JSON.parse(gunzipSync(Buffer.from(found[1].replace(/\s+/g, ''), 'base64')).toString('utf8')) as Array<{ id: number; createdAt: string; branchOf?: unknown }>;
    for (const g of games) writeFileSync(join(DIR, `serwer-${g.id}.json`), JSON.stringify(g));
    if (games.length) run(`node /app/dist/reports-cli.js games-ack ${games.map((g) => g.id).join(',')}`);
    total += games.length;
    if (games.length < 200) return console.log(`Z serwera: ${total} nowych partii.`);
  }
}

// ------------------------------------------------------------------ the plan, checked by the bot

if (args.includes('--plan')) {
  console.log('Partie planu rozegrane przez bota w miejscu gracza (bez pomyłek):');
  const only = args.find((a) => a.startsWith('--tylko='))?.slice(8).split(',');
  for (const p of PLAN.filter((x) => !only || only.includes(x.id))) {
    const setup = plannedSetup(p.id, 1000)!;
    const all = Array.from({ length: 4 }, (_, k) => botInstead(plannedSetup(p.id, 1000 + k * 77)!, setup.seats[0].faction, Math.ceil(N / 4)));
    const games = all.reduce((n, b) => n + b.games, 0);
    const moves = all.reduce((n, b) => n + Object.values(b.moves).reduce((a, x) => a + x, 0) / all.length, 0);
    console.log(`${p.id.padStart(3)}  ${tierName(setup).padEnd(10)} ${(p.tier === 'arena' ? '-' : GOALS[p.goal]).padEnd(10)} ${FACTION_NAMES[p.me[0]]} (${unit(p.me[1])}) – ${FACTION_NAMES[p.foe[0]]} (${unit(p.foe[1])}), ${BOT_LEVEL_NAMES[p.level]}, ${p.size}/${p.shape}: bot wygrywa ${pct(all.reduce((n, b) => n + b.wins, 0) / games)} (${games} gier), rund ${(all.reduce((n, b) => n + b.rounds, 0) / all.length).toFixed(1)}, ruchów gracza ${Math.round(moves)}`);
  }
  process.exit(0);
}

// ------------------------------------------------------------------ the games

if (args.includes('--serwer')) await fetchServer();
const files = args.filter((a) => !a.startsWith('--'));
const paths = files.length ? files : existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith('.json') && f !== 'analiza.json').sort().map((f) => join(DIR, f)) : [];
const studies: Study[] = [];
const skipped: string[] = [];
for (const g of localGames(paths)) {
  if (g.actions.length < 10) continue;
  const s = studyGame(g);
  if (!s) {
    skipped.push(`${g.name}: ludzie po obu stronach`);
    continue;
  }
  // The online game's simultaneous rounds are stored with their branches: such a list of moves does not replay in a row.
  if (!s.faithful) {
    skipped.push(`${g.name}: nie odtwarza się dzisiejszymi zasadami (grana w wersji ${g.version ?? '?'}${g.dirty ? ' z niezapisanymi zmianami' : ''}); w osobnym worktree tej wersji da się ją przeanalizować`);
    continue;
  }
  s.baseline = botInstead(g.setup, s.side, N);
  studies.push(s);
  console.log(`${g.name}: ${s.won === null ? 'nieskończona' : s.won ? 'wygrana' : 'przegrana'}, runda ${s.rounds}, zgodność z botem ${pct(s.same / Math.max(1, s.decisions))}, bot w tym miejscu wygrywa ${pct(s.baseline.wins / N)}`);
}
if (!studies.length) {
  console.log(['Brak partii do analizy. Zagraj na serwerze deweloperskim gry (zapisują się same w rozgrywki/).', ...skipped].join('\n'));
  process.exit(0);
}

const done = studies.filter((s) => s.won !== null);
const md: string[] = [`# Rozegrane partie: ${studies.length} (skończonych ${done.length})`, '', `Analiza: \`make gry\`. „Bot w tym miejscu”: ta sama partia zagrana ${N} razy przez bota na miejscu gracza (bez pomyłek).`, ''];
const table = (head: string[], rows: Array<Array<string | number>>) => md.push(`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.join(' | ')} |`), '');

md.push('## Partie', '');
table(
  ['plan', 'partia', 'zasady', 'cel', 'gracz', 'przeciwnik', 'trudność', 'wynik', 'rund', 'bot w tym miejscu', 'zgodność', 'bitwy: Ty − bot'],
  studies.map((s) => {
    const level = levelOfFoes(s.game.setup);
    const edge = s.fights.length ? s.fights.reduce((n, f) => n + f.score - f.bot, 0) / s.fights.length : 0;
    return [s.game.plan ?? '', s.game.name, tierName(s.game.setup), GOALS[s.game.setup.rules.objective ?? 'crystals'], FACTION_NAMES[s.race as 'dawn'], s.foes.map((f) => FACTION_NAMES[f as 'dawn']).join(', '), level ? BOT_LEVEL_NAMES[level] : '-',
      s.won === null ? 'nieskończona' : s.won ? 'wygrana' : `przegrana (${s.reason})`, s.rounds, pct(s.baseline!.wins / N), pct(s.same / Math.max(1, s.decisions)), s.fights.length ? signed(edge) : '-'];
  }),
);

md.push('## Trudność: wyniki ludzi a bot w tym samym miejscu', '');
const groups = (of: (s: Study) => string) => [...new Set(done.map(of))].sort().map((k) => {
  const g = done.filter((s) => of(s) === k);
  return [k, g.length, g.filter((s) => s.won).length, pct(g.filter((s) => s.won).length / g.length), pct(g.reduce((n, s) => n + s.baseline!.wins / N, 0) / g.length)];
});
if (done.length) {
  const head = ['', 'partii', 'wygranych', 'wygrywa człowiek', 'wygrywa bot'];
  table(head, groups((s) => BOT_LEVEL_NAMES[levelOfFoes(s.game.setup)!] ?? 'bez poziomu'));
  table(head, groups((s) => FACTION_NAMES[s.race as 'dawn']));
  table(head, groups((s) => GOALS[s.game.setup.rules.objective ?? 'crystals']));
  table(head, groups((s) => tierName(s.game.setup)));
}

const fights = studies.flatMap((s) => s.fights.map((f) => ({ ...f, game: s.game.name })));
if (fights.length) {
  md.push('## Bitwy', '', 'Wynik bitwy od −1 (stracone wszystko, wróg cały) do +1 (odwrotnie), liczony potencjałem jednostek. Bot rozegrał każdą od tego samego początku 12 razy.', '');
  table(['rodzaj', 'bitew', 'wygrane człowieka', 'wygrane bota', 'średnia człowieka', 'średnia bota', 'różnica'], (['heroes', 'neutral'] as const).filter((k) => fights.some((f) => f.kind === k)).map((k) => {
    const g = fights.filter((f) => f.kind === k);
    const mean = (of: (f: (typeof g)[number]) => number) => g.reduce((n, f) => n + of(f), 0) / g.length;
    return [k === 'heroes' ? 'z bohaterem' : 'z neutralnymi', g.length, pct(mean((f) => Number(f.won))), pct(mean((f) => f.botWins / f.tries)), signed(mean((f) => f.score)), signed(mean((f) => f.bot)), signed(mean((f) => f.score - f.bot))];
  }));
  const rows = (list: typeof fights) => list.map((f) => [f.game, `runda ${f.round}, ruch ${f.at}`, f.attacked ? 'atak' : 'obrona', f.foe.split(', ').map(unit).join(', '), signed(f.score), signed(f.bot), f.lost.map(unit).join(', ') || '-']);
  const byGap = [...fights].sort((a, b) => b.score - b.bot - (a.score - a.bot));
  const head = ['partia', 'gdzie', 'strona', 'przeciw', 'człowiek', 'bot', 'stracone'];
  md.push('**Tu bot ma się czego uczyć (człowiek wyszedł z bitwy dużo lepiej):**', '');
  table(head, rows(byGap.filter((f) => f.score - f.bot > 0.15).slice(0, 12)));
  md.push('**Tu bot poradziłby sobie lepiej:**', '');
  table(head, rows(byGap.reverse().filter((f) => f.score - f.bot < -0.15).slice(0, 12)));
}

md.push('## Co człowiek robi częściej, a co rzadziej niż bot', '', 'Średnio na partię; bot: ta sama partia zagrana w całości przez bota. Tylko skończone partie.', '');
if (done.length) {
  const per: Record<string, { me: number; bot: number }> = {};
  for (const s of done) {
    for (const [t, c] of Object.entries(s.byType)) (per[t] ??= { me: 0, bot: 0 }).me += c.person / done.length;
    for (const [t, c] of Object.entries(s.baseline!.moves)) (per[t] ??= { me: 0, bot: 0 }).bot += c / done.length;
  }
  table(['ruch', 'człowiek', 'bot', 'różnica'], Object.entries(per).sort((a, b) => Math.abs(b[1].me - b[1].bot) - Math.abs(a[1].me - a[1].bot)).map(([t, v]) => [move(t), v.me.toFixed(1), v.bot.toFixed(1), signed(v.me - v.bot)]));
}

md.push('## Najczęstsze różnice w decyzjach', '', 'W tej samej chwili człowiek zrobił jedno, a bot zrobiłby drugie (różne cele tego samego rodzaju ruchu też się liczą).', '');
const pairs: Record<string, { n: number; games: Set<string>; example: string }> = {};
for (const s of studies) for (const d of s.differences) {
  const k = `${move(d.person.type)} | ${move(d.bot.type)}`;
  const p = (pairs[k] ??= { n: 0, games: new Set(), example: `${s.game.name}, ruch ${d.at}` });
  p.n++;
  p.games.add(s.game.name);
}
table(['człowiek', 'bot', 'razy', 'partii', 'przykład'], Object.entries(pairs).sort((a, b) => b[1].n - a[1].n).slice(0, 25).map(([k, p]) => [k, p.n, p.games.size, p.example]));

md.push('## Rozwój strony gracza: człowiek a bot w tym samym miejscu', '');
const FIELDS: Array<[keyof Growth, string]> = [['strength', 'siła drużyny'], ['supports', 'pomocnicy'], ['level', 'poziom bohatera'], ['artifacts', 'artefakty'], ['gold', 'złoto w zapasie'], ['resources', 'surowce w zapasie'], ['settlements', 'osady'], ['buildings', 'budynki']];
const big = Math.max(...studies.map((s) => s.rounds));
const marks = [2, 4, 6, 8, 10, 13, 16, 20, 25, 30].filter((r) => r <= big);
table(['', ...marks.map((r) => `runda ${r}`)], FIELDS.map(([f, name]) => [name, ...marks.map((r) => {
  const both = studies.flatMap((s) => {
    const me = s.growth.find((x) => x.round === r)?.me;
    const bot = s.baseline!.growth.find((x) => x.round === r)?.me;
    return me && bot ? [[me[f], bot[f]]] : [];
  });
  if (!both.length) return '-';
  const mean = (i: number) => both.reduce((n, x) => n + x[i], 0) / both.length;
  return f === 'strength' ? `${pct(mean(0) / Math.max(1, mean(1)))} siły bota` : `${mean(0).toFixed(1)} / ${mean(1).toFixed(1)}`;
})]));
md.push('Zapis „człowiek / bot”, średnio z partii, które doszły do tej rundy.', '');
if (skipped.length) md.push('## Pominięte', '', ...skipped.map((x) => `- ${x}`), '');

mkdirSync(DIR, { recursive: true });
writeFileSync(join(DIR, 'RAPORT.md'), md.join('\n'));
writeFileSync(join(DIR, 'analiza.json'), JSON.stringify(studies.map((s) => ({ ...s, game: { ...s.game, setup: undefined, actions: undefined } }))));
console.log(`\nRaport: ${DIR}/RAPORT.md (liczby: ${DIR}/analiza.json)`);
