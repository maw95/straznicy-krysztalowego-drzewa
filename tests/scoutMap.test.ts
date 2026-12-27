// The scouts' map (src/ui/ScoutMap.tsx): what it tells before a scenario and what it leaves for the player to find.
import { describe, expect, it } from 'vitest';
import { CUSTOM_MAPS } from '../src/engine/customMaps';
import '../src/engine/campaign';
import { ROCKY, surveyed } from '../src/ui/ScoutMap';

const count = (m: ReturnType<typeof surveyed>) => [m.water.size, m.crossings.size, m.rock.size];

describe("the scouts' map", () => {
  it('leaves single rocks as a surprise and shows a ridge', () => {
    expect(count(surveyed({ rows: ['.#..', 'D.TH', '....'] }, 'scouts'))).toEqual([0, 0, 0]);
    expect(count(surveyed({ rows: ['.##.', 'D.TH', '....'] }, 'scouts'))).toEqual([0, 0, 2]);
    expect(count(surveyed({ rows: ['.#..', 'D.TH', '....'] }, 'all'))).toEqual([0, 0, 1]);
  });
  it('takes a barrier with crossings for water, and for rock on the maps that say so', () => {
    const rows = ['..#..', 'D.=TH', '..#..'];
    expect(count(surveyed({ rows }, 'scouts'))).toEqual([3, 1, 0]);
    expect(count(surveyed({ rows, id: 'mur-cierni' }, 'scouts'))).toEqual([0, 0, 2]);
  });
  it('names only maps that exist', () => {
    expect([...ROCKY].filter((id) => !CUSTOM_MAPS[id])).toEqual([]);
  });
});
