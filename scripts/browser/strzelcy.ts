// Contact sheets of the shooters' attack clips, for the table of release frames and muzzles (src/ui/projectiles.ts, MUZZLE).
//   npx tsx scripts/browser/strzelcy.ts strip <out.jpg> <id,id,...>        every third frame of each clip, a row a unit
//   npx tsx scripts/browser/strzelcy.ts ruler <out.jpg> <id:frame,...>     one frame each, with a ruler from the feet (10 px a line, 50 px yellow)
import { writeFileSync } from 'node:fs';
import { openGame } from './game';

const [what, out, list] = process.argv.slice(2);
const units = list.split(',').map((x) => x.split(':'));
const g = await openGame('steps=0&seed=3', { scale: 1 });
const url = (await g.page.evaluate(`(async () => {
  const S = await import('/src/ui/sprites.ts');
  const units = ${JSON.stringify(units)}, strip = ${JSON.stringify(what)} === 'strip';
  const K = strip ? 1 : 2, W = strip ? 190 : 240, H = strip ? 165 : 190, COLS = strip ? 13 : 5;
  const cv = document.createElement('canvas'); cv.width = COLS * W * K; cv.height = (strip ? units.length : Math.ceil(units.length / COLS)) * H * K;
  const c = cv.getContext('2d'); c.fillStyle = '#777'; c.fillRect(0, 0, cv.width, cv.height); c.font = '9px sans-serif';
  for (let i = 0; i < units.length; i++) {
    const id = units[i][0], s = await S.loadSprites(id);
    for (let q = 0; q < 200 && !s.sheets.atak; q++) await new Promise((r) => setTimeout(r, 50));
    const n = s.frames.atak, dw = s.width, dh = dw * s.frameH / s.frameW;
    for (let j = 0; j < (strip ? COLS : 1); j++) {
      const f = strip ? Math.min(n - 1, Math.round(j * (n - 1) / (COLS - 1))) : units[i][1] === 'hit' ? Math.floor(S.clipPos(s, 'atak', S.clipHitMs(s, 'atak') / S.clipMs(s, 'atak'))) : Number(units[i][1]);
      const cell = S.clipCell(s, 'atak', f, dw, dh), col = strip ? j : i % COLS, row = strip ? i : Math.floor(i / COLS);
      c.save(); c.scale(K, K); c.beginPath(); c.rect(col * W, row * H, W, H); c.clip(); c.translate(col * W + (strip ? 80 : 100), row * H + H - 20);
      c.scale(1, s.spec.stretchY ?? 1); if (s.sheets.atak) c.drawImage(s.sheets.atak, cell.sx, cell.sy, cell.sw, cell.sh, cell.dx - s.cx * dw, cell.dy - s.feet * dh, cell.dw, cell.dh); c.scale(1, 1 / (s.spec.stretchY ?? 1));
      if (!strip) for (let k = -100; k <= 170; k += 10) { c.lineWidth = 0.4; c.strokeStyle = k % 50 ? 'rgba(255,255,255,.35)' : '#ff0'; c.beginPath(); c.moveTo(k, -170); c.lineTo(k, 20); c.moveTo(-100, -k); c.lineTo(140, -k); c.stroke(); }
      c.fillStyle = '#fff'; c.fillText((strip && j ? '' : id + ' ') + f + (strip && !j ? '/' + n + (s.timing.atak ? ' T' + Math.floor(S.clipPos(s, 'atak', S.clipHitMs(s, 'atak') / S.clipMs(s, 'atak'))) : '') : ''), strip ? -78 : -98, -H + 30);
      c.restore();
    }
  }
  return cv.toDataURL('image/jpeg', 0.88);
})()`)) as string;
writeFileSync(out, Buffer.from(url.split(',')[1], 'base64'));
await g.close();
