// Once on the map and once in a battle, on a touch screen: holding a finger on a thing explains it (what hovering does with a mouse).

import { useEffect, useState } from 'react';
import { useDetailsShown } from './details';
import { isTestRun } from './journal';
import { store } from './storage';

const SHOWN_MS = 9000;

const due = (key: string): boolean => {
  if (isTestRun() || !window.matchMedia?.('(pointer: coarse)').matches) return false;
  try {
    return localStorage.getItem(key) === null;
  } catch {
    return false; // no storage: it would come back every time
  }
};

export function TouchHint({ place }: { place: 'map' | 'battle' }) {
  const key = `skd-touch-hint-${place}`;
  const [on, setOn] = useState(() => due(key));
  const held = useDetailsShown();
  useEffect(() => {
    if (!on) return;
    store(key, '1');
    const t = window.setTimeout(() => setOn(false), SHOWN_MS);
    return () => window.clearTimeout(t);
  }, [on, key]);
  if (!on || held) return null;
  return (
    <button className="touch-hint plate parch" data-touch-hint={place} onClick={() => setOn(false)}>
      {place === 'map' ? 'Przytrzymaj palec na polu, bohaterze albo ikonie, żeby zobaczyć opis.' : 'Przytrzymaj palec na jednostce albo ikonie, żeby zobaczyć opis.'}
    </button>
  );
}
