import { describe, expect, it } from 'vitest';
import { thumbOf } from '../src/ui/goldBars';

describe('the golden scrollbar', () => {
  it('fills the part of the groove that the view fills of the content', () => {
    expect(thumbOf(400, 500, 1000, 0)).toEqual({ length: 200, offset: 0 });
    expect(thumbOf(400, 500, 1000, 250)).toEqual({ length: 200, offset: 100 });
    expect(thumbOf(400, 500, 1000, 500)).toEqual({ length: 200, offset: 200 });
  });
  it('keeps a thumb big enough to grab and inside the groove', () => {
    expect(thumbOf(400, 500, 50000, 49500)).toEqual({ length: 54, offset: 346 });
    expect(thumbOf(60, 500, 50000, 99999)).toEqual({ length: 30, offset: 30 });
  });
});
