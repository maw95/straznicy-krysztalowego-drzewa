// How a unit's state shows in battle: effect badges on its token, the list of effects on the side panel
// and the right-button card.

import type { BattleUnit } from '../engine/types';
import { ABILITY, battleStats, itemDef, UNITS } from '../engine/data';
import { unitAttackBase, unitSpeed } from '../engine/battle';
import { asset, HpBar } from './common';
import { Marker, StatIcon, StatText, type MarkerName } from './markers';
import { UnitCard } from './UnitCard';

export interface StatusInfo {
  label: string;
  /** The painted medallion of this state. */
  marker: MarkerName;
  buff: boolean;
  /** Small value shown on the badge (e.g. −2, +1). */
  value?: string;
}

/** Visible effects on a unit, so rules like Pajęcze Sidła never look like a frozen turn. */
export function statusList(u: BattleUnit): StatusInfo[] {
  const s = u.status;
  const out: StatusInfo[] = [];
  // A marker carries its own number; the badge repeats it only when the value differs.
  if (s.poisoned) out.push({ label: `Zatruty: traci ${ABILITY.poisonDamage * (u.scale ?? 1)} Ż na początku jeszcze ${s.poisoned} aktywacji`, marker: 'poison', buff: false, value: String(s.poisoned) });
  if (s.burning) out.push({ label: `Płonie: traci ${s.burning.damage} Ż na początku jeszcze ${s.burning.ticks} aktywacji`, marker: 'burning', buff: false, value: String(s.burning.ticks) });
  if (s.slowLater) out.push({ label: `−${s.slowLater} S w następnej aktywacji (Tarcza Wartownika)`, marker: 'slowed', buff: false, value: `−${s.slowLater}` });
  if (s.tauntedBy) out.push({ label: 'Wyzwany na Rykowisko: następny atak tylko w tego, kto wyzwał', marker: 'taunted', buff: false });
  if (s.rootedNext) out.push({ label: 'Unieruchomiony w następnej aktywacji (Pajęcze Sidła)', marker: 'rooted', buff: false });
  if (s.slowNext < 0) out.push({ label: `+${-s.slowNext} S w tej aktywacji (Kacza Furia)`, marker: 'speed_up', buff: true, value: `+${-s.slowNext}` });
  else if (s.slowNext) out.push({ label: `−${s.slowNext} S w następnej aktywacji (Splątane Korzenie)`, marker: 'slowed', buff: false, value: s.slowNext !== 2 ? `−${s.slowNext}` : undefined });
  if (s.spellSlow) out.push({ label: `−${s.spellSlow.by} S do końca rundy ${s.spellSlow.until} (Spowolnienie)`, marker: 'slowed', buff: false, value: s.spellSlow.by !== 2 ? `−${s.spellSlow.by}` : undefined });
  if (s.cursedNext) out.push({ label: `−${s.cursedNext} A przy następnym ataku (Złowroga Klątwa)`, marker: 'cursed', buff: false, value: s.cursedNext !== 1 ? `−${s.cursedNext}` : undefined });
  // The printed markers say "+3" and "+1": any other bonus (the digital numbers) takes the medallion without a number.
  // The Gold Dragon's own Słoneczny Blask bonus has its own "+3" marker; everyone else's next-attack bonus is Wzmocnienie Ataku.
  const sunburst = UNITS[u.defId].ability === 'sunburst' && s.nextAttackBonus >= ABILITY.sunburstSelfBonus * (u.scale ?? 1);
  if (sunburst) out.push({ label: `+${s.nextAttackBonus} A przy następnym ataku (Słoneczny Blask)`, marker: s.nextAttackBonus === ABILITY.sunburstSelfBonus ? 'attack_3' : 'attack_boost', buff: true, value: s.nextAttackBonus !== ABILITY.sunburstSelfBonus ? `+${s.nextAttackBonus}` : undefined });
  else if (s.nextAttackBonus) out.push({ label: `+${s.nextAttackBonus} A przy następnym ataku`, marker: s.nextAttackBonus === 1 ? 'attack_up' : 'attack_boost', buff: true, value: s.nextAttackBonus !== 1 ? `+${s.nextAttackBonus}` : undefined });
  if (s.shieldArmed) out.push({ label: `${itemDef('shield', Boolean(u.digital)).name}: neguje następny atak`, marker: 'shield', buff: true });
  const baseHp = battleStats(u.defId, u.digital, u.scale, u.hpScale, u.arena, u.bonusShare, u.bonusTier).hp;
  if (u.maxHp > baseHp) out.push({ label: `+${u.maxHp - baseHp} maks. Ż do końca bitwy (Eliksir Żywotności)`, marker: 'vitality', buff: true, value: u.maxHp - baseHp !== 4 ? `+${u.maxHp - baseHp}` : undefined });
  if (s.battleAttackBonus < 0) out.push({ label: `−${-s.battleAttackBonus} A do końca bitwy`, marker: 'cursed', buff: false, value: `−${-s.battleAttackBonus}` });
  else if (s.battleAttackBonus) out.push({ label: `+${s.battleAttackBonus} A do końca bitwy`, marker: 'attack_boost', buff: true, value: `+${s.battleAttackBonus}` });
  if (s.battleSpeedBonus) out.push({ label: `+${s.battleSpeedBonus} S do końca bitwy`, marker: 'speed_up', buff: true, value: s.battleSpeedBonus !== 3 ? `+${s.battleSpeedBonus}` : undefined });
  // Dwór Wiecznego Szronu: frost builds up and freezes, a frozen unit loses an activation (and cracks with the third level of the Pałac Szronu).
  if (s.stunned) out.push({ label: 'Traci następną aktywację (zamrożony lub ogłuszony)', marker: 'stunned', buff: false });
  if (s.frost) out.push({ label: `Szron: ${s.frost} (po zebraniu progu szronu jednostka zamarza)`, marker: 'frost_chill', buff: false, value: String(s.frost) });
  if (s.brittle) out.push({ label: 'Kruchy lód: następny cios zada o 1 więcej obrażeń', marker: 'brittle', buff: false });
  if (s.auraChill) out.push({ label: `−${s.auraChill} S (Zimne Światło)`, marker: 'cold_light', buff: false, value: `−${s.auraChill}` });
  // Wolna Kompania: a mark (every attack of the marker's side hits harder this round), a veiled unit (the enemy does not see it), the Okop, a unit held by a trap.
  if (s.marked) out.push({ label: 'Oznaczony do końca rundy: ataki Kompanii w tę jednostkę są silniejsze', marker: 'free_mark', buff: false });
  if (s.veiled) out.push({ label: 'Ukryty: wróg go nie widzi i nie może go wybrać na cel; pierwszy atak ma premię i go odsłania', marker: u.defId === 'scorpionQueen' ? 'buried' : 'veiled', buff: true });
  if (s.dugIn) out.push({ label: 'Okop: pancerz i nie da się odepchnąć', marker: 'dug_in', buff: true });
  if (s.rootLater) out.push({ label: 'Złapany w sidła: nie ruszy się w swojej następnej aktywacji', marker: 'snared', buff: false });
  // Pustynne Cesarstwo: a mirage (only its own side sees this), a puzzled enemy, a blinded one, a dormant stone guardian.
  if (s.mirage) out.push({ label: 'Miraż: atrapa, której wróg nie odróżni od prawdziwej jednostki; nie atakuje, znika po trafieniu', marker: 'mirage', buff: true });
  if (s.riddled) out.push({ label: 'Zagadka: nie zaatakuje w swojej następnej aktywacji', marker: 'riddled', buff: false });
  if (s.blindLater || s.blinded) out.push({ label: `Oślepiony: −${s.blinded ?? s.blindLater} A w następnej aktywacji (Pałac Mirażu)`, marker: 'blinded', buff: false });
  if (s.dormant) out.push({ label: 'Uśpiony: stoi, dopóki wróg nie stanie obok albo go nie trafi', marker: 'dormant', buff: true });
  // Rój Puszczy: the caterpillar that has turned into a butterfly.
  if (s.winged) out.push({ label: 'Motyl Korzenny: po przepoczwarzeniu lata do końca bitwy', marker: 'winged', buff: true });
  // Bractwo Przypływu: the pearl shield and the turtle in its shell.
  if (s.pearl) out.push({ label: `Perłowa tarcza: pochłonie ${s.pearl} obrażeń z ciosów`, marker: 'pearl', buff: true, value: `${s.pearl}` });
  if (s.shelled) out.push({ label: 'W skorupie: nie traci Ż do swojej następnej aktywacji', marker: 'shelled', buff: true });
  // What a treasure or an artifact gives until the end of the battle.
  if (u.gear?.thorns) out.push({ label: `Ciernie: kto zrani wręcz, traci ${u.gear.thorns} Ż`, marker: 'thorns', buff: true, value: `${u.gear.thorns}` });
  if (u.gear?.regen) out.push({ label: `Odzyskuje ${u.gear.regen} Ż na początku rundy`, marker: 'renewal', buff: true, value: `+${u.gear.regen}` });
  if (u.gear?.lastStand) out.push({ label: 'Raz w tej bitwie zostanie z 1 Ż, zamiast polec', marker: 'last_stand', buff: true });
  if (s.damageReduction < 0) out.push({ label: `+${-s.damageReduction} otrzymanych obrażeń`, marker: 'brittle', buff: false, value: `+${-s.damageReduction}` });
  else if (s.damageReduction) out.push({ label: `−${s.damageReduction} otrzymanych obrażeń`, marker: 'stone_skin', buff: true, value: `−${s.damageReduction}` });
  return out;
}

/** Small painted medallion with its value on a parchment tab. */
export function StatusBadge({ st, size = 22 }: { st: StatusInfo; size?: number }) {
  return (
    <span title={st.label} style={{ position: 'relative', width: size, height: size, flex: 'none', display: 'inline-block', filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.55))', animation: 'pop-in 0.3s ease-out both' }}>
      <img src={asset(`markers/${st.marker}.png`)} alt="" style={{ width: size, height: size, objectFit: 'contain', display: 'block' }} />
      {st.value && (
        <span
          className="parch"
          style={{ position: 'absolute', left: '50%', bottom: -7, transform: 'translateX(-50%)', padding: '0 3px', borderRadius: 3, border: '1px solid #B88A35', fontSize: 10, fontWeight: 800, lineHeight: '11px', color: st.buff ? '#1D5233' : '#7A1418', whiteSpace: 'nowrap' }}
        >
          {st.value}
        </span>
      )}
    </span>
  );
}

/** Right button on a unit in battle: its card with the current values, Życie and every effect on it. */
export function UnitDetails({ u }: { u: BattleUnit }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: 280 }}>
      <UnitCard unitId={u.defId} duel={Boolean(u.ability)} width={280} hp={u.hp} attack={unitAttackBase(u)} speed={unitSpeed(u)} digital={u.digital} />
      <div className="plate slate" style={{ padding: '8px 12px', borderRadius: 10, boxShadow: '0 0 0 2px #B88A35, 0 8px 18px rgba(0,0,0,0.6)' }}>
        <HpBar hp={u.hp} max={u.maxHp} />
        <div style={{ fontSize: 15, color: '#F7EDD2', marginTop: 6 }}>
          <StatIcon stat="Ż" light /> {u.hp}/{u.maxHp}
          {u.abilityUsed && (
            <>
              {' · '}
              <Marker name="ability_used" size={18} title="Zdolność zużyta" /> zdolność zużyta
            </>
          )}
        </div>
        {statusList(u).length === 0 && !u.abilityUsed && <div style={{ fontSize: 14, color: 'var(--muted)', marginTop: 4 }}>Bez dodatkowych efektów.</div>}
        <StatusChips u={u} />
      </div>
    </div>
  );
}

/** The effects on a unit as signs in a row (the panel beside the arena); what each one does is in its hint. */
export function StatusSigns({ u, size = 32 }: { u: BattleUnit; size?: number }) {
  const list = statusList(u);
  if (!list.length && !u.abilityUsed) return null;
  return (
    <div className="unit-row-effects">
      {list.map((x) => <StatusBadge key={x.label} st={x} size={size} />)}
      {u.abilityUsed && <Marker name="ability_used" size={size} title="Zdolność zużyta" />}
    </div>
  );
}

export function StatusChips({ u }: { u: BattleUnit }) {
  const list = statusList(u);
  if (!list.length) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
      {list.map((x) => (
        <div key={x.label} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, lineHeight: 1.15, color: x.buff ? '#BFE6B0' : '#F2B6AA' }}>
          <StatusBadge st={{ ...x, value: undefined }} size={18} />
          <StatText text={x.label} />
        </div>
      ))}
    </div>
  );
}
