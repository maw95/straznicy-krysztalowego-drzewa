// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { FACTION_PACKS, PLAYABLE_IDS } from '../src/engine/factions';
import { openFactions } from '../src/ui/setupShared';

describe('playable factions', () => {
  it('are all ten factions, in the order of the screens', () => {
    expect(PLAYABLE_IDS).toEqual(['dawn', 'horde', 'herds', 'undead', 'clans', 'frost', 'free', 'sands', 'swarm', 'tides']);
  });

  it('the screens offer all of them', () => {
    expect(openFactions()).toEqual(PLAYABLE_IDS);
    for (const id of PLAYABLE_IDS) expect(FACTION_PACKS[id]).toBeDefined();
  });
});
