// 2D unit sprites standing on the arena (the digital edition). One transparent canvas over the board; every unit is a small
// state machine: it stands (a still image), takes off, flies (the loop repeats over the distance), lands (the take-off played
// backwards), attacks, dies (the last frame stays as the corpse) and stands up again (the death played backwards).
// A hit is a shake and a flash in code. Clicks go to the board below.

import { animClock } from './animSpeed';
import { idleMotion } from './idleMotion';
import { useEffect, useRef } from 'react';
import { emitRelease } from './impact';
import { releaseFrame } from './projectiles';
import { sfx } from './sfx';
import { drawFire, loadFire } from './dragonFire';
import { clipCell, corpseCell, clipHitMs, clipMs, clipPos, loadSprites, lungeAt, releaseSpritesExcept, SPRITES, type SpriteSet } from './sprites';
import { uiScale } from './uiScale';

export interface SpritePiece {
  key: string;
  defId: string;
  /** Where the feet stand (canvas pixels): the middle of the hex, or between the two hexes of a large unit. */
  x: number;
  y: number;
  /** Faces left (the sprites face right). */
  flip: boolean;
  dead: boolean;
  /** A soft pulsing glow round the whole silhouette (CSS colour): the unit whose turn it is. */
  glow?: string | null;
  /** A darker halo under the glow, for a bright ground (sand, snow) on which yellow alone is lost. */
  glowUnder?: string | null;
  /** A melee blow: a new `key` plays the attack once; the unit turns towards `towardX` while it lasts. */
  attack?: { key: number; towardX: number; towardY?: number; /** The target stands next to the attacker: a shooter uses its close-combat clip (`atak_wrecz`) when it has one. */ melee?: boolean } | null;
  /** Just hit: a short shake and flash. */
  hit?: boolean;
  /** Stand at the new place at once instead of flying there (setting up units before a battle). */
  snap?: boolean;
  /** A walker's way over the board (feet positions, the first one where it started): it follows it instead of a straight line. */
  path?: Array<{ x: number; y: number }> | null;
  /** The move to this place was a jump over whatever stood in the way: one high arc, straight from the old place to the new one. */
  leap?: boolean;
  /** The move to this place was a teleport: it fades out where it stood and fades in here instead of gliding. */
  blink?: boolean;
  /** Key of the rebirth light effect on this unit's hex (BattleState.fx 'odrodzenie'): a new key plays the `odrodzenie` clip once. */
  rebirth?: number;
}

/** A teleport: half of it fading out where the unit stood, half fading in at its new place. */
const BLINK_MS = 760;

/** The glow round the active unit: a soft halo behind its silhouette (blur in layout pixels) that swells and fades once per GLOW_PULSE_MS, never below
 *  GLOW_FAINT; on a still board it is redrawn every GLOW_FRAME_MS. */
const GLOW_BLUR = 11;
const GLOW_PULSE_MS = 2200;
const GLOW_FAINT = 0.35;
const GLOW_FRAME_MS = 33;

/** Flight speed over the board (canvas pixels per second); take-off and landing add their own time. */
const FLY_SPEED = 420;
/** Walking speed over the board (canvas pixels per second). */
const WALK_SPEED = 300;
/** A jump: speed along the ground (canvas pixels per second), its shortest time, and the height of the arc (a share of the distance, between two bounds). */
const LEAP_SPEED = 430;
const MIN_LEAP_MS = 620;
const leapHeight = (length: number) => Math.min(150, Math.max(70, length * 0.4));
const MIN_GLIDE_MS = 250;
const HIT_MS = 320;
/** A recoil drawn in code (SpriteSpec.recoil): a quick lean back from the blow, then a slow return to the standing pose. */
const RECOIL_MS = 760;
const hitMs = (set: SpriteSet | undefined) => (set?.spec.recoil ? RECOIL_MS : HIT_MS);
/** A unit turning round (the picture narrows, hops and leans, then widens on the other side): there is no turn clip yet. */
const TURN_MS = 300;
/** Fire breathers: where the mouth is in the attack frame (shares of the frame width and height, while it breathes). */
const FIRE_MOUTH: Record<string, [number, number]> = { goldDragon: [0.83, 0.66], blackDragon: [0.86, 0.5], dawnPhoenix: [0.88, 0.3] };

/** One stretch of a unit's motion; they run one after another. */
type Seg =
  | { kind: 'turn'; to: boolean; ms: number }
  | { kind: 'clip'; clip: string; reverse: boolean; ms: number; then?: 'corpse' | 'stand'; /** An attack clip: announces its blow (once) when it gets there. */ impact?: { unit: string; at: number; done: boolean } }
  | { kind: 'blink'; from: { x: number; y: number }; to: { x: number; y: number }; ms: number }
  | { kind: 'glide'; from: { x: number; y: number }; to: { x: number; y: number }; ms: number; /** Stops of a walker's way (from first to last), when it is not a straight line. */ path?: Array<{ x: number; y: number }>; walk?: boolean; /** Goes under the ground (Czerw Pustyni): only the mound at the end of this clip is seen on the way. */ under?: string; /** A jump: how high its arc goes. */ arc?: number };

interface Live {
  piece: SpritePiece;
  /** Where it is drawn now. */
  x: number;
  y: number;
  flip: boolean;
  /** Which way it faces when the queued motion ends (a turn is queued whenever the next stretch needs the other way). */
  endFlip: boolean;
  /** Where it will be when the queued motion ends (a new move starts from there). */
  endX: number;
  endY: number;
  queue: Seg[];
  seg: Seg | null;
  segStart: number;
  /** The state between segments. */
  rest: 'stand' | 'corpse';
  hitStart: number;
  attackKey: number | null;
  rebirthKey: number | null;
}

/** How far in its loop a unit is when it appears, so that an army does not breathe in step (from its key, always the same). After every move or blow the loop starts anew from the stance. */
const breathPhase = (key: string): number => [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, 7);

class Stage {
  private ctx: CanvasRenderingContext2D | null;
  private live = new Map<string, Live>();
  private sets = new Map<string, SpriteSet>();
  private pieces: SpritePiece[] = [];
  private frame = 0;
  private disposed = false;
  /** Canvas pixels per layout pixel: the board is scaled on the screen, and screens are denser than 1:1. */
  private res = 1;
  /** The next redraw of a still board with a pulsing glow. */
  private idle = 0;
  /** When the glow last appeared (its pulse starts there, at full strength), or null while it is hidden. */
  private glowSince: number | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d');
  }

  update(pieces: SpritePiece[]) {
    this.pieces = pieces;
    // A different set of units on the board (a new battle): the decoded sheets of units that are gone are let go, tens of megabytes each.
    const ids = new Set(pieces.map((p) => p.defId));
    // The first units of a stage too: the battle before had a stage of its own, and the settlement's barracks leave theirs behind.
    if (ids.size && (!this.sets.size || [...this.sets.keys()].some((id) => !ids.has(id)))) {
      releaseSpritesExcept(ids);
      for (const id of [...this.sets.keys()]) if (!ids.has(id)) this.sets.delete(id);
    }
    if (pieces.some((p) => FIRE_MOUTH[p.defId])) loadFire();
    for (const p of pieces) {
      if (!this.sets.has(p.defId)) {
        this.sets.set(p.defId, null as never);
        loadSprites(p.defId).then(
          (set) => {
            this.sets.set(p.defId, set);
            this.apply(this.pieces);
            this.start();
          },
          () => this.sets.delete(p.defId),
        );
      }
    }
    this.apply(pieces);
    this.start();
  }

  private apply(pieces: SpritePiece[]) {
    const now = animClock();
    const keys = new Set(pieces.map((p) => p.key));
    for (const k of this.live.keys()) if (!keys.has(k)) (this.live.delete(k), sfx.walking(k, false));
    for (const p of pieces) {
      const set = this.sets.get(p.defId);
      if (!set) continue;
      let l = this.live.get(p.key);
      if (!l) {
        // A unit that appears with an attack to play (the arena is rebuilt for the last blow of a battle) plays it: the blow must not be skipped.
        l = { piece: p, x: p.x, y: p.y, flip: p.flip, endFlip: p.flip, endX: p.x, endY: p.y, queue: [], seg: null, segStart: now - breathPhase(p.key), rest: p.dead ? 'corpse' : 'stand', hitStart: -1e9, attackKey: null, rebirthKey: null };
        this.live.set(p.key, l);
        if (!p.attack) continue;
      }
      const was = l.piece;
      l.piece = p;
      // Dying and standing up again.
      // A unit without a death clip (Herszt Minotaurów) just lies down.
      if (!was.dead && p.dead) {
        if (set.frames.smierc) l.queue.push({ kind: 'clip', clip: 'smierc', reverse: false, ms: clipMs(set, 'smierc'), then: 'corpse' });
        else l.rest = 'corpse';
      }
      if (was.dead && !p.dead) {
        l.rest = 'stand';
        if (set.frames.smierc) l.queue.push({ kind: 'clip', clip: 'smierc', reverse: true, ms: clipMs(set, 'smierc'), then: 'stand' });
      }
      // A move: take off where it stood, glide, land. A corpse never moves.
      if (p.snap) {
        l.queue = [];
        l.seg = null;
        l.x = l.endX = p.x;
        l.y = l.endY = p.y;
        l.flip = l.endFlip = p.flip;
      } else if (!p.dead && Math.hypot(p.x - l.endX, p.y - l.endY) > 4) {
        const from = { x: l.endX, y: l.endY };
        const to = { x: p.x, y: p.y };
        if (p.blink) l.queue.push({ kind: 'blink', from, to, ms: BLINK_MS });
        else if (p.leap) {
          const length = Math.hypot(to.x - from.x, to.y - from.y);
          if (Math.abs(to.x - from.x) > 4) this.faceTo(l, to.x < from.x);
          l.queue.push({ kind: 'glide', from, to, ms: Math.max(MIN_LEAP_MS, (length / LEAP_SPEED) * 1000), arc: leapHeight(length) });
        } else {
          const flies = Boolean(set.frames.wzbicie && set.frames.lot);
          const stops = !flies && p.path && p.path.length >= 2 ? [from, ...p.path.slice(1, -1), to] : undefined;
          const length = stops ? stops.slice(1).reduce((m, q, i) => m + Math.hypot(q.x - stops[i].x, q.y - stops[i].y), 0) : Math.hypot(to.x - from.x, to.y - from.y);
          const ms = Math.max(MIN_GLIDE_MS, (length / (flies ? FLY_SPEED : WALK_SPEED)) * 1000);
          // A unit always faces the way it goes: it turns first (a flyer too: it used to take off facing the enemy and fly backwards).
          if (Math.abs(to.x - from.x) > 4) this.faceTo(l, to.x < from.x);
          // A flyer takes off, flies and lands; a burrower dives into the sand, travels under it and comes up at the end.
          const under = set.frames.zanurzenie ? 'zanurzenie' : undefined;
          const leave = flies ? 'wzbicie' : under;
          if (leave) l.queue.push({ kind: 'clip', clip: leave, reverse: false, ms: clipMs(set, leave) });
          l.queue.push({ kind: 'glide', from, to, ms, path: stops, walk: !flies, under });
          if (leave) l.queue.push({ kind: 'clip', clip: leave, reverse: true, ms: clipMs(set, leave) });
        }
        l.endX = p.x;
        l.endY = p.y;
      } else if (!l.queue.length && !l.seg) {
        l.x = p.x;
        l.y = p.y;
        l.endX = p.x;
        l.endY = p.y;
      }
      if (p.attack && p.attack.key !== l.attackKey) {
        l.attackKey = p.attack.key;
        // Move, then turn to the target, then strike.
        this.faceTo(l, p.attack.towardX < l.endX);
        const clip = p.attack.melee && set.frames.atak_wrecz ? 'atak_wrecz' : 'atak';
        // An archer's arrow leaves in the frame that lets the string go.
        const loose = clip === 'atak' && !set.timing.atak ? releaseFrame(p.defId) : undefined;
        const at = loose === undefined ? clipHitMs(set, clip) : (loose / (set.frames.atak - 1)) * clipMs(set, clip);
        if (set.frames[clip]) l.queue.push({ kind: 'clip', clip, reverse: false, ms: clipMs(set, clip), impact: { unit: p.key, at, done: false } });
        else window.setTimeout(() => emitRelease(p.key), 0); // no clip: the blow lands at once
      }
      // A rebirth (Feniks Świtu): the unit rose from its ashes where it stood, with no death in between: it plays the clip instead of a hit.
      let rose = false;
      if (p.rebirth !== undefined && p.rebirth !== l.rebirthKey) {
        l.rebirthKey = p.rebirth;
        if (set.frames.odrodzenie && !p.dead) {
          l.queue.push({ kind: 'clip', clip: 'odrodzenie', reverse: false, ms: clipMs(set, 'odrodzenie') });
          rose = true;
        }
      }
      if (p.hit && !was.hit && !rose) {
        // A hit clip (when the unit has one) plays after what is running; otherwise a shake and a flash in code.
        if (set.frames.trafienie && !p.dead && !set.spec.recoil) l.queue.push({ kind: 'clip', clip: 'trafienie', reverse: false, ms: clipMs(set, 'trafienie') });
        else l.hitStart = now;
      }
    }
  }

  /** Queues a turn when the unit does not already face that way once the queued motion ends. */
  private faceTo(l: Live, flip: boolean) {
    if (l.endFlip === flip) return;
    l.queue.push({ kind: 'turn', to: flip, ms: TURN_MS });
    l.endFlip = flip;
  }

  private start() {
    window.clearTimeout(this.idle);
    if (this.frame || this.disposed) return;
    this.frame = requestAnimationFrame(this.tick);
  }

  /** Something on the board is still playing: a walk, a blow, a death, the shake of a hit. */
  private moving(now: number) {
    return [...this.live.values()].some((l) => l.seg || l.queue.length || now - l.hitStart < hitMs(this.sets.get(l.piece.defId)));
  }

  private tick = (now: number) => {
    this.frame = 0;
    if (this.disposed) return;
    now = animClock(now);
    this.draw(now);
    // Keep drawing while anything moves; a still board needs no frames, except a few for the pulse of a glow.
    if (this.moving(now)) this.frame = requestAnimationFrame(this.tick);
    else if (this.ctx && (this.glowSince !== null || [...this.live.values()].some((l) => this.living(l)))) this.idle = window.setTimeout(() => this.start(), GLOW_FRAME_MS);
  };

  /** A unit that moves while it stands (scripts/animacje/stojace.py): its clip `zyje` goes round. */
  private living(l: Live): boolean {
    return idleMotion() && !l.seg && l.rest === 'stand' && !l.piece.dead && Boolean(this.sets.get(l.piece.defId)?.frames.zyje);
  }

  private advance(l: Live, now: number) {
    for (;;) {
      if (!l.seg) {
        const next = l.queue.shift();
        if (!next) return;
        l.seg = next;
        l.segStart = now;
        if (next.kind === 'glide' && next.walk) sfx.walking(l.piece.key, true);
      }
      const seg = l.seg;
      if (seg.kind === 'clip' && seg.impact && !seg.impact.done && now - l.segStart >= seg.impact.at) {
        seg.impact.done = true;
        emitRelease(seg.impact.unit);
      }
      if (now - l.segStart < seg.ms) return;
      // Segment done.
      if (seg.kind === 'glide' || seg.kind === 'blink') {
        l.x = seg.to.x;
        l.y = seg.to.y;
        if (seg.kind === 'glide' && seg.walk) sfx.walking(l.piece.key, false);
      } else if (seg.kind === 'turn') l.flip = seg.to;
      else if (seg.then) l.rest = seg.then;
      l.segStart += seg.ms;
      l.seg = null;
    }
  }

  private draw(now: number) {
    const { ctx, canvas } = this;
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(this.res, 0, 0, this.res, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const lives = [...this.live.values()];
    for (const l of lives) this.advance(l, now);
    // The glow waits until the board is still: it is never seen on a walk or during a blow.
    const glowing = !this.moving(now) && lives.some((l) => l.piece.glow && !l.piece.dead);
    if (!glowing) this.glowSince = null;
    else this.glowSince ??= now;
    // Corpses lie under the living; the rest are drawn from the back (top of the board) to the front.
    lives.sort((a, b) => Number(isCorpse(b)) - Number(isCorpse(a)) || a.y - b.y);
    for (const l of lives) {
      const set = this.sets.get(l.piece.defId);
      if (set) this.drawUnit(ctx, l, set, now);
    }
  }

  private drawUnit(ctx: CanvasRenderingContext2D, l: Live, set: SpriteSet, now: number) {
    const { frameW, frameH } = set;
    const dw = set.width;
    const dh = (dw * frameH) / frameW;
    let x = l.x;
    let y = l.y;
    /** A teleport in progress: how visible the unit is and how much of its size it keeps. */
    let vis = 1;
    let shrink = 1;
    let img: CanvasImageSource = l.rest === 'corpse' ? set.martwy : set.stoi;
    let sx = 0;
    let sy = 0;
    let sw = (img as HTMLImageElement).width;
    let sh = (img as HTMLImageElement).height;
    /** The next frame of the clip and how far the clock is between the two: both are drawn, the second one faded in, so the motion
     *  is smooth at any screen rate (the clips have 12 frames a second, a screen 60 or more). */
    let blend: { sx: number; sy: number; alpha: number } | null = null;
    /** Where the picture goes, from the corner of the standing frame (a clip can have a bigger frame of its own). */
    let cell = l.rest === 'corpse' ? corpseCell(set, dw, dh) : { dx: 0, dy: 0, dw, dh };
    const seg = l.seg;
    /** Horizontal scale of a turn in progress: 1 → 0 → -1 (relative to the way it faced before). */
    let turn = 1;
    let turnLift = 0;
    /** How far through a jump the unit is (0 to 1), and how high it is now. */
    let jump: number | null = null;
    let height = 0;
    let turnLean = 0;
    if (seg) {
      const t = Math.min(1, (now - l.segStart) / seg.ms);
      if (seg.kind === 'glide') {
        // A flyer eases in and out; a walker goes at a steady pace along its way, turned the way it goes.
        const at = seg.walk || seg.arc ? t : easeInOut(t);
        if (seg.arc) {
          jump = t;
          height = seg.arc * 4 * t * (1 - t);
        }
        const pts = seg.path ?? [seg.from, seg.to];
        const lens = pts.slice(1).map((q, i) => Math.hypot(q.x - pts[i].x, q.y - pts[i].y));
        let d = at * lens.reduce((m, v) => m + v, 0);
        let leg = 0;
        while (leg < lens.length - 1 && d > lens[leg]) d -= lens[leg++];
        const f = lens[leg] > 0 ? Math.min(1, d / lens[leg]) : 1;
        x = pts[leg].x + (pts[leg + 1].x - pts[leg].x) * f;
        l.x = x;
        l.y = pts[leg].y + (pts[leg + 1].y - pts[leg].y) * f;
        const dx = pts[leg + 1].x - pts[leg].x;
        if (seg.walk && Math.abs(dx) > 1) {
          l.flip = dx < 0;
          l.endFlip = l.flip;
        }
      }
      if (seg.kind === 'blink') {
        // First half: it fades out and shrinks where it stood; second half: it grows back and fades in at the new place.
        const first = t < 0.5;
        const q = first ? t * 2 : (t - 0.5) * 2;
        const at = first ? seg.from : seg.to;
        x = l.x = at.x;
        y = l.y = at.y;
        vis = first ? 1 - q : q;
        shrink = first ? 1 - 0.3 * q : 0.7 + 0.3 * q;
      }
      if (seg.kind === 'turn') {
        // No turn clip yet: the picture never thins to a sheet of paper. It narrows only to about half, hops a little and leans
        // into the turn, and the mirror image takes over at the middle, where the hop hides the switch.
        const c = Math.cos(Math.PI * easeInOut(t));
        const swing = Math.sin(Math.PI * t);
        turn = Math.sign(c || 1) * (0.5 + 0.5 * Math.abs(c));
        turnLift = swing * 7;
        turnLean = (t < 0.5 ? 1 : -1) * swing * 0.1 * (l.flip ? -1 : 1);
      }
      const clip = seg.kind === 'glide' ? seg.under ?? (seg.arc && set.frames.skok ? 'skok' : set.moveClip ?? '') : seg.kind === 'turn' || seg.kind === 'blink' ? '' : seg.clip;
      const n = set.frames[clip];
      const sheet = set.sheets[clip];
      if (n && sheet) {
        // Glide: the loop repeats for as long as it moves (its phase follows the clock, so a walk path does not restart the stride
        // at every turn); a clip plays once (a reversed one backwards).
        const looped = seg.kind === 'glide' && !seg.under && jump === null;
        const pos = seg.kind === 'glide' && seg.under ? n - 1 : jump !== null ? jump * (n - 1) : looped ? ((now / 1000) * set.fps * (set.spec.speed[clip] ?? 1)) % n : clipPos(set, clip, t);
        const frame = Math.floor(pos);
        const fade = pos - frame;
        const at = (f: number) => (seg.kind === 'clip' && seg.reverse ? n - 1 - f : f);
        const next = looped ? (frame + 1) % n : Math.min(n - 1, frame + 1);
        img = sheet;
        ({ sx, sy, sw, sh, ...cell } = clipCell(set, clip, at(frame), dw, dh));
        if (fade > 0.02 && next !== frame) {
          const c = clipCell(set, clip, at(next), dw, dh);
          blend = { sx: c.sx, sy: c.sy, alpha: fade };
        }
      }
    }
    if (this.living(l) && set.sheets.zyje) {
      const n = set.frames.zyje;
      const round = set.timing.zyje?.ms.reduce((a, b) => a + b, 0) ?? (n * 1000) / set.fps;
      const pos = (((now - l.segStart) / round) * n) % n;
      const frame = Math.floor(pos);
      const c = clipCell(set, 'zyje', (frame + 1) % n, dw, dh);
      img = set.sheets.zyje;
      ({ sx, sy, sw, sh, ...cell } = clipCell(set, 'zyje', frame, dw, dh));
      blend = { sx: c.sx, sy: c.sy, alpha: pos - frame };
    }
    const bodyPx = dw * set.body;
    const gy = l.seg?.kind === 'glide' ? l.y : y;
    // Ring for the picked unit (no shadow: the pictures already stand on the ground).
    ctx.save();
    ctx.globalAlpha = vis;
    // Hit: shake and flash.
    const since = now - l.hitStart;
    let recoil = 0;
    // A lunge drawn in code (SpriteSpec.lunge): the whole unit jabs forward during its attack clip.
    const lunge = set.spec.lunge;
    if (lunge && seg?.kind === 'clip' && seg.clip === 'atak' && !seg.reverse) x += (l.flip ? -1 : 1) * lunge.reach * bodyPx * lungeAt(lunge.jabs, Math.min(1, (now - l.segStart) / seg.ms));
    if (set.spec.recoil && since < RECOIL_MS) {
      // Lean back fast (a fifth of the time), then ease back to standing; a faint flash at the blow.
      const u = since / RECOIL_MS;
      recoil = u < 0.2 ? Math.sin((u / 0.2) * (Math.PI / 2)) : 0.5 + 0.5 * Math.cos(((u - 0.2) / 0.8) * Math.PI);
      x -= (l.flip ? -1 : 1) * recoil * bodyPx * 0.06;
      if (u < 0.35) ctx.filter = `brightness(${1 + 0.45 * (1 - u / 0.35)})`;
    } else if (!set.spec.recoil && since < HIT_MS) {
      x += Math.sin(since / 22) * 4 * (1 - since / HIT_MS);
      ctx.filter = `brightness(${1 + 1.2 * (1 - since / HIT_MS)})`;
    }
    // The fallen unit is drawn smaller and lower than the standing one (set.corpse); the death clip eases into that pose, standing up eases out of it.
    let lie = l.rest === 'corpse' && !seg ? 1 : 0;
    if (seg?.kind === 'clip' && seg.clip === 'smierc') lie = seg.reverse ? 1 - Math.min(1, (now - l.segStart) / seg.ms) : Math.min(1, (now - l.segStart) / seg.ms);
    const k = 1 + (set.corpse.scale - 1) * lie;
    if (height > 0) {
      // The shadow stays on the ground under the jumping unit: the higher it is, the smaller and fainter.
      const far = height / leapHeight(Infinity);
      ctx.fillStyle = `rgba(20, 12, 4, ${0.4 - 0.2 * far})`;
      ctx.beginPath();
      ctx.ellipse(x, gy, bodyPx * (0.42 - 0.14 * far), bodyPx * (0.13 - 0.04 * far), 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.translate(x, gy - turnLift - height);
    ctx.rotate(turnLean - (l.flip ? -1 : 1) * recoil * 0.12);
    ctx.scale((l.flip ? -1 : 1) * turn * k * shrink, k * shrink * (set.spec.stretchY ?? 1));
    ctx.translate(0, (set.corpse.dy * lie) / k);
    const left = cell.dx - set.cx * dw;
    const top = cell.dy - set.feet * dh;
    if (l.piece.glow && !l.piece.dead && this.glowSince !== null) {
      // The picture's own shadow, blurred and without an offset, is the halo; twice, so that it is seen on a bright ground too. The unit itself is drawn over it.
      const alpha = ctx.globalAlpha;
      const wave = 0.5 + 0.5 * Math.cos(((now - this.glowSince) / GLOW_PULSE_MS) * Math.PI * 2);
      ctx.globalAlpha = alpha * (GLOW_FAINT + (1 - GLOW_FAINT) * wave);
      for (const [color, blur] of [[l.piece.glowUnder ?? l.piece.glow, GLOW_BLUR], [l.piece.glow, l.piece.glowUnder ? GLOW_BLUR * 0.45 : GLOW_BLUR]] as const) {
        ctx.shadowColor = color;
        ctx.shadowBlur = blur * this.res; // canvas pixels: the transform does not scale a shadow
        for (let i = 0; i < (l.piece.glowUnder ? 2 : 1); i++) ctx.drawImage(img, sx, sy, sw, sh, left, top, cell.dw, cell.dh);
      }
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.globalAlpha = alpha;
    }
    ctx.drawImage(img, sx, sy, sw, sh, left, top, cell.dw, cell.dh);
    if (blend) {
      ctx.globalAlpha = blend.alpha;
      ctx.drawImage(img, blend.sx, blend.sy, sw, sh, left, top, cell.dw, cell.dh);
    }
    ctx.restore();
    // The breath of a dragon: a cone of fire from the mouth to the target (dragonFire.ts).
    const mouth = FIRE_MOUTH[l.piece.defId];
    if (mouth && seg?.kind === 'clip' && seg.clip === 'atak' && !seg.reverse && l.piece.attack?.towardY !== undefined) {
      const dir = l.flip ? -1 : 1;
      drawFire(ctx, now - l.segStart, seg.ms, x + dir * (mouth[0] - set.cx) * dw, gy + (mouth[1] - set.feet) * dh, l.piece.attack.towardX, l.piece.attack.towardY, dw, dir);
    }
  }

  /** The canvas covers w × h layout pixels, drawn with `res` canvas pixels each (the bitmap is that much sharper). */
  resize(w: number, h: number, res: number) {
    this.res = res;
    this.canvas.width = Math.round(w * res);
    this.canvas.height = Math.round(h * res);
    this.start();
  }

  dispose() {
    this.disposed = true;
    window.clearTimeout(this.idle);
    for (const k of this.live.keys()) sfx.walking(k, false);
    cancelAnimationFrame(this.frame);
  }
}

const isCorpse = (l: Live) => l.rest === 'corpse' && !l.seg;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** Sprites for `pieces` on a transparent canvas the size of the board (it lets clicks through). */
/** Biggest bitmap side (canvas pixels): a huge board on a dense screen must not eat the memory. */
const MAX_SIDE = 4096;

export function SpriteLayer({ width, height, pieces, scale = 1, style }: { width: number; height: number; pieces: SpritePiece[]; /** How much the board is scaled on the screen. */ scale?: number; style?: React.CSSProperties }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const latest = useRef(pieces);
  latest.current = pieces;

  useEffect(() => {
    if (!canvas.current) return;
    const s = new Stage(canvas.current);
    stage.current = s;
    s.update(latest.current);
    return () => {
      s.dispose();
      stage.current = null;
    };
  }, []);
  const dpr = typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1;
  const res = Math.max(1, Math.min(3, scale * uiScale() * dpr, MAX_SIDE / width, MAX_SIDE / height));
  useEffect(() => stage.current?.resize(width, height, res), [width, height, res]);
  useEffect(() => stage.current?.update(pieces), [pieces]);

  return <canvas ref={canvas} width={Math.round(width * res)} height={Math.round(height * res)} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width, height, pointerEvents: 'none', ...style }} />;
}

export const spriteIds = Object.keys(SPRITES);
