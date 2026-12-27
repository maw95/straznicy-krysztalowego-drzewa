// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { RoundTrack } from '../src/ui/RoundTrack';

const track = (round: number, limit: number) => {
  cleanup();
  return render(<RoundTrack round={round} limit={limit} ritual={0} ritualRounds={3} />).container;
};
const crystal = (c: HTMLElement) => {
  // Its place as a share of the board's picture, in %.
  const at = c.querySelector('[data-socket]')!;
  return { left: Number(at.getAttribute('data-x')) / 10.12, top: Number(at.getAttribute('data-y')) / 9.62 };
};

describe('round track', () => {
  afterEach(cleanup);

  it('has one socket for each round of the game, with the played ones dimmed', () => {
    for (const limit of [8, 12, 18, 24]) {
      const c = track(5, limit);
      expect(c.querySelectorAll('[data-round-mark]')).toHaveLength(limit);
      expect(c.querySelectorAll('[data-played]')).toHaveLength(4);
      expect(c.querySelector('[data-track-kind]')?.getAttribute('data-track-kind')).toBe('sockets');
    }
  });

  it('is a dial with ticks in a long game', () => {
    const c = track(5, 144);
    expect(c.querySelector('[data-track-kind]')?.getAttribute('data-track-kind')).toBe('dial');
    expect(c.querySelectorAll('[data-round-mark]').length).toBeLessThan(90);
  });

  it('goes round once in the whole game, whatever the limit', () => {
    for (const limit of [12, 36, 60, 210]) {
      const half = crystal(track(limit / 2, limit));
      expect(half.top).toBeGreaterThan(75);
      const last = crystal(track(limit, limit));
      expect(last.top).toBeLessThan(25);
      expect(last.left).toBeLessThan(51);
    }
  });

  it('shows the count, and warns with the rounds that are left', () => {
    expect(track(12, 36).querySelector('[data-round-count]')?.textContent).toBe('12/36');
    expect(track(12, 36).querySelectorAll('[data-warn-socket]')).toHaveLength(0);
    expect(track(34, 36).querySelectorAll('[data-warn-socket]')).toHaveLength(3);
    expect(track(22, 24).querySelectorAll('[data-warn-socket]')).toHaveLength(3);
    expect(track(143, 144).querySelectorAll('[data-warn-socket]')).toHaveLength(2);
  });
});
