// A person at this screen is out of the game for good: nobody of theirs lives and nobody can bring a hero back. A window says so (and why) after the
// battle's result; until it is closed the screen keeps the arena and its colours.

import { useState } from 'react';
import { FACTION_NAMES, type TeamId } from '../engine/data';
import { heroLabel } from '../engine/realm';
import { raceOf, sideName } from '../engine/teams';
import type { GameState, HeroState } from '../engine/types';
import { FACTION_RING, Frame, Portrait, Ribbon, teamFaction, GameButton } from './common';

export interface Elimination {
  playerId: string;
  name: string;
  faction: TeamId;
  /** The hero whose fall ended it. */
  heroId: string;
  hero: string;
  /** Who won the battle the hero fell in (none: both sides fell, or the death was not in a battle). */
  winner: string | null;
  /** Another hero of the faction still lives, but every one of this player's heroes has used its one return. */
  spent: boolean;
  /** The game goes on without this player. */
  goesOn: boolean;
}

type Player = GameState['players'][number];

const heroesOf = (state: GameState, playerId: string): HeroState[] => Object.values(state.heroes).filter((h) => h.playerId === playerId || h.formerPlayerId === playerId);

/**
 * Out for good: no living hero of their own, and no way back. The Eliksir Odrodzenia needs a living hero of the faction to drink it and brings
 * each hero back only once.
 */
export function isOut(state: GameState, playerId: string): boolean {
  const mine = heroesOf(state, playerId);
  if (!mine.length || mine.some((h) => h.alive && h.playerId === playerId)) return false;
  const faction = mine[0].faction;
  const factionStands = Object.values(state.heroes).some((h) => h.faction === faction && h.alive);
  return !factionStands || mine.every((h) => h.revived);
}

function describe(state: GameState, before: GameState, p: Player): Elimination {
  const mine = heroesOf(state, p.id);
  // The one who has just fallen: alive a moment ago.
  const fallen = mine.find((h) => before.heroes[h.id]?.alive && !h.alive) ?? mine[mine.length - 1];
  const report = state.lastBattle && state.lastBattle.id !== before.lastBattle?.id ? state.lastBattle : null;
  return {
    playerId: p.id,
    name: p.name,
    faction: p.faction,
    heroId: fallen.id,
    hero: heroLabel(fallen),
    winner: report && report.winner !== 'draw' ? sideName(state, report.winner) : null,
    spent: Object.values(state.heroes).some((h) => h.faction === p.faction && h.alive),
    goesOn: state.phase !== 'over',
  };
}

/** Whether this kind of game announces a player dropping out (an arena match, an expedition and a training end with their own screens). */
const announces = (state: GameState) => state.setup.mode !== 'arena' && !state.setup.expedition && !state.setup.training;

/**
 * The people who dropped out and have not been told yet, oldest first. Worked out while rendering (like useEndHold), so that no frame in between
 * shows the next player's colours or the hand-over screen.
 */
export function useEliminations(game: GameState | null, atThisScreen: (p: Player) => boolean) {
  const [prev, setPrev] = useState(game);
  const [queue, setQueue] = useState<Elimination[]>([]);
  if (game !== prev) {
    setPrev(game);
    // A different game (or an earlier moment of this one) starts with nothing to tell.
    if (!game || !prev || game.setup.seed !== prev.setup.seed || game.actionCount < prev.actionCount) {
      if (queue.length) setQueue([]);
    } else if (announces(game)) {
      const news = game.players.filter((p) => atThisScreen(p) && isOut(game, p.id) && !isOut(prev, p.id)).map((p) => describe(game, prev, p));
      if (news.length) setQueue((q) => [...q, ...news]);
    }
  }
  return { eliminations: queue, dismissElimination: () => setQueue((q) => q.slice(1)) };
}

export function EliminationDialog({ state, out, onClose }: { state: GameState; out: Elimination; onClose: () => void }) {
  const race = raceOf(state, out.faction);
  return (
    <Frame crest className="out-frame" style={{ width: 'min(540px, calc(94 * var(--vw)))' }} innerClass="slate out-dialog">
      <Ribbon side={teamFaction(state, out.faction)} style={{ width: 'min(420px, 100%)' }}>{`${out.name} wypada z gry`}</Ribbon>
      <Portrait unitId={out.heroId} size={110} ring={FACTION_RING[race]} dim />
      <div data-eliminated={out.playerId} className="out-text">
        <div>{out.winner ? `Bohater ${out.hero} poległ w walce. Zwycięzca: ${out.winner}.` : `Bohater ${out.hero} poległ.`}</div>
        <div>{out.spent ? 'Eliksir Odrodzenia przywraca każdego bohatera tylko raz, a ten już z niego skorzystał.' : `${FACTION_NAMES[race]}: nie ma już żadnego żywego bohatera, więc nikt nie może wypić Eliksiru Odrodzenia.`}</div>
        {out.goesOn && <div style={{ color: 'var(--muted)' }}>Pozostali gracze grają dalej.</div>}
      </div>
      <GameButton kind="main" data-enter data-eliminated-close onClick={onClose}>Dalej</GameButton>
    </Frame>
  );
}
