// The test hook of the game screen: ?steps= builds a game from the address and lets the bots play it (App.tsx starts it).

import { assignSlots, seatTable } from '../engine/teams';
import { chooseAction } from '../engine/ai';
import { FACTION_HEROES, UNITS, type FactionId } from '../engine/data';
import { activeHero, applyAction, createGame, currentActor } from '../engine/game';
import { neighborKeys } from '../engine/hex';
import { seeHex, tileCost } from '../engine/map';
import { arenaSetup, DEFAULT_RULES, type Level, type Action, type GameState, type SetupOptions } from '../engine/types';
import { ARTIFACT_BY_ID } from '../engine/sites';
import type { SkillId } from '../engine/growth';

/** Test hook: ?races=herds,horde (with mode=pvp, human seats) puts these races at the table, e.g. to look at the graphics of a new faction. */
function racesSeats(q: URLSearchParams) {
  const races = (q.get('races') ?? '').split(',').filter((r) => r in FACTION_HEROES);
  if (q.get('mode') !== 'pvp' || races.length < 2) return null;
  const slots = assignSlots(races as never);
  return races.map((race, i) => ({ name: `G${i + 1}`, faction: slots[i], race, controller: 'human' as const, heroId: (i === 0 && q.get('hero')) || (FACTION_HEROES as Record<string, string[]>)[race][0] })) as never;
}

/**
 * Test hook: ?seed=12&steps=40&mode=pvp starts a bot game and fast-forwards it (screenshots and browser checks; see `make zrzut`).
 * Returns the game and the actions played, or null without ?steps=.
 */
export function testGameFromUrl(q: URLSearchParams): { state: GameState; actions: Action[] } | null {
  if (!q.has('steps')) return null;
  const actions: Action[] = [];
  // ?foebot=1 (rivalry): the second player (Bartek, Horda) is a bot (?mebot=1 the first, Ala, with ?encounter=0 a bot battle at the start), for watching a bot's turn and its battles (backlog 107, 108).
  // ?sides=3 or 4 (rivalry) adds bot sides of the placeholder factions (the next factions do not exist yet), on a rectangle map of size medium or more.
  const mode = q.get('mode') === 'pvp' ? 'pvp' : 'coop';
  const human = q.get('human') !== '0';
  const digital = q.get('ruleset') !== 'board';
  // ?mode=arena starts an arena duel (?hero= for Przymierze), e.g. ?mode=arena&ruleset=digital&steps=60&until=battle.
  const arena = q.get('mode') === 'arena' ? arenaSetup(seatTable([{ name: 'Gracz 1', faction: 'dawn', race: (q.get('race') ?? 'dawn') as FactionId, controller: human ? 'human' : 'bot', heroId: q.get('hero') ?? (q.get('race') ? FACTION_HEROES[q.get('race') as FactionId][0] : 'goldDragon') }, { name: 'Gracz 2', faction: 'horde', race: (q.get('foerace') ?? 'horde') as FactionId, controller: 'bot', heroId: q.get('foe') ?? (q.get('foerace') ? FACTION_HEROES[q.get('foerace') as FactionId][0] : 'werewolfLord') }]), Number(q.get('seed') ?? 1), (q.get('level') as Level | null) ?? 'normal', q.get('size') === '6' ? 6 : 3) : null;
  let s = createGame(arena ? { ...arena, rules: { ...arena.rules, ...(digital ? { ruleset: 'digital' as const } : {}) } } : {
    mode,
    mapSize: (q.get('size') as SetupOptions['mapSize']) ?? 'short',
    ...(['rectangle', 'ring', 'islands', 'custom'].includes(q.get('shape') ?? '') ? { mapShape: q.get('shape') as 'rectangle' | 'ring' | 'islands' | 'custom', customMapId: q.get('map') ?? undefined } : {}),
    battleMode: q.get('battle') === 'board' ? 'board' : 'arena',
    seed: Number(q.get('seed') ?? 1),
    // ?abilities=0&treasures=0 switch simplifications on, ?dice=1 the die, ?objective=control the control points goal.
    rules: { ...DEFAULT_RULES, abilities: q.get('abilities') !== '0', treasures: q.get('treasures') !== '0', useDice: q.get('dice') === '1', ...(['growth', 'kingdom', 'economy', 'realm', 'empire'].some((k) => q.get(k) === '1') ? { heroGrowth: true } : {}), ...(['kingdom', 'economy', 'realm', 'empire'].some((k) => q.get(k) === '1') ? { kingdom: true } : {}), ...(q.get('economy') === '1' || q.get('realm') === '1' || q.get('empire') === '1' ? { economy: true } : {}), ...(q.get('realm') === '1' || q.get('empire') === '1' ? { realm: true, ...(q.get('experimental') !== '0' ? { experimental: true } : {}) } : {}), ...(q.get('empire') === '1' ? { empire: true } : {}), ...(q.get('ruleset') !== 'board' ? { ruleset: 'digital' as const } : {}), ...(['control', 'survival', 'boss', 'artifact', 'conquest', 'relic'].includes(q.get('objective') ?? '') ? { objective: q.get('objective') as 'control' | 'survival' | 'boss' | 'artifact' | 'conquest' | 'relic' } : {}) },
    seats: racesSeats(q) ??
      (mode === 'coop'
        ? [{ name: 'Gracz 1', faction: 'dawn' as const, controller: human ? ('human' as const) : ('bot' as const), heroId: q.get('hero') ?? 'goldDragon', ...(q.get('child') === '1' ? { child: true } : {}) }, { name: 'Gracz 2', faction: 'dawn' as const, controller: 'bot' as const, heroId: 'unicornKing' }].slice(0, Number(q.get('players') ?? 2))
        : [{ name: 'Ala', faction: 'dawn', controller: q.get('mebot') === '1' ? 'bot' : 'human', heroId: 'ancientBear' }, { name: 'Bartek', faction: 'horde', controller: q.get('foebot') === '1' ? 'bot' : 'human', heroId: 'werewolfLord' }, ...(Number(q.get('sides')) >= 3 ? [{ name: 'Bot 3', faction: 'third' as const, controller: 'bot' as const, heroId: 'unicornKing' }] : []), ...(Number(q.get('sides')) >= 4 ? [{ name: 'Bot 4', faction: 'fourth' as const, controller: 'bot' as const, heroId: 'blackDragon' }] : [])]),
  });
  // ?skills=treasureHunter,treasureHunter gives every hero those skills from the start (for looking at their dialogs).
  if (q.get('skills')) for (const h of Object.values(s.heroes)) h.skills = q.get('skills')!.split(',') as SkillId[];
  if (q.get('pack')) for (const h of Object.values(s.heroes)) h.pack = q.get('pack')!.split(',').filter((id) => ARTIFACT_BY_ID[id]);
  if (q.get('gear')) for (const h of Object.values(s.heroes)) h.gear = Object.fromEntries(q.get('gear')!.split(',').filter((id) => ARTIFACT_BY_ID[id]).map((id) => [ARTIFACT_BY_ID[id].slot, id]));
  // ?kingdom=1 (level 3): ?gold=20 gives the factions that much gold.
  if (s.kingdom && q.get('gold')) for (const f of ['dawn', 'horde'] as const) s.kingdom.gold[f] = Number(q.get('gold'));
  // ?economy=1 (level 4): ?res=9 gives the factions that much of every resource.
  // ?built=barracks,market puts these buildings (level 1) in the settlements of both factions, for checks that need a ready tree.
  if (s.kingdom && q.get('built')) for (const st of Object.values(s.kingdom.settlements)) for (const b of q.get('built')!.split(',')) st.buildings[b.replace(/\d$/, '') as keyof typeof st.buildings] = Number(b.match(/\d$/)?.[0] ?? 1);
  // fallen=1 (levels Królestwo, Imperium): the first player's main hero has fallen a round ago and awaits its ransom.
  if (s.kingdom && q.get('fallen') === '1') {
    const h = s.heroes[s.turnOrder[0]];
    h.alive = false;
    h.fallen = s.round - 1;
  }
    if (s.kingdom?.res && q.get('res')) for (const f of ['dawn', 'horde'] as const) s.kingdom.res[f] = { wood: Number(q.get('res')), ore: Number(q.get('res')), dust: Number(q.get('res')) };
  // ?economy=1&near=hut|mill|well|store stands the active hero next to the first such place (to walk in by a click).
  if (s.kingdom && q.get('near')) {
    const want = q.get('near')!;
    const hex = want === 'hut' ? Object.keys(s.kingdom.huts ?? {})[0] : want === 'mine' ? Object.keys(s.kingdom.mines)[0] : Object.entries(s.kingdom.objects ?? {}).find(([, o]) => o.kind === want)?.[0];
    const hero = activeHero(s);
    const next = hex && hero ? neighborKeys(hex).find((k) => s.tiles[k] && tileCost(s.tiles[k]) !== null && !s.tiles[k].crystalId && !s.tiles[k].place) : null;
    if (hex && hero && next) {
      hero.pos = next;
      seeHex(s, hex);
      seeHex(s, next);
      s.movePoints = 3;
    }
  }
  // ?economy=1&quest=trade|hunt|courier|trial|levy stands the active hero in a hut with that quest (the first hut and the first group to hunt).
  const quest = q.get('quest');
  if (s.kingdom?.huts && quest) {
    const [hex, other] = Object.keys(s.kingdom.huts);
    const hero = activeHero(s);
    const prey = Object.values(s.crystals).find((c) => c.encounter);
    if (hex && hero) {
      if (quest === 'trade') s.kingdom.huts[hex] = { want: { gold: 3 }, reward: { dust: 2 }, done: false };
      else s.kingdom.huts[hex] = { kind: quest as 'hunt', want: {}, reward: { artifact: true }, done: false, target: quest === 'hunt' ? prey?.at : other, prey: prey?.id, level: 3, heard: [hero.faction] };
      hero.pos = hex;
      seeHex(s, hex);
      if (s.kingdom.huts[hex].target) seeHex(s, s.kingdom.huts[hex].target!);
      s.movePoints = 3;
    }
  }
  // ?economy=1&mode=pvp&siege=2 (walls level 0-2, &garrison=2 units): the first hero storms the enemy's home settlement held by a garrison.
  if (s.kingdom && q.get('siege') !== null) {
    const hero = activeHero(s);
    const foe = hero ? Object.values(s.heroes).find((h) => h.faction !== hero.faction) : undefined;
    const home = hero ? Object.values(s.kingdom.settlements).find((x) => x.owner && x.owner !== hero.faction) : undefined;
    const next = home ? neighborKeys(home.at).find((k) => s.tiles[k] && tileCost(s.tiles[k]) !== null && !s.tiles[k].crystalId) : null;
    if (hero && home && next) {
      const fs = s.factions[home.owner!];
      home.garrison = fs.supportsAlive.splice(0, Number(q.get('garrison') ?? 2));
      home.buildings.walls = Number(q.get('siege'));
      if (foe && q.get('defender') !== '1') foe.pos = Object.values(s.tiles).find((t) => t.home === hero.faction)!.key;
      hero.pos = next;
      seeHex(s, home.at);
      seeHex(s, next);
      s.movePoints = 3;
      if (q.get('adjacent') !== '1') {
        s = applyAction(s, { type: 'moveHero', to: home.at });
        actions.push({ type: 'moveHero', to: home.at });
      }
    }
  }
  // ?level=9 puts every hero on that level (for looking at the milestones on the cards).
  if (q.get('level')) for (const h of Object.values(s.heroes)) h.level = Number(q.get('level'));
  if (q.get('reveal') === '1') for (const k of Object.keys(s.tiles)) seeHex(s, k);
  // ?encounter=2 (with growth=1) walks the active hero into the first neutral encounter of that tier (0 common, 1 rare, 2 legendary), for looking at the new units.
  if (q.get('encounter')) {
    const enc = Object.values(s.crystals).find((c) => c.encounter && c.tier === Number(q.get('encounter'))) ?? (q.get('adjacent') === '1' ? Object.values(s.crystals).find((c) => c.guardian) : undefined);
    const hero = activeHero(s);
    const next = enc && hero ? neighborKeys(enc.at).find((k) => s.tiles[k] && tileCost(s.tiles[k]) !== null && !s.tiles[k].crystalId) : null;
    if (enc && hero && next) {
      hero.pos = next;
      seeHex(s, enc.at);
      s.movePoints = 3;
      // ?adjacent=1 only stands next to the encounter (to look at the fight note and the confirmation).
      if (q.get('adjacent') !== '1') {
        s = applyAction(s, { type: 'moveHero', to: enc.at });
        actions.push({ type: 'moveHero', to: enc.at });
      }
    }
  }
  for (let i = 0; i < Number(q.get('steps')) && s.phase !== 'over'; i++) {
    let a = chooseAction(s);
    if (!a) break;
    // ?supports=pegasus,shadowBat makes the bots take these supports into a battle (for looking at their sprites).
    if (a.type === 'selectSupports' && q.get('supports')) {
      const alive = s.factions[a.faction].supportsAlive;
      const wanted = q.get('supports')!.split(',').filter((id) => alive.includes(id));
      a = { ...a, supportIds: [...wanted, ...a.supportIds.filter((id) => !wanted.includes(id))].slice(0, a.supportIds.length) };
    }
    s = applyAction(s, a);
    actions.push(a);
    if (q.get('until') === 'battle' && s.phase === 'battle' && s.battle?.stage === 'fight') break;
    // ?until=deploy stops where a person sets up the units for a battle.
    if (q.get('until') === 'deploy' && s.phase === 'battle' && s.battle?.stage === 'deploy' && currentActor(s).kind === 'human') break;
    // ?until=select stops where the player picks the supports for a battle.
    if (q.get('until') === 'select' && s.phase === 'battle' && s.battle?.stage === 'select') break;
    // ?until=offer stops when a hero has skills to choose from (for looking at the skill cards).
    if (q.get('until') === 'treasure' && Object.values(s.heroes).some((h) => h.treasurePick)) break;
    if (q.get('until') === 'offer' && Object.values(s.heroes).some((h) => h.offer?.length)) break;
  }
  // ?fallen=2 (with a battle on the screen): that many supports of the side of the Król Kurhanu / Strzyga lie fallen at the start (for looking at the chooser of who rises).
  if (q.get('fallen') && s.battle?.stage === 'fight') {
    const caller = Object.values(s.battle.units).find((u) => u.alive && (u.defId === 'barrowKing' || u.defId === 'strzyga'));
    const own = caller ? Object.values(s.battle.units).filter((u) => u.alive && u.side === caller.side && UNITS[u.defId].kind === 'support' && u !== caller) : [];
    for (const u of own.slice(0, Number(q.get('fallen')))) {
      u.alive = false;
      u.hp = 0;
      u.pos = null;
    }
  }
  return { state: s, actions };
}
