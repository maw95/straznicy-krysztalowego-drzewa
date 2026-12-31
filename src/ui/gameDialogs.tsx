// Pieces of the App screen that need nothing but their props: the music theme, the controls and layers
// every screen has, and the small game dialogs (confirm, "since your last turn", a found treasure,
// a card) and the end-of-game effects.

import { UNIT_QUOTES } from '../content/quotes';
import { StatText } from './markers';
import { LanguageSwitch } from './LanguageSwitch';
import { QuietTitles } from './QuietTitles';
import { useEffect, useState } from 'react';
import { ENCOUNTER_MOTIFS, ITEMS, raceOfHero, UNITS, type FactionId, type ItemKind } from '../engine/data';
import { activeHero, ritualFormed } from '../engine/game';
import { raceOf } from '../engine/teams';
import { GROWTH, levelOf, skillRank, type SkillId } from '../engine/growth';
import { type GameState, type HeroState } from '../engine/types';
import { COMPACT_QUERY, GameButton, Modal, Ribbon, SvgDefs, useMedia } from './common';
import { CardFor, hoverCard } from './hover';
import { DetailsLayer } from './details';
import { FullscreenButton } from './fullscreen';
import { SkillCard, XpBar, XpIcon } from './growthUi';
import { factionTheme, music, townTheme, type Theme } from './music';
import { STAGES } from '../engine/expedition';
import { RulesDialog } from './RulesDialog';
import { TreasureCard } from './TreasureCard';
import { TreasureReveal } from './CardBack';
import { UnitCard } from './UnitCard';
import { FightPill } from './fightBadges';
import type { FightLevel } from '../engine/difficulty';
import { viewWidth } from './uiScale';

const BOSS_UNITS: ReadonlySet<string> = new Set(Object.values(ENCOUNTER_MOTIFS).map((m) => m.boss));
/** A boss is on the arena: one of the map's groups, the Boss of the goal, or the last opponent of the Tournament. */
function bossFight(game: GameState): boolean {
  const b = game.battle;
  if (game.setup.expedition) return game.setup.expedition.stage === STAGES - 1;
  return b?.kind === 'neutral' && ((game.boss !== undefined && game.boss.at === b.mapHex) || Object.values(b.units).some((u) => BOSS_UNITS.has(u.defId)));
}
const peopleLost = (game: GameState): boolean => {
  const people = game.setup.seats.filter((s) => s.controller === 'human');
  return game.winner !== null && people.length > 0 && !people.some((s) => s.faction === game.winner);
};

/**
 * The music for what is on screen: menu, map, battle, a guardian fight or the ritual (at the end of the game the victory music, or the defeat's when every person at the table lost). On the map a faction with music of its
 * own plays it in its settlement (`settlementRace`, while the settlement window is open) and while the active hero stands on a tile of its land.
 */
export function musicTheme(game: GameState | null, settlementRace: FactionId | null = null): Theme {
  if (!game) return 'menu';
  if (game.phase === 'over') return peopleLost(game) ? 'defeat' : 'victory';
  if (game.setup.mode === 'arena') return game.phase === 'battle' ? (bossFight(game) ? 'boss' : 'battle') : game.setup.expedition ? 'journey' : 'none';
  if (game.phase === 'battle' && (game.battle?.stage === 'fight' || game.battle?.stage === 'deploy')) return bossFight(game) ? 'boss' : game.battle.siege ? 'siege' : game.battle.kind === 'neutral' ? 'guardian' : 'battle';
  // The counter only drops at the end of the round, so the ritual music also needs the ritual to still stand (the dragon beaten in the middle of the round silenced it).
  if (game.ritual > 0 && ritualFormed(game)) return 'ritual';
  if (settlementRace) return townTheme(settlementRace);
  const hero = activeHero(game);
  const land = hero && game.tiles[hero.pos]?.side;
  return (land && factionTheme(raceOf(game, land))) || (game.setup.campaign ? 'journey' : 'adventure');
}


/** What every screen has: the music and full-screen buttons, an error note, the rules and the card/details layers. */
export function AppChrome({ error, onDismissError, showRules, onCloseRules, showLang = false }: { error: string | null; onDismissError: () => void; showRules: boolean; onCloseRules: () => void; showLang?: boolean }) {
  return (
    <>
      <SvgDefs />
      <button
        className="corner-btn music-btn"
        title={music.muted ? 'Włącz muzykę' : 'Wycisz muzykę'}
        aria-label={music.muted ? 'Włącz muzykę' : 'Wycisz muzykę'}
        onClick={() => {
          music.unlock();
          music.toggleMute();
        }}
      >
        <svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 12V3.6l7-1.6v8.4" />
            <ellipse cx="4.3" cy="12.2" rx="1.8" ry="1.5" fill="currentColor" />
            <ellipse cx="11.3" cy="10.6" rx="1.8" ry="1.5" fill="currentColor" />
            {music.muted && <path d="M2 2l12 12.4" />}
          </g>
        </svg>
      </button>
      <FullscreenButton />
      <QuietTitles />
      {showLang && <LanguageSwitch />}
      {error && (
        <div className="plate parch" role="alert" style={{ position: 'fixed', left: '50%', top: 18, transform: 'translateX(-50%)', padding: '8px 16px', zIndex: 80, fontWeight: 700, color: '#8A1A1A' }} onClick={onDismissError}>
          {error}
        </div>
      )}
      <Modal open={showRules} onClose={onCloseRules}>
        <RulesDialog onClose={onCloseRules} />
      </Modal>
      <DetailsLayer />
    </>
  );
}

export interface Confirmation {
  text: string;
  /** The units met in the announced fight, shown as cards. */
  foes?: string[];
  /** How hard the fight announced in `text` is judged to be. */
  level?: FightLevel | null;
  /** Experience for winning the announced fight. */
  xp?: number | null;
  yes: string;
  onYes: () => void;
}

/** The cards of the units met in a fight: small, so the right button (a long press on a phone) shows each at its full size. */
function FoeCards({ ids }: { ids: string[] }) {
  const compact = useMedia(COMPACT_QUERY);
  const width = compact ? 92 : ids.length > 3 ? 140 : 180;
  return (
    <div className="foe-cards">
      {ids.map((id, i) => (
        <div key={i} data-foe-card={id} {...hoverCard(id)}><CardFor id={id} width={width} /></div>
      ))}
    </div>
  );
}

export function ConfirmDialog({ confirm, onClose }: { confirm: Confirmation | null; onClose: () => void }) {
  return (
    <Modal open={Boolean(confirm)} onClose={onClose} cross={false}>
      {confirm && (
        <div className={`sheet sheet-window ${confirm.foes?.length ? 'foes-window' : ''}`}>
          <div style={{ fontSize: 20, lineHeight: 1.35 }}><StatText text={confirm.text} /></div>
          {confirm.foes && confirm.foes.length > 0 && <FoeCards ids={confirm.foes} />}
          {confirm.level && <FightPill level={confirm.level} size={17} />}
          {confirm.xp ? <div data-fight-xp className="fight-prize"><span>Za wygraną:</span><span>{confirm.xp}</span><XpIcon size={36} /></div> : null}
          <div className="gb-row">
            <GameButton onClick={onClose}>Anuluj</GameButton>
            <GameButton
              kind="main"
              data-enter
              autoFocus
              onClick={() => {
                const go = confirm.onYes;
                onClose();
                go();
              }}
            >
              {confirm.yes}
            </GameButton>
          </div>
        </div>
      )}
    </Modal>
  );
}

/** A freshly found treasure turning over in front of the player. */
export function FoundTreasure({ kind, open, onClose }: { kind: ItemKind | null; open: boolean; onClose: () => void }) {
  return (
    <Modal open={open}>
      {kind && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }} onClick={onClose}>
          <Ribbon style={{ width: 'min(360px, calc(90 * var(--vw)))' }}>Znaleziono skarb!</Ribbon>
          <TreasureReveal kind={kind} width={Math.min(300, viewWidth() - 60)} />
          <button className="btn prim" data-enter autoFocus style={{ padding: '6px 26px', fontSize: 18 }} onClick={onClose}>
            Do ekwipunku
          </button>
        </div>
      )}
    </Modal>
  );
}

/** A hero reached a level: three skills to choose from. */
export function SkillDialog({ hero, onChoose, earned = [] }: { hero: HeroState | null; onChoose: (skill: SkillId) => void; /** The latest experience this hero earned, newest last ("+2 PD: wygrana walka z bohaterem"): the answer to "why did I level up?". */ earned?: string[] }) {
  // The rules of experience are long: they open under the "?" so the cards stay on the screen, also on a phone.
  const [why, setWhy] = useState(false);
  return (
    <Modal open={Boolean(hero?.offer?.length)}>
      {hero?.offer && (
        <div className="skill-dialog">
          <Ribbon style={{ width: 'min(420px, calc(90 * var(--vw)))' }}>Poziom {levelOf(hero)}: wybierz umiejętność</Ribbon>
          <div className="skill-dialog-hero">
            <b>{UNITS[hero.id].name}</b>
            <XpBar hero={hero} />
            <button className="btn plate parch skill-dialog-why" data-xp-why-open aria-expanded={why} aria-label="Skąd się bierze doświadczenie?" title="Skąd się bierze doświadczenie?" onClick={() => setWhy(!why)}>?</button>
          </div>
          {why && (
            <div className="skill-dialog-rules" data-xp-why>
              {earned.length > 0 ? <>Ostatnio: <b>{earned.join('; ')}</b>. </> : null}
              PD dają: wygrana walka tyle, ile siły mieli pokonani (dwa słabe stwory ok. +2, strażnik z eskortą ok. +3, boss +4 i więcej), przegrana walka, którą bohater przeżył, +{GROWTH.xp.lost}, każdy znaleziony skarb +{GROWTH.xp.treasure}, kapliczka +2.
            </div>
          )}
          <div className="skill-dialog-cards">
            {hero.offer.map((s) => (
              <SkillCard key={s} faction={raceOfHero(hero.id)} skill={s} rank={skillRank(hero, s) + 1} raise={skillRank(hero, s) > 0} onChoose={onChoose} />
            ))}
          </div>
          <div className="skill-dialog-note">Umiejętność zostaje bohaterowi do końca gry.</div>
        </div>
      )}
    </Modal>
  );
}

/** A Łowca skarbów beat a guardian: the treasures to choose from. */
export function TreasureDialog({ hero, onChoose }: { hero: HeroState | null; onChoose: (kind: ItemKind) => void }) {
  const pick = hero?.treasurePick;
  return (
    <Modal open={Boolean(pick?.kinds.length)}>
      {hero && pick && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, maxWidth: 'min(960px, calc(94 * var(--vw)))' }}>
          <Ribbon style={{ width: 'min(460px, calc(90 * var(--vw)))' }}>Skarb strażnika: wybierz {pick.take > 1 ? `(jeszcze ${pick.take})` : 'jeden'}</Ribbon>
          <div style={{ fontSize: 18 }}>{UNITS[hero.id].name}</div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center' }}>
            {pick.kinds.map((k) => (
              <button key={k} className="treasure-pick" onClick={() => onChoose(k)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }} aria-label={ITEMS[k].name}>
                <TreasureCard kind={k} width={Math.min(220, (viewWidth() - 60) / 2)} />
              </button>
            ))}
          </div>
        </div>
      )}
    </Modal>
  );
}

/** "Wyjdź z gry": save under a name and leave, leave without saving, or stay. Online games cannot be saved yet, so they only get leave / stay. */
export function LeaveDialog({ open, canSave, note, defaultName, onSaveAndLeave, onLeave, onClose }: { open: boolean; canSave: boolean; note?: string; defaultName: string; onSaveAndLeave: (name: string) => void; onLeave: () => void; onClose: () => void }) {
  const [name, setName] = useState(defaultName);
  useEffect(() => {
    if (open) setName(defaultName);
  }, [open, defaultName]);
  return (
    <Modal open={open} onClose={onClose} cross={false}>
      {open && (
        <div className="sheet sheet-window">
          <div style={{ fontSize: 22, lineHeight: 1.35 }}>Czy na pewno chcesz wyjść z gry?</div>
          {note && <div style={{ fontSize: 16, lineHeight: 1.35, color: 'var(--muted)' }}>{note}</div>}
          {canSave && (
            <input type="text" value={name} maxLength={40} aria-label="Nazwa zapisu" onChange={(e) => setName(e.target.value)} style={{ width: '100%', fontSize: 18, padding: '6px 10px', boxSizing: 'border-box' }} />
          )}
          <div className="gb-row">
            <GameButton onClick={onClose}>Anuluj</GameButton>
            <GameButton kind="danger" icon="wyjscie" onClick={onLeave} data-leave-nosave>Wyjdź bez zapisu</GameButton>
            {canSave && <GameButton kind="main" icon="zapis" data-enter autoFocus onClick={() => onSaveAndLeave(name)} data-leave-save>Zapisz i wyjdź</GameButton>}
          </div>
        </div>
      )}
    </Modal>
  );
}

/** A unit's card, or a treasure's (`item:<kind>`), large; a click closes it. */
export function CardDialog({ card, onClose }: { card: string | null; onClose: () => void }) {
  return (
    <Modal open={Boolean(card)} onClose={onClose}>
      {card && (
        <div onClick={onClose}>
          {card.startsWith('item:') ? <TreasureCard kind={card.slice(5) as ItemKind} width={Math.min(360, viewWidth() - 40)} /> : <UnitCard unitId={card} width={Math.min(360, viewWidth() - 40)} />}
          {UNIT_QUOTES[card] && <blockquote className="lore-quote on-dark" data-unit-quote>{UNIT_QUOTES[card]}</blockquote>}
        </div>
      )}
    </Modal>
  );
}

/** Falling petals for a Dawn victory, a dark fog for a Horde one (only once the end screen is due, not over the last blow). */
export function VictoryEffects({ game, show = true }: { game: GameState; show?: boolean }) {
  if (game.phase !== 'over' || !show) return null;
  if (game.winner === 'horde') return <div className="defeat-fog" style={{ zIndex: 49 }} />;
  if (game.winner !== 'dawn') return null;
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 49, pointerEvents: 'none', overflow: 'hidden' }}>
      <div className="victory-rays" />
      {Array.from({ length: 26 }, (_, i) => (
        <span key={i} className="petal" style={{ left: `${(i * 37) % 100}%`, ['--px' as string]: `${((i * 23) % 120) - 60}px`, ['--pr' as string]: `${200 + i * 30}deg`, ['--pd' as string]: `${6 + (i % 5)}s`, ['--pdl' as string]: `${-(i * 0.6)}s` } as React.CSSProperties} />
      ))}
    </div>
  );
}
