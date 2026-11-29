// The story campaigns in the menu: a button for each faction's campaign (its crest and name), then the campaign in two columns: its scenarios on the
// left, on the right its picture and story or, once a scenario is picked, the orders for that scenario (story, goal, enemy, the hero and what it brings).

import { useState } from 'react';
import { CAMPAIGN_LEVELS, CAMPAIGNS, campaignWon, carryFrom, chapterOf, heroStartFor, nextScenario, scenarioOf, scenarioSetup, type Campaign, type Scenario } from '../engine/campaign';
import { FACTION_NAMES, MAP_SIZE_NAMES, UNITS } from '../engine/data';
import { GROWTH, SKILL_NAMES } from '../engine/growth';
import { SPELLS } from '../engine/magic';
import { OBJECTIVES } from '../engine/objectives';
import { TIERS } from '../engine/presets';
import { ARTIFACT_BY_ID } from '../engine/sites';
import type { GameState, HeroStart, SetupOptions } from '../engine/types';
import { asset, Frame, landPicture, Ribbon } from './common';
import { carryBefore, isOpen, readDone, readLevel, resetProgress, saveLevel } from './campaignProgress';
import { LevelIcon, type LevelIconKind } from './LevelIcons';
import { ScenarioMiniMap } from './ScenarioPicker';
import { chip } from './setupShared';

/** The animal of each campaign difficulty, as on the difficulty buttons of the new-game wizard. */
const LEVEL_ANIMAL: Record<string, LevelIconKind> = { kids: 'rabbit', normal: 'wolf', hard: 'bear' };

const newSeed = () => Math.floor(Math.random() * 1e6);

/** The level a hero reaches with this much experience (once every offered skill is chosen). */
const levelOfXp = (xp: number) => 1 + GROWTH.thresholds.filter((t) => xp >= t).length;

/** What a hero brings, in words: its level, skills, worn artifacts and spells. */
function heroLines(campaign: Campaign, start: HeroStart): string[] {
  const out: string[] = [];
  const skills = start.skills ?? [];
  if (skills.length) {
    const counts = new Map<string, number>();
    for (const s of skills) counts.set(s, (counts.get(s) ?? 0) + 1);
    out.push(`Umiejętności: ${[...counts].map(([s, n]) => `${SKILL_NAMES[campaign.faction][s as keyof (typeof SKILL_NAMES)['dawn']]}${n > 1 ? ` ${'I'.repeat(n)}` : ''}`).join(', ')}`);
  }
  const gear = Object.values(start.gear ?? {}).filter((id): id is string => Boolean(id && ARTIFACT_BY_ID[id]));
  if (gear.length) out.push(`Artefakty: ${gear.map((id) => ARTIFACT_BY_ID[id].name).join(', ')}`);
  const spells = (start.spells ?? []).filter((s) => SPELLS[s]);
  if (spells.length) out.push(`Czary: ${spells.map((s) => SPELLS[s].name).join(', ')}`);
  return out;
}

export function CampaignScreen({ onStart, onBack }: { onStart: (setup: SetupOptions) => void; onBack: () => void }) {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  return campaign ? <CampaignView campaign={campaign} onStart={onStart} onBack={() => setCampaign(null)} /> : <CampaignPicks onPick={setCampaign} onBack={onBack} />;
}

/** The first page: one button for each faction's campaign. */
function CampaignPicks({ onPick, onBack }: { onPick: (c: Campaign) => void; onBack: () => void }) {
  return (
    <div data-campaigns>
      <Frame crest style={{ width: 'min(1100px, 96vw)' }} innerClass="slate scroll" innerStyle={{ padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Ribbon style={{ width: 'min(520px, 90vw)', alignSelf: 'center' }}>Wybierz kampanię</Ribbon>
        <div style={{ textAlign: 'center', fontSize: 16, color: 'var(--muted)' }}>Każda frakcja ma własną kampanię: osiem scenariuszy na ręcznie rysowanych mapach. Bohaterowie zachowują doświadczenie, umiejętności, artefakty i czary między scenariuszami.</div>
        <div className="campaign-picks">
          {CAMPAIGNS.map((c) => {
            const done = readDone(c.id).filter((id) => c.scenarios.some((s) => s.id === id)).length;
            return (
              <button key={c.id} className="campaign-pick" data-campaign={c.id} onClick={() => onPick(c)} style={{ backgroundImage: `linear-gradient(rgba(10,14,12,0.35), rgba(10,14,12,0.85)), url(${asset(landPicture(c.faction))})` }}>
                <img src={asset(`cards/crests/${c.faction}.png`)} alt="" className="campaign-pick-crest" />
                <span className="campaign-pick-faction">{FACTION_NAMES[c.faction]}</span>
                <b className="campaign-pick-name">{c.name}</b>
                <span className="campaign-pick-percent" data-campaign-percent>{`${Math.round((done / c.scenarios.length) * 100)}%`}</span>
                {done === c.scenarios.length && <span className="campaign-pick-progress">Ukończona</span>}
              </button>
            );
          })}
        </div>
        <div>
          <button className="btn plate parch wizard-nav" onClick={onBack}>← Wstecz</button>
        </div>
      </Frame>
    </div>
  );
}

/** One campaign: the scenarios on the left; the campaign's story or the orders of the picked scenario on the right. */
function CampaignView({ campaign, onStart, onBack }: { campaign: Campaign; onStart: (setup: SetupOptions) => void; onBack: () => void }) {
  const [done, setDone] = useState(() => readDone(campaign.id));
  const [picked, setPicked] = useState<Scenario | null>(null);
  const [level, setLevel] = useState(readLevel);
  const finished = campaign.scenarios.every((s) => done.includes(s.id));
  const pick = (s: Scenario) => {
    setPicked(s);
    if (window.matchMedia?.('(max-width: 900px)').matches) requestAnimationFrame(() => document.querySelector('.campaign-side')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  return (
    <div data-campaign={campaign.id}>
      <Frame crest style={{ width: 'min(1180px, 97vw)' }} innerClass="slate scroll" innerStyle={{ padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <img src={asset(`cards/crests/${campaign.faction}.png`)} alt={FACTION_NAMES[campaign.faction]} style={{ height: 54, width: 'auto' }} />
          <Ribbon side={campaign.faction} style={{ width: 'min(520px, 80vw)' }}>{campaign.name}</Ribbon>
        </div>
        <div className="campaign-cols">
          <div className="campaign-list">
            <div className="campaign-list-head">Trudność</div>
            <div className="campaign-level" title="Komputer w kampanii: Łatwy daje mu słabszą grę, Trudny lepszą. Zmiana działa od następnego scenariusza.">
              {CAMPAIGN_LEVELS.map((l) => (
                <button key={l.level} className={`${chip(level === l.level)} size-btn level-btn`} aria-pressed={level === l.level} data-campaign-level={l.level} onClick={() => { setLevel(l.level); saveLevel(l.level); }}>
                  <span className="level-btn-icon"><LevelIcon kind={LEVEL_ANIMAL[l.level]} size="100%" /></span>
                  <span>{l.name}</span>
                </button>
              ))}
            </div>
            <div className="campaign-list-head">Scenariusze</div>
            {campaign.scenarios.map((s, i) => {
              const open = isOpen(campaign, s, done);
              const won = done.includes(s.id);
              return (
                <button key={s.id} className={`campaign-scenario ${picked === s ? 'on' : ''}`} data-scenario={s.id} data-state={won ? 'done' : open ? 'open' : 'locked'} disabled={!open} aria-pressed={picked === s} onClick={() => pick(s)}>
                  <b className="campaign-scenario-no" style={{ color: won ? '#7BD67F' : '#F3D27A' }}>{won ? '✓' : i + 1}</b>
                  <span style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
                    <b style={{ fontSize: 18 }}>{s.title}</b>
                    <span style={{ fontSize: 14, opacity: 0.85 }}>{s.tagline}</span>
                  </span>
                  <span className="campaign-scenario-state">{won ? 'Ukończony' : open ? 'Do zagrania' : 'Zablokowany'}</span>
                </button>
              );
            })}
          </div>
          <div className="campaign-side well">
            {picked ? <Orders campaign={campaign} scenario={picked} onAbout={() => setPicked(null)} onGo={() => onStart(scenarioSetup(campaign, picked, newSeed(), carryBefore(campaign, picked), level))} /> : (
              <div className="campaign-about" data-campaign-about>
                <img src={asset(landPicture(campaign.faction))} alt="" className="campaign-art" />
                <div className="campaign-tagline">{campaign.tagline}</div>
                {campaign.description.map((p, i) => <p key={i}>{p}</p>)}
                {finished && <p data-campaign-ending><b>Koniec kampanii.</b> {campaign.ending.join(' ')}</p>}
                <p style={{ color: 'var(--muted)', fontStyle: 'italic' }}>Wybierz scenariusz po lewej, żeby zobaczyć rozkazy.</p>
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn plate parch wizard-nav" onClick={onBack}>← Kampanie</button>
          {done.length > 0 && <button className="btn plate parch" data-campaign-reset style={{ padding: '6px 16px' }} onClick={() => { resetProgress(campaign.id); setDone([]); setPicked(null); }}>Zacznij kampanię od nowa</button>}
        </div>
      </Frame>
    </div>
  );
}

/** The orders of a scenario: the story told before it, the goal, the level, the map, the enemy and the hero with what it brings. */
function Orders({ campaign, scenario, onAbout, onGo }: { campaign: Campaign; scenario: Scenario; onAbout: () => void; onGo: () => void }) {
  const at = campaign.scenarios.indexOf(scenario) + 1;
  const start = heroStartFor(campaign, scenario, carryBefore(campaign, scenario)[scenario.hero]);
  const { cap, enemy } = chapterOf(campaign, scenario);
  const level = levelOfXp(start.xp ?? 0);
  const missing = level - 1 > (start.skills?.length ?? 0);
  const fresh = !start.xp && !start.skills?.length;
  const goal = OBJECTIVES[scenario.objective];
  return (
    <div className="campaign-orders" data-scenario-orders={scenario.id}>
      <div className="campaign-chapter">{`Rozdział ${at} z ${campaign.scenarios.length}`}</div>
      <div className="scenario-title">{scenario.title}</div>
      <ScenarioMiniMap mapId={scenario.map.id} width={360} />
      <div data-scenario-intro style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {scenario.intro.map((p, i) => <p key={i} className="campaign-intro">{p}</p>)}
      </div>
      <div className="campaign-orders-head">Rozkazy na tę bitwę</div>
      <dl className="scenario-facts">
        <dt>Cel</dt>
        <dd><b>{goal.name}.</b> {goal.summary}{scenario.second ? ` Ty grasz drugą rolę celu: ${scenario.objective === 'crystals' ? 'rytuał przy Drzewie' : 'fale atakujące Drzewo'}.` : ''}</dd>
        <dt>Poziom</dt><dd>{TIERS[scenario.tier].name}</dd>
        <dt>Mapa</dt><dd>{MAP_SIZE_NAMES[scenario.size]} · {scenario.map.summary}</dd>
        <dt>Wróg</dt>
        <dd style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <img src={asset(`cards/crests/${scenario.enemy}.png`)} alt="" style={{ height: 26, width: 'auto' }} />
          <span>{FACTION_NAMES[scenario.enemy]}{enemy ? ` · Wróg zaczyna z doświadczeniem: ${enemy} PD.` : ''}</span>
        </dd>
        <dt>Bohater</dt>
        <dd className="campaign-hero" data-campaign-hero={scenario.hero}>
          <img src={asset(`cards/portraits/${scenario.hero}.jpg`)} alt="" />
          <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <b>{`${UNITS[scenario.hero].name} · poziom ${level}`}{cap > 1 ? ` (do poziomu ${cap} w tym rozdziale)` : ''}</b>
            {fresh ? <span>{at === 1 ? 'Bohater zaczyna od poziomu 1.' : 'Pierwszy raz w kampanii: zaczyna od nowa.'}</span> : null}
            {heroLines(campaign, start).map((l) => <span key={l}>{l}</span>)}
            {missing && <span style={{ fontStyle: 'italic' }}>Brakujące umiejętności wybierzesz na początku gry.</span>}
          </span>
        </dd>
      </dl>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
        <button className="btn plate parch" style={{ padding: '6px 16px' }} onClick={onAbout}>← O kampanii</button>
        <button className="btn prim btn-big" data-enter data-scenario-start onClick={onGo}>Wyrusz</button>
      </div>
    </div>
  );
}

/** The end of a game of the campaign: the story of the win or the loss, what the heroes take along, and the way on. */
export function CampaignOver({ state, onStart, onMenu }: { state: GameState; onStart: (setup: SetupOptions) => void; onMenu: () => void }) {
  const run = scenarioOf(state.setup)!;
  const won = campaignWon(state);
  const next = won ? nextScenario(run.campaign, run.scenario) : null;
  const again = (s: Scenario) => onStart(scenarioSetup(run.campaign, s, newSeed(), carryBefore(run.campaign, s), readLevel()));
  const carried = won ? Object.entries(carryFrom(state, run.campaign)) : [];
  return (
    <div data-campaign-over={won ? 'won' : 'lost'}>
      <Frame crest style={{ width: 'min(760px, 94vw)' }} innerStyle={{ padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Ribbon side={run.campaign.faction} style={{ width: 'min(480px, 88vw)', alignSelf: 'center' }}>{won ? `${run.scenario.title}: zwycięstwo` : `${run.scenario.title}: porażka`}</Ribbon>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 19, lineHeight: 1.45 }}>
          {(won ? run.scenario.win : run.scenario.lose).map((p, i) => <p key={i} style={{ margin: 0 }}>{p}</p>)}
          {won && !next && run.campaign.ending.map((p, i) => <p key={`e${i}`} style={{ margin: 0, fontWeight: 700 }}>{p}</p>)}
        </div>
        {carried.length > 0 && (
          <div className="well" data-campaign-carry style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 6, fontSize: 15 }}>
            <b>{carried.length > 1 ? 'Bohaterowie zabierają ze sobą' : 'Bohater zabiera ze sobą'}</b>
            {carried.map(([id, start]) => (
              <div key={id} className="campaign-hero">
                <img src={asset(`cards/portraits/${id}.jpg`)} alt="" />
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <b>{`${UNITS[id]?.name ?? id} · poziom ${levelOfXp(start.xp ?? 0)}`}</b>
                  {heroLines(run.campaign, start).map((l) => <span key={l}>{l}</span>)}
                </span>
              </div>
            ))}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn plate parch" data-campaign-menu style={{ padding: '6px 20px' }} onClick={onMenu}>Do menu</button>
          <button className="btn plate parch" data-campaign-again style={{ padding: '6px 20px' }} onClick={() => again(run.scenario)}>Zagraj jeszcze raz</button>
          {next && <button className="btn prim btn-big" data-enter data-campaign-next onClick={() => again(next)}>Następny scenariusz →</button>}
        </div>
      </Frame>
    </div>
  );
}
