/**
 * Where the number of a blow comes from: the unit's own attack, what its abilities, treasures and place add or take, and what the target's armour and
 * reactions stop. Nothing when the blow is simply the unit's attack.
 */
export function blowParts(attack: number, blow: number, damage: number): string | undefined {
  const bonus = blow - attack;
  const stopped = blow - damage;
  if (!bonus && stopped <= 0) return undefined;
  return [`atak ${attack}`, ...(bonus > 0 ? [`premie +${bonus}`] : bonus < 0 ? [`kary −${-bonus}`] : []), ...(stopped > 0 ? [`osłona −${stopped}`] : [])].join(' · ');
}
