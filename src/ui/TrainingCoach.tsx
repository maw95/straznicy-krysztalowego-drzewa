// The coach of a training game: a parchment bubble with the current step (what to do and why), the step counter, and "skip the guidance".
// The pulsing ring of a hex target is drawn by the map (`hintHex`); a bump of `shake` means the player tried something the step does not ask for.
// The bubble sits at the top of the screen; a button moves it to the bottom (and back) when it covers what the player needs to see.

import { useState } from 'react';
import { RIGHT_CLICK_RULE, type Training } from '../engine/training';
import { GameButton } from './common';
import { StatText } from './markers';

export function TrainingCoach({ training, index, shake, onSkip, onNext }: { training: Training; index: number; shake: number; onSkip: () => void; onNext: () => void }) {
  const step = training.steps[index];
  const [low, setLow] = useState(false);
  return (
    <div className={`sheet training-coach${low ? ' low' : ''}`} data-coach={step?.id ?? 'free'} role="status">
      {/* A new key restarts the shake each time the player is held. */}
      <div key={shake} className="training-coach-body" data-shake={shake > 0 ? 'on' : 'off'}>
        <div className="training-coach-head">
          <b className="sheet-title">{step ? step.title : 'Dalej już sam'}</b>
          {step && <span className="training-coach-count">krok {index + 1} z {training.steps.length}</span>}
        </div>
        <div className="training-coach-text"><StatText text={step ? step.text : training.free} /></div>
        <div className="training-coach-rc" data-coach-rc>{RIGHT_CLICK_RULE}</div>
        <div className="training-coach-buttons">
          {step?.ack && <GameButton kind="main" className="training-coach-next" data-coach-next onClick={onNext}>Dalej</GameButton>}
          {step && <button className="link-btn training-coach-skip" data-coach-skip onClick={onSkip}>Wyłącz prowadzenie</button>}
          <button className="training-coach-move" data-coach-move aria-label={low ? 'Przenieś dymek na górę ekranu' : 'Przenieś dymek na dół ekranu'} title={low ? 'Przenieś dymek na górę ekranu' : 'Przenieś dymek na dół ekranu'} onClick={() => setLow(!low)}>
            <svg viewBox="0 0 40 40" width="100%" height="100%" aria-hidden="true">
              <circle cx="20" cy="20" r="19" fill="url(#mRing)" stroke="#1E1204" strokeWidth="1.2" />
              <circle cx="20" cy="20" r="15.2" fill="#241505" stroke="#1E1204" strokeWidth="1" />
              <path d={low ? 'M12 24.5 L20 15.5 L28 24.5' : 'M12 16 L20 25 L28 16'} fill="none" stroke="#F3D27A" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
