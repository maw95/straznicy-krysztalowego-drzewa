// The step the training coach is on, kept with the autosave: a loaded training must not go back to the first step, whose
// explaining bubble holds every move until "Dalej".

const KEY = 'skd-coach-step';

export function writeCoachStep(at: { seed: number; index: number } | null) {
  try {
    if (at) localStorage.setItem(KEY, JSON.stringify(at));
    else localStorage.removeItem(KEY);
  } catch {
    // storage unavailable: the coach starts over after a reload
  }
}

export function readCoachStep(seed: number): number {
  try {
    const at = JSON.parse(localStorage.getItem(KEY) ?? 'null') as { seed: number; index: number } | null;
    return at?.seed === seed ? at.index : 0;
  } catch {
    return 0;
  }
}
