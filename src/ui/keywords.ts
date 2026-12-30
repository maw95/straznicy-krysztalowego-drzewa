// The words of the rules that a player may not know: underlined in rule texts, explained in a small window when the pointer rests on them (and by the right
// button, like every hint). Each has its forms in Polish and in English; the explanation is a rule text in the board game's numbers (StatText `rule`).

import { ABILITY } from '../engine/data';

export interface Keyword {
  id: string;
  forms: RegExp;
  text: string;
}

const word = (forms: string) => new RegExp(`(?<![\\p{L}])(?:${forms})(?![\\p{L}])`, 'iu');

export const KEYWORDS: Keyword[] = [
  { id: 'armor', forms: word('pancerz(?:a|em|u)?|armou?r'), text: 'Pancerz: każdy cios zadaje jednostce mniej obrażeń, o tyle, ile wynosi pancerz.' },
  { id: 'poison', forms: word('truci(?:zna|zny|znę|zną)|zatru(?:ty|ta|te|ci|wa|cie|cia)|poison(?:ed|s)?'), text: `Trucizna: zatruta jednostka traci ${ABILITY.poisonDamage} Ż na początku swoich następnych aktywacji.` },
  { id: 'burning', forms: word('płon(?:ie|ą|ąca|ący|ące)|podpala|burn(?:s|ing)?'), text: 'Płonie: jednostka traci Życie na początku swoich następnych aktywacji.' },
  { id: 'frost', forms: word('szron(?:u|em|y|ów)?|frost'), text: 'Szron: zbiera się na jednostce do końca bitwy. Przy 3 (z lepszym Pałacem Szronu przy 2) jednostka zamarza.' },
  { id: 'frozen', forms: word('zamarza(?:ją)?|zamrożon(?:y|a|e)|freezes?|frozen'), text: 'Zamarza: jednostka traci następną aktywację.' },
  { id: 'stunned', forms: word('ogłusz(?:ony|ona|enie|enia|a)|stun(?:s|ned)?'), text: 'Ogłuszenie: jednostka traci następną aktywację.' },
  { id: 'rooted', forms: word('unieruchom(?:iony|iona|ienie|ienia|ia)|nie rusza się|root(?:s|ed)?|immobili[sz]ed|(?:cannot|does not|do not|can\'t) move'), text: 'Unieruchomienie: jednostka nie może się ruszyć, ale nadal może atakować i używać zdolności.' },
  { id: 'slowed', forms: word('spowoln(?:ienie|ienia|iony|iona)|slow(?:s|ed|ing)?'), text: 'Spowolnienie: jednostka ma mniejszą Szybkość, więc przejdzie mniej pól i działa później w rundzie.' },
  { id: 'cursed', forms: word('klątw(?:a|y|ę|ą)|curses?|cursed'), text: 'Klątwa: następny atak jednostki jest słabszy.' },
  { id: 'push', forms: word('odpycha|odepchn(?:ąć|ięty|ięta|ięci|ięcie|ie)|push(?:es|ed)?'), text: 'Odepchnięcie: jednostka przesuwa się prosto od atakującego. Dużych jednostek (na dwa heksy) nie da się odepchnąć.' },
  { id: 'collision', forms: word('zderzeni(?:e|a|u)|collisions?'), text: `Zderzenie: odepchnięta jednostka, która wpadnie na przeszkodę, krawędź areny albo inną jednostkę, traci ${ABILITY.collisionDamage} Ż; ta, w którą uderzy, także.` },
  { id: 'behind', forms: word('z tyłu|od tyłu|from behind'), text: 'Od tyłu: atakujący stoi za plecami celu, czyli po stronie, w którą cel nie patrzy.' },
  { id: 'trap', forms: word('pułapk(?:a|i|ę|ą)|sidł(?:a|o|em|ach)|traps?|snares?'), text: `Pułapka: ukryte pole. Wróg, który na nie wejdzie, traci ${ABILITY.trapDamage} Ż i tam się zatrzymuje.` },
  { id: 'mycelium', forms: word('grzybni(?:a|i|ę|ą)|mycelium'), text: 'Grzybnia: porośnięte pole. Jednostki Roju, które na nim stoją, biją mocniej.' },
  { id: 'mirage', forms: word('miraż(?:e|a|u|em|y)?|mirages?'), text: 'Miraż: atrapa, której wróg nie odróżni od prawdziwej jednostki. Nie atakuje i znika po pierwszym trafieniu.' },
  { id: 'pearl', forms: word('perłow(?:a|ą|ej) tarcz(?:a|ę|y|ą)|pearl shields?'), text: 'Perłowa tarcza: pochłania obrażenia z ciosów, zanim jednostka straci Życie.' },
  { id: 'veiled', forms: word('ukryt(?:y|a)|zakopan(?:y|a)|hidden|buried'), text: 'Ukryta jednostka: wróg jej nie widzi i nie może jej wybrać na cel, dopóki się nie ujawni.' },
];

/** Where the keywords stand in a text: the first place of each, in order, none over another. */
export function keywordsIn(text: string): Array<{ at: number; end: number; keyword: Keyword }> {
  const found: Array<{ at: number; end: number; keyword: Keyword }> = [];
  for (const keyword of KEYWORDS) {
    const m = keyword.forms.exec(text);
    if (m) found.push({ at: m.index, end: m.index + m[0].length, keyword });
  }
  found.sort((a, b) => a.at - b.at);
  return found.filter((f, i) => !i || f.at >= found[i - 1].end);
}
