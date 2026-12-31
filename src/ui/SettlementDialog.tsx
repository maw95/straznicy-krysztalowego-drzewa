// The settlement window (level 3 "Osada"): a landscape of the faction with the buildings of the settlement as clickable cards, and under it
// the service of the chosen building: recruitment (barracks), artifacts for gold (market), healing the fallen (hospital), the treasury. Actions go to
// the engine (kingdom.ts); the window only asks and shows what the engine allows.

import { raceOf } from '../engine/teams';
import { cloneElement, useEffect, useRef, useState, type ReactNode } from 'react';
import { UNITS, type FactionId, type TeamId } from '../engine/data';
import { artifactBill, shoppersOf, fenceSellPrice, BUILDING_NAMES, BUILDING_TEXTS, buildingNames, buildingTexts, buildBlock, buildCost, buildingLevel, buildingsFor, canPay, forgeLevel, goldOf, hasUnit, healPrice, incomeOf, refugeHere, refugeTargets, RUNE_NAMES, RUNES, runeBlock, runesOf, KINGDOM, marketStock, mayRecruit, RECRUITS, recruitsOf, needsDwelling, dwellingOf, dwellingReady, DWELLING_COST, DWELLING_NAMES, DWELLING_TEXTS, resOf, spellPrice, type BuildingId } from '../engine/kingdom';
import { costText, ECONOMY, SIEGE, type Cost } from '../engine/economy';
import { ARTIFACT_BY_ID, packOf, RARITY_NAMES, ALL_SETS as SETS } from '../engine/sites';
import { ARCHETYPE_NAMES, archetypeOf, commanderOf, fallenOf, freeCommanders, heroLabel, mayRansom, ransomPrice, REALM } from '../engine/realm';
import { levelOf } from '../engine/growth';
import { FACTION_MECHANICS, mayBuildSpark, shardsOf, shardTotal, SPARK_NAMES, SPARK_TEXTS } from '../engine/empire';
import { MAGIC, manaOf, maxMana, SPELLS, teachableSpells, spellIconId, towerSchools } from '../engine/magic';
import { SCHOOL_NAMES } from '../engine/spellsElemental';
import { SpellSchoolIcon, SpellSchoolTag } from './spellSchool';
import { ShopperBar } from './ShopperBar';
import type { Action, GameState, HeroState } from '../engine/types';
import { asset, COMPACT_QUERY, Modal, Portrait, Ribbon, teamFaction, useMedia, GameButton } from './common';
import { CloseSeal } from './TreasureButton';
import { ArtifactMedal, ROMAN } from './growthUi';
import { StatIcon, StatText, RuleText } from './markers';
import { CostIcons, ResourceStrip } from './resources';
import { MarketExchange, MarketHead, MarketSale } from './MarketPanel';
import { details } from './details';
import { viewHeight } from './uiScale';

import { sfx } from './sfx';
import { BarracksScreen, UnitControl } from './BarracksScreen';
import { DWELLING_LORE } from '../content/dwellingLore';
import { UnitCard } from './UnitCard';
import { pointerArea, slotStyle, tallWallStyle, uniqueSlot, type TownSlot } from './townArt';
import { BuildingTree, COUNCIL, type ExtraNode } from './BuildingTree';

/** Whose picture a building of one faction has (level 6: Kapliczka, Szkółka, Krąg for the Przymierze; Jama, Szabrownia, Legowisko for the Horde). */
const UNIQUE_OWNER: Partial<Record<BuildingId, FactionId>> = { shrine: 'dawn', nursery: 'dawn', grove: 'dawn', bloodPit: 'horde', plunder: 'horde', wolfDen: 'horde', hoofStone: 'herds', pastures: 'herds', refuge: 'herds', tideTemple: 'tides', pearlBanks: 'tides', lighthouse: 'tides', shieldHall: 'clans', runeForge: 'clans', deepMine: 'clans', trapWorkshop: 'free', fence: 'free', smugglerTrails: 'free', barrow: 'undead', ossuary: 'undead', bellTower: 'undead', frostPalace: 'frost', crystalGrotto: 'frost', blizzardTower: 'frost', mirageHall: 'sands', caravanRoad: 'sands', sandGate: 'sands', myceliumHeart: 'swarm', mushroomGarden: 'swarm', tunnels: 'swarm' };
const buildingPicture = (land: FactionId, b: BuildingId, level: number) => {
  const own = UNIQUE_OWNER[b];
  if (own) return level === 0 ? `osady/${own}_plot.webp` : `osady/${own}_${b}1.webp`;
  return level === 0 ? `osady/${land}_plot.webp` : (b === 'treasury' ? `osady/${land}_treasury${Math.min(level, 2) === 2 ? 2 : ''}.webp` : `osady/${land}_${b}${b === 'tavern' || b === 'spark' ? 1 : Math.min(level, 2)}.webp`);
};

/** A framed plate with what a building (or a dwelling) is: picture, name, what it does, an optional card, the cost and the button. */
function DetailPlate({ id, picture, title, text, note, card, cost, action, lore, modal = false, blocked = false, trailing }: { id: string; picture?: string; title: string; text: string; note?: string; /** A story told beside the card in a window. */ lore?: string; card?: ReactNode; cost?: ReactNode; action?: ReactNode; modal?: boolean; blocked?: boolean; /** What sits at the right end of the frame (the treasury and the exit button of the tree page). */ trailing?: ReactNode }) {
  const body = (
    <>
      {picture && <img className="td-pic" src={asset(picture)} alt="" />}
      <div className="td-text">
        <div className="td-title">{title}</div>
        <div className="td-desc"><RuleText text={text} /></div>
        {note && <div className={`td-note ${blocked ? 'bad' : ''}`}><RuleText text={note} /></div>}
      </div>
      {card && <div className="td-card">{card}</div>}
      {(cost || action) && <div className="td-buy">{cost}{action}</div>}
    </>
  );
  // In a window: the name and what it does on top; below, side by side, the story, the card and what can be done.
  if (modal) {
    return (
      <div className="td-modal" data-tree-detail={id}>
        <div className="td-text">
          <div className="td-desc"><RuleText text={text} /></div>
          {note && <div className={`td-note ${blocked ? 'bad' : ''}`}><RuleText text={note} /></div>}
        </div>
        <div className="td-row">
          {lore && <p className="td-lore" data-lore>{lore}</p>}
          {card && <div className="td-card">{card}</div>}
          {(cost || action) && <div className="td-buy">{cost}{action}</div>}
        </div>
      </div>
    );
  }
  return (
    <div className="gf tree-detail" data-tree-detail={id}>
      <div className="gi slate tree-detail-in">{body}{trailing && <div className="td-trailing">{trailing}</div>}</div>
    </div>
  );
}

export function SettlementDialog({ state, settlementId, faction, onAction, onClose, startWith }: { state: GameState; settlementId: string; faction: TeamId; onAction: (a: Action) => void; onClose: () => void; /** A building whose window opens at once (the tavern for a fallen hero's ransom). */ startWith?: BuildingId }) {
  const compact = useMedia(COMPACT_QUERY);
  const s = state.kingdom!.settlements[settlementId];
  // A click on a building opens a page of this screen (the barracks, the Rada Osady with the tree of buildings) or a modal (everything else); Esc comes back to the landscape first.
  const [view, setView] = useState<'town' | 'tree' | 'barracks'>('town');
  const [modal, setModal] = useState<string | null>(startWith ?? null);
  const [hover, setHover] = useState<string | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  /** The building that has just gone up: it rises into the landscape (`rising` in the style). */
  const [fresh, setFresh] = useState<string | null>(null);
  // What stands here, worked out from the state (so a refused action changes nothing and a server's answer works the same).
  const built: Record<string, number> = { ...(s.buildings as Record<string, number> | undefined) };
  for (const tier of [2, 3, 4, 5, 6]) if (state.rules.empire) built[`dwelling-${tier}`] = dwellingOf(state, faction, tier) ? 1 : 0;
  const before = useRef(built);
  const builtKey = JSON.stringify(built);
  useEffect(() => {
    const grown = Object.keys(built).find((b) => b !== 'spark' && (built[b] ?? 0) > (before.current[b] ?? 0));
    before.current = built;
    if (!grown) return;
    setView('town');
    setModal(null);
    setPick(null);
    setFresh(grown);
    const chime = window.setTimeout(() => sfx.play('level_up'), 1100);
    // A dwelling is no unit yet: its window, with the recruit button, opens by itself.
    const next = window.setTimeout(() => {
      setFresh(null);
      if (grown.startsWith('dwelling-')) setModal(grown);
    }, 2300);
    return () => {
      window.clearTimeout(chime);
      window.clearTimeout(next);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [builtKey]);
  useEffect(() => {
    if (view === 'town') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setView('town'); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [view]);
  const gold = goldOf(state, faction);
  const own = s.land === faction;
  /** The race whose land the settlement stands on (the pictures and the building names are the race's). */
  const landRace = raceOf(state, s.land);
  const fs = state.factions[faction];
  const buyer = Object.values(state.heroes).find((h) => h.id === state.turnOrder[state.turnIndex] && h.faction === faction);
  /** The hero that learns and trades here: the active one, unless the player picks their other hero. */
  const [shopperId, setShopperId] = useState<string | null>(null);
  const shoppers = buyer ? shoppersOf(state, buyer) : [];
  const shopper = shoppers.find((h) => h.id === shopperId) ?? buyer;
  /** For the actions: the hero is named only when it is not the active one. */
  const forHero = shopper && shopper.id !== buyer?.id ? { heroId: shopper.id } : {};
  const packNote = (h: HeroState) => <span title="Artefakty w plecaku">{`w plecaku: ${packOf(h).length}`}</span>;
  const price = (b: BuildingId) => buildCost(state, s, b);
  const ORDER = buildingsFor(state, faction);
  const act = (a: Action) => {
    // Purchases ring: a building goes up with hammering, everything else with coins.
    // The Iskra has its own fanfare (played from the log, App.tsx); a commander is hired over a mug.
    if (a.type === 'kingdomBuild' && a.building === 'spark') return onAction(a);
    sfx.play(a.type === 'kingdomForgeRune' ? 'clans_runeForge' : a.type === 'kingdomBuild' || a.type === 'kingdomDwelling' ? 'build' : a.type === 'kingdomHire' || a.type === 'kingdomRansom' ? 'tavern_hire' : 'coins_buy');
    onAction(a);
  };
  const buildButton = (b: BuildingId) => {
    const cost = price(b);
    const level = buildingLevel(s, b);
    if (cost === null) return <b style={{ color: '#2E7A32' }}>Gotowe</b>;
    const parentBlock = buildBlock(s, b);
    const blocked = (b === 'barracks' && !own) || Boolean(parentBlock);
    const poor = !canPay(state, faction, cost);
    return (
      <button className="btn prim" disabled={poor || blocked} title={parentBlock ? parentBlock : blocked ? 'Koszary buduje się tylko w osadzie własnej frakcji.' : poor ? `Za mało: potrzeba ${costText(cost)}.` : undefined} data-build={b} onClick={() => act({ type: 'kingdomBuild', settlementId: s.id, building: b })} style={{ padding: '4px 16px', fontSize: 17 }}>
        {level === 0 ? 'Zbuduj' : 'Rozbuduj'}: {buildingNames(state, b)[level]} <CostIcons cost={cost} size={16} light />
      </button>
    );
  };

  const res = resOf(state, faction);
  // Level 4: the market's exchange of gold and resources (MarketPanel.tsx); it needs a market.
  const trade = state.kingdom!.res && buildingLevel(s, 'market') > 0 ? (
    <>
      <MarketHead>Wymiana surowców</MarketHead>
      <MarketExchange state={state} s={s} faction={faction} act={act} />
    </>
  ) : null;

  // Level 4: the garrison. The hero standing in the settlement leaves supports to guard it or takes them back (the slots in the bottom bar).
  const garrison = s.garrison ?? [];
  const heroHere = Boolean(buyer?.alive && buyer.pos === s.at);
  const garrisonRule = `Garnizon broni osady pod nieobecność bohatera: wróg musi go pokonać, żeby ją zająć, a w bitwie dowodzi nim właściciel osady. Maksymalnie ${SIEGE.garrisonMax} jednostki. Zostawiasz je i zabierasz, stojąc w osadzie${heroHere ? '' : ' (teraz nie stoi tu bohater, którego jest tura)'}.`;
  const garrisonPanel = state.rules.economy ? (
    <div className="sb-garrison" data-garrison title={garrisonRule}>
      <div className="sb-label"><img src={asset('ikony/frakcje/garnizon.webp')} alt="" width={26} height={26} />Garnizon ({garrison.length}/{SIEGE.garrisonMax})</div>
      <div className="sb-slots" data-garrison-slots>
        {Array.from({ length: SIEGE.garrisonMax }, (_, i) => garrison[i] ? (
          <button key={i} className="sb-slot full" data-garrison-out={garrison[i]} disabled={!heroHere} title={`${UNITS[garrison[i]].name}${heroHere ? ': zabierz do drużyny' : ''}`} onClick={() => onAction({ type: 'kingdomGarrison', settlementId: s.id, unitId: garrison[i], dir: 'out' })}>
            <Portrait unitId={garrison[i]} size={44} />
          </button>
        ) : <div key={i} className="sb-slot" title="Puste miejsce garnizonu"><span>+</span></div>)}
      </div>
      {heroHere && garrison.length < SIEGE.garrisonMax && fs.supportsAlive.length > 0 && (
        <div className="sb-team"><span className="sb-sub">w drużynie, kliknij by zostawić:</span>
          {fs.supportsAlive.map((id) => (
            <button key={id} className="sb-slot small" data-garrison-in={id} title={`${UNITS[id].name}: zostaw w garnizonie`} onClick={() => onAction({ type: 'kingdomGarrison', settlementId: s.id, unitId: id, dir: 'in' })}>
              <Portrait unitId={id} size={32} />
            </button>
          ))}
        </div>
      )}
    </div>
  ) : null;

  const panel = (b: BuildingId) => {
    if (buildingLevel(s, b) === 0 && b !== 'spark') {
      return (
        <div data-panel={b} style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
          <div><RuleText text={buildingTexts(state, b)[0]} /></div>
          {buildButton(b)}
        </div>
      );
    }
    // Building and upgrading belong to the Rada Osady only: here the next level is just described.
    const upgrade = price(b) !== null ? (
      <div data-upgrade-hint style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span style={{ fontSize: 14, color: '#6B4A22' }}><RuleText text={buildingTexts(state, b)[1] ?? ''} /></span>
        <i style={{ fontSize: 14, color: '#8A5A3A' }}>Rozbudowa: w Radzie Osady.</i>
      </div>
    ) : null;
    if (b === 'barracks') {
      const mayHire = mayRecruit(s, faction);
      return (
        <div data-panel="barracks" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {!mayHire && <i>Ta osada należy do obcej frakcji: nie rekrutujesz tu jednostek.</i>}
          {recruitsOf(state, faction).map((r) => {
            const have = hasUnit(state, faction, r.id);
            const locked = r.tier >= 4 && s.buildings.barracks < 2;
            return (
              <div key={r.id} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Portrait unitId={r.id} size={44} />
                <div style={{ flex: 1 }}>
                  <b>{UNITS[r.id].name}</b> <span style={{ fontSize: 14, color: '#6B4A22' }}>poziom {r.tier}</span>
                  <div style={{ fontSize: 14 }}><StatIcon stat="Ż" /> {UNITS[r.id].hp} · <StatIcon stat="A" /> {UNITS[r.id].attack} · <StatIcon stat="S" /> {UNITS[r.id].speed}{state.rules.empire && <> · <span className="fancy-name">{UNITS[r.id].abilityName}</span></>}</div>
                </div>
                {have ? <b style={{ color: '#2E7A32' }}>{garrison.includes(r.id) || !(fs.supportsAlive.includes(r.id) || fs.supportsDead.includes(r.id)) ? 'W garnizonie' : 'W drużynie'}</b> : needsDwelling(state, r) && dwellingOf(state, faction, r.tier) === undefined ? (
                  <button className="btn prim b" disabled={!mayHire || locked || !canPay(state, faction, DWELLING_COST[r.tier - 2])} data-dwelling={r.id} title={locked ? 'Potrzebne rozbudowane koszary.' : 'Siedlisko jednej jednostki wyklucza drugą jednostkę tego poziomu do końca gry.'} onClick={() => act({ type: 'kingdomDwelling', settlementId: s.id, unitId: r.id })} style={{ padding: '3px 12px', fontSize: 15 }}>
                    <img src={asset(`ikony/siedliska/${r.id}.webp`)} alt="" width={30} height={30} style={{ verticalAlign: 'middle', marginRight: 6 }} />Zbuduj: {DWELLING_NAMES[r.id]} (<StatText text={costText(DWELLING_COST[r.tier - 2])} />)
                  </button>
                ) : !dwellingReady(state, faction, r) ? <i data-excluded={r.id} style={{ color: '#8A5A3A' }}>wykluczone: wybrano {DWELLING_NAMES[dwellingOf(state, faction, r.tier)!]}</i> : (
                  <GameButton kind="main" icon="helm" small disabled={!mayHire || locked || gold < r.cost || res.dust < (r.dust ?? 0)} data-recruit={r.id} title={locked ? 'Potrzebne rozbudowane koszary.' : undefined} onClick={() => act({ type: 'kingdomRecruit', settlementId: s.id, unitId: r.id })}>
                    Rekrutuj (<StatText text={costText({ gold: r.cost, ...(r.dust ? { dust: r.dust } : {}) })} />)
                  </GameButton>
                )}
              </div>
            );
          })}
          {upgrade}
        </div>
      );
    }
    if (b === 'market') {
      const stock = marketStock(state, s);
      return (
        <div data-panel="market" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {trade}
          {shopper && <ShopperBar label="Handluje" heroes={shoppers} picked={shopper} onPick={setShopperId} note={packNote} />}
          <MarketHead>Kupno artefaktów</MarketHead>
          {stock.length === 0 && <i>Wyprzedane do następnej oferty (co {KINGDOM.stockRounds} rundy).</i>}
          {stock.map((id) => {
            const art = ARTIFACT_BY_ID[id];
            const cost: Cost = shopper ? artifactBill(state, shopper, art) : { gold: KINGDOM.artifactPrice[art.rarity - 1] };
            return (
              <div key={id} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <ArtifactMedal art={art} size={46} />
                <div style={{ flex: 1, fontSize: 15, lineHeight: 1.25 }}>
                  <b className="fancy-name">{art.name}</b> <span className={`rarity r${art.rarity}`}>{RARITY_NAMES[art.rarity]}</span>{art.set && <span style={{ marginLeft: 6, color: '#7A4EA0' }}>zestaw: <span className="fancy-name">{SETS[art.set].name}</span></span>}
                  <div><RuleText text={art.text} /></div>
                </div>
                <button className="btn prim" disabled={!canPay(state, faction, cost)} data-buy={id} onClick={() => act({ type: 'kingdomBuyArtifact', settlementId: s.id, artifactId: id, ...forHero })} style={{ padding: '3px 14px', fontSize: 16 }}>
                  Kup (<StatText text={costText(cost)} />)
                </button>
              </div>
            );
          })}
          <MarketHead>{buildingLevel(s, 'fence') >= 1 ? 'Sprzedaż artefaktów (w Paserce, pełna cena)' : 'Sprzedaż artefaktów'}</MarketHead>
          <MarketSale s={s} buyer={shopper} act={(a) => act(a.type === 'kingdomSellArtifact' ? { ...a, ...forHero } : a)} />
          {upgrade}
        </div>
      );
    }
    if (b === 'forge') {
      const best = forgeLevel(state, faction);
      return (
        <div data-panel="forge" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <b style={{ color: '#2E7A32' }}><RuleText text={`Kuźnia pracuje: pomocnicy frakcji mają +${ECONOMY.forgeAttack} A${best >= 2 ? ` i +${ECONOMY.forgeHp} Ż` : ''}.`} /></b>
          <span style={{ fontSize: 14, color: '#6B4A22' }}>Liczy się najlepsza kuźnia frakcji; premie z kilku kuźni się nie sumują.</span>
          {upgrade}
        </div>
      );
    }
    if (b === 'spark') {
      const built = buildingLevel(s, 'spark') > 0;
      const ready = Boolean(buyer && mayBuildSpark(state, buyer));
      return (
        <div data-panel="spark" style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
          <b>{SPARK_NAMES[raceOf(state, faction)]}</b>
          <div><RuleText text={SPARK_TEXTS[raceOf(state, faction)]} /> {state.rules.objective === 'relic' ? 'W tej grze jego wzniesienie wygrywa.' : ''}</div>
          {built ? <b style={{ color: '#2E7A32' }}>Iskra płonie w tej osadzie.</b> : (
            <>
              <span style={{ fontSize: 14, color: '#6B4A22' }}>Cena: wszystkie Odłamki Pierwotnej Iskry (frakcja ma {shardsOf(state, faction)} z {shardTotal(state)}). Buduje bohater stojący w tej osadzie, który sam niesie wszystkie Odłamki{buyer ? ` (${heroLabel(buyer)} niesie ${buyer.shards ?? 0})` : ''}: przekaż je sobie wcześniej na mapie.</span>
              <button className="btn prim" data-build="spark" disabled={!ready || !buyer || buyer.pos !== s.at} title={!ready ? 'Jeden bohater musi nieść wszystkie Odłamki.' : buyer?.pos !== s.at ? 'Bohater musi stać w tej osadzie.' : undefined} onClick={() => act({ type: 'kingdomBuild', settlementId: s.id, building: 'spark' })} style={{ padding: '4px 16px', fontSize: 17 }}>
                Wznieś: {SPARK_NAMES[raceOf(state, faction)]}
              </button>
            </>
          )}
        </div>
      );
    }
    if (b === 'magic') {
      const teach = teachableSpells(state, s);
      const towerLevel = buildingLevel(s, 'magic');
      const learnWhy = (cost: Cost): string | undefined => (!buyer ? 'Czarów uczy się bohater w swojej turze.' : !canPay(state, faction, cost) ? 'Za mało surowców na ten czar.' : undefined);
      return (
        <div data-panel="magic" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {shopper ? <ShopperBar label="Uczy się" heroes={shoppers} picked={shopper} onPick={setShopperId} note={(h) => <><span className="shopper-mana" title={`Mana, wraca po ${MAGIC.regen} na rundę`}><img src={asset('ikony/mapa/mana.webp')} alt="mana" width={16} height={16} /><b data-mana>{manaOf(h)}</b> / {maxMana(h)}</span><span>{`czary: ${h.spells?.length ?? 0}`}</span></>} /> : <i>Czarów uczy się bohater w swojej turze.</i>}
          {state.rules.experimental && <div data-tower-schools className="tower-schools"><span className="mx-label">Szkoły wieży</span>{towerSchools(state, s.id).map((x) => <span key={x} className={`spell-school ${x}`}><SpellSchoolIcon school={x} size={20} /><span>{SCHOOL_NAMES[x]}</span></span>)}<span>i czary ogólne</span></div>}
          {[...new Set(teach.map((id) => SPELLS[id].circle))].sort((a, b) => a - b).map((circle) => (
            <div key={circle} className="tower-circle" data-tower-circle={circle}>
              <div className="market-head"><span>{`Krąg ${ROMAN[circle]}`}</span><CostIcons cost={spellPrice(teach.find((id) => SPELLS[id].circle === circle)!)} have={{ gold, res }} size={20} /></div>
              {teach.filter((id) => SPELLS[id].circle === circle).map((id) => {
                const known = Boolean(shopper?.spells?.includes(id));
                const cost = spellPrice(id);
                return (
                  <div key={id} className={`tower-spell${known ? ' known' : ''}`} data-tower-spell={id}>
                    <img src={asset(`ikony/czary/${spellIconId(id)}.webp`)} alt="" width={50} height={50} />
                    <div className="tower-spell-text">
                      <b className="fancy-name">{SPELLS[id].name}</b> {state.rules.experimental && <SpellSchoolTag spell={id} />} <span className="tower-spell-meta"><img src={asset('ikony/mapa/mana.webp')} alt="mana" width={16} height={16} />{SPELLS[id].mana} · {SPELLS[id].where === 'map' ? 'na mapie' : 'w bitwie'}</span>
                      <div><RuleText text={SPELLS[id].text} /></div>
                    </div>
                    {known ? <b className="tower-known">Znany</b> : (
                      <button className="btn prim" data-learn={id} disabled={!shopper || !canPay(state, faction, cost)} title={learnWhy(cost)} onClick={() => { sfx.play('magic_cast'); onAction({ type: 'kingdomLearn', settlementId: s.id, spell: id, ...forHero }); }} style={{ padding: '3px 14px', fontSize: 16 }}>
                        Naucz się
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
          <span data-tower-help style={{ fontSize: 14, color: '#6B4A22' }}>
            Czary nie przychodzą same: kupujesz je tu przyciskiem „Naucz się”. Bohater nie musi stać w osadzie, ale wieża musi być w osadzie Twojej frakcji (wieże wroga i neutralne niczego nie uczą). {towerLevel < buildingNames(state, 'magic').length ? `Ta wieża uczy czarów do kręgu ${towerLevel}; wyższe kręgi otwiera jej ulepszenie.` : state.rules.experimental ? 'Ta wieża uczy czarów wszystkich czterech kręgów.' : 'Ta wieża uczy czarów wszystkich trzech kręgów.'} Kupiony czar trafia do księgi czarów bohatera i rzucasz go w bitwie za manę.
          </span>
          {upgrade}
        </div>
      );
    }
    if (b === 'tavern') {
      const mine = commanderOf(state, buyer?.playerId ?? null);
      const main = fallenOf(state, buyer?.playerId ?? null).find((h) => !h.secondary);
      return (
        <div data-panel="tavern" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {main && (
            <div data-fallen-main style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <Portrait unitId={main.id} size={52} dim />
              <div style={{ flex: 1 }}>
                <b>{heroLabel(main)}</b> <span style={{ fontSize: 14, color: '#6B4A22' }}>{`poziom ${levelOf(main)} · bohater główny`}</span>
                <div style={{ fontSize: 14 }}>{mayRansom(state, main) ? 'Poległ. Możesz go wykupić: zachowa poziom, umiejętności i czary, artefakty stracił.' : 'Poległ. Wykup będzie możliwy od następnej rundy.'}</div>
              </div>
              <button className="btn prim" data-ransom={main.id} disabled={!mayRansom(state, main) || gold < ransomPrice(main)} onClick={() => act({ type: 'kingdomRansom', settlementId: s.id, heroId: main.id })} style={{ padding: '3px 14px', fontSize: 16 }}>
                Wykup (<StatText text={`${ransomPrice(main)} zł`} />)
              </button>
            </div>
          )}
          {mine ? (
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <Portrait unitId={mine.id} size={52} dim={!mine.alive} />
              <div style={{ flex: 1 }}>
                <b>{heroLabel(mine)}</b> <span style={{ fontSize: 14, color: '#6B4A22' }}>poziom {levelOf(mine)} · {ARCHETYPE_NAMES[archetypeOf(mine.id) ?? 'warrior']}</span>
                <div style={{ fontSize: 14 }}>{mine.alive ? 'Twój dowódca jest w drodze. Gracz prowadzi jednego dowódcę.' : mayRansom(state, mine) ? 'Poległ. Możesz go wykupić: zachowa poziom i umiejętności, artefakty stracił.' : 'Poległ. Wykup będzie możliwy od następnej rundy.'}</div>
              </div>
              {!mine.alive && (
                <button className="btn prim" data-ransom={mine.id} disabled={!mayRansom(state, mine) || gold < ransomPrice(mine)} onClick={() => act({ type: 'kingdomRansom', settlementId: s.id, heroId: mine.id })} style={{ padding: '3px 14px', fontSize: 16 }}>
                  Wykup (<StatText text={`${ransomPrice(mine)} zł`} />)
                </button>
              )}
            </div>
          ) : (
            <>
              <i>Dowódca to Twój drugi bohater: własny pionek, doświadczenie, umiejętności i artefakty. Walczy z pomocnikami frakcji tak jak bohater główny i rusza od następnej rundy.</i>
              {freeCommanders(state, faction).map((id) => (
                <div key={id} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                  <Portrait unitId={id} size={52} />
                  <div style={{ flex: 1 }}>
                    <b>{UNITS[id].name}</b> <span style={{ fontSize: 14, color: '#6B4A22' }}>{ARCHETYPE_NAMES[archetypeOf(id) ?? 'warrior']}</span>
                    <div style={{ fontSize: 14 }}><StatIcon stat="Ż" /> {UNITS[id].hp} · <StatIcon stat="A" /> {UNITS[id].attack} · <StatIcon stat="S" /> {UNITS[id].speed} · <span className="fancy-name">{UNITS[id].abilityName}</span></div>
                  </div>
                  <button className="btn prim" data-hire={id} disabled={!buyer?.playerId || gold < REALM.hireGold} onClick={() => act({ type: 'kingdomHire', settlementId: s.id, unitId: id })} style={{ padding: '3px 14px', fontSize: 16 }}>
                    Najmij (<StatText text={`${REALM.hireGold} zł`} />)
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      );
    }
    if (b === 'walls') {
      return (
        <div data-panel="walls" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <b style={{ color: '#2E7A32' }}>{buildingLevel(s, 'walls') >= 2 ? 'Fosa, mur z bramą i dwie wieżyczki bronią osady.' : 'Fosa z kolcami broni osady.'}</b>
          <span style={{ fontSize: 14, color: '#6B4A22' }}>Umocnienia działają w bitwie o osadę, gdy broni jej garnizon albo bohater właściciela.</span>
          {upgrade}
        </div>
      );
    }
    if (b === 'hospital') {
      return (
        <div data-panel="hospital" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {fs.supportsDead.length === 0 && <i>Nikt z drużyny nie poległ.</i>}
          {fs.supportsDead.map((id) => {
            const cost = healPrice(state, faction, s, id);
            return (
              <div key={id} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <Portrait unitId={id} size={44} dim />
                <div style={{ flex: 1 }}><b>{UNITS[id].name}</b> <span style={{ fontSize: 14, color: '#6B4A22' }}>poległ</span></div>
                <GameButton kind="main" icon="feniks" small disabled={gold < cost} data-heal={id} onClick={() => act({ type: 'kingdomHeal', settlementId: s.id, unitId: id })}>
                  Wskrześ (<StatText text={`${cost} zł`} />)
                </GameButton>
              </div>
            );
          })}
          {upgrade}
        </div>
      );
    }
    // Level 6, the Wild Herds: the Ostoja Wędrówek jumps the hero standing here to another own settlement with an Ostoja, once a round.
    if (b === 'refuge') {
      const targets = buyer ? refugeTargets(state, buyer) : [];
      const here = Boolean(buyer && refugeHere(state, buyer)?.id === s.id);
      return (
        <div data-panel="refuge" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <RuleText text={BUILDING_TEXTS.refuge[0]} />
          {!here && <i>Bohater musi stać w tej osadzie, żeby się przenieść.</i>}
          {here && targets.length === 0 && <i>{buyer?.refugeRound === state.round ? 'Bohater przeniósł się już w tej rundzie.' : 'Nie ma drugiej własnej osady.'}</i>}
          {here && targets.map((t) => (
            <button key={t.id} className="btn prim" data-refuge-to={t.id} onClick={() => act({ type: 'kingdomRefuge', settlementId: t.id })} style={{ padding: '3px 14px', fontSize: 16 }}>Przenieś bohatera do osady {t.name}</button>
          ))}
          {upgrade}
        </div>
      );
    }
    // Level 6, the Iron Clans: the Runiczna Kuźnia forges a rune on a support of the pool, once a round for the faction.
    if (b === 'runeForge') {
      const pool = [...fs.supportsAlive, ...fs.supportsDead];
      const done = fs.runeRound === state.round;
      return (
        <div data-panel="runeForge" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <RuleText text={BUILDING_TEXTS.runeForge[Math.min(buildingLevel(s, 'runeForge'), 2) - 1]} />
          {done && <i data-rune-done>Kuźnia wybiła już w tej rundzie runę.</i>}
          {pool.length === 0 && <i>W drużynie nie ma pomocników.</i>}
          {pool.map((id) => (
            <div key={id} data-rune-unit={id} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <Portrait unitId={id} size={44} dim={fs.supportsDead.includes(id)} />
              <div style={{ flex: 1 }}><b>{UNITS[id].name}</b> <span style={{ fontSize: 14, color: '#6B4A22' }}><StatText rule text={runesOf(state, faction, id).map((r) => RUNE_NAMES[r]).join(', ') || 'bez run'} /></span></div>
              {RUNES.map((r) => {
                const why = runeBlock(state, faction, s, id, r);
                return (
                  <button key={r} className="btn prim" disabled={Boolean(why)} title={why ?? `Wybij runę: ${RUNE_NAMES[r]}`} data-rune-forge={`${id}:${r}`} onClick={() => act({ type: 'kingdomForgeRune', settlementId: s.id, unitId: id, rune: r })} style={{ padding: '3px 10px', fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <img src={asset(`ikony/runy/${r}.webp`)} alt="" width={22} height={22} style={{ borderRadius: '50%' }} /><StatText rule text={RUNE_NAMES[r]} />
                  </button>
                );
              })}
            </div>
          ))}
          <span style={{ fontSize: 14, color: '#6B4A22' }}>Cena runy: <StatText text={costText({ gold: FACTION_MECHANICS.runePrice.gold, ore: FACTION_MECHANICS.runePrice.ore })} />.</span>
          {upgrade}
        </div>
      );
    }
    if (b === 'fence') {
      const lvl = buildingLevel(s, 'fence');
      const pack = shopper ? packOf(shopper) : [];
      return (
        <div data-panel="fence" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {BUILDING_TEXTS.fence.slice(0, lvl).map((t, i) => (
            <div key={i} data-effect-level={i + 1} style={{ display: 'flex', gap: 8 }}><b style={{ color: '#2E7A32' }}>{i + 1}.</b><RuleText text={t} /></div>
          ))}
          {shopper ? <ShopperBar label="Sprzedaje" heroes={shoppers} picked={shopper} onPick={setShopperId} note={packNote} /> : <i>Artefakty sprzedaje bohater w swojej turze.</i>}
          {buyer && pack.length === 0 && <i data-fence-empty>Plecak bohatera jest pusty.</i>}
          {pack.map((art, i) => (
            <div key={`${art.id}-${i}`} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <ArtifactMedal art={art} size={46} />
              <div style={{ flex: 1, fontSize: 15, lineHeight: 1.25 }}>
                <b className="fancy-name">{art.name}</b> <span className={`rarity r${art.rarity}`}>{RARITY_NAMES[art.rarity]}</span>
                <div><RuleText text={art.text} /></div>
              </div>
              <button className="btn prim" data-sell={art.id} onClick={() => act({ type: 'kingdomSellArtifact', settlementId: s.id, artifactId: art.id, ...forHero })} style={{ padding: '3px 14px', fontSize: 16 }}>
                Sprzedaj (<StatText text={`+${fenceSellPrice(art)} zł`} />)
              </button>
            </div>
          ))}
          {upgrade}
        </div>
      );
    }
    if (UNIQUE_OWNER[b]) {
      const lvl = buildingLevel(s, b);
      return (
        <div data-panel={b} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {buildingTexts(state, b).slice(0, lvl).map((t, i) => (
            <div key={i} data-effect-level={i + 1} style={{ display: 'flex', gap: 8 }}><b style={{ color: '#2E7A32' }}>{i + 1}.</b><RuleText text={t} /></div>
          ))}
          {upgrade}
        </div>
      );
    }
    return (
      <div data-panel="treasury" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <b style={{ color: '#2E7A32' }}>{BUILDING_NAMES.treasury[Math.min(buildingLevel(s, 'treasury'), 2) - 1]} stoi: <StatText text={`+${KINGDOM.incomeTreasury[Math.min(buildingLevel(s, 'treasury'), 2) - 1]} zł`} /> na rundę.</b>
        {upgrade}
      </div>
    );
  };

  const councilPic = `osady/${landRace}_council1.webp`;
  // Level 6: the dwellings of the unit tiers 2-6 hang in the tree under the barracks, one tier after another; both units of a tier stand side by side
  // (the choice of one shuts the other out), a tier waits for the dwelling of the tier before it.
  const mayHireHere = mayRecruit(s, faction);
  const dwellingArt = (id: string) => `osady/dwelling_${id}.webp`;
  const extras: ExtraNode[] = state.rules.empire ? [2, 3, 4, 5, 6].flatMap((tier) => {
    const built = dwellingOf(state, faction, tier);
    const prevOk = tier === 2 || Boolean(dwellingOf(state, faction, tier - 1));
    const options = recruitsOf(state, faction).filter((r) => r.tier === tier);
    const price = DWELLING_COST[tier - 2];
    const parents = tier === 2 ? ['barracks'] : recruitsOf(state, faction).filter((r) => r.tier === tier - 1).map((r) => `dwelling-${r.id}`);
    return options.map((r) => {
      const open = mayHireHere && s.buildings.barracks >= 1 && prevOk;
      const st = built === r.id ? 'built' : built ? 'excluded' : !open ? 'blocked' : canPay(state, faction, price) ? 'open' : 'poor';
      const sub = built === r.id ? `rekrutuje: ${UNITS[r.id].name}` : !mayHireHere ? 'Tylko w osadzie własnej frakcji.' : s.buildings.barracks < 1 ? 'Najpierw: Koszary.' : !prevOk ? `Najpierw: siedlisko poziomu ${tier - 1}.` : undefined;
      return { id: `dwelling-${r.id}`, parents, name: DWELLING_NAMES[r.id], ...(sub ? { sub } : {}), cost: price, picture: dwellingArt(r.id), state: st, ...(options.length > 1 ? { choice: `tier-${tier}` } : {}) } as ExtraNode;
    });
  }) : [];
  // The detail under the tree (and in the modal of a dwelling): the name, what it does, the card of the unit, the cost and the button.
  const dwellingDetail = (unitId: string, modal = false, onTree = false) => {
    const r = recruitsOf(state, faction).find((x) => x.id === unitId)!;
    const tier = r.tier;
    const built = dwellingOf(state, faction, tier);
    const prevOk = tier === 2 || Boolean(dwellingOf(state, faction, tier - 1));
    const price = DWELLING_COST[tier - 2];
    const note = built ? (modal && built === unitId && !state.factions[faction].supportsAlive.includes(unitId) ? 'Siedlisko stoi, ale jednostki jeszcze nie masz: zwerbuj ją.' : undefined) : !mayHireHere ? 'Siedliska buduje się tylko w osadzie własnej frakcji.' : s.buildings.barracks < 1 ? 'Najpierw zbuduj Koszary.' : !prevOk ? `Najpierw zbuduj siedlisko poziomu ${tier - 1}.` : tier === 6 ? undefined : 'Zbudowanie tego siedliska wyklucza drugie siedlisko tego poziomu do końca gry.';
    // The window of a standing dwelling recruits its unit (the same button as in the barracks).
    const action = built === unitId ? (modal ? <UnitControl state={state} s={s} faction={faction} act={act} unitId={unitId} /> : <b className="td-ok">Zbudowane</b>) : built ? <i data-excluded={unitId} className="td-no">wybrano alternatywne siedlisko tego poziomu</i> : (
      <GameButton kind="main" icon="kowadlo" data-dwelling={unitId} disabled={!mayHireHere || s.buildings.barracks < 1 || !prevOk || !canPay(state, faction, price)} onClick={() => act({ type: 'kingdomDwelling', settlementId: s.id, unitId })}>Zbuduj</GameButton>
    );
    return (
      <DetailPlate id={`dwelling-${unitId}`} modal={modal} picture={dwellingArt(unitId)} title={DWELLING_NAMES[unitId]} text={DWELLING_TEXTS[unitId]} note={note}
        card={modal ? <UnitCard unitId={unitId} width={Math.round(Math.max(110, Math.min(190, (viewHeight() - 210) / 1.36)))} digital /> : undefined} lore={DWELLING_LORE[unitId]} cost={built ? undefined : <CostIcons cost={price} have={{ gold, res: resOf(state, faction) }} size={26} />} action={onTree && !built ? undefined : action} />
    );
  };
  // The button that goes onto the selected node of the tree (instead of the plate under it, where players did not find it).
  const treeAction = (() => {
    if (!pick || pick === COUNCIL) return null;
    if (pick.startsWith('dwelling-')) {
      const unitId = pick.slice(9);
      const tier = recruitsOf(state, faction).find((x) => x.id === unitId)?.tier ?? 2;
      if (dwellingOf(state, faction, tier)) return null;
      const prevOk = tier === 2 || Boolean(dwellingOf(state, faction, tier - 1));
      return <GameButton kind="main" icon="kowadlo" data-dwelling={unitId} disabled={!mayHireHere || s.buildings.barracks < 1 || !prevOk || !canPay(state, faction, DWELLING_COST[tier - 2])} onClick={() => act({ type: 'kingdomDwelling', settlementId: s.id, unitId })}>Zbuduj</GameButton>;
    }
    if (pick === 'spark') return null;
    const b = pick as BuildingId;
    const cost = price(b);
    if (cost === null) return null;
    const blocked = (b === 'barracks' && !own) || Boolean(buildBlock(s, b));
    const poor = !canPay(state, faction, cost);
    return <GameButton kind="main" icon="kowadlo" disabled={poor || blocked} title={poor && !blocked ? `Za mało: potrzeba ${costText(cost)}.` : undefined} data-build={b} onClick={() => act({ type: 'kingdomBuild', settlementId: s.id, building: b })}>{buildingLevel(s, b) === 0 ? 'Zbuduj' : 'Rozbuduj'}</GameButton>;
  })();
  const sparkDetail = () => {
    const built = buildingLevel(s, 'spark') > 0;
    const ready = Boolean(buyer && mayBuildSpark(state, buyer));
    const race = raceOf(state, faction);
    const note = built ? undefined : `Cena: wszystkie Odłamki Pierwotnej Iskry (frakcja ma ${shardsOf(state, faction)} z ${shardTotal(state)}). Buduje bohater stojący w tej osadzie, który sam niesie wszystkie Odłamki${buyer ? ` (${heroLabel(buyer)} niesie ${buyer.shards ?? 0})` : ''}: przekaż je sobie wcześniej na mapie.`;
    const action = built ? <b className="td-ok">Iskra płonie w tej osadzie</b> : (
      <GameButton kind="main" icon="odlamek" data-build="spark" disabled={!ready || !buyer || buyer.pos !== s.at} title={!ready ? 'Jeden bohater musi nieść wszystkie Odłamki.' : buyer?.pos !== s.at ? 'Bohater musi stać w tej osadzie.' : undefined} onClick={() => act({ type: 'kingdomBuild', settlementId: s.id, building: 'spark' })}>Wznieś</GameButton>
    );
    return <DetailPlate id="spark" picture={buildingPicture(landRace, 'spark', 1)} title={SPARK_NAMES[race]} text={`${SPARK_TEXTS[race]}${state.rules.objective === 'relic' ? ' W tej grze jego wzniesienie wygrywa.' : ''}`} note={note} action={action} />;
  };
  const buildingDetail = (b: BuildingId, onTree = false) => {
    const level = buildingLevel(s, b);
    const cost = price(b);
    const parentBlock = buildBlock(s, b);
    const blocked = (b === 'barracks' && !own) || Boolean(parentBlock);
    const poor = cost !== null && !canPay(state, faction, cost);
    // A building that stands is shown as it stands now, with its upgrade described in the note; one that does not yet, as it will be.
    const shown = Math.max(0, Math.min(level, buildingNames(state, b).length) - 1);
    const note = blocked ? (parentBlock ?? 'Koszary buduje się tylko w osadzie własnej frakcji.') : cost !== null && level > 0 ? `Rozbudowa na „${buildingNames(state, b)[level]}”: ${buildingTexts(state, b)[level] ?? ''}` : undefined;
    const action = cost === null ? <b className="td-ok">Gotowe</b> : (
      <GameButton kind="main" icon="kowadlo" disabled={poor || blocked} title={poor && !blocked ? `Za mało: potrzeba ${costText(cost)}.` : undefined} data-build={b} onClick={() => act({ type: 'kingdomBuild', settlementId: s.id, building: b })}>{level === 0 ? 'Zbuduj' : 'Rozbuduj'}</GameButton>
    );
    return <DetailPlate id={b} picture={buildingPicture(landRace, b, Math.max(level, 1))} title={buildingNames(state, b)[shown]} text={buildingTexts(state, b)[shown] ?? ''} note={note} blocked={blocked} cost={cost === null ? undefined : <CostIcons cost={cost} have={{ gold, res: resOf(state, faction) }} size={26} />} action={onTree && cost !== null ? undefined : action} />;
  };
  // The window of the right button (a long press on a phone) on a building, in the landscape and in the tree: what it is, its level, the price and effect of the next level.
  const info = (n: string): ReactNode => {
    const have = { gold, res: resOf(state, faction) };
    const plate = (picture: string, title: string, sub: string | null, text: string, next?: { label: string; text?: string; cost?: ReactNode }) => (
      <div className="plate parch" data-building-info={n} style={{ width: 330, padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src={asset(picture)} alt="" width={64} height={64} style={{ objectFit: 'contain', flex: 'none' }} />
          <div>
            <div style={{ fontWeight: 800, fontSize: 21, lineHeight: 1.1 }}>{title}</div>
            {sub && <div style={{ fontSize: 14, color: '#6B4A22', fontWeight: 700 }}>{sub}</div>}
          </div>
        </div>
        <div style={{ fontSize: 15, lineHeight: 1.3 }}><RuleText text={text} /></div>
        {next && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, borderTop: '1px solid rgba(107, 74, 34, 0.4)', paddingTop: 6 }}>
            <b style={{ fontSize: 15 }}>{next.label}</b>
            {next.text && <div style={{ fontSize: 14, lineHeight: 1.25 }}><RuleText text={next.text} /></div>}
            {next.cost}
          </div>
        )}
      </div>
    );
    if (n === COUNCIL) return plate(councilPic, 'Rada Osady', null, 'Rada stoi w każdej osadzie od początku i nic nie kosztuje. Z niej wychodzą wszystkie budynki.');
    if (n === 'spark') return plate(buildingPicture(landRace, 'spark', 1), SPARK_NAMES[raceOf(state, faction)], buildingLevel(s, 'spark') > 0 ? 'płonie' : 'niewzniesiona', SPARK_TEXTS[raceOf(state, faction)]);
    if (n.startsWith('dwelling-')) {
      const id = n.slice(9);
      const tier = recruitsOf(state, faction).find((x) => x.id === id)?.tier ?? 2;
      const built = dwellingOf(state, faction, tier);
      return plate(dwellingArt(id), DWELLING_NAMES[id], built === id ? 'zbudowane' : built ? 'wybrano alternatywne siedlisko' : 'niezbudowane', DWELLING_TEXTS[id], built ? undefined : { label: 'Koszt budowy', cost: <CostIcons cost={DWELLING_COST[tier - 2]} have={have} size={24} /> });
    }
    const b = n as BuildingId;
    const level = buildingLevel(s, b);
    const max = buildingNames(state, b).length;
    const cost = price(b);
    const shown = Math.max(0, Math.min(level, max) - 1);
    const next = cost === null ? { label: 'Najwyższy poziom: nic więcej nie da się rozbudować.' } : level === 0 ? { label: 'Koszt budowy', cost: <CostIcons cost={cost} have={have} size={24} /> } : { label: `Następny poziom: ${buildingNames(state, b)[level]}`, text: buildingTexts(state, b)[level], cost: <CostIcons cost={cost} have={have} size={24} /> };
    return plate(buildingPicture(landRace, b, Math.max(level, 1)), buildingNames(state, b)[shown], level === 0 ? 'jeszcze nie zbudowane' : `poziom ${level} z ${max}`, buildingTexts(state, b)[shown] ?? '', next);
  };
  const detail = pick?.startsWith('dwelling-') ? dwellingDetail(pick.slice(9), false, true) : pick === 'spark' ? sparkDetail() : pick && pick !== COUNCIL ? buildingDetail(pick as BuildingId, true) : (
    <DetailPlate id="council" picture={councilPic} title="Rada Osady" text="Rada stoi w każdej osadzie od początku i nic nie kosztuje. Z niej wychodzą wszystkie budynki: kliknij budynek w drzewku, żeby zobaczyć jego cenę i działanie, a potem go zbudować." />
  );
  // What the landscape shows: only what stands (the Iskra's plot appears once the faction holds a shard, as it is built by the shards and not from the council).
  const standing = ORDER.filter((b) => buildingLevel(s, b) > 0);
  const dwellingsStanding = mayHireHere && state.rules.empire ? [2, 3, 4, 5, 6].filter((tier) => dwellingOf(state, faction, tier)) : [];
  const nameOf = (b: BuildingId) => { const level = buildingLevel(s, b); return level ? buildingNames(state, b)[Math.min(level, buildingNames(state, b).length) - 1] : buildingNames(state, b)[0]; };
  const openBuilding = (b: BuildingId | 'council') => {
    setHover(null);
    if (b === 'council') { setView('tree'); setPick(null); } else if (b === 'barracks') setView('barracks'); else setModal(b);
  };
  const hoverInfo = (() => {
    if (!hover) return null;
    if (hover === 'council') return { name: 'Rada Osady', text: 'Tu buduje się i rozbudowuje wszystko: drzewko budynków z cenami i działaniem.' };
    if (hover.startsWith('dwelling-')) { const id = dwellingOf(state, faction, Number(hover.slice(9))); return id ? { name: DWELLING_NAMES[id], text: `Siedlisko poziomu ${hover.slice(9)}: rekrutuje ${UNITS[id].name}.` } : null; }
    const b = hover as BuildingId;
    return { name: nameOf(b), text: buildingTexts(state, b)[Math.min(Math.max(buildingLevel(s, b), 1), buildingTexts(state, b).length) - 1] ?? '' };
  })();
  const hoverProps = (id: string) => ({ onMouseEnter: () => setHover(id), onMouseLeave: () => setHover((h) => (h === id ? null : h)), onFocus: () => setHover(id), onBlur: () => setHover((h) => (h === id ? null : h)) });
  const modalTitle = modal && !modal.startsWith('dwelling-') ? nameOf(modal as BuildingId) : '';
  const header = (
    <div className="settlement-top">
      <Ribbon side={teamFaction(state, faction)} style={{ width: 'min(520px, calc(90 * var(--vw)))' }}>{s.name}</Ribbon>
    </div>
  );
  const exitButton = <button className="sb-exit" data-enter title="Wyjdź z osady" aria-label="Wyjdź z osady" onClick={onClose}><img src={asset('ui/wyjscie.webp')} alt="" /></button>;
  // The way back from a page to the landscape: the exit button turned the other way round.
  const backButton = <button className="sb-exit back" data-tree-back title="Wróć do osady" aria-label="Wróć do osady" onClick={() => setView('town')}><img src={asset('ui/wyjscie.webp')} alt="" /></button>;
  const goldLine = (
    <div className="sb-treasury">
      <ResourceStrip state={state} faction={faction} size={view === 'barracks' ? (compact ? 20 : 26) : compact ? 24 : 32} gold={{ have: gold, income: incomeOf(state, faction) }} />
    </div>
  );
  // The town is one painting: each building is its own layer in a fixed slot; a building painted for another land (a conqueror's own) stands there as a picture.
  const layer = (name: string) => `osady/town/${landRace}/${name}.webp`;
  const placed = (slot: TownSlot, own: string | null, picture: string, level = 1) => ({ className: `settlement-bld${own ? '' : ' loose'}`, style: { ...slotStyle(slot, landRace), ...(pointerArea(slot) ? { pointerEvents: 'none' as const } : {}) }, img: (
    <>
      <img src={asset(own ?? picture)} alt="" className="settlement-pic" style={own && slot === 'walls' ? tallWallStyle(landRace, level) : undefined} />
      {pointerArea(slot) && <span className="settlement-hit" style={{ clipPath: pointerArea(slot) }} />}
    </>
  ) });
  const buildingPlace = (b: BuildingId, level: number) => {
    const owner = UNIQUE_OWNER[b];
    const slot: TownSlot = owner ? uniqueSlot(owner, b) : (b as TownSlot);
    const own = owner ? (owner === landRace ? layer(b) : null) : layer(b === 'tavern' || b === 'spark' ? b : `${b}${Math.min(level, 2)}`);
    return placed(slot, own, buildingPicture(landRace, b, level), level);
  };
  const townBase = `url(${asset(`osady/town/${landRace}/base.jpg`)})`;
  const landUnit = (id: string) => RECRUITS[landRace].some((r) => r.id === id);

  /** Something can be started here now: the council house glows, because everything is built there. */
  const canBuild = heroHere && ORDER.some((b) => { if (b === 'barracks' && !own) return false; const c = buildCost(state, s, b); return c !== null && !buildBlock(s, b) && canPay(state, faction, c); });

  return (
    <div className="settlement-full" data-settlement={s.id} data-view={view}>
      <div className="settlement-view" style={{ backgroundImage: townBase }}>
      <div className="settlement-stage" style={{ backgroundImage: townBase }}>
        {view === 'town' && (
          <>
            {standing.map((b) => {
              const level = buildingLevel(s, b);
              const { img, ...box } = buildingPlace(b, level);
              return (
                <button key={b} {...box} className={`${box.className}${fresh === b ? ' rising' : ''}`} onClick={() => openBuilding(b)} aria-label={nameOf(b)} data-building={b} data-level={level} {...hoverProps(b)} {...details(() => info(b))}>
                  {img}
                </button>
              );
            })}
            {dwellingsStanding.map((tier) => {
              const id = dwellingOf(state, faction, tier)!;
              const { img, ...box } = placed(`dwelling-${tier}` as TownSlot, landUnit(id) ? layer(`dw_${id}`) : null, `osady/dwelling_${id}.webp`);
              return (
                <button key={`dwelling-${tier}`} {...box} className={`${box.className} dwelling${fresh === `dwelling-${tier}` ? ' rising' : ''}`} onClick={() => { setHover(null); setModal(`dwelling-${tier}`); }} aria-label={DWELLING_NAMES[id]} data-dwelling-site={tier} {...hoverProps(`dwelling-${tier}`)} {...details(() => info(`dwelling-${id}`))}>
                  {img}
                </button>
              );
            })}
            {(() => {
              const { img, ...box } = placed('council', layer('council'), councilPic);
              return (
                <button {...box} className={`${box.className}${canBuild ? ' calls' : ''}`} onClick={() => openBuilding('council')} aria-label="Rada Osady" data-building="council" data-level="1" {...hoverProps('council')} {...details(() => info(COUNCIL))}>
                  {img}
                </button>
              );
            })()}
          </>
        )}
      </div>
      {view === 'town' && header}
      </div>
      {view === 'town' && (
        <>
          <div className="settlement-bar" data-service-bar>
            {heroHere && buyer && (
              <div className="sb-hero" data-hero-here>
                <Portrait unitId={buyer.id} size={56} />
                <div><b>{heroLabel(buyer)}</b><span className="sb-sub">bohater w osadzie</span></div>
              </div>
            )}
            {garrisonPanel}
            <div className="sb-info" data-hover-info>
              {hoverInfo ? <><b>{hoverInfo.name}</b><RuleText text={hoverInfo.text} /></> : <><b>Buduje się w Radzie Osady.</b><span className="sb-sub">Najedź na budynek, żeby zobaczyć jego działanie; kliknij, żeby go otworzyć.</span></>}
            </div>
            {goldLine}
            {exitButton}
          </div>
        </>
      )}
      {view === 'tree' && (
        <div className="settlement-page">
          {header}
          <div className="settlement-field tree">
            <BuildingTree state={state} s={s} faction={faction} order={ORDER} picture={(b, level) => buildingPicture(landRace, b, Math.max(level, 1))} selected={pick} onSelect={setPick} council={{ picture: councilPic, name: 'Rada Osady' }} extras={extras} info={info} action={treeAction} />
          </div>
          <div className="settlement-foot">
            {cloneElement(detail, { trailing: <>{goldLine}{backButton}</> })}
          </div>
        </div>
      )}
      {view === 'barracks' && (
        <div className="settlement-page">
          <div className="settlement-field sheet wide">
            <BarracksScreen state={state} s={s} faction={faction} act={act} picture={(level) => buildingPicture(landRace, 'barracks', level)} footer={<div className="settlement-actions row">{goldLine}{backButton}</div>} />
          </div>
        </div>
      )}
      <Modal open={modal !== null} onClose={() => setModal(null)}>
        {modal && (
          <div className="settlement-modal" data-service>
            <Ribbon side={teamFaction(state, faction)} style={{ width: 'min(440px, calc(86 * var(--vw)))' }}>{modal.startsWith('dwelling-') ? DWELLING_NAMES[dwellingOf(state, faction, Number(modal.slice(9))) ?? ''] ?? '' : modalTitle}</Ribbon>
            <div className="gf">
              <CloseSeal onClose={() => setModal(null)} />
              <div className="gi parch" style={{ padding: '14px 18px' }}>
              {modal.startsWith('dwelling-') ? dwellingDetail(dwellingOf(state, faction, Number(modal.slice(9))) ?? '', true) : (
                <>
                  {panel(modal as BuildingId)}
                </>
              )}
            </div></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
