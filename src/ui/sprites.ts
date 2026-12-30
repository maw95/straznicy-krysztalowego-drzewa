// 2D unit sprites (the digital edition): sheets of frames cut from AI clips (docs/grafika/POTOK_ANIMACJI.md).
// A unit has one sheet per clip plus two stills; every unit faces right, the other side is a mirror image.

import { asset } from './common';

/** How a unit with sprites is drawn. Add a unit here once its folder in public/assets/jednostki is accepted. */
export interface SpriteSpec {
  /** Folder under public/assets (anim.json, stoi.webp, martwy.webp and one sheet per clip). */
  dir: string;
  /** Width (canvas pixels) the frame is drawn at (units packed before anim.json held the body measures). */
  width?: number;
  /** The box (canvas pixels) the unit's body is fitted into: LARGE for a unit on two hexes, SMALL on one; the frame follows from it. */
  box?: readonly [number, number];
  /** The picture is drawn this much taller (< 1: lower) than it is wide, anchored at the feet. */
  stretchY?: number;
  /** Where the feet stand, as a fraction of the frame height (when anim.json does not say). */
  feet?: number;
  /** The hit is drawn in code as a smooth lean back from a blow in front (the AI hit clip of this unit morphs and flickers, so it is not used). */
  recoil?: boolean;
  /** The attack clip barely moves the body (a rigid machine): it is drawn jabbing forward this many times, by this share of its body width. */
  lunge?: { jabs: number; reach: number };
  /** Playback speed of each clip against its recorded 24 fps (the take-off and landing are slowed or sped up here). */
  speed: Record<string, number>;
}

/** Body boxes: a unit on two hexes and a unit on one (width × height of the visible body, canvas pixels). */
const LARGE = [150, 120] as const;
const SMALL = [76, 96] as const;

export const SPRITES: Record<string, SpriteSpec> = {
  goldDragon: { dir: 'jednostki/zloty_smok', width: 250, feet: 0.85, speed: { wzbicie: 2, lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  pegasus: { dir: 'jednostki/pegaz', box: [132, 106] as const, speed: { wzbicie: 2, lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  werewolfLord: { dir: 'jednostki/wladca_wilkolakow', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  ironFistOgre: { dir: 'jednostki/ogr_zelazna_piesc', box: LARGE, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  // The legs are too long for the body in the picture: squashed from the feet up (report 216950).
  unicornKing: { dir: 'jednostki/krol_jednorozcow', box: LARGE, stretchY: 0.86, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  elfDruid: { dir: 'jednostki/elf_druid', box: SMALL, speed: { chod: 1.4, atak: 1.5, atak_wrecz: 1.5, smierc: 1.5, trafienie: 1.4 } },
  nymph: { dir: 'jednostki/nimfa', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  // Goblins are short: the shaman stands lower than the elf and the nymph.
  goblinShaman: { dir: 'jednostki/goblin_szaman', box: [110, 98] as const, speed: { chod: 1.4, atak: 1.5, atak_wrecz: 1.5, smierc: 1.5, trafienie: 1.4 } },
  // The spider and the bat are wide and low: a wider box makes them big and menacing (they overhang their hex a little).
  caveSpider: { dir: 'jednostki/pajak_jaskiniowy', box: [92, 68] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  shadowBat: { dir: 'jednostki/nietoperz_cienia', box: [80, 80] as const, speed: { wzbicie: 2, lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  // The Black Dragon now stands on the ground (a long body with a tail): a wider box keeps it as big on screen as the Golden Dragon (report 674974).
  blackDragon: { dir: 'jednostki/czarny_smok', box: [200, 150] as const, speed: { wzbicie: 2, lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  // The throw is played fast so that the boulder (a projectile drawn by the arena, styles.css) leaves his hands with the blow.
  // Level 3 recruits (Osada).
  hedgehog: { dir: 'jednostki/jezozwierz', box: [84, 70] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  centaur: { dir: 'jednostki/centaur', box: [130, 126] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  boar: { dir: 'jednostki/alabastrowy_odyniec', box: [134, 102] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  treeGuardian: { dir: 'jednostki/opiekun_drzewa', box: LARGE, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  ratman: { dir: 'jednostki/szczurolak', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  hellhound: { dir: 'jednostki/piekielny_ogar', box: [100, 80] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  salamander: { dir: 'jednostki/salamandra_popiolu', box: [164, 96] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  minotaurChief: { dir: 'jednostki/herszt_minotaurow', box: LARGE, speed: { chod: 1.4, atak: 1.5, smierc: 1, trafienie: 1.4 } },
  // The wild neutrals (30.12.2026): everything about them was made on the author's own computer (scripts/animacje/nowa_jednostka.py).
  basilisk: { dir: 'jednostki/bazyliszek', box: [172, 140] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  drowner: { dir: 'jednostki/utopiec', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  drownedMaid: { dir: 'jednostki/topielica', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  leshy: { dir: 'jednostki/leszy', box: LARGE, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  bies: { dir: 'jednostki/bies', box: [164, 134] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  kikimora: { dir: 'jednostki/kikimora', box: [80, 86] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  rarog: { dir: 'jednostki/rarog', box: [96, 88] as const, speed: { lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  lavaSnail: { dir: 'jednostki/lawowy_slimak', box: [170, 124] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  lightEater: { dir: 'jednostki/swiatlozerca', box: [172, 130] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  cyclops: { dir: 'jednostki/cyklop', box: LARGE, speed: { chod: 1.4, atak: 2.2, atak_wrecz: 1.5, smierc: 1.5, trafienie: 1.4 } },
  hydra: { dir: 'jednostki/hydra', box: [165, 130] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  griffin: { dir: 'jednostki/gryf', box: [172, 140] as const, speed: { wzbicie: 1, lot: 1, atak: 1, smierc: 1, trafienie: 1 } },
  moonWolf: { dir: 'jednostki/srebrna_wilczyca', box: [104, 84] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  duskManticore: { dir: 'jednostki/mantykora_zmierzchu', box: LARGE, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  braveDuck: { dir: 'jednostki/dzielna_kaczka', box: SMALL, speed: { lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  ancientBear: { dir: 'jednostki/prastary_niedzwiedz', box: LARGE, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  // The neutral encounter units (11.11). The two bosses on two hexes use LARGE; the weak ones sit in one-hex boxes.
  shardling: { dir: 'jednostki/kruszyniec', box: [64, 90] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  burrower: { dir: 'jednostki/podkopnik', box: [94, 66] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1, trafienie: 1.4 } },
  skyEagle: { dir: 'jednostki/orzel_skalny', box: [88, 104] as const, speed: { wzbicie: 1, lot: 1, atak: 1, smierc: 1, trafienie: 1 } },
  harpy: { dir: 'jednostki/harpia', box: [100, 96] as const, speed: { wzbicie: 1, lot: 1, atak: 1, smierc: 1, trafienie: 1 } },
  pincer: { dir: 'jednostki/szczypiec', box: [98, 72] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  bogCrawler: { dir: 'jednostki/bagienny_pelzacz', box: [80, 98] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  stoneGolem: { dir: 'jednostki/kamienny_golem', box: LARGE, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  stormKing: { dir: 'jednostki/krol_burzy', box: [172, 150] as const, speed: { lot: 1.25, atak: 1, smierc: 1.5, trafienie: 1 } },
  tentacle: { dir: 'jednostki/macka_krakena', box: [70, 100] as const, speed: { atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  kraken: { dir: 'jednostki/kraken', box: [184, 144] as const, speed: { atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  // Levels 5 and 6 (15.11): static stand-ins made by scripts/assets/figurki_statyczne.py: a standing and a lying picture, no clips yet
  // (the unit glides, its blow lands at once, a hit is a shake). The clips are on the list in docs/BACKLOG.md, section 2a.
  dawnKnight: { dir: 'jednostki/rycerz_switu', box: [70, 104] as const, speed: { trafienie: 1 } },
  dawnHuntress: { dir: 'jednostki/lowczyni_gaju', box: [70, 100] as const, speed: { atak: 1.3 } },
  dawnSage: { dir: 'jednostki/medrzec_gaju', box: [70, 104] as const, speed: {} },
  hordeWarlord: { dir: 'jednostki/wodz_hordy', box: [80, 104] as const, speed: {} },
  hordeCrossbow: { dir: 'jednostki/kapitan_kusznikow', box: [80, 78] as const, speed: {} },
  hordeShadow: { dir: 'jednostki/szaman_cieni', box: [80, 100] as const, speed: {} },
  dawnPhoenix: { dir: 'jednostki/feniks_switu', box: [170, 140] as const, speed: { wzbicie: 2, lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  doomBehemoth: { dir: 'jednostki/behemot_zaglady', box: [170, 130] as const, speed: {} },
  silverFox: { dir: 'jednostki/srebrny_lis', box: [92, 70] as const, speed: {} },
  dawnOwl: { dir: 'jednostki/sowa_switu', box: [92, 92] as const, speed: { wzbicie: 2, lot: 1.25, atak: 1, smierc: 1.5, trafienie: 1.4 } },
  dryadArcher: { dir: 'jednostki/driada_luczniczka', box: [70, 100] as const, speed: { atak: 1.5 } },
  whiteStag: { dir: 'jednostki/bialy_jelen', box: [130, 130] as const, speed: {} },
  goblinSlinger: { dir: 'jednostki/goblin_procarz', box: [84, 76] as const, speed: {} },
  gargoyle: { dir: 'jednostki/gargulec', box: [92, 96] as const, speed: { wzbicie: 2, lot: 1.25, atak: 1, smierc: 1.5, trafienie: 1.4 } },
  caveTroll: { dir: 'jednostki/troll_jaskiniowy', box: [92, 100] as const, speed: {} },
  shadowWyvern: { dir: 'jednostki/wiwerna_cienia', box: [160, 130] as const, speed: { wzbicie: 2, lot: 1.25, atak: 1, smierc: 1.5, trafienie: 1.4 } },
  // Wild Herd (backlog 61g, G4 phase 5): all nineteen units with a full set of clips. Two-hex: greatAurochs, steppeLamignat (flies),
  // warRhino, drumElephant, bullMoose, indrik. The flyers (eagleHunter, steppeLamignat) stand on the ground (24.11) and take off (wzbicie), fly, land.
  greatAurochs: { dir: 'jednostki/tur_olbrzymi', box: LARGE, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  satyrHornlord: { dir: 'jednostki/satyr_rogoglos', box: [70, 104] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  windAntelope: { dir: 'jednostki/antylopa_wiatru', box: [126, 120] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  thunderRam: { dir: 'jednostki/baran_gromu', box: LARGE, speed: { chod: 1.4, atak: 1, smierc: 1.5, trafienie: 1.4 } },
  aurochsScout: { dir: 'jednostki/tur_zwiadowca', box: [134, 108] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  eagleHunter: { dir: 'jednostki/orzel_lowca', box: [100, 88] as const, speed: { wzbicie: 2, lot: 1.25, atak: 1, smierc: 1.5, trafienie: 1.4 } },
  planetnik: { dir: 'jednostki/planetnik', box: [70, 108] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  satyrPiper: { dir: 'jednostki/satyr_dudziarz', box: [66, 100] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  youngAurochs: { dir: 'jednostki/mlody_tur', box: [134, 98] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  kulan: { dir: 'jednostki/kulan', box: [126, 108] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  steppeArcher: { dir: 'jednostki/lucznik_stepowy', box: [134, 124] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  forestBison: { dir: 'jednostki/zubr_lesny', box: [140, 116] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  steppeLamignat: { dir: 'jednostki/lamignat_stepowy', box: [130, 118] as const, speed: { wzbicie: 1.8, lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  warRhino: { dir: 'jednostki/nosorozec_bojowy', box: LARGE, speed: { chod: 1.4, atak: 1, smierc: 1, trafienie: 1.4 } },
  muskOx: { dir: 'jednostki/wol_pizmowy', box: [134, 106] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  arkar: { dir: 'jednostki/arkar', box: [90, 80] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  drumElephant: { dir: 'jednostki/slon_bebniarz', box: [170, 140] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  bullMoose: { dir: 'jednostki/los_byk', box: [150, 130] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  indrik: { dir: 'jednostki/indrik', box: [150, 130] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  // Brotherhood of the Tide (G4, 23.11): all nineteen characters with a full set of clips. Two-hex: albatross (hovers: lot clip), reefGolem, leviathan, seaSerpent.
  shellTurtle: { dir: 'jednostki/zolw_skorupiak', box: [90, 66] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  tritonHarpoon: { dir: 'jednostki/trytonski_harpunnik', box: [70, 106] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  frogLeaper: { dir: 'jednostki/zabi_skoczek', box: [80, 100] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  crabShield: { dir: 'jednostki/krabolud_tarczownik', box: [70, 98] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  inkOctopus: { dir: 'jednostki/osmiornica_atramentowa', box: [78, 52] as const, speed: { chod: 1.4, atak: 1, smierc: 1.5, trafienie: 1.4 } },
  sharkman: { dir: 'jednostki/rekinolak', box: [70, 106] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  pearlPriestess: { dir: 'jednostki/kaplanka_perel', box: [70, 108] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  lobsterKnight: { dir: 'jednostki/homar_pancerny', box: [90, 92] as const, speed: { chod: 1.0, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  // The Albatross stands on the ground (the author, 25.11) and takes off for a move, like the Black Dragon; its hit is drawn in code.
  albatross: { dir: 'jednostki/albatros', box: [150, 124] as const, speed: { wzbicie: 2.8, lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  reefGolem: { dir: 'jednostki/rafowy_golem', box: LARGE, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  seaWitch: { dir: 'jednostki/morska_wiedzma', box: [72, 100] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  // The Leviathan shows its whole body on land (the author, 25.11; was a head rising from water); its hit is drawn in code.
  leviathan: { dir: 'jednostki/lewiatan', box: [170, 90] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.2 } },
  tritonKing: { dir: 'jednostki/krol_trytonow', box: [80, 104] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  sirenSinger: { dir: 'jednostki/syrena_piesniarka', box: [80, 104] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  seaSerpent: { dir: 'jednostki/waz_morski', box: LARGE, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  walrusCaptain: { dir: 'jednostki/mors_kapitan', box: [80, 104] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  tritonGuard: { dir: 'jednostki/trytonski_straznik', box: [74, 100] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  harpooneer: { dir: 'jednostki/harpunniczka', box: [78, 100] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  sefiran: { dir: 'jednostki/sefiran_plamisty', box: [76, 54] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  // Iron Clan (G4, 23.11): all nineteen characters with a full set of clips. Two-hex: dwarfCannon, clanColossus.
  shieldDwarf: { dir: 'jednostki/krasnolud_tarczownik', box: [66, 106] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.0, trafienie: 1.4 } },
  bronzeMole: { dir: 'jednostki/kret_z_brazu', box: [90, 52] as const, speed: { chod: 1.4, atak: 1, smierc: 1.5, trafienie: 1 } },
  brassSpider: { dir: 'jednostki/mosiezny_pajak', box: [108, 54] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  armoredBear: { dir: 'jednostki/niedzwiedz_w_zbroi', box: [130, 104] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  battleSmith: { dir: 'jednostki/kowal_bitewny', box: [70, 108] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.9, trafienie: 1 } },
  bronzeSentinel: { dir: 'jednostki/wartownik_z_brazu', box: [60, 112] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  ramGoat: { dir: 'jednostki/koziol_taranowy', box: [92, 80] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  giantSlayer: { dir: 'jednostki/pogromca_olbrzymow', box: [88, 132] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  skarbnik: { dir: 'jednostki/skarbnik', box: [72, 106] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.0 } },
  hammerGuard: { dir: 'jednostki/gwardia_mlota', box: [70, 106] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  dwarfCannon: { dir: 'jednostki/armata_klanow', box: LARGE, speed: { chod: 1.4, atak: 1.5, smierc: 1.2, trafienie: 1.4 } },
  clanColossus: { dir: 'jednostki/kolos_kuzni', box: [150, 130] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.1, trafienie: 0.9 } },
  ironThane: { dir: 'jednostki/tan_zelaznobrody', box: [80, 104] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  runeMatron: { dir: 'jednostki/matka_run', box: [80, 104] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  passWarden: { dir: 'jednostki/straznniczka_przeleczy', box: [80, 104] as const, speed: { chod: 1.4, atak: 1, smierc: 1.5, trafienie: 1.4 } },
  oldMiner: { dir: 'jednostki/stary_gormistrz', box: [80, 104] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  clanWarrior: { dir: 'jednostki/wojownik_klanu', box: [74, 100] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  mountainCrossbow: { dir: 'jednostki/kusznik_gor', box: [78, 100] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  forgePriest: { dir: 'jednostki/kaplan_kuzni', box: [74, 100] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.0 } },
  // Free Company (G4): all nineteen characters are animated.
  foxCaptain: { dir: 'jednostki/ruda_atamanka', box: [76, 104] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.4 } },
  badgerSapper: { dir: 'jednostki/borsuk_saper', box: [76, 94] as const, speed: { chod: 1.4, atak: 1.5, smierc: 0.9, trafienie: 1.4 } },
  ravenSeer: { dir: 'jednostki/kruk_wieszczek', box: [68, 96] as const, speed: { wzbicie: 2, lot: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.0 } },
  otterSmuggler: { dir: 'jednostki/wydra_przemytniczka', box: [82, 104] as const, speed: { chod: 1.2, atak: 1.5, smierc: 1.5, trafienie: 1.0 } },
  weaselKnife: { dir: 'jednostki/lasica_z_nozem', box: [76, 98] as const, speed: { chod: 1.4, atak: 1, smierc: 1.5, trafienie: 1.1 } },
  martenSlasher: { dir: 'jednostki/kuna_rebajlo', box: [84, 104] as const, speed: { chod: 1.4, atak: 1, smierc: 0.9, trafienie: 1 } },
  wildcatBajka: { dir: 'jednostki/zbiczka_bajdurka', box: [88, 100] as const, speed: { chod: 1.4, atak: 1, smierc: 0.9, trafienie: 1 } },
  hareHerbalist: { dir: 'jednostki/zajeczyca_zielarka', box: [62, 112] as const, speed: { chod: 1.4, atak: 1, smierc: 0.9, trafienie: 1 } },
  otterScout: { dir: 'jednostki/wydra_zwiadowczyni', box: [84, 80] as const, speed: { chod: 1.4, atak: 1, smierc: 0.9, trafienie: 1.1 } },
  magpieThief: { dir: 'jednostki/sroka_zlodziejka', box: [94, 84] as const, speed: { chod: 1.4, atak: 1, smierc: 0.9, trafienie: 1 } },
  squirrelArcher: { dir: 'jednostki/wiewiorka_luczniczka', box: [76, 88] as const, speed: { chod: 1.4, atak: 1.1, smierc: 0.9, trafienie: 1 } },
  beaverEngineer: { dir: 'jednostki/bobr_inzynier', box: [72, 94] as const, speed: { chod: 1.4, atak: 1, smierc: 0.9, trafienie: 1 } },
  polecatPoisoner: { dir: 'jednostki/tchorz_smrodnik', box: [68, 100] as const, speed: { chod: 1.4, atak: 1.1, smierc: 0.9, trafienie: 1 } },
  catFencer: { dir: 'jednostki/kocur_fechmistrz', box: [96, 100] as const, speed: { chod: 1.4, atak: 1.1, smierc: 0.9, trafienie: 1 } },
  wolverine: { dir: 'jednostki/rosomak_zabijaka', box: [86, 92] as const, speed: { chod: 1.4, atak: 1.1, smierc: 0.9, trafienie: 1.1 } },
  marmotPetard: { dir: 'jednostki/swistak_petardnik', box: [66, 94] as const, speed: { chod: 1.4, atak: 1.1, smierc: 0.9, trafienie: 1.1 } },
  toadGunner: { dir: 'jednostki/ropuch_z_hakownica', box: [146, 108] as const, speed: { chod: 1.4, atak: 1.1, smierc: 0.9, trafienie: 1 } },
  raccoonDogSpy: { dir: 'jednostki/jenot_szpieg', box: [86, 82] as const, speed: { chod: 1.4, atak: 1.1, smierc: 0.9, trafienie: 1.1 } },
  towerMonitor: { dir: 'jednostki/waran_wiezowy', box: [184, 140] as const, speed: { chod: 1.4, atak: 1, smierc: 0.9, trafienie: 1 } },
  // Barrow Kingdom and Court of Everfrost (17.12.2026): chod/lot, atak and smierc clips only; the hit is drawn in code (recoil).
  barrowKing: { dir: 'jednostki/krol_kurhanu', box: SMALL, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.3 } },
  lanternWraith: { dir: 'jednostki/latarniczka_mgiel', box: [76, 100] as const, speed: { lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  headlessKnight: { dir: 'jednostki/bezglowy_jezdziec', box: LARGE, speed: { chod: 1.4, atak: 1, smierc: 1.5, trafienie: 1 } },
  bellKeeper: { dir: 'jednostki/duch_dzwonnika', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  skeletonSpear: { dir: 'jednostki/szkielet_halabardnik', box: SMALL, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.3 } },
  willOWisp: { dir: 'jednostki/bledny_ognik', box: [56, 56] as const, speed: { lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  penitentShade: { dir: 'jednostki/zjawa_pokutnika', box: SMALL, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.3 } },
  skeletonArcher: { dir: 'jednostki/szkielet_lucznik', box: SMALL, speed: { chod: 1.4, atak: 1, smierc: 1.5, trafienie: 1.3 } },
  hauntedArmor: { dir: 'jednostki/nawiedzona_zbroja', box: SMALL, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.3 } },
  viy: { dir: 'jednostki/wij_podziemny', box: LARGE, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.3 } },
  lich: { dir: 'jednostki/lisz', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  scarecrow: { dir: 'jednostki/strach_na_wroble', box: SMALL, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.3 } },
  vampire: { dir: 'jednostki/wampir', box: [76, 104] as const, speed: { wzbicie: 2, lot: 1.25, atak: 1.3, smierc: 1, trafienie: 1 } },
  strzyga: { dir: 'jednostki/strzyga', box: SMALL, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.3 } },
  kostucha: { dir: 'jednostki/kostucha', box: [76, 110] as const, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.3 } },
  boneDragon: { dir: 'jednostki/kosciany_smok', box: [200, 150] as const, speed: { wzbicie: 2, lot: 1.25, atak: 1.3, smierc: 1.2, trafienie: 1 } },
  wardCaptain: { dir: 'jednostki/kapitan_warty', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  spectralArcher: { dir: 'jednostki/upiorna_luczniczka', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  penitentMonk: { dir: 'jednostki/pokutny_mnich', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  marzanna: { dir: 'jednostki/marzanna', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  frostJarl: { dir: 'jednostki/jarl_szronu', box: LARGE, speed: { chod: 1.4, atak: 1.1, smierc: 1.5, trafienie: 1 } },
  snowLynx: { dir: 'jednostki/rys_sniezny', box: SMALL, speed: { chod: 1.4, atak: 1.4, smierc: 1.5, trafienie: 1 } },
  oldHailer: { dir: 'jednostki/stary_gradowy', box: SMALL, speed: { chod: 1.4, smierc: 1.5, trafienie: 1, atak: 1.4 } },
  frostImp: { dir: 'jednostki/chochlik_szronu', box: [60, 70] as const, speed: { lot: 1.25, smierc: 1.5, atak: 1.4, trafienie: 1 } },
  ermine: { dir: 'jednostki/gronostaj_dworski', box: SMALL, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1 } },
  courtPage: { dir: 'jednostki/szronowy_paz', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1, trafienie: 1 } },
  blizzardWitch: { dir: 'jednostki/wiedzma_zamieci', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  glacierYak: { dir: 'jednostki/jak_lodowcowy', box: [136, 104] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  iceSentinel: { dir: 'jednostki/rycerz_lodowej_zbroi', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  frostSprite: { dir: 'jednostki/rusalka_szronu', box: [64, 80] as const, speed: { lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  youngGiant: { dir: 'jednostki/mlody_olbrzym_szronu', box: LARGE, speed: { chod: 1.4, atak: 1.5, smierc: 1.3, trafienie: 1 } },
  dziadMroz: { dir: 'jednostki/dziad_mroz', box: SMALL, speed: { chod: 1.4, atak: 1.3, smierc: 1, trafienie: 1 } },
  elderGiant: { dir: 'jednostki/olbrzym_gradu', box: LARGE, speed: { chod: 1.4, atak: 1.3, smierc: 1.5, trafienie: 1 } },
  auroraSpirit: { dir: 'jednostki/duch_zorzy', box: [70, 96] as const, speed: { lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  frostMammoth: { dir: 'jednostki/mamut_wiecznej_zimy', box: LARGE, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  iceKnight: { dir: 'jednostki/rycerz_lodowej_gwardii', box: SMALL, speed: { chod: 1.4, atak: 1.3, smierc: 1.5, trafienie: 1 } },
  ermineHuntress: { dir: 'jednostki/tropicielka_mroznych_puszcz', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  frostWitch: { dir: 'jednostki/szronowa_wiedzma', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  // Desert Empire and Forest Swarm (17.12.2026): same clips as above.
  djinnVizier: { dir: 'jednostki/dzin_wezyr', box: [70, 96] as const, speed: { lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  sphinxWarden: { dir: 'jednostki/sfinks_straznik', box: LARGE, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  scorpionQueen: { dir: 'jednostki/krolowa_skorpionow', box: [140, 118] as const, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.2 } },
  camelPrince: { dir: 'jednostki/ksiaze_na_wielbladzie', box: [142, 128] as const, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.2 } },
  jackalGuard: { dir: 'jednostki/szakal_straznik', box: SMALL, speed: { chod: 1.4, atak: 1.2, smierc: 1, trafienie: 1.2 } },
  pharaohMongoose: { dir: 'jednostki/mangusta_faraona', box: SMALL, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.2 } },
  duneArcher: { dir: 'jednostki/lucznik_wydm', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  bedouinNomad: { dir: 'jednostki/beduin_wedrowiec', box: SMALL, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.2 } },
  sandScorpion: { dir: 'jednostki/skorpion_piaskowy', box: SMALL, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.2 } },
  cobra: { dir: 'jednostki/kobra', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.2 } },
  mirageDancer: { dir: 'jednostki/tancerka_fata_morgany', box: SMALL, speed: { chod: 1.4, atak: 1.2, smierc: 1, trafienie: 1.2 } },
  ushabti: { dir: 'jednostki/kamienny_straznik_grobowca', box: SMALL, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.2 } },
  lamassu: { dir: 'jednostki/lamassu', box: [150, 130] as const, speed: { lot: 1.25, smierc: 1.5, trafienie: 1.2, atak: 1.2 } },
  oasisCrocodile: { dir: 'jednostki/krokodyl_oazowy', box: [160, 80] as const, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1.2 } },
  roc: { dir: 'jednostki/ptak_rok', box: [172, 140] as const, speed: { lot: 1.25, atak: 1.3, smierc: 1.2, wzbicie: 1.5, trafienie: 1 } },
  sandWyrm: { dir: 'jednostki/czerw_pustyni', box: [130, 130] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1.2, zanurzenie: 1.8 } },
  bastia: { dir: 'jednostki/bastia_cienista', box: SMALL, speed: { chod: 1.4, atak: 1, smierc: 1.5, trafienie: 1.2 } },
  caravanArcher: { dir: 'jednostki/lucznica_karawany', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  desertAstrologer: { dir: 'jednostki/astrolog_pustyni', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  mantisQueen: { dir: 'jednostki/krolowa_modliszek', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  elderMycelium: { dir: 'jednostki/snity_muchomor', box: SMALL, speed: { chod: 1.4, atak: 0.9, smierc: 0.8, trafienie: 1.5 } },
  goliathBeetle: { dir: 'jednostki/chrzaszcz_goliat', box: LARGE, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1 } },
  beeQueen: { dir: 'jednostki/krolowa_pszczol', box: [64, 80] as const, speed: { lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  sporeling: { dir: 'jednostki/purchawka', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  soldierAnt: { dir: 'jednostki/mrowka_wojowniczka', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  firefly: { dir: 'jednostki/swietlik', box: [56, 60] as const, speed: { lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  rootCaterpillar: { dir: 'jednostki/gasienica_korzenna', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1, trafienie: 1 } },
  // The Root Caterpillar after its metamorphosis (status `winged`): drawn with these sprites, see spriteIdOf. Its attack clip barely moves forward.
  rootButterfly: { dir: 'jednostki/motyl_korzenny', box: [68, 70] as const, speed: { lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  dustMoth: { dir: 'jednostki/cma_pylowa', box: [64, 70] as const, speed: { lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  mushroomGuard: { dir: 'jednostki/muchomor_gwardzista', box: SMALL, speed: { chod: 1.4, atak: 1.4, smierc: 0.7, trafienie: 1 } },
  bombardier: { dir: 'jednostki/zuk_bombardier', box: SMALL, speed: { chod: 1.4, atak: 1.2, smierc: 1.5, trafienie: 1 } },
  dragonfly: { dir: 'jednostki/wazka_lowczyni', box: [80, 94] as const, speed: { wzbicie: 2, lot: 1.25, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  mycoMother: { dir: 'jednostki/matka_grzybni', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  centipede: { dir: 'jednostki/skolopendra_glebin', box: LARGE, speed: { chod: 1.4, atak: 0.8, smierc: 1, trafienie: 1 } },
  armoredSnail: { dir: 'jednostki/slimak_pancerny', box: LARGE, speed: { chod: 1.4, atak: 1.1, smierc: 1.5, trafienie: 1 } },
  emperorCicada: { dir: 'jednostki/cykada_cesarska', box: [150, 120] as const, speed: { wzbicie: 2, lot: 1.25, atak: 1.2, smierc: 1, trafienie: 1 } },
  beetleGuard: { dir: 'jednostki/zuk_gwardzista', box: [90, 104] as const, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  fireflyArcher: { dir: 'jednostki/swietlikowa_luczniczka', box: SMALL, speed: { chod: 1.4, atak: 1.5, smierc: 1.5, trafienie: 1 } },
  mushroomSeer: { dir: 'jednostki/grzybowy_wrozbita', box: SMALL, speed: { chod: 1.4, atak: 0.8, smierc: 1.5, trafienie: 1 } },
};

/** Whether the unit is drawn from sprites in the digital ruleset (otherwise: 3D figure or portrait token). */
/** How far forward (0–1 of the reach) a lunging unit is at point t (0–1) of its attack clip: quick jabs out, a slower pull back, between 10% and 85% of the clip. */
export function lungeAt(jabs: number, t: number): number {
  const u = (t - 0.1) / 0.75;
  if (u <= 0 || u >= 1) return 0;
  const k = (u * jabs) % 1;
  return k < 0.3 ? Math.sin((k / 0.3) * (Math.PI / 2)) : 0.5 + 0.5 * Math.cos(((k - 0.3) / 0.7) * Math.PI);
}

/** The sprites and portrait a battle unit is drawn with: its own, or another form's (the Root Caterpillar turned into the Root Butterfly). */
export const spriteIdOf = (u: { defId: string; status?: { winged?: true } }): string => (u.defId === 'rootCaterpillar' && u.status?.winged ? 'rootButterfly' : u.defId);
export const hasSprites = (defId: string): boolean => defId in SPRITES;

interface AnimJson {
  frame: [number, number];
  cols: number;
  fps: number;
  clips: Record<string, number>;
  /** Measured on the standing picture (fractions of the cropped frame): feet line, horizontal middle, body width. */
  feet?: number;
  cx?: number;
  body?: number;
  /** Clips with a rhythm of their own (a slow wind-up, a fast blow, a slow way back): milliseconds of every frame and the moment the blow lands. */
  timing?: Record<string, ClipTiming>;
  /** Clips drawn on a bigger canvas than the standing picture (a weapon over the head): their frame, and where the standing frame's corner lies in it. */
  boxes?: Record<string, ClipBox>;
}

export interface ClipTiming {
  ms: number[];
  hit: number;
}

export interface ClipBox {
  frame: [number, number];
  at: [number, number];
}

type ClipSource = Pick<SpriteSet, 'frames' | 'fps' | 'spec' | 'timing'>;

/** How long a clip plays, in milliseconds: the sum of its own timing, or its frames at the unit's rate. */
export function clipMs(set: ClipSource, clip: string): number {
  const own = set.timing[clip];
  return own ? own.ms.reduce((a, b) => a + b, 0) : ((set.frames[clip] ?? 1) / set.fps / (set.spec.speed[clip] ?? 1)) * 1000;
}

/** The blow of an attack clip without its own timing lands this far into it. */
const IMPACT_AT = 0.45;
/** When the blow of an attack clip lands, in milliseconds from its start. */
export const clipHitMs = (set: ClipSource, clip: string): number => set.timing[clip]?.hit ?? clipMs(set, clip) * IMPACT_AT;

/** The place in a clip (frames, with a fraction between two of them) at point t (0–1) of its time. A clip with its own timing shows whole frames: the fast ones of a blow must not melt into each other. */
export function clipPos(set: ClipSource, clip: string, t: number): number {
  const n = set.frames[clip] ?? 1;
  const own = set.timing[clip];
  if (!own) return Math.min(n - 1, t * (n - 1));
  let left = t * clipMs(set, clip);
  for (let i = 0; i < n; i++) if ((left -= own.ms[i] ?? 0) < 0) return i;
  return n - 1;
}

/** Where the lying picture goes: a long body has a frame of its own (`boxes.martwy`), wider than the standing one. */
export function corpseCell(set: Parameters<typeof clipCell>[0], dw: number, dh: number) {
  const { dx, dy, dw: w, dh: h } = clipCell(set, 'martwy', 0, dw, dh);
  return { dx, dy, dw: w, dh: h };
}

/** Where a frame of a clip is in its sheet, and where it is drawn when the standing frame takes dw × dh from (0, 0). */
export function clipCell(set: Pick<SpriteSet, 'boxes' | 'cols' | 'sheetW' | 'sheetH' | 'frameW' | 'frameH'>, clip: string, i: number, dw: number, dh: number) {
  const box = set.boxes[clip];
  const kx = set.sheetW / set.frameW;
  const ky = set.sheetH / set.frameH;
  const sw = box ? Math.round(box.frame[0] * kx) : set.sheetW;
  const sh = box ? Math.round(box.frame[1] * ky) : set.sheetH;
  const px = dw / set.frameW;
  const py = dh / set.frameH;
  return {
    sx: (i % set.cols) * sw, sy: Math.floor(i / set.cols) * sh, sw, sh,
    dx: box ? -box.at[0] * px : 0, dy: box ? -box.at[1] * py : 0,
    dw: box ? box.frame[0] * px : dw, dh: box ? box.frame[1] * py : dh,
  };
}

export interface SpriteSet {
  spec: SpriteSpec;
  /** Drawn width of the frame (canvas pixels), where the feet stand (fraction of the frame height) and its horizontal middle (fraction of the width). */
  width: number;
  feet: number;
  cx: number;
  /** Width of the body as a fraction of the frame (for the shadow). */
  body: number;
  /** The clip that carries it over the board: the flight loop, the walk loop, or none. */
  moveClip: 'lot' | 'chod' | null;
  /** One frame of the standing picture (and of the source files). */
  frameW: number;
  frameH: number;
  /** One frame in the decoded sheets: smaller on phones (`SHEET_SCALE`). */
  sheetW: number;
  sheetH: number;
  cols: number;
  fps: number;
  /** Frames per clip. */
  frames: Record<string, number>;
  /** Clips with their own rhythm and their own frame size (see AnimJson). */
  timing: Record<string, ClipTiming>;
  boxes: Record<string, ClipBox>;
  /** The clip sheets, decoded ahead of time (`ImageBitmap`) and filled in as they arrive: a clip whose sheet is not there yet is simply not drawn. */
  sheets: Record<string, CanvasImageSource>;
  /** Settles when every sheet is in (or has failed): the stage can wait for it before a battle starts. */
  ready: Promise<void>;
  /** Loads just these clips' sheets now (in parallel, ahead of the sequential queue behind `ready`): a screen that shows only the walk and the blows does not wait for the rest. */
  ensure: (clips: string[]) => Promise<void>;
  stoi: HTMLImageElement;
  martwy: HTMLImageElement;
  /** How the fallen unit is drawn: scale (always 1: the corpse never shrinks) and the shift that puts its lowest point on the feet line, in canvas pixels. */
  corpse: { scale: number; dy: number };
}

const cache = new Map<string, Promise<SpriteSet>>();

/** Size in pixels of the visible part (alpha above a threshold, ignoring specks) of a picture, or null when the browser cannot tell. */
function measureBody(im: HTMLImageElement): { w: number; h: number; x0: number; x1: number; y1: number } | null {
  try {
    const c = document.createElement('canvas');
    c.width = im.width;
    c.height = im.height;
    const g = c.getContext('2d');
    if (!g) return null;
    g.drawImage(im, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    const colHits = new Uint16Array(c.width);
    const rowHits = new Uint16Array(c.height);
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 40) (colHits[x]++, rowHits[y]++);
    for (let x = 0; x < c.width; x++) if (colHits[x] > 2) (x0 = Math.min(x0, x), (x1 = Math.max(x1, x)));
    for (let y = 0; y < c.height; y++) if (rowHits[y] > 2) (y0 = Math.min(y0, y), (y1 = Math.max(y1, y)));
    return x1 < 0 ? null : { w: x1 - x0 + 1, h: y1 - y0 + 1, x0, x1, y1 };
  } catch {
    return null;
  }
}

const image = (src: string) =>
  new Promise<HTMLImageElement>((ok, fail) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => fail(new Error(`Nie udało się wczytać ${src}`));
    im.src = src;
  });

/**
 * A clip sheet decoded off the main thread. Drawing a plain <img> decodes it on the main thread at its first draw (200-400 ms for a long clip, a
 * stall in the middle of an attack); an ImageBitmap is decoded before it is needed. The first draw (the upload to the graphics card) is
 * done here too, on a one-pixel canvas, one sheet at a time.
 */
async function decodedSheet(url: string, frame: [number, number], small: [number, number]): Promise<CanvasImageSource> {
  if (typeof createImageBitmap !== 'function') return image(url);
  const blob = await (await fetch(url)).blob();
  let bitmap = await createImageBitmap(blob);
  if (small[0] !== frame[0]) {
    const full = bitmap;
    bitmap = await createImageBitmap(full, { resizeWidth: Math.round(full.width / frame[0]) * small[0], resizeHeight: Math.round(full.height / frame[1]) * small[1], resizeQuality: 'medium' });
    full.close();
  }
  await new Promise((ok) => window.setTimeout(ok, 0));
  try {
    warm ??= document.createElement('canvas').getContext('2d');
    warm?.drawImage(bitmap, 0, 0, 1, 1, 0, 0, 1, 1);
  } catch {
    /* a context that cannot draw it: the stage will find out */
  }
  return bitmap;
}
let warm: CanvasRenderingContext2D | null | undefined;

/**
 * The size the sheets are kept in: a unit's decoded sheets take about 70 MB (up to 300), a battle has 8 to 14 units, and a phone closes a page that takes too much.
 * On a small screen, or a device that says it has little memory, two thirds of the size (under half of the memory); the units there are drawn smaller than that.
 */
const SHEET_SCALE = (): number => {
  if (typeof window === 'undefined' || typeof createImageBitmap !== 'function') return 1;
  const memory = (navigator as { deviceMemory?: number }).deviceMemory;
  return Math.min(window.screen?.width || 9999, window.screen?.height || 9999) <= 500 || (memory !== undefined && memory <= 4) ? 2 / 3 : 1;
};
/** Sheets let go while they were still coming in: what arrives later is closed at once. */
const released = new WeakSet<object>();

/** Drops the decoded sheets of every unit not in `keep` (a new battle began): decoded sheets are tens of megabytes each. */
export function releaseSpritesExcept(keep: Iterable<string>) {
  const stay = new Set(keep);
  for (const [id, p] of [...cache.entries()]) {
    if (stay.has(id)) continue;
    cache.delete(id);
    void p.then((set) => {
      released.add(set.sheets);
      for (const s of Object.values(set.sheets)) if (typeof ImageBitmap !== 'undefined' && s instanceof ImageBitmap) s.close();
      set.sheets = {};
    }, () => undefined);
  }
}

export function loadSprites(defId: string): Promise<SpriteSet> {
  let p = cache.get(defId);
  if (!p) {
    const spec = SPRITES[defId];
    p = (async () => {
      const url = (f: string) => asset(`${spec.dir}/${f}`);
      const meta = (await (await fetch(url('anim.json'))).json()) as AnimJson;
      const names = Object.keys(meta.clips);
      const [stoi, martwy] = await Promise.all([image(url('stoi.webp')), image(url('martwy.webp'))]);
      // Fit the visible body (measured on the standing picture) into the unit's box.
      const body = measureBody(stoi);
      const box = spec.box ?? SMALL;
      const width = spec.width ?? (body ? meta.frame[0] * Math.min(box[0] / body.w, box[1] / (body.h * (spec.stretchY ?? 1))) : (box[0] / (meta.body ?? 0.55)));
      const feet = meta.feet ?? spec.feet ?? 0.85;
      const lying = measureBody(martwy);
      // The fallen unit is drawn at the scale it stood in (the lying and the standing picture share one canvas size): it never shrinks while dying
      // (reports 40037, 805567; the cap that held a small unit's corpse to two hexes was dropped as well).
      const scale = 1;
      const dh = (width * meta.frame[1]) / meta.frame[0];
      // The lowest point of the corpse lies on the feet line (a little below it, as the hexes' centres are), whatever the picture's margins.
      const dy = lying ? 2 - scale * ((lying.y1 - (meta.boxes?.martwy?.at[1] ?? 0)) / meta.frame[1] - feet) * dh : 0;
      // The sheets come in one after another, the ones a fight needs first (a blow, a hit, a death), while the unit already stands on the board.
      const sheets: Record<string, CanvasImageSource> = {};
      const order = ['atak', 'atak_wrecz', 'trafienie', 'smierc', 'wzbicie', 'zanurzenie', 'lot', 'chod', 'zyje'];
      const loading: Record<string, Promise<void>> = {};
      const k = SHEET_SCALE();
      const small: [number, number] = [Math.round(meta.frame[0] * k), Math.round(meta.frame[1] * k)];
      const loadSheet = (n: string): Promise<void> =>
        (loading[n] ??= (async () => {
          try {
            if (released.has(sheets)) return;
            const own = meta.boxes?.[n]?.frame;
            const sheet = await decodedSheet(url(`${n}.webp`), own ?? meta.frame, own ? [Math.round((own[0] * small[0]) / meta.frame[0]), Math.round((own[1] * small[1]) / meta.frame[1])] : small);
            if (released.has(sheets)) (sheet as ImageBitmap).close?.();
            else sheets[n] = sheet;
          } catch {
            /* a sheet that fails to load: that clip is not drawn */
          }
        })());
      const ready = (async () => {
        for (const n of [...names].sort((a, b) => order.indexOf(a) - order.indexOf(b))) await loadSheet(n);
      })();
      const ensure = async (clips: string[]) => {
        await Promise.all(clips.filter((c) => names.includes(c)).map(loadSheet));
      };
      return {
        spec,
        width,
        feet,
        cx: meta.cx ?? 0.5,
        body: meta.body ?? 0.55,
        moveClip: meta.clips.lot ? 'lot' : meta.clips.chod ? 'chod' : null,
        frameW: meta.frame[0],
        frameH: meta.frame[1],
        sheetW: small[0],
        sheetH: small[1],
        cols: meta.cols,
        fps: meta.fps,
        frames: meta.clips,
        timing: meta.timing ?? {},
        boxes: meta.boxes ?? {},
        sheets,
        ready,
        ensure,
        stoi,
        martwy,
        corpse: { scale, dy },
      } satisfies SpriteSet;
    })();
    p.catch(() => cache.delete(defId));
    cache.set(defId, p);
  }
  return p;
}
