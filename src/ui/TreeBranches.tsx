// The lines of the building tree: a thin painted rod made of the material of the faction (scripts/animacje/listwa.py), laid along each line in thin slices, so it follows the
// rounded corners as well. The lines come as SVG paths of the commands M, H, V and Q only.

import { useEffect, useRef } from 'react';
import type { FactionId } from '../engine/data';
import { asset } from './common';

/** Height of the strip on the board (leaves included) and the distance between two slices. */
const STRIP = 10;
const STEP = 0.5;

interface Spot { x: number; y: number; angle: number; at: number }

/** Points every STEP along a path, one list per stretch that starts with M. */
export function walk(d: string): Spot[][] {
  const runs: Spot[][] = [];
  let x = 0, y = 0, at = 0, left = 0;
  let run: Spot[] = [];
  const line = (nx: number, ny: number) => {
    const len = Math.hypot(nx - x, ny - y);
    const angle = Math.atan2(ny - y, nx - x);
    for (; left < len; left += STEP) run.push({ x: x + Math.cos(angle) * left, y: y + Math.sin(angle) * left, angle, at: at + left });
    left -= len;
    at += len;
    x = nx;
    y = ny;
  };
  for (const [, cmd, args] of d.matchAll(/([MHVQ])([^MHVQ]*)/g)) {
    const n = args.trim().split(/[\s,]+/).map(Number);
    if (cmd === 'M') {
      runs.push((run = []));
      [x, y] = n;
      at = left = 0;
    } else if (cmd === 'H') line(n[0], y);
    else if (cmd === 'V') line(x, n[0]);
    else {
      const [x0, y0, [cx, cy, ex, ey]] = [x, y, n];
      for (let i = 1; i <= 16; i++) {
        const t = i / 16, u = 1 - t;
        line(u * u * x0 + 2 * u * t * cx + t * t * ex, u * u * y0 + 2 * u * t * cy + t * t * ey);
      }
    }
  }
  return runs;
}

/** The line of a faction is made of its own material: ui/rada/listwa_<faction>.webp. */
const pictures: Record<string, Promise<HTMLImageElement>> = {};
const picture = (file: string) =>
  (pictures[file] ??= new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => {
      delete pictures[file];
      no(new Error(file));
    };
    im.src = asset(`ui/rada/${file}.webp`);
  }));

export function TreeBranches({ width, height, lines, race, glow }: { width: number; height: number; race: FactionId; glow: string; lines: Array<{ key: string; d: string; on: boolean }> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const look = JSON.stringify(lines);
  useEffect(() => {
    let gone = false;
    picture(`listwa_${race}`).then((im) => {
      const c = canvas.current;
      const ctx = c?.getContext('2d');
      if (gone || !c || !ctx) return;
      const k = Math.min(2, Math.max(1, window.devicePixelRatio || 1) * 1.5, 4096 / Math.max(width, height));
      c.width = Math.round(width * k);
      c.height = Math.round(height * k);
      ctx.setTransform(k, 0, 0, k, 0, 0);
      const s = im.height / STRIP;
      const long = im.width / s;
      const list = JSON.parse(look) as typeof lines;
      // The lines of the chosen building go on top, with a light under them.
      for (const l of [...list.filter((v) => !v.on), ...list.filter((v) => v.on)]) {
        const path = new Path2D(l.d);
        // A dark edge and a hairline of gold, like the frames of the cards, so that dark materials stand out as well.
        ctx.lineJoin = 'round';
        for (const [w, colour] of l.on ? ([[STRIP + 13, `${glow}40`], [STRIP + 7.5, `${glow}D0`], [STRIP + 3.6, '#1E1206'], [STRIP + 1.8, '#C9973F']] as const) : ([[STRIP + 6, 'rgba(0,0,0,.22)'], [STRIP + 3.6, '#1E1206'], [STRIP + 1.8, '#C9973F']] as const)) {
          ctx.lineWidth = w;
          ctx.strokeStyle = colour;
          ctx.stroke(path);
        }
        for (const run of walk(l.d)) {
          for (const p of run) {
            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate(p.angle);
            const sx = Math.min((p.at % long) * s, im.width - 2);
            // A slice is a little wider than the step, so that no gap shows between two of them.
            ctx.drawImage(im, sx, 0, 2, im.height, 0, -STRIP / 2, 2 / s, STRIP);
            ctx.restore();
          }
        }
      }
    }, () => undefined);
    return () => {
      gone = true;
    };
  }, [look, width, height, race, glow]);
  return <canvas ref={canvas} style={{ position: 'absolute', inset: 0, width, height, pointerEvents: 'none' }} aria-hidden="true" />;
}
