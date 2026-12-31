// "Autorzy": who made the music (the licences CC BY ask for the author to be named), how the pictures and sounds were made, and what the game
// stands on. Opened from the main menu. The list is written by hand next to assets.json, which holds the full record of every file.

import { Frame, Ribbon } from './common';

interface Track {
  title: string;
  author: string;
  where: string;
  licence: string;
  url: string;
}

/** The music, in the order of the game's moments; CC BY ones must be named, the CC0 ones are credited out of courtesy. */
export const MUSIC: Track[] = [
  { title: 'Sylvan Waltz', author: 'Otto Halmén', where: 'menu i mapa przygody', licence: 'CC BY 3.0 / OGA-BY 3.0', url: 'https://opengameart.org/content/sylvan-waltz-standard-looped-version' },
  { title: 'RPG Exploration – Maddie’s Mirror', author: 'HitCtrl', where: 'mapa przygody', licence: 'CC BY 3.0', url: 'https://opengameart.org/content/rpg-exploration-maddies-mirror' },
  { title: 'Fantasy Choir – 3 orchestral pieces', author: 'César da Rocha (cesisco)', where: 'bitwy i walki ze strażnikami', licence: 'CC0', url: 'https://opengameart.org/content/fantasy-choir-3-orchestral-pieces' },
  { title: 'Determined Pursuit (Epic Orchestra Loop)', author: 'Emma_MA', where: 'walki ze strażnikami', licence: 'CC0', url: 'https://opengameart.org/content/determined-pursuit-epic-orchestra-loop' },
  { title: 'Defeat', author: 'tcarisland', where: 'rytuał przy Drzewie', licence: 'CC BY 4.0', url: 'https://opengameart.org/content/defeat' },
  { title: 'A Legend Will Rise (Orchestral)', author: 'CodeManu', where: 'ekran końca gry', licence: 'CC0', url: 'https://opengameart.org/content/a-legend-will-rise-orchestral' },
  { title: 'Laments of the War', author: 'Cethiel', where: 'ziemia i osada Mrocznej Hordy', licence: 'CC0', url: 'https://opengameart.org/content/laments-of-the-war' },
  { title: 'Colossal Boss Battle Theme', author: 'Matthew Pablo (www.matthewpablo.com)', where: 'ziemia i osada Mrocznej Hordy', licence: 'CC BY 3.0', url: 'https://opengameart.org/content/colossal-boss-battle-theme' },
  { title: 'RPG - The Graveyard', author: 'HitCtrl', where: 'ziemia i osada: Królestwo Umarłych', licence: 'CC BY 3.0', url: 'https://opengameart.org/content/rpg-the-graveyard' },
  { title: 'Kokopelli’s Graveyard Theme', author: 'CleytonKauffman', where: 'ziemia i osada: Królestwo Umarłych', licence: 'CC0', url: 'https://opengameart.org/content/kokopellis-graveyard-theme' },
  { title: 'When Snow Become Ashes', author: 'Alexandr Zhelanov', where: 'ziemia i osada: Dwór Wiecznego Szronu', licence: 'CC BY 4.0', url: 'https://opengameart.org/content/when-snow-become-ashes' },
  { title: 'Fantasy: Rising Moon', author: 'RandomMind', where: 'ziemia i osada: Dwór Wiecznego Szronu', licence: 'CC0', url: 'https://opengameart.org/content/fantasy-rising-moon' },
  { title: 'Fantasy Music – The Eternal Sands', author: 'HitCtrl', where: 'ziemia i osada: Pustynne Cesarstwo', licence: 'CC BY 3.0', url: 'https://opengameart.org/content/fantasy-music-the-eternal-sands' },
  { title: 'Shifting Sands of Ma-Kali', author: 'HitCtrl', where: 'ziemia i osada: Pustynne Cesarstwo', licence: 'CC BY 3.0', url: 'https://opengameart.org/content/shifting-sands-of-ma-kali' },
  { title: 'Mystery Forest', author: 'Alexandr Zhelanov', where: 'ziemia i osada: Rój Puszczy', licence: 'CC BY 3.0', url: 'https://opengameart.org/content/mystery-forest' },
  { title: 'Dark Forest Theme', author: 'josepharaoh99', where: 'ziemia i osada: Rój Puszczy', licence: 'CC0', url: 'https://opengameart.org/content/dark-forest-theme' },
  { title: 'Enchanted Festival', author: 'Matthew Pablo (www.matthewpablo.com)', where: 'ziemia i osada: Wolna Kompania', licence: 'CC BY 3.0', url: 'https://opengameart.org/content/enchanted-festival' },
  { title: 'Boss Battle Music', author: 'Juhani Junkala (SubspaceAudio)', where: 'walki z bossami', licence: 'CC0', url: 'https://opengameart.org/content/boss-battle-music' },
  { title: 'Medieval: The Old Tower Inn', author: 'RandomMind', where: 'osada Przymierza Świtu', licence: 'CC0', url: 'https://opengameart.org/content/medieval-the-old-tower-inn' },
  { title: 'Medieval: Exploration', author: 'RandomMind', where: 'kampanie i Turniej', licence: 'CC0', url: 'https://opengameart.org/content/medieval-exploration' },
  { title: 'Medieval: Defeat Theme', author: 'RandomMind', where: 'przegrana', licence: 'CC0', url: 'https://opengameart.org/content/medieval-defeat-theme' },
];

export function CreditsDialog() {
  return (
    <div>
      <Frame paper style={{ width: 'min(760px, calc(96 * var(--vw)))' }} innerClass="scroll" innerStyle={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 14, fontSize: 17, maxHeight: 'calc(86 * var(--vh))', overflowY: 'auto' }}>
        <Ribbon>Autorzy</Ribbon>
        <section data-credits="game">
          <h3 className="credits-h">Gra</h3>
          <p>„Gleamroot: Strażnicy Kryształowego Drzewa”: gra planszowa i jej wersja cyfrowa.</p>
          <ul className="credits-list">
            <li><b>Maciej Woźniak</b>: pomysł, zasady, projekt i wykonanie wersji cyfrowej.</li>
            <li><b>Aleksandra Szestowicka</b>: pomoc przy fabule.</li>
            <li><b>Zuzanna Woźniak</b>: autorka bohatera Dzielnej Kaczki.</li>
          </ul>
        </section>
        <section data-credits="music">
          <h3 className="credits-h">Muzyka</h3>
          <ul className="credits-list">
            {MUSIC.map((t) => (
              <li key={t.title}>
                <b>{t.title}</b>, {t.author} ({t.where}). Licencja {t.licence}.{' '}
                <a href={t.url} target="_blank" rel="noreferrer">{t.url.replace('https://', '')}</a>
              </li>
            ))}
          </ul>
          <p className="credits-note">Utwory zostały przycięte i wyciszone na potrzeby gry. Licencje: CC0 (domena publiczna), CC BY (Creative Commons Uznanie autorstwa, creativecommons.org/licenses/by).</p>
        </section>
        <section data-credits="ai">
          <h3 className="credits-h">Grafika, animacje i dźwięki</h3>
          <p>
            Obrazy jednostek, animacje, ikony, znaczniki, kursory, efekty dźwiękowe, dwa utwory bitewne, drugi utwór walk z bossami, drugi utwór osady Przymierza Świtu, marsz oblężniczy i muzyka Dzikiego Stada, Bractwa Przypływu, Żelaznego Klanu i utwór Campfire Lute Wolnej Kompanii zostały wygenerowane z użyciem narzędzi sztucznej inteligencji (platforma Scenario: GPT Image 2.5, P-Video 2, ElevenLabs Sound Effects i Music; drugi utwór osady: ACE-Step),
            pod kierunkiem autora i z ręczną obróbką. Pełny wykaz plików wraz z narzędziem, modelem i opisem użytym do wygenerowania każdego z nich jest w pliku <code>assets.json</code> w repozytorium gry.
          </p>
        </section>
        <section data-credits="tech">
          <h3 className="credits-h">Oprogramowanie</h3>
          <p>React, three.js, Vite i vitest (licencja MIT). Gra działa w przeglądarce.</p>
        </section>
      </Frame>
    </div>
  );
}
