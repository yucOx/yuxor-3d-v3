// Timeline of "The Moon Professor" (English version) (Goddard vs New York Times, ~66 s). Shots are anchored to WORDS of the narration
// (stories/goddard_en/voice/words.json): B(beat, word) finds a word inside one script line, so replacing words.json
// with the real TTS timings re-times the film. 17 sentences = 17 shots (Formula B: one sentence, one shot).
// Four sets: lab / news / farm (doubles as the night V-2 site) / pad. Colour script: the hook at night,
// warm newsroom days, a grey 1945, the 1969 launch golden, the last line back in the night lab with the moon.
import type { LightName } from "./lights";
import WORDS from "../../../stories/goddard_en/voice/words.json";
import { SENT_TIMES } from "./words";
import { V3, SetName, at, GD, GD_BENCH, ED, STAFF, LAMP, LEDGER, NELL, FRAME, CABBAGE, V2, SATURN, WIN, GANTRY } from "./layout";
export type { V3 } from "./layout";

export const FPS = 30;
export const D0 = 0;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;

// ---------------- words ----------------
type Word = { w: string; s: number; e: number; beat: number };
const words = WORDS as Word[];
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, "");
const find = (beat: number, text: string, k = 1) => {
  const n = norm(text);
  let c = 0;
  for (const w of words) if (w.beat === beat && norm(w.w) === n && ++c === k) return w;
  throw new Error(`story.ts: word "${text}" #${k} not in line ${beat} of words.json`);
};
/** frame where the k-th occurrence of `text` inside script line `beat` begins / ends */
export const B = (beat: number, text: string, k = 1) => Math.round(find(beat, text).s * FPS);
export const BE = (beat: number, text: string, k = 1) => Math.round(find(beat, text).e * FPS);
export const LEADF = 2;
const L = (beat: number, text: string, k = 1) => B(beat, text, k) - LEADF;
/** mouth opening 0..1 while line `beat` is being spoken (narrator voice-over; nobody mouths on screen) */
export const talkAt = (beat: number, f: number) => {
  void beat; void f; return 0;
};
/** frames where each word of line `beat` starts */
export const wordFrames = (beat: number) => words.filter((w) => w.beat === beat).map((w) => Math.round(w.s * FPS));
/** first frame of script line `beat` (language-neutral anchor for the cast code) */
export const SENTF = (beat: number) => wordFrames(beat)[0] ?? 0;
export const VOICE_END = Math.round(words[words.length - 1].e * FPS);
export const TOTAL = VOICE_END + 10;
/** sentence i starts at this frame (shot boundaries ride the sentences) */
export const sentStart = (i: number) => Math.max(0, Math.round(SENT_TIMES[i][0] * FPS) - 4);
export const sentEnd = (i: number) => Math.round(SENT_TIMES[i][1] * FPS);

// ---------------- story events (frames) ----------------
const DESKQ = 0.82; // the desk insert's focus height
// s1 the hook: he pinches the flash powder on "parıltı", points at the window moon on "görülsün"
export const SPARK = L(0, "flash"), POINT = L(0, "see");
// s2 the verdict: the editorial goes up on "başyazıyla", the chop lands on "uçamaz"
export const RAISE = L(1, "Times"), CHOP = L(1, "fly");
// s3 the jab: smug from "hançer", the temple tap on "unutmuş"
export const SMUG = L(2, "dagger"), TAP = L(2, "forgotten");
// s4 the reply: he folds the paper down on "cevabı", turns to the bench on "şakadır"
export const FOLD = L(3, "answer"), TURN = L(3, "pulls");
// s5 the farm: they settle by the frame on "tuttu"
export const ARRIVE = L(4, "farm");
// s6 the launch: steam on "oksijenle", liftoff on "yükseldi", apex on "metre", the landing thud on "düştü"
export const HISS = L(5, "pipe-sized"), LIFT0 = L(5, "flew"), APEX = B(5, "meters"), LAND = BE(5, "dropped");
// s7 the silence: pages fly from the first word on
export const PAGES0 = L(6, "single");
// s8 the reader: he turns the page on "okudu"
export const PAGE8 = L(7, "read");
// s9 the visitor: ignition on "V-2", the gyro glint on "jiroskopunu"
export const IGN9 = L(8, "V-2"), GLINT9 = L(8, "gyroscope");
// s10 the proof: glints on "yakıt", "jiroskop", "kanatçıklar"
export const G1 = L(9, "liquid"), G2 = L(9, "gyroscope"), G3 = L(9, "vanes");
// s11 the ledger: his hand drops on "yaş"
export const DROP = L(10, "age");
// s12 the moon he never saw by rocket: the window moon on "Ayı"
export const MOONW = L(11, "Moon");
// s13 the launch: ignition on "yardı"
export const IGN13 = L(12, "tore");
// s14 the stages: stage 1 falls on "kademeli", stage 2 on "jiroskoplu"
export const STAGE1 = L(13, "stages"), STAGE2 = L(13, "gyroscopic");
// s15 the correction: his head bows on "pişmanlık"
export const BOW = L(14, "regrets");
// s16 the deadpan: he looks away from the paper on "etmedi"
export const AWAY = L(15, "never");
// s17 the push in on the empty lab
export const PUSH = L(16, "late");

// ---------------- shots ----------------
export type Light = LightName;
export type ShotDef = { id: number; a: number; b: number; light: Light; tau: (t: number) => number; sunAz?: number; sunEl?: number; set: SetName };
const PLAN: [string, number, Light, SetName, { sunAz?: number; sunEl?: number }?][] = [
  ["hook", 0, "night", "lab"],
  ["verdict", sentStart(1), "day", "news", { sunAz: 145, sunEl: 38 }],
  ["jab", sentStart(2), "day", "news", { sunAz: 150, sunEl: 34 }],
  ["reply", sentStart(3), "day", "lab", { sunAz: 120, sunEl: 30 }],
  ["farm", sentStart(4), "day", "farm", { sunAz: 130, sunEl: 36 }],
  ["launch", sentStart(5), "day", "farm", { sunAz: 135, sunEl: 32 }],
  ["silence", sentStart(6), "day", "news", { sunAz: 145, sunEl: 36 }],
  ["reader", sentStart(7), "night", "lab"],
  ["visitor", sentStart(8), "night", "farm", { sunAz: 150, sunEl: 30 }],
  ["proof", sentStart(9), "day", "lab", { sunAz: 120, sunEl: 28 }],
  ["ledger", sentStart(10), "day", "lab", { sunAz: 100, sunEl: 18 }],
  ["moon", sentStart(11), "night", "lab", { sunAz: 140, sunEl: 35 }],
  ["apollo", sentStart(12), "golden", "pad", { sunAz: 10, sunEl: 6 }],
  ["stages", sentStart(13), "golden", "pad", { sunAz: 8, sunEl: 5 }],
  ["sorry", sentStart(14), "day", "news", { sunAz: 150, sunEl: 32 }],
  ["nomoon", sentStart(15), "day", "news", { sunAz: 150, sunEl: 30 }],
  ["empty", sentStart(16), "night", "lab"],
];
export const SH = Object.fromEntries(PLAN.map(([n], i) => [n, i + 1])) as Record<string, number>;
export const SHOTS: ShotDef[] = PLAN.map(([, a, light, set, sun], i) => ({ id: i + 1, a, b: i + 1 < PLAN.length ? PLAN[i + 1][1] : TOTAL, light, set, tau: (t: number) => t, ...(sun ?? {}) }));
export const FLASH_AT = TOTAL + 100, BLACK_AT = TOTAL + 100, BLACK_FULL = TOTAL + 120;
/** colour script: the 1969 launch lifts golden and stays; no flashbacks */
export const FLASHBACK: number[] = [], GOLD_FROM = SH.apollo;
/** hard cuts inside one set; every change of place is a 12 f cross dissolve */
export const NODIP = [SH.jab, SH.launch, SH.ledger, SH.stages, SH.nomoon];
export const XFADE: Record<number, number> = Object.fromEntries(SHOTS.filter((s) => s.id > 1 && !NODIP.includes(s.id)).map((s) => [s.id, 12]));
export const blackoutAt = (_f: number) => 0;
/** light pool per shot: world centre + radius (m) */
const poolOf = (id: number): [number, number, number, number] | undefined => {
  switch (id) {
    case SH.hook: return [LAMP[0], 1.35, LAMP[2], 2.6];
    case SH.reader: return [LAMP[0], 1.35, LAMP[2], 2.4];
    case SH.moon: return [at("lab", (WIN.x0 + WIN.x1) / 2, 1.9, WIN.z)[0], 1.9, at("lab", (WIN.x0 + WIN.x1) / 2, 1.9, WIN.z)[2], 3.0];
    case SH.empty: return [at("lab", (WIN.x0 + WIN.x1) / 2, 1.9, WIN.z)[0], 1.9, at("lab", (WIN.x0 + WIN.x1) / 2, 1.9, WIN.z)[2], 3.4];
    case SH.visitor: return [V2[0], 1.2, V2[2] + 1.5, 5.0]; // V2 is absolute already
    default: return undefined;
  }
};
export const POOL: Record<number, [number, number, number, number]> = Object.fromEntries(SHOTS.map((s) => [s.id, poolOf(s.id)]).filter(([, v]) => v));
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
const S0 = (n: string) => SHOTS[SH[n] - 1].a;
const S1 = (n: string) => SHOTS[SH[n] - 1].b;

// ---------------- rockets ----------------
/** Nell: on the frame until "yükseldi", up to the apex on "metre", down into the cabbages by "düştü", then it
 *  tips over on its side (85 deg over 12 f) with the dust. Flies from FRAME to CABBAGE. */
export const nellY = (f: number) => {
  if (f <= LIFT0) return 0.15;
  if (f < APEX) return 0.15 + 12.3 * easeOut((f - LIFT0) / (APEX - LIFT0));
  const u = clamp01((f - APEX) / (LAND - APEX));
  return 12.45 * (1 - u * u);
};
export const nellX = (f: number) => {
  if (f <= LIFT0) return 0;
  return (CABBAGE[0] - FRAME[0]) * clamp01((f - LIFT0) / (LAND - LIFT0));
};
export const nellZ = (f: number) => {
  if (f <= LIFT0) return 0;
  return (CABBAGE[2] - FRAME[2]) * clamp01((f - LIFT0) / (LAND - LIFT0));
};
/** tip-over after the landing: 85 deg over 12 f (acting rule), about the nose (which points up) */
export const nellTip = (f: number) => (f < LAND + 4 ? 0 : Math.min(1, (f - LAND - 4) / 12) * 85 * (Math.PI / 180) * 0.85);
/** the V-2: rises slowly through the night shot once "V-2" lands */
export const v2Y = (f: number) => {
  if (f <= V0) return 0;
  const u = clamp01((f - V0) / (S1("visitor") - V0));
  return 26 * u ** 1.6;
};
/** the V-2 leaves its table shortly after the shot opens (its name is the line's last word, too late to wait for) */
export const V0 = SENTF(8) + 12;
/** the Saturn V: quick off the pad, still climbing at the cut (70 m by the end of the stages shot) */
export const satY = (f: number) => {
  if (f <= IGN13) return 0;
  const u = clamp01((f - IGN13) / (S1("stages") - IGN13));
  return 70 * u ** 1.15;
};
/** metres from the stack's base up to the engines that burn: stage 1, stage 2 after "kademeli", stage 3 after "jiroskoplu" */
export const flameOff = (f: number) => (f >= STAGE1 + 6 ? 42 : 0) + (f >= STAGE2 + 6 ? 28 : 0);
/** stage separation offsets: stage 1 drops away from "kademeli", stage 2 from "jiroskoplu" */
export const s1Drop = (f: number) => {
  if (f <= STAGE1) return 0;
  const u = clamp01((f - STAGE1) / 40);
  return -(0.08 * u + 0.82 * u * u); // metres (the glb comes from Forma with units("cm")): pushed off, then it drops away from the stack
};
export const s2Drop = (f: number) => {
  if (f <= STAGE2) return 0;
  const u = clamp01((f - STAGE2) / 36);
  return -(0.06 * u + 0.58 * u * u);
};

// ---------------- marks ----------------
export const AT = {
  gd: GD,
  ed: ED,
  gdBench: GD_BENCH,
  nellBase: (f: number): V3 => [NELL[0] + nellX(f), NELL[1] + nellY(f), NELL[2] + nellZ(f)],
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixCam(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const R = (deg: number) => (deg * Math.PI) / 180;
type RK = { f: number; pos: V3; look: V3 | ((f: number) => V3); fov?: number; roll?: number; ease?: boolean };
type Rail = ((f: number) => Shot) & { ks: RK[] };
const rail = (ks: RK[]): Rail => {
  // a function look is sampled at its OWN key frame (frozen), so the spline stays stable while targets move
  const val = (k: RK): number[] => [...k.pos, ...(typeof k.look === "function" ? k.look(k.f) : k.look), k.fov ?? 40, k.roll ?? 0];
  const out = (v: number[]): Shot => ({ pos: v.slice(0, 3) as V3, look: v.slice(3, 6) as V3, fov: v[6], roll: v[7] });
  const fn = (f: number): Shot => {
    const n = ks.length; // read per call: the hold-and-glide pass below adds keys after the rail is built
    if (f <= ks[0].f || n === 1) return out(val(ks[0]));
    if (f >= ks[n - 1].f) return out(val(ks[n - 1]));
    let i = 0; while (f >= ks[i + 1].f) i++;
    const a = ks[i], b = ks[i + 1], h = b.f - a.f, u = (f - a.f) / h, va = val(a), vb = val(b);
    const tan = (j: number): number[] => { if (ks[j].ease) return val(ks[j]).map(() => 0); const p = ks[Math.max(0, j - 1)], q = ks[Math.min(n - 1, j + 1)], vp = val(p), vq = val(q); return vp.map((x, m) => (vq[m] - x) / (q.f - p.f)); };
    const ma = tan(i), mb = tan(i + 1), u2 = u * u, u3 = u2 * u;
    return out(va.map((x, m) => (2 * u3 - 3 * u2 + 1) * x + (u3 - 2 * u2 + u) * h * ma[m] + (-2 * u3 + 3 * u2) * vb[m] + (u3 - u2) * h * mb[m]));
  };
  fn.ks = ks;
  return fn;
};
const eye = (p: V3, h = 1.5): V3 => [p[0], p[1] + h, p[2]];
const lb = (p: V3, dy = 0, dz = 0): V3 => [p[0], p[1] + dy, p[2] + dz];

const winMid: V3 = at("lab", (WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, WIN.z + 0.1);
/** the pull-back lands here (1.9 s), on the line's "Ay'a" / "Moon" */
const REVEAL = 56;
/** where the painted moon sits on the night window card (sets.ts windowNight: 168,132 of 512 x 384) */
const MOON: V3 = at("lab", WIN.x0 + 0.328 * (WIN.x1 - WIN.x0), WIN.y1 - 0.344 * (WIN.y1 - WIN.y0), WIN.z + 0.1);
const satLook = (f: number, up: number): V3 => [SATURN[0], SATURN[1] + satY(f) + flameOff(f) * 0.85 + up, SATURN[2]] as V3; // follows the live stack
const nellHead = (f: number): V3 => [AT.nellBase(f)[0], AT.nellBase(f)[1] + 3.1, AT.nellBase(f)[2]];

const CAMS: Record<number, Key[]> = {
  // HOOK: the dark lab, the lamp pool, Goddard at the desk; he pinches the powder, points at the window moon
  [SH.hook]: [{ f: 0, s: rail([
    // frame 0 is the full moon in the window; the lens pulls back and the window becomes a window: the professor
    // sits at his desk under it, just as the line reaches "Ay'a" (the reveal lands on that word)
    { f: 0, pos: at("lab", -1.4, 1.9, -0.6), look: MOON, fov: 20, roll: R(-2) },
    { f: REVEAL, ease: true, pos: at("lab", -3.6, 1.72, 3.0), look: at("lab", 0.3, 1.55, -3.0), fov: 54, roll: R(-1) },
    { f: S1("hook"), pos: at("lab", -3.3, 1.68, 2.5), look: at("lab", 0.25, 1.55, -3.0), fov: 54, roll: R(0) },
  ]) }],
  // VERDICT: the editor's desk; the editorial goes up; the chop on "uçamaz"
  [SH.verdict]: [{ f: S0("verdict"), s: rail([
    { f: S0("verdict"), pos: at("news", 0.35, 1.5, 0.9), look: eye(ED, 1.5), fov: 44, roll: R(-2) },
    { f: RAISE + 4, ease: true, pos: at("news", 0.25, 1.55, 0.4), look: eye(ED, 1.52), fov: 42, roll: R(1) },
    { f: CHOP + 10, ease: true, pos: at("news", 0.15, 1.6, -0.3), look: eye(ED, 1.56), fov: 40, roll: R(-3) },
    { f: S1("verdict"), pos: at("news", 0.1, 1.62, -0.7), look: eye(ED, 1.58), fov: 39, roll: R(-4) },
  ]) }],
  // JAB: CU the editor; smug, then the temple tap
  [SH.jab]: [{ f: S0("jab"), s: rail([
    { f: S0("jab"), pos: at("news", 0.55, 1.55, -0.9), look: eye(ED, 1.52), fov: 36, roll: R(2) },
    { f: TAP + 6, ease: true, pos: at("news", 0.45, 1.58, -1.3), look: eye(ED, 1.55), fov: 34, roll: R(-2) },
    { f: S1("jab"), pos: at("news", 0.4, 1.6, -1.5), look: eye(ED, 1.56), fov: 33, roll: R(-3) },
  ]) }],
  // REPLY: Goddard folds the paper down, turns to the bench
  [SH.reply]: [{ f: S0("reply"), s: rail([
    { f: S0("reply"), pos: at("lab", 0.7, 1.55, 1.5), look: lb(GD, 1.4), fov: 40, roll: R(2) },
    { f: FOLD + 6, ease: true, pos: at("lab", 0.4, 1.5, 0.9), look: lb(GD, 1.4), fov: 38, roll: R(-1) },
    { f: S1("reply"), pos: at("lab", 0.05, 1.5, 0.3), look: lb(GD, 1.42), fov: 37, roll: R(-3) },
  ]) }],
  // FARM: wide reveal, the frame, two figures in the snow
  [SH.farm]: [{ f: S0("farm"), s: rail([
    { f: S0("farm"), pos: at("farm", 15, 5, 13), look: at("farm", -0.8, 2.0, -2.3), fov: 44, roll: R(2) },
    { f: ARRIVE + 8, ease: true, pos: at("farm", 11.5, 3.9, 11.8), look: at("farm", -1.2, 1.8, -3.6), fov: 43, roll: R(-1) },
    { f: S1("farm"), pos: at("farm", 9, 3.2, 11), look: at("farm", -1.6, 1.7, -4.7), fov: 42, roll: R(-2) },
  ]) }],
  // LAUNCH: A: low hero angle, Nell climbs out of the top; CUT; B: the wide that holds the whole fall and the landing
  [SH.launch]: (() => {
    const a = S0("launch"), b = S1("launch");
    const cutF = Math.min(b - 50, LIFT0 + Math.round((APEX - LIFT0) * 0.3) + 4);
    return [
      { f: a, s: rail([
        { f: a, pos: at("farm", -6.0, 1.35, 4.2), look: at("farm", 0, 2.3, -6), fov: 46, roll: R(-2) },
        { f: Math.max(a + 14, Math.min(HISS, cutF - 20)), ease: true, pos: at("farm", -5.6, 1.4, 3.9), look: at("farm", 0, 2.6, -6), fov: 45, roll: R(-1) },
        { f: cutF, ease: true, pos: at("farm", -5.2, 1.5, 3.4), look: at("farm", 0, 3.6, -6), fov: 45, roll: R(1) },
      ]) },
      { f: cutF, cut: true, s: rail([
        { f: cutF, pos: at("farm", -6, 2.6, 16), look: at("farm", 4.7, 4.6, -0.9), fov: 54, roll: R(1) },
        { f: LAND + 4, ease: true, pos: at("farm", -5.8, 2.5, 15.6), look: at("farm", 5.4, 2.0, -0.2), fov: 50, roll: R(2) },
        { f: b, pos: at("farm", -5.6, 2.4, 15.2), look: at("farm", 5.6, 0.9, 0.4), fov: 48, roll: R(3) },
      ]) },
    ];
  })(),
  // SILENCE: the floor keeps typing other stories; pages come down in front of the lens
  [SH.silence]: [{ f: S0("silence"), s: rail([
    { f: S0("silence"), pos: at("news", -3.2, 1.65, 3.1), look: at("news", -4.2, 1.1, -0.9), fov: 46, roll: R(2) },
    { f: PAGES0 + 22, ease: true, pos: at("news", -3.95, 1.5, 1.85), look: at("news", -4.3, 1.05, -0.9), fov: 42, roll: R(-1) },
    { f: S1("silence"), pos: at("news", -4.0, 1.48, 1.7), look: at("news", -4.3, 1.05, -0.9), fov: 42, roll: R(-2) },
  ]) }],
  // READER: the lamp pool, the young engineer at Goddard's own desk
  [SH.reader]: [{ f: S0("reader"), s: rail([
    { f: S0("reader"), pos: at("lab", 1.5, 1.5, 1.3), look: lb(GD, 1.35), fov: 40, roll: R(-2) },
    { f: PAGE8 + 8, ease: true, pos: at("lab", 0.9, 1.55, 0.6), look: lb(GD, 1.38), fov: 38, roll: R(1) },
    { f: S1("reader"), pos: at("lab", 0.55, 1.55, 0.2), look: lb(GD, 1.4), fov: 37, roll: R(2) },
  ]) }],
  // VISITOR: the dark field; the whole V-2 stands on its table, then climbs out of the top, the glint on its gyro
  [SH.visitor]: (() => {
    const a = S0("visitor"), b = S1("visitor"), t = (k: number) => Math.round(a + (b - a) * k);
    return [{ f: a, s: rail([
      { f: a, pos: at("farm", -14.5, 1.6, 15.5), look: () => [V2[0] - 0.2, 7.0 + v2Y(a) * 0.85, V2[2]] as V3, fov: 46, roll: R(-2) },
      { f: t(0.5), ease: true, pos: at("farm", -14.2, 1.7, 14.9), look: () => [V2[0] - 0.2, 7.0 + v2Y(t(0.5)) * 0.85, V2[2]] as V3, fov: 45, roll: R(1) },
      { f: b, pos: at("farm", -13.9, 1.9, 14.3), look: () => [V2[0] - 0.2, 7.0 + v2Y(b - 1) * 0.85, V2[2]] as V3, fov: 44, roll: R(-2) },
    ]) }];
  })(),
  // PROOF: insert over the desk, the patent and the plan side by side, glints walking the matching lines
  [SH.proof]: [{ f: S0("proof"), s: rail([
    // one continuous push: from the whole desk corner down onto the two documents (twice the scale over the shot)
    { f: S0("proof"), pos: at("lab", 1.35, 2.65, 1.35), look: at("lab", -1.1, DESKQ, -1.75), fov: 38, roll: R(-2) },
    { f: G1 + 10, pos: at("lab", 0.7, 2.3, 0.5), look: at("lab", -1.12, DESKQ, -1.78), fov: 37, roll: R(0) },
    { f: S1("proof"), pos: at("lab", 0.1, 2.08, -0.3), look: at("lab", -1.15, DESKQ, -1.8), fov: 36, roll: R(2) },
  ]) }],
  // LEDGER: CU Goddard, grey day; his hand drops from the ledger
  [SH.ledger]: [{ f: S0("ledger"), s: rail([
    { f: S0("ledger"), pos: at("lab", 0.5, 1.5, 0.7), look: lb(GD, 1.38), fov: 36, roll: R(-2) },
    { f: DROP + 8, ease: true, pos: at("lab", 0.3, 1.45, 0.2), look: lb(GD, 1.34), fov: 35, roll: R(1) },
    { f: S1("ledger"), pos: at("lab", 0.2, 1.42, -0.2), look: lb(GD, 1.32), fov: 34, roll: R(2) },
  ]) }],
  // MOON: from the closed ledger up to the window; the moon he never reached
  [SH.moon]: [
    { f: S0("moon"), s: rail([
      { f: S0("moon"), pos: at("lab", 0.2, 1.42, -0.2), look: lb(GD, 1.32), fov: 34, roll: R(2) },
      { f: Math.max(S0("moon") + 2, MOONW - 4), ease: true, pos: at("lab", 0.2, 1.42, -0.25), look: lb(GD, 1.32), fov: 34, roll: R(2) },
    ]) },
    { f: MOONW + 2, cut: true, s: rail([
      { f: MOONW + 2, pos: at("lab", 3.0, 1.75, 2.2), look: winMid, fov: 44, roll: R(1) },
      { f: S1("moon"), pos: at("lab", 2.6, 1.72, 1.8), look: winMid, fov: 43, roll: R(2) },
    ]) },
  ],
  // APOLLO: the marsh wide; ignition on "yardı"; the lens leans back as the column rises
  [SH.apollo]: [{ f: S0("apollo"), s: rail([
    { f: S0("apollo"), pos: at("pad", -78, 9, 112), look: () => satLook(S0("apollo"), 58), fov: 50, roll: R(-2) },
    { f: IGN13 - 4, ease: true, pos: at("pad", -66, 8, 96), look: () => satLook(IGN13 - 4, 46), fov: 50, roll: R(-1) },
    { f: S1("apollo"), pos: at("pad", -60, 7.5, 88), look: () => satLook(S1("apollo") - 1, 40), fov: 50, roll: R(1) },
  ]) }],
  // STAGES: closer, low; stages peel away as the climb steepens
  [SH.stages]: [{ f: S0("stages"), s: rail([
    { f: S0("stages"), pos: at("pad", 74, 6, 86), look: () => satLook(S0("stages"), 16), fov: 46, roll: R(2) },
    { f: STAGE2 + 12, ease: true, pos: at("pad", 69, 6.6, 80), look: () => satLook(STAGE2 + 12, 20), fov: 46, roll: R(-1) },
    { f: S1("stages"), pos: at("pad", 66, 7, 78), look: () => satLook(S1("stages") - 1, 24), fov: 46, roll: R(2) },
  ]) }],
  // SORRY: the editor holds the little correction, his head bows on "pişmanlık"
  [SH.sorry]: [{ f: S0("sorry"), s: rail([
    { f: S0("sorry"), pos: at("news", 0.3, 1.5, 0.4), look: eye(ED, 1.5), fov: 38, roll: R(1) },
    { f: BOW + 8, ease: true, pos: at("news", 0.2, 1.45, -0.4), look: () => [ED[0], ED[1] + 1.15, ED[2]] as V3, fov: 36, roll: R(-2) },
    { f: S1("sorry"), pos: at("news", 0.15, 1.42, -0.9), look: () => [ED[0], ED[1] + 1.1, ED[2]] as V3, fov: 35, roll: R(-3) },
  ]) }],
  // NOMOON: CU the tiny correction card; his eyes slide off it
  [SH.nomoon]: [{ f: S0("nomoon"), s: rail([
    { f: S0("nomoon"), pos: at("news", 0.4, 1.62, -0.9), look: () => [ED[0], ED[1] + 1.42, ED[2]] as V3, fov: 34, roll: R(2) },
    { f: AWAY + 6, ease: true, pos: at("news", 0.3, 1.64, -1.3), look: () => [ED[0], ED[1] + 1.45, ED[2]] as V3, fov: 33, roll: R(-1) },
    { f: S1("nomoon"), pos: at("news", 0.25, 1.66, -1.6), look: () => [ED[0], ED[1] + 1.47, ED[2]] as V3, fov: 32, roll: R(-2) },
  ]) }],
  // EMPTY: the lab at night, the chair empty, dust, the moon in the window; slow push
  [SH.empty]: [{ f: S0("empty"), s: rail([
    { f: S0("empty"), pos: at("lab", 4.0, 1.7, 3.2), look: winMid, fov: 46, roll: R(-2) },
    { f: PUSH + 12, ease: true, pos: at("lab", 3.2, 1.68, 2.5), look: winMid, fov: 44, roll: R(-1) },
    { f: S1("empty"), pos: at("lab", 2.4, 1.66, 1.8), look: winMid, fov: 42, roll: R(1) },
  ]) }],
};
// more lens travel on the dialogue shots: the reference keeps the lens moving on most frames. (1) every later key of
// these rails stands `k` times further from the shot's first lens position (the look targets stay on the subject);
// (2) hold-and-glide: wherever two keys are more than 56 f apart, the framing creeps in 3 % until 26 f before the
// next key, then a 26 f glide lands on that key's word. The first key is never duplicated.
for (const [n, k] of [["verdict", 1.5], ["jab", 1.2], ["reply", 1.5], ["farm", 1.3], ["reader", 1.5], ["ledger", 1.4], ["apollo", 1.3], ["sorry", 1.5], ["nomoon", 1.5], ["empty", 1.4]] as [string, number][]) {
  const ks = (CAMS[SH[n]][0].s as Rail).ks, p0 = ks[0].pos;
  const out: RK[] = [];
  for (let i = 0; i < ks.length; i++) {
    const key = { ...ks[i], pos: i ? (ks[i].pos.map((v, j) => p0[j] + (v - p0[j]) * k) as V3) : ks[i].pos };
    out.push(key);
    if (i + 1 < ks.length && ks[i + 1].f - ks[i].f > 56) { // the hold creeps in 3 % (nobody is ever frozen)
      const lk = ks[i].look, l = typeof lk === "function" ? lk(ks[i].f) : lk;
      const gap = ks[i + 1].f - ks[i].f - 26, hl = Math.hypot(l[0] - key.pos[0], l[2] - key.pos[2]) || 1;
      const side = 0.38 * Math.min(1, gap / 130);           // metres of sideways truck over the hold
      const creep = key.pos.map((v, j) => l[j] + (v - l[j]) * (1 - 0.03 * Math.min(1, gap / 90)));
      out.push({ ...key, f: ks[i + 1].f - 26, ease: true, pos: [creep[0] + ((l[2] - key.pos[2]) / hl) * side, creep[1], creep[2] - ((l[0] - key.pos[0]) / hl) * side] as V3 });
    }
  }
  ks.splice(0, ks.length, ...out);
}
const KICKS: number[] = [CHOP, TAP, LIFT0, LAND, IGN9, G3, DROP, IGN13, STAGE1, BOW, VOICE_END - 6];

export const kickAt = (t: number) => {
  let a = 0;
  for (const f0 of KICKS) {
    const n = Math.floor(t * FPS - f0 + 1e-6);
    if (n >= 0 && n < 7) a += 0.9 * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const Ln = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * Ln * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
const T = (f: number) => f / FPS;
/** radial zoom blur: the launch hop's liftoff and the Saturn ignition */
export const zoomBlurAt = (f: number) => {
  const bell = (a: number, b: number, k: number) => (f > a && f < b ? k * Math.sin((Math.PI * (f - a)) / (b - a)) : 0);
  return bell(LIFT0 - 2, LIFT0 + 10, 0.05) + bell(IGN13 - 2, IGN13 + 12, 0.06);
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { f: 0, cInf: 3, focus: () => MOON },
  { f: REVEAL - 30, dur: 24, cInf: 8, focus: () => lb(GD, 1.4) },
  { f: SPARK, dur: 8, cInf: 11, focus: () => lb(GD, 1.45) },
  { f: S0("verdict"), cInf: 10, focus: () => eye(ED, 1.5) },
  { f: CHOP - 4, dur: 8, cInf: 12, focus: () => eye(ED, 1.55) },
  { f: S0("jab"), cInf: 12, focus: () => eye(ED, 1.53) },
  { f: S0("reply"), cInf: 10, focus: () => lb(GD, 1.4) },
  { f: S0("farm"), cInf: 0 },
  { f: HISS, dur: 8, cInf: 6, focus: () => at("farm", 0, 2.0, -6) },
  { f: LIFT0, dur: 6, cInf: 3 },
  { f: LAND - 2, dur: 8, cInf: 5, focus: () => [CABBAGE[0], 0.6, CABBAGE[2]] as V3 },
  { f: S0("silence"), cInf: 9, focus: () => [STAFF[0][0], 1.3, STAFF[0][2]] as V3 },
  { f: S0("reader"), cInf: 11, focus: () => lb(GD, 1.35) },
  { f: S0("visitor"), cInf: 5 },
  { f: IGN9, dur: 8, cInf: 7, focus: () => [V2[0], 3.4, V2[2]] as V3 },
  { f: GLINT9, dur: 8, cInf: 9, focus: () => [V2[0], 5.4, V2[2]] as V3 },
  { f: S0("proof"), cInf: 12, focus: () => at("lab", -0.75, DESKQ, -1.75) },
  { f: S0("ledger"), cInf: 12, focus: () => lb(GD, 1.38) },
  { f: S0("moon"), cInf: 12, focus: () => lb(GD, 1.32) },
  { f: MOONW + 2, dur: 6, cInf: 9, focus: () => winMid },
  { f: S0("apollo"), cInf: 0 },
  { f: IGN13, dur: 8, cInf: 4 },
  { f: S0("stages"), cInf: 2 },
  { f: S0("sorry"), cInf: 11, focus: () => [ED[0], ED[1] + 1.4, ED[2]] as V3 },
  { f: S0("nomoon"), cInf: 12, focus: () => [ED[0], ED[1] + 1.42, ED[2]] as V3 },
  { f: S0("empty"), cInf: 8, focus: () => winMid },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
/** kept for the speed checker (no moving rides in this film) */
export const rideOf = (_id: number, _f: number) => 0;
void GD_BENCH; void GANTRY; void lb; void BE; void sentEnd; void easeOut; void D0;
