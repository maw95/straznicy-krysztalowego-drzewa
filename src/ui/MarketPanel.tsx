// The market's window parts (level 4 and up): one exchange of any two of gold, wood, ore and dust ("I give N of X, I get M of Y"),
// and the sale of artifacts from the active hero's backpack. The artifacts on offer stay in SettlementDialog.
import { useState } from 'react';
import { RESOURCE_IDS, RESOURCE_TITLES } from '../engine/economy';
import { artifactSale, barterRate, buildingLevel, exchangeQuote, resOf, goldOf, tradeBuyPrice, tradeSellPrice, type Settlement, type Tradable } from '../engine/kingdom';
import { packOf, RARITY_NAMES } from '../engine/sites';
import type { TeamId } from '../engine/data';
import type { Action, GameState, HeroState } from '../engine/types';
import { asset, GameButton } from './common';
import { ArtifactMedal } from './growthUi';
import { RuleText, StatText } from './markers';
import { RESOURCE_ICON } from './resources';

const KINDS: Tradable[] = ['gold', ...RESOURCE_IDS];
const ICON: Record<Tradable, string> = { gold: 'ikony/mapa/zloto.webp', ...RESOURCE_ICON };
const TITLE: Record<Tradable, string> = { gold: 'Złoto', ...RESOURCE_TITLES };

/** A section heading of the market window. */
export const MarketHead = ({ children }: { children: string }) => <div className="market-head">{children}</div>;

export function MarketExchange({ state, s, faction, act }: { state: GameState; s: Settlement; faction: TeamId; act: (a: Action) => void }) {
  const res = resOf(state, faction);
  const have = (t: Tradable) => (t === 'gold' ? goldOf(state, faction) : res[t]);
  const worth = (t: Tradable) => (t === 'gold' ? 1 : tradeSellPrice(state, faction, s, t));
  const price = (t: Tradable) => (t === 'gold' ? 1 : tradeBuyPrice(s, t));
  // Giving gold goes in whole prices of what is bought; a resource one piece at a time.
  // A resource for a resource goes in whole lots of the barter rate.
  const lot = (from: Tradable, to: Tradable) => (from !== 'gold' && to !== 'gold' ? barterRate(s, from, to)[0] : 1);
  const step = (from: Tradable, to: Tradable) => (from === 'gold' ? price(to) : lot(from, to));
  const least = (from: Tradable, to: Tradable) => (from === 'gold' ? price(to) : to !== 'gold' ? lot(from, to) : Math.ceil(price(to) / worth(from)));
  const most = (from: Tradable, to: Tradable) => Math.floor(have(from) / step(from, to)) * step(from, to);
  /** An amount with its symbol: "6 (gold)". */
  const lotOf = (n: number, t: Tradable, size = 22) => <span className="mx-lot" title={TITLE[t]} data-lot={`${n} ${t}`}>{n}<img src={asset(ICON[t])} alt={TITLE[t]} width={size} height={size} /></span>;
  const rate = (from: Tradable, to: Tradable) => {
    const [g, t] = from !== 'gold' && to !== 'gold' ? barterRate(s, from, to) : from === 'gold' ? [price(to), 1] : [1, worth(from)];
    return <>{lotOf(g, from)}<span className="mx-arrow">→</span>{lotOf(t, to)}</>;
  };
  const [from, setFrom] = useState<Tradable>(() => KINDS.find((t) => t !== 'gold' && have(t) > 0) ?? 'gold');
  const [to, setTo] = useState<Tradable>(() => (from === 'ore' ? 'wood' : from === 'gold' ? 'wood' : 'ore'));
  const [give, setGive] = useState(() => least(from, to));
  const choose = (f: Tradable, t: Tradable) => { setFrom(f); setTo(t); setGive(Math.max(least(f, t), 0)); };
  const pickFrom = (f: Tradable) => choose(f, f === to ? KINDS.find((t) => t !== f)! : to);
  const g = Math.max(0, give);
  const q = exchangeQuote(state, faction, s, from, to, g);
  const ok = q.get >= 1 && g <= have(from);
  const bump = (d: number) => setGive((n) => Math.max(step(from, to), Math.min(Math.max(most(from, to), least(from, to)), n + d * step(from, to))));
  const chip = (t: Tradable, on: boolean, click: () => void, attr: Record<string, string>, count?: number) => (
    <button key={t} type="button" className={`mx-chip${on ? ' on' : ''}`} aria-pressed={on} title={TITLE[t]} onClick={click} {...attr}>
      <img src={asset(ICON[t])} alt="" width={34} height={34} />
      <span className="mx-name">{TITLE[t]}</span>
      {count !== undefined && <span className="mx-count">{count}</span>}
    </button>
  );
  return (
    <div className="market-exchange" data-exchange>
      <div className="mx-row"><span className="mx-label">Oddaję</span>
        <div className="mx-chips">{KINDS.map((t) => chip(t, t === from, () => pickFrom(t), { 'data-exchange-from': t }, have(t)))}</div>
      </div>
      <div className="mx-row"><span className="mx-label">Dostaję</span>
        <div className="mx-chips">{KINDS.filter((t) => t !== from).map((t) => chip(t, t === to, () => choose(from, t), { 'data-exchange-to': t }))}</div>
      </div>
      <div className="mx-row"><span className="mx-label">Ile oddaję</span>
        <div className="mx-amount">
          <button type="button" className="btn prim b mx-step" data-exchange-less disabled={g <= step(from, to)} onClick={() => bump(-1)} aria-label="Mniej">−</button>
          <input className="mx-input" data-exchange-give type="number" min={1} max={have(from)} step={step(from, to)} value={give} onChange={(e) => setGive(Math.floor(Number(e.target.value) || 0))} />
          <button type="button" className="btn prim b mx-step" data-exchange-more disabled={g + step(from, to) > most(from, to)} onClick={() => bump(1)} aria-label="Więcej">+</button>
          <button type="button" className="btn prim b mx-all" data-exchange-all disabled={most(from, to) < least(from, to)} onClick={() => setGive(most(from, to))}>Wszystko</button>
        </div>
      </div>
      <div className="mx-sum" data-exchange-sum>
        {g > have(from) ? <span className="bad">{`Masz tylko ${have(from)} × ${TITLE[from]}.`}</span> : q.get < 1 ? <span className="bad">{`Za mało na choćby 1 × ${TITLE[to]}: oddaj co najmniej ${least(from, to)}.`}</span> : (
          <span className="mx-deal">{lotOf(q.spent, from, 38)}<span className="mx-arrow">→</span>{lotOf(q.get, to, 38)}{q.change > 0 && <span className="mx-change">{lotOf(q.change, 'gold', 22)} reszty</span>}</span>
        )}
        <GameButton kind="main" icon="wymiana" data-exchange-go disabled={!ok} onClick={() => { act({ type: 'kingdomExchange', settlementId: s.id, from, to, give: g }); setGive(least(from, to)); }}>Wymień</GameButton>
      </div>
      <div className="mx-rate"><span>Kurs</span>{rate(from, to)}{buildingLevel(s, 'market') < 2 && <span>Duży targ daje lepsze kursy.</span>}</div>
    </div>
  );
}

/** The backpack of the active hero, sold on a market (half price) or in the Paserka (full price). */
export function MarketSale({ s, buyer, act }: { s: Settlement; buyer: HeroState | undefined; act: (a: Action) => void }) {
  const pack = buyer ? packOf(buyer) : [];
  if (!buyer) return <i>Artefakty sprzedaje bohater w swojej turze.</i>;
  if (!pack.length) return <i data-sale-empty>Plecak bohatera jest pusty: sprzedać można tylko artefakty, których bohater nie nosi.</i>;
  return (
    <>
      {pack.map((art, i) => {
        const sale = artifactSale(s, art);
        return (
          <div key={`${art.id}-${i}`} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <ArtifactMedal art={art} size={46} />
            <div style={{ flex: 1, fontSize: 15, lineHeight: 1.25 }}>
              <b className="fancy-name">{art.name}</b> <span className={`rarity r${art.rarity}`}>{RARITY_NAMES[art.rarity]}</span>
              <div><RuleText text={art.text} /></div>
            </div>
            <button className="btn prim" data-sell={art.id} disabled={!sale} onClick={() => act({ type: 'kingdomSellArtifact', settlementId: s.id, artifactId: art.id })} style={{ padding: '3px 14px', fontSize: 16 }}>
              Sprzedaj (<StatText text={`+${sale?.price ?? 0} zł`} />)
            </button>
          </div>
        );
      })}
    </>
  );
}
