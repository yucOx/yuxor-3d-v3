// Our cast as lit flat sprites in the 3D world ("Ay Profesörü"). Each frame every character asks for a
// drawing (a key + a draw call); the pool keeps one canvas per distinct drawing. Characters are yaw-only
// billboards shaded by cardShade(); standing ones get a soft multiply contact blob. Cards and blobs live on
// the NOINK layer. The rockets / telescope / gantry / desk lamp are Forma glbs (world.ts), not cards.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, fxPuff, Outfit, Expr, ExprIn, exprSnaps, FrontOpts, SideOpts, Prop, INK } from "../goddard/toon";
import { crowdOut, fxGlowCol, fxSparkle, fxPaper, q } from "../goddard/filmfx";
import { FPS, SHOTS, SH, AT, V3, clamp01, B, LEADF, SPARK, POINT, RAISE, CHOP, TAP, FOLD, TURN, HISS, LIFT0, APEX, LAND, PAGES0, PAGE8, IGN9, GLINT9, G1, G2, G3, DROP, MOONW, IGN13, STAGE1, STAGE2, BOW, AWAY, PUSH, SENTF, nellY, v2Y, satY, flameOff, s1Drop } from "./story";
import { at, GD, ED, GD_FARM, EST_FARM, STAFF, LAMP, WIN, CABBAGE, V2, SATURN, NELL } from "../goddard/layout";
import { groundAt } from "../goddard/solids";
/** a mark between -0.5 and 0.3 m is relative to the ground under it (feet ON the floor) */
const onGround = (x: number, y: number, z: number) => (y < 0.3 && y > -0.5 ? Math.max(0, y) + groundAt(x, z) : y);
import type { LightName } from "../goddard/lights";
import { NOINK } from "../goddard/ink";
import { cardShade, blobMaterial, CARD_K } from "../goddard/cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
const ROOTS = new Set<THREE.Object3D>();

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; add: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.add = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, color: new THREE.Color(1.6, 1.6, 1.6) });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(mode: "cut" | "soft" | "add", tint = 1) {
    this.mesh.material = mode === "soft" ? this.soft : mode === "add" ? this.add : this.mat;
    this.mat.color.setScalar(tint);
    this.add.color.setScalar(1.6 * Math.max(1, tint));
  }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.add.map = t; this.mesh.renderOrder = this.mesh.material === this.add ? 2 : 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; roll?: number; size?: [number, number, number];
  sy?: number;
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number;
  flat?: boolean; rot?: number; mode?: "cut" | "soft" | "add"; tint?: number;
  wallYaw?: number };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3; fov?: number };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: LightName = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

// ---------------- life: blinks and reaction timing ----------------
const LEAD = 2 / FPS;
const LID = [0.5, 1, 1, 0.5];
const swapLid = (t: number, swaps?: number[]) => {
  if (!swaps) return undefined;
  const f = Math.round(t * FPS);
  for (const fs of swaps) { const k = f - (fs - 2); if (k >= 0 && k < 4) return LID[k]; }
  return undefined;
};
const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
export const MORPH = 10;
const ease5 = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
export const exprMorph = (f: number, seq: [number, Expr, number?][]): { expr: ExprIn; blinks: number[] } => {
  let e: ExprIn = seq[0][1];
  const blinks: number[] = [];
  for (let i = 1; i < seq.length; i++) {
    const [fk, to, dur = MORPH] = seq[i], mid = fk - LEADF, f0 = mid - dur / 2;
    if (exprSnaps(seq[i - 1][1], to)) blinks.push(Math.round(mid));
    if (f < f0) continue;
    const k = ease5((f - f0) / dur);
    e = k >= 1 ? to : { from: e, to, k };
  }
  return { expr: e, blinks: blinks };
};

type Who = { i: number; o: Outfit; okey: string };
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1, dark = 0): Place => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = (who.i % 7) + 1;
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const dk = q(dark, 20), key = (view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`) + (dk ? `|d${dk}` : "");
  const draw = (p: Pen) => {
    if (view.side) bodySide(p, who.o, s2); else bodyFront(p, who.o, f2);
    if (dk) { const g = p.g; g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = `rgba(14,10,24,${dk})`; g.fillRect(0, 0, 600, 1000); g.restore(); }
  };
  return { key, x, y, z, scale, mirror, draw, size: [w, h, k] };
};

const CONTACT: Record<LightName, [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.12, 0.13, 0.24] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h;
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.075, z: z + oz * c, w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.08, z: z + oz * 0.03 * sc, w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- key curves (references/reports/acting_gap.md) ----------------
export const ANTIC = 3;
export const hit = (n: number, d = 4, os = 0.28, s = 8) =>
  n <= 0 ? (n > -ANTIC ? -0.08 * Math.sin((Math.PI * (n + ANTIC)) / ANTIC) : 0)
    : n < d ? 1 - (1 - n / d) ** 2 : n < d + s ? 1 + os * Math.sin((Math.PI * (n - d)) / s) * (1 - (n - d) / s) : 1;
export const keys = (f: number, ks: [number, number][]) => {
  let v = ks[0][1];
  for (let i = 1; i < ks.length; i++) if (f > ks[i][0] - ANTIC) { const prev = v; v = prev + (ks[i][1] - prev) * hit(f - ks[i][0]); } else break;
  return v;
};
const pulse = (n: number) => (n < 0 || n > 14 ? 0 : n < 3 ? 1 - (1 - n / 3) ** 2 : Math.exp(-(n - 3) / 4) * Math.cos((n - 3) * 0.45));

// ---------------- motion memory (secondary motion) ----------------
type Motion = { x: number; z: number; ang: number; arm: number };
let GHOST: Map<string, Motion> | null = null;
let PREV = new Map<string, Motion>();
export const GHOST_LAG = 2;
export const ghostBegin = () => { GHOST = new Map(); };
export const ghostEnd = () => { PREV = GHOST ?? new Map(); GHOST = null; };
const motion = (who: Who, m: Motion) => {
  const k = `${who.okey}|${who.i}`;
  if (GHOST) { GHOST.set(k, m); return null; }
  return PREV.get(k) ?? null;
};
const follow = (d: number, dArm: number) => ({ drag: Math.round(2 * Math.max(-6, Math.min(6, -1.1 * d))) / 2, stretch: Math.min(0.035, 0.0022 * Math.abs(d) + 0.03 * Math.abs(dArm)) });

// ---------------- staging helpers ----------------
type Opt = { expr?: ExprIn; blinks?: number[]; prop?: Prop; arm?: FrontOpts["arm"]; mode?: FrontOpts["mode"]; wave?: number; look?: number; headTilt?: number; scale?: number; noBlob?: boolean; lid?: number;
  tilt?: number; reach?: number; swaps?: number[]; dark?: number; flare?: number; armK?: number; sy?: number; still?: boolean;
  lean?: number; armRaw?: boolean; talk?: number };
/** someone standing (or sitting) facing the lens */
const stand = (out: Stage, cam: CamInfo, t: number, who: Who, at2: V3, o: Opt = {}) => {
  const fo: FrontOpts = { mode: o.mode ?? "stand", expr: o.expr ?? "neutral", prop: o.prop ?? null, arm: o.arm, wave: o.wave, look: o.look ?? 0,
    headTilt: o.headTilt ?? 0, tilt: o.tilt ?? 0, reach: o.reach, blink: o.lid ?? swapLid(t, o.swaps) ?? swapLid(t, o.blinks) ?? lidAt(t, who.i),
    flare: o.flare, armK: o.armK, lean: o.lean, armRaw: o.armRaw ?? o.armK !== undefined, talk: o.talk };
  const f = Math.round(t * FPS), lead = !who.okey.startsWith("folk") && !o.still, ph = who.i * 1.7;
  let sy = o.sy ?? 1, roll = 0;
  if (lead) {
    sy += 0.014 * Math.sin((2 * Math.PI * t) / 3.1 + ph);
    roll += 0.014 * Math.sin((2 * Math.PI * t) / 4.3 + ph);
    fo.headTilt = (fo.headTilt ?? 0) + Math.round(10 * Math.sin((2 * Math.PI * t) / 5.3 + ph)) / 2 + (who.i % 2 ? 4 : -4);
    if (o.tilt === undefined && o.mode !== "sit") fo.tilt = (who.i % 2 ? 5 : -5) + 2 * Math.sin((2 * Math.PI * t) / 6.1 + ph);
    if (o.look === undefined) { const slot = Math.floor(t / 1.7 + hh(who.i, 3)); fo.look = [0, 0.35, 0, -0.35][Math.floor(hh(slot, who.i) * 4)]; }
  }
  const ang = (fo.tilt ?? 0) + (fo.lean ?? 0) + 0.6 * (fo.headTilt ?? 0), mPrev = motion(who, { x: at2[0], z: at2[2], ang, arm: fo.armK ?? 0 });
  if (mPrev) {
    const fl = follow(ang - mPrev.ang, (fo.armK ?? 0) - mPrev.arm);
    fo.drag = fl.drag; sy += fl.stretch;
  }
  for (const fs of o.swaps ?? []) {
    const k = f - fs;
    if (k >= -2 && k < 0) sy -= 0.015 * (k + 3) / 3;
    else if (k >= 0 && k < 9) sy += 0.02 * Math.cos(k * 0.75) * (1 - k / 9);
    roll += 0.052 * pulse(k) * (who.i % 2 ? 1 : -1);
  }
  const gy = onGround(at2[0], at2[1], at2[2]);
  out.places.push(person(cam, who, at2[0], gy, at2[2], { side: false, mirror: false }, fo, {}, o.scale ?? 1, o.dark ?? 0));
  const pl = out.places[out.places.length - 1]; pl.sy = sy; pl.roll = (pl.roll ?? 0) + roll;
  if (!o.noBlob && o.mode !== "sit") blob(out, at2[0], gy, at2[2], o.scale ?? 1);
};
/** someone in profile facing world direction (dx, dz) */
const profile = (out: Stage, cam: CamInfo, t: number, who: Who, at2: V3, dx: number, dz: number,
  so: SideOpts & { dark?: number; blinks?: number[]; scale?: number } = {}) => {
  const mirror = dx * cam.right.x + dz * cam.right.z < 0, { dark, blinks, scale, ...so2 } = so;
  const gy = onGround(at2[0], at2[1], at2[2]), ph = who.i * 1.7;
  out.places.push(person(cam, who, at2[0], gy, at2[2], { side: true, mirror }, {}, { mode: "stand", blink: swapLid(t, blinks) ?? lidAt(t, who.i), ...so2 }, scale ?? 1, dark ?? 0));
  const pl = out.places[out.places.length - 1];
  pl.sy = 1 + 0.01 * Math.sin((2 * Math.PI * t) / 3.3 + ph); pl.roll = (pl.roll ?? 0) + 0.008 * Math.sin((2 * Math.PI * t) / 4.7 + ph);
  blob(out, at2[0], gy, at2[2], scale ?? 1);
};

// ---------------- custom fx drawings ----------------
/** cartoon exhaust plume: hangs from the nozzle at the top of the card and flares downward. Flat colours with an
 *  ink edge, so it reads on a bright sky; the envelope flickers with t. Canvas 460 x 560, nozzle at (230, 12). */
const fxPlume = (p: Pen, t: number) => {
  const g = p.g, cx = 230, y0 = 12;
  const fl = (a: number) => 1 + 0.06 * Math.sin(t * 37 + a) + 0.05 * Math.sin(t * 83 + a * 2.1);
  const tail = 536 - 16 * (0.5 + 0.5 * Math.sin(t * 29));
  const shape = (w0: number, w1: number, w2: number, w3: number, a: number, yb: number) => {
    g.beginPath();
    g.moveTo(cx - w0, y0);
    g.bezierCurveTo(cx - w1 * fl(a), y0 + 150, cx - w2 * fl(a + 1), y0 + 340, cx - w3 * fl(a + 2), yb);
    g.lineTo(cx + w3 * fl(a + 2), yb);
    g.bezierCurveTo(cx + w2 * fl(a + 1), y0 + 340, cx + w1 * fl(a), y0 + 150, cx + w0, y0);
    g.closePath();
  };
  g.lineJoin = "round";
  shape(64, 170, 210, 150, 0, tail); g.fillStyle = "#e0461c"; g.fill(); g.lineWidth = 9; g.strokeStyle = "#4a1208"; g.stroke();
  shape(54, 134, 156, 100, 4, tail - 62); g.fillStyle = "#ff8a1e"; g.fill();
  shape(42, 92, 98, 48, 8, tail - 130); g.fillStyle = "#ffd23a"; g.fill();
  shape(28, 48, 42, 16, 12, tail - 210); g.fillStyle = "#fff6d8"; g.fill();
  g.fillStyle = "rgba(255,255,255,0.9)"; // shock diamonds down the core
  for (const [dy, r] of [[64, 21], [138, 16], [206, 11]] as [number, number][]) { g.beginPath(); g.ellipse(cx, y0 + dy, r, r * 1.6, 0, 0, 7); g.fill(); }
};
/** tongues of fire standing on a base line, three licking tips that waver with t. Flat colours with an ink edge.
 *  Canvas 400 x 400, the fire stands on y = 386 and is up to 330 px tall. `seed` staggers several cards. */
const fxFire = (p: Pen, t: number, seed = 0) => {
  const g = p.g, base = 386, cx = 200;
  const fl = (a: number) => 1 + 0.12 * Math.sin(t * 33 + a + seed) + 0.08 * Math.sin(t * 71 + a * 2.3 + seed * 1.7);
  const shape = (k: number) => {
    const H = 330 * k, W = 190 * k;
    g.beginPath(); g.moveTo(cx - W, base);
    g.bezierCurveTo(cx - W * 1.02, base - H * 0.30, cx - W * 0.80 * fl(0), base - H * 0.52, cx - W * 0.50 * fl(1), base - H * 0.66 * fl(4));
    g.bezierCurveTo(cx - W * 0.38, base - H * 0.52, cx - W * 0.36 * fl(2), base - H * 0.74, cx - W * 0.14, base - H * 0.86);
    g.bezierCurveTo(cx - W * 0.04 * fl(3), base - H * 0.98 * fl(5), cx + W * 0.10 * fl(6), base - H * 0.96, cx + W * 0.16, base - H * 0.82);
    g.bezierCurveTo(cx + W * 0.30, base - H * 0.70, cx + W * 0.44 * fl(7), base - H * 0.72, cx + W * 0.56 * fl(8), base - H * 0.58);
    g.bezierCurveTo(cx + W * 0.80 * fl(9), base - H * 0.44, cx + W * 1.02 * fl(10), base - H * 0.26, cx + W, base);
    g.closePath();
  };
  g.lineJoin = "round";
  shape(1); g.fillStyle = "#e0461c"; g.fill(); g.lineWidth = 7; g.strokeStyle = "#4a1208"; g.stroke();
  shape(0.72); g.fillStyle = "#ff8a1e"; g.fill();
  shape(0.46); g.fillStyle = "#ffd23a"; g.fill();
  shape(0.22); g.fillStyle = "#fff6d8"; g.fill();
};
/** steam / smoke billow: lobed cut-out cloud that grows with its card; u = age 0..1 (thins out after 0.72). Canvas 400 x 400 */
const fxCloud = (p: Pen, u: number, warm = false) => {
  const g = p.g, a = Math.min(1, 1.3 * (1 - Math.max(0, u - 0.72) / 0.28));
  const lobes = [[0.5, 0.58, 0.29], [0.27, 0.64, 0.21], [0.73, 0.64, 0.21], [0.37, 0.42, 0.22], [0.63, 0.44, 0.21], [0.15, 0.74, 0.14], [0.85, 0.74, 0.14]] as [number, number, number][];
  g.fillStyle = `rgba(58,48,74,${(0.6 * a).toFixed(3)})`; // the toon look's dark rim
  for (const [x, y, r] of lobes) { g.beginPath(); g.arc(400 * x, 400 * y + 9, 400 * r + 9, 0, 7); g.fill(); }
  g.fillStyle = warm ? `rgba(255,206,150,${a.toFixed(3)})` : `rgba(246,238,226,${a.toFixed(3)})`;
  for (const [x, y, r] of lobes) { g.beginPath(); g.arc(400 * x, 400 * y, 400 * r, 0, 7); g.fill(); }
  g.fillStyle = `rgba(255,255,255,${(0.45 * a).toFixed(3)})`;
  for (const [x, y, r] of lobes.slice(0, 5)) { g.beginPath(); g.arc(400 * x - 6, 400 * y - 14, 400 * r * 0.55, 0, 7); g.fill(); }
};
/** a loose sheet of newsprint (no print: the camera never reads it) */
const fxPage = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#f4eedb"; g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = "round";
  g.beginPath(); g.moveTo(70, 50); g.lineTo(232, 44); g.lineTo(238, 330); g.lineTo(64, 336); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "rgba(90,86,104,0.7)"; g.lineWidth = 4;
  for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(84, 84 + k * 27); g.lineTo(218 - (k % 3) * 30, 82 + k * 27); g.stroke(); }
};
/** the exhaust plume hanging from (x, y, z): the cut-out flame, a glow behind it and a hot core for the bloom */
const plume = (out: Stage, cam: CamInfo, t: number, x: number, y: number, z: number, w: number, h: number, k = 1) => {
  const ph = q((t * 15) % 1, 30);
  out.fx.push({ key: `plume${ph}${w}`, cw: 460, ch: 560, draw: (p) => fxPlume(p, t), x, y: y - h * 0.486, z, w, h, mode: "cut", tint: 1 });
  glow(out, cam, t, x, y - h * 0.3, z, h * 0.95, 0.55 * k, "255,150,50", -w * 0.3); // behind: only its halo shows round the flame
  glow(out, cam, t, x, y - h * 0.06, z, w * 0.8, 1.1 * k, "255,230,170", -w * 0.05);
};
/** an additive halo (bloom feed); pushed a little toward the lens so it never z-fights what it sits on */
const glow = (out: Stage, cam: CamInfo, t: number, x: number, y: number, z: number, size: number, tint: number, rgb = "255,170,80", push = 0) => {
  const d = cam.pos, dx = d.x - x, dy = d.y - y, dz = d.z - z, L = Math.hypot(dx, dy, dz) || 1;
  out.fx.push({ key: `glow${rgb}${q(t * 8, 32)}${q(size, 8)}`, cw: 256, ch: 256, draw: (p) => fxGlowCol(p, rgb, 0.5 + 0.1 * Math.sin(t * 31)),
    x: x + (dx / L) * push, y: y + (dy / L) * push, z: z + (dz / L) * push, w: size, h: size, mode: "add", tint });
};
/** 0..1..0 envelope from frame a over d frames: effects fade in and out, they never pop */
const env = (f: number, a: number, d: number) => Math.sin(Math.PI * clamp01((f - a) / d));
/** a fire card `w` metres wide standing ON (x, y, z) */
const fire = (out: Stage, x: number, y: number, z: number, w: number, t: number, seed = 0) =>
  out.fx.push({ key: `fire${seed}${q((t * 15) % 1, 30)}${q(w, 8)}`, cw: 400, ch: 400, draw: (p) => fxFire(p, t, seed), x, y: y + w * 0.4825, z, w, h: w, mode: "cut", tint: 1 });
/** a cut-out cloud card (u = age 0..1) */
const cloud = (out: Stage, x: number, y: number, z: number, w: number, u: number, key: string, warm = false, tint = 0.94) =>
  out.fx.push({ key: `cloud${key}${q(u, 16)}${warm ? "w" : ""}`, cw: 400, ch: 400, draw: (p) => fxCloud(p, u, warm), x, y, z, w, h: w * 0.86, mode: "cut", tint });
/** snowfall: drifting white specks inside one card */
const fxSnow = (p: Pen, ph: number) => {
  const g = p.g;
  g.fillStyle = "rgba(255,255,255,0.95)";
  for (let i = 0; i < 7; i++) {
    const x = ((i * 61 + ph * 240) % 300) + 10, y = ((i * 97 + ph * 620) % 520) + 10;
    g.beginPath(); g.arc(x, y, 3 + (i % 3), 0, 7); g.fill();
  }
};
/** the tiny printed correction column: a small paper block of unreadable ink lines */
const fxColumn = (p: Pen, ph: number) => {
  const g = p.g;
  g.fillStyle = "#efe9d8"; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.rect(70, 60, 360, 420); g.fill(); g.stroke();
  for (let i = 0; i < 14; i++) {
    const w = 320 * (i % 5 === 4 ? 0.55 : 1) * (0.8 + 0.2 * Math.sin(i * 3.1 + ph));
    g.fillStyle = "rgba(40,36,48,0.78)";
    g.fillRect(90, 90 + i * 26, w, 7);
  }
};

/** the two desk papers for the proof insert: wordless schematic drawings (patent vs the German plan) */
const fxPatent = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#e9e2cf"; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.rect(50, 45, 280, 410); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(40,36,48,0.6)"; g.fillRect(70, 70 + i * 18, 150 - i * 26, 6); }
  // the rocket, side view: body, nose, three fins, dashed centreline, up arrow
  g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = "#dcd4be";
  g.beginPath(); g.moveTo(190, 130); g.quadraticCurveTo(225, 165, 225, 205); g.lineTo(225, 330); g.lineTo(155, 330); g.lineTo(155, 205); g.quadraticCurveTo(155, 165, 190, 130); g.closePath(); g.fill(); g.stroke();
  for (const sgn of [-1, 1]) { g.beginPath(); g.moveTo(190 + sgn * 35, 330); g.lineTo(190 + sgn * 62, 372); g.lineTo(190 + sgn * 35, 372); g.closePath(); g.fill(); g.stroke(); }
  g.setLineDash([10, 12]); g.beginPath(); g.moveTo(190, 130); g.lineTo(190, 385); g.stroke(); g.setLineDash([]);
  g.lineWidth = 5; g.beginPath(); g.moveTo(190, 118); g.lineTo(190, 96); g.moveTo(182, 106); g.lineTo(190, 96); g.lineTo(198, 106); g.stroke();
  g.fillStyle = "rgba(40,36,48,0.55)";
  for (let i = 0; i < 3; i++) g.fillRect(90, 400 + i * 0, 200 - i * 40, 0);
};
const fxPlan = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#dfe4e8"; g.strokeStyle = INK; g.lineWidth = 5;
  g.beginPath(); g.rect(45, 50, 290, 400); g.fill(); g.stroke();
  // grid
  g.strokeStyle = "rgba(60,70,90,0.18)"; g.lineWidth = 2;
  for (let x = 85; x < 320; x += 30) { g.beginPath(); g.moveTo(x, 60); g.lineTo(x, 440); g.stroke(); }
  for (let y = 90; y < 440; y += 30) { g.beginPath(); g.moveTo(55, y); g.lineTo(325, y); g.stroke(); }
  // the same rocket, now with the gyro circle mid-body and vane ticks at the tail
  g.strokeStyle = INK; g.lineWidth = 6; g.fillStyle = "#cfd6dc";
  g.beginPath(); g.moveTo(190, 120); g.quadraticCurveTo(228, 160, 228, 200); g.lineTo(228, 335); g.lineTo(152, 335); g.lineTo(152, 200); g.quadraticCurveTo(152, 160, 190, 120); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#f2efe6"; g.beginPath(); g.arc(190, 250, 26, 0, 7); g.fill(); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(190, 224); g.lineTo(190, 276); g.moveTo(164, 250); g.lineTo(216, 250); g.stroke();
  for (const sgn of [-1, 1]) { g.lineWidth = 5; g.beginPath(); g.moveTo(190 + sgn * 20, 335); g.lineTo(190 + sgn * 30, 349); g.stroke(); }
  g.setLineDash([10, 12]); g.lineWidth = 4; g.beginPath(); g.moveTo(190, 120); g.lineTo(190, 395); g.stroke(); g.setLineDash([]);
};

/** the Saturn V from ignition to the end of the climb. Picture times from story.ts (IGN13, STAGE1, STAGE2, satY). */
const saturnFx = (out: Stage, cam: CamInfo, t: number, f: number) => {
  if (f < IGN13 - 2) return;
  const y = satY(f), base = SATURN[1] + y, a = clamp01((f - IGN13 + 2) / 60);
  // 1. ignition: the exhaust hits the pad and rolls out sideways as fire, then steam (first ~2.5 s)
  if (f < IGN13 + 76) {
    const g = easeOutQ(a);
    const lobs = [[-1, 0.5, 1], [1, 0.5, 1], [-0.55, 1.5, 0.8], [0.6, 1.3, 0.9], [0, 2.2, 1.15], [-0.2, -1.2, 0.9]] as [number, number, number][];
    for (const [sx, sz, k] of lobs) {
      const w = (8 + 18 * g) * k;
      cloud(out, SATURN[0] + sx * (4 + 15 * g) * k, 1 + w * 0.38, SATURN[2] + 3 + sz * 6, w, 0.05 + a * 0.9, `pad${sx}${sz}`, Math.abs(sx) === 1, 0.96);
    }
        if (f < IGN13 + 36) { // fire licking round the base, in among the steam, until the stack clears it
      const k = clamp01((f - IGN13 + 2) / 8) * (1 - clamp01((f - IGN13 - 22) / 14));
      fire(out, SATURN[0], 0.6, SATURN[2] + 17, 22 * k, t, 0);
      fire(out, SATURN[0] - 11 * g, 0.4, SATURN[2] + 12, 14 * k, t, 2);
      fire(out, SATURN[0] + 12 * g, 0.4, SATURN[2] + 10, 13 * k, t, 4);
    }
    glow(out, cam, t, SATURN[0], base + 5, SATURN[2] + 4, 26 + 54 * g, 1.5 * (1 - a * 0.8));
  }
  // 2. the plume hangs from whichever stage burns (stage 1, then 2, then 3); it cuts for 6 f at each separation
  const lit = f >= STAGE2 + 6 ? clamp01((f - STAGE2 - 6) / 12) : f >= STAGE1 + 6 ? clamp01((f - STAGE1 - 6) / 12) : clamp01((f - IGN13 + 2) / 12);
  if (lit > 0) plume(out, cam, t, SATURN[0], base + flameOff(f) - 0.5, SATURN[2] + 1.5, 24 * lit, 60 * lit, 1.0);
  // 3. the trail the climb leaves in the air
  for (let h = 6; h <= 80; h += 10) if (y > h + 4) {
    const ta = clamp01((y - h) / 45);
    cloud(out, SATURN[0] + Math.sin(h * 1.7) * 1.5, SATURN[1] + h + ta * 3, SATURN[2] + 1.5, 13 + ta * 18, 0.05 + ta * 0.75, `trail${h}`);
  }
  // 4. separation: a ring of puffs where the stage lets go
  for (const [sf, up] of [[STAGE1, 0], [STAGE2, 42]] as [number, number][]) {
    if (f >= sf && f < sf + 22) {
      const u = clamp01((f - sf) / 22);
      for (const sx of [-1, 1]) cloud(out, SATURN[0] + sx * (5 + 13 * u), base + up + 1, SATURN[2] + 3.5, 0.4 + 19 * u, 0.05 + u * 0.6, `sep${sf}${sx}`);
    }
  }
};
const easeOutQ = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- the cast ----------------
/** Goddard: dark suit, round glasses; the same card ages by expression (grey for 1945) */
const GODDARD: Outfit = { jacket: "#3a3a46", pants: "#2e2e3a", boots: "#1e1c22", hat: "hair", hair: "#4a3826", glasses: true, tie: "#5a2a30", skin: "#f2d9c4" };
const GODDARD_OLD: Outfit = { ...GODDARD, hair: "#8a8272", jacket: "#33333e" };
/** the Times editor: stout, pince-nez glasses, grey moustache, bow tie */
const EDITOR: Outfit = { jacket: "#262230", pants: "#26222a", boots: "#1a171c", bowtie: "#5a2a2e", hat: "cap", cap: "#8a8fa0", hair: "#9a9284", glasses: true, moustache: "#3a3430", build: "stout", skin: "#ecd4bc" };
/** the young German engineer: work cap, grey jacket */
const GERMAN: Outfit = { jacket: "#4a4a54", pants: "#3a3a40", boots: "#26242a", hat: "cap", cap: "#3a3a40", hair: "#3a3230", skin: "#ecd4bc" };
/** Esther at the launch: warm coat, bun */
const ESTHER: Outfit = { jacket: "#6a5a6e", pants: "#3a3a44", boots: "#2a2630", hat: "hair", hair: "#4a3826", hairdo: "bun", jarik: "#7a6a7a", jarikPlain: true, skin: "#f2d9c4" };

const C = {
  gd: { i: 3, o: GODDARD, okey: "gd" },
  gdOld: { i: 4, o: GODDARD_OLD, okey: "gdold" },
  ed: { i: 6, o: EDITOR, okey: "ed" },
  de: { i: 8, o: GERMAN, okey: "de" },
  est: { i: 10, o: ESTHER, okey: "est" },
  f1: { i: 12, o: crowdOut(1), okey: "folk1" },
  f2: { i: 13, o: crowdOut(2), okey: "folk2" },
} satisfies Record<string, Who>;

const winMidFx = () => at("lab", (WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, WIN.z + 0.35) as V3;

// ---------------- per-shot staging ----------------
/** everything with a face (and every lit prop card) in shot `id` at time t */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], f = Math.round(t * FPS);
  LNAME = s.light;
  findSun(cam, SUN);
  const night = s.light === "night";
  switch (id) {
    // ---- s1 the hook: Goddard at his desk by lamplight; the pinch of flash powder, the point at the moon ----
    case SH.hook: {
      const m = exprMorph(f, [[0, "neutral"], [SPARK - 4, "plotting", 8], [POINT - 2, "aha", 8]]);
      stand(out, cam, t, C.gd, GD, { mode: "sit", ...m, swaps: m.blinks,
        arm: f >= POINT - 4 ? "up" : "chest", armK: f >= POINT - 4 ? hit(f - (POINT - 4)) : 0.55 + 0.1 * Math.sin(t * 2.1), armRaw: true,
        look: f >= POINT - 6 ? 0.3 : -0.2, reach: f >= SPARK - 4 && f < POINT ? 0.55 : 0.1 });
      // the pinch of flash powder glitters on "parıltı"
      if (f >= SPARK - 2 && f < SPARK + 28) for (const k of [0, 1, 2]) {
        const ph = q(((t * 30 + k * 0.33) % 1), 60);
        out.fx.push({ key: `pin${ph}${k}`, cw: 200, ch: 200, draw: (pp) => fxSparkle(pp, ph * 7, "#fff0b8"), x: GD[0] + 0.3 + k * 0.06, y: 1.28 - k * 0.16, z: GD[2] + 0.3, w: 0.16, h: 0.16, mode: "add", tint: 1.4 * env(f, SPARK - 2, 30) });
      }
      break;
    }
    // ---- s2 the verdict: the editor reads the ruling and chops the air on "uçamaz" ----
    case SH.verdict: {
      const m = exprMorph(f, [[0, "stern"], [RAISE - 2, "yell", 10]]);
      stand(out, cam, t, C.ed, ED, { ...m, swaps: m.blinks, prop: "newspaper",
        reach: keys(f, [[0, 0.65], [RAISE, 0.85]]),
        arm: f >= CHOP - 6 ? "point" : "fold", armK: f >= CHOP - 6 ? hit(f - (CHOP - 6)) : 0.5,
        armRaw: true, lean: f >= CHOP - 4 ? hit(f - (CHOP - 4)) * -3 : 0 });
      // the paper stack on the desk shivers on the chop
      if (f >= CHOP - 2 && f < CHOP + 14) out.fx.push({ key: "chopline", cw: 300, ch: 120, draw: (p) => { const g = p.g; g.strokeStyle = "rgba(255,240,200,0.9)"; g.lineWidth = 7; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(30 + i * 90, 60 + i * 18); g.lineTo(120 + i * 90, 40 + i * 18); g.stroke(); } },
        x: ED[0] + 0.8, y: 1.05, z: ED[2] + 1.6, w: 0.7, h: 0.3, mode: "add", tint: 0.7 * env(f, CHOP - 2, 16) });
      break;
    }
    // ---- s3 the jab: smug; the temple tap on "unutmuş" ----
    case SH.jab: {
      const m = exprMorph(f, [[0, "smug_content"], [TAP - 2, "smirk", 8]]);
      stand(out, cam, t, C.ed, ED, { ...m, swaps: m.blinks,
        arm: f >= TAP - 5 ? "reach" : "hips", armK: f >= TAP - 5 ? hit(f - (TAP - 5)) : 0.5, armRaw: true, // the hand goes to the temple
        look: 0.15, tilt: keys(f, [[0, 2], [TAP - 2, -4]]) });
      break;
    }
    // ---- s4 the reply: he folds the paper down; the one-line answer; turns to the bench on "şakadır" ----
    case SH.reply: {
      const m = exprMorph(f, [[0, "unimpressed"], [FOLD - 2, "smile_closed", 10], [TURN - 2, "content", 10]]);
      stand(out, cam, t, C.gd, GD, { mode: "sit", ...m, swaps: m.blinks, prop: "newspaper",
        reach: keys(f, [[0, 0.7], [FOLD, 0.25]]),
        headTilt: keys(f, [[0, 0], [TURN - 2, -7]]), look: keys(f, [[0, -0.1], [TURN, 0.3]]) });
      break;
    }
    // ---- s5 the farm: the frame in the snow, the two of them by it ----
    case SH.farm: {
      profile(out, cam, t, C.gd, GD_FARM, 0, -1, { mode: "stand", scale: 1 });
      profile(out, cam, t, C.est, EST_FARM, 0, -1, { mode: "stand", scale: 0.96 });
      snowfall(out, t, 10);
      break;
    }
    // ---- s6 the launch: steam on the valve, the hop, the cabbages ----
    case SH.launch: {
      const lift = f >= LIFT0 - 2;
      profile(out, cam, t, C.gd, GD_FARM, 0, -1, { mode: "stand", scale: 1, blinks: lift ? [LIFT0] : undefined });
      profile(out, cam, t, C.est, EST_FARM, 0, -1, { mode: "stand", scale: 0.96 });
      if (f >= HISS - 2 && f < LIFT0 + 4) { // venting until the burn starts
        const age = clamp01((f - (HISS - 2)) / 18);
        cloud(out, NELL[0] + 0.2, 0.7 + age * 0.9, NELL[2] + 0.6, 0.9 + age * 2.0, 0.05 + age * 0.5, "hiss");
      }
      if (f >= LIFT0 && f < APEX - 2) { // the burn: the engine cuts at the apex, then Nell just falls
        const b = AT.nellBase(f);
        plume(out, cam, t, b[0], b[1] - 0.02, b[2], 1.2, 1.6, 1.0);
      }
      if (f >= LAND && f < LAND + 30) {
        const age = clamp01((f - LAND) / 30);
        cloud(out, CABBAGE[0] - 0.6, 0.5 + age * 0.5, CABBAGE[2] - 0.2, 1.6 + age * 2.6, 0.05 + age * 0.85, "landdust");
      }
      snowfall(out, t, 8);
      break;
    }
    // ---- s7 the silence: the floor prints other stories; pages fly ----
    case SH.silence: {
      for (const [si, sd] of STAFF.entries()) stand(out, cam, t, si % 2 ? C.f2 : C.f1, sd, { still: si >= 2, expr: "neutral", dark: si >= 2 ? 0.15 : 0 });
      for (const k of [0, 1, 2, 3]) { // loose pages tumble down between the lens and the desk
        const ph = (t * (0.30 + k * 0.06) + k * 0.27) % 1;
        out.fx.push({ key: `pagefly${k}${q(ph, 24)}`, cw: 300, ch: 380, draw: (p) => fxPage(p), x: at("news", -4.72 + k * 0.05, 0, 0)[0] + Math.sin(ph * 6.3 + k) * 0.04, y: 2.3 - ph * 2.0, z: at("news", 0, 0, 0.4 - ph * 0.9)[2], w: 0.26, h: 0.33, mode: "cut", rot: Math.sin(ph * 7 + k * 1.3) * 0.5 });
      }
      break;
    }
    // ---- s8 the reader: the young engineer in the lamplight ----
    case SH.reader: {
      const m = exprMorph(f, [[0, "neutral"], [PAGE8 - 4, "aha", 8]]);
      stand(out, cam, t, C.de, GD, { mode: "sit", ...m, swaps: m.blinks, prop: "scroll",
        reach: keys(f, [[0, 0.62], [PAGE8, 0.78], [PAGE8 + 14, 0.6]]), look: -0.15 });
      lampGlow(out, 0.9);
      break;
    }
    // ---- s9 the visitor: the V-2 climbs the night; the gyro glints ----
    case SH.visitor: {
      if (f >= IGN9 - 14) {
        const y = v2Y(f), v0 = SENTF(8) + 12;
        if (f < v0 + 6) { // ignition on the table: fire spills sideways off the slab
          const age = clamp01((f - (IGN9 - 14)) / 20);
          for (const sx of [-1, 1]) cloud(out, V2[0] + sx * (0.7 + 2.6 * age), 0.6 + age * 1.0, V2[2] + 0.7, 1.3 + 3.6 * age, 0.08 + age * 0.5, `v2i${sx}`, true);
          glow(out, cam, t, V2[0], 1.1, V2[2] + 0.7, 6 + 7 * age, 1.3 * (1 - age * 0.6));
        }
        plume(out, cam, t, V2[0], 0.4 + y, V2[2], 2.6, 6.4, 0.9);
        for (let h = 0; h <= 14; h += 5) if (y > h + 8.5) { // the trail hangs under the plume's tail, at the heights it has passed
          cloud(out, V2[0] + Math.sin(h * 2.1) * 0.5, h + 0.5, V2[2] + 0.5, 1.8 + (y - h) * 0.07, clamp01((y - h) / 30) * 0.8, `v2t${h}`);
        }
        if (f >= GLINT9 - 2 && f < GLINT9 + 26) {
          const ph = q(((t * 30) % 1), 60);
          out.fx.push({ key: `gyro${ph}`, cw: 200, ch: 200, draw: (p) => fxSparkle(p, ph * 7, "#dfe8ff"), x: V2[0] + 0.3, y: 0.45 + y + 7.2, z: V2[2] + 0.2, w: 1.6, h: 1.6, mode: "add", tint: 1.5 * env(f, GLINT9 - 2, 28) });
        }
      }
      break;
    }
    // ---- s10 the proof: the patent and the German plan side by side; glints walk the matching lines ----
    case SH.proof: {
      out.fx.push({ key: "patentcard", cw: 380, ch: 500, draw: (p) => fxPatent(p), x: at("lab", -1.5, 0.855, -1.95)[0], y: 0.855, z: at("lab", -1.5, 0.855, -1.95)[2], w: 0.5, h: 0.66, flat: true, rot: 0.09 });
      out.fx.push({ key: "plancard", cw: 380, ch: 500, draw: (p) => fxPlan(p), x: at("lab", -0.82, 0.855, -1.62)[0], y: 0.855, z: at("lab", -0.82, 0.855, -1.62)[2], w: 0.5, h: 0.66, flat: true, rot: -0.11 });
      for (const [gf, gx, gz] of [[G1, -1.45, -1.9], [G2, -0.95, -1.72], [G3, -0.6, -1.62]] as [number, number, number][]) {
        if (f >= gf - 2 && f < gf + 24) {
          const ph = q(((t * 30) % 1), 60);
          out.fx.push({ key: `pglint${gf}${ph}`, cw: 200, ch: 200, draw: (p) => fxSparkle(p, ph * 7, "#ffe9b0"), x: at("lab", gx, 0.86, gz)[0], y: 0.86, z: at("lab", gx, 0.86, gz)[2], w: 0.22, h: 0.22, mode: "add", tint: 1.5 * env(f, gf - 2, 26) });
        }
      }
      break;
    }
    // ---- s11 the ledger: grey day, the hand drops ----
    case SH.ledger: {
      const m = exprMorph(f, [[0, "sad"], [DROP - 2, "dead", 14]]);
      stand(out, cam, t, C.gdOld, GD, { mode: "sit", ...m, swaps: m.blinks, prop: null, arm: f < DROP - 4 ? "chest" : undefined, armK: f < DROP - 4 ? 0.6 - clamp01((DROP - 4 - f) / 20) * 0.5 : undefined, armRaw: true,
        reach: 0, look: -0.2, sy: 0.985 });
      break;
    }
    // ---- s12 the moon he never reached: the window, the closed ledger ----
    case SH.moon: {
      stand(out, cam, t, C.gdOld, GD, { mode: "sit", expr: "dead", still: true, noBlob: true, look: 0, sy: 0.97 });
      moonGlow(out);
      dustMotes(out, t, 6);
      break;
    }
    // ---- s13 apollo + s14 stages: ignition fills the pad with fire and steam, then the climb, the plume, the separations ----
    case SH.apollo:
    case SH.stages: {
      saturnFx(out, cam, t, f);
      break;
    }
    // ---- s15 sorry: the editor holds the little column; his head bows ----
    case SH.sorry: {
      const m = exprMorph(f, [[0, "awkward"], [BOW - 2, "sad", 12]]);
      stand(out, cam, t, C.ed, ED, { ...m, swaps: m.blinks, prop: "newspaper", reach: 0.08,
        headTilt: keys(f, [[0, 0], [BOW - 2, -9]]), look: -0.25, sy: 0.99 });
      break;
    }
    // ---- s16 nomoon: the column, CU; his eyes slide off it on "etmedi" ----
    case SH.nomoon: {
      const m = exprMorph(f, [[0, "worried"], [AWAY - 2, "unbothered", 8]]);
      stand(out, cam, t, C.ed, ED, { ...m, swaps: m.blinks, look: keys(f, [[0, -0.1], [AWAY, -0.35]]), headTilt: 3 });
      if (f < AWAY + 24) {
        const u = easeOutQ(clamp01((f - (SENTF(15) - 6)) / 9)); // rises from behind the desk into his hands on the line's first word
        out.fx.push({ key: `column${q(u, 20)}`, cw: 500, ch: 560, draw: (p) => fxColumn(p, 0.2), x: ED[0] + 0.12, y: 0.45 + u * 0.67, z: ED[2] + 0.5, w: 0.27, h: 0.3, mode: "cut", rot: -0.06 });
      }
      break;
    }
    // ---- s17 empty: the chair nobody sits in, the moon in the window ----
    case SH.empty: {
      moonGlow(out, 1.15);
      dustMotes(out, t, 9);
      break;
    }
  }
  // the newsroom staff keeps the floor alive in every news shot (background folk, idle)
  if (s.set === "news" && id !== SH.silence) {
    for (const [si, sd] of STAFF.entries()) {
      if (si < 2) continue;
      const far = si >= 3;
      stand(out, cam, t, si % 2 ? C.f2 : C.f1, sd, { still: far, expr: "neutral", dark: far ? 0.25 : 0.1, scale: 0.95 });
    }
  }
  // the desk lamp glows in every lit night lab shot
  if (s.set === "lab" && night && (id === SH.hook)) lampGlow(out, 1.0);
  return out;
};

/** a soft warm glow over the desk lamp (the practical) */
const lampGlow = (out: Stage, k: number) => {
  out.fx.push({ key: `lampglow${k}`, cw: 256, ch: 256, draw: (pp) => fxGlowCol(pp, "255,214,150", 0.6), x: LAMP[0], y: LAMP[1] + 0.35, z: LAMP[2], w: 1.7 * k, h: 1.7 * k, mode: "add", tint: 0.55 });
};
/** the painted moon in the lab window gets a soft halo in the night shots */
const moonGlow = (out: Stage, _k = 1) => {
  void _k; // the painted moon carries itself now; kept for call-site stability
};
/** slow dust motes drifting through the room */
const dustMotes = (out: Stage, t: number, n: number) => {
  for (let i = 0; i < n; i++) {
    const ph = (t * 0.1 + hh(i, 5)) % 1;
    out.fx.push({ key: `mote${i}${q(ph, 20)}`, cw: 120, ch: 120, draw: (p) => { const g = p.g; g.fillStyle = "rgba(255,240,210,0.8)"; g.beginPath(); g.arc(60, 60, 5, 0, 7); g.fill(); },
      x: WIN.x0 - 1 + hh(i, 1) * (WIN.x1 - WIN.x0 + 2), y: 0.6 + ph * 2.2, z: WIN.z + 1.2 + hh(i, 2) * 1.6, w: 0.05, h: 0.05, mode: "add", tint: 0.5 });
  }
};
/** snowfall across the farm shots */
const snowfall = (out: Stage, t: number, n: number) => {
  for (let i = 0; i < n; i++) {
    const ph = (t * (0.10 + hh(i, 3) * 0.05) + hh(i, 7)) % 1;
    out.fx.push({ key: `snow${i}${q(ph, 24)}`, cw: 300, ch: 520, draw: (p) => fxSnow(p, ph), x: at("farm", -14 + i * 2.6 + hh(i, 9) * 2, 0, 0)[0], y: 3.8 - ph * 3.4, z: at("farm", 0, 0, -2 + hh(i, 11) * 8)[2], w: 1.5, h: 2.4, mode: "soft", tint: 0.6 });
  }
};
export { FPS };
void NELL; void CABBAGE; void STAGE1; void STAGE2;
