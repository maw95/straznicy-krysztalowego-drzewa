// The names, pictures and colours of what the map editor draws with.

import type { MapThing } from '../engine/customMaps';
import { ECONOMY, MINE_NAMES, OBJECT_NAMES, OBJECTS } from '../engine/economy';
import { SITE } from '../engine/sites';
import type { Tool } from './mapEdit';

export type Ground = Extract<Tool, { ground: string }>['ground'];

export const GROUNDS: Array<{ ch: Ground; name: string; text: string; art?: string; tint: string }> = [
  { ch: '.', name: 'Losowy teren', text: 'Teren losuje się przy każdej partii, z kafelków frakcji.', tint: '#5E6236' },
  { ch: ',', name: 'Łatwy teren', text: 'Wejście kosztuje 1 punkt ruchu.', art: 'meadow_1', tint: '#7FA04A' },
  { ch: ';', name: 'Trudny teren', text: 'Wejście kosztuje 2 punkty ruchu.', art: 'hill_1', tint: '#8E7440' },
  { ch: '#', name: 'Przeszkoda', text: 'Góry albo przepaść: nie da się przejść.', art: 'mountain_1', tint: '#4A4F56' },
  { ch: '~', name: 'Woda', text: 'Nie da się przejść.', art: 'water_1', tint: '#2F6E8E' },
  { ch: '=', name: 'Most', text: 'Przejście za 1 punkt ruchu. Na moście nic nie stoi.', art: 'bridge_1', tint: '#9A6E3C' },
  { ch: ' ', name: 'Poza mapą', text: 'Tego pola nie ma na mapie.', tint: 'transparent' },
];

export const MARKS: Array<{ mark: 'D' | 'H' | '3' | '4' | 'T'; name: string; text: string; art: string; ring: string }> = [
  { mark: 'D', name: 'Pierwsza baza', text: 'Baza pierwszej strony (niebieska).', art: 'baseDawn_1', ring: '#5AA9E6' },
  { mark: 'H', name: 'Druga baza', text: 'Baza drugiej strony (czerwona).', art: 'baseHorde_1', ring: '#E0573F' },
  { mark: '3', name: 'Trzecia baza', text: 'Baza trzeciej strony (zielona). Nie musi jej być; gumka ją zabiera.', art: 'baseHerds_1', ring: '#5FBF6A' },
  { mark: '4', name: 'Czwarta baza', text: 'Baza czwartej strony (fioletowa). Nie musi jej być; gumka ją zabiera.', art: 'baseClans_1', ring: '#B07CE0' },
  { mark: 'T', name: 'Drzewo', text: 'Kryształowe Drzewo. W celach bez Drzewa to zwykłe pole.', art: 'tree_1', ring: '#F3C842' },
];

export const THINGS: Record<MapThing, { name: string; text: string; icon?: string; badge?: string; tint?: string }> = {
  crystal: { name: 'Legowisko strażnika', text: 'Strażnik z kryształem. Gdy jest ich za mało, resztę dolosuję.', icon: 'ui/menu/krysztaly.webp' },
  treasure: { name: 'Skarb', text: 'Karta skarbu, losowana przy każdej partii.', icon: 'ikony/mapa/treasure.webp' },
  chest: { name: SITE.names.chest, text: SITE.texts.chest, icon: 'ikony/mapa/chest.webp' },
  shrine: { name: SITE.names.shrine, text: SITE.texts.shrine, icon: 'ikony/mapa/shrine.webp' },
  camp: { name: SITE.names.camp, text: SITE.texts.camp, icon: 'ikony/mapa/camp.webp' },
  fire: { name: SITE.names.fire, text: SITE.texts.fire, icon: 'ikony/mapa/fire.webp' },
  wagon: { name: SITE.names.wagon, text: SITE.texts.wagon, icon: 'ikony/mapa/wagon.webp' },
  guard1: { name: 'Słabi strażnicy', text: 'Grupa neutralnych jednostek, najsłabsza.', badge: 'I', tint: '#4E7A3A' },
  guard2: { name: 'Silni strażnicy', text: 'Strażnik z pomocnikami.', badge: 'II', tint: '#B0701C' },
  guard3: { name: 'Potężni strażnicy', text: 'Najsilniejsza grupa, z najlepszym łupem.', badge: 'III', tint: '#9A2226' },
  settlement: { name: 'Osada', text: 'Osada do zdobycia. Należy do ziemi bliższej bazy.', icon: 'ikony/mapa/osada_neutral.webp' },
  gold: { name: MINE_NAMES.gold, text: '+1 zł na rundę dla tego, kto ją trzyma.', icon: 'ikony/mapa/kopalnia.webp' },
  wood: { name: MINE_NAMES.wood, text: `+${ECONOMY.incomeMine.wood} drewna na rundę dla tego, kto trzyma to miejsce.`, icon: 'ikony/mapa/tartak.webp' },
  ore: { name: MINE_NAMES.ore, text: `+${ECONOMY.incomeMine.ore} rudy na rundę dla tego, kto trzyma to miejsce.`, icon: 'ikony/mapa/kopalnia_ruda.webp' },
  dust: { name: MINE_NAMES.dust, text: `+${ECONOMY.incomeMine.dust} Pyłu na rundę dla tego, kto trzyma to miejsce.`, icon: 'ikony/mapa/zrodlo_pylu.webp' },
  hut: { name: 'Chatka', text: 'Małe zadanie: przynieś to, o co prosi, a dostaniesz nagrodę.', icon: 'ikony/mapa/chatka.webp' },
  mill: { name: OBJECT_NAMES.mill, text: `${OBJECTS.millGold} zł dla tego, kto wejdzie, co ${OBJECTS.millRounds} rundy.`, icon: 'ikony/mapa/mlyn.webp' },
  well: { name: OBJECT_NAMES.well, text: `+${OBJECTS.wellMove} do ruchu dla bohatera, który wejdzie, raz na rundę.`, icon: 'ikony/mapa/studnia.webp' },
  store: { name: OBJECT_NAMES.store, text: 'Jednorazowy zapas losowego surowca.', icon: 'ikony/mapa/skladnica.webp' },
  shard: { name: 'Odłamek Iskry', text: 'Tylko na poziomie Imperium.', icon: 'ikony/mapa/odlamek.webp' },
  centre: { name: 'Środek mapy', text: 'Tu leży Artefakt, czeka Boss albo jest środkowy punkt kontrolny.', icon: 'ikony/mapa/kontrola_none.webp', badge: '★' },
  point: { name: 'Boczny punkt kontrolny', text: 'Tyle, ile jest baz, razem ze środkiem.', icon: 'ikony/mapa/kontrola_none.webp' },
};

/** The bases by their colour, in the order of the sides. */
export const BASE_COLOURS = ['Niebieska baza', 'Czerwona baza', 'Zielona baza', 'Fioletowa baza'] as const;

export const BASE_RINGS = MARKS.filter((m) => m.mark !== 'T').map((m) => m.ring);

/** The palette's groups of things. */
export const THING_GROUPS: Array<{ name: string; kinds: MapThing[] }> = [
  { name: 'Skarby i strażnicy', kinds: ['treasure', 'crystal', 'guard1', 'guard2', 'guard3', 'chest', 'shrine', 'camp', 'fire', 'wagon'] },
  { name: 'Osady i kopalnie', kinds: ['settlement', 'gold', 'wood', 'ore', 'dust', 'hut', 'mill', 'well', 'store', 'shard'] },
  { name: 'Cele gry', kinds: ['centre', 'point'] },
];

/** The level's name as the wizard says it. */
export const PLAN_NAMES = { adventure: 'Przygoda', expedition: 'Wyprawa', kingdom: 'Osada', economy: 'Księstwo', realm: 'Królestwo', empire: 'Imperium' } as const;
