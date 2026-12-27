// The two collections of the rules window: the artifacts (sets first, then every piece by its slot) and the spells (by circle, with filters by circle
// and by school). Both show everything the game has, the magic of the elements (from the Królestwo level) too.

import { useState } from 'react';
import { ARTIFACT_QUOTES } from '../content/quotes';
import { KINGDOM } from '../engine/kingdom';
import { ALL_SPELL_IDS, LORE_OF, MAGIC, schoolOf, SPELLS, spellIconId, type SpellId } from '../engine/magic';
import { ALL_ARTIFACTS, ALL_SETS, ARTIFACT_BY_ID, RARITY_NAMES, type SetDef } from '../engine/sites';
import { SCHOOL_NAMES, SCHOOLS, type School } from '../engine/spellsElemental';
import { asset } from './common';
import { details } from './details';
import { artifactDetails, ArtifactMedal, SkillIcon, SLOT_NAMES } from './growthUi';
import { RuleText, StatText } from './markers';
import { useScales } from './statScale';

const ROMAN = ['', 'I', 'II', 'III', 'IV'];

function SetCard({ set }: { set: SetDef }) {
  const scale = useScales();
  return (
    <div className="plate parch rules-set" data-rules-set={set.id}>
      <div className="fancy-name rules-set-name">{set.name}</div>
      {set.experimental && <div className="rules-from">od poziomu VI „Królestwo”</div>}
      <div className="rules-set-pieces">
        {set.pieces.map((id) => ARTIFACT_BY_ID[id]).map((art) => (
          <div key={art.id} className="rules-set-piece" data-set-piece={art.id} {...details(() => artifactDetails(art, scale), { pin: true })}>
            <ArtifactMedal art={art} size={60} />
            <b>{art.name}</b>
            <span>{SLOT_NAMES[art.slot]}</span>
          </div>
        ))}
      </div>
      <div className="rules-set-bonus"><RuleText text={set.bonusText} /></div>
    </div>
  );
}

export function RulesArtifacts() {
  return (
    <div className="rules-collection">
      <div className="rules-note">Stałe wyposażenie bohatera (od poziomu III „Wyprawa”): po jednym na miejsce, w trzech rzadkościach. Rzadszy zastępuje pospolitszy, reszta trafia do plecaka bez limitu miejsc, a zmienia się je na mapie w karcie bohatera.</div>
      <section data-rules-sets className="rules-sets">
        <h3 className="rules-heading">Zestawy artefaktów</h3>
        <div className="rules-note">Od poziomu IV „Osada”. Załóż bohaterowi części jednego zestawu, a dostaniesz premię; licznik „2/3 zestawu” widać przy bohaterze. Prawy przycisk myszy na części pokazuje jej działanie.</div>
        <div className="rules-set-grid">
          {Object.values(ALL_SETS).map((set) => <SetCard key={set.id} set={set} />)}
        </div>
      </section>
      <section data-rules-artifacts className="rules-collection">
        <h3 className="rules-heading">Wszystkie artefakty</h3>
        {(['helmet', 'weapon', 'armor', 'shield', 'boots'] as const).map((slot) => (
          <div key={slot} className="plate parch" style={{ padding: '10px 16px' }}>
            <div style={{ fontWeight: 800, fontSize: 20, marginBottom: 6 }}>{SLOT_NAMES[slot]}</div>
            {ALL_ARTIFACTS.filter((a) => a.slot === slot).sort((a, b) => a.rarity - b.rarity).map((a) => (
              <div key={a.id} className="rules-row" data-rules-artifact={a.id}>
                <ArtifactMedal art={a} size={46} />
                <div>
                  <b className="fancy-name">{a.name}</b> <span className={`rarity r${a.rarity}`}>{RARITY_NAMES[a.rarity]}</span>
                  {a.set && <> <span className="rules-tag">Zestaw: <b>{ALL_SETS[a.set].name}</b></span></>}
                  {a.experimental && <> <span className="rules-from">od poziomu VI „Królestwo”</span></>}
                  <div><RuleText text={a.text} /></div>
                  {ARTIFACT_QUOTES[a.id] && <i className="lore-quote">{ARTIFACT_QUOTES[a.id]}</i>}
                </div>
              </div>
            ))}
          </div>
        ))}
      </section>
      <div className="rules-note"><StatText text={`Skąd się biorą: skrzynie na mapie (artefakt zamiast ${KINGDOM.chestGold} zł), kapliczki, chatki z zadaniami, łup z pokonanego bohatera i targ w osadzie (ceny ${KINGDOM.artifactPrice.map((n) => `${n} zł`).join(' / ')} według rzadkości; legendarne od poziomu V także za Gwiezdny Pył).`} /></div>
    </div>
  );
}

/** A general spell belongs to no school. */
type SchoolKey = School | 'general';
const schoolKey = (id: SpellId): SchoolKey => schoolOf(id) ?? 'general';
const SCHOOL_KEYS: SchoolKey[] = [...SCHOOLS, 'general'];
const SCHOOL_LABELS: Record<SchoolKey, string> = { ...SCHOOL_NAMES, general: 'Czary ogólne' };
const SpellSchoolIcon = ({ school, size }: { school: SchoolKey; size: number }) => (school === 'general' ? null : <SkillIcon skill={LORE_OF[school]} size={size} />);

export function RulesSpells() {
  const [circle, setCircle] = useState<number | null>(null);
  const [school, setSchool] = useState<SchoolKey | null>(null);
  const circles = MAGIC.price.map((_, i) => i + 1);
  const shown = circles
    .filter((c) => circle === null || c === circle)
    .map((c) => ({
      circle: c,
      spells: ALL_SPELL_IDS.filter((id) => SPELLS[id].circle === c && (school === null || schoolKey(id) === school))
        .sort((a, b) => SCHOOL_KEYS.indexOf(schoolKey(a)) - SCHOOL_KEYS.indexOf(schoolKey(b))),
    }))
    .filter((c) => c.spells.length > 0);
  const chip = (key: string, label: string, on: boolean, pick: () => void, icon?: SchoolKey) => (
    <button key={key} type="button" className={`btn plate parch rules-chip ${on ? 'on' : ''}`} aria-pressed={on} data-spell-filter={key} onClick={pick}>
      {icon && <SpellSchoolIcon school={icon} size={24} />}<span>{label}</span>
    </button>
  );
  return (
    <div className="rules-collection" data-rules-spells>
      <div className="rules-filters">
        <div className="rules-filter" role="group" aria-label="Krąg">
          <span className="lbl">Krąg</span>
          {chip('circle-all', 'Wszystkie', circle === null, () => setCircle(null))}
          {circles.map((c) => chip(`circle-${c}`, ROMAN[c], circle === c, () => setCircle(c)))}
        </div>
        <div className="rules-filter" role="group" aria-label="Szkoła">
          <span className="lbl">Szkoła</span>
          {chip('school-all', 'Wszystkie', school === null, () => setSchool(null))}
          {SCHOOL_KEYS.map((s) => chip(`school-${s}`, SCHOOL_LABELS[s], school === s, () => setSchool(s), s))}
        </div>
      </div>
      {/* With a filter on, the found spells come right under it (a low phone screen has no room for both). */}
      {circle === null && school === null && (
        <div className="rules-note">
          <StatText text={`Czary (od poziomu VI „Królestwo”): uczy ich wieża maga w osadzie, krąg za kręgiem (cena: ${MAGIC.price.map((p, i) => `krąg ${ROMAN[i + 1]} ${p.gold} zł${'dust' in p && p.dust ? ` i ${p.dust} Gwiezdnego Pyłu` : ''}`).join(', ')}). Każda wieża uczy dwóch szkół i czarów ogólnych. Bohater ma ${MAGIC.manaBase} many i 1 więcej za każdy poziom, a na koniec rundy odzyskuje ${MAGIC.regen}. W bitwie rzuca najwyżej jeden czar w swojej aktywacji; obrażenia i leczenie czarów rosną o 1 co ${MAGIC.powerLevels} poziomy bohatera.`} />
        </div>
      )}
      {shown.map(({ circle: c, spells }) => (
        <div key={c} className="plate parch" style={{ padding: '10px 16px' }} data-rules-circle={c}>
          <div style={{ fontWeight: 800, fontSize: 20, marginBottom: 6 }}>{`Krąg ${ROMAN[c]}`}</div>
          {spells.map((id) => (
            <div key={id} className="rules-row" data-rules-spell={id}>
              <img src={asset(`ikony/czary/${spellIconId(id)}.webp`)} alt="" width={46} height={46} style={{ flex: 'none', borderRadius: '50%' }} />
              <div>
                <b className="fancy-name">{SPELLS[id].name}</b>{' '}
                <span className={`spell-school ${schoolKey(id)}`} data-spell-school={schoolKey(id)}><SpellSchoolIcon school={schoolKey(id)} size={20} /><span>{SCHOOL_LABELS[schoolKey(id)]}</span></span>{' '}
                <span style={{ color: '#6B4A22' }}>{SPELLS[id].where === 'map' ? `· ${SPELLS[id].mana} many · na mapie` : `· ${SPELLS[id].mana} many · w bitwie`}</span>
                <div><RuleText text={SPELLS[id].text} /></div>
              </div>
            </div>
          ))}
        </div>
      ))}
      {shown.length === 0 && <div className="rules-note" data-rules-empty>W tym kręgu nie ma czarów tej szkoły.</div>}
    </div>
  );
}
