// The story campaigns in the menu: a button for each faction's campaign (its crest and name), then the campaign in two columns: its scenarios on the
// left, on the right its picture and story or, once a scenario is picked, the orders for that scenario (story, goal, enemy, the hero and what it brings).

import { Fragment, useEffect, useState } from 'react';
import { CAMPAIGN_LEVELS, CAMPAIGNS, campaignOpen, campaignWon, carryFrom, chapterOf, choiceBefore, FINALES, heroStartFor, leadOf, nextScenario, scenarioOf, scenarioSetup, tuneOf, type Campaign, type Scenario, type ScenarioChoice, type StorySlide } from '../engine/campaign';
import { epilogueSlides } from '../engine/epilogue';
import { FACTION_NAMES, MAP_SIZE_NAMES, UNITS, type FactionId } from '../engine/data';
import { PACK_IDS } from '../engine/factions';
import { GROWTH, SKILL_NAMES } from '../engine/growth';
import { SPELLS } from '../engine/magic';
import { OBJECTIVES } from '../engine/objectives';
import { TIERS } from '../engine/presets';
import { ARTIFACT_BY_ID } from '../engine/sites';
import type { GameState, HeroStart, SetupOptions } from '../engine/types';
import { scenarioScore } from '../engine/campaignScore';
import { currentUser, fetchCampaignHall, savedToken, type CampaignHallRow } from '../online/api';
import { asset, Frame, landPicture, Ribbon, GameButton } from './common';
import { burdenBefore, carryBefore, cleanName, hallOf, isFinished, isOpen, NAME_MAX, NAME_MIN, readChoices, readDone, readLevel, readScores, readSignature, rename, resetProgress, saveChoice, saveLevel, type HallEntry } from './campaignProgress';
import { LEVEL_ANIMAL, LevelIcon } from './LevelIcons';
import { ScenarioMap } from './ScenarioPicker';
import { chip, openFactions } from './setupShared';
import { SlideShow, type Slide } from './SlideShow';
import { viewHeight } from './uiScale';

/** The animal of each campaign difficulty, as on the difficulty buttons of the new-game wizard. */

const newSeed = () => Math.floor(Math.random() * 1e6);

/** The slides with a picture of their own: public/assets/ui/kampanie/<campaign id>-<opening | closing | scenario id>.webp. Add the name here with the file. */
const SLIDE_ART = new Set<string>([
  ...['korzenie-switu', 'glod-popiolu', 'wielka-wedrowka', 'ostatnia-kuznia', 'piesn-glebin', 'ostatnia-warta', 'skradzione-serce', 'zagadka-bez-odpowiedzi', 'szept-grzybni', 'dlug-poslancow'].flatMap((id) => [`${id}-opening`, `${id}-closing`]),
  // The finale: a turning point in each campaign as well, and the ten slides of the epilogue.
  ...Object.entries({ 'szare-lato': 'ktory-sie-najadl', 'nieotwarty-list': 'ostatnia-kropla', 'piesn-kamieni': 'cala-piesn', 'wielkie-scalenie': 'bunt-uczciwych', 'ostatni-zjazd': 'ktorzy-nie-przyszli' }).flatMap(([id, turn]) => [`${id}-opening`, `${id}-${turn}`, `${id}-closing`]),
  ...['pekniecie', 'gaje', 'pola', 'step-i-morze', 'gora-i-lodowiec', 'oazy', 'pod-ziemia', 'kompania', 'dwa-smoki', 'nasiono'].map((id) => `ostatni-zjazd-epilog-${id}`),
]);

/** The campaign's picture in the menu and on its screen: its opening slide, or the land of its faction until that is painted. */
const campaignPicture = (c: Campaign): string => (SLIDE_ART.has(`${c.id}-opening`) ? `ui/kampanie/${c.id}-opening.webp` : landPicture(c.faction));

/** A slide of a campaign for the screen; until its picture is painted it shows the land of the faction (docs/BACKLOG.md 2a). */
function slideOf(campaign: Campaign, slide: StorySlide, place: string, land: FactionId = campaign.faction): Slide {
  const id = `${campaign.id}-${place}`;
  return { ...slide, id, ...(SLIDE_ART.has(id) ? { art: `ui/kampanie/${id}.webp` } : {}), stand: [landPicture(land)], pan: ['scale(1.02)', 'scale(1.12)'], focus: 'center 40%' };
}

/** The slides told before a scenario: the campaign's opening before the first one, a turning point where the story has it. */
const slidesBefore = (campaign: Campaign, scenario: Scenario): Slide[] => [
  ...(campaign.scenarios[0] === scenario ? [slideOf(campaign, campaign.opening, 'opening')] : []),
  ...(scenario.slide ? [slideOf(campaign, scenario.slide, scenario.id, leadOf(campaign, scenario))] : []),
];

/** The slides after the last scenario of a campaign; the last campaign of the story goes on with the epilogue, told by the player's choices. */
const slidesAfter = (campaign: Campaign): Slide[] => [
  slideOf(campaign, campaign.closing, 'closing'),
  ...(campaign.finale === FINALES ? epilogueSlides(readChoices).map((s) => slideOf(campaign, s, `epilog-${s.id}`, s.land)) : []),
];

/** The campaigns the menu shows: those of the factions a player may pick, and the finale once every faction is in the game. */
const shownCampaigns = (): Campaign[] => {
  const open = openFactions();
  return CAMPAIGNS.filter((c) => (c.finale ? PACK_IDS.every((id) => open.includes(id)) : open.includes(c.faction)));
};

/** The level a hero reaches with this much experience (once every offered skill is chosen). */
const levelOfXp = (xp: number) => 1 + GROWTH.thresholds.filter((t) => xp >= t).length;

/** What a hero brings, in words: its level, skills, worn artifacts and spells. */
function heroLines(faction: FactionId, start: HeroStart): string[] {
  const out: string[] = [];
  const skills = start.skills ?? [];
  if (skills.length) {
    const counts = new Map<string, number>();
    for (const s of skills) counts.set(s, (counts.get(s) ?? 0) + 1);
    out.push(`Umiejętności: ${[...counts].map(([s, n]) => `${SKILL_NAMES[faction][s as keyof (typeof SKILL_NAMES)['dawn']]}${n > 1 ? ` ${'I'.repeat(n)}` : ''}`).join(', ')}`);
  }
  const gear = Object.values(start.gear ?? {}).filter((id): id is string => Boolean(id && ARTIFACT_BY_ID[id]));
  if (gear.length) out.push(`Artefakty: ${gear.map((id) => ARTIFACT_BY_ID[id].name).join(', ')}`);
  const spells = (start.spells ?? []).filter((s) => SPELLS[s]);
  if (spells.length) out.push(`Czary: ${spells.map((s) => SPELLS[s].name).join(', ')}`);
  return out;
}

export function CampaignScreen({ onStart, onBack, onNovel }: { onStart: (setup: SetupOptions) => void; onBack: () => void; onNovel?: () => void }) {
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  return campaign ? <CampaignView campaign={campaign} onStart={onStart} onBack={() => setCampaign(null)} /> : <CampaignPicks onPick={setCampaign} onBack={onBack} onNovel={onNovel} />;
}

/** The first page: one button for each faction's campaign. */
function CampaignPicks({ onPick, onBack, onNovel }: { onPick: (c: Campaign) => void; onBack: () => void; onNovel?: () => void }) {
  return (
    <div data-campaigns>
      <Frame crest style={{ width: 'min(1100px, calc(96 * var(--vw)))' }} innerClass="slate scroll" innerStyle={{ padding: '18px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Ribbon style={{ width: 'min(520px, calc(90 * var(--vw)))', alignSelf: 'center' }}>Wybierz kampanię</Ribbon>
        <div style={{ textAlign: 'center', fontSize: 16, color: 'var(--muted)' }}>Każda frakcja ma własną kampanię: osiem scenariuszy na ręcznie rysowanych mapach. Bohaterowie zachowują doświadczenie, umiejętności, artefakty i czary między scenariuszami.</div>
        {[false, true].filter((finale) => shownCampaigns().some((c) => Boolean(c.finale) === finale)).map((finale) => (
        <Fragment key={String(finale)}>
        {finale && <div className="campaign-orders-head" style={{ textAlign: 'center' }}>Finał historii: pięć kampanii, które prowadzą bohaterowie wszystkich frakcji</div>}
        <div className="campaign-picks" data-finale={finale || undefined}>
          {shownCampaigns().filter((c) => Boolean(c.finale) === finale).map((c) => {
            const done = readDone(c.id).filter((id) => c.scenarios.some((s) => s.id === id)).length;
            const open = campaignOpen(c, isFinished);
            return (
              <button key={c.id} className="campaign-pick" data-campaign={c.id} disabled={!open} title={open ? undefined : c.finale === 1 ? 'Ukończ kampanie wszystkich frakcji, żeby poznać dalszy ciąg.' : 'Ukończ poprzednią kampanię finałową.'} onClick={() => onPick(c)} style={{ backgroundImage: `linear-gradient(rgba(10,14,12,0.35), rgba(10,14,12,0.85)), url(${asset(campaignPicture(c))})` }}>
                <img src={asset(`cards/crests/${c.faction}.png`)} alt="" className="campaign-pick-crest" />
                <span className="campaign-pick-faction">{c.finale ? `Finał: część ${c.finale} z ${FINALES}` : FACTION_NAMES[c.faction]}</span>
                <b className="campaign-pick-name">{c.name}</b>
                <span className="campaign-pick-percent" data-campaign-percent>{`${Math.round((done / c.scenarios.length) * 100)}%`}</span>
                {done === c.scenarios.length && <span className="campaign-pick-progress">Ukończona</span>}
              </button>
            );
          })}
        </div>
        </Fragment>
        ))}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn plate parch wizard-nav" onClick={onBack}>← Wstecz</button>
          {onNovel && <button className="btn plate parch wizard-nav" onClick={onNovel}>Powieść</button>}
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
  const [name, setName] = useState(() => readSignature(campaign.id)?.name ?? '');
  const signed = cleanName(name).length >= NAME_MIN;
  // A player logged in to the online game gets the nick suggested, until a name is written.
  useEffect(() => {
    if (name || !savedToken()) return;
    let live = true;
    currentUser().then((u) => live && u && setName((n) => n || u.nick)).catch(() => undefined);
    return () => void (live = false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const changeName = (v: string) => {
    setName(v.slice(0, NAME_MAX));
    if (cleanName(v).length >= NAME_MIN) rename(campaign.id, v);
  };
  const scores = readScores(campaign.id);
  const finished = campaign.scenarios.every((s) => done.includes(s.id));
  // The slides told before a scenario start its game when they end.
  const [telling, setTelling] = useState<Scenario | 'closing' | null>(null);
  const go = (s: Scenario) => onStart(scenarioSetup(campaign, s, newSeed(), carryBefore(campaign, s), level, cleanName(name), burdenBefore(campaign, s)));
  const pick = (s: Scenario) => {
    setPicked(s);
    // The orders open where the player looks: when the story's column is out of sight (a phone, a long list), the page goes to it.
    requestAnimationFrame(() => {
      const side = document.querySelector('.campaign-side');
      const top = side?.getBoundingClientRect().top ?? 0;
      if (side?.scrollIntoView && (top < -20 || top > viewHeight() * 0.5)) side.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };
  return (
    <div data-campaign={campaign.id}>
      {telling && <SlideShow label={campaign.name} slides={telling === 'closing' ? slidesAfter(campaign) : slidesBefore(campaign, telling)} onClose={() => (telling === 'closing' ? setTelling(null) : go(telling))} />}
      <Frame crest style={{ width: 'min(1180px, calc(97 * var(--vw)))' }} innerClass="slate scroll" innerStyle={{ padding: '16px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <img src={asset(`cards/crests/${campaign.faction}.png`)} alt={FACTION_NAMES[campaign.faction]} style={{ height: 54, width: 'auto' }} />
          <Ribbon side={campaign.faction} style={{ width: 'min(520px, calc(80 * var(--vw)))' }}>{campaign.name}</Ribbon>
        </div>
        <div className="campaign-cols">
          <div className="campaign-list">
            <div className="campaign-list-head">Twoje imię</div>
            <label className="campaign-name" title="Imię, którym podpisujesz to przejście kampanii: stoi przy stole i na tablicy sławy.">
              <input value={name} maxLength={NAME_MAX} placeholder="Wpisz imię" data-campaign-name onChange={(e) => changeName(e.target.value)} />
              {!signed && <span className="campaign-name-hint">Podpisz się, żeby wyruszyć.</span>}
            </label>
            <div className="campaign-list-head">Trudność</div>
            <div className="campaign-level" title="Sielanka to słabszy komputer, Wyzwanie mocniejszy. Zmiana działa od następnego scenariusza.">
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
                    <b style={{ fontSize: 18 }}>
                      {campaign.finale && <img src={asset(`cards/crests/${leadOf(campaign, s)}.png`)} alt="" title={FACTION_NAMES[leadOf(campaign, s)]} style={{ height: 20, width: 'auto', verticalAlign: '-3px', marginRight: 6 }} />}
                      {s.title}
                    </b>
                    <span style={{ fontSize: 14, opacity: 0.85 }}>{s.tagline}</span>
                  </span>
                  <span className="campaign-scenario-state">{won ? (scores[s.id] != null ? `${scores[s.id]} pkt` : 'Ukończony') : open ? 'Do zagrania' : 'Zablokowany'}</span>
                </button>
              );
            })}
          </div>
          <div className="campaign-side well">
            {picked ? <Orders key={picked.id} campaign={campaign} scenario={picked} signed={signed} onAbout={() => setPicked(null)} onGo={() => (slidesBefore(campaign, picked).length ? setTelling(picked) : go(picked))} /> : (
              <div className="campaign-about" data-campaign-about>
                <img src={asset(campaignPicture(campaign))} alt="" className="campaign-art" />
                <div className="campaign-tagline">{campaign.tagline}</div>
                {campaign.description.map((p, i) => <p key={i}>{p}</p>)}
                {finished && <p data-campaign-ending><b>Koniec kampanii.</b> {campaign.ending.join(' ')}</p>}
                {finished && <button className="btn plate parch" data-campaign-again style={{ alignSelf: 'flex-start', padding: '6px 16px' }} onClick={() => setTelling('closing')}>{campaign.finale === FINALES ? 'Zakończenie i epilog' : 'Zakończenie'}</button>}
                <p style={{ color: 'var(--muted)', fontStyle: 'italic' }}>Wybierz scenariusz po lewej, żeby zobaczyć rozkazy.</p>
                <HallOfFame campaign={campaign} />
              </div>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn plate parch wizard-nav" onClick={onBack}>← Kampanie</button>
          {done.length > 0 && <button className="btn plate parch" data-campaign-reset style={{ padding: '6px 16px' }} onClick={() => { resetProgress(campaign.id); setDone([]); setPicked(null); setName(''); }}>Zacznij kampanię od nowa</button>}
        </div>
      </Frame>
    </div>
  );
}

/** The orders of a scenario: the story told before it, the goal, the level, the map, the enemy and the hero with what it brings. */
function Orders({ campaign, scenario, signed, onAbout, onGo }: { campaign: Campaign; scenario: Scenario; signed: boolean; onAbout: () => void; onGo: () => void }) {
  const at = campaign.scenarios.indexOf(scenario) + 1;
  const start = heroStartFor(campaign, scenario, carryBefore(campaign, scenario)[scenario.hero]);
  const { cap } = chapterOf(campaign, scenario);
  // A choice left open (a scenario won before the choices came, or a window closed too early) is made here, before the game.
  const [picks, setPicks] = useState(() => readChoices(campaign.id));
  const [pending] = useState(() => { const b = choiceBefore(campaign, scenario); return b && readChoices(campaign.id)[b.scenario] === undefined ? b : null; });
  const undecided = Boolean(pending && picks[pending.scenario] === undefined);
  const burden = burdenBefore(campaign, scenario);
  const enemy = tuneOf(campaign, scenario, burden).enemyXp;
  const level = levelOfXp(start.xp ?? 0);
  const missing = level - 1 > (start.skills?.length ?? 0);
  const fresh = !start.xp && !start.skills?.length;
  const goal = OBJECTIVES[scenario.objective];
  return (
    <div className="campaign-orders" data-scenario-orders={scenario.id}>
      <div className="campaign-chapter">{`Rozdział ${at} z ${campaign.scenarios.length}`}</div>
      <div className="scenario-title">{scenario.title}</div>
      <ScenarioMap mapId={scenario.map.id} objective={scenario.objective} sides={{ mine: leadOf(campaign, scenario), enemy: scenario.enemy, mineIs: scenario.second ? 'H' : 'D' }} />
      {pending && <Choice choice={pending.choice} picked={picks[pending.scenario]} onPick={(o) => { saveChoice(campaign.id, pending.scenario, o); setPicks(readChoices(campaign.id)); }} />}
      <div className="campaign-told">
        <Speaker unitId={scenario.speaker ?? scenario.hero} />
        <div data-scenario-intro style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 }}>
          {scenario.intro.map((p, i) => <p key={i} className="campaign-intro">{p}</p>)}
        </div>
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
            {burden < 0 && <span>Idą z tobą ci, którym kiedyś pomogłeś.</span>}
            {fresh ? <span>{at === 1 ? 'Bohater zaczyna od poziomu 1.' : 'Pierwszy raz w kampanii: zaczyna od nowa.'}</span> : null}
            {heroLines(leadOf(campaign, scenario), start).map((l) => <span key={l}>{l}</span>)}
            {missing && <span style={{ fontStyle: 'italic' }}>Brakujące umiejętności wybierzesz na początku gry.</span>}
          </span>
        </dd>
      </dl>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
        <button className="btn plate parch" style={{ padding: '6px 16px' }} onClick={onAbout}>← O kampanii</button>
        <GameButton kind="main" icon="ruch" data-enter data-scenario-start disabled={!signed || undecided} title={!signed ? 'Najpierw wpisz swoje imię (po lewej).' : undecided ? 'Najpierw podejmij decyzję.' : undefined} onClick={onGo}>Wyrusz</GameButton>
      </div>
    </div>
  );
}

/** The portrait of whoever the story follows, by its text. */
function Speaker({ unitId }: { unitId: string }) {
  return (
    <figure className="campaign-speaker" data-speaker={unitId}>
      <img src={asset(`cards/portraits/${unitId}.jpg`)} alt="" />
      <figcaption>{UNITS[unitId].name}</figcaption>
    </figure>
  );
}

/** A decision of the story: two ways out, what they cost, and what happened after the one taken. It can be changed until the next scenario starts. */
function Choice({ choice, picked, onPick }: { choice: ScenarioChoice; picked: number | undefined; onPick: (option: number) => void }) {
  return (
    <div className="well campaign-choice" data-campaign-choice={picked ?? 'open'}>
      <b>Twoja decyzja</b>
      <p>{choice.text}</p>
      <div className="campaign-choice-options">
        {choice.options.map((o, i) => (
          <button key={o.label} className="campaign-scenario" data-choice-option={i} aria-pressed={picked === i} onClick={() => onPick(i)}>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <b style={{ fontSize: 17 }}>{o.label}</b>
              {o.cost ? <span style={{ fontSize: 14, opacity: 0.85 }}>W następnym scenariuszu bohater wroga zacznie z większym doświadczeniem.</span> : null}
            </span>
          </button>
        ))}
      </div>
      {picked !== undefined && <p data-choice-after style={{ fontStyle: 'italic' }}>{choice.options[picked].after}</p>}
    </div>
  );
}

/** The end of a game of the campaign: the story of the win or the loss, what the heroes take along, and the way on. */
export function CampaignOver({ state, rankingNote, onStart, onMenu }: { state: GameState; rankingNote?: string | null; onStart: (setup: SetupOptions) => void; onMenu: () => void }) {
  const run = scenarioOf(state.setup)!;
  const won = campaignWon(state);
  const next = won ? nextScenario(run.campaign, run.scenario) : null;
  const name = state.setup.seats.find((s) => s.controller === 'human')?.name;
  const go = (s: Scenario) => onStart(scenarioSetup(run.campaign, s, newSeed(), carryBefore(run.campaign, s), readLevel(), name, burdenBefore(run.campaign, s)));
  const choice = won ? run.scenario.choice : undefined;
  const [picked, setPicked] = useState(() => readChoices(run.campaign.id)[run.scenario.id]);
  const undecided = Boolean(choice && picked === undefined);
  // The slides on the way: the turning point before the next scenario, or the end of the campaign.
  const [telling, setTelling] = useState<Scenario | 'closing' | null>(null);
  const score = scenarioScore(state);
  const total = Object.values(readScores(run.campaign.id)).reduce((a, b) => a + b, 0);
  const carried = won ? Object.entries(carryFrom(state, run.campaign)) : [];
  return (
    <div data-campaign-over={won ? 'won' : 'lost'}>
      {telling && (
        <SlideShow
          label={run.campaign.name}
          slides={telling === 'closing' ? slidesAfter(run.campaign) : slidesBefore(run.campaign, telling)}
          onClose={() => { setTelling(null); if (telling !== 'closing') go(telling); }}
        />
      )}
      <Frame crest style={{ width: 'min(760px, calc(94 * var(--vw)))' }} innerStyle={{ padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <Ribbon side={leadOf(run.campaign, run.scenario)} style={{ width: 'min(480px, calc(88 * var(--vw)))', alignSelf: 'center' }}>{won ? `${run.scenario.title}: zwycięstwo` : `${run.scenario.title}: porażka`}</Ribbon>
        <div className="campaign-told">
          <Speaker unitId={run.scenario.speaker ?? run.scenario.hero} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 19, lineHeight: 1.45, minWidth: 0 }}>
            {(won ? run.scenario.win : run.scenario.lose).map((p, i) => <p key={i} style={{ margin: 0 }}>{p}</p>)}
          </div>
        </div>
        {choice && <Choice choice={choice} picked={picked} onPick={(o) => { saveChoice(run.campaign.id, run.scenario.id, o); setPicked(o); }} />}
        {score && (
          <div className="well campaign-score" data-campaign-score={score.total}>
            <b>Punkty za scenariusz</b>
            <span>{`Zwycięstwo ${score.win} · Szybkość ${score.speed} · Bohater ${score.hero} · Armia ${score.army}`}{score.factor !== 1 ? ` · trudność ×${String(score.factor).replace('.', ',')}` : ''}</span>
            <b className="campaign-score-total">{`${score.total} pkt`}</b>
            <span>{`Kampania razem: ${total} pkt (liczy się najlepszy wynik każdego scenariusza).`}</span>
            {rankingNote && <span style={{ color: '#F3D27A' }}>{rankingNote}</span>}
          </div>
        )}
        {carried.length > 0 && (
          <div className="well" data-campaign-carry style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 6, fontSize: 15 }}>
            <b>{carried.length > 1 ? 'Bohaterowie zabierają ze sobą' : 'Bohater zabiera ze sobą'}</b>
            {carried.map(([id, start]) => (
              <div key={id} className="campaign-hero">
                <img src={asset(`cards/portraits/${id}.jpg`)} alt="" />
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <b>{`${UNITS[id]?.name ?? id} · poziom ${levelOfXp(start.xp ?? 0)}`}</b>
                  {heroLines(leadOf(run.campaign, run.scenario), start).map((l) => <span key={l}>{l}</span>)}
                </span>
              </div>
            ))}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn plate parch" data-campaign-menu style={{ padding: '6px 20px' }} onClick={onMenu}>Do menu</button>
          <button className="btn plate parch" data-campaign-again style={{ padding: '6px 20px' }} onClick={() => go(run.scenario)}>Zagraj jeszcze raz</button>
          {next && <button className="btn prim btn-big" data-enter data-campaign-next disabled={undecided} title={undecided ? 'Najpierw podejmij decyzję.' : undefined} onClick={() => (slidesBefore(run.campaign, next).length ? setTelling(next) : go(next))}>Następny scenariusz →</button>}
          {won && !next && <button className="btn prim btn-big" data-enter data-campaign-closing disabled={undecided} title={undecided ? 'Najpierw podejmij decyzję.' : undefined} onClick={() => setTelling('closing')}>Zakończenie →</button>}
        </div>
      </Frame>
    </div>
  );
}

/** The hall of fame of a campaign: the runs kept in this browser and, when the game server answers, every player's best. */
function HallOfFame({ campaign }: { campaign: Campaign }) {
  const local = hallOf(campaign.id).slice(0, 10);
  const mine = readSignature(campaign.id)?.run;
  const [online, setOnline] = useState<{ top: CampaignHallRow[]; me: CampaignHallRow | null } | null>(null);
  useEffect(() => {
    let live = true;
    fetchCampaignHall(campaign.id).then((h) => live && setOnline(h)).catch(() => undefined);
    return () => void (live = false);
  }, [campaign.id]);
  const row = (key: string, place: number, name: string, won: number, points: number, on = false) => (
    <tr key={key} className={on ? 'on' : ''}>
      <td>{place}.</td>
      <td className="hall-name">{name}</td>
      <td>{`${won}/${campaign.scenarios.length}`}</td>
      <td><b>{points}</b></td>
    </tr>
  );
  const onlineRows = online ? [...online.top, ...(online.me && !online.top.some((r) => r.place === online.me!.place) ? [online.me] : [])] : [];
  return (
    <div className="campaign-hall" data-campaign-hall>
      <div className="campaign-orders-head">Tablica sławy</div>
      <div className="campaign-hall-cols">
        <div>
          <div className="campaign-hall-head">Na tym urządzeniu</div>
          {local.length ? (
            <table><tbody>{local.map((e: HallEntry, i) => row(e.run, i + 1, e.name, e.won, e.points, e.run === mine))}</tbody></table>
          ) : <p className="campaign-hall-empty">Jeszcze nikt. Wygraj scenariusz, żeby się tu wpisać.</p>}
        </div>
        {online && (
          <div data-campaign-hall-online>
            <div className="campaign-hall-head">Wszyscy gracze (online)</div>
            {onlineRows.length ? (
              <table><tbody>{onlineRows.map((r) => row(`o${r.place}`, r.place, r.nick, r.won, r.points, r === online.me))}</tbody></table>
            ) : <p className="campaign-hall-empty">Jeszcze nikt. Zaloguj się, a wygrane scenariusze trafią też tutaj.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
