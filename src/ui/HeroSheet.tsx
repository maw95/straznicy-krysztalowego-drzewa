// The windows of a hero: the hero's sheet (the figure between its gear slots, the numbers it fights with, the skills as medallions, the milestones of the special
// ability) and the smaller window of the gear and the backpack.

import { useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { abilityTextFor, raceOfHero, scaleText, UNITS } from '../engine/data';
import { unitAttackBase, unitSpeed } from '../engine/battle';
import { heroBattleUnit } from '../engine/game';
import { levelOf, MILESTONE_LEVELS, milestoneText, skillRank, skillText, SKILL_NAMES, isBranch, type SkillId } from '../engine/growth';
import { HERO_TYPE_NAMES, specialtyOf, TYPE_TEXTS, type HeroType, type Specialty } from '../engine/heroTypes';
import { manaOf, maxMana } from '../engine/magic';
import { heroLabel } from '../engine/realm';
import { ARTIFACT_BY_ID, gearOf, packOf, passTargets, ALL_SETS as SETS, setCount } from '../engine/sites';
import type { Action, GameState, HeroState } from '../engine/types';
import { abilityArt, asset, Ribbon, teamFaction } from './common';
import { details } from './details';
import { artifactDetails, ArtifactMedal, artTitle, GearDoll, ROMAN, SkillIcon, XpBar } from './growthUi';
import { hoverCard } from './hover';
import { RuleText, StatIcon, StatText } from './markers';
import { hasSprites, SPRITES } from './sprites';
import { DigitalContext, useScales } from './statScale';

/**
 * Dragging an artifact between the backpack and the hero, with the mouse or a finger: from the backpack anywhere onto the hero it is put on (its slot is known), from
 * a slot onto the backpack it is taken off. A press that does not move stays a click.
 */
function useGearDrag(hero: HeroState, act?: (a: Action) => void) {
  const [held, setHeld] = useState<{ id: string; from: 'worn' | 'pack'; x: number; y: number } | null>(null);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []);
  const onPointerDown = act && ((e: React.PointerEvent) => {
    const item = (e.target as Element).closest<HTMLElement>('[data-gear], [data-pack-item]');
    if (!item || e.button !== 0) return;
    const from = item.dataset.packItem ? 'pack' : 'worn';
    const id = (item.dataset.packItem ?? item.dataset.gear)!;
    const start = { x: e.clientX, y: e.clientY };
    const panel = item.closest('[data-gear-panel]');
    let moving = false;
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId || (!moving && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 7)) return;
      moving = true;
      setHeld({ id, from, x: ev.clientX, y: ev.clientY });
    };
    const end = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      stop.current?.();
      if (!moving || ev.type === 'pointercancel') return;
      const drop = document.elementFromPoint(ev.clientX, ev.clientY)?.closest<HTMLElement>('[data-drop]');
      if (!drop || !panel?.contains(drop) || drop.dataset.drop === from) return;
      act(from === 'pack' ? { type: 'equipArtifact', artifactId: id } : { type: 'unequipArtifact', slot: ARTIFACT_BY_ID[id].slot });
    };
    stop.current?.();
    stop.current = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      stop.current = null;
      setHeld(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  });
  const art = held && [...gearOf(hero), ...packOf(hero)].find((a) => a.id === held.id);
  const ghost = art && createPortal(<span className="gear-ghost" data-gear-ghost style={{ left: held.x, top: held.y }}><ArtifactMedal art={art} size={58} /></span>, document.body);
  return { from: held?.from, onPointerDown, ghost };
}

/** The gear on a figure-like layout, the backpack, and the buttons for the clicked artifact (put on, take off, hand to an ally). Buttons only with `onAction` (the hero's own turn). */
export function GearPanel({ hero, state, onAction, figure = false }: { hero: HeroState; state?: GameState; onAction?: (a: Action) => void; /** The hero stands between its slots (the hero's sheet). */ figure?: boolean }) {
  const scale = useScales();
  const [pickedId, setPicked] = useState<string | null>(null);
  const pack = packOf(hero);
  const picked = pickedId ? [...gearOf(hero), ...pack].find((a) => a.id === pickedId) ?? null : null;
  const pickedWorn = Boolean(picked && hero.gear?.[picked.slot] === picked.id);
  const allies = state && onAction ? passTargets(state, hero) : [];
  const act = (a: Action) => {
    onAction?.(a);
    setPicked(null);
  };
  const drag = useGearDrag(hero, onAction ? act : undefined);
  return (
    <div className={`hero-sheet-col ${drag.from ? `dragging-${drag.from}` : ''}`} data-gear-panel onPointerDown={drag.onPointerDown} style={{ alignItems: 'center' }}>
      {drag.ghost}
      {!figure && <div className="lbl" style={{ color: '#6B4A22' }}>Wyposażenie</div>}
      <div data-drop="worn" className={`hero-sheet-doll ${figure ? 'hero-figure' : ''}`} style={figure ? { backgroundImage: `url(${asset(`arena/cyfrowa/${raceOfHero(hero.id)}.webp`)})` } : undefined}>
        {figure && hasSprites(hero.id) && <img className="hero-figure-body" src={asset(`${SPRITES[hero.id].dir}/stoi.webp`)} alt={UNITS[hero.id].name} {...hoverCard(hero.id)} />}
        <GearDoll hero={hero} flank={figure} size={figure ? 62 : 68} picked={pickedId} onPick={onAction ? (a) => setPicked(pickedId === a.id ? null : a.id) : undefined} />
      </div>
      {Object.values(SETS).filter((d) => setCount(hero, d.id) > 0).map((d) => (
        <div key={d.id} data-set-progress={d.id} title={d.bonusText} style={{ fontSize: 14, color: setCount(hero, d.id) >= d.pieces.length ? '#2E7A32' : '#6B4A22', fontWeight: setCount(hero, d.id) >= d.pieces.length ? 700 : 400 }}>
          {setCount(hero, d.id)}/{d.pieces.length} zestawu: <span className="fancy-name">{d.name}</span>
        </div>
      ))}
      <div className="lbl" style={{ color: '#6B4A22' }}>Plecak ({pack.length})</div>
      <div className="pack-row" data-pack data-drop="pack">
        {(pack.length ? pack : [undefined]).map((a, i) =>
          a ? (
            <span key={i} className={`gear-slot ${pickedId === a.id ? 'picked' : ''} ${onAction ? 'pickable' : ''}`} title={artTitle(a, scale)} data-pack-item={a.id} {...details(() => artifactDetails(a, scale), { pin: true })} onClick={onAction ? () => setPicked(pickedId === a.id ? null : a.id) : undefined}>
              <ArtifactMedal art={a} size={46} />
            </span>
          ) : (
            <span key={i} className="pack-empty" />
          ),
        )}
      </div>
      {picked && onAction ? (
        <div className="sheet-actions" data-sheet-actions>
          <b className="fancy-name">{picked.name}</b>
          {pickedWorn ? (
            <button className="btn plate parch" onClick={() => act({ type: 'unequipArtifact', slot: picked.slot })} data-unequip>Zdejmij do plecaka</button>
          ) : (
            <button className="btn plate parch" onClick={() => act({ type: 'equipArtifact', artifactId: picked.id })} data-equip>Załóż{hero.gear?.[picked.slot] ? ` (zamiast: ${ARTIFACT_BY_ID[hero.gear[picked.slot]!]?.name})` : ''}</button>
          )}
          {allies.map((h) => (
            <button key={h.id} className="btn plate parch" onClick={() => act({ type: 'passArtifact', artifactId: picked.id, toHeroId: h.id })} data-pass={h.id}>Przekaż: {UNITS[h.id].name}</button>
          ))}
          {allies.length === 0 && <span style={{ fontSize: 14, color: '#6B4A22' }}>Przekazać artefakt można sojusznikowi na sąsiednim polu.</span>}
        </div>
      ) : (
        <div style={{ fontSize: 14, color: '#6B4A22', maxWidth: 250, textAlign: 'center', lineHeight: 1.3 }}>
          Po jednym artefakcie na miejsce; rzadszy sam zastępuje pospolitszy, reszta trafia do plecaka.{onAction ? ' Przeciągnij artefakt między plecakiem a bohaterem albo kliknij go: założysz go, zdejmiesz lub przekażesz sojusznikowi obok.' : ''}
        </div>
      )}
    </div>
  );
}

/** The window the backpack icon opens: only the gear and the backpack. */
export function PackDialog({ hero, state, onAction }: { hero: HeroState; state?: GameState; onAction?: (a: Action) => void }) {
  return (
    <div className="sheet paper" data-pack-dialog style={{ width: 'min(520px, calc(94 * var(--vw)))' }}>
      <div className="paper-in hero-sheet">
      <Ribbon side={state ? teamFaction(state, hero.faction) : hero.faction} style={{ width: 'min(420px, calc(88 * var(--vw)))', alignSelf: 'center' }}>Wyposażenie i plecak</Ribbon>
      <GearPanel hero={hero} state={state} onAction={onAction} />
      </div>
    </div>
  );
}

/** The special ability and its three upgrades (levels 3, 6, 9): the icon (with a Roman numeral on the upgrades), the text, greyed out until the level is reached. */
function Milestones({ hero }: { hero: HeroState }) {
  const [k, hp] = useScales();
  const digital = useContext(DigitalContext);
  const def = UNITS[hero.id];
  const level = levelOf(hero);
  const steps = [
    { need: 1, tier: 0, label: 'Zdolność' },
    ...MILESTONE_LEVELS.map((need, i) => ({ need: need as number, tier: i + 1, label: ['II', 'III', 'IV'][i] })),
  ];
  return (
    <div data-milestones>
      <div className="lbl" style={{ color: '#6B4A22' }}>Kamienie milowe</div>
      <div className="milestones">
        {steps.map((st, i) => {
          const text = st.tier === 0 ? scaleText(abilityTextFor(hero.id, digital), k, hp) : milestoneText(hero.id, st.tier, k);
          const reached = level >= st.need;
          return (
            <div key={st.tier} className="milestones-item">
              {i > 0 && <span className="milestones-arrow" aria-hidden="true">→</span>}
              <div className={`milestone ${reached ? 'on' : 'off'}`} data-milestone={st.tier} data-reached={reached ? '1' : '0'}>
                <span className="milestone-icon">
                  <img src={asset(`cards/abilities/${abilityArt(def.ability, def.id)}_inner.png`)} alt="" width={44} height={44} />
                  {st.tier > 0 && <span className="milestone-num">{st.label}</span>}
                </span>
                <div className="milestone-text"><b className="fancy-name">{st.tier === 0 ? def.abilityName : ''}</b> <StatText text={text ?? ''} /></div>
                <div className="milestone-need">{st.tier === 0 ? 'Od początku' : `Wymagany poziom: ${st.need}`}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 14, color: '#6B4A22', lineHeight: 1.3 }}>Kamienie milowe to ulepszenia umiejętności specjalnej, które odblokowują się wraz z doświadczeniem bohatera.</div>
    </div>
  );
}

/** The numbers the hero brings into a battle: its card with the skills, the type and the gear counted in. */
function HeroNumbers({ hero, state }: { hero: HeroState; state: GameState }) {
  const unit = heroBattleUnit(state, hero);
  const plain = UNITS[hero.id];
  const numbers = [
    { id: 'hp', name: 'Życie', icon: <StatIcon stat="Ż" />, value: `${unit.maxHp}` },
    { id: 'attack', name: 'Atak', icon: <StatIcon stat="A" />, value: `${unitAttackBase(unit)}` },
    { id: 'speed', name: 'Szybkość', icon: <StatIcon stat="S" />, value: `${unitSpeed(unit)}` },
    ...(state.rules.realm ? [{ id: 'mana', name: 'Mana', icon: <img src={asset('ikony/mapa/mana.webp')} alt="" />, value: `${manaOf(hero)}/${maxMana(hero)}` }] : []),
  ];
  return (
    <div className="hero-numbers" data-hero-numbers title={`${plain.name}: liczby na początku bitwy, razem z umiejętnościami i artefaktami`}>
      {numbers.map((n) => (
        <div key={n.id} className="hero-number" data-number={n.id}>
          <span className="hero-number-icon">{n.icon}</span>
          <b>{n.value}</b>
          <span className="lbl">{n.name}</span>
        </div>
      ))}
    </div>
  );
}

/** The skills as medallions; the one pointed at or clicked is described below them. */
function SkillMedals({ hero }: { hero: HeroState }) {
  const skills = [...new Set(hero.skills ?? [])];
  const [picked, setPicked] = useState<SkillId | null>(null);
  const [over, setOver] = useState<SkillId | null>(null);
  const shown = over ?? picked ?? skills[0];
  const nameOf = (s: SkillId) => `${SKILL_NAMES[raceOfHero(hero.id)][s]}${isBranch(s) ? '' : ` ${ROMAN[skillRank(hero, s)]}`}`;
  return (
    <div data-skill-medals>
      <div className="lbl" style={{ color: '#6B4A22' }}>Umiejętności</div>
      {!skills.length && <div style={{ fontSize: 15, color: '#6B4A22' }}>Pierwszą umiejętność wybierzesz na 2. poziomie.</div>}
      <div className="skill-medals">
        {skills.map((s) => (
          <button key={s} className={`skill-medal ${shown === s ? 'on' : ''}`} data-skill-medal={s} aria-label={nameOf(s)} onClick={() => setPicked(s)} onMouseEnter={() => setOver(s)} onMouseLeave={() => setOver(null)}>
            <SkillIcon skill={s} size={58} />
            {!isBranch(s) && <span className="skill-rank">{ROMAN[skillRank(hero, s)]}</span>}
          </button>
        ))}
      </div>
      {shown && <div className="skill-medal-text" data-skill-text><b className="fancy-name">{nameOf(shown)}</b> <RuleText text={skillText(shown, skillRank(hero, shown))} /></div>}
    </div>
  );
}

const TYPE_ICON: Record<HeroType, string> = { warrior: 'ikony/przyciski/miecze.webp', hunter: 'ikony/przyciski/rog.webp', sage: 'ikony/przyciski/czary.webp' };
/** The picture of what a speciality gives. */
const specialtyIcon = (s: Specialty): string =>
  s.spellPower ? 'ikony/mapa/ksiega.webp' : s.supportHp ? 'ikony/umiejetnosci/leader.webp' : s.xp ? 'ikony/mapa/doswiadczenie.webp' : s.gold ? 'ikony/mapa/zloto.webp' : s.move ? 'ikony/mapa/ruch.webp' : s.marksman ? 'ikony/umiejetnosci/marksman.webp' : s.airborne ? 'ikony/umiejetnosci/swift.webp' : 'ikony/mapa/mana.webp';

/** One fact of a hero's nature: what kind of fact it is, its name and what it gives. */
const KindRow = ({ icon, label, name, text, help }: { icon: string; label: string; name: string; text: string; help: string }) => (
  <div className="hero-kind-row" title={help}>
    <img src={asset(icon)} alt="" width={42} height={42} />
    <div><span className="hero-kind-label">{label}</span><b className="hero-kind-name">{name}</b><div><RuleText text={text} /></div></div>
  </div>
);

/** The hero's sheet. Without `state` (a hero outside a game) the numbers are left out. */
export function HeroSheet({ hero, state, onAction }: { hero: HeroState; state?: GameState; onAction?: (a: Action) => void }) {
  const specialty = hero.kind ? specialtyOf(hero) : undefined;
  return (
    <div className="sheet paper hero-paper" data-hero-sheet>
      <div className="paper-in hero-sheet hero-sheet-wide">
        <Ribbon side={state ? teamFaction(state, hero.faction) : hero.faction} style={{ width: 'min(420px, calc(88 * var(--vw)))', alignSelf: 'center' }}>{heroLabel(hero)}</Ribbon>
        <div className="hero-sheet-body">
          <GearPanel hero={hero} state={state} onAction={onAction} figure />
          <div className="hero-sheet-col hero-sheet-facts">
            <XpBar hero={hero} />
            {state && <HeroNumbers hero={hero} state={state} />}
            {hero.kind && (
              <div data-hero-kind className="hero-kind">
                <KindRow icon={TYPE_ICON[hero.kind]} label="Typ bohatera" name={HERO_TYPE_NAMES[hero.kind]} text={TYPE_TEXTS[hero.kind]} help="Typ mówi, w czym bohater rośnie sam, z każdym poziomem, bez względu na wybrane umiejętności." />
                {specialty && <KindRow icon={specialtyIcon(specialty)} label="Specjalność" name={specialty.name} text={specialty.text} help="Specjalność to stała premia, którą ma tylko ten bohater. Działa od pierwszego poziomu." />}
              </div>
            )}
            <SkillMedals hero={hero} />
          </div>
        </div>
        <Milestones hero={hero} />
      </div>
    </div>
  );
}
