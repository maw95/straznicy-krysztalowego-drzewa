// A relative url() in a CSS variable is read from the style sheet, so the published game (its styles lie in assets/) looked for assets/assets/… and the
// battlefield was black (3.17.0). Every picture in a variable goes through assetVar, which gives the whole address.
import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('pictures in CSS variables have a whole address', () => {
  const bad = readdirSync('src/ui').filter((f) => /\.tsx?$/.test(f)).flatMap((f) => readFileSync(`src/ui/${f}`, 'utf8').split('\n')
    .filter((line) => /'--[a-z-]+'\]?\s*[:,]\s*[`'"]url\(/.test(line)).map((line) => `${f}: ${line.trim().slice(0, 120)}`));
  expect(bad).toEqual([]);
});
