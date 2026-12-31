// The school (element) of a spell as the screens show it: a painted medal with the element's colour.

import { LORE_OF, schoolOf, type SpellId } from '../engine/magic';
import { SCHOOL_NAMES, SCHOOLS, type School } from '../engine/spellsElemental';
import { SkillIcon } from './growthUi';

/** A general spell belongs to no school. */
export type SchoolKey = School | 'general';
export const schoolKey = (id: SpellId): SchoolKey => schoolOf(id) ?? 'general';
export const SCHOOL_KEYS: SchoolKey[] = [...SCHOOLS, 'general'];
export const SCHOOL_LABELS: Record<SchoolKey, string> = { ...SCHOOL_NAMES, general: 'Czary ogólne' };

export const SpellSchoolIcon = ({ school, size }: { school: SchoolKey; size: number }) => (school === 'general' ? null : <SkillIcon skill={LORE_OF[school]} size={size} />);

/** The enamel tag with the medal and the name of a spell's school. */
export const SpellSchoolTag = ({ spell }: { spell: SpellId }) => (
  <span className={`spell-school ${schoolKey(spell)}`} data-spell-school={schoolKey(spell)}><SpellSchoolIcon school={schoolKey(spell)} size={20} /><span>{SCHOOL_LABELS[schoolKey(spell)]}</span></span>
);
