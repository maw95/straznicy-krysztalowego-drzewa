import type { PlayerMap } from '../engine/playerMaps';
import { emptyTrial, playTrial, TRIAL_GAMES } from './mapTrial';

self.onmessage = (e: MessageEvent<PlayerMap>) => {
  let sum = emptyTrial();
  for (let i = 0; i < TRIAL_GAMES; i++) {
    sum = playTrial(e.data, i, sum);
    self.postMessage(sum);
  }
};
