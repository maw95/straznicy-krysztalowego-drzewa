// The music theme follows what is on screen; the ritual music plays only while the ritual still stands.
import { describe, expect, it } from 'vitest';
import { createGame } from '../src/engine/game';
import { treeOf } from '../src/engine/map';
import { musicTheme } from '../src/ui/gameDialogs';
import { pvpSeats, setup } from './helpers/engine';

describe('musicTheme', () => {
  it('plays the ritual only while the Horde hero still stands on the Tree (report 805567)', () => {
    const s = createGame(setup({ mode: 'pvp', seats: pvpSeats('goldDragon', 'werewolfLord') }));
    const evil = Object.values(s.heroes).find((h) => h.faction === 'horde')!;
    evil.pos = treeOf(s);
    s.ritual = 1;
    expect(musicTheme(s)).toBe('ritual');
    // The hero is beaten and leaves the Tree in the middle of the round: the counter still says 1, the music must not.
    evil.alive = false;
    expect(s.ritual).toBe(1);
    expect(musicTheme(s)).toBe('adventure');
  });

  it('is the adventure music without a ritual', () => {
    const s = createGame(setup({ mode: 'pvp', seats: pvpSeats('goldDragon', 'werewolfLord') }));
    expect(musicTheme(s)).toBe('adventure');
  });

  it('a boss, a campaign and a lost game have music of their own', () => {
    const s = createGame(setup({ mode: 'pvp', seats: pvpSeats('goldDragon', 'werewolfLord').map((x, i) => ({ ...x, controller: i ? 'bot' as const : 'human' as const })) }));
    s.phase = 'battle';
    const fight = (defId: string) => ({ kind: 'neutral', stage: 'fight', mapHex: '0,0', units: { a: { defId } } }) as unknown as NonNullable<typeof s.battle>;
    s.battle = fight('hydra');
    expect(musicTheme(s)).toBe('guardian');
    s.battle = fight('kraken');
    expect(musicTheme(s)).toBe('boss');
    s.battle = { ...fight('hydra'), kind: 'heroes', siege: {} } as unknown as NonNullable<typeof s.battle>;
    expect(musicTheme(s)).toBe('siege');
    s.phase = 'adventure';
    s.setup.campaign = { id: 'x', scenario: 0 } as unknown as typeof s.setup.campaign;
    expect(musicTheme(s)).toBe('journey');
    s.phase = 'over';
    s.winner = 'horde';
    expect(musicTheme(s)).toBe('defeat');
    s.winner = 'dawn';
    expect(musicTheme(s)).toBe('victory');
  });
});
