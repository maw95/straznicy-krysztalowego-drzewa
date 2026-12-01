// The level of a bot at the seats of a table (local and online): four animals with their names instead of a list (author 1.12):
// a rabbit (Łatwy), a wolf (Normalny, the default), a bear (Trudny), a dragon (Bardzo trudny). Bare icons without a frame; the picked one glows.

import { BOT_LEVELS, type BotLevel } from '../engine/types';
import { LevelIcon, type LevelIconKind } from './LevelIcons';
import { BOT_LEVEL_NAMES, BOT_LEVEL_TIPS, Tip } from './setupShared';

const ANIMAL: Record<BotLevel, LevelIconKind> = { kids: 'rabbit', normal: 'wolf', hard: 'bear', veryHard: 'dragon' };

/** `onChange` missing: the level is only shown (an online seat the player cannot change). */
export function BotLevelPicker({ value, onChange, seat }: { value: BotLevel | undefined; onChange?: (level: BotLevel) => void; seat?: number }) {
  const picked = value ?? 'normal';
  return (
    <div className="bot-levels" role="radiogroup" aria-label="Poziom bota" data-bot-level={seat}>
      {BOT_LEVELS.map((l) => (
        <Tip key={l} text={BOT_LEVEL_TIPS[l]}>
          <button
            type="button"
            role="radio"
            aria-checked={l === picked}
            className={`bot-level ${l === picked ? 'on' : ''}`}
            data-level={l}
            disabled={!onChange && l !== picked}
            onClick={() => onChange?.(l)}
          >
            <LevelIcon kind={ANIMAL[l]} size={34} />
            <span className="bot-level-name">{BOT_LEVEL_NAMES[l]}</span>
          </button>
        </Tip>
      ))}
    </div>
  );
}
