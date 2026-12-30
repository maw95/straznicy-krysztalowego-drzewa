// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { DigitalContext } from '../src/ui/statScale';
import { TreasureCard } from '../src/ui/TreasureCard';
import { describe, expect, it } from 'vitest';
import { activeHero, createGame } from '../src/engine/game';
import { awardXp, GROWTH } from '../src/engine/growth';
import { giveArtifact, ARTIFACT_BY_ID } from '../src/engine/sites';
import { ArtifactFound, HeroGrowth, SkillCard, XpBar } from '../src/ui/growthUi';
import { HeroSheet, PackDialog } from '../src/ui/HeroSheet';
import { setup } from './helpers/engine';

const grown = () => createGame(setup({}, { ruleset: 'digital', heroGrowth: true }));

describe('hero growth: what the player is told', () => {
  it('a skill card shows its rank and, for a raise, says so', () => {
    const { container } = render(<SkillCard faction="dawn" skill="might" rank={2} raise />);
    expect(container.textContent).toContain('Moc Świtu II');
    expect(container.textContent).toContain('Stopień I → II');
    // Stats are icons now ("+2" and the sword symbol), not the letter.
    expect(container.textContent).toContain('+2');
    expect(container.querySelector('[aria-label="Atak"]')).not.toBeNull();
    const fresh = render(<SkillCard faction="dawn" skill="might" />);
    expect(fresh.container.textContent).not.toContain('Rozwinięcie');
    expect(fresh.container.textContent).toContain('+1');
    expect(fresh.container.querySelector('[aria-label="Atak"]')).not.toBeNull();
  });

  it('experience comes with the reason, as a log line and a structured event', () => {
    const s = grown();
    const h = activeHero(s)!;
    awardXp(s, h, 2, 'kapliczka');
    const entry = s.log.find((l) => l.event?.type === 'xp')!;
    expect(entry.text).toContain('+2 PD (kapliczka)');
    expect(entry.event).toEqual({ type: 'xp', heroId: h.id, amount: 2, reason: 'kapliczka' });
    // No reason (the Horde's experience at the end of a round): no line.
    h.offer = undefined;
    const before = s.log.length;
    awardXp(s, h, 1);
    expect(s.log.slice(before).filter((l) => l.event)).toHaveLength(0);
  });

  it('an artifact is announced with its source; one that goes into the backpack is told apart', () => {
    const s = grown();
    const h = activeHero(s)!;
    giveArtifact(s, h, ARTIFACT_BY_ID.blade1, 'skrzynia');
    expect(s.log[s.log.length - 1].event).toMatchObject({ type: 'artifact', artifactId: 'blade1', source: 'skrzynia', kept: true });
    giveArtifact(s, h, ARTIFACT_BY_ID.blade1, 'łup po pokonanym strażniku');
    expect(s.log[s.log.length - 1].event).toMatchObject({ type: 'artifact', source: 'łup po pokonanym strażniku', kept: true, packed: true });
  });

  it('a treasure card named after gear shows its digital name and picture in a digital game', () => {
    const digital = render(<DigitalContext.Provider value={true}><TreasureCard kind="sword" /></DigitalContext.Provider>).container;
    expect(digital.textContent).toContain('Eliksir Mocy');
    expect(digital.querySelector('img[src*="treasures/cyfrowe/sword.jpg"]')).not.toBeNull();
    const board = render(<TreasureCard kind="sword" />).container;
    expect(board.textContent).toContain('Miecz Bohatera');
    expect(board.querySelector('img[src*="treasures/sword.jpg"]')).not.toBeNull();
  });

  it('the experience bar shows the points, the level and what is missing', () => {
    const s = grown();
    const h = activeHero(s)!;
    awardXp(s, h, GROWTH.thresholds[0] + 1);
    h.offer = undefined;
    const { container } = render(<XpBar hero={h} />);
    expect(container.querySelector('.xpbar-level')?.getAttribute('aria-label')).toBe('Poziom 2');
    expect(container.querySelector('.xpbar-text')?.textContent).toBe(`${GROWTH.thresholds[0] + 1}/${GROWTH.thresholds[1]}`);
    expect(container.querySelector('.xpbar-text img[alt="PD"]')).not.toBeNull();  // the experience icon stands for "PD"
  });

  it('the hero panel lists the three gear slots, empty or filled, and the skills', () => {
    const s = grown();
    const h = activeHero(s)!;
    giveArtifact(s, h, ARTIFACT_BY_ID.mail1, 'skrzynia');
    const { container } = render(<HeroGrowth hero={h} />);
    expect(container.querySelector('[data-gear="mail1"]')).not.toBeNull();
    expect(container.querySelector('[data-gear-empty="weapon"]')).not.toBeNull();
    expect(container.querySelector('[data-gear-empty="boots"]')).not.toBeNull();
    expect(container.textContent).toContain('brak');
  });

  it('skill cards and the artifact card carry names and effects', () => {
    const card = render(<SkillCard faction="dawn" skill="vigor" onChoose={() => {}} />).container;
    expect(card.textContent).toContain('Hart Gaju');
    expect(card.textContent).toContain('+2');
    expect(card.querySelector('[aria-label="Życie"]')).not.toBeNull();
    const found = render(<ArtifactFound faction="dawn" event={{ type: 'artifact', heroId: 'goldDragon', artifactId: 'boots2', source: 'skrzynia', kept: true }} />).container;
    expect(found.textContent).toContain('Skrzydlate Sandały');
    expect(found.textContent).toContain('skrzynia');
    expect(found.textContent).toContain('W odróżnieniu od skarbów');
  });

  it('the hero sheet shows the card, the gear, the skills and the milestones of the special ability, greyed out until reached', () => {
    const s = grown();
    const h = activeHero(s)!;
    h.xp = 0;
    h.level = 1;
    const { container } = render(<HeroSheet hero={h} />);
    expect(container.querySelector('[data-hero-sheet]')).not.toBeNull();
    expect(container.querySelector('.xpbar-level')?.getAttribute('aria-label')).toBe('Poziom 1');
    expect(container.querySelector('.xpbar-text')?.textContent).toMatch(/^0\/\d+$/);
    expect(container.textContent).toContain('Kamienie milowe');
    const reached = [...container.querySelectorAll('[data-milestone]')].map((m) => m.getAttribute('data-reached'));
    expect(reached).toEqual(['1', '0', '0', '0']);
    expect(container.textContent).toContain('Wymagany poziom: 3');
    expect(container.textContent).toContain('Wymagany poziom: 9');
    expect(container.querySelector('[data-gear-doll]')).not.toBeNull();
  });

  it('the backpack window shows only the gear and the backpack', () => {
    const s = grown();
    const h = activeHero(s)!;
    const { container } = render(<PackDialog hero={h} />);
    expect(container.querySelector('[data-gear-doll]')).not.toBeNull();
    expect(container.querySelector('[data-pack]')).not.toBeNull();
    expect(container.textContent).not.toContain('Umiejętności');
    expect(container.querySelector('.xpbar')).toBeNull();
  });
});
