// The difficulty of the computer players of a digital Potyczka: one choice for the whole table (author 27.12.2026), five buttons like the map sizes
// (a big animal over the name), on the wizard's map page; the seats page has it only when the player came there past the wizard. Under the buttons: what the picked level means.

import { BOT_LEVEL_NAMES, BOT_LEVELS, type BotLevel } from '../engine/types';
import { LEVEL_ANIMAL, LevelIcon } from './LevelIcons';
import { BOT_LEVEL_TIPS, CentredChoice, chip, Tip } from './setupShared';

export function DifficultyPicker({ value, onChange }: { value: BotLevel; onChange: (level: BotLevel) => void }) {
  return (
    <div className="difficulty" data-difficulty={value}>
      <CentredChoice label="Trudność">
        {BOT_LEVELS.map((l) => (
          <Tip key={l} text={BOT_LEVEL_TIPS[l]}>
            <button type="button" className={`${chip(l === value)} size-btn level-btn`} aria-pressed={l === value} data-level={l} onClick={() => onChange(l)}>
              <span className="level-btn-icon"><LevelIcon kind={LEVEL_ANIMAL[l]} size="100%" /></span>
              <span>{BOT_LEVEL_NAMES[l]}</span>
            </button>
          </Tip>
        ))}
      </CentredChoice>
      <div className="difficulty-note" data-difficulty-note>
        <span>{BOT_LEVEL_TIPS[value]}</span> <span>Dotyczy tylko graczy komputerowych, wszystkich tak samo.</span>
      </div>
    </div>
  );
}

/** The picked difficulty where it is only shown (the seats after the wizard, an online table). */
export function DifficultyLine({ value }: { value: BotLevel }) {
  return (
    <div className="difficulty-line" data-difficulty={value}>
      <Tip text={BOT_LEVEL_TIPS[value]}>
        <span>Trudność:</span> <LevelIcon kind={LEVEL_ANIMAL[value]} size={26} /> <b>{BOT_LEVEL_NAMES[value]}</b>
      </Tip>
    </div>
  );
}
