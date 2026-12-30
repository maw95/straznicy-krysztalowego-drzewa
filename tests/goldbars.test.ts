import { describe, expect, it } from 'vitest';
import { freePart, thumbOf } from '../src/ui/goldBars';

describe('the golden scrollbar', () => {
  it('fills the part of the groove that the view fills of the content', () => {
    expect(thumbOf(400, 500, 1000, 0)).toEqual({ length: 200, offset: 0 });
    expect(thumbOf(400, 500, 1000, 250)).toEqual({ length: 200, offset: 100 });
    expect(thumbOf(400, 500, 1000, 500)).toEqual({ length: 200, offset: 200 });
  });
  it('keeps a thumb big enough to grab and inside the groove', () => {
    expect(thumbOf(400, 500, 50000, 49500)).toEqual({ length: 72, offset: 328 });
    expect(thumbOf(60, 500, 50000, 99999)).toEqual({ length: 30, offset: 30 });
  });
  it('ends before the corners of the frame and the buttons in its way', () => {
    expect(freePart(100, 500, [])).toEqual([100, 500]);
    expect(freePart(100, 500, [[80, 134], [470, 524]])).toEqual([138, 466]);
    expect(freePart(100, 500, [[470, 524], [420, 480]])).toEqual([100, 416]);
    expect(freePart(100, 500, [[10, 60], [560, 600]])).toEqual([100, 500]);
  });
});
