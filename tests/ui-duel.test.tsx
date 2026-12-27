// @vitest-environment jsdom
import { StrictMode } from 'react';
import { act, fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { App } from '../src/ui/App';
import { byText, clearDialogs, setupUiTests } from './helpers/ui';

setupUiTests();

describe('board-variant duels through the UI', () => {
  it.each([1, 2, 3, 4, 5, 6])('a human can fight duels to the end (seed %i)', async (seed) => {
    window.history.replaceState(null, '', `/?steps=0&seed=${seed}&players=1&battle=board&hero=ancientBear`);
    vi.useFakeTimers();
    const { container } = render(<StrictMode><App /></StrictMode>);
    let attacks = 0;
    for (let step = 0; step < 1500; step++) {
      await act(async () => {
        vi.advanceTimersByTime(600);
      });
      await clearDialogs(container);
      if (container.textContent?.includes('Wygrywa')) break;
      const attack = byText(container, 'Atakuj');
      if (attack && !attack.disabled) {
        await act(async () => fireEvent.click(attack));
        attacks++;
        continue;
      }
      const pass = byText(container, 'Pas');
      if (pass) {
        await act(async () => fireEvent.click(pass));
        continue;
      }
      const endTurn = byText(container, 'Zakończ turę');
      if (endTurn && !endTurn.disabled) {
        const reach = [...container.querySelectorAll('button.hexbtn')].filter((b) => b.querySelector('[data-cost]'));
        const fight = reach.find((b) => b.querySelector('[data-cost="fight"]'));
        await act(async () => {
          fireEvent.click((fight ?? reach[0] ?? endTurn).querySelector('span.hex-clip') ?? fight ?? reach[0] ?? endTurn);
          vi.advanceTimersByTime(1500);
        });
        const again = byText(container, 'Zakończ turę');
        if (again && !again.disabled && !fight) await act(async () => fireEvent.click(again));
      }
    }
    const g = (window as any).__game;
    expect(g.setup.battleMode).toBe('board');
    if (attacks) expect(g.stats.battles).toBeGreaterThan(0);
  });
});
