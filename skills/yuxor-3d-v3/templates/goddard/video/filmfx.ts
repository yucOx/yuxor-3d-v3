// The cast outfits and the drawn effect cards of "Bilim Güldü, O Mikropları İçti".
// Outfits follow the toon.ts Outfit type (bald by default; the leads get period hair, the doctors get stethoscopes).
// Effect cards are raw-canvas drawings in the film's ink style (#241726 outlines): the microbe character, the monitor's
// two-step proof, the falling paper, the medal, the stamp, the poster, the piglets, the earth insert.
import { Pen, Outfit, INK, fxPuff } from "./toon";

// ---------------- helpers ----------------
export const q = (v: number, n = 120) => Math.round(v * n) / n;
export const addV = (a: [number, number, number], b: [number, number, number]): [number, number, number] => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const ease = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

// ---------------- outfits ----------------
/** Barry Marshall, 32: white lab coat over a shirt and tie, dark trousers, brown hair, a light moustache */
export const MARSHALL: Outfit = { jacket: "#e9e6da", pants: "#3c4250", boots: "#2a2426", shirtBatik: "#d8d4c4", tie: "#7a2a30", hat: "hair", hair: "#6a4a2e", moustache: "#5a3e26", skin: "#fbe6d2" };
/** Robin Warren, the older pathologist: tweed jacket, grey hair, round glasses, no tie at the bench */
export const WARREN: Outfit = { jacket: "#8a7458", pants: "#4a4438", boots: "#332c26", hat: "hair", hair: "#b8b2a4", glasses: true, skin: "#f2d9c4" };
/** the conference chairman: tweed + bow tie, stout, moustache, glasses */
export const JURI_OUT: Outfit = { jacket: "#6a5640", pants: "#3e3630", boots: "#2a2420", bowtie: "#5a2a2e", hat: "hair", hair: "#9a9284", glasses: true, moustache: "#8a8272", build: "stout", skin: "#ecd4bc" };
/** the endoscopist: green scrubs and a cap, stethoscope */
export const DOC_OUT: Outfit = { jacket: "#5a8a6a", pants: "#4a7a5e", boots: "#e8e6da", cap: "#4a7a5e", hat: "cap", stetho: true, skin: "#f2d9c4" };
/** a surgeon: pale scrubs, a cap, a mask pulled down under the chin (beard) */
export const SURGEON_OUT: Outfit = { jacket: "#c8cec6", pants: "#aab2a8", boots: "#e8e6da", cap: "#7a9a8a", hat: "cap", beard: "#8a8272", skin: "#ecd4bc" };
/** hall crowd: muted 1980s conference suits; v varies jacket/hair */
export const crowdOut = (v: number): Outfit => {
  const j = ["#4a5a6a", "#6a4a4a", "#5a6a4a", "#5a4a6a", "#6a5a3a", "#3e4a56"][v % 6];
  const h = ["#4a382a", "#2e2a26", "#8a7a5a", "#6a4a2e", "#b8b2a4", "#3a3230"][v % 6];
  const woman = v % 3 === 2;
  return { jacket: j, pants: "#3a3f4a", dress: woman ? j : undefined, boots: "#2a2622", hat: "hair", hair: h, hairdo: woman ? "bun" : undefined,
    glasses: v % 4 === 1, skin: ["#fbe6d2", "#f2d9c4", "#e2c2a2"][v % 3] };
};
/** Stockholm audience + the two laureates in formal black with white ties */
export const FORMAL_M: Outfit = { jacket: "#26222a", pants: "#26222a", boots: "#1a171c", bowtie: "#f2efe6", hat: "hair", hair: "#6a4a2e", moustache: "#5a3e26", skin: "#fbe6d2" };
export const FORMAL_W: Outfit = { jacket: "#26222a", pants: "#26222a", boots: "#1a171c", bowtie: "#f2efe6", hat: "hair", hair: "#b8b2a4", glasses: true, skin: "#f2d9c4" };
export const AUD_OUT: Outfit = { jacket: "#2e2a34", pants: "#26222a", boots: "#1a171c", hat: "hair", hair: "#3a3230", skin: "#d8c0a8" };

// ---------------- fx cards ----------------
const inkLine = (g: CanvasRenderingContext2D, col = INK, w = 5) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; };

/** THE MICROBE: a corkscrew with eyes — the film's little villain; hat = it tips a brim at the end */
export const fxSpiral = (p: Pen, t: number, hat = false, grin = false) => {
  const g = p.g, cx = 110, cy = 110;
  const wob = Math.sin(t * 6.3) * 4;
  g.save(); g.translate(cx, cy); g.rotate(0.35 + wob * 0.01);
  // body: a fat spring of 3.5 turns
  inkLine(g, INK, 11);
  g.strokeStyle = "#3f8a4e"; g.lineWidth = 17;
  g.beginPath();
  for (let i = 0; i <= 60; i++) { const u = i / 60, y = -66 + 132 * u, x = Math.sin(u * Math.PI * 6.5) * (26 - 6 * u); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
  g.stroke();
  inkLine(g, INK, 4.5); g.beginPath();
  for (let i = 0; i <= 60; i++) { const u = i / 60, y = -66 + 132 * u, x = Math.sin(u * Math.PI * 6.5) * (26 - 6 * u); if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
  g.stroke();
  // end hooks
  g.beginPath(); g.arc(Math.sin(0) * 26, -66, 9, 0, 7); g.fillStyle = "#3f8a4e"; g.fill();
  // face at the top end
  g.fillStyle = "#f6f2e4"; g.beginPath(); g.arc(-8 + wob, -70, 8, 0, 7); g.arc(10 + wob, -70, 8, 0, 7); g.fill();
  inkLine(g, INK, 3); g.beginPath(); g.arc(-8 + wob, -70, 8, 0, 7); g.stroke(); g.beginPath(); g.arc(10 + wob, -70, 8, 0, 7); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(-6 + wob * 1.3, -69, 3.2, 0, 7); g.arc(12 + wob * 1.3, -69, 3.2, 0, 7); g.fill();
  if (grin) { inkLine(g, INK, 3); g.beginPath(); g.arc(1 + wob, -58, 7, 0.2, Math.PI - 0.2); g.stroke(); }
  if (hat) { // the little brim hat, tipped
    g.save(); g.translate(2 + wob, -82); g.rotate(-0.3);
    g.fillStyle = "#8a6a2e"; g.fillRect(-16, -10, 32, 10);
    g.fillRect(-11, -22, 22, 12);
    inkLine(g, INK, 3); g.strokeRect(-16, -10, 32, 10); g.strokeRect(-11, -22, 22, 12);
    g.restore();
  }
  g.restore();
};

/** the stink wave: three wobbling squiggles drifting up */
export const fxStink = (p: Pen, ph: number) => {
  const g = p.g;
  g.globalAlpha = Math.max(0, 1 - ph) * 0.9;
  for (const [sx, h2, w] of [[70, 200, 26], [150, 240, 34], [230, 190, 22]] as [number, number, number][]) {
    inkLine(g, "#6a8a5a", w * 0.28);
    g.beginPath();
    const y0 = 240 - ph * 120;
    for (let i = 0; i <= 30; i++) { const u = i / 30, y = y0 - h2 * u, px = sx + Math.sin(u * 9 + ph * 10) * w * (0.3 + 0.7 * u); if (i === 0) g.moveTo(px, y); else g.lineTo(px, y); }
    g.stroke();
  }
  g.globalAlpha = 1;
};

/** the monitor: mode "idle" (dim sweep) / "clean" (a pale empty stomach) / "reveal" (red blotches + microbes) */
export const fxMonitor = (p: Pen, mode: "idle" | "clean" | "reveal", t: number) => {
  const g = p.g;
  g.fillStyle = "#141a20"; g.fillRect(0, 0, 420, 320);
  g.strokeStyle = "#2a343e"; g.lineWidth = 10; g.strokeRect(5, 5, 410, 310);
  const cx = 210, cy = 158, R2 = 118;
  // scope circle
  g.fillStyle = mode === "idle" ? "#1c2630" : "#2a3a34"; g.beginPath(); g.arc(cx, cy, R2, 0, 7); g.fill();
  inkLine(g, "#48586a", 6); g.beginPath(); g.arc(cx, cy, R2, 0, 7); g.stroke();
  if (mode === "idle") { const a = t * 1.4 % (Math.PI * 2);
    g.strokeStyle = "rgba(120,200,170,0.35)"; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R2 * 0.94, cy + Math.sin(a) * R2 * 0.94); g.stroke(); }
  if (mode === "clean" || mode === "reveal") {
    // the stomach outline
    inkLine(g, mode === "reveal" ? "#e2a08a" : "#9ac2ae", 7);
    g.beginPath();
    g.moveTo(cx - 62, cy - 46);
    g.bezierCurveTo(cx - 96, cy - 8, cx - 60, cy + 62, cx + 8, cy + 58);
    g.bezierCurveTo(cx + 62, cy + 55, cx + 84, cy + 12, cx + 58, cy - 20);
    g.bezierCurveTo(cx + 44, cy - 40, cx + 52, cy - 58, cx + 34, cy - 64);
    g.bezierCurveTo(cx + 8, cy - 72, cx - 30, cy - 66, cx - 62, cy - 46);
    g.stroke();
    if (mode === "reveal") {
      for (const [x, y, r] of [[cx - 40, cy + 8, 20], [cx + 16, cy + 26, 24], [cx + 30, cy - 26, 16]] as [number, number, number][]) {
        g.fillStyle = "rgba(200,80,60,0.4)"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
      for (const [x, y] of [[cx - 36, cy + 6], [cx + 14, cy + 24], [cx + 28, cy - 22]] as [number, number][]) {
        g.save(); g.translate(x, y); g.scale(0.42, 0.42); fxSpiral(p, t + x); g.restore();
      }
    }
  }
};

/** the drawn earth: tiny people on the rim, spirals over about half of them */
export const fxEarth = (p: Pen, t: number) => {
  const g = p.g, cx = 300, cy = 240, R2 = 190;
  g.fillStyle = "#4a7ab8"; g.beginPath(); g.arc(cx, cy, R2, 0, 7); g.fill();
  inkLine(g, INK, 9); g.beginPath(); g.arc(cx, cy, R2, 0, 7); g.stroke();
  g.fillStyle = "#6a9a5a";
  for (const [dx, dy, r, rot] of [[-80, -90, 62, 0.4], [40, -30, 78, -0.3], [-30, 60, 54, 0.2], [110, 60, 44, 0.5]] as [number, number, number, number][]) {
    g.save(); g.translate(cx + dx, cy + dy); g.rotate(rot);
    g.beginPath(); g.ellipse(0, 0, r, r * 0.72, 0, 0, 7); g.fill(); g.restore();
  }
  // the little people standing on the lower rim, every other one carrying the microbe
  for (let i = 0; i < 8; i++) {
    const a = Math.PI * (0.18 + (i / 7) * 0.64), x = cx + Math.cos(a) * R2 * 0.98, y = cy + Math.sin(a) * R2 * 0.98;
    const bob = Math.sin(t * 2.2 + i) * 3;
    g.save(); g.translate(x, y - 26 + bob); g.rotate(a - Math.PI / 2);
    inkLine(g, INK, 5);
    g.fillStyle = "#3a3230"; g.beginPath(); g.arc(0, -26, 9, 0, 7); g.fill();
    g.fillStyle = ["#4a5a6a", "#6a4a4a", "#5a6a4a"][i % 3]; g.fillRect(-8, -18, 16, 22);
    g.strokeStyle = INK; g.strokeRect(-8, -18, 16, 22);
    if (i % 2 === 0) { g.save(); g.translate(0, -44); g.scale(0.3, 0.3); fxSpiral(p, t + i * 1.3); g.restore(); }
    g.restore();
  }
};

/** the rejected submission: scribble lines and a fat red cross, falling with `ph` (0..1) */
export const fxPaper = (p: Pen, ph: number) => {
  const g = p.g;
  g.save(); g.translate(130, 90); g.rotate(-0.15 + ph * 0.8);
  g.fillStyle = "#f2ecd8"; g.fillRect(-95, -125, 190, 250);
  inkLine(g, INK, 4); g.strokeRect(-95, -125, 190, 250);
  g.strokeStyle = "rgba(90,90,110,0.6)"; g.lineWidth = 4;
  for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(-76, -96 + k * 24); g.lineTo(76 - (k % 3) * 26, -96 + k * 24); g.stroke(); }
  inkLine(g, "#a83232", 13);
  g.beginPath(); g.moveTo(-62, -60); g.lineTo(62, 66); g.stroke();
  g.beginPath(); g.moveTo(62, -60); g.lineTo(-62, 66); g.stroke();
  g.restore();
};

/** the Nobel medal on its ribbon, descending with ph (0..1), a sparkle when it lands */
export const fxMedal = (p: Pen, ph: number) => {
  const g = p.g;
  const y = -220 + 250 * ease(ph);
  g.save(); g.translate(130, 130 + y);
  // ribbon
  g.fillStyle = "#3a5a9a"; g.beginPath(); g.moveTo(-26, -190); g.lineTo(26, -190); g.lineTo(18, -6); g.lineTo(-18, -6); g.closePath(); g.fill();
  inkLine(g, INK, 4); g.beginPath(); g.moveTo(-26, -190); g.lineTo(26, -190); g.lineTo(18, -6); g.lineTo(-18, -6); g.closePath(); g.stroke();
  // the medal
  g.fillStyle = "#d8b24a"; g.beginPath(); g.arc(0, 26, 44, 0, 7); g.fill();
  inkLine(g, "#8a6a1e", 6); g.beginPath(); g.arc(0, 26, 44, 0, 7); g.stroke();
  g.fillStyle = "#f2dc8a";
  for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * (Math.PI * 4 / 5);
    const px = Math.cos(a) * 24, py = 26 + Math.sin(a) * 24, a2 = a + Math.PI * 4 / 10;
    g.beginPath(); g.moveTo(px, py); g.lineTo(Math.cos(a2) * 10, 26 + Math.sin(a2) * 10); g.lineTo(Math.cos(a - Math.PI * 4 / 10) * 10, 26 + Math.sin(a - Math.PI * 4 / 10) * 10); g.closePath(); g.fill(); }
  g.restore();
};

/** the rubber stamp: it presses on ph (0..1); after the hit a red star burst stays */
export const fxStamp = (p: Pen, ph: number) => {
  const g = p.g;
  const press = ph < 0.45 ? ease(ph / 0.45) : 1 - ease(Math.min(1, (ph - 0.45) / 0.55)) * 0.9;
  const y = 150 - press * 60;
  g.save(); g.translate(150, y);
  g.fillStyle = "#6a4a2e"; g.fillRect(-40, -110, 80, 56);
  inkLine(g, INK, 5); g.strokeRect(-40, -110, 80, 56);
  g.fillStyle = "#4a3421"; g.fillRect(-30, -54, 60, 44); g.strokeRect(-30, -54, 60, 44);
  g.fillStyle = "#3a2c1e"; g.fillRect(-52, -12, 104, 14); g.strokeRect(-52, -12, 104, 14);
  g.restore();
  if (ph >= 0.45) { // the red burst mark on the paper
    const k = Math.min(1, (ph - 0.45) / 0.2);
    g.save(); g.translate(150, 156); g.globalAlpha = 0.85 * k;
    g.fillStyle = "#b23a32";
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4;
      g.save(); g.rotate(a); g.beginPath(); g.ellipse(26, 0, 24, 9, 0, 0, 7); g.fill(); g.restore(); }
    g.beginPath(); g.arc(0, 0, 20, 0, 7); g.fill();
    g.restore();
  }
};

/** the conference poster: scribble title, a diagram of the spiral, columns of text lines; `slap` squashes it flat */
export const fxPoster = (p: Pen, slap: number) => {
  const g = p.g;
  const sy = 1 - 0.12 * slap;
  g.save(); g.translate(130, 170); g.scale(1, sy); g.rotate(-0.03 + 0.02 * slap);
  g.fillStyle = "#f4eed8"; g.fillRect(-118, -160, 236, 320);
  inkLine(g, INK, 5); g.strokeRect(-118, -160, 236, 320);
  inkLine(g, "#4a5a8a", 12);
  g.beginPath(); g.moveTo(-92, -122);
  g.bezierCurveTo(-40, -140, -10, -104, 92, -120); g.stroke();
  g.strokeStyle = "rgba(90,90,110,0.55)"; g.lineWidth = 3.5;
  for (let c = 0; c < 3; c++) for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(-92 + c * 66, -70 + k * 22); g.lineTo(-92 + c * 66 + 52 - (k % 2) * 14, -70 + k * 22); g.stroke(); }
  g.save(); g.translate(0, 62); g.scale(0.62, 0.62); fxSpiral(p, 1.2); g.restore();
  g.restore();
};

/** a piglet in side view, trotting on `phase` (0..1); the card scales up as they "fill the cage" */
export const fxPiglet = (p: Pen, phase: number) => {
  const g = p.g;
  const bob = Math.abs(Math.sin(phase * Math.PI * 4)) * 8;
  g.save(); g.translate(0, -bob);
  // body
  g.fillStyle = "#e8a8a0";
  g.beginPath(); g.ellipse(130, 150, 92, 62, 0, 0, 7); g.fill();
  inkLine(g, INK, 6); g.beginPath(); g.ellipse(130, 150, 92, 62, 0, 0, 7); g.stroke();
  // head
  g.beginPath(); g.ellipse(228, 128, 46, 40, 0.15, 0, 7); g.fill(); g.stroke();
  // snout + nostrils
  g.fillStyle = "#d88a84"; g.beginPath(); g.ellipse(268, 136, 16, 13, 0.15, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(264, 133, 2.6, 0, 7); g.arc(272, 139, 2.6, 0, 7); g.fill();
  // eye + ear
  g.fillStyle = INK; g.beginPath(); g.arc(232, 116, 4.5, 0, 7); g.fill();
  g.fillStyle = "#e8a8a0"; g.beginPath(); g.moveTo(206, 96); g.lineTo(222, 64); g.lineTo(238, 94); g.closePath(); g.fill(); g.stroke();
  // curly tail
  inkLine(g, INK, 5); g.beginPath(); g.arc(40, 140, 12, 0.4, 5.2); g.stroke();
  // trotting legs
  inkLine(g, INK, 7);
  for (const [x, phs] of [[76, 0], [112, 0.5], [158, 0.25], [188, 0.75]] as [number, number][]) {
    const sw = Math.sin((phase + phs) * Math.PI * 4) * 14;
    g.beginPath(); g.moveTo(x, 200); g.lineTo(x + sw, 248); g.stroke();
  }
  g.restore();
};

/** dust motes drifting in a window light shaft (an additive card, low tint) */
export const fxDust = (p: Pen, t: number) => {
  const g = p.g;
  for (let i = 0; i < 16; i++) {
    const u = (t * 0.14 + i * 0.0618) % 1;
    const x = 60 + ((i * 97) % 260) + u * 60, y = u * 300;
    g.fillStyle = `rgba(255,244,214,${0.5 * Math.sin(u * Math.PI)})`;
    g.beginPath(); g.arc(x, y, 2.2 + (i % 3), 0, 7); g.fill();
  }
};

/** warm radial glow (copied from the skill's diedfx: lamp pools, screen light) */
export const fxGlowCol = (p: Pen, rgb: string, k = 1) => {
  const g = p.g;
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, `rgba(${rgb},${0.85 * k})`); gr.addColorStop(0.5, `rgba(${rgb},${0.3 * k})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
};

/** a four-point sparkle that opens and closes with ph (0..1) */
export const fxSparkle = (p: Pen, ph: number, col = "#fff6d0") => {
  const g = p.g, k = Math.sin(Math.min(1, Math.max(0, ph)) * Math.PI);
  const cx = 100, cy = 100, r = 12 + 78 * k;
  g.strokeStyle = col; g.lineWidth = 8 * k + 2; g.lineCap = "round";
  g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx + r, cy); g.moveTo(cx, cy - r); g.lineTo(cx, cy + r); g.stroke();
  g.strokeStyle = "rgba(255,255,255,0.8)"; g.lineWidth = 3;
  const d = r * 0.45;
  g.beginPath(); g.moveTo(cx - d, cy - d); g.lineTo(cx + d, cy + d); g.moveTo(cx + d, cy - d); g.lineTo(cx - d, cy + d); g.stroke();
};

/** a full glass slide Marshall holds up at the podium */
export const fxSlide = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "rgba(190,215,205,0.85)"; g.fillRect(60, 60, 180, 130);
  inkLine(g, INK, 5); g.strokeRect(60, 60, 180, 130);
  g.fillStyle = "rgba(150,180,170,0.8)"; g.fillRect(78, 78, 144, 94);
  g.save(); g.translate(150, 125); g.scale(0.34, 0.34); fxSpiral(p, 0.9); g.restore();
};

/** a small pile of antibiotic pills pouring from a tipped jar */
export const fxPills = (p: Pen, ph: number) => {
  const g = p.g;
  g.save(); g.translate(150, 110); g.rotate(-0.5 + 0.3 * ease(ph));
  g.fillStyle = "#d8722a"; g.fillRect(-34, -80, 68, 110);
  inkLine(g, INK, 5); g.strokeRect(-34, -80, 68, 110);
  g.fillStyle = "#e8e2cc"; g.fillRect(-26, -104, 52, 26); g.strokeRect(-26, -104, 52, 26);
  g.restore();
  // the pills falling into the hand
  for (let i = 0; i < 7; i++) {
    const u = (ph * 1.6 + i * 0.11) % 1;
    g.fillStyle = i % 2 ? "#d8722a" : "#e8e2cc";
    inkLine(g, INK, 3);
    g.save(); g.translate(140 + Math.sin(i * 2.4) * 22, 120 + u * 130); g.rotate(u * 5);
    g.beginPath(); g.ellipse(0, 0, 13, 8, 0, 0, 7); g.fill(); g.stroke();
    g.restore();
  }
};

/** the stomach card that comes clean: red blotches and microbes fade out with `clean` (0..1) */
export const fxStomach = (p: Pen, clean: number, t: number) => {
  const g = p.g, cx = 200, cy = 210;
  inkLine(g, INK, 9);
  g.fillStyle = "#f2d8c8";
  g.beginPath();
  g.moveTo(cx - 110, cy - 90);
  g.bezierCurveTo(cx - 180, cy - 10, cx - 110, cy + 120, cx + 20, cy + 112);
  g.bezierCurveTo(cx + 120, cy + 106, cx + 164, cy + 26, cx + 112, cy - 34);
  g.bezierCurveTo(cx + 86, cy - 72, cx + 100, cy - 106, cx + 66, cy - 116);
  g.bezierCurveTo(cx + 18, cy - 130, cx - 54, cy - 120, cx - 110, cy - 90);
  g.closePath(); g.fill(); g.stroke();
  const fade = 1 - clean;
  if (fade > 0.02) {
    g.globalAlpha = fade;
    for (const [x, y, r] of [[cx - 70, cy + 16, 36], [cx + 30, cy + 50, 44], [cx + 56, cy - 46, 30]] as [number, number, number][]) {
      g.fillStyle = "rgba(200,80,60,0.42)"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    for (const [x, y] of [[cx - 62, cy + 12], [cx + 26, cy + 44], [cx + 50, cy - 40]] as [number, number][]) {
      g.save(); g.translate(x, y); g.scale(0.55, 0.55); fxSpiral(p, t + x * 0.1); g.restore();
    }
    g.globalAlpha = 1;
  }
};

/** the endoscope tube from the doctor's hands toward the patient (a long soft curve) */
export const fxTube = (p: Pen, ph: number) => {
  const g = p.g;
  inkLine(g, "#8a9298", 13);
  g.beginPath(); g.moveTo(30, 60);
  g.bezierCurveTo(120, 40 + 40 * ph, 240, 90 + 30 * ph, 330, 130);
  g.stroke();
  inkLine(g, "#c8ccd0", 6);
  g.beginPath(); g.moveTo(30, 60);
  g.bezierCurveTo(120, 40 + 40 * ph, 240, 90 + 30 * ph, 330, 130);
  g.stroke();
  g.fillStyle = "#b23a32"; g.beginPath(); g.arc(334, 132, 9, 0, 7); g.fill();
};

/** a little breath puff (borrowed shape, recoloured green for the stink gag) */
export const fxGreenPuff = (p: Pen, t: number) => {
  fxPuff(p, t);
  const g = p.g;
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = "rgba(110,160,90,0.55)"; g.fillRect(0, 0, 300, 300);
  g.globalCompositeOperation = "source-over";
};

/** a dark head-and-shoulders silhouette (Stockholm audience in the foreground) */
export const fxAudHead = (p: Pen) => {
  const g = p.g;
  g.fillStyle = "#16121c";
  g.beginPath(); g.arc(150, 96, 62, 0, 7); g.fill();
  g.beginPath(); g.ellipse(150, 210, 108, 78, 0, Math.PI, 0); g.fill();
};
