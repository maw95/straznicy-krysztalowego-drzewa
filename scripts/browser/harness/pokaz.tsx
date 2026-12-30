// A harness page for a film of units: each unit (?ids=a,b) in a cell of its own with its name; the page calls `window.act('move' | 'attack' | 'hit' | 'die')`. Used by ../pokaz.ts.
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { UNITS } from '../../../src/engine/data';
import { SpriteLayer, type SpritePiece } from '../../../src/ui/SpriteLayer';
import { loadSprites } from '../../../src/ui/sprites';

const query = new URLSearchParams(location.search);
const ids = (query.get('ids') ?? 'caveTroll').split(',');
const cols = Number(query.get('cols') ?? 2);
const [W, H] = [420, 230];
/** Shapes that are no units of their own. */
const EXTRA: Record<string, string> = { rootButterfly: 'Motyl Korzenny' };

function Show() {
  const [s, setS] = useState({ x: 0, attack: 0, hit: false, dead: false });
  useEffect(() => {
    const w = window as unknown as { act: (what: string) => void; ready: boolean };
    w.act = (what) => setS((o) => (what === 'move' ? { ...o, x: 150 } : what === 'attack' ? { ...o, attack: o.attack + 1 } : what === 'hit' ? { ...o, hit: true } : what === 'die' ? { ...o, dead: true } : { ...o, hit: false }));
    void Promise.all(ids.map((id) => loadSprites(id).then((x) => x.ready))).then(() => (w.ready = true));
  }, []);
  const at = ids.map((_, i) => ({ x: (i % cols) * W, y: Math.floor(i / cols) * H }));
  const pieces: SpritePiece[] = ids.map((id, i) => ({
    key: id, defId: id, x: at[i].x + 110 + s.x, y: at[i].y + H - 24, flip: false, dead: s.dead, hit: s.hit,
    attack: s.attack ? { key: s.attack, towardX: at[i].x + 400, towardY: at[i].y + H - 60, melee: true } : null,
  }));
  return (
    <>
      <SpriteLayer width={cols * W} height={Math.ceil(ids.length / cols) * H} pieces={pieces} />
      {ids.map((id, i) => <div key={id} style={{ position: 'absolute', left: at[i].x + 8, top: at[i].y + 4, font: '15px sans-serif', color: '#f3e3b8' }}>{UNITS[id]?.name ?? EXTRA[id] ?? id}</div>)}
    </>
  );
}
createRoot(document.getElementById('root')!).render(<Show />);
