// Level 4: what the huts ask for besides a trade (report #28; NOTATKI section 37). A hut with no `kind` trades (`makeHut` in
// kingdom.ts); the others are handed out here, once the huts and the neutral groups stand on the map.

import { UNITS, type TeamId } from './data';
import { thingsText, type Hut, type QuestKind } from './economy';
import { distance, parseKey, type HexKey } from './hex';
import { seeHex } from './map';
import { Rng } from './rng';
import type { GameState, HeroState } from './types';

export const QUESTS = {
  /** Every kind comes up about as often: each run of this many huts holds one of each. */
  kinds: ['trade', 'hunt', 'courier', 'trial', 'levy'] as const,
  /** A hunt's prey stands at most this far from its hut. */
  huntRange: 6,
  /** The reward of a hunt by the strength of the group (a weak one, one with a guardian). */
  huntReward: [{ gold: 4, dust: 1 }, { artifact: true }] as Hut['reward'][],
  courierReward: { gold: 5, dust: 1 } as Hut['reward'],
  /** Rounds to carry a parcel: half the hexes, rounded up, and this many more. */
  courierSpare: 1,
  /** The hero's level a trial asks for: on the two smallest maps and on the others. */
  trialLevel: { small: 3, large: 4 },
  /** Supports a team must have before it may give one away. */
  levyKeeps: 2,
  /** Rarity odds of the artifact a levy pays with. */
  levyOdds: [0, 70, 30] as const,
};

/** Who speaks in the hut and what they say, by the kind of the quest. */
export const QUEST_VOICES: Record<QuestKind | 'trade', { who: string; says: string }> = {
  trade: { who: 'Kramarka', says: '„Masz to, czego mi brakuje? Zapłacę uczciwie, z nawiązką.”' },
  hunt: { who: 'Stary tropiciel', says: '„Ci włóczędzy nie dają mi spać. Przegoń ich, a oddam to, co mam na czarną godzinę.”' },
  courier: { who: 'Zielarka', says: '„Zanieś tę paczkę do drugiej chatki. Świeże zioła nie będą czekać.”' },
  trial: { who: 'Pustelnik', says: '„Złota mi nie trzeba. Wróć z większym doświadczeniem, a coś ci pokażę.”' },
  levy: { who: 'Sołtys', says: '„Wieś została bez obrońcy. Zostaw nam kogoś ze swoich, a dostaniesz pamiątkę po dziadku.”' },
};

export const questKind = (hut: Hut): QuestKind | 'trade' => hut.kind ?? 'trade';

/** Turns most of the map's trading huts into the other quests. Its own random stream: the rest of the map does not depend on it. */
export function assignQuests(state: GameState): void {
  const huts = state.kingdom?.huts;
  if (!huts) return;
  const rng = new Rng((state.setup.seed ^ 0x3c6ef372) | 0);
  const hexes = Object.keys(huts).sort();
  const hunted = new Set<string>();
  const apart = (a: HexKey, b: HexKey) => distance(parseKey(a), parseKey(b));
  let bag: Array<(typeof QUESTS.kinds)[number]> = [];
  for (const hex of rng.shuffle(hexes)) {
    if (!bag.length) bag = rng.shuffle([...QUESTS.kinds]);
    // The first kind of the bag this hut can offer; a kind it cannot stays for the next hut.
    for (let i = 0; i < bag.length; i++) {
      const kind = bag[i];
      const quest: Hut = { kind: kind === 'trade' ? undefined : kind, want: {}, reward: {}, done: false };
      if (kind === 'hunt') {
        const prey = Object.values(state.crystals)
          .filter((c) => c.encounter && (c.tier ?? 0) < 2 && c.id.startsWith('enc') && !hunted.has(c.id) && apart(hex, c.at) <= QUESTS.huntRange)
          .sort((a, b) => apart(hex, a.at) - apart(hex, b.at) || (a.id < b.id ? -1 : 1))[0];
        if (!prey) continue;
        hunted.add(prey.id);
        Object.assign(quest, { prey: prey.id, target: prey.at, reward: { ...QUESTS.huntReward[prey.tier ?? 0] } });
      } else if (kind === 'courier') {
        const others = hexes.filter((h) => h !== hex);
        if (!others.length) continue;
        Object.assign(quest, { target: rng.pick(others), reward: { ...QUESTS.courierReward } });
      } else if (kind === 'trial') {
        const small = state.setup.mapSize === 'short' || state.setup.mapSize === 'medium';
        Object.assign(quest, { level: QUESTS.trialLevel[small ? 'small' : 'large'], reward: { artifact: true } });
      } else if (kind === 'levy') quest.reward = { artifact: true };
      if (kind !== 'trade') huts[hex] = quest;
      bag.splice(i, 1);
      break;
    }
  }
}

/** A parcel on its way: taken, its bearer alive and the last round not yet gone. */
export const parcelUnderWay = (state: GameState, hut: Hut): boolean =>
  Boolean(hut.parcel && state.round <= hut.parcel.until && state.heroes[hut.parcel.heroId]?.alive);

/** The last round a parcel taken now may arrive in. */
export const courierDeadline = (state: GameState, from: HexKey, to: HexKey): number =>
  state.round + Math.ceil(distance(parseKey(from), parseKey(to)) / 2) + QUESTS.courierSpare;

/** Why the hero cannot do the quest of the hut on `hex` now (not for a trade: that is a matter of the price); null when it can. */
export function questBlock(state: GameState, hero: HeroState, hex: HexKey): string | null {
  const hut = state.kingdom!.huts![hex];
  switch (hut.kind) {
    case 'hunt':
      if (hut.beatenBy === hero.faction) return null;
      return hut.beatenBy ? 'Ktoś inny był szybszy.' : 'Strażnicy jeszcze stoją.';
    case 'courier':
      return parcelUnderWay(state, hut) ? 'Paczka jest już w drodze.' : null;
    case 'trial':
      return (hero.level ?? 1) >= hut.level! ? null : `Potrzebny bohater na poziomie ${hut.level}.`;
    case 'levy':
      return state.factions[hero.faction].supportsAlive.length >= QUESTS.levyKeeps ? null : 'W drużynie musi zostać co najmniej jeden pomocnik.';
    default:
      return null;
  }
}

/** A hero steps into a hut: a hunt shows where its prey stands. */
export function visitHut(state: GameState, hero: HeroState): void {
  const hut = state.kingdom?.huts?.[hero.pos];
  if (hut?.kind !== 'hunt' || hut.done || hut.beatenBy) return;
  seeHex(state, hut.target!, hero.faction);
  if (!hut.heard?.includes(hero.faction)) (hut.heard ??= []).push(hero.faction);
}

/** The hexes a hut sends this hero to: the other end of its parcel, the groups of the hunts its side has heard of. */
export const questPlaces = (state: GameState, hero: HeroState): HexKey[] =>
  Object.values(state.kingdom?.huts ?? {})
    .filter((h) => !h.done && ((h.parcel?.heroId === hero.id && parcelUnderWay(state, h)) || (h.kind === 'hunt' && !h.beatenBy && h.heard?.includes(hero.faction))))
    .map((h) => h.target!);

/** The huts whose parcel this hero brings to the hex it stands on. */
export const parcelsFor = (state: GameState, hero: HeroState): Hut[] =>
  Object.values(state.kingdom?.huts ?? {}).filter((h) => h.kind === 'courier' && !h.done && h.target === hero.pos && h.parcel?.heroId === hero.id && state.round <= h.parcel.until);

/** A neutral group fell to `by`: the hunt for it is won by that side. */
export function huntFell(state: GameState, crystalId: string, by: TeamId): void {
  for (const hut of Object.values(state.kingdom?.huts ?? {})) if (hut.prey === crystalId && !hut.done) hut.beatenBy = by;
}

/** One line: what the hut asks for and what it pays. */
export function questText(state: GameState, hut: Hut): { ask: string; reward: string } {
  const reward = thingsText(hut.reward);
  switch (hut.kind) {
    case 'hunt': {
      const prey = state.crystals[hut.prey!]?.encounter;
      return { ask: prey ? `pokonaj strażników (${prey.map((id) => UNITS[id].name).join(', ')})` : 'strażnicy pokonani: odbierz nagrodę', reward };
    }
    case 'courier':
      return { ask: parcelUnderWay(state, hut) ? `donieś paczkę do wskazanej chatki do końca rundy ${hut.parcel!.until}` : 'zanieś paczkę do wskazanej chatki', reward };
    case 'trial':
      return { ask: `bohater na poziomie ${hut.level}`, reward };
    case 'levy':
      return { ask: 'zostaw jednego pomocnika z drużyny', reward };
    default:
      return { ask: `przynieś ${thingsText(hut.want)}`, reward };
  }
}
