// A harness page for the attack of units on the arena: each unit (?ids=a,b) stands on the left and strikes at a target on the right when the page calls
// `window.strike()`; ?far=1: at a target far away (a shot, the breath of a dragon). Used by ../atak.ts.
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { SpriteLayer, type SpritePiece } from '../../../src/ui/SpriteLayer';
import { loadSprites } from '../../../src/ui/sprites';
import { onImpact } from '../../../src/ui/impact';

const query = new URLSearchParams(location.search);
const ids = (query.get('ids') ?? 'caveTroll').split(',');
const far = query.get('far') === '1';
/** ?die=1: `strike()` kills the units instead. */
const die = query.get('die') === '1';
const ROW = 230;

function Show() {
  const [struck, setStruck] = useState(false);
  useEffect(() => {
    const w = window as unknown as { strike: () => void; ready: boolean; impacts: Record<string, number> };
    w.strike = () => setStruck(true);
    w.impacts = {};
    void Promise.all(ids.map((id) => loadSprites(id).then((s) => s.ready))).then(() => (w.ready = true));
    return onImpact((unit) => (w.impacts[unit] ??= performance.now()));
  }, []);
  const pieces: SpritePiece[] = ids.map((id, i) => ({
    key: id, defId: id, x: 190, y: (i + 1) * ROW - 24, flip: false, dead: die && struck,
    attack: struck && !die ? { key: 1, towardX: far ? 640 : 280, towardY: (i + 1) * ROW - 60, melee: !far } : null,
  }));
  return <SpriteLayer width={far ? 760 : 430} height={ids.length * ROW} pieces={pieces} />;
}
createRoot(document.getElementById('root')!).render(<Show />);
