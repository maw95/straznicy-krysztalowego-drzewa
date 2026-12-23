// A harness page for the movement of units on the arena: each unit (?ids=a,b) stands on the left, goes to the right after a second and strikes there. Used by ../ruch.ts.
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { SpriteLayer, type SpritePiece } from '../../../src/ui/SpriteLayer';

const ids = (new URLSearchParams(location.search).get('ids') ?? 'sandWyrm').split(',');
const ROW = 170;

function Show() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const wait = [window.setTimeout(() => setStep(1), 3000), window.setTimeout(() => setStep(2), 8500)];
    return () => wait.forEach((t) => window.clearTimeout(t));
  }, []);
  const pieces: SpritePiece[] = ids.map((id, i) => ({
    key: id, defId: id, x: step ? 560 : 120, y: (i + 1) * ROW - 20, flip: false, dead: false,
    attack: step === 2 ? { key: 1, towardX: 700, melee: true } : null,
  }));
  return <SpriteLayer width={760} height={ids.length * ROW} pieces={pieces} />;
}
createRoot(document.getElementById('root')!).render(<Show />);
