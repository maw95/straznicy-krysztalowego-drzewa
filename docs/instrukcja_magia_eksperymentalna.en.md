# Manual: experimental magic (draft to paste)

**Paste when the experimental magic (the `experimental` rules flag, docs/MAGIA_ZYWIOLOW.md) goes into the game.** Until then `src/content/instrukcja.en.md` describes only what is in the release. English counterpart of `docs/instrukcja_magia_eksperymentalna.pl.md`.
How to paste:

1. Replace the `## Magic` chapter in `src/content/instrukcja.en.md` with everything from the `## Magic` heading below (the old spells repeated here stay unchanged; the schools and new spells are added).
2. Append the two paragraphs of the "Artifacts" part (below the chapter) to the end of `### Artifacts` in the chapter "Heroes and growth".
3. Update `@words:` (the line under `## Magic` is ready) and the `@words:` of the chapter "Heroes and growth" (add: lore, sets, hood, pilgrim).
4. Do the same in `instrukcja.pl.md` (ready text: `docs/instrukcja_magia_eksperymentalna.pl.md`) in the same commit; `tests/manual.test.ts` compares the chapters of both files.
5. The numbers come from the code (`src/engine/spellsElemental.ts`, `magic.ts`, `artifactsElemental.ts`, `growth.ts`), not from the design document; the "damage" texts on screen are scaled to the battle scale, so in the game they may look bigger.

---

## Magic
@words: magic, spell, spells, mana, spellbook, mage tower, circle, school, element, fire, water, air, earth, fourth circle, crystal spire, lore, spell power, trade-off, magic missile, healing, slow, stone skin, fireball, surge, thunder, curse, shield, inspiration, vision, quicken, portal, spark swarm, wrath ember, ring of flame, flame cry, ash brand, battle fever, wrath of the sun, ember rebirth, clear dew, frost touch, rime breath, lake mirror, renewing rain, ice shackles, soul tide, deep freeze, light step, gust, wind call, spark beam, charging wind, wind trail, tempest, winds of fate, stone feet, root grip, crystal scale, crystal dust, ground tremor, heart of the mountain, crystal citadel, verdict of stone, unweave, mana drain

Every hero has **mana**: 3 plus 1 for each of their levels (sages 3 more). At the end of a round 1 mana point comes back, and a hero who **ends the turn in an own settlement** (spends the night there) gets all their mana back. Main heroes know the **Magic Missile** from the start; further spells are taught by the **mage tower** (a settlement building; each upgrade opens the next **circle**: the Great Mage Tower the second, the Archmage Tower the third, and the fourth is the **Crystal Spire**). A first-circle spell costs 3 gold, a second-circle one 5 gold and 1 Dust, a third-circle one 8 gold and 2 Dust, a fourth-circle one 12 gold and 3 Dust. The fourth level of the tower costs 14 gold, 5 ore and 6 Dust. The hero whose turn it is learns it.

### Schools of the elements
Spells belong to four **schools**: **Fire** (attack and damage), **Water** (healing, cold, control), **Air** (speed, movement, lightning) and **Earth** (defence and endurance), plus **general spells** with no school (Magic Missile, Vision, Portal, Unweave, Mana Drain). The old spells have a school too: Fire has Fireball and Inspiration, Water has Healing, Slow and Curse, Air has Surge, Thunder and Quicken, Earth has Stone Skin and Shield.

**Every mage tower teaches two schools**, its own for its settlement (fixed for the whole game): the settlement window shows "Schools of this tower". The tower teaches the spells of those two schools and the general spells, up to the circle equal to its level. Whoever wants the whole book needs towers in several settlements.

**Spell power** is a bonus to damage and healing: +1 for every 3 levels of the hero, +1 for a sage, and also artifacts and the skill Lore (below). The power of the Water school also strengthens Slow.

### Spells in battle
In their activation a hero casts **one spell**, besides moving and attacking: choose a spell from the "Spells" bar, then point to a target. The numbers below are the base ones, without spell power. A **trade-off** is a spell where the target gains one trait at the cost of another; it can be cast on an ally and on an enemy.

**General and old spells**
- **Magic Missile** (2 mana): 3 damage to any enemy.
- **Healing** (2, Water): an ally regains 4 Health.
- **Slow** (1, Water): an enemy has −2 Speed in this and the next two battle rounds, so it also acts later in the order; it also shortens movement abilities (flight, hop, leap, teleport). A new cast does not add up, it renews the time.
- **Stone Skin** (2, second circle, Earth): until the end of the battle blows at the ally are 1 weaker.
- **Fireball** (3, second circle, Fire): 2 damage to the target and everyone standing next to it, yours too.
- **Surge** (3, second circle, Air): an ally gets an extra activation at once.
- **Thunder** (4, third circle, Air): 5 damage to a chosen enemy, the lightning jumps to the nearest other one (2 damage).
- **Curse** (3, third circle, Water): an enemy has −1 Attack until the end of the battle.
- **Shield** (3, third circle, Earth): the first blow at a chosen ally is absorbed completely.
- **Inspiration** (3, third circle, Fire): an ally has +2 Attack in its next activation.
- **Unweave** (2, second circle): strips the effects of spells from the chosen unit: the boosts from an enemy, the weakenings from an ally.
- **Mana Drain** (2, third circle): the enemy hero loses 3 mana and yours regains 2.

**Fire**
- **Spark Swarm** (2, first circle): 2 damage to the chosen enemy and 1 to every enemy next to it.
- **Wrath Ember** (1, first circle): trade-off: the target has +2 Attack until the end of the battle, but every blow against it deals 1 more.
- **Ring of Flame** (3, second circle): 4 damage to every enemy standing next to the hero.
- **Flame Cry** (2, second circle): the chosen ally and the allies next to it have +2 Attack in their next attack.
- **Ash Brand** (3, third circle): the enemy burns: at the start of its next two activations it loses 2 Health each time.
- **Battle Fever** (4, third circle): all allies have +1 Attack until the end of the battle, but each loses 1 Health (nobody falls from it).
- **Wrath of the Sun** (6, fourth circle): 6 damage to the chosen enemy and the enemies next to it, 3 damage to enemies two hexes away. Allies are not harmed.
- **Ember Rebirth** (5, fourth circle): every ally that falls in this battle rises once with full Health.

**Water**
- **Clear Dew** (2, first circle): an ally regains 2 Health and is freed of slows, roots, poison, flames, stun and weakening.
- **Frost Touch** (2, first circle): trade-off: the target has −2 Attack until the end of the battle (not below 1), but regains 3 Health.
- **Rime Breath** (3, second circle): the chosen enemy and the enemies next to it take 1 damage each and have −2 Speed in their next activation.
- **Lake Mirror** (1, second circle): the next ranged attack against the chosen ally deals no damage.
- **Renewing Rain** (2, third circle): every ally regains 3 Health.
- **Ice Shackles** (3, third circle): an enemy takes 2 damage and loses its next activation.
- **Soul Tide** (4, fourth circle): up to 3 of the most recently fallen supports rise with full Health next to the hero, and every ally regains 3 Health. Once per battle.
- **Deep Freeze** (6, fourth circle): every enemy takes 2 damage, cannot move in its next activation, and has −2 Speed until the end of the battle.

**Air**
- **Light Step** (1, first circle): trade-off: the target has +2 Speed, but −1 Attack until the end of the battle.
- **Gust** (1, first circle): an enemy up to 3 hexes from the hero takes 2 damage and is pushed back 2 hexes.
- **Wind Call** (1, second circle): the chosen ally flies to a free hex up to 4 from the hero, preferably right next to an enemy (ideally a dangerous and fragile one). A player points to the landing hex; the computer chooses it by itself.
- **Spark Beam** (3, second circle): the chosen enemy and the two nearest other enemies take 1 damage each.
- **Charging Wind** (3, third circle): all allies have +1 Speed until the end of the battle and +2 Attack in their next attack.
- **Wind Trail** (3, third circle, on the map): this turn every hex costs the hero 1 move point.
- **Tempest** (6, fourth circle): every enemy takes 4 damage.
- **Winds of Fate** (4, fourth circle): every ally (not the hero) gets an extra activation right now, one after another, and has +3 Attack in its next attack.

**Earth**
- **Stone Feet** (2, first circle): trade-off: blows against the chosen unit are 2 weaker until the end of the battle, but it has −2 Speed.
- **Root Grip** (1, first circle): an enemy takes 1 damage and cannot move in its next activation.
- **Crystal Scale** (2, second circle): an ally has +3 max Health and +3 Health until the end of the battle.
- **Crystal Dust** (2, second circle): the next attack of the chosen enemy and of every enemy next to it is 3 weaker.
- **Ground Tremor** (3, third circle): every non-flying enemy up to 3 hexes from the chosen enemy takes 3 damage.
- **Heart of the Mountain** (3, third circle): until the end of the battle an ally is immune to slow, roots, stun and being moved, and blows against it are 2 weaker.
- **Crystal Citadel** (6, fourth circle): until the end of the battle every ally has +1 max Health and +1 Health, and blows against it are 1 weaker.
- **Verdict of Stone** (5, fourth circle): an enemy support (not the hero) with at most 9 Health falls at once; a stronger one takes 4 damage.

Units immune to an effect (for example to fire, ice, roots or being pushed back) do not get it, and the battle log says so.

### Spells on the map
In the hero's turn: **Vision** (2 mana) reveals tiles within a radius of 3, **Quicken** (2) gives +2 movement points this turn, **Portal** (4, second circle) takes the hero to the nearest settlement of their own and ends their move, and **Wind Trail** (3, third circle) makes every tile cost 1 movement point this turn.

### Lore
From the level Kingdom a hero may choose **Lore** of one school at a level-up: **of Fire, Water, Air or Earth**. It is a skill with three ranks:
1. Spells of this school are 1 stronger.
2. Spells of this school cost 1 mana less (at least 1).
3. A bonus of the school. **Fire:** after a fire spell the hero has +1 Attack in its next attack. **Water:** a water spell also heals the hero for 2 Health. **Air:** once per battle, after an air spell the hero may cast a second spell in the same activation. **Earth:** after an earth spell, blows against the hero are 1 weaker until its next activation.

---

## To paste into "Artifacts" (chapter "Heroes and growth")

Magic has artifacts of its own: **29 new items** (common, rare and legendary), among them five **sets** that already work from two pieces. The hero card shows how many pieces of a set you wear ("2/3 of the set").

| Set | Pieces | Bonus of 2 pieces | Bonus of the full set |
|---|---|---|---|
| **Robes of the Star Circle** | Seer's Hood (helmet: +2 mana, +2 Health), Star Cloak (armour: +1 mana at the end of a round), Root Staff (weapon: spells +2 power, −1 Attack) | +1 spell power | once per battle a second spell in the same activation |
| **Gems of the Elements** | Ember Sceptre (weapon: +1 Attack, fire +1 power), Tide Robe (armour: +1 Health, water +1), Gale Sandals (boots: +1 Speed, air +1), Boulder Shield (shield: Defence 1, earth +1) | +2 mana | (4 pieces) +1 power of all spells |
| **Blood Oath** | Mask of Wrath (helmet: +2 Attack, the first attack in the battle another +2; −1 Speed), Blood Blade (weapon: +3 Attack, −1 Health), Rush Boots (boots: +2 Speed, +1 Attack, −1 Health) | +2 Attack | a hero who defeats an enemy regains 6 Health |
| **Spellhunter's Garb** | Hood of Silence (helmet: enemy spells cast at the hero are 1 weaker), Mirror Buckler (shield: Defence 1, the first enemy spell at the hero has no effect), Mist Boots (boots: +1 Speed, ranged attacks deal 1 less to the hero) | the enemy hero starts the battle with 2 less mana | every enemy spell gives the hero +1 Attack until the end of the battle |
| **Pilgrim's Garb** (common) | Pilgrim's Hat (helmet: reveals tiles within 1 at the start of the turn), Traveller's Cloak (armour: +1 Health, +1 mana at the end of a round), Pilgrim's Boots (boots: +1 movement point on the map) | shrines and camps give +1 XP | +1 movement point |

**Single magic artifacts:** Novice's Headband (helmet, +2 mana), Zealot's Helm (helmet, +2 Attack, −1 Speed), Crown of Branches (legendary helmet, spells +2 power, +2 mana), Hazel Wand (weapon, spells +1 power), Cleaver Axe (weapon, +2 Attack, −1 Speed), Viper Dagger (weapon, +1 Attack, every blow of the hero poisons), Thunder Maul (legendary weapon, +3 Attack, the first blow in the battle stuns the target), Cloak of Focus (armour, +1 mana at the end of a round), Turtle Shell (armour, Defence 2, −1 Speed), Mirror Mail (legendary armour, +2 Health, the first enemy spell cast at the hero hits the caster), Spiked Buckler (shield, Defence 1, an enemy that hits the hero in melee loses 1 Health; −1 Attack), Heavy Boots (Defence 1, −1 Speed), Shadow Boots (+1 Speed, ranged attacks deal 1 less to the hero).
