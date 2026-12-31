# Manual of the computer game

Format: `##` is a chapter, `###` is a part of a chapter. A line starting with `@words:` is not shown and adds keywords to the search. Links to other places have the form `[text](#identifier)`; the identifier is the title in lower case with spaces replaced by dashes. This file is the English translation of `instrukcja.pl.md`: keep both in step (same chapters, same order).

## Start here
@words: introduction, first game, how to play, beginning, new player, quick start, about the game

**Gleamroot: Wardens of the Crystal Tree** is a game about crystals that must return to the Tree before its glow goes out. The Dawn Covenant travels across the map, defeats guardians and collects crystals. The Dark Horde tries to stop it. Battles are fought on an arena of hexes, in turns, unit by unit.

This manual describes the **computer version** as it is now: all complexity levels (from Walk to Empire), the modes, goals, the campaign, the Tournament and online play. The earlier printable manual describes the **board version** and stays untouched: you will find it at the bottom of this page (it is in Polish only).

**If you do not understand something, right-click it** (on a phone, press and hold): the game shows an explanation of the button, unit, hex, treasure or wizard option. Let go and the window goes away.

**Your first time?** Play the **Training** (New game → Training): short guided games, step by step, one for each complexity level ([Training](#training)).

### Your first game in five steps
1. In the main menu click **New game**, choose the **Skirmish** mode and the place **This computer**.
2. Choose the level **Adventure** (the full game without hero development) or **Walk** (very simple duels, from age 5).
3. Choose a small map; on the seats screen leave the player and the computer (the computer leads the Horde, at the difficulty **Fair Fight**, chosen in the map step). The goal is **Crystals to the Tree**.
4. Choose a hero. On the map click neighbouring tiles to walk and press **Space** to end your turn.
5. Step onto a guardian's tile. A battle on the arena begins: place your units, then click a unit and the tile it should move to or attack.

In your first game a short tutorial with hints appears; you can switch it off with the "Tutorial" field in the settings of the main menu. The **Introduction** button in the main menu shows a short story of the game world.

### How to use this manual
- The **table of contents** on the left (at the top on a phone) leads to every chapter. Click a title and the page scrolls to it.
- The **search** above the contents looks for keywords in the whole manual. Type a few letters of a word (the ending does not matter); the results show in which chapter the word was found and lead there with one click.
- The cards of units, treasures and artifacts, the list of spells, and the descriptions of places on the map, are in the other tabs of the "Rules and cards" window. This manual does not repeat them.

## Main menu
@words: menu, buttons, novel, chronicle, new game, campaign, roguelike run, load, credits, introduction, for testers, start screen, flag, language

The main menu has two big buttons:
- **New game:** the second page asks for the **mode**: skirmish, arena ([Game modes](#game-modes)), the **Campaign** (ten faction campaigns of eight scenarios each, [Campaign](#campaign)) or the **Tournament** (eight arena battles in a row, one life, [Tournament](#tournament)); **My maps**, the [map editor](#map-editor), is here too. Skirmish and arena lead on to the game wizard (chapter [New game wizard](#new-game-wizard)); the Campaign and the Tournament have screens of their own.
- **Load a game:** returns to a saved game: the last one (autosave), one saved under a name, or one from a file. A Tournament in progress has an entry there, "Tournament in progress", with a "Resume" button.

At the bottom of the menu there is a small **Board version** link: it follows the same path (mode, place, wizard), but you play the board version ([New game wizard](#new-game-wizard)).

At the top there are five smaller buttons: **Rules and cards** (this window), **Introduction** (a short story of the game world), **The novel** (the whole story of the world, to read here or as a PDF), **Chronicle** (the peoples, characters and places you already know; the number on the button counts new entries, [The novel and the Chronicle](#the-novel-and-the-chronicle)) and **For testers** (information for testers, statistics of your games and a window for remarks that go to the author). In the top right corner: the **flags** that change the language (Polish and English), full screen and music. In the bottom right corner of the menu you see your statistics from this browser, and in the bottom left the version number: a click opens the history of changes. The **Credits** button shows the creators of the game, the authors of the music with their licences, and a note that the graphics, animations and sounds were made with the help of AI tools.

## New game wizard
@words: wizard, new game, settings, version, level, mode, goal, map, players, difficulty, map shape, map size, bots, bot level, hints

Before the wizard you choose the **mode** (the menu's second page: skirmish or arena) and **where you play**: on this computer (against computer opponents, or several players at one screen) or **online** with friends ([Online play and ranking](#online-play-and-ranking)). The wizard then leads through consecutive pages. The **Back** button returns to the previous one, and some choices (level, goal) move on at once when clicked.

1. **Complexity level** (except in the arena): from Walk to Empire ([Complexity levels](#complexity-levels)) or **Custom settings** ([Custom settings](#custom-settings)).
2. **Map** (except in the arena): in a digital skirmish three buttons: **Random**, **Ready scenario** and **My map** (a map from the [map editor](#map-editor)). With a random map you choose the shape (triangle, rectangle, ring, islands) and the **size**. A few combinations of a goal and a map are too uneven (measured over 400 games each: one side wins more than 10 percentage points too often, counting the measurement's margin). A goal that is uneven on the chosen map for any number of players is greyed out (for example Survival on the Small and Medium triangle, or Artifact on the Small ring). A goal that is uneven only with one player a side (or only with two or more) has a note on its card, and the seats page holds the start until the table changes: the **Add a bot to every side** button does it in one click. This holds for example for Conquest on the Small map and for Crystals on the Huge and Giant islands with one player a side. With **Custom settings** nothing is blocked; the game only warns. **Ready scenario** (in a skirmish) shows a list of hand-drawn maps of that level, each with a goal of its own, as in the classic strategy games: a size filter and a table on the left, the scouts' map, the story and the victory conditions on the right (the map with its legend shows the shape of the land, the bases, the goal, the water with its crossings and the longer ridges; single rocks, guards and treasures you discover only in the game); a scenario has its own goal, so after it you go straight to the seats. Every goal has at least five scenarios; Walk and Adventure have small crystal maps of their own. With a random map, Walk, Adventure and the board version choose only the size ([Adventure map](#adventure-map)).
3. **Goal of the game** (from the Expedition level, after a random map, [Goals of the game](#goals-of-the-game)).
4. **Players** (on the last screen, "Seats at the table"): there are two seats at first, a person and a computer. The **+ Add player** button adds more (computers) and the small cross beside a player removes one (the first player and the last two seats of a rivalry cannot be removed). You choose the faction and the hero by clicking crests and portraits; the **golden question mark** (first from the left, selected by default where the sides play alike) means a draw when the game starts (a random faction always means a random hero too); a place with a random faction has a blue background. The panel on the right shows the chosen faction: the commanders for hire in the tavern and the supports, and below them the card and description of the one you point at. For each player, **Who is playing** says whether a person at this computer or the computer (a bot) controls it. For a human player there is a **Help** button ([Family mode](#family-mode)), and for a bot in a skirmish the **bot level** ([Difficulty levels](#difficulty-levels)). In the goals **Crystals to the Tree** and **Survival** the sides have different tasks, so the seats stand in two columns named by the role ("Save the Tree" and "Perform the ritual", "Defenders" and "Attackers"). Under **The team's faction** you choose its crest, and below, under **Players**, you set the players: in a digital skirmish each role may go to any of the ten factions (choosing the other column's faction swaps the two), and the question mark draws it for the whole team. **+ Add player** under a column adds a bot to it, and the **⇄ Change team** button moves a player to the other team. In an online game the number of players is set in the wizard.
5. **Difficulty** of the computer: in a skirmish it is chosen once for all the bots, in the "Map and difficulty" step, on the arena and in the board version in a wizard step of its own ([Difficulty levels](#difficulty-levels)).

**Version:** you play the **digital** version by default (units in 2D graphics with animations, a hex arena, all complexity levels). The **board version** (a faithful board game: 3D figures, unchanged rules and four map sizes; no complexity levels and no goal choice) is a link on the menu's first page. The choice of the version holds for that game only.

On every page the right mouse button (a long press on a phone) explains what the choice does.

## Complexity levels
@words: level, walk, adventure, run, settlement, principality, kingdom, empire, level I, level II, level III, level IV, level V, level VI, level VII, complexity, ladder

The level chooses **how many mechanics** the game has. Each next level adds new ones to the previous one. Levels II–VII play full battles on the arena; Walk consists of duels on a board.

| Level | Name | What is added |
|---|---|---|
| I | **Walk** | For the youngest (from age 5): short duels on a board, without abilities and the Horde's ritual. A fallen hero is replaced by a reserve. |
| II | **Adventure** | The rules of the board game: 3 vs 3 battles on the arena, abilities, treasures, crystals to the Tree. |
| III | **Run** | Hero development (levels, skills), artifacts, objects on the map, neutrals with rewards, a choice of goal and map. |
| IV | **Settlement** | Settlements, gold, buildings, recruiting supports. |
| V | **Principality** | Wood, ore and Star Dust, the forge, huts with quests, defence of settlements (moat, walls, catapult), the goal Conquest. |
| VI | **Kingdom** | A second hero (a commander from the tavern), magic and spells, hero types, specialities, skill branches. |
| VII | **Empire** | Shards of the Primal Spark and the goal Relic, faction mechanics and buildings, a choice of units, a legendary unit. |

The board version has one level, corresponding to Adventure (in the board wizard the easiest level is called "Easy", while in the digital one it is Walk).

From level III the Health and Attack numbers on the cards are **three times larger** than in the board game, so that small bonuses from skills and artifacts make sense. The pace and balance of the game are the same as with small numbers. **Note:** the numbers of Health, Attack and damage in this manual (for example "+1 Attack", "2 damage") are given on the board game's scale; from the level Run on, you will see them multiplied by 3 on the screen (+3 and 6 in these examples). Speed, ranges, movement points and mana are not multiplied.

## Difficulty levels
@words: difficulty, idyll, fair fight, challenge, torment, hell, easy, normal, hard, very hard, rabbit, wolf, bear, dragon, devil, points, ranking, computer, handicap

Difficulty says how well the **computer** plays. In a skirmish you choose it once, in the "Map and difficulty" step, and it applies to all the bots alike (Fair Fight by default), also to a bot playing in one team with you. A game of people only has no difficulty and no help for anyone. The rules are the same on every level.

- **Idyll** (rabbit, easy): the bot often makes mistakes in particular places: it strays from its way on the map, hits the weaker target, moves in battle without looking at the danger, takes on a stronger enemy, walks past treasures, takes the second-best skill or lets a purchase in a settlement go.
- **Fair Fight** (wolf, normal): the bot plays well, but makes the same mistakes now and then.
- **Challenge** (bear, hard): the bot hardly ever makes a mistake.
- **Torment** (dragon, very hard): the bot hardly ever makes a mistake, and a side played by bots only has an advantage: 2 more random treasures at the start, income one and a half times larger, and on levels with settlements extra resources at the start (3 wood, 3 ore, 2 Dust). From Expedition up the main hero also gets 2 artifacts. With the goal Control points on large maps it has 1 treasure more.
- **Hell** (devil, extremely hard): the bot makes no mistakes at all, and the advantage of a side played by bots only is the biggest: 3 more random treasures at the start (6 on the levels without settlements), double income, more resources at the start (5 wood, 5 ore, 3 Dust) and, from Expedition up, 3 artifacts for the main hero. With the goal Control points on large maps it has 4 treasures more.

The computer's units have the same Health as yours on every level.

In the goals where the sides play alike (control points, Boss, Artifact, Conquest, Relic), the goal itself is fair. In the goals with two roles (Crystals to the Tree, Survival) the game evens out the roles, whoever plays them.

On the arena the difficulty is chosen in the wizard, from the same five levels. Torment is a computer that makes no mistakes in its choices and has an edge at the start, and in Hell that edge is the biggest: in the 3 vs 3 battle the computer drafts two more treasures, and in the 6 vs 6 its hero has more mana, spells and artifacts, while you field one support less. The board version has its own levels from the printed rulebook (Easy, Normal, Hard).

For a win you get **ranking points**; the harder, the more. On Torment there are one and a half times as many points as on Challenge, and in Hell twice as many (40 at most for one game). Games with custom settings give no points.

## Game modes
@words: mode, skirmish, co-op, rivalry, arena, hot-seat, one screen, bots, computer, 8 players, factions, team

- **Skirmish** (1–8 players): a full game on the map in which you choose the goal, the level, the map, the factions and the players. Some play the Covenant, others the Horde, at most three players per faction; you set who is human and who is the computer at each seat. With one player the computer leads the Horde. So you and your friends can play together against the computer (one side, a shared purse and treasures) or against each other. With seven and eight players each side has a fourth hero (the Silver She-Wolf on the Covenant's side and the Dusk Manticore on the Horde's). The computer player is the same everywhere ([Bots](#evil-automaton-and-bots)).
- **Arena**: one battle without a map ([Arena](#arena)).

The **board edition** keeps the modes of the printed rulebook, including **Co-op** against the evil automaton.

Several players at **one screen** (hot-seat) pass the device around. When opposing sides sit at the table, the hand-over screen hides the faction's treasures; players of one side share their treasures. One person can take several seats and play them in turn. The **Autoplay** option lets bots play for humans as well (useful for watching a game). While you wait for a bot or another online player to move, a small window **"Player … is taking their turn"** with their faction's crest and an hourglass stands in the middle of the screen; the map under it stays visible. Battles nobody at your screen plays (a bot against guardians or another bot, online other players' battles) are not shown: they are fought in the background, and their result shows on the map and in the log.

## Training
@words: training, tutorial, learning, first game, guidance, bubble, step by step, new player, welcome

The training is a set of short games (5–10 minutes) guided **step by step**: the bubble at the top says what to do and why, and the pulsing hex on the map shows where to go. Clicks the step does not ask for are held (the bubble shakes), so you do not get lost in a new game. Each training teaches only what one complexity level adds, so it is best to start with the first one. There are seven trainings, one for each level: Walk (a duel with a guardian), Adventure (a battle on the arena, abilities and treasures), Expedition (experience, artifacts, control points), Settlement (gold, buildings, recruiting), Principality (resources, the market, a garrison, sawmills and mines), Kingdom (the tavern and a commander, the hero type, a spell in battle) and Empire (dwellings, Shards and the Spark Altar). Trainings have no computer opponent, and the map holds only as many crystal guardians as there are crystals to bring. You can repeat finished trainings as often as you like; nothing is locked or unlocked by them, and the Skirmish levels are open from the start.

On the first launch the game offers a training in the welcome window. Later you will find it in the menu: **New game → Training**. The **Turn the guidance off** button in the bubble leaves an ordinary game on the same map.

The bubble and the welcome window also state a rule that works throughout the game: **if something is unclear, right-click it** (on a phone, press and hold).

## Goals of the game
@words: goal, crystals to the tree, control points, survival, boss, artifact, conquest, relic, win, ritual, round limit, draw

You choose the goal in the wizard; from the level Run on there is a choice, on Adventure only the first one is available.

- **Crystals to the Tree** (the default). The Covenant wins when it brings all the crystals to the Crystal Tree (2 with one hero, 3 with two or three). The Horde wins when the round limit runs out, when all the Covenant's heroes fall (from the level Kingdom: and the Covenant has no settlement left), or when it performs the **ritual**: at the end of three consecutive rounds one of its heroes stands on the Tree and all the other living ones next to him. Defeating the Horde's heroes is not enough. The round limit is 8 / 12 / 18 / 24 (small / medium / large / very large map), and more on bigger maps and other shapes.
- **Control points.** Three points lie on the map: the middle one worth 2 and two side ones worth 1 each. The side that has more points at the end of a round (its hero stands on the point) gets the advantage; **several rounds in a row** of advantage give the win (3 rounds on a small and medium map, 4 on a large one, 5 on a very large one, more on the biggest, and 2 more on the levels Kingdom and Empire; the Covenant, which moves first, needs one more). After the round limit the side that held the advantage longer wins; a tie is a draw. Whoever stands on the middle point at the end of a round also gets **1 XP** and, from the level Settlement, **1 gold**. Guards never stand on the points. The points are in sight from the start, but the hexes around them have to be explored like the rest of the map.
- **Survival.** The Covenant wins when a set number of rounds passes (6 / 9 / 14 / 18 on maps S–XL, more on the biggest) and at least one hero is alive. The Horde wins when all the Covenant's heroes fall. Every two rounds a new hero appears in the Horde's base. There are no crystals and no Tree.
- **Boss.** The Boss's lair lies in the middle of the map, in sight from the start (the hexes around it have to be explored like the rest). Both sides challenge it, and its wounds stay between fights. The one who deals the last blow wins. If the Boss survives (the round limit passes or all heroes fall), in a Skirmish the side that dealt it **more wounds** wins. In a Skirmish on the levels Kingdom and Empire the Boss is much stronger (2.5 times the Health, half as much again for each extra player on a side, and +3 Attack): you will not beat it straight from your base, you have to prepare, and usually weaken it in one fight and finish it in the next.
- **Artifact.** An Artifact lies in the middle of the map. Whoever brings it to their **own base** wins. The carrier is 1 movement point slower, and a fallen carrier drops the Artifact, which the next one picks up. When the round limit passes, in a Skirmish the side whose hero carried the Artifact at the end of **more rounds** wins (the same in the campaign). The Artifact's hex is in sight from the start, but the hexes around it have to be explored like the rest of the map.
- **Conquest** (from the level Principality). The side that at the end of a round holds **all the settlements on the enemy's land** wins: his capital and the settlements on his half of the map. Garrisons and walls defend the settlements once the hero leaves. After the round limit the side holding **more settlements on the enemy's land** wins; when level, the one that held them longer over the whole game.
- **Relic** (the level Empire). Shards of the Primal Spark lie on the map, and a defeated hero gives his Shards to the winner. Whoever has them all raises the Spark Altar from them in their own settlement. Raising the Spark Altar wins at once; after the round limit the side carrying more Shards wins ([Empire](#empire)).

So in goals other than Crystals, after the round limit the side that had more decides it: rounds of advantage, wounds dealt to the Boss, rounds with the Artifact, enemy settlements or Shards. It is a draw only when the sides are exactly level.

**When all heroes fall.** In a two-sided Skirmish and in the campaign, in the goals Control points, Artifact, Conquest and Relic, the side that has lost all its heroes loses, whichever seat at the table it holds. In the Boss goal beating the rivals does not end the game: whoever is left still has to slay the Boss (when all heroes of all sides fall, the wounds dealt decide). When the last heroes of both sides fall in one battle, the winner of that battle wins, and a drawn battle goes to the second side. In these goals neither side gets starting treasures for the size of the map either.

**On the levels Kingdom and Empire** (in every goal but Survival) a side without living heroes **stays in the game while it holds at least one settlement**: in the turn of the fallen main hero the player may only ransom a hero in the tavern, hire a commander or build ([Kingdom](#kingdom)). Only a side without heroes and without settlements loses.

## Adventure map
@words: map, shape, triangle, rectangle, ring, islands, bridge, size, XS, XL, XXL, giant, rows, terrain, movement, movement points, discovering, fog, base, tree, round, turn, round track

### Shapes and sizes
The map is made of hexes. The Crystal Tree stands on the map only in the goal **Crystals to the Tree**; in every other goal its hex is ordinary ground (in Control, Boss and Artifact the middle point, the lair or the Artifact stands there). Without the Tree, the middle hex starts hidden like the rest of the map, unless the goal itself shows it. The shapes:
- **Triangle** (as in the board game): the Tree at the top, the Covenant's base in the bottom left corner, the Horde's in the bottom right.
- **Rectangle:** the bases in the middle of the shorter sides, the Tree in the centre.
- **Ring:** a hoop around a lake, the Tree and both bases on three corners.
- **Islands:** three lands (the Covenant's, the Tree's, the Horde's) separated by water, with a few bridges.
- **Ready-made maps** (the wizard's scenarios, e.g. "Stone Circle", "Isles of Mist", "Roof of the World", and the campaign maps): drawn by hand, each with its own goal, size and level. They have two bases, so at most two factions sit at the table.

Sizes in the digital version (six, counted in rows of the triangle): **XS** very small (8 rows), **S** small (11), **M** medium (14), **L** large (17), **XL** huge (20) and **XXL** giant (24 rows, 300 tiles). The board version has its own four: **S** small (6 rows), **M** medium (8), **L** large (11) and **XL** very large (14). The size determines the number of tiles, the round limit, and the number of treasures, settlements and encounters with neutrals. On the levels Kingdom and Empire, where fallen heroes come back, the round limit is longer: one and a half times in the goals Control points, Conquest and Artifact, twice in the Relic, two and a half times in the Boss.

### Movement
In every round each living hero has one turn. By default a hero has **3 movement points** (skills, artifacts and some places raise this supply). Easy terrain (glade, forest, road) costs 1, hard terrain (swamp, pit) 2. Mountains, water, chasms, dead thicket and thorns are impassable; bridges lead across water. Unused points are lost. The number in the bottom corner of a tile says how many movement points it takes to get there, and crossed swords mean that entering starts a fight. The sign in the top corner shows what stands on the tile; for a mine, a sawmill and a spring it is the resource they give.

You click a tile and the hero walks along the path whose cost you pay in points. Stepping onto a tile **reveals the neighbouring tiles**. **Fog of war:** every faction uncovers the map for itself. You see only the tiles your faction has uncovered (at the start your own base and the Tree); a tile once uncovered stays visible together with whoever stands on it, and enemies on tiles you do not know are not shown. The bots also know only what their faction has uncovered. At one computer every player sees their own map after the device is handed over. At most one hero stands on a tile; the exception is your own base, where several can stand. A treasure from the tile goes to the faction's shared inventory. **Space** or **E** ends the turn, and **U** (or Ctrl+Z) undoes the last step on the map.

### Round
When everyone has finished their turn, the round ends: the Horde's ritual and the round limit are checked, heroes get back 1 mana point, income from settlements arrives, and the diamond on the **round track** moves on (the track works like a clock: one lap is the whole game and each colour is a quarter of it; a diamond marks the current round; games longer than 24 rounds have golden ticks instead of gems, and four long ones divide the game into quarters; the plate in the corner shows the round number and the limit). When **three rounds** are left (the current one included), the track and the remaining rounds pulse amber, and red in the **last round**; the caption under the track says so too (on a phone, next to the round counter on the bottom bar), and at the start of a player's turn a bell sounds (three rounds to go) or a sombre signal (the last round). In your turn the bottom bar (on a large screen) reminds you **what is left**: who can still move and where you can afford a building or a unit. The order of turns in rivalry alternates; in co-op the players move first, then the evil automaton.

### Tile details
Holding the **right mouse button** (on a phone: holding a finger) shows the details of a tile, unit or treasure; when you let go, the window disappears. The descriptions of all places on the map are in the "Map locations" tab.

## Heroes and development
@words: hero, experience, XP, hero level, skills, hero card, artifacts, backpack, artifact sets, lore, sets, hood, pilgrim, chest, shrine, mercenary camp, mana, elixir of rebirth, hero death

### Heroes
Each faction has three heroes (the Covenant: Golden Dragon, Unicorn King, Ancient Bear; the Horde: Black Dragon, Werewolf Lord and Iron Fist Ogre). A hero walks on the map and fights together with supports. Clicking the portrait opens the **Hero card**: the figure between its artifact slots, the numbers it enters a battle with (skills and artifacts included), level, skills, artifacts, speciality and backpack.

### Development (from the level Run)
**Experience points (XP)** are given for: a won fight as much as the beaten side was strong (the measured combat strength of all its units: Health and Attack, but also speed, flight, shooting and the ability; a group of weak beasts about 2, a guardian with its escort about 3, a boss 4–6, and an enemy hero by its team; the window before the fight gives the exact number), a lost one that the hero survived 1, a treasure 1, a shrine 2. The second side at the table (by default the Horde) additionally gets 1 XP at the end of a round, except in a two-sided Skirmish and the campaign in the goals Control points, Boss, Artifact, Conquest and Relic. The thresholds of levels 2–10: 3, 7, 12, 18, 26, 38, 56, 84 and 128 XP.

At every new level you choose one of three skills; the same one chosen again rises by a rank (up to the third). The skills: **Power** (Attack), **Mettle** (Health), **Lightness** (Speed), **Commander** (supports' Health), **Pathfinder** (movement on the map), **Shooter** (Attack of shooters), **Tactician** (placing further forward), **Scout** (reveals tiles around), **Treasure hunter** (more treasures to choose from after a fight with a guardian), **Scholar** (more XP) and **Luck** (random treasures at once). Each faction names them in its own way.

On levels 3, 6 and 9 the **special ability is upgraded** for the heroes of the Covenant and the Horde (the digit II, III, IV on its icon), the Silver She-Wolf (She-Wolf's Family gives more Attack) and the Dusk Manticore (the poison bites longer) included.

### Artifacts
An artifact is permanent equipment of one hero, one per slot: **helmet, weapon, armour, shield, boots**, in three rarities (common, rare, legendary). A rarer one replaces a more common one by itself, and the rest goes to the backpack, which has no limit of places. Artifacts lie in chests, drop from guardians and neutrals, and whoever defeats a hero takes them from them. You can give them to **an ally standing on a neighbouring tile** (Hero card, backpack window). In the Hero card you put an artifact on or take it off with a click, or by **dragging it** between the backpack and its slot on the figure. The full list is in the "Artifacts" tab.

On the level Settlement **artifact sets** appear: four sets of three rare items (Forester's Outfit, Dawn Panoply, Sentinel's Plate, Merchant's Outfit). A complete set of three gives a bonus, and the hero card shows "2/3 of the set".

From the level Kingdom magic has artifacts of its own: **29 new items** (common, rare and legendary), among them five **sets** that already work from two pieces. The hero card shows how many pieces of a set you wear ("2/3 of the set").

| Set | Pieces | Bonus of 2 pieces | Bonus of the full set |
|---|---|---|---|
| **Robes of the Star Circle** | Seer's Hood (helmet: +2 mana, +2 Health), Star Cloak (armour: +1 mana at the end of a round), Root Staff (weapon: spells +2 power, −1 Attack) | +1 spell power | once per battle a second spell in the same activation |
| **Gems of the Elements** | Ember Sceptre (weapon: +1 Attack, fire +1 power), Tide Robe (armour: +1 Health, water +1), Gale Sandals (boots: +1 Speed, air +1), Boulder Shield (shield: Defence 1, earth +1) | +2 mana | (4 pieces) +1 power of all spells |
| **Blood Oath** | Mask of Wrath (helmet: +2 Attack, the first attack in the battle another +2; −1 Speed), Blood Blade (weapon: +3 Attack, −1 Health), Rush Boots (boots: +2 Speed, +1 Attack, −1 Health) | +2 Attack | a hero who defeats an enemy regains 6 Health |
| **Spellhunter's Garb** | Hood of Silence (helmet: enemy spells cast at the hero are 1 weaker), Mirror Buckler (shield: Defence 1, the first enemy spell at the hero has no effect), Mist Boots (boots: +1 Speed, ranged attacks deal 1 less to the hero) | the enemy hero starts the battle with 2 less mana | every enemy spell gives the hero +1 Attack until the end of the battle |
| **Pilgrim's Garb** (common) | Pilgrim's Hat (helmet: reveals tiles within 1 at the start of the turn), Traveller's Cloak (armour: +1 Health, +1 mana at the end of a round), Pilgrim's Boots (boots: +1 movement point on the map) | shrines and camps give +1 XP | +1 movement point |

**Single magic artifacts:** Novice's Headband (helmet, +2 mana), Zealot's Helm (helmet, +2 Attack, −1 Speed), Crown of Branches (legendary helmet, spells +2 power, +2 mana), Hazel Wand (weapon, spells +1 power), Cleaver Axe (weapon, +2 Attack, −1 Speed), Viper Dagger (weapon, +1 Attack, every blow of the hero poisons), Thunder Maul (legendary weapon, +3 Attack, the first blow in the battle stuns the target), Cloak of Focus (armour, +1 mana at the end of a round), Turtle Shell (armour, Defence 2, −1 Speed), Mirror Mail (legendary armour, +2 Health, the first enemy spell cast at the hero hits the caster), Spiked Buckler (shield, Defence 1, an enemy that hits the hero in melee loses 1 Health; −1 Attack), Heavy Boots (Defence 1, −1 Speed), Shadow Boots (+1 Speed, ranged attacks deal 1 less to the hero).

### Places with rewards
From Run on, the map has places used by **the first hero who enters them** (afterwards they are empty): a **shrine** (2 XP), a **mercenary camp** (restores one fallen support of the faction, or gives 1 XP when nobody has fallen) and a **chest** (an artifact, and from the level Settlement a choice of an artifact or 3 gold). Run alone also has small finds: a **campfire** (1 XP) and an **abandoned wagon** (a treasure), and some chests are kept by **weak guards**: whoever beats them gets the usual loot and opens the chest at once. The number of such places grows with the size of the map. More of them (mill, well, depot, huts) are there from the level Principality.

### Hero death
A fallen hero is out of the game until the end of the match, unless the **Elixir of Rebirth** (a treasure) brings them back: on the map it resurrects a hero on a free tile next to the drinker, or restores a support. **Each hero rises this way only once per match** (on the map and in battle); the elixir will not raise the same hero a second time. The fallen hero's crystals stay on the battlefield. A battle result comes with a victory fanfare or the sound of defeat (from the side of the person at the screen; when two people at one screen fight each other, the fanfare). After a lost fight the battle result still shows on the arena; if a player has no living hero left and nothing can bring one back, an "is out of the game" window says why, and only then comes the next person's turn. From the level Kingdom a fallen hero (the main one and the commander) comes back for a ransom in the tavern ([Kingdom](#kingdom)).

## Battle on the arena
@words: battle, arena, fight, unit, activation, speed, attack, health, ability, shooter, flying, large unit, tail, corpse, backstab, obstacles, order, end of battle, movement

### Basic rules
Stepping onto the tile of an enemy hero, a guardian or a group of neutrals starts a battle. A fight costs as many movement points as the terrain cost of the tile, and after a win the hero can walk on. Before the fight a window shows the cards of the opponents (the right mouse button or holding a finger enlarges a card) and a rating of how hard the battle will be. On the arena (without a map) each side fields a **hero and two supports** (six units on the large arena).

**Fight estimate.** Under the right mouse button (a long press on a phone) on an enemy's hex, near or far, and in the "To battle!" window the game says how it would go: **easy** (won every time, with Health to spare), **even** (usually won, but dearly or not always), **dangerous** (usually lost, though not hopeless) or **impossible**. The estimate comes from several fights played by bots, some with small mistakes on your side. It does not spend your treasures (so they may improve your odds), and counts a fight that costs your hero's life as a defeat (though if the team itself can win it, the estimate is never worse than “dangerous”). It is still a hint, not a promise.

The arena is hexes laid out horizontally, 13 columns by 9 rows, with obstacles that block movement and shots. Every land has its own obstacles, and their layout changes from battle to battle (one of 9 prepared ones): there is always a way between the halves, the deployment cells are free, and neither side gets more cover. The unit whose turn it is (and, while deploying, the picked unit) has a thin golden outline round its whole silhouette.

### Placement
First both sides place their units in their **two outermost columns** (the tiles inside the golden line); the attacker starts. You click a unit and then a free starting tile; a click on another of your units (or its tile) swaps the two. The Tactician skill lets you stand further forward.

### Order and activation
Every round each unit has **one activation**, from the fastest (on a tie the defender acts first). In an activation a unit **moves as many tiles as its Speed and attacks**. A move without an attack ends the activation at once. A melee unit keeps its activation after a move only if the move brought it to an enemy in reach; a click on an enemy is a move and an attack in one gesture. A **shooter** does not shoot after moving (it shoots standing still), but it may walk up to an enemy and strike it hand to hand with its full Attack.

### Damage
A blow deals as much damage as the Attack. There are no counterattacks and no dice. A shooter shoots across the whole arena if no **obstacle** covers the target (units do not block a shot); when an enemy stands right next to it, it can attack only that one. **Flying** units fly over obstacles. Holding **Ctrl** over a unit shows where it can get to (blue cells) and whom it can reach (rust). A shooter does not shoot after moving, so its rust cells are all those it can hit from where it stands: no cells hidden by an obstacle, and with an enemy beside it only the neighbouring cells. The blue line on the rust cells shows where it can go instead of shooting. So a shooter chooses: **a shot from where it stands, or a move and a blow**. **Armour** (the shield sign beside attack, health and speed) lowers the damage of every blow by the number shown.

### Large units
Some units (for example dragons, bison, horses and the Storm King) are **large and take two hexes**: the head and the tail. Movement is counted for the head, and the tail follows; the lit reach also covers the hexes only the tail can reach (clicking such a hex puts the tail there). When you hover over a movement tile, a dashed frame shows where the tail will lie; the **right mouse button** changes its tile (turns the unit). An attack works from either of the two tiles. During placement a large unit fits whole in the two start columns: a click on a tile of the outer column puts the tail there, of the inner column the head.

### Corpses
A fallen unit stays on the board as a corpse, but **does not occupy the tile**: other units can walk over it. A corpse is not a target. The Elixir of Rebirth raises a unit on the same tile.

### Abilities and treasures
The abilities of heroes and supports work **once per battle** (you switch them on with the **Z** key or the ability button; Charge of Light and Call of Blood always work). The abilities of guardians and neutrals work on every attack. Underlined words in the descriptions (Poison, Armour, Collision…) have an explanation: point at the word or hold a finger on it. The small Roman numeral at the bottom of a card is the **level of the unit**: for a support the level of its dwelling (I–VI), for a guardian its strength in battle on the same scale; VII is a guardian stronger than any support. **Treasures** are one-use cards used before the action of your own unit (the "Treasures" button or the **S** key). From the level Kingdom a hero can also cast a **spell** in an activation ([Magic](#magic)).

### Backstab
The target has a "front": the direction of its last move or attack (one standing still looks towards the nearest enemy). A unit with the ability "Flank Strike" (the Harpy) deals +1 damage when attacking from the tile behind the target.

### End of battle
The battle lasts until all units of one side have fallen or the battle's round limit passes. **Survivors regain full Health**, fallen supports drop out of the game, and a fallen hero is restored only by the Elixir of Rebirth. After the last blow the death animation is still visible, then the result window.

## Guardians, neutrals and bosses
@words: guardian, cyclops, griffin, hydra, neutrals, crumbler, burrower, rock eagle, harpy, pincer, swamp crawler, stone golem, storm king, kraken, boss, encounters, lair, basilisk, drowner, drowned maid, kikimora, bies, leshy, rarog, lava snail, light eater, lava

The crystals are watched by **guardians**: the Cyclops, the Griffin and the Hydra. Stepping onto their tile (the Covenant only) starts a fight; the winner takes the crystal, and the guardian leaves a treasure.

From the level Run on, the map also has **groups of neutrals**, rewarding experience, a treasure and an artifact. The farther from the bases, the stronger the encounter and the rarer the reward:
- common: a guardian or 2–3 weak ones, near the bases,
- rare: a guardian and 2 weak ones, halfway,
- legendary: a boss and 2 weak ones, deepest.

**Supports of the free factions:** half of these groups (the defenders of neutral settlements too) are not neutrals but supports of a faction nobody plays in this game (one of the ten playable ones). A group is always of one faction, about as strong as neutrals of the same rank, and gives the same reward. The faction's legend may lead only the strongest group. The computer controls these guards; they use their abilities, without the faction's mechanic. The arena follows the land of the tile the fight is on.

**Weak neutrals:** Crumbler, Burrower, Rock Eagle, Harpy, Pincer, Swamp Crawler, Drowner, Drowned Maid, Kikimora, Rarog. **Guardians met only in these groups** (two hexes): Basilisk, Bies. **Bosses** (two hexes): Stone Golem, Storm King, Kraken, Leshy, Lava Snail, Light Eater. Every group has one motif: stone, air, water, forest, fire or wild light. All their abilities are described by the cards in the "Units" tab. The neutrals are controlled by the computer.

What to watch out for:
- **Basilisk:** whoever strikes it in melee from the front will not move in its next activation. Come at it from the side or from behind, or shoot.
- **Drowner and Drowned Maid** move your units: he drags the one he hits onto his own tile, she lures the nearest one 1 tile closer every activation. Units that cannot be moved are safe from both.
- **Leshy:** in every second round a tree grows beside the nearest enemy and stands to the end of the battle (4 at most). Next to a tree or another obstacle the Leshy has armour, so fight him in the open.
- **Bies:** only a run in a straight line counts. Stand so that he has to turn.
- **Kikimora:** a hit takes Attack from your next blow and adds it to hers.
- **Rarog:** only its first blow at each enemy is stronger.
- **Lava Snail:** the tiles it leaves burn for 2 rounds and hurt everyone who steps on them or begins an activation there.
- **Light Eater:** it grows with every spell of yours and every "once per battle" ability (3 times at most). Cast only when it pays.

## Treasures and the Elixir of Rebirth
@words: treasure, treasures, cards, elixir, elixir of rebirth, deck, inventory, shared treasures, guardians' horn

A **treasure** is a one-use faction card shared by all its players. You get it from treasure tiles, from guardians and neutrals, and from skills and rewards. You use it in battle before a unit's action (the "Treasures" icon, the **S** key) or on the map (the Elixir of Rebirth). On large maps the Covenant starts with a few treasures, and the computer on higher difficulties has more. All the cards are in the "Treasures" tab.

The treasure chest is a painted chest that opens, with the treasure icons lying inside it, 6 to a page (arrows "← 2/3 →" when there are more). A left click on an icon uses the treasure (when it cannot be used now, it shows its card), a right click (a long press on a phone) shows the details. The spell book in battle works the same way: a spell is an icon with its name and mana cost, a left click casts it, a right click shows its text, one counter at the top of the book shows the mana (current and maximum) and the cost stands under the name of every spell. The badge on the "Magic" button shows how many spells you can cast now. You close the window with the gold cross in a ring, with Esc or with Enter.

On the arena treasures are picked from the shared deck in turns: a side picks one of those shown (the Horde sees 4 cards, the other factions 3), and each side has 2 treasures, hidden until used.

## Settlements and economy
@words: settlement, gold, income, buildings, barracks, market, hospital, treasury, forge, recruiting, supports, team, garrison, moat, walls, catapult, resources, wood, ore, star dust, dust, mine, sawmill, mill, well, depot, hut, settlement council, building tree, exchange

### Gold and settlements (from Settlement)
There is one currency: **gold**, shared by the faction (you start with 2 gold). **Income** arrives at the end of the round: 2 gold per settlement (the starting one too), +1 gold for a treasury in the settlement, 1 gold for a gold mine. Chests also give gold (you choose: an artifact or 3 gold). Fights do not turn treasures into gold, and after a hero's defeat the gold is not lost.

A settlement **belongs to whoever stood on it**: an empty one is passed without a fight, a guarded one requires defeating its defenders. It keeps its buildings. An owner of a different faction than the settlement gets its income, market and hospital, but **cannot recruit**. A mine is held by the one standing on it.

### Buildings
Buildings are bought by a hero standing in a settlement of their own faction; you click a building in the settlement view to use it:
- **Barracks:** recruiting supports; upgraded ones give an extra place in the team and supports of ranks 4 and 5.
- **Market:** artifacts for gold (common 2 gold, rare 5, legendary 10 gold and 1 Dust from the level Principality), 3 on offer (5 after an upgrade), a new offer every 3 rounds. On the level Principality also an exchange of resources, and a hero can sell artifacts from the backpack here (in the market window you choose whether the main hero or the commander trades) for half the price (common 1 gold, rare 2, legendary 5).
- **Hospital:** resurrects a fallen support for half the price (a third after an upgrade).
- **Treasury:** +1 gold per round; upgraded (Great Treasury) it brings +2 gold per round.

A settlement opens **full screen**: the faction's landscape is the background and the **built** buildings stand on it (unbuilt ones are not shown). Hover a building (on a phone hold a finger on it) to see what it does; clicking the **barracks** opens their full screen (unit cards by tier, and once you pick a card the animated unit with its numbers and ability; recruit and build dwellings here), clicking any other building a window with its services (the window of a dwelling tells its story, shows the unit's card and recruits it too). The bottom bar shows the garrison, the hero in the settlement, gold and resources. **Building and upgrading is done only in the Settlement Council** (it stands from the start and costs nothing): it opens the **building tree**, where a node is fully upgraded (beige), can be upgraded (turquoise; a red price shows what is missing), buyable (green), too expensive (orange) or locked (grey, the caption says what is missing). The state is also shown by the badge on the medallion: a tick, an arrow, a hammer, a purse, a padlock, and a cross on a dwelling ruled out by choosing the other one. Click a node to see its price and effect; the “Build” button appears on the node itself. After building you are back in the landscape, where the new building rises in its place, and after raising a dwelling its window opens with the recruit button (a dwelling is not a unit yet: you still have to recruit it). Esc returns to the landscape. The tree can be zoomed (the + and − buttons, the mouse wheel or two fingers) and moved around (drag it with the mouse or a finger).

### Team and supports
At the start the team has 2 places, then +1 at hero level 3, +1 at level 6 and +1 from upgraded barracks, at most 5 in all. The places are shared by the faction and its best hero counts, so a commander at level 1 leads as many supports as the main hero. An army has one support of each kind. Each faction has seven supports: three starting ones and one new one on each of ranks 2–5 to recruit in the barracks (3, 5, 8 and 12 gold).

### Resources (from Principality)
Besides gold there are **wood**, **ore** and **Star Dust**, shared by the faction. A faction starts with 3 wood. The map provides resources: a **sawmill** (+1 wood per round), an **ore mine** (+1 ore) and a rare **Star Dust spring** (+1 Dust). A mine is taken by stepping onto the tile. Gold pays for units; wood and ore for buildings; Dust only for rare things (legendary artifacts, spells, expensive buildings). Stocks and income are visible in the bottom bar.

Resources are traded on a **market** (it has to be built). In the market's window, under “Wymiana surowców” (resource exchange), you pick what you give (gold, wood, ore or Dust), what you want and how much you give; the window shows at once how much you get. The market buys wood and ore for 1 gold and Dust for 3 gold, and sells wood and ore for 3 gold and Dust for 8 gold (an upgraded market: 2 and 6 gold). A resource for a resource needs no gold and goes by the exchange rate: wood for ore and back 2 : 1, wood or ore for Dust 4 : 1, Dust for wood or ore 1 : 2. A big market gives better rates: 3 : 2, 3 : 1 and 1 : 3.

In the Principality buildings also cost resources (for example barracks 3 gold and 2 wood). You see the exact price on the build button. Barracks, Market and Treasury come straight from the Settlement Council; the Forge, Moat and Walls, and the Hospital require Barracks; the Mage Tower the Hospital; the Tavern the Market. You can build any number of buildings per round; only the price limits you.

### Forge
The **Forge** arms the supports of the whole faction: they fight with **+1 Attack**, and after an upgrade to the Great Forge also with **+1 Health**. The best forge of the faction counts, and whoever loses a settlement with a forge loses the bonus.

### Huts, mill, depot and well
- **Hut:** someone lives in it and has a **quest** for the hero who stops there. When you enter its hex, a window opens with the quest and the reward; once closed, it opens again with a button in the side panel. There are five kinds, about equally often, and each hut pays only once per game:
  - **trade:** bring gold, a resource or an artifact from the backpack and get more in return (roughly one and a half times as much, in another currency);
  - **hunt:** beat the group of guards the hut points at (it shows their hex), then come back for the reward; only the side that won that fight gets it;
  - **courier:** take a parcel and bring it to the other marked hut before the end of the given round; the reward is paid there, and a late parcel can be taken again;
  - **trial:** come with a hero of the required level and receive an artifact for nothing;
  - **levy:** leave one support of your team in the village (it goes for good) in return for a rare artifact; at least one must stay in the team.
- **Mill:** gives 2 gold, and then grinds for 3 rounds (the icon is dimmed).
- **Forest Depot:** gives out its stock once (3 wood, 3 ore or 1 Dust).
- **Wanderers' Well:** +2 movement points this turn, once per round, for the first who drinks from it.

### Defence and siege of a settlement
A hero standing in a settlement of their own can leave up to **three supports** in it as a **garrison** (the Moat tab in the settlement window) and take them back. The enemy cannot take a settlement with a garrison just by entering it: they must fight a **battle for the settlement**. A garrison without a hero is commanded by the player who owns the settlement.

The **Moat** building and its upgrade **Walls with Turrets** work in the battle for the settlement:
- **Moat with spikes:** whoever enters it ends their turn and takes 2 damage; you cross with dry feet by the bridge in the middle. Flying units fly over the moat.
- **Wall with a gate:** nobody passes through it (flying units do), but shots fly over the wall.
- **Two turrets:** at the start of every round each shoots at the weakest attacker (1 damage).
- **Catapult** (the attacker always has it): once per round it targets a highlighted wall, turret or gate. A wall and a turret fall at once, the gate after two hits.

Remember defence: leave garrisons and build fortifications, especially in the goal Conquest.

## Kingdom
@words: kingdom, level VI, commander, tavern, hire, ransom, second hero, hero type, warrior, hunter, sage, speciality, branches, branching skills

The level Kingdom adds a **commander** and **magic** to the Principality.

### Tavern and commander
In a settlement you can build a **tavern** (5 gold and 3 wood). Each player hires **one commander** in it for 8 gold. There are three types to choose from: **warrior** (tough, fights in melee), **archer** (shoots from afar) and **sage** (hits weaker, but heals or weakens). The commander is a full hero: they have their own pawn and **share the turn with the main hero** (from the next round after hiring): click their portrait under “Second hero” or press **Tab** to lead them, and switch back the same way, in any order; each keeps their own move points, and “End turn” ends the turn of both. The commander gains experience, chooses skills and carries artifacts. In battle they take supports from the shared team.

A fallen hero, the main one or the commander, loses their artifacts (the winner takes them) but keeps their level, skills and spells. From the next round you can **ransom them in the tavern**, as many times as you like: the commander for 3 gold plus 2 gold per level of theirs, **the main hero for 8 gold plus 3 gold per level**. A ransomed hero stands in the settlement and moves from the next round. While the commander lives you play on with them; when nobody lives, in the main hero's turn you may only ransom a hero, hire a commander or build (a tavern, say, if you have none). As long as your side holds a settlement, it stays in the game.

### Hero type and speciality
Each hero has a **type** that strengthens them on every promotion: **warrior** (+1 Health per level), **hunter** (+1 Attack every two levels), **sage** (+1 mana per level and stronger spells). They also have a **speciality**, one bonus of their own (for example the Unicorn King has +1 movement point, except in the Artifact goal, and the Ogre gets 1 gold for every won battle). They are visible on the Hero card.

### Skill branches
Four skills (Power, Mettle, Lightness, Commander) can be finished in two ways. When you have such a skill at rank II and its rank III appears, an extra card lies next to it, a **branch**: instead of the last point for the hero you get something else (a bonus for supports, healing every round or placement further forward). The choice is final.

## Magic
@words: magic, spell, spells, mana, spellbook, mage tower, circle, school, element, fire, water, air, earth, fourth circle, crystal spire, lore, spell power, trade-off, magic missile, healing, slow, stone skin, fireball, surge, thunder, curse, shield, inspiration, vision, quicken, portal, spark swarm, wrath ember, ring of flame, flame cry, ash brand, battle fever, wrath of the sun, ember rebirth, clear dew, frost touch, rime breath, lake mirror, renewing rain, ice shackles, soul tide, deep freeze, light step, gust, wind call, spark beam, charging wind, wind trail, tempest, winds of fate, stone feet, root grip, crystal scale, crystal dust, ground tremor, heart of the mountain, crystal citadel, verdict of stone, unweave, mana drain

Every hero has **mana**: 3 plus 1 for each of their levels (sages 3 more). At the end of a round 1 mana point comes back, and a hero who **ends the turn in an own settlement** (spends the night there) gets all their mana back. Main heroes know the **Magic Missile** from the start; further spells are taught by the **mage tower** (a settlement building; each upgrade opens the next **circle**: the Great Mage Tower the second, the Archmage Tower the third, and the fourth is the **Crystal Spire**). A first-circle spell costs 3 gold, a second-circle one 5 gold and 1 Dust, a third-circle one 8 gold and 2 Dust, a fourth-circle one 12 gold and 3 Dust. The fourth level of the tower costs 14 gold, 5 ore and 6 Dust. In the tower's window you choose which of your heroes learns: the main one or the commander. Each has a spellbook of their own. You buy a spell in the Settlement Council with the “Learn” button (it is not learned by itself); the hero need not stand in the settlement, but the tower must be in a settlement of your faction: enemy and neutral towers teach nothing.

### Schools of the elements
Spells belong to four **schools**: **Fire** (attack and damage), **Water** (healing, cold, control), **Air** (speed, movement, lightning) and **Earth** (defence and endurance), plus **general spells** with no school (Magic Missile, Vision, Portal, Unweave, Mana Drain). The old spells have a school too: Fire has Fireball and Inspiration, Water has Healing, Slow and Curse, Air has Surge, Thunder and Quicken, Earth has Stone Skin and Shield.

**Every mage tower teaches two schools**, its own for its settlement (fixed for the whole game): the tower's window shows "Tower schools", and every spell carries the mark of its element. The tower teaches the spells of those two schools and the general spells, up to the circle equal to its level. Whoever wants the whole book needs towers in several settlements.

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
- **Crystal Scale** (2, second circle): until the end of the battle the maximum Health of an ally is 3 higher, and it regains 3 Health at once.
- **Crystal Dust** (2, second circle): the next attack of the chosen enemy and of every enemy next to it is 3 weaker.
- **Ground Tremor** (3, third circle): every non-flying enemy up to 3 hexes from the chosen enemy takes 3 damage.
- **Heart of the Mountain** (3, third circle): until the end of the battle an ally is immune to slow, roots, stun and being moved, and blows against it are 2 weaker.
- **Crystal Citadel** (6, fourth circle): until the end of the battle the maximum Health of every ally is 1 higher, it regains 1 Health at once, and blows against it are 1 weaker.
- **Verdict of Stone** (5, fourth circle): an enemy support (not the hero) with at most 9 Health falls at once; a stronger one takes 4 damage.

Units immune to an effect (for example to fire, ice, roots or being pushed back) do not get it, and the battle log says so.

### Spells on the map
In the hero's turn: **Vision** (2 mana) reveals tiles within a radius of 3, **Quicken** (2) gives +2 movement points this turn, **Portal** (4, second circle) takes the hero to the nearest settlement of their own and ends their move, and **Wind Trail** (3, third circle) makes every tile cost 1 movement point this turn.

### Lore
From the level Kingdom a hero may choose **Lore** of one school at a level-up: **of Fire, Water, Air or Earth**. It is a skill with three ranks:
1. Spells of this school are 1 stronger.
2. Spells of this school cost 1 mana less (at least 1).
3. A bonus of the school. **Fire:** after a fire spell the hero has +1 Attack in its next attack. **Water:** a water spell also heals the hero for 2 Health. **Air:** once per battle, after an air spell the hero may cast a second spell in the same activation. **Earth:** after an earth spell, blows against the hero are 1 weaker until its next activation.

## Empire
@words: empire, level VII, shards, primal spark, sanctuary, black forge, relic, faction mechanics, shrine of dawn, blood pit, habitat, legendary unit, phoenix, behemoth, tree nursery, grove circle, plunder house, wolf den

The level Empire adds to the Kingdom the **Shards of the Primal Spark**, faction mechanics and a choice of units.

### Shards and the Spark Altar
On tiles scattered over the map, covered like all the others, lie glowing **Shards** (from 2 on the smallest map to 6 on the biggest). A hero who steps onto the tile takes a Shard; they do not equip it like an artifact, they carry it. The counter under their name shows how many they carry themselves, how many the faction has and how many are in the game. **Whoever defeats a hero takes all their Shards**; a hero who falls in a fight with a guardian drops them on a neighbouring tile.

When **one hero carries all the Shards** and stands in a settlement of their own, they can raise the Spark Altar: the **Sanctuary** (Covenant, all units +2 Health in every battle) or the **Black Forge** (Horde, all units +1 Attack). The price is all the Shards. Shards scattered among several heroes are not enough: a hero can **pass their Shards** to an ally on the same or a neighbouring tile (a button in the hero panel).

### Faction mechanics and buildings
To have your faction's mechanic you must build the building that gives it (the best level in the faction counts):
- **Shrine of Dawn** (Covenant, requires the Barracks), 4 levels: I **Light of Dawn** (at the start of every battle round the most badly wounded unit regains 1 Health), II heals 2, III two units, IV all the Covenant's units start the battle with +1 Health.
- **Blood Pit** (Horde, requires the Forge), 4 levels: I **Bloodlust** (when an enemy of the Horde dies in battle, all its units get +1 Attack until the end of the battle, up to twice per battle), II three times, III four times, IV with Bloodlust the units also regain 1 Health.

Each faction also has two more buildings: the **Covenant** the Tree Nursery (+1 wood per round per level and +1 gold per round; requires the Treasury) and the Grove Circle (at the start of every round one fallen level 1–2 helper returns to the team without the hospital, and a hero who ends the turn in a settlement with the Circle fills their mana up to twice their maximum; the extra does not come back by itself; requires the Hospital); the **Horde** the Plunder House (+2 gold after a win against a hero or a guardian; requires the Market) and the Wolf Den (the Horde's heroes have +1 movement point; requires the Moat).

### Two units per rank and habitats
On the level Empire each of the unit ranks 2–5 has **two units to choose from**. Before you recruit such a unit, build its **habitat**. **The habitat of one unit excludes the other unit of that rank until the end of the game**, so choose the one that suits your team. A habitat belongs to the **whole faction**, not to one settlement: built once, it works in the barracks of every settlement on the faction's land, including one captured later (that is why a new settlement shows your habitats at once). Ordinary buildings, such as the treasury or the market, are built in each settlement separately. Covenant: Porcupine or Silver Fox, Centaur or Dawn Owl, Alabaster Boar or Dryad Archer, Tree Guardian or White Stag. Horde: Ratman or Goblin Slinger, Hellhound or Gargoyle, Ash Salamander or Cave Troll, Minotaur Chief or Shadow Wyvern.

### Legendary unit
The tier 6 unit has a **dwelling** of its own too (Phoenix Nest, Cavern of Doom; 6 gold, 3 ore and 2 dust, after the tier 5 dwelling), but there is only one, so no choice. Then, in upgraded barracks, for 20 gold and 3 Star Dust, a faction can recruit one legendary unit: the **Phoenix of Dawn** (flies; once per battle after dying it rises with half its Health) or the **Behemoth of Doom** (with every attack it can hit two adjacent enemies).

## The other factions
@words: factions, wild herd, iron clan, tide brotherhood, herds, clans, tides, push, collision, stampede, shield wall, rune forge, rune, tide, pearl shield, swap places, water wall, harpoon, shell, whirlpool, stampede stone, shield hall, temple of tides, horns, charge, armor, forge of runes, barrow kingdom, undead, eternal watch, barrow, bones return, ossuary, all souls' belfry, crypt of the primal spark, skeleton, status immunity, court of everfrost, the court, frost, freezing, ice wall, frost palace, crystal grotto, blizzard tower, ice throne of the primal spark, mammoth, free company, the company, snares, trap, mark, hidden, fence, smugglers' trails, snare workshop, primal spark stash, animal folk, desert empire, the empire, sands, mirage, decoy, burrowing, mirage palace, caravan road, dune gate, golden pyramid of the primal spark, rearranging, forest swarm, the swarm, mycelium, mycelium heart, mushroom garden, underground tunnels, brood chamber of the primal spark, poison, anthill, metamorphosis

Besides the Dawn Covenant and the Horde, you can play eight more factions in Skirmish. Each has **its own heroes, three tavern commanders, a fourth hero, twelve units** (one or two per level, as in [Empire](#empire)), **its own land, settlement and music**, and one **faction mechanic** granted by the mechanic building. The rules of growth, economy and battle are the same as for the Covenant and the Horde; below is only what differs. Frost, mirages, snares and the other unusual rules are explained with examples in the chapter [Unusual mechanics step by step](#unusual-mechanics-step-by-step). You choose factions in the wizard (a random faction is the default wherever the goal allows all of them).

### Wild Herd
Wandering herds of the steppes and forests: aurochs, bison, rhinos and elk led by satyrs with horns and pipes. They fight by **momentum**: whoever stands in the herd's way ends up on the rocks. Strengths: initiative, quick reach to shooters, conquering the map. Weaknesses: no healing, weak shooters, settlement walls (without the Rhino) and units that cannot be pushed.
- **Push and collision (Stampede).** Many Herd blows push the target 1 or 2 hexes. A target stopped by a boulder, the arena edge or another unit takes **collision** damage; the unit it hits is hurt too (friend or foe). Two-hex units, the Bison and the Indrik cannot be pushed.
- **Heroes:** the Great Aurochs (Ancestors' Horns: once per battle the blow pushes the target 2 hexes), the Satyr Hornlord (Horn of the Wanderers: once per battle allies get +2 Speed in their next activation), Windrunner (On the Run: after an attack he finishes his move with the remaining hexes). Commanders: the Aurochs Outrider, the Steppe Eagle Hunter (flies), the Planetnik. Fourth hero: the Thunder Ram.
- **Units:** Satyr Piper, Young Aurochs, Steppe Kulan (level 1, starting helpers); Steppe Archer or Musk Ox (2); Forest Bison or Arkar (3); Steppe Lamignat (flies) or Drum Elephant (4); War Rhino or Bull Moose (5); the legend Indrik, Lord of Beasts. One unit's habitat rules out the other of the pair, as in [Empire](#empire).
- **Settlement:** the **Stampede Stone** (mechanic, requires the Barracks: a unit that ran at least 3 hexes before its melee attack strikes with +1 Attack and pushes the target; higher levels add collision damage and lower the run threshold), the **Great Pastures** (level 1–3 helpers cost 1 gold less, on level II higher ones too) and the **Wanderers' Refuge** (the Herd's helpers have +1 Health in every battle; once per round moves a hero to any other own settlement; a button in the settlement window). Spark Altar: the Altar of Horns (+1 Speed for all Herd units).

### Iron Clan
Mountain dwarfs, bronze machines, armored bears and mine spirits. Role: **defence and sieges**. Strengths: armor from many sources, settlement defence, the Clan Cannon. Weaknesses: slow, no fliers, beaten by control and attrition.
- **Shield Wall.** A Clan unit standing in formation (next to a living ally) takes 1 less damage from every blow, and in a wall (next to at least two) 2 less; higher levels of the Shield Hall make a wall of one neighbour, protect the formation from being pushed, and melee attackers lose 1 Health.
- **Rune Forge (permanent).** Once per round the forge strikes a **rune** onto one helper of the faction: +1 Attack, +1 Health or armor 1 (cost: 1 gold and 1 ore; level I gives one rune per unit, level II two different ones). Runes stay after the helper dies. A button in the settlement window, in the building panel.
- **Heroes:** Thane Ironbeard (Shield Oath: neighbours have armor 1 until the end of the round), the Rune Matron (Stone Rune: armor 1 and immunity to pushing), the Pass Warden (the Piercing Bolt also hits the enemy behind the target). Fourth hero: the Old Minemaster. Commanders: Borgar Two-Axes, Gundar Shieldback, Father Ashpan.
- **Units:** Dwarf Shieldbearer, Bronze Mole (Burrow up to 7 cells, then it may strike), Brass Spider (1); Armored Bear (large, two hexes) or Battle Smith (2); Bronze Sentinel or Ram Goat (3); Giant Slayer or Skarbnik (4); Hammer Guard or Clan Cannon (5); the legend Forge Colossus (can raise a wall with Fortification).
- **Settlement:** the **Shield Hall** (mechanic, requires the Barracks), the **Rune Forge** (equipment, requires the Forge) and the **Deep Gallery** (+1 ore per round from the settlement). Spark Altar: the Anvil (armor 1 for all Clan units).

### Tide Brotherhood
A people of the reef and the ebb: tritons, sirens, crab-folk and turtles, and sea serpents in the deep. They do not charge, they **rearrange and pull**. Strengths: rotating the wounded, pulling enemy shooters, sturdy turtles. Weakness: low damage. The abilities work on maps without water too.
- **Tide.** At the start of every battle round the **wave** heals the most badly wounded Brotherhood unit standing next to an enemy (+1 Health), and if it has lost at least a quarter of its Health, carries it back: it swaps places with the healthiest ally within 2 hexes that stands next to no enemy (that ally regains 1 Health too). Besides, a Brotherhood unit may itself **swap places with an ally** within 2 hexes before its activation; the number of such swaps and extra bonuses are set by the levels of the Temple of Tides.
- **Pearl shield.** A shield that absorbs a set amount of damage (for example from the Pearl Priestess or the Spark Altar); it disappears when used up.
- **Pulling.** The Harpoon, the Siren's Song, the Coils of the Deep and the Maelstrom pull enemies towards the Brotherhood, and the Whirl and the Ebb swap units.
- **Heroes:** the Triton King (Water Wall: once per battle pushes adjacent enemies, neighbours take 1 less damage until the end of the round), Sefiran the Spotted (Molt: sheds statuses and regains Health), the Coral Wyrm (Coils of the Deep: pulls and immobilizes). Fourth hero: Old Walrus Captain. Commanders: Koralin the Reef Warden, the Harpooneer, the Siren Singer (Siren's Song: pulls an enemy).
- **Units:** Shell Turtle (Shell: once per battle hides and takes no damage until its next activation), Triton Harpooner, Frog Leaper (1); Crab-folk Shieldbearer or Ink Octopus (2); Sharkman or Pearl Priestess (3); Armored Lobster or Albatross (4); Reef Golem or Sea Witch (5); the legend Leviathan.
- **Settlement:** the **Temple of Tides** (mechanic, requires the Barracks), the **Pearl Shoals** (+1 gold per round) and the **Lighthouse** (+1 gold per round; reveals the map to the faction within 3 hexes, 5 on level II, and shows enemy hero movements). Spark Altar: the Pearl Temple (every unit starts the battle with a Pearl Shield).

### Barrow Kingdom
Barrows in the mist, lanterns and the ghosts of old guardians who did not leave because they keep an oath: clean, proud skeletons, armor standing by itself and wraiths. Role: **attrition**: a long battle, weakening and the fallen coming back. Strengths: an edge in the late rounds, fallen helpers who rise again, immunity to statuses. Weaknesses: slow, little damage at once, and fast enemies who finish the battle before the Watch works.
- **Eternal Watch.** Fallen **helpers** return to the arena (heroes do not rise). At the end of a round the skeletons with Bones Return reassemble first, then the Barrow raises the **cheapest** fallen helper (lowest level, then least Health): it rises on the hex where it fell, or on the nearest free one. Barrow level I: once per battle, with 1 Health; II: with half its Health; III: twice per battle; IV: with full Health. Without a Barrow the faction has no Watch, but the units' own abilities (Bones Return, Call from the Barrow, Second Breath) always work. The Resurrection treasure does not work in a battle on a unit that has already risen in that battle.
- **Status immunity.** The Haunted Armour (Hollow Inside) and all Barrow units with the Spark Altar are not affected by poison, curses (Lament and Snuffed Light too), slows or immobilization. This does not protect against being moved, taunts, frost and freezing.
- **Heroes:** the Barrow King (Call from the Barrow: once per battle you choose a fallen helper, which rises on an adjacent hex with half its Health), the Lantern of the Mists (flies; Snuffed Light: once per battle the unit hit has −1 Attack on its next attack, and the enemy hero loses 2 mana), the Headless Rider (large; Spectral Charge: once per battle a blow with a +2 Attack bonus, and from behind another +2 Attack). Fourth hero: the Ghost of the Old Bellringer (All Souls' Bell: once per battle adjacent enemies have −2 Speed in their next activation). Commanders: the Captain of the Watch (once per battle ignores up to 2 damage from one hit), the Spectral Archer (Deceptive Arrow: the enemy hit has −2 Speed in its next activation), the Penitent Monk (Penitent Lament: once per battle enemies within 2 hexes have −1 Attack on their next attack).
- **Units:** Skeleton Halberdier (Bones Return: once per battle after dying it reassembles at the end of the round with 1 Health), Will-o-the-Wisp (flies), Penitent Shade (Incorporeal: the first ranged blow against it deals 0 damage) (level 1, starting helpers); Skeleton Archer (its hits ignore armor) or Scarecrow (adjacent enemies have −1 Attack) (2); Haunted Armour (armor 1) or Vampire (flies; Lament: once per battle enemies within 2 hexes have −1 Attack on their next attack) (3); Underground Viy (large, two hexes; Lift My Eyelids: once per battle an enemy within 3 hexes cannot move in its next activation) or Strzyga (Second Breath: once per battle you choose a fallen helper of level 1–3, which rises on an adjacent hex with half its Health) (4); Lich (every hit takes 1 mana from the enemy hero and heals the Lich 1 Health) or Reaper (Reaping: every attack hits the target and one of its neighbours) (5); the legend Bone Dragon (large, flies; Breath of the Grave: once per battle fire in a line, and the units hit have −1 Speed in their next activation). One unit's habitat rules out the other of the pair, as in [Empire](#empire).
- **Settlement:** the **Barrow of the Eternal Watch** (mechanic, requires the Hospital), the **Ossuary** (requires the Treasury: resurrection in the hospital is 1 gold cheaper; on level II helpers of levels 1–2 come back from the hospital for free) and the **All Souls' Belfry** (requires the Barracks: after a won battle against neutrals one fallen helper of level 1–2 returns to the team without the hospital, once per round). Spark Altar: the Crypt (Barrow units are immune to poison, curses, slows and immobilization).

### Court of Everfrost
The court of Marzanna, Lady of Winter, in the icy halls of the north: giants, blizzard witches, a snow lynx and a mammoth. The winter is not evil, only relentless. Role: **control**. Strengths: freezing large units, splitting the enemy army. Weaknesses: frost needs several blows, so fast and aggressive enemies reach you before it works.
- **Frost.** With the Frost Palace every blow of a Court unit puts 1 frost on the target (if it survived and lost Health). At the threshold the target **freezes**: it loses its next activation and the frost goes (Palace level I: threshold 3; II: threshold 2; III: a frozen unit takes +1 damage from the next blow, because the ice cracks; IV: every frost is also −1 Speed). Frost stays until the end of the battle. Without a Palace ordinary blows put no frost, but the units' abilities (Frosty Armour, Hail of Boulders, Freezing Grip, Long Night and others) always do.
- **Heroes:** Marzanna, Lady of Winter (Ice Wall: once per battle 3 hexes of an ice wall in a line for 2 rounds; the game picks the hexes), the Frost Jarl (large; Ice Blow: once per battle the unit hit freezes), the Snow Lynx (Blizzard Trail: an enemy that steps on a hex the Lynx ran through this round has −1 Speed in its next activation). Fourth hero: Old Hailer (Hail of Boulders: the shot hits the target and the enemies next to it, and everyone hit gets frost). Commanders: the Knight of the Ice Guard (once per battle ignores up to 2 damage from one hit), the Tracker of the Frostbound Wilds (+1 damage against a target that has frost), the Frost Witch (Winter Lament: once per battle enemies within 2 hexes have −1 Attack on their next attack).
- **Units:** Frost Imp (flies; Ice Needle: once per battle the unit hit has −2 Speed in its next activation), Court Ermine (+1 Attack from behind), Frost Page (Crystal Arrow: +1 damage against a target that has frost) (level 1, starting helpers); Blizzard Witch (Curse of Cold: the unit hit has −1 Attack on its next attack) or Glacier Yak (Thick Fur: −1 damage from arrows) (2); Ice-Armoured Knight (whoever hits it in melee gets frost) or Frost Rusalka (flies; Glass Bell: once per battle an enemy within 4 hexes that has frost freezes) (3); Young Frost Giant (large, two hexes; Freezing Grip: once per battle the unit hit cannot move in its next activation and gets frost) or Old Man Frost (Grip of Frost: once per battle an enemy within 2 hexes gets 2 frosts) (4); Hail Giant (large; Hail of Boulders) or Aurora Spirit (flies; Cold Light: enemies within 2 hexes have −1 Speed) (5); the legend Mammoth of the Everlasting Winter (large; Long Night: once per battle every enemy gets frost; cannot be pushed). One unit's habitat rules out the other of the pair, as in [Empire](#empire).
- **Settlement:** the **Frost Palace** (mechanic, requires the Mage Tower), the **Crystal Grotto** (requires the Treasury: +1 ore per round from the settlement; on level II also +1 Star Dust every 3 rounds) and the **Blizzard Tower** (requires the Moat: enemy heroes within 2 hexes of the settlement have −1 movement point on the map, within 3 on level II). Spark Altar: the Ice Throne (enemies start every battle with 1 frost; from level IV of the Palace that frost slows too).

### Free Company
A brotherhood of animal folk from the forests, rivers and backyards: cats, badgers, ravens, otters, martens and toads in clothes, with tools, snares and gunpowder. Role: **cunning and control**: hidden traps, marking a target and blows from behind. Strengths: they punish slow and tight armies, earn from treasures, skip fights on the map. Weaknesses: a fragile front line and fast enemies who jump over traps.
- **Snares (hidden traps).** Before the battle the Company lays hidden traps on its half of the arena (outside the deployment columns and the middle one); how many depends on the level of the Snare Workshop. An enemy that steps on a trap takes 2 damage and ends its move, and the trap is gone; a walker stops on the first trap of its path, while flight, jumps and hops back hit only the landing hex. The Company never sets off its own traps. The enemy cannot see them; at one screen laying the Snares is covered by the "Pass the device" screen, and you peek at your own Snares on your turn with the "Peek at the Snares" button. On level III a unit caught by a trap cannot move until the end of its next activation.
- **Mark.** The Raven Seer marks an enemy: until the end of the round every Company attack against it has +1 Attack (the Squirrel Archer's Branch Shot adds another +1; it also works without the Raven, against an enemy that her side has already hit this round).
- **Hidden.** The Raccoon Dog Spy starts the battle invisible: it cannot be chosen as a target, and its first attack has +2 Attack and reveals it. An enemy that steps onto its hex reveals it too. When a side has only hidden units left, they reveal themselves so that the battle does not stall.
- **Heroes:** Wildcat Bajdurka (Mad Leap: once per battle she leaps over units, traps and obstacles for Speed + 2 hexes and attacks with +1 Attack), Badger Sapper (Dig In: once per battle, until the end of his next activation he has armor 2 and cannot be pushed), Raven Seer (flies; Raven's Eye: once per battle marks an enemy within 5 hexes and reveals traps and hidden enemies within 2 hexes). Fourth hero: Otter Smuggler (Hop Back: after an attack he hops back up to 3 hexes). Commanders: Marten Cutthroat (+1 Attack against wounded units), Red Atamanka (Ploy: once per battle lays an extra hidden trap or moves one of her own), Hare Herbalist (Herbal Potion: once per battle an ally regains 3 Health).
- **Units:** Otter Scout (after an attack hops back up to 3 hexes), Magpie Thief (Pickpocket: the first blow in the battle gives the faction +1 gold, against a hero +2 gold; the robbed one has −1 Attack in its next attack), Squirrel Archer (level 1, starting helpers); Weasel Knifer (+1 Attack from behind) or Beaver Engineer (Dam: once per battle puts an obstacle on an adjacent hex) (2); Polecat Stinker (poisons the target and its neighbours) or Tomcat Fencer (Riposte: whoever hits it in melee and survives takes 2 damage) (3); Wolverine Brawler (Fury of Wounds: +1 Attack for every 2 missing Health, at most +3) or Marmot Bomber (Charge: once per battle turns its own trap into an explosion, 3 damage on its hex and the neighbouring ones, friends included) (4); Toad Gunner (large, two hexes; Blast of the Arquebus: the unit hit loses its next activation) or Raccoon Dog Spy (5); the legend Tower Monitor (large; attacks in melee, and once per round the turret on its back also shoots: 2 damage to the nearest enemy in the line of fire). One unit's habitat rules out the other of the pair, as in [Empire](#empire).
- **Settlement:** the **Snare Workshop** (mechanic, requires the Market: level I lays 1 trap before the battle, II two, III two that also hold the unit caught, IV three), the **Fence** (requires the Market: a hero in a settlement with a Fence sells artifacts from the backpack on its turn for the full market price, 2, 5 or 10 gold for a common, rare and legendary one; chests give +1 gold; on level II a random treasure every 3 rounds) and the **Smugglers' Trails** (requires the Tavern: once per round a hero of the Company walks through the hex of a crystal guardian or neutrals without a fight; a button in the map panel). Spark Altar: the Stash (+2 hidden traps at the start of every battle).

### Desert Empire
An empire of oases, caravans and tombs full of stone guardians. It is ruled by djinn and sphinxes, and scorpions wait in the sands. Nothing is what it seems: on a dune stands a warrior or his mirage. Role: **mobility and deception**. Strengths: mirages, movement, rearranging your own units, good shooters. Weakness: a fragile front line.
- **Mirage.** With the Mirage Palace chosen units (not heroes) get a mirage at the start of the battle: a decoy with 1 Health on a free hex of your zone, which the enemy takes for the real unit (only the owner can see it). You choose them in the deployment step with the "Mirages" button; without a choice the game proposes the most valuable units. A mirage does not attack and vanishes when hit, and an attack on it is lost. Palace level I: 1 mirage; II: 2 mirages; III: once per battle a unit may swap places with its mirage; IV: a broken mirage blinds the attacker (−1 Attack in its next activation). At one screen deployment is covered by the "Pass the device" screen, and you peek at your own mirages with the "Peek at mirages" button.
- **Rearranging and ambushes.** The Djinn Vizier moves allies, the Roc carries a neighbour with it, the Desert Wyrm burrows and comes up elsewhere, and the Scorpion Queen starts the battle buried on any hex of her half of the arena, invisible to the enemy until her first move or attack. When she fights alone, she comes out of the sand at the end of her first turn at the latest.
- **Heroes:** the Djinn Vizier (flies; Sand Gate: once per battle moves an ally to any free hex within 4 of himself), Bastia the Shadowy (Watchful Nap: once per battle she lies down instead of moving, until the end of her next activation she has armor 2 and cannot be pushed, and the first enemy to step next to her takes a 2-damage blow at once), the Scorpion Queen (Ambush from the Sand: buried and invisible, and every hit of hers poisons). Fourth hero: the Camel Prince (Shot and Gallop: once per battle after a shot he ends his move with the remaining hexes). Commanders: the Sphinx Warden (large; Riddle: once per battle a chosen enemy within 5 hexes does not attack in its next activation), the Caravan Archer (+2 Attack when she moved neither in this activation nor in the one before), the Desert Astrologer (Oasis Water: once per battle an ally regains 3 Health).
- **Units:** Jackal-headed Guard (Vigilance: the first enemy to step next to it in a round takes a 2-damage blow at once), Pharaoh's Mongoose (poison does not work on it), Dune Archer (+1 Attack when standing next to an obstacle) (level 1, starting helpers); Bedouin Nomad (Dagger Throw: once per battle instead of a melee blow throws a dagger at a visible enemy, with no retaliation, and may still finish its move) or King Cobra (Hypnosis: once per battle the enemy hit cannot move in its next activation) (2); Fata Morgana Dancer (Mirror of the Dunes: once per battle makes a mirage of a chosen ally, not a hero, on a free hex within 2) or Sand Scorpion (Venom: once per battle the enemy hit loses 1 Health at the start of its next two activations) (3); Stone Tomb Guardian (armor 2; stands dormant until an enemy steps next to it or hits it, then has +2 Attack until the end of the battle) or Oasis Crocodile (large, two hexes; Jaw Grip: the enemy hit cannot move in its next activation) (4); Lamassu (large, flies; armor 2; the enemy can neither rearrange nor push the neighbouring allies) or Roc (large, flies; Wing Flight: once per battle a chosen adjacent ally flies with the Roc in its next move and lands next to it) (5); the legend Desert Wyrm (large; instead of moving it burrows and comes up on a free hex up to 3 away, pushing neighbouring enemies 1 hex). One unit's habitat rules out the other of the pair, as in [Empire](#empire).
- **Settlement:** the **Mirage Palace** (mechanic, requires the Market), the **Caravan Road** (requires the Market: +1 gold per round for every 2 mines of the faction; on level II the market exchanges resources without loss) and the **Dune Gate** (requires the Tavern: once per 3 rounds a hero standing in a settlement with the Gate steps to any revealed free hex up to 8 away; a button on the map). Spark Altar: the Golden Pyramid (after both sides have deployed, the Empire rearranges up to 2 of its units in its zone).

### Forest Swarm
An underground kingdom of mycelium, beetles and mantises beneath the roots of an old forest: one will, many bodies. Toadstools like lanterns, chitin armor like lacquer, fireflies instead of torches. Role: **attrition and control**. Strengths: it wins long battles in place, is numerous and cheap, punishes those who stand still. Weaknesses: cut off from the mycelium it weakens, and enemies who pull it off its own ground take away its edge.
- **Mycelium.** With the Mycelium Heart the Swarm's deployment hexes and every hex where any unit has died are overgrown with mycelium; a Swarm unit standing on mycelium has +1 Attack. Heart level II: mycelium also grows on the hexes a Swarm unit attacked from; III: an enemy that ends its move on mycelium is poisoned (loses 1 Health at the start of its next 2 activations); IV: a Swarm unit on mycelium regains 1 Health at the start of its activation. The mycelium can be seen on the arena.
- **Group and poison.** Many Swarm units fight harder in a crowd (Anthill, Chitin Wall: +1 Attack for every adjacent ally, at most +3), and many poison: a poisoned unit loses 1 Health at the start of its next 2 activations.
- **Heroes:** the Mantis Queen (Last Cut: +2 Attack against a target with at most half its Health), the Dreaming Toadstool (Spores of Sleep: once per battle the unit hit and the enemies next to it have −1 Speed in their next activation and are poisoned), the Goliath Beetle (large; Chitin Wall: armor 1 and +1 Attack for every adjacent ally, at most +3). Fourth hero: the Queen Bee (flies; Queen's Sting: once per battle the enemy hit loses 1 Health at the start of its next two activations). Commanders: the Guard Beetle (Chitin Shield: armor 1), the Firefly Archer (+2 Attack when she moved neither in this activation nor in the one before), the Mushroom Seer (Mushroom Brew: once per battle an ally regains 3 Health).
- **Units:** Puffball (when it falls, it poisons all neighbouring units, its own too), Soldier Ant (Anthill), Firefly (flies; Flash: once per battle the target hit has −1 Attack on its next attack) (level 1, starting helpers); Root Caterpillar (Metamorphosis: the first time it drops to half its Health it turns into a Root Butterfly, regains 3 Health and flies from then on) or Dust Moth (flies; Wing Dust: once per battle the unit hit and its neighbours are poisoned) (2); Toadstool Guard (on mycelium regains 1 Health at the start of its activation) or Bombardier Beetle (its hits ignore armor) (3); Hunter Dragonfly (flies; +2 Attack against fliers and shooters) or Mycelium Mother (Spore Spread: once per battle mycelium overgrows 3 hexes: the chosen one within 4 and its neighbours) (4); Deep Centipede (large, two hexes; Coil: the enemy hit cannot move in its next activation and is poisoned) or Armoured Snail (large; armor 2; the hexes it walks over are overgrown with mycelium) (5); the legend Imperial Cicada (large, flies; Great Chorus: once per battle all enemies within 2 hexes lose their next activation). One unit's habitat rules out the other of the pair, as in [Empire](#empire).
- **Settlement:** the **Mycelium Heart** (mechanic, requires the Hospital), the **Mushroom Garden** (requires the Treasury: +1 wood and +1 ore every 2 rounds from the settlement; every round on level II) and the **Underground Tunnels** (requires the Barracks: free mines within 2 hexes of the settlement pass to the Swarm at the start of the round, and an enemy hero who steps on them takes them as usual; radius 3 on level II). Spark Altar: the Brood Chamber (mycelium covers the Swarm's zone and the middle of the arena from the start of every battle).

### Where you can play them
All ten factions are available in **Skirmish** in the goals Control, Boss, Conquest and Relic, in the **Arena**, at an online table (each seat picks its own faction) and in the **Tournament**; each also has its own **campaign**.

## Unusual mechanics step by step
@words: frost, freezing, frozen, mirage, decoy, snares, trap, mark, hidden, mycelium, poison, poisoned, push, collision, stampede, shield wall, runes, tide, pearl shield, eternal watch, light of dawn, bloodlust, state, statuses, how to fight, counter, slow, root, stun, curse, example

This is the same as in the descriptions of the factions, only slower: what happens on the arena, an example, and **how to fight it**. The faction mechanics work on the Empire level, once the right building stands. Health and damage in the examples are given in the small numbers of the cards; on the big map the game enlarges them, but the rule stays the same. The exact values are always on the unit's card and in the building's window, and the state of a unit in battle is shown by the right mouse button held on it (a finger on a phone).

### Frost and freezing (Court of Everfrost)
Frost is a counter on a unit. By itself it does no harm. When it reaches the threshold, the unit **freezes**: it loses its next activation, the counter goes back to zero and everything starts again.
1. The Court has a first-level Frost Palace, so the threshold is 3.
2. Three different units of the Court hit your Ogre in one round. After each blow the counter grows: 1/3, 2/3, 3/3.
3. The Ogre freezes. When its turn comes, it does nothing. After that it plays normally, with the counter at zero.

Frost **does not melt by itself**: it stays until the end of the battle, so two points from the first round are still waiting for the third. A blow puts it on only if the target lost Health and survived. From the second level of the Palace the threshold drops to 2, and at the fourth each frost also slows.

**How to fight it:** keep the battle short and start with the archers, for they add frost most easily. Do not expose the same large unit to every blow: spread over several targets, the frost will not reach the threshold. Hit the Ice-Armoured Knight from a distance (whoever strikes it in melee gets frost). The status immunity of the Barrow Kingdom does **not** protect against frost.

### Mirage (Desert Empire)
A mirage is a decoy of a unit: it looks the same, has the same Health bar and stands in the queue, but it does not attack and **vanishes at the first hit**, and the blow is wasted. Its owner knows which one is real, the opponent does not.
1. The Empire deploys a Lamassu and its mirage at two ends of its zone.
2. You hit the Lamassu on the left with your strongest unit. It vanishes: it was the mirage, and your blow was wasted.
3. The one on the right is now certainly real. A mirage also vanishes by itself when the unit it imitated falls.

**How to fight it:** test suspicious units with your **weakest** blow, and only then use the strongest. Whoever has attacked is real. Keep spells and "once per battle" abilities for a target that has already done something. At the fourth level of the Palace breaking a mirage weakens the next attack, which is one more reason not to break it with your hero. **When you play the Empire**, put the mirage where the enemy can reach it, and move it the way you would move the real unit.

### Snares, mark and hiding (Free Company)
**Snares** are traps the opponent cannot see. They lie on the Company's half of the arena, outside its deployment columns. Whoever steps on one takes damage and **ends its move there**; the trap is gone. A **marked** enemy takes more from every attack of the Company until the end of the round. A **hidden** unit cannot be chosen as a target until it attacks or somebody walks into it. Whoever runs into a hidden or buried unit reveals it, stays where it was and **ends its turn**.

**Example:** the Werewolf Lord runs for the Squirrel Archer. On the third hex it steps into a Snare: it loses Health and stops, and then the whole Company shoots at it.

**How to fight it:** send a tough unit ahead and lead the valuable ones in its tracks, for a trap that has gone off does not come back. Flyers and jumpers risk only the hex they land on. You can also wait on your own half: there are no Snares there. The Company does not fear its own traps.

### Mycelium and poison (Forest Swarm)
**Mycelium** is ground on which the Swarm hits harder. It grows in its deployment zone and wherever somebody has died, so there is more of it every round. **Poison** takes Health at the start of the next two activations of the poisoned unit. Another poisoning does not add to the first, it only renews the counter.

**Example:** you win a fight in the middle and finish off an Ant. The hex where it fell is overgrown with mycelium. The next Ant stands right there and has +1 Attack, and with its sisters next to it even more for the Anthill.

**How to fight it:** do not go into the Swarm's zone, let the Swarm come to you. Do not end a move on the mycelium (from the third level of the Heart it poisons). Break the group one unit at a time, from the edge: the bonus for neighbours shrinks with everyone who falls. Kill the Puffball from afar, because it poisons everybody next to it as it dies.

### Push and collision (Wild Herd)
A blow of the Herd moves the target by 1 or 2 hexes. If there is a **free hex** behind the target, nothing more happens. If there is a boulder, the edge of the arena or another unit, there is a **collision** and extra damage; the one the target ran into is hurt too.

**Example:** your Druid stands right in front of the Bear. The Ram hits the Druid: there is nowhere to go, so the Druid crashes into the Bear and both lose Health.

**How to fight it:** leave a free hex behind your units and do not line them up one behind another. Stay away from rocks and the edge of the arena. Large, two-hex units cannot be pushed, so they make a good front line. The Herd hits harder after a run-up: stand so close that it cannot gather speed.

### Shield Wall and runes (Iron Clan)
A dwarf standing **next to an ally** takes less damage, and between two allies even less. The bonus is counted at the moment of the blow, so it depends only on who is standing beside it now. **Runes** are forged in the settlement: a permanent +1 to the Attack, Health or armour of one support, kept for the whole game.

**Example:** three Shieldbearers stand in a row. The middle one takes 2 damage less from every blow, the outer ones 1 less.

**How to fight it:** hit an outer one, never the middle one. Break the line with a push or a pull. One strong blow is better than three weak ones, because the wall takes its share off each of them. The Clan is slow: shooters have plenty of time.

### Tide and pearl shield (Tide Brotherhood)
At the start of a round the **wave** heals the most wounded unit of the Brotherhood standing next to an enemy, and if it is badly hurt, swaps it with a healthy ally from the back. A **pearl shield** absorbs a set amount of damage and disappears; whatever does not fit in it hurts as usual.

**Example:** a wounded Crab Shieldbearer stands next to your Ogre with 2 Health left. A new round begins: the Crab Shieldbearer is at the back, and a healthy Turtle stands in its place.

**How to fight it:** **finish off in the same round**. A wounded unit left "for later" will be taken away by the wave. Take off a pearl shield with a weak blow and keep the strong one for the next. Hold your shooters far away: the Harpooner and the Siren will pull them in if they reach them.

### Eternal Watch (Barrow Kingdom)
At the end of a round the Barrow raises the **cheapest** fallen support of the Kingdom. It gets up where it fell, usually weakened. Heroes do not get up, and the number of returns in a battle depends on the level of the Barrow.

**Example:** in the same round you kill a Will-o-the-Wisp and the Lich. A first-level Barrow will raise the Will-o-the-Wisp, because it is cheaper, and the Lich will not come back.

**How to fight it:** expect the first support you kill to return, and leave somebody next to its corpse. It is best when the Watch is spent on the weakest one. Defeat the hero, for the hero does not get up. Save poisons, curses and slows for others: some of the dead are immune to them, and with the Spark Altar all of them are.

### Light of Dawn and Bloodlust (the Covenant and the Horde)
**The Light of Dawn** heals the most wounded unit of the Covenant at the start of a round. **Bloodlust** works the other way round: every death on the other side gives the whole Horde +1 Attack until the end of the battle, a few times at most.

**How to fight it:** the Covenant must be finished off, not wounded a little here and there. Against the Horde do not send your weakest supports first: each one that falls strengthens all its warriors, so it is better to lose one unit late than two at the beginning.

### Glossary of states
| State | What it does | When it passes |
|---|---|---|
| Frost | a counter, at the threshold the unit freezes | after freezing or after the battle |
| Frozen | loses the next activation | after the lost activation |
| Poison | takes Health at the start of an activation | after 2 activations |
| Rooted | does not move, but can attack what is in reach | after the next activation |
| Slowed | less Speed | after the next activation |
| Curse, lament | −1 Attack with the next attack | after that attack |
| Marked | stronger blows of the Company | at the end of the round |
| Hidden, buried | cannot be chosen as a target | after an attack, a move from underground or an enemy stepping in |
| Armour | less damage from every blow | permanent, or until the stated time |
| Pearl shield | absorbs damage | when it is used up |

## Evil automaton and bots
@words: evil automaton, bot, computer, artificial intelligence, horde, opponent, reinforcements, hint, autoplay

The computer leads the Horde (or any other side without a human) the same way in every game mode: it picks its fights, collects gold, builds up its settlements and hunts heroes.

On the arena the computer plays in a similarly sensible way. In family mode the **hint** button in the bottom bar asks the bot "what would you do" and shows the answer in a sentence at the top of the screen and highlights the target tile.

## Arena
@words: arena, 3 vs 3, 6 vs 6, quick battle, duel, treasures, draw, computer

The arena is **one battle without a map**: two different factions of your choice (in the board edition the Covenant against the Horde), with the computer or with another player. Each side chooses a hero and supports (in a 3 vs 3 battle two of the three). Who picks first and on which arena you fight is drawn at random. Treasures are chosen from the shared deck (see [Treasures and the Elixir of Rebirth](#treasures-and-the-elixir-of-rebirth)). The side that is last standing wins.

**Arena 6 vs 6** (the option "Battle size" in the wizard) is a bigger battle: six units per side. It has its own online ranking. On the arena you can choose the computer's difficulty, from Idyll to Hell.

## Campaign
@words: campaign, story, scenarios, slides, decision, choice, chapter, orders, hero carry-over, experience, roots of dawn, hunger of ash, the great migration, the last forge, song of the deep, history, name, signature, campaign points, hall of fame, finale, epilogue, conversations, dialogues, narrator

Each of the ten factions has **a campaign of its own of eight scenarios** on hand-drawn maps: **Roots of Dawn** (Dawn Alliance), **Hunger of Ash** (Dark Horde), **The Great Migration** (Wild Herd), **The Last Forge** (Iron Clan), **Song of the Deep** (Brotherhood of the Tide), **The Last Watch** (Barrow Kingdom), **The Stolen Heart** (Court of Everfrost), **The Riddle Without an Answer** (Desert Empire), **The Whisper of the Mycelium** (Forest Swarm) and **The Messengers' Debt** (Free Company). After clicking **Campaign** you choose a faction's crest, and then you see two columns: the scenarios on the left, the campaign's picture and story on the right.

Clicking a scenario shows its **orders** on the right: the chapter, the map, the opening of the story, the goal, the rules level (a campaign goes from Expedition to Empire), the enemy faction and the hero you will play, together with what it brings from the earlier scenarios. The **Set out** button starts the game. During the game the story goes on in small windows: the **narrator** speaks from a parchment (at the start of a round or on stepping onto a tile), and the **characters talk** to each other, with the name and portrait of whoever is speaking (also after a battle in which the enemy hero fell). The "Next" button (or Enter) turns the page, and **Skip the conversation** closes the whole conversation. In goals with two roles (crystals, survival) a scenario may give you the second role, for example the Horde's ritual at the Tree.

**Heroes grow through the whole campaign.** Several heroes of the faction lead the campaign in turn, and each of them takes its **experience, skills, worn artifacts and spells** into the next scenarios (the backpack and the tavern commanders stay behind). Every chapter has a **level cap** a hero brings into the scenario, and a **floor**: a hero that joins later or has not fought for a while starts at least at the chapter's level, and you choose the missing skills at the start of the game. The enemy's hero starts with experience too, more in the later chapters.

The scenarios unlock one after another: a win opens the next. You set the **difficulty** (Idyll, Fair Fight, Challenge) above the list of scenarios; it applies from the next scenario. Progress and the heroes' growth are saved in this browser; **Start the campaign again** clears both. After a win the summary screen shows what the hero takes along and offers "Next scenario". You can save a scenario in progress (**Options → Save game**) and load it from "Load a game"; the save is labelled with the scenario's name.

**Slides and decisions.** A story slide opens and closes a campaign (the **Skip** button closes it). Once in every campaign, after a won scenario, you make a **story decision**: you choose one of two ways out. The game does not hint which is better, but the choice shows its **price**: usually the enemy hero starts the next scenario with more experience. Until you decide, the next scenario does not start; if you leave earlier, the decision waits in its orders. **Start the campaign again** clears the decisions too.

**The finale of the story.** When all ten campaigns are won, five **finale campaigns** open, one after another: **The Grey Summer**, **The Unopened Letter**, **The Song of the Stones**, **The Great Merging** and **The Last Gathering**. Each has eight scenarios on the two highest rules levels, and in every chapter you may lead a hero of another faction (its crest stands by the scenario's title). The heroes bring what they gained in their own campaigns and in the earlier parts of the finale. In the last battle those you helped with your decisions help you: the enemy hero then starts weaker. The story closes with an **epilogue**: ten slides whose text depends on all your decisions. You can watch it again from the page of the last campaign.

**Name and hall of fame.** Before the first scenario write **your name** on the left (2–16 characters; a logged-in player gets the nick suggested): it signs the whole run of the campaign and stands at the table. Without a name the **Set out** button is inactive. Every won scenario gives **points**: **50** for the victory, up to **20** for speed (the full bonus when at least half of the round limit is left; always 10 in the first role of Survival), **15** when none of your heroes fell, and up to **15** for the army (1.5 less for each unit lost). The sum is multiplied by the **difficulty**: Idyll ×0.75, Fair Fight ×1, Challenge ×1.5. The screen after a win breaks the points down, and the list of scenarios shows the result next to each won one. A scenario can be played again: the best result counts. The **hall of fame** (on the right, when no scenario is chosen) has two columns: the runs of the campaign **on this device**, unfinished ones too (scenarios won and points), and **all players online**: when you are logged in, the server replays every won campaign game and records the best result of each scenario under your nick. **Start the campaign again** also clears the name and the points, but the old line stays in this device's hall of fame.

## Map editor
@words: map editor, own map, my maps, editor, drawing a map, brush, mirror, symmetry, map code, sharing, map file, trial with bots, settlement, mine, guards

In the menu choose **New game**, then **My maps**. Here you draw your own map, load a map from somebody and play on any of them. A map is kept by itself after every change, in this browser (50 maps at most). When you are logged in, **Sync with the account** exchanges the maps with your account, so you have them on every device: of two versions of the same map the newer one stays. Deleting a map deletes it from the account too, but a device that still has it will send it again when it syncs.

### Drawing
- **Terrain:** random (different in every game), easy (1 movement point), hard (2 points), obstacle, water, bridge and **Off the map**, which cuts out any shape. The **Wide brush** paints seven hexes at once.
- **Bases and the Tree:** a map has one Tree and two to four bases. Choose the tool and touch a hex, and the base moves there. The eraser takes the third and the fourth base away. At most as many factions play on a map as it has bases; when there are fewer, they take the first bases and the others are ordinary land. The goals Crystals to the Tree and Survival are always played by two sides.
- **Objects:** treasures, guardians' lairs, neutral groups of three strengths, chests, settlements, mines, huts and more. **An object you place at least once appears only where you put it. The others are drawn at random as usual.** The exception: when there are too few guardians' lairs, the game draws the missing ones.
- **Goals of the game:** you can point out the middle of the map (the Boss, the Artifact, the middle control point) and the side control points: one for every base. Without that the game picks them.
- **Mirror** and **Turn** draw the other half together with the first one, and **Quarters** all four parts at once, so the sides have equal chances.
- **Undo** and **Redo** (Ctrl+Z, Ctrl+Y), and zoom with the **+** and **−** buttons. On a phone you move an enlarged map after switching **Move** on.

### Hex settings and starting conditions
Choose **Hex settings** and touch one of the hexes with a dashed golden rim. Whatever you do not set is drawn at random as usual, and the hexes you have set carry a golden star on the map.

- **Guards** (neutral groups and settlements to take): up to five units chosen exactly, neutral ones or from any faction. The first one leads and is seen on the map. The reward for the fight still depends on the strength of the group you place on the hex.
- **Chest:** the artifact that lies in it. From the Settlement level on, the finder may still take gold instead.
- **Treasure:** which one exactly. A chosen treasure does not turn up a second time among the random ones.
- **Settlement and base:** the buildings that already stand there and their level. A building brings along those it needs.
- **Starting conditions** of each side (the buttons in the details of the map, or a touch on the base): gold, wood, ore and Dust, and the treasures, up to eight, chosen or random. **The same for every base** evens the chances.

With the symmetry on, the hex on the other side gets the same. A setting the chosen level does not have (buildings in the Expedition, for example) simply does nothing.

### Messages during the game
In the details of the map, **Add a message** shows the narrator's words or a conversation during the game, as in a campaign. A map holds 20 messages, each of up to 8 lines.

- **When:** from a chosen round, when a hero comes to a hex, when a battle begins, ends, is won or is lost. **Point out hexes on the map** chooses the places; with none chosen, a message about a battle is about every battle.
- **For whom:** a message about a round is seen by everybody (or by one side). The others are seen by the side that set them off, each side once. You can narrow that to one side or show the message to everybody at once.
- **Who speaks:** the narrator, the hero who set it off, the hero of a chosen side or any character of the game. **Preview** shows the finished conversation.

On a map with a story or messages an online game does not use simultaneous turns.

### Details and the trial
On the right (on a phone: the **Details and test** page) you write the name, a description and a story for the start of the game, and choose the level and the goal. Objects this level does not have are dimmed. Below, the game tells you at once what has to be put right, for example that guards close the only way, and warns when one side clearly has it better. **Run the trial** plays 20 quick bot games and shows how many times each base won.

### Playing and sharing
**Play** leads straight to the seats, with the map's level and goal. In the new game wizard the map is under the **My map** button, and there you choose the level and the goal yourself. **Share** gives a code to paste and a file; the other person loads them with the **Load a map** button. You can play on such a map at an online table too, but games on players' maps do not count for the ranking, neither online nor on one computer. At an online table only its owner knows where the objects are.

## The novel and the Chronicle
@words: novel, chronicle, story, world, history, peoples, characters, places, creatures, world map, crown of the world, quotes, lines, bubbles, discovering, lore, relic, pdf

**The novel** (a button in the main menu and on the list of campaigns) tells the whole story of the game's world, chapter by chapter. The game remembers where you stopped, and you can also download the book as a PDF. The book exists in Polish and in English and follows the language of the game. The novel gives away how the campaigns end, so if you would rather discover the story by playing, start with the campaigns.

**The Chronicle** (a button in the main menu) fills up by itself as you play. It has four tabs:
- **World map:** the pins are places. A question mark is a place you do not know yet; click it and the Chronicle tells you which campaign leads there. A place is opened by a won campaign scenario, and the seat of a people (where its Relic lies) also by any game won with that people.
- **Peoples:** who they are, what they guard and how they speak. You open a people by playing as it or by meeting one of its heroes in battle. The second part of the entry, "A hundred years ago", opens once you have won the finale campaign **The Song of the Stones**.
- **Characters** and **Creatures:** heroes and units, with a quote and a story. An entry opens when the character stands on the arena with you, on your side or across the field.

A dot by an entry means you have not read it yet. The Chronicle is saved in this browser, and it also counts the campaign scenarios you won before it existed.

**Quotes and exchanges.** Every unit and every artifact has a quote of its own: under the large card of a unit and in an artifact's window (right mouse button). When two heroes meet, they exchange a sentence at the start of the battle, depending on who is facing whom. The bubbles go away by themselves and do not block clicks.

## Tournament
@words: tournament, tournament of the day, roguelike, relics, eight battles, one life, boss, black dragon, choice of hero, random faction, ranking of the day, mana crystal, mana spring, spare book, master's chest, heart of oak, wind feather, phoenix ash

The **Tournament** is a roguelike mode of **eight 6 vs 6 arena battles in a row**. You have **one life**: a lost battle ends the tournament. You choose **any hero of any faction** (all of them are open from the start, the Brave Duck too) and go through consecutive stages: Forest Gate, Crossroads, Ashes, Stone Ford, Shadow Marsh, Wolf Pass, Black Moat and the Last Throne. At each stage you face a **random faction other than yours** (never the same one twice in a row) and one of its heroes, and the last stage is a **boss**: the leader of the drawn faction (e.g. the Horde's Black Dragon or the Covenant's Golden Dragon). The computer grows stronger from stage to stage (more mana, spells and artifacts).

After each win you choose one of three **relics** that stay until the end of the tournament. There are 20 of them:

- **Magic and gear:** Mana Crystal (+1 mana and +2 HP), Mana Spring (+2 mana), Spare Book (two extra spells), Master's Chest (two extra artifacts), Sage's Satchel (+1 mana and a spell), Wanderer's Kit (an artifact and +1 mana).
- **The hero:** Heart of Oak (+4 HP), Lion's Fang (+1 ATK), Warden's Stone (every blow 1 weaker), Silver Mirror (the first blow does nothing), Crown of Thorns (whoever wounds the hero in melee loses 2 HP), Chalice of Living Water (+1 HP at the start of every round).
- **The team:** Banner of the Oath (supports +1 ATK), Wanderers' Bread (supports +1 HP), Wind Feather (everyone +1 SPD), War Drum (the first attack of each unit +2 ATK).
- **Against the enemy:** Winter Bell (−2 SPD in the first activation), Seal of Shadow (the enemy hero starts 3 HP short).
- **A treasure in every battle:** Phoenix Ash (a Phoenix Feather), Storm Flask (a Lightning in a Bottle).

You can hold the same relic twice, and its bonuses then add up. The exceptions are the Warden's Stone and the Silver Mirror: you can hold only one of each.

The **Tournament of the day** is the same tournament for all players on a given day (the same opponents for the same faction, and the same offers). The result of logged-in players goes to the **ranking of the day**.

**Saving:** the tournament saves itself between battles, so closing the tab does not lose it; "Load a game" has a "Tournament in progress" entry with a "Resume" button. There is no manual save in a battle, because a tournament has one life. Leaving a battle of an ordinary tournament gives no retry: the battle waits in the same state, and the tournament page's button becomes "Back to the battle". Leaving a battle of the tournament of the day ends it, and the stages cleared so far count.

## Online play and ranking
@words: online, internet, account, login, new account, room, room code, invitation, friends, ranking, points, wins, table, saved online games

After choosing the mode in the menu ("where you play"), choose **online**. You create an **account** (a nickname and a password) or log in. Then:
- **Play with friends:** you create a **room** (a table). You give the room code to friends, who choose "Join a game" in the menu, or you invite players from the list next to it. The table's settings are changed by its founder, who also starts the game. You can take several seats and play them in turn at one computer, and the computer fills the free seats.
- **Saved online games:** games saved on the server can be resumed (you cannot change the settings of such a game).
- **Rank** (main menu, "Your games"): points for wins in Skirmish, Arena and the Tournament bring the ranks: Bronze, Silver from 75, Gold from 200, Platinum from 400, Emerald from 700, Diamond from 1100 and the Crystal Tree from 1700 points.
- **Ranking:** points for wins (see [Difficulty levels](#difficulty-levels)) form a table of the best players; there is a separate ranking for Arena 6 vs 6 and for the Run of the day. Games with custom settings give no points.
- **My account:** change the password, log out on all devices, and delete the account (with its online saves and points; this cannot be undone). An account cannot be recovered without the password.

**Simultaneous turns (digital Skirmish).** At the start of the game, sides that cannot meet yet play **at the same time**: nobody waits for the others' moves. Each group of such sides plays its round separately, and when everyone has finished, the round is merged into one. A side that finishes early sees "Waiting for: …". Sides "can meet" when their heroes' reach (movement and jumps: Gate, portal) touches the same hex or a foreign settlement; the log then says "End of simultaneous turns" and that pair plays **in turn, for good**. The "⇄ Simultaneous turns" badge by the round number shows the mode is still on. The table owner can switch it off in the room; hot-seat, play against the computer and story maps always play in turn.

In the lobby there is a **general chat**, in a room a **room chat** (messages live only as long as the server runs) and a list of online players with an "Invite" button. Online and local play use the same engine, so the rules are identical.

Finished games go to the server whole but without the players' names, also those played without an account. The author uses them to check the balance and to teach the computer to play better. You can switch it off on the first page of the menu ("Sending games") or in **Options**. The server always keeps online games.

## Family mode
@words: help, beginner, child, parent, family, autopilot, walk, children, young player, help for a child, hint

The game is also prepared for playing with a child (from age 5):
- **Walk** (level I) means short duels on a board without abilities and the ritual, with its own table of points.
- In a skirmish, click the **Help** button next to a human player and tick what this player should have (each on its own; also useful for someone new to the game): **More Health and movement** (the hero has 2 more Health in battle and 1 more movement point on the map), **Hints** (a button in their turn that suggests a move) and **The computer runs the settlements**. The other players play as usual.
- **The computer runs the settlements** works on levels with settlements: the child **walks and fights**, while a parent of the same faction (without this help) builds, recruits and trades (gold and resources are shared). If there is no such player, the computer looks after the settlements. The child's chests open by themselves.

## Custom settings
@words: custom settings, custom, switches, layer, dice, battle round limit, reserve hero, horde reinforcements, initiative tie

**Custom settings** let you switch the rules separately. Five sections: **levels and mechanics** (from "no settlements" to "+ Relic and factions"; requires hero development), **hero** (movement 2–5, a reserve hero), **battle** (arena or board, no abilities, dice, initiative tie), **battle round limit** (20 / 30 / 40 / 60 / 80), **the Horde and the computer** (the Horde's reinforcements, an extra hero in co-op) and **treasures and start** (only Elixirs). The defaults correspond to the ordinary rules of the game. **Games with custom settings give no ranking points.**

## Controls and shortcuts
@words: shortcuts, keys, keyboard, mouse, phone, touch, right button, ctrl, space, esc, holding, rotating, full screen

| Key | Action |
|---|---|
| Space / E | end the turn (on the map; with a commander: the turn of both heroes) |
| Tab | lead the other hero of the turn (main hero ↔ commander) |
| Arrows | choose a hex on the map or the arena |
| Enter | do what a click on the chosen hex does |
| Space | end the activation (in battle) |
| U or Ctrl+Z | undo the last step on the map |
| F | fast-forward the bots' moves |
| Z | switch on the active unit's ability |
| S | show treasures in battle |
| Ctrl | held over a unit in battle: shows where it can get to and whom it can reach |
| D | event log |
| R | rules and cards |
| O | options |
| Esc | close the window |

**Mouse:** the left button selects and acts, the **right button held** shows details and explanations (on large units a right click turns the tail). Merely hovering opens no tooltips. **Phone:** the game works on a phone **in landscape** (in portrait it asks you to rotate). Holding a finger shows details and explanations. The buttons of the bottom bar and windows have enlarged touch areas. You move the map with a finger, and a window that does not fit scrolls. **Windows** are closed by the golden cross with a gem in the corner, the Esc key or a click beside the window.

## Saves, options and language
@words: save, save game, load, autosave, options, log, language, polish, english, flag, animations, music, full screen, installation, PWA, phone, bug report

- **Save:** the game saves itself (**autosave**) and you can save it under your own name (**Options → Save game**). You load in the main menu ("Load a game"): the last game, a save under a name, or a game from a file. **Download file** next to a save makes a file you can load on another device. A save is the settings plus a list of moves, so after loading the state is exactly the same.
- **Options** (the **O** key) have sections: Game, Sound, Look and language, Save, and the list of keyboard shortcuts. They hold: the pace of the bots, the speed of animations (faster ones shorten fights), the **interface size** (100, 115 or 130%; on a phone and in a small window only 100%), language, the Autoplay mode, the heroes' words before a battle (they can be switched off), the look of portraits (you can go back to round ones on a weaker device), rules and cards, the log, and leaving the game.
- **Log** (the **D** key): a list of the game's events that helps you understand what happened. It shows your faction's entries, the battles you took part in and what everybody shares (the rounds, the goal's progress, the end of the game); other factions' moves and finds are not shown.
- **Language:** Polish and English. The game picks it from the browser's settings, and you can change it with the flags in the top right corner of the menu or in the options; the choice is remembered. The English version has its own logo.
- **Phone and installation:** the game can be installed like an app (the options show an installation hint), and after installation it runs full screen.
- **Bug report:** during the game you can describe a problem; the report gets the last lines of the log and the state of the game. Without a connection to the server the report waits in the browser ("For testers" → "Send to the author").

## Special cases and questions
@words: questions, faq, special cases, draw, I can't, why, what if, problem

**What if the last heroes of both sides fall in the same battle?** In the game of crystals the Horde wins: the Covenant wins only with crystals, so when its last hero falls it loses, even if the Horde's last hero fell too (from the level Kingdom only when it has no settlement left). In the other goals the rule of the goal counts ([Goals of the game](#goals-of-the-game)).

**Why can't I buy a second building?** On the level Principality and above only the price limits you. Check in the building tree what is missing: a locked (grey) node says which building must stand.

**Why can't I recruit in a captured settlement?** A settlement captured by another faction gives income, a market and a hospital, but does not recruit.

**Where are the cards of units and treasures?** In the same "Rules and cards" window, in the tabs "Units", "Treasures", "Artifacts", "Spells" and "Map locations".

**Where is the printable manual?** At the bottom of this page: the link opens the board game's manual in a new tab (it is in Polish only).
