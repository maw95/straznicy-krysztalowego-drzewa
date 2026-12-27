import { trialSides, type PlayerMap } from '../engine/playerMaps';
import { emptyTrial, playTrial, trialGames } from './mapTrial';

self.onmessage = (e: MessageEvent<PlayerMap>) => {
  const sides = trialSides(e.data, e.data.play).length;
  let sum = emptyTrial(sides);
  for (let i = 0; i < trialGames(sides); i++) {
    sum = playTrial(e.data, i, sum);
    self.postMessage(sum);
  }
};
