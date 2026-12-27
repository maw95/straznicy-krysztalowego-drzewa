// "What is left this turn", in the bar under the map: the heroes that can still move and the settlements where something can be built or recruited now.

import type { ReactNode } from 'react';
import { activeHero, legalHeroMoves, switchTargets } from '../engine/game';
import { buildBlock, buildCost, buildingsFor, canPay, dwellingReady, hasUnit, mayRecruit, recruitsOf, settlementsOf, type Settlement } from '../engine/kingdom';
import { UNITS, type TeamId } from '../engine/data';
import type { GameState } from '../engine/types';
import { asset } from './common';

export interface TurnLeft {
  /** Heroes that can still move; `moves` is null for one that has not started yet this turn. */
  heroes: Array<{ id: string; moves: number | null }>;
  build: string[];
  recruit: string[];
}

const canBuild = (g: GameState, f: TeamId, s: Settlement) =>
  buildingsFor(g, f).some((b) => {
    if (b === 'barracks' && s.land !== f) return false;
    const cost = buildCost(g, s, b);
    return cost !== null && !buildBlock(s, b) && canPay(g, f, cost);
  });

const canRecruit = (g: GameState, f: TeamId, s: Settlement) =>
  mayRecruit(s, f) &&
  s.buildings.barracks >= 1 &&
  recruitsOf(g, f).some((r) => (r.tier < 4 || s.buildings.barracks >= 2) && dwellingReady(g, f, r) && !hasUnit(g, f, r.id) && canPay(g, f, { gold: r.cost, ...(r.dust ? { dust: r.dust } : {}) }));

/** What the player whose turn it is can still do (null outside a turn on the map). The rules are those of the end-of-turn question and of kingdomAction. */
export function turnLeft(g: GameState): TurnLeft | null {
  const hero = g.phase === 'adventure' ? activeHero(g) : null;
  if (!hero) return null;
  const towns = g.kingdom ? settlementsOf(g, hero.faction) : [];
  return {
    heroes: [
      ...(g.movePoints > 0 && legalHeroMoves(g).some((m) => m.kind === 'move') ? [{ id: hero.id, moves: g.movePoints }] : []),
      ...switchTargets(g).filter((h) => h.turnMoves !== 0).map((h) => ({ id: h.id, moves: h.turnMoves ?? null })),
    ],
    build: towns.filter((s) => canBuild(g, hero.faction, s)).map((s) => s.name),
    recruit: towns.filter((s) => canRecruit(g, hero.faction, s)).map((s) => s.name),
  };
}

function Item({ icon, title, kind, children }: { icon: string; title: string; kind: string; children: ReactNode }) {
  return (
    <span data-left={kind} title={title} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap' }}>
      <img src={asset(icon)} alt="" width={26} height={26} style={{ flex: 'none', objectFit: 'contain' }} />
      {children}
    </span>
  );
}

/** One settlement by its name, more of them as a number. */
const towns = (names: string[]) => (names.length === 1 ? <b>{names[0]}</b> : <b>{`Osady (${names.length})`}</b>);

export function TurnLeftBar({ game }: { game: GameState }) {
  const left = turnLeft(game);
  if (!left) return null;
  const done = !left.heroes.length && !left.build.length && !left.recruit.length;
  return (
    <div className="hide-mobile" data-turn-left={done ? 'done' : 'open'} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center', columnGap: 16, rowGap: 0, minWidth: 0, maxHeight: 54, overflow: 'hidden', fontSize: 16, color: '#EADBB4' }}>
      {done ? (
        <span style={{ fontStyle: 'italic', color: 'var(--muted)' }}>Wszystko zrobione, możesz zakończyć turę</span>
      ) : (
        <>
          <span className="lbl">Zostało</span>
          {left.heroes.map((h) => (
            <Item key={h.id} kind="move" icon="ikony/przyciski/ruch.webp" title="Ten bohater może się jeszcze ruszyć w tej turze.">
              <span>{UNITS[h.id].name}</span>
              {h.moves !== null && <b style={{ color: '#F3D27A' }}>{h.moves}</b>}
            </Item>
          ))}
          {left.build.length > 0 && (
            <Item kind="build" icon="ikony/przyciski/kowadlo.webp" title={`Stać cię na budynek w osadzie: ${left.build.join(', ')}`}>
              <span>{towns(left.build)}: <span>można budować</span></span>
            </Item>
          )}
          {left.recruit.length > 0 && (
            <Item kind="recruit" icon="ikony/przyciski/helm.webp" title={`Stać cię na nową jednostkę w osadzie: ${left.recruit.join(', ')}`}>
              <span>{towns(left.recruit)}: <span>można werbować</span></span>
            </Item>
          )}
        </>
      )}
    </div>
  );
}
