// @vitest-environment jsdom
// The switch "Wysyłaj skończone gry": on by default, and what is sent carries no names.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGame } from '../src/engine/game';
import { sendGame, setShareGames, shareGames } from '../src/ui/shareGames';
import { pvpSeats, setup } from './helpers/engine';

describe('sending finished games', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); localStorage.clear(); });

  it('sends a game without names, and nothing once switched off or for a game of bots only', () => {
    vi.stubEnv('DEV', false);
    const sent = vi.fn(() => Promise.resolve(new Response('{}')));
    vi.stubGlobal('fetch', sent);
    const game = createGame(setup({ mode: 'pvp', seats: pvpSeats('goldDragon', 'werewolfLord').map((x) => ({ ...x, name: 'Maciek', controller: 'human' as const })) }));
    expect(shareGames()).toBe(true);
    sendGame(game, [{ type: 'endTurn' }]);
    expect(sent).toHaveBeenCalledTimes(1);
    const [url, init] = sent.mock.calls[0] as unknown as [string, { body: string; headers: Record<string, string> }];
    expect(url).toMatch(/\/games$/);
    expect(init.body).not.toContain('Maciek');
    expect(init.headers.authorization).toBeUndefined();
    setShareGames(false);
    sendGame(game, []);
    setShareGames(true);
    game.setup.seats.forEach((s) => { s.controller = 'bot'; });
    sendGame(game, []);
    expect(sent).toHaveBeenCalledTimes(1);
  });
});
