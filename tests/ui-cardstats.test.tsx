// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import '../src/ui/TreasureCard';
import { battleStats, DIGITAL_RANGED_BONUS, UNITS } from '../src/engine/data';
import { UnitCard, unitType } from '../src/ui/UnitCard';

describe('UnitCard in the digital edition', () => {
  const texts = (digital: boolean) => [...render(<UnitCard unitId="unicornKing" digital={digital} />).container.querySelectorAll('div')].map((d) => d.textContent);
  it('shows the digital speed of the Unicorn King (10), the printed card the board one (8)', () => {
    expect(texts(true)).toContain('10');
    expect(texts(false)).not.toContain('10');
    expect(texts(false)).toContain('8');
  });
});

describe('UnitCard: shooters in the digital edition', () => {
  const attackShown = (digital: boolean) => [...render(<UnitCard unitId="elfDruid" digital={digital} />).container.querySelectorAll('div')].map((d) => d.textContent);
  it('shows the Elf Druid with the digital Atak (printed plus the shooter bonus and the faction bonus), the printed card with the printed one', () => {
    expect(attackShown(true)).toContain(String(battleStats('elfDruid', true).attack + DIGITAL_RANGED_BONUS));
    // The printed card has the Przymierza shooters' +1 of the board edition (backlog 95a).
    expect(attackShown(false)).toContain(String(UNITS.elfDruid.attack + 1));
  });
});

describe('UnitCard: the type symbol', () => {
  it('a unit that flies and shoots shows the bow, a flyer that fights in melee the wing', () => {
    for (const u of Object.values(UNITS).filter((x) => x.movement === 'fly')) expect(unitType(u.id)).toBe(u.attackType === 'ranged' ? 'ranged' : 'fly');
    expect(unitType('dustMoth')).toBe('ranged');
  });
});

describe('UnitCard: the level of a unit', () => {
  const tierOf = (id: string) => render(<UnitCard unitId={id} digital />).container.querySelector('[data-card-tier]')?.textContent;
  it('stands at the bottom of the card of a support and of a guardian (by its strength); a hero has none', () => {
    expect([tierOf('squirrelArcher'), tierOf('towerMonitor')]).toEqual(['I', 'VI']);
    expect([tierOf('ravenSeer'), tierOf('stormKing')]).toEqual([undefined, 'VII']);
  });
});
