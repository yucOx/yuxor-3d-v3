// The four sets of "Ay Profesörü": Goddard's Clark lab (interior), the Times editorial floor (interior),
// the snowy Auburn farm (exterior, doubles as the night V-2 site) and the Canaveral pad. Built as merged
// painted batches (one mesh per material); the two lab window variants and the city view are separate
// meshes (world.ts swaps them per shot). Every box registers itself in solids.ts, so frame_check reports
// clipping, z-fighting and floors.
import * as THREE from "three";
import { Batch, boxGeo, lam, V } from "./build";
import { rng, ctex, rep, planks, planksHD, grassHD } from "./paint";
import { addPlate, addSolid, label, resetSolids } from "./solids";
import { at, O, LAB, DESK, BENCH, BOARD, WIN, NEWS, EDDESK, NWIN, STAFF_DESKS, PRESS, FARM, BARN, CABBAGE, FRAME, V2, APRON, BLOCKHOUSE, TOWERS, TELESCOPE, TREES, PAD } from "./layout";
import type { V3 } from "./layout";
import type { Ray } from "./build";

// ---------------- textures ----------------
/** warm lab plaster with a dark wainscot line */
const plaster = () => ctex("labPlaster", 1024, 1024, (g, r) => {
  g.fillStyle = "#d8cbb2"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(120,100,74,${0.04 + r() * 0.07})`; g.beginPath(); g.arc(r() * 1024, r() * 1024, 4 + r() * 26, 0, 7); g.fill(); }
  g.fillStyle = "#7a6448"; g.fillRect(0, 830, 1024, 194);
  for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(40,30,20,0.5)"; g.fillRect(0, 826 + i, 1024, 2); }
  g.strokeStyle = "rgba(90,70,50,0.35)"; g.lineWidth = 4;
  for (let x = 128; x < 1024; x += 128) { g.beginPath(); g.moveTo(x, 830); g.lineTo(x, 1024); g.stroke(); }
});
/** deep blue night sky card for the lab window, with the pale moon */
const windowNight = () => ctex("winNight", 512, 384, (g) => {
  for (let y = 0; y < 384; y++) { const k = y / 384; g.fillStyle = `rgb(${Math.round(30 + 18 * k)},${Math.round(42 + 20 * k)},${Math.round(88 + 34 * k)})`; g.fillRect(0, y, 512, 1); }
  g.fillStyle = "rgba(245,248,255,0.95)";
  for (let i = 0; i < 80; i++) { g.beginPath(); g.arc(Math.random() * 512, Math.random() * 300, 1.4 + Math.random() * 2.4, 0, 7); g.fill(); }
  const mx = 168, my = 132;
  g.fillStyle = "#fff3d0"; g.beginPath(); g.arc(mx, my, 56, 0, 7); g.fill();
  g.fillStyle = "rgba(206,196,168,0.5)";
  for (const [cx, cy, cr] of [[mx - 16, my - 12, 10], [mx + 18, my + 8, 8], [mx + 2, my + 24, 6], [mx - 26, my + 16, 7]] as [number, number, number][]) { g.beginPath(); g.arc(cx, cy, cr, 0, 7); g.fill(); }
});
/** the same window by day: pale winter sky, no moon */
const windowDay = () => ctex("winDay", 512, 384, (g) => {
  for (let y = 0; y < 384; y++) { const k = y / 384; g.fillStyle = `rgb(${Math.round(206 + 30 * k)},${Math.round(216 + 26 * k)},${Math.round(230 + 18 * k)})`; g.fillRect(0, y, 512, 1); }
  g.fillStyle = "rgba(255,255,255,0.5)";
  for (let i = 0; i < 5; i++) { const cx = 60 + i * 100 + Math.random() * 40, cy = 60 + Math.random() * 60; g.beginPath(); g.ellipse(cx, cy, 46 + Math.random() * 30, 14 + Math.random() * 8, 0, 0, 7); g.fill(); }
});
/** 1920 New York beyond the newsroom window: rooftops, chimneys, water towers, pale sky */
const cityCard = () => ctex("cityCard", 1024, 512, (g, r) => {
  for (let y = 0; y < 512; y++) { const k = y / 512; g.fillStyle = `rgb(${Math.round(214 + 24 * k)},${Math.round(222 + 20 * k)},${Math.round(232 + 14 * k)})`; g.fillRect(0, y, 1024, 1); }
  let x = -10;
  while (x < 1034) {
    const w = 50 + r() * 90, h = 120 + r() * 210, top = 512 - h;
    g.fillStyle = `rgb(${120 + r() * 26},${116 + r() * 22},${128 + r() * 20})`;
    g.fillRect(x, top, w, h);
    g.fillStyle = "rgba(60,56,66,0.5)"; g.fillRect(x, top, w, 6);
    for (let cx = x + 8; cx < x + w - 8; cx += 14) { g.fillStyle = "rgba(50,46,56,0.35)"; g.fillRect(cx, top + 18 + r() * (h - 40), 6, 9); }
    if (r() > 0.72) { const tx = x + 12 + r() * (w - 30); g.fillStyle = "#5a4a3e"; g.fillRect(tx, top - 26, 10, 26); g.beginPath(); g.ellipse(tx + 5, top - 26, 9, 8, 0, 0, 7); g.fill(); }
    x += w + 4 + r() * 10;
  }
});
/** moonlit sky for the newsroom window at night? (unused: the newsroom stays day) */
/** snow: blue-white with wind streaks and sparkle specks */
const snow = () => ctex("snowTex", 1024, 1024, (g, r) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const k = (x * 3 + y * 5) % 4 === 0 ? 0.96 : 1.03, j = 0.97 + r() * 0.05;
    g.fillStyle = `rgb(${Math.round(228 * k * j)},${Math.round(234 * k * j)},${Math.round(242 * k * j)})`;
    g.fillRect(x * 128, y * 128, 128, 128);
  }
  for (let i = 0; i < 70; i++) { g.strokeStyle = "rgba(160,180,205,0.28)"; g.lineWidth = 1.5 + r() * 2.5;
    const py = r() * 1024; g.beginPath(); g.moveTo(r() * 1024, py); g.lineTo(r() * 1024, py + (r() - 0.5) * 14); g.stroke(); }
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(255,255,255,${0.5 + r() * 0.5})`; g.beginPath(); g.arc(r() * 1024, r() * 1024, 0.8 + r() * 1.6, 0, 7); g.fill(); }
});
/** barn timber red */
const barnWall = () => ctex("barnWall", 512, 512, (g, r) => {
  g.fillStyle = "#9a4438"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) { g.fillStyle = `rgba(70,26,20,${0.35 + r() * 0.15})`; g.fillRect(0, y, 512, 3);
    g.fillStyle = `rgba(255,210,190,${0.05 + r() * 0.08})`; g.fillRect(0, y + 3, 512, 26); }
  for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(60,24,18,${0.12 + r() * 0.12})`; g.fillRect(r() * 512, r() * 512, 3 + r() * 5, 12 + r() * 40); }
});
/** Canaveral marsh: muted green-brown scrub with pale sand patches */
const marsh = () => ctex("marshTex", 1024, 1024, (g, r) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const k = 0.92 + r() * 0.14;
    g.fillStyle = `rgb(${Math.round(122 * k)},${Math.round(134 * k)},${Math.round(88 * k)})`;
    g.fillRect(x * 128, y * 128, 128, 128);
  }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(${96 + r() * 60},${110 + r() * 50},${70 + r() * 30},0.5)`;
    g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 3 + r() * 12, 1.5 + r() * 4, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 22; i++) { g.fillStyle = `rgba(206,190,150,${0.12 + r() * 0.14})`; g.beginPath(); g.arc(r() * 1024, r() * 1024, 14 + r() * 40, 0, 7); g.fill(); }
});
/** concrete apron */
const concrete = () => ctex("concreteTex", 512, 512, (g, r) => {
  g.fillStyle = "#c2bcb0"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { g.strokeStyle = "rgba(90,86,80,0.5)"; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(80,76,70,${0.06 + r() * 0.1})`; g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 12, 0, 7); g.fill(); }
});

// ---------------- helpers ----------------
const b = (batch: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material, tile = 0, n = "box") => {
  batch.add(boxGeo(V(x0, y0, z0), V(x1, y1, z1), tile), mat);
  addSolid([x0, y0, z0], [x1, y1, z1], "box", n);
};
const cyl = (batch: Batch, x: number, y: number, z: number, r: number, h: number, mat: THREE.Material, n = "cyl", seg = 20) => {
  const g = new THREE.CylinderGeometry(r, r, h, seg);
  batch.add(g, mat, new THREE.Matrix4().makeTranslation(x, y + h / 2, z));
  addSolid([x - r, y, z - r], [x + r, y + h, z + r], "cyl", n);
};
const plate = (x0: number, x1: number, z0: number, z1: number, y: number, n: string) => addPlate(x0, x1, z0, z1, y, n);
/** a card mesh (a painted quad in the world) returned separately so world.ts can toggle it */
const card = (w: number, h: number, tex: THREE.Texture, mat: THREE.Material, unlit = false) => {
  const g = new THREE.PlaneGeometry(w, h);
  const m: THREE.MeshLambertMaterial | THREE.MeshBasicMaterial = unlit
    ? new THREE.MeshBasicMaterial({ map: tex })
    : (mat.clone() as THREE.MeshLambertMaterial);
  if (!unlit) m.map = tex;
  return new THREE.Mesh(g, m);
};

/** a room's ceiling slab. Added as its own mesh AFTER the batch so it can be kept out of the shadow map: the rooms
 *  are lit by the look's sun and sky light, and a shadow-casting ceiling would put every interior in the shade. */
const ceiling = (x0: number, x1: number, y: number, z0: number, z1: number, col: string): THREE.Mesh => {
  const m = new THREE.Mesh(boxGeo(V(x0, y, z0), V(x1, y + 0.12, z1), 0, true), lam(`ceiling${col}`, () => ({ color: col }))); // bottom face = what the room sees
  m.castShadow = false; m.receiveShadow = true;
  return m;
};

// ---------------- the lab ----------------
const buildLab = (batch: Batch, reg: Record<string, THREE.Mesh>) => {
  const r = rng(11);
  label("lab");
  const { x0, x1, z0, z1, h } = LAB;
  const floorM = lam("labFloor", () => ({ map: rep(planks(), 3, 6) }));
  const wallM = lam("labWall", () => ({ map: plaster() }));
  const woodM = lam("labWood", () => ({ map: rep(planks(), 1, 1) }));
  const darkM = lam("labDark", () => ({ color: "#3a3128" }));
  const paperM = lam("labPaper", () => ({ color: "#efe9d8" }));

  // floor + three walls (the +z side stays open for the lens)
  plate(O.lab[0] + x0, O.lab[0] + x1, O.lab[2] + z0, O.lab[2] + z1, 0, "labFloor");
  b(batch, O.lab[0] + x0, -0.25, O.lab[2] + z0, O.lab[0] + x1, 0.02, O.lab[2] + z1, floorM, 3, "labFloorBox");
  b(batch, O.lab[0] + x0, 0, O.lab[2] + z0 - 0.14, O.lab[0] + x1, h, O.lab[2] + z0, wallM, 2, "labBack");
  b(batch, O.lab[0] + x0, 0, O.lab[2] + z0, O.lab[0] + x0 + 0.14, h, O.lab[2] + z1, wallM, 2, "labLeft");
  b(batch, O.lab[0] + x1 - 0.14, 0, O.lab[2] + z0, O.lab[0] + x1, h, O.lab[2] + z1, wallM, 2, "labRight");
  // beams under a ceiling: the room is closed, no sky above the wall tops (the ceiling never casts shadows)
  for (let zz = z0 + 0.4; zz < z1; zz += 1.15) b(batch, O.lab[0] + x0, h - 0.1, O.lab[2] + zz, O.lab[0] + x1, h, O.lab[2] + zz + 0.14, darkM, 0, "beam");
  reg.labCeiling = ceiling(O.lab[0] + x0 - 0.14, O.lab[0] + x1 + 0.14, h, O.lab[2] + z0 - 0.14, O.lab[2] + z1, "#2c2638");

  // the moon window: wall strips around WIN, then two swappable sky cards (world.ts toggles them)
  const wy0 = WIN.y0, wy1 = WIN.y1;
  const paleWoodM = lam("winFramePale", () => ({ color: "#e2d6b6" }));
  for (const [fx0, fy0, fx1, fy1] of [
    [WIN.x0 - 0.16, wy1, WIN.x1 + 0.16, wy1 + 0.16], // top strip
    [WIN.x0 - 0.16, wy0 - 0.16, WIN.x1 + 0.16, wy0], // sill
    [WIN.x0 - 0.16, wy0, WIN.x0, wy1], // left jamb
    [WIN.x1, wy0, WIN.x1 + 0.16, wy1], // right jamb
  ] as [number, number, number, number][])
    b(batch, O.lab[0] + fx0, fy0, O.lab[2] + z0 + 0.01, O.lab[0] + fx1, fy1, O.lab[2] + z0 + 0.13, paleWoodM, 0, "winFrameStrip");
  // glazing bars and a deep sill: without them the opening reads as a picture frame on the wall, not a window
  b(batch, O.lab[0] + (WIN.x0 + WIN.x1) / 2 - 0.035, wy0, O.lab[2] + z0 + 0.02, O.lab[0] + (WIN.x0 + WIN.x1) / 2 + 0.035, wy1, O.lab[2] + z0 + 0.11, paleWoodM, 0, "winBarV");
  b(batch, O.lab[0] + WIN.x0, 1.75, O.lab[2] + z0 + 0.02, O.lab[0] + WIN.x1, 1.82, O.lab[2] + z0 + 0.11, paleWoodM, 0, "winBarH");
  b(batch, O.lab[0] + WIN.x0 - 0.22, wy0 - 0.2, O.lab[2] + z0, O.lab[0] + WIN.x1 + 0.22, wy0 - 0.04, O.lab[2] + z0 + 0.34, paleWoodM, 0, "winSill");
  const wDay = card(WIN.x1 - WIN.x0, wy1 - wy0, windowDay(), wallM, true);
  wDay.position.set(O.lab[0] + (WIN.x0 + WIN.x1) / 2, (wy0 + wy1) / 2, O.lab[2] + z0 + 0.05);
  wDay.name = "windowDay"; // plane normal +z faces the lens
  const wNight = card(WIN.x1 - WIN.x0, wy1 - wy0, windowNight(), wallM, true);
  wNight.position.set(O.lab[0] + (WIN.x0 + WIN.x1) / 2, (wy0 + wy1) / 2, O.lab[2] + z0 + 0.07);
  wNight.name = "windowNight";
  reg.windowDay = wDay; reg.windowNight = wNight;

  // Goddard's desk + chair
  b(batch, O.lab[0] + DESK.x0, DESK.h - 0.06, O.lab[2] + DESK.z0, O.lab[0] + DESK.x1, DESK.h, O.lab[2] + DESK.z1, woodM, 0, "deskWoodTop");
  for (const [lx, lz] of [[DESK.x0 + 0.1, DESK.z0 + 0.1], [DESK.x1 - 0.16, DESK.z0 + 0.1], [DESK.x0 + 0.1, DESK.z1 - 0.1], [DESK.x1 - 0.16, DESK.z1 - 0.1]] as [number, number][])
    b(batch, O.lab[0] + lx, 0, O.lab[2] + lz, O.lab[0] + lx + 0.09, DESK.h - 0.06, O.lab[2] + lz + 0.09, darkM, 0, "deskLeg");
  b(batch, O.lab[0] - 1.6, 0.42, O.lab[2] - 2.6, O.lab[0] - 1.0, 0.5, O.lab[2] - 2.0, woodM, 0, "chairSeat");
  b(batch, O.lab[0] - 1.6, 0.5, O.lab[2] - 2.66, O.lab[0] - 1.0, 1.0, O.lab[2] - 2.56, woodM, 0, "chairBack");
  for (const [lx, lz] of [[-1.58, -2.58], [-1.04, -2.58], [-1.58, -2.06], [-1.04, -2.06]] as [number, number][])
    b(batch, O.lab[0] + lx, 0, O.lab[2] + lz, O.lab[0] + lx + 0.06, 0.42, O.lab[2] + lz + 0.06, darkM, 0, "chairLeg");
  // desk clutter: papers, an ink pot, the ledger (props world.ts lifts? no — static; the ledger CLOSES via a cast card)
  for (const [px, pz, pw, pr] of [[-2.0, -1.9, 0.34, 0.06], [-0.72, -1.72, 0.3, -0.12], [-1.05, -1.52, 0.26, 0.18]] as [number, number, number, number][]) {
    const pg = new THREE.BoxGeometry(pw, 0.02, pw * 0.7);
    batch.add(pg, paperM, new THREE.Matrix4().makeRotationY(pr).setPosition(O.lab[0] + px, DESK.h + 0.01, O.lab[2] + pz));
  }
  cyl(batch, O.lab[0] - 1.55, DESK.h, O.lab[2] - 1.5, 0.05, 0.09, darkM, "inkpot", 12);
  b(batch, O.lab[0] - 1.0, DESK.h, O.lab[2] - 2.0, O.lab[0] - 0.66, DESK.h + 0.07, O.lab[2] - 1.78, lam("ledger", () => ({ color: "#6a3a30" })), 0, "ledgerBox");

  // the bench along the left wall + bottles
  b(batch, O.lab[0] + BENCH.x0, BENCH.h - 0.05, O.lab[2] + BENCH.z0, O.lab[0] + BENCH.x1, BENCH.h, O.lab[2] + BENCH.z1, woodM, 0, "benchTop");
  for (const bz of [BENCH.z0 + 0.25, BENCH.z1 - 0.25]) b(batch, O.lab[0] + BENCH.x0 + 0.05, 0, O.lab[2] + bz, O.lab[0] + BENCH.x1 - 0.05, BENCH.h - 0.05, O.lab[2] + bz + 0.1, darkM, 0, "benchLeg");
  const bottles = ["#4a6a52", "#6a4a52", "#4a5a6a", "#8a7a4a", "#5a6a4a"];
  for (let i = 0; i < 5; i++) cyl(batch, O.lab[0] + BENCH.x0 + 0.3 + r() * 0.24, BENCH.h, O.lab[2] - 2.8 + i * 0.42, 0.045 + r() * 0.02, 0.16 + r() * 0.14, lam(`bottle${i}`, () => ({ color: bottles[i], transparent: true, opacity: 0.85 })), `bottle${i}`, 10);
  // the chalkboard on the right wall: dark green with a chalk moon sketch (circle + dotted flight arc)
  const board = ctex("chalkboard", 512, 320, (g) => {
    g.fillStyle = "#2e4438"; g.fillRect(0, 0, 512, 320);
    for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(220,228,210,${0.02 + r() * 0.05})`; g.fillRect(r() * 512, r() * 320, 2 + r() * 8, 1 + r() * 2); }
    g.strokeStyle = "rgba(235,240,228,0.85)"; g.lineWidth = 3;
    g.beginPath(); g.arc(120, 96, 44, 0, 7); g.stroke();
    g.fillStyle = "rgba(235,240,228,0.7)";
    for (let i = 0; i < 9; i++) { const a = -0.4 + i * 0.5; g.beginPath(); g.arc(210 + i * 32, 210 - Math.sin(a) * 88, 3, 0, 7); g.fill(); }
    g.beginPath(); g.moveTo(60, 260); g.lineTo(440, 260); g.stroke();
    g.fillStyle = "rgba(235,240,228,0.75)"; g.beginPath(); g.arc(440, 254, 7, 0, 7); g.fill();
  });
  const boardM = card(BOARD.z1 - BOARD.z0, BOARD.y1 - BOARD.y0, board, wallM);
  boardM.position.set(O.lab[0] + BOARD.x - 0.16, (BOARD.y0 + BOARD.y1) / 2, O.lab[2] + (BOARD.z0 + BOARD.z1) / 2);
  boardM.rotation.y = -Math.PI / 2; // normal faces -x, into the room
  boardM.name = "chalkboard";
  reg.chalkboard = boardM;

  // (the telescope is a Forma prop — world.ts places the glb on this mark)
  void TELESCOPE;
};

// ---------------- the newsroom ----------------
const buildNews = (batch: Batch, reg: Record<string, THREE.Mesh>) => {
  const r = rng(23);
  label("news");
  const { x0, x1, z0, z1, h } = NEWS;
  const floorM = lam("newsFloor", () => ({ map: rep(planksHD(), 2, 4) }));
  const wallM = lam("newsWall", () => ({ color: "#cabb9e" }));
  const woodM = lam("newsWood", () => ({ color: "#6a4e34" }));
  const darkM = lam("newsDark", () => ({ color: "#33302a" }));
  const ironM = lam("newsIron", () => ({ color: "#2e3438" }));
  const paperM = lam("newsPaper", () => ({ color: "#efe9d8" }));

  plate(O.news[0] + x0, O.news[0] + x1, O.news[2] + z0, O.news[2] + z1, 0, "newsFloor");
  b(batch, O.news[0] + x0, -0.25, O.news[2] + z0, O.news[0] + x1, 0.02, O.news[2] + z1, floorM, 3, "newsFloorBox");
  b(batch, O.news[0] + x0, 0, O.news[2] + z0 - 0.14, O.news[0] + x1, h, O.news[2] + z0, wallM, 2, "newsBack");
  b(batch, O.news[0] + x0, 0, O.news[2] + z0, O.news[0] + x0 + 0.14, h, O.news[2] + z1, wallM, 2, "newsLeft");
  b(batch, O.news[0] + x1 - 0.14, 0, O.news[2] + z0, O.news[0] + x1, h, O.news[2] + z1, wallM, 2, "newsRight");
  for (let zz = z0 + 0.5; zz < z1; zz += 1.3) b(batch, O.news[0] + x0, h - 0.12, O.news[2] + zz, O.news[0] + x1, h, O.news[2] + zz + 0.16, darkM, 0, "nbeam");
  reg.newsCeiling = ceiling(O.news[0] + x0 - 0.14, O.news[0] + x1 + 0.14, h, O.news[2] + z0 - 0.14, O.news[2] + z1, "#3a3444");

  // the city window: frame + swappable sky cards handled here; the view card is one mesh (always day)
  for (const [fx0, fy0, fx1, fy1] of [
    [NWIN.x0 - 0.18, NWIN.y1, NWIN.x1 + 0.18, NWIN.y1 + 0.18],
    [NWIN.x0 - 0.18, NWIN.y0 - 0.18, NWIN.x1 + 0.18, NWIN.y0],
    [NWIN.x0 - 0.18, NWIN.y0, NWIN.x0, NWIN.y1],
    [NWIN.x1, NWIN.y0, NWIN.x1 + 0.18, NWIN.y1],
  ] as [number, number, number, number][])
    b(batch, O.news[0] + fx0, fy0, O.news[2] + z0 + 0.01, O.news[0] + fx1, fy1, O.news[2] + z0 + 0.13, woodM, 0, "nwinFrameStrip");
  for (const mx of [-NWIN.x0 / 3, NWIN.x0 / 3]) b(batch, O.news[0] + mx - 0.04, NWIN.y0, O.news[2] + z0 + 0.06, O.news[0] + mx + 0.04, NWIN.y1, O.news[2] + z0 + 0.12, woodM, 0, "nwinMullion");
  const city = card(NWIN.x1 - NWIN.x0, NWIN.y1 - NWIN.y0, cityCard(), wallM, true);
  city.position.set(O.news[0] + (NWIN.x0 + NWIN.x1) / 2, (NWIN.y0 + NWIN.y1) / 2, O.news[2] + z0 + 0.05);
  city.name = "cityView";
  reg.cityView = city;

  // the editor's desk: wide top, panel front, brass lamp
  b(batch, O.news[0] + EDDESK.x0, EDDESK.h - 0.07, O.news[2] + EDDESK.z0, O.news[0] + EDDESK.x1, EDDESK.h, O.news[2] + EDDESK.z1, woodM, 0, "edDeskTop");
  b(batch, O.news[0] + EDDESK.x0 + 0.06, 0.1, O.news[2] + EDDESK.z0 + 0.06, O.news[0] + EDDESK.x1 - 0.06, EDDESK.h - 0.07, O.news[2] + EDDESK.z0 + 0.16, darkM, 0, "edDeskPanel");
  for (const [lx, lz] of [[EDDESK.x0 + 0.1, EDDESK.z1 - 0.12], [EDDESK.x1 - 0.19, EDDESK.z1 - 0.12]] as [number, number][])
    b(batch, O.news[0] + lx, 0, O.news[2] + lz, O.news[0] + lx + 0.1, EDDESK.h - 0.07, O.news[2] + lz + 0.1, darkM, 0, "edDeskLeg");
  // paper stacks + a green banker's lamp on the editor's desk
  for (const [px, pz] of [[-0.8, -2.4], [0.85, -2.2], [0.4, -2.8]] as [number, number][]) {
    const n = 2 + Math.floor(r() * 3);
    for (let s2 = 0; s2 < n; s2++) { const pg = new THREE.BoxGeometry(0.34, 0.03, 0.24); batch.add(pg, paperM, new THREE.Matrix4().makeRotationY((r() - 0.5) * 0.5).setPosition(O.news[0] + px + (r() - 0.5) * 0.06, EDDESK.h + 0.02 + s2 * 0.03, O.news[2] + pz)); }
  }

  // staff desks + typewriters + paper stacks
  for (const [di, d] of STAFF_DESKS.entries()) {
    b(batch, d[0] - 0.75, 0.72, d[2] - 0.45, d[0] + 0.75, 0.78, d[2] + 0.45, woodM, 0, `staffDesk${di}`);
    for (const [lx, lz] of [[-0.65, -0.36], [0.55, -0.36], [-0.65, 0.36], [0.55, 0.36]] as [number, number][])
      b(batch, d[0] + lx, 0, d[2] + lz, d[0] + lx + 0.09, 0.72, d[2] + lz + 0.09, darkM, 0, `staffLeg${di}`);
    b(batch, d[0] - 0.22, 0.78, d[2] - 0.16, d[0] + 0.22, 0.94, d[2] + 0.1, ironM, 0, `typewriter${di}`);
    const pg = new THREE.BoxGeometry(0.3, 0.02, 0.22);
    batch.add(pg, paperM, new THREE.Matrix4().makeRotationY(r()).setPosition(d[0] + 0.35, 0.8, d[2] + 0.1));
  }
  // the linotype row along the left wall
  for (let i = 0; i < 3; i++) {
    const pz = -3.2 + i * 2.6;
    b(batch, O.news[0] + PRESS.x0 + 0.2, 0, O.news[2] + pz, O.news[0] + PRESS.x1, 1.45, O.news[2] + pz + 1.3, ironM, 0, `linotype${i}`);
    b(batch, O.news[0] + PRESS.x1 - 0.5, 1.45, O.news[2] + pz + 0.2, O.news[0] + PRESS.x1 - 0.15, 1.9, O.news[2] + pz + 0.7, darkM, 0, `linotypeHead${i}`);
  }
  // filing cabinets on the right wall
  for (let i = 0; i < 3; i++) {
    b(batch, O.news[0] + 5.9, 0, O.news[2] + -1.4 + i * 1.5, O.news[0] + 6.75, 1.5, O.news[2] + -0.6 + i * 1.5, darkM, 0, `cabinet${i}`);
    for (let s2 = 0; s2 < 4; s2++) b(batch, O.news[0] + 5.86, 0.22 + s2 * 0.33, O.news[2] + -1.32 + i * 1.5, O.news[0] + 5.9, 0.42 + s2 * 0.33, O.news[2] + -0.68 + i * 1.5, lam(`cabHandle${i}${s2}`, () => ({ color: "#8a8272" })), 0, `cabH${i}${s2}`);
  }
  // hanging lamps
  for (const lx of [-3.4, 0, 3.4]) {
    cyl(batch, O.news[0] + lx, 2.6, O.news[2] + -0.6, 0.012, 0.9, darkM, `cord${lx}`, 6);
    const cone = new THREE.CylinderGeometry(0.05, 0.22, 0.18, 12, 1, true);
    batch.add(cone, lam("hangingShade", () => ({ color: "#3e5442", side: THREE.DoubleSide })), new THREE.Matrix4().makeTranslation(O.news[0] + lx, 2.52, O.news[2] + -0.6));
  }
};

// ---------------- the farm ----------------
const buildFarm = (batch: Batch) => {
  const r = rng(31);
  label("farm");
  const { x0, x1, z0, z1 } = FARM;
  const snowM = lam("snowGround", () => ({ map: rep(snow(), 6, 6) }));
  const barnM = lam("barnSide", () => ({ map: rep(barnWall(), 2, 1) }));
  const woodM = lam("farmWood", () => ({ map: rep(planks(), 1, 2) }));
  const roofM = lam("barnRoof", () => ({ color: "#4a4238" }));
  const darkM = lam("farmDark", () => ({ color: "#33302a" }));
  const trunkM = lam("treeTrunk", () => ({ color: "#4a3e30" }));
  const cabM = lam("cabbage", () => ({ color: "#4a6a3a" }));
  const ironM = lam("v2Steel", () => ({ color: "#3c3c40" }));

  plate(O.farm[0] + x0, O.farm[0] + x1, O.farm[2] + z0, O.farm[2] + z1, 0, "farmSnow");
  b(batch, O.farm[0] + x0, -0.3, O.farm[2] + z0, O.farm[0] + x1, 0.05, O.farm[2] + z1, snowM, 6, "farmSnowBox");
  // drifts against the barn and trees
  for (let i = 0; i < 8; i++) {
    const dx = O.farm[0] - 24 + i * 6 + r() * 3, dz = O.farm[2] + z0 + 2 + r() * 6;
    const dr = new THREE.SphereGeometry(1.2 + r() * 1.4, 14, 10);
    dr.scale(1.6, 0.42, 1);
    batch.add(dr, snowM, new THREE.Matrix4().makeTranslation(dx, 0.02, dz));
  }

  // the barn (BARN is an absolute mark; no O.farm offset here)
  b(batch, BARN[0] - 4, 0, BARN[2] - 3, BARN[0] + 4, 5.4, BARN[2] + 3, barnM, 2, "barnBox");
  for (const s2 of [-1, 1]) {
    const rf = new THREE.BoxGeometry(4.35, 0.16, 6.6);
    batch.add(rf, roofM, new THREE.Matrix4().makeRotationZ(s2 * 0.62).setPosition(BARN[0] + s2 * 1.9, 6.15, BARN[2]));
  }
  b(batch, BARN[0] - 0.8, 0, BARN[2] + 2.85, BARN[0] + 0.8, 3.4, BARN[2] + 3.05, darkM, 0, "barnDoor");
  // the launch frame: two A-posts + a crossbar (Nell hangs in world.ts)
  for (const s2 of [-1.1, 1.1]) {
    b(batch, FRAME[0] + s2 - 0.06, 0, FRAME[2] - 0.5, FRAME[0] + s2 + 0.06, 3.2, FRAME[2] - 0.38, woodM, 0, `frameLegA${s2}`);
    const lg = new THREE.BoxGeometry(0.12, 3.34, 0.12);
    batch.add(lg, woodM, new THREE.Matrix4().makeRotationX(0.34).setPosition(FRAME[0] + s2, 1.6, FRAME[2] + 0.28));
  }
  b(batch, FRAME[0] - 1.4, 2.9, FRAME[2] - 0.12, FRAME[0] + 1.4, 3.04, FRAME[2] + 0.02, woodM, 0, "frameBar");
  // the V-2 night stand (a dark slab table in the field)
  b(batch, V2[0] - 1.6, 0, V2[2] - 1.6, V2[0] + 1.6, 0.4, V2[2] + 1.6, ironM, 0, "v2Stand");

  // the cabbage patch (the landing mark): low green bumps under the snow line
  for (let i = 0; i < 26; i++) {
    const cx = CABBAGE[0] + (r() - 0.5) * 6.4, cz = CABBAGE[2] + (r() - 0.5) * 4.4;
    const cg = new THREE.SphereGeometry(0.24 + r() * 0.16, 10, 8);
    cg.scale(1, 0.6, 1);
    batch.add(cg, cabM, new THREE.Matrix4().makeTranslation(O.farm[0] + cx, 0.12, O.farm[2] + cz));
  }
  // the fence along the front
  for (let fx = -12; fx <= 20; fx += 2.5) cyl(batch, O.farm[0] + fx, 0, O.farm[2] + 8, 0.05, 1.0, darkM, "fencePost", 6); // leaves the V-2 corner open
  for (const hy of [0.45, 0.85]) b(batch, O.farm[0] - 12, hy, O.farm[2] + 7.96, O.farm[0] + 20, hy + 0.07, O.farm[2] + 8.04, woodM, 0, `fenceRail${hy}`);
  // bare trees
  for (const [ti, t] of TREES.entries()) {
    cyl(batch, t[0], 0, t[2], 0.22 + 0.04 * (ti % 2), 3.4 + 0.8 * (ti % 3), trunkM, `ftrunk${ti}`, 10);
    for (let k = 0; k < 3; k++) {
      const br = new THREE.CylinderGeometry(0.05, 0.09, 1.6 + r(), 8);
      batch.add(br, trunkM, new THREE.Matrix4().makeRotationZ((k - 1) * 0.9 + (r() - 0.5) * 0.3).setPosition(t[0], 3.2 + 0.5 * (ti % 3), t[2]));
    }
  }
};

// ---------------- the pad ----------------
const buildPad = (batch: Batch) => {
  const r = rng(47);
  label("pad");
  const { x0, x1, z0, z1 } = PAD;
  const marshM = lam("padMarsh", () => ({ map: rep(marsh(), 16, 16) }));
  const concM = lam("padConcrete", () => ({ map: rep(concrete(), 2, 2) }));
  const ironM = lam("padIron", () => ({ color: "#3c4044" }));

  plate(O.pad[0] + x0, O.pad[0] + x1, O.pad[2] + z0, O.pad[2] + z1, 0, "padMarsh");
  b(batch, O.pad[0] + x0, -0.3, O.pad[2] + z0, O.pad[0] + x1, 0.05, O.pad[2] + z1, marshM, 8, "padMarshBox");
  // the concrete apron + flame trench
  b(batch, O.pad[0] + APRON.x0, 0, O.pad[2] + APRON.z0, O.pad[0] + APRON.x1, APRON.h, O.pad[2] + APRON.z1, concM, 2, "apronBox");
  b(batch, O.pad[0] - 3.4, APRON.h - 0.02, O.pad[2] + APRON.z0 + 6, O.pad[0] + 3.4, APRON.h + 0.02, O.pad[2] + APRON.z0 + 13, lam("trenchDark", () => ({ color: "#3a352e" })), 0, "trenchBox");
  // (the gantry tower is a Forma prop — world.ts places the glb at the GANTRY mark)
  // lightning towers
  for (const [ti, t] of TOWERS.entries()) {
    cyl(batch, t[0], 0, t[2], 0.5, 44 + ti * 6, ironM, `tower${ti}`, 10);
    const arm = new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6);
    batch.add(arm, ironM, new THREE.Matrix4().makeRotationZ(1.1).setPosition(t[0] - 1.3, 43 + ti * 6, t[2]));
  }
  // the blockhouse: a low dome on a slab
  b(batch, O.pad[0] + BLOCKHOUSE[0] - 3.2, 0, O.pad[2] + BLOCKHOUSE[2] - 2.2, O.pad[0] + BLOCKHOUSE[0] + 3.2, 2.4, O.pad[2] + BLOCKHOUSE[2] + 2.2, concM, 0, "blockBox");
  const dome = new THREE.SphereGeometry(2.6, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  batch.add(dome, concM, new THREE.Matrix4().makeTranslation(O.pad[0] + BLOCKHOUSE[0], 2.4, O.pad[2] + BLOCKHOUSE[2]));
  for (let i = 0; i < 14; i++) {
    const px = -60 + r() * 120, pz = -50 + r() * 90;
    if (Math.abs(px) < 20 && pz < 0) continue;
    const bush = new THREE.SphereGeometry(0.4 + r() * 0.5, 8, 6);
    bush.scale(1.3, 0.7, 1.3);
    batch.add(bush, lam(`scrub${i}`, () => ({ color: `rgb(${90 + Math.floor(r() * 40)},${100 + Math.floor(r() * 36)},${64 + Math.floor(r() * 26)})` })), new THREE.Matrix4().makeTranslation(O.pad[0] + px, 0.16, O.pad[2] + pz));
  }
};

// ---------------- entry ----------------
export const buildSets = (root: THREE.Object3D, rays: Ray[] = []): Record<string, THREE.Mesh> => {
  void rays;
  resetSolids(); // a fresh World re-registers; stale duplicates fake z-fights in frame_check
  const reg: Record<string, THREE.Mesh> = {};
  const batch = new Batch();
  buildLab(batch, reg);
  buildNews(batch, reg);
  buildFarm(batch);
  buildPad(batch);
  batch.build(root, true);
  for (const k of Object.keys(reg)) { reg[k].castShadow = false; root.add(reg[k]); } // cards and ceilings never cast
  return reg;
};
void at;
