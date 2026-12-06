// The whole short as one three.js scene per set: sky (day / golden / night), sun, clouds, the four painted
// sets (sets.ts), the Forma props (nell / saturn / v2 / telescope / gantry / oil-lamp glbs — the look's own
// two-tone materials + shadows) and the cast. update(id, f, camera) poses everything for shot `id` at frame f
// (a pure function of id + f).
import * as THREE from "three";
import { getInputProps, staticFile } from "remotion";
import { Kit, Ray, V, lam } from "../goddard/build";
import { ctex, cloudHD } from "../goddard/paint";
import { LIGHTS, LOOK, LightPreset, LightName } from "../goddard/lights";
import { TONE, CHAR, untone } from "../goddard/shade";
import { NOINK } from "../goddard/ink";
import { Pool, Actor, Fx, stage, ghostBegin, ghostEnd, GHOST_LAG } from "./cast";
import { buildSets } from "../goddard/sets";
import { collide, groundAt, zfightReport, propReport } from "../goddard/solids";
import { FPS, SHOTS, SH, camAt, POOL, ShotDef, clamp01, nellY, nellX, nellZ, nellTip, v2Y, satY, s1Drop, s2Drop } from "./story";
import { O, FRAME, SATURN, V2, TELESCOPE, GANTRY, LAMP } from "../goddard/layout";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// ---------------- assets ----------------
/** the Forma props, one glb each (the prop-builder agent's output, copied to public/goddard/) */
const FORMA_FILES: [string, string][] = [
  ["nell", "goddard/nell.glb"],
  ["saturn", "goddard/saturn.glb"],
  ["v2", "goddard/v2.glb"],
  ["telescope", "goddard/telescope.glb"],
  ["gantry", "goddard/gantry.glb"],
  ["oilLamp", "goddard/oil-lamp.glb"],
];
let kitP: Promise<Kit> | null = null;
export const loadKit = () => {
  if (!kitP) {
    kitP = Promise.all(FORMA_FILES.map(([name, file]) => new Promise<[string, THREE.Object3D]>((resolve) => {
      new GLTFLoader().load(staticFile(file),
        (g) => resolve([name, g.scene]),
        undefined,
        () => {
          console.warn(`[props] ${file} FAILED to load — magenta debug box rendered in its place`);
          const box = new THREE.Mesh(new THREE.BoxGeometry(0.5, 3, 0.5), new THREE.MeshBasicMaterial({ color: "#ff00ff" }));
          box.name = "debugBox";
          resolve([name, box]);
        });
    }))).then((entries) => {
      const kit: Kit = {};
      for (const [name, obj] of entries) kit[name] = obj;
      return kit;
    });
  }
  return kitP;
};

const discTex = () => ctex("sunDisc", 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 58, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
const haloTex = () => ctex("sunHalo", 256, 256, (g) => {
  const im = g.createImageData(256, 256);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const u = Math.hypot(x - 127.5, y - 127.5) / 128;
    const a = (0.55 * Math.exp(-((u / 0.25) ** 2)) + 0.35 * Math.exp(-((u / 0.6) ** 2))) * (1 - Math.min(1, Math.max(0, (u - 0.8) / 0.2)));
    const i = (y * 256 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = Math.round(255 * Math.min(1, a));
  }
  g.putImageData(im, 0, 0);
});
const starTex = () => ctex("stars", 1024, 512, (g, r) => {
  g.clearRect(0, 0, 1024, 512);
  for (let i = 0; i < 260; i++) { const a = 0.35 + r() * 0.65; g.fillStyle = `rgba(235,240,255,${a.toFixed(2)})`; g.beginPath(); g.arc(r() * 1024, r() * 512, 0.8 + r() * 1.6, 0, 7); g.fill(); }
});

/** every lens position of the film looking at its subject */
const sightLines = (): Ray[] => {
  const out: Ray[] = [];
  for (const s of SHOTS) for (let f = s.a - 8; f < s.b + 8; f += 2) {
    const c = camAt(s.id, Math.max(0, f)), o = V(...c.pos), look = V(...c.look);
    const fw = look.clone().sub(o), len = Math.min(fw.length(), 60);
    fw.normalize();
    const rt = fw.clone().cross(V(0, 1, 0)).normalize(), up = rt.clone().cross(fw);
    const ty = Math.tan((c.fov * Math.PI) / 360), tx = ty * (9 / 16);
    for (const [sx, sy] of [[0, 0], [-0.6, 0], [0.6, 0], [0, 0.6], [0, -0.4]])
      out.push({ o, d: fw.clone().addScaledVector(rt, sx * tx).addScaledVector(up, sy * ty), len, core: sx === 0 && sy === 0 });
  }
  return out;
};

/** apply one look material to every mesh of a Forma part */
const applyMat = (obj: THREE.Object3D, mat: THREE.Material) => {
  obj.traverse((o) => { if (o instanceof THREE.Mesh) { o.material = mat; o.castShadow = true; o.receiveShadow = true; } });
};

export class World {
  root = new THREE.Group();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private stars: THREE.Mesh;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunDisc: THREE.Sprite; private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private cloudMaps: Record<LightName, THREE.Texture[]>;
  private clouds: THREE.Mesh[] = [];
  private frustum = new THREE.Frustum();
  private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private reg: Record<string, THREE.Mesh>;
  private nell: THREE.Group; private saturn: THREE.Group; private v2: THREE.Group;
  private satS1: THREE.Object3D | null = null; private satS2: THREE.Object3D | null = null;

  constructor(kit: Kit) {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK);
    R.add(this.sky);
    const st = starTex(); st.wrapS = THREE.RepeatWrapping; st.repeat.set(4, 1);
    this.stars = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 16, 0, Math.PI * 2, 0, Math.PI * 0.45),
      new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, fog: false, side: THREE.BackSide }));
    this.stars.renderOrder = -0.8; this.stars.frustumCulled = false; this.stars.layers.set(NOINK);
    R.add(this.stars);
    this.sunDisc = new THREE.Sprite(new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(6.0, 4.4, 2.4), fog: false, depthWrite: false }));
    this.sunHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: new THREE.Color(1, 1, 1), fog: false, depthWrite: false, depthTest: true,
      transparent: true, blending: THREE.AdditiveBlending }));
    this.sunDisc.renderOrder = -0.5; this.sunHalo.renderOrder = 5;
    for (const m of [this.sunDisc, this.sunHalo]) { m.frustumCulled = false; m.layers.set(NOINK); R.add(m); }
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)),
      night: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.night.cloud)) };
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 130 + (i % 4) * 30;
      m.position.set(Math.cos(a) * d, 120 + (i % 4) * 38, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
    this.reg = buildSets(R, sightLines());
    if ((getInputProps() as { frameCheck?: boolean }).frameCheck) for (const l of [...zfightReport(), ...propReport()]) console.warn(l);

    // ---- the Forma props, in the look's OWN materials (two-tone lam()), placed on their marks ----
    // each World CLONES the kit: add() reparents, so two live Worlds (an xfade) would steal the props otherwise
    this.nell = new THREE.Group();
    this.nell.add(kit.nell.clone(true));
    const nellC = this.nell.children[0];
    applyMat(nellC, lam("nellSteel", () => ({ color: "#8e939a" })));
    for (const [part, col] of [["nell_frame", "#4a4a52"], ["nell_tank_oxy", "#9aa2a8"], ["nell_tank_fuel", "#8a5a3a"], ["nell_engine", "#3e3428"], ["nell_nozzle", "#4e4232"]] as [string, string][]) {
      const m = nellC.getObjectByName(part);
      if (m) applyMat(m, lam(`nell_${part}`, () => ({ color: col })));
    }
    this.nell.position.set(FRAME[0], 0.15, FRAME[2]);
    R.add(this.nell);
    this.saturn = new THREE.Group();
    const satC = kit.saturn.clone(true);
    applyMat(satC, lam("saturnWhite", () => ({ color: "#e9e6df" })));
    for (const part of ["saturn_s1", "saturn_s1_dark", "saturn_s2", "saturn_s2_dark", "saturn_s3", "saturn_s3_dark"]) {
      const m = satC.getObjectByName(part);
      if (!m) { console.warn(`[props] saturn part "${part}" missing (placeholder glb?)`); continue; }
      if (part === "saturn_s1") { this.satS1 = m; applyMat(m, lam("saturnS1", () => ({ color: "#efece5" }))); }
      else if (part === "saturn_s2") { this.satS2 = m; applyMat(m, lam("saturnS2", () => ({ color: "#e9e6df" }))); }
      else if (part === "saturn_s3") applyMat(m, lam("saturnS3", () => ({ color: "#f2efe8" })));
      else applyMat(m, lam(`${part}Mat`, () => ({ color: "#33322f" }))); // the dark interstage / engine sections
    }
    this.saturn.add(satC);
    this.saturn.position.set(SATURN[0], SATURN[1], SATURN[2]);
    R.add(this.saturn);
    this.v2 = new THREE.Group();
    this.v2.add(kit.v2.clone(true));
    const v2C = this.v2.children[0];
    applyMat(v2C, lam("v2Body", () => ({ color: "#b6bda4" })));
    for (const [part, col] of [["v2_body", "#b6bda4"], ["v2_fins", "#848c76"], ["v2_nose", "#2c2f3a"]] as [string, string][]) { // light enough to read at night
      const m = v2C.getObjectByName(part);
      if (m) applyMat(m, lam(`v2_${part}`, () => ({ color: col })));
    }
    this.v2.position.set(V2[0], 0.45, V2[2]);
    R.add(this.v2);
    const telescope = new THREE.Group();
    telescope.add(kit.telescope.clone(true));
    applyMat(telescope, lam("telescopeBrass", () => ({ color: "#a8843e" })));
    const tp = telescope.getObjectByName("telescope_tripod");
    if (tp) applyMat(tp, lam("telescopeWood", () => ({ color: "#5a4430" })));
    telescope.position.set(TELESCOPE[0], 0, TELESCOPE[2]);
    telescope.rotation.y = -0.5; // the eyepiece toward the room, the big end at the window
    R.add(telescope);
    const gantry = new THREE.Group();
    gantry.add(kit.gantry.clone(true));
    applyMat(gantry, lam("gantryRed", () => ({ color: "#8a2c26" })));
    gantry.position.set(GANTRY[0], 0.5, GANTRY[2]);
    gantry.rotation.y = Math.PI / 2; // the arms reach toward the rocket at +x local
    R.add(gantry);
    const lamp = new THREE.Group();
    lamp.add(kit.oilLamp.clone(true));
    applyMat(lamp, lam("lampBrass", () => ({ color: "#8a6a34" })));
    const chimney = lamp.getObjectByName("oil_lamp_chimney");
    if (chimney) applyMat(chimney, lam("lampGlass", () => ({ color: "#ffe9c0", transparent: true, opacity: 0.55 })));
    lamp.position.set(LAMP[0], LAMP[1] + 0.02, LAMP[2]);
    R.add(lamp);
  }

  /** camera-relative sun (frozen per shot): the mean view direction turned by az, lifted by el */
  private shotSun(id: number, s: ShotDef, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) {
      const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const az = THREE.MathUtils.degToRad(s.sunAz ?? L.az), el = THREE.MathUtils.degToRad(s.sunEl ?? L.el);
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = SHOTS[id - 1], L = LIGHTS[s.light], K = LOOK[s.light], night = s.light === "night";
    const c = camAt(id, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.15; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    cam.layers.enable(NOINK);
    // ---- the rockets fly: Nell hops into the cabbages, the V-2 climbs the night, Saturn rises and sheds stages ----
    this.nell.position.set(FRAME[0] + nellX(f), 0.15 + nellY(f), FRAME[2] + nellZ(f)); // FRAME is absolute; nellX/Z are relative deltas
    this.nell.rotation.z = nellTip(f);
    this.v2.position.y = 0.45 + v2Y(f);
    this.saturn.position.y = SATURN[1] + satY(f);
    if (this.satS1) this.satS1.position.y = s1Drop(f);
    if (this.satS2) this.satS2.position.y = s2Drop(f);
    // the lab window: the painted moon only in the night shots
    const nightShot = s.light === "night" && (id === SH.hook || id === SH.reader || id === SH.moon || id === SH.empty);
    if (this.reg.windowDay && this.reg.windowNight) { this.reg.windowDay.visible = !nightShot; this.reg.windowNight.visible = nightShot; }
    // ---- light rig: camera-relative sun frozen per shot, two-tone uniforms, shadow fit ----
    const sunDir = this.shotSun(id, s, L);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    let Rr = THREE.MathUtils.clamp(dist * 1.15 + 7, 10, 95);
    if (s.light === "golden") Rr = Math.max(Rr, 30);
    if (s.set === "pad") Rr = 160; // the rocket and the tower need one big shadow card
    this.sun.position.copy(focus).addScaledVector(sunDir, 260); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 520; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    this.sun.shadow.radius = 4;
    // light pool on the subject for this shot (story.ts POOL: world centre + radius), in view space
    const pool = POOL[id];
    if (pool) { const pv = V(pool[0], pool[1], pool[2]).applyMatrix4(cam.matrixWorldInverse); TONE.uPool.value.set(pv.x, pv.y, pv.z, pool[3]); }
    else TONE.uPool.value.set(0, 0, 0, 0);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- sky, fog, sun / moon, stars, clouds ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position); this.stars.position.copy(cam.position);
    this.stars.visible = night;
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
    scene.fog = this.fog; scene.background = null;
    const showSun = s.light !== "day";
    this.sunDisc.visible = this.sunHalo.visible = showSun;
    if (showSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sunDir, 900);
      this.sunDisc.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(night ? 1.3 : 1.7)));
      (this.sunDisc.material as THREE.SpriteMaterial).color.set(night ? new THREE.Color(2.4, 2.5, 2.8) : new THREE.Color(6.0, 4.4, 2.4));
      this.sunHalo.position.copy(this.sunDisc.position); this.sunHalo.scale.setScalar(2 * 900 * Math.tan(THREE.MathUtils.degToRad(night ? 9 : 24)));
      (this.sunHalo.material as THREE.SpriteMaterial).color.set(L.sunDisc).multiplyScalar(night ? 0.35 : 1.3);
    }
    for (let i = 0; i < this.clouds.length; i++) {
      const m = this.clouds[i], mat = m.material as THREE.MeshBasicMaterial;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      mat.map = this.cloudMaps[s.light][i % 4];
      mat.color.setScalar(night ? 0.7 : 1.1);
    }
    // ---- cast + effects ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const ci = { pos: cam.position, right, sun: sunDir, fov: cam.fov };
    ghostBegin();
    try { stage(id, t - GHOST_LAG / FPS, ci); } catch { /* the real pass reports */ }
    ghostEnd();
    const st = stage(id, t, ci);
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true;
      a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2 * (p.sy ?? 1), sc2);
      a.mesh.castShadow = L.actorShadow;
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    if ((getInputProps() as { frameCheck?: boolean }).frameCheck) {
      if (f > SHOTS[id - 1].a) {
        const mk = (c: ReturnType<typeof camAt>) => {
          const k = new THREE.PerspectiveCamera(c.fov, 9 / 16, 0.05, 1500);
          k.position.set(...c.pos); k.up.set(0, 1, 0); k.lookAt(...c.look); k.rotateZ(c.roll); k.updateMatrixWorld(); k.updateProjectionMatrix();
          return k;
        };
        const c0 = camAt(id, f - 1), k0 = mk(c0), k1 = mk(camAt(id, f));
        const d = Math.hypot(c0.look[0] - c0.pos[0], c0.look[1] - c0.pos[1], c0.look[2] - c0.pos[2]);
        const fwd = new THREE.Vector3(), rt = new THREE.Vector3(), upv = new THREE.Vector3(), pt = new THREE.Vector3(), a0 = new THREE.Vector3();
        k0.getWorldDirection(fwd); rt.setFromMatrixColumn(k0.matrixWorld, 0); upv.setFromMatrixColumn(k0.matrixWorld, 1);
        const hy = Math.tan((c0.fov * Math.PI) / 360) * d, hx = hy * (9 / 16);
        let sum = 0;
        for (const dk of [1, 2]) for (const gx of [-0.6, 0, 0.6]) for (const gy of [-0.6, 0, 0.6]) {
          pt.copy(k0.position).addScaledVector(fwd, d * dk).addScaledVector(rt, gx * hx * dk).addScaledVector(upv, gy * hy * dk);
          a0.copy(pt).project(k0); const b = pt.clone().project(k1);
          sum += Math.hypot((b.x - a0.x) * 360, (b.y - a0.y) * 640);
        }
        console.warn(`CAMSPD|${f}|${id}|${(sum / 18).toFixed(1)}`);
      }
      for (const p of st.places) {
        const who = p.key.split("|")[1] ?? "?", sit = p.key.includes('"mode":"sit"'), sc = p.scale ?? 1;
        const hits = collide(p.x, p.y + (sit ? 0.15 : 0.06) * sc, p.y + (sit ? 0.95 : 1.5) * sc, p.z, (sit ? 0.12 : 0.15) * sc)
          .filter((s2) => !(sit && /chair|bench|deskWood/i.test(s2.n) && (p.z <= s2.a[2] + 0.15 || /wagon/.test(s2.n))));
        for (const s2 of hits) console.warn(`COLLIDE|${f}|${id}|${who}|${s2.n}@${s2.a.map((v2) => v2.toFixed(2))}`);
        const g = groundAt(p.x, p.z, p.y);
        if (!sit && p.y < g - 0.002) console.warn(`FLOOR|${f}|${id}|${who}|sinks ${(g - p.y).toFixed(3)}`);
      }
      for (const p of st.places) {
        const sc2 = p.scale ?? 1, who = p.key.split("|")[1] ?? "?";
        let x0 = Infinity, x1 = -Infinity, y1 = -Infinity, behind = false;
        for (const sx of [-0.3, 0.3]) for (const hy of [0.05, 1.85]) {
          this.v.set(p.x, p.y + hy * sc2, p.z).addScaledVector(right, sx * sc2).project(cam);
          if (this.v.z > 1) behind = true;
          x0 = Math.min(x0, this.v.x); x1 = Math.max(x1, this.v.x); y1 = Math.max(y1, this.v.y);
        }
        if (behind || x1 < -1 || x0 > 1) continue;
        const cx = (x0 + x1) / 2, cut = x0 < -1 || x1 > 1 || y1 > 1;
        if (cut || Math.abs(cx) > 0.62) console.warn(`FRAMECHK|${f}|${id}|${who}|${x0.toFixed(2)}|${x1.toFixed(2)}|${y1.toFixed(2)}|${cut ? "CUT" : "EDGE"}`);
      }
    }
    let fi = 0;
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const fxm = this.fx(fi++);
      fxm.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      fxm.use(p.mode ?? "cut", p.tint ?? 1);
      fxm.mesh.visible = true;
      fxm.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) fxm.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else if (p.wallYaw !== undefined) fxm.mesh.rotation.set(0, p.wallYaw, p.rot ?? 0);
      else { fxm.mesh.quaternion.copy(cam.quaternion); fxm.mesh.rotateZ(p.rot ?? 0); }
      fxm.mesh.scale.set(p.w, p.h, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < ai; i++) this.actors[i].bind();
    for (let i = 0; i < fi; i++) this.fxs[i].bind();
    return focus;
  }
}
void clamp01;
