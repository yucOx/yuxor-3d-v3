// Final render behind the FX gate (cartoon-3d-short SKILL.md, "Pre-render QA gate").
// usage: node scripts/render_final.mjs <Composition> <out.mp4> <gateDir> [--range 0-149] [--check 100] [--concurrency n]
//   - refuses to start unless <gateDir>/fx_gate.md is ALL GREEN
//   - renders with the SAME browser + GL as the gate stills (Linux: Remotion headless + vulkan; Windows/macOS:
//     Chrome + ANGLE). The CLI default GL produced a final
//     with no ink / lens / grade on Tiga Jenderal (2026-11-04) while stills looked right.
//   - collects "[FX] <name> active" from the render's browser log; a missing effect = FAIL
//   - pulls the --check frame from the mp4 and compares it with the gate's f<check>_on.png / f<check>_no-<fx>.png:
//     the final must be closer to ON than to every OFF still, else an effect is missing in the real render.
//     It also checks the frame count and that the frame is close to ON outright, so a blank canvas (a lost
//     WebGL context) cannot pass as a master.
//   - Linux: the first attempt uses 4 tabs (measured ~3x faster: 2,363 2K frames in 43 s vs 142 s with one;
//     8 tabs ran out of VRAM on an 8 GB card). If the render throws or the check fails, it retries with one tab,
//     the setting that has always rendered cleanly. Pass --concurrency N to change the first attempt; one tab
//     remains the last resort. On Windows/macOS the first attempt uses Remotion's default, then one tab.
//   - No GPU: set REMOTION_GL=swangle. Software WebGL runs on the CPU and is far slower (a 2,363-frame 2K
//     master took ~76 min on a 32-core machine vs 43 s on the GPU); use it for previews/proxies, not masters.
//     Software mode defaults to one tab, because more tabs only contend for the same CPU.
//   - fx_diff.py needs Pillow. PYTHON defaults to .venv/bin/python when it exists, else python3; set PYTHON
//     to a different interpreter if Pillow lives there.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
const TMP = process.env.REMOTION_TMP || (await import("node:os")).tmpdir();
fs.mkdirSync(TMP, { recursive: true }); process.env.TEMP = process.env.TMP = TMP;
const { bundle } = await import("@remotion/bundler");
const { renderMedia, selectComposition } = await import("@remotion/renderer");

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const [comp, out, gateDir] = args;
if (args.includes("--help") || args.includes("-h") || !comp || !out || !gateDir) {
  console.log("usage: node scripts/render_final.mjs <Composition> <out.mp4> <gateDir> [--range 0-149] [--check 100] [--concurrency n] [--scale 4/3] [--fx a,b]");
  process.exit(args.includes("--help") || args.includes("-h") ? 0 : 1);
}
// the effects to prove: by default every effect the gate tested (its "effect: <name>" rows), so a short with a zoom blur
// checks the zoom in the final too; --fx overrides
const gateFx = (() => { try { return [...fs.readFileSync(path.join(args[2], "fx_gate.md"), "utf8").matchAll(/\| effect: (\w+) \|/g)].map((m) => m[1]); } catch { return []; } })();
const FX = opt("--fx", gateFx.length ? gateFx.join(",") : "ink,lens,bloom,grade").split(",");
const range = opt("--range", null)?.split("-").map(Number) ?? null;
const check = Number(opt("--check", "300"));
const gate = fs.readFileSync(path.join(gateDir, "fx_gate.md"), "utf8");
if (!gate.includes("ALL GREEN")) { console.error("FX gate is not green: run scripts/fx_gate.mjs first"); process.exit(1); }
if (!fs.existsSync(path.join(gateDir, `f${check}_on.png`))) { console.error(`no gate stills for frame ${check}: run fx_gate.mjs --frames ${check},...`); process.exit(1); }
if (range && (check < range[0] || check > range[1])) { console.error(`--check ${check} is outside --range ${range[0]}-${range[1]}`); process.exit(1); }

// Chrome to render with: CHROME_PATH if set, else the usual Windows/macOS/Linux install, else null (Remotion uses its own browser)
const CHROME_CANDIDATES = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium",
];
const OS_DEFAULT_BROWSER = process.platform === "linux" ? null
  : (CHROME_CANDIDATES.find((p) => fs.existsSync(p)) || null); // linux: Remotion headless shell (system chrome + vulkan fails)
const browserExecutable = process.env.CHROME_PATH === "none" ? null : (process.env.CHROME_PATH || OS_DEFAULT_BROWSER);
// LINUX: vulkan (headless ANGLE/vulkan works, angle/swiftshader fail); WINDOWS/macOS: angle. Env override.
const OS_DEFAULT_GL = process.platform === "linux" ? "vulkan" : "angle";
const chromiumOptions = { gl: String(process.env.REMOTION_GL || OS_DEFAULT_GL).toLowerCase() };
const VENV_PY = path.resolve(process.platform === "win32" ? ".venv/Scripts/python.exe" : ".venv/bin/python");
const PYTHON = process.env.PYTHON || (fs.existsSync(VENV_PY) ? VENV_PY : (process.platform === "win32" ? "python" : "python3"));
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.BRIDGE_ENTRY || "src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable, chromiumOptions });
const scale = Number(opt("--scale", "1.3333333333333333"));

const explicitConc = opt("--concurrency", null);
const firstConc = explicitConc === null ? null : Number(explicitConc);
if (firstConc !== null && (!Number.isInteger(firstConc) || firstConc < 1)) {
  console.error("--concurrency must be a positive integer");
  process.exit(1);
}
// Fast first, safe last. A blank canvas from a lost WebGL context fails the check and lands on the one-tab retry.
// Software WebGL (swangle) is CPU-bound: extra tabs only contend, so it starts and stays on one tab.
const softwareGL = ["swangle", "swiftshader"].includes(String(chromiumOptions.gl).toLowerCase());
const attempts = explicitConc !== null
  ? [...new Set([firstConc, 1])]
  : (softwareGL ? [1] : (process.platform === "linux" ? [4, 1] : [null, 1]));
const expectedFrames = range ? range[1] - range[0] + 1 : composition.durationInFrames;
const tempOut = (conc) => out.replace(/\.mp4$/i, "") + `.c${conc ?? "auto"}.mp4`;
const remove = (file) => { try { fs.rmSync(file, { force: true }); } catch { /* already gone */ } };
const frameCount = (file) => {
  try {
    return parseInt(execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-count_packets",
      "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", file], { encoding: "utf8" }).trim(), 10);
  } catch { return -1; }
};
const diff = (a, b) => {
  try {
    return JSON.parse(execFileSync(PYTHON, ["-I", path.resolve("scripts/fx_diff.py"), a, b], { encoding: "utf8" }));
  } catch (e) {
    console.error(`fx_diff.py failed. Set PYTHON to a Python with Pillow installed (pip install pillow).\n${e.stderr || e.message}`);
    throw e;
  }
};
// Cross-run resample/denoiser noise reaches ~32 on thin-edge-heavy scenes (references/lessons.md), while a
// blank canvas measured ~125. 60 keeps this a catastrophic-loss detector, not a pixel-exact gate.
const MAX_ON_DIFF = 60;

const validate = (file, logs) => {
  const rows = [];
  let ok = true;
  for (const n of FX) {
    const y = logs.has(`[FX] ${n} active`);
    if (!y) ok = false;
    rows.push([`log: ${n}`, y ? "OK" : "FAIL", y ? "printed during the final render" : "never printed"]);
  }
  if (!ok) return { ok: false, rows, reason: "a render effect never printed" };
  if (!fs.existsSync(file) || fs.statSync(file).size === 0) return { ok: false, rows, reason: "no output file" };
  const n = frameCount(file);
  if (n !== expectedFrames) {
    rows.push(["frame count", "FAIL", `${n} != ${expectedFrames}`]);
    return { ok: false, rows, reason: `${n} frames, expected ${expectedFrames}` };
  }
  const idx = check - (range ? range[0] : 0);
  const vf = path.join(gateDir, `final_f${check}.png`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", file, "-vf", `select=eq(n\\,${idx}),scale=540:960:flags=area`, "-frames:v", "1", vf]);
  const dOn = diff(vf, path.join(gateDir, `f${check}_on.png`)).mean;
  if (dOn > MAX_ON_DIFF) {
    rows.push([`final frame ${check} vs gate ON`, "FAIL", `mean |d| ${dOn.toFixed(2)} > ${MAX_ON_DIFF}: blank or wrong canvas`]);
    return { ok: false, rows, reason: `frame ${check} does not match the gate (mean |d| ${dOn.toFixed(2)})` };
  }
  for (const n of FX) {
    const offPng = path.join(gateDir, `f${check}_no-${n}.png`);
    if (diff(path.join(gateDir, `f${check}_on.png`), offPng).pct < 0.5) { rows.push([`final frame ${check} vs ${n} OFF`, "n/a", `${n} does not show in frame ${check} (proved by the gate on another frame)`]); continue; }
    const dOff = diff(vf, offPng).mean;
    const y = dOn < dOff;
    if (!y) ok = false;
    rows.push([`final frame ${check} vs ${n} OFF`, y ? "OK" : "FAIL", `mean |d| to ON ${dOn.toFixed(2)} vs to ${n}-OFF ${dOff.toFixed(2)}`]);
  }
  return { ok, rows };
};

const attemptNotes = [];
let result = { ok: false, rows: [], reason: "no render attempted" };
for (let i = 0; i < attempts.length; i++) {
  const conc = attempts[i];
  const file = tempOut(conc);
  remove(file);
  const label = conc === null ? "Remotion default" : `${conc} tab${conc === 1 ? "" : "s"}`;
  console.log(`\nrender attempt ${i + 1}/${attempts.length}: ${label}`);
  const logs = new Set();
  let last = -1;
  try {
    await renderMedia({
      composition, serveUrl, codec: "h264", crf: 16, scale, outputLocation: file,
      browserExecutable, chromiumOptions, timeoutInMilliseconds: 300000, ...(range ? { frameRange: range } : {}),
      ...(conc === null ? {} : { concurrency: conc }),
      onBrowserLog: (l) => { if (l.text.includes("[FX]")) logs.add(l.text.trim().replace(/ \(.*\)$/, "")); },
      onProgress: ({ progress }) => { const p = Math.floor(progress * 20); if (p !== last) { last = p; console.log(`render ${Math.round(progress * 100)} %`); } },
    });
  } catch (e) {
    const msg = String(e.message || e).slice(0, 200);
    console.error(`  render failed: ${msg}`);
    attemptNotes.push(`${label}: render failed (${msg})`);
    result = { ok: false, rows: [["render", "FAIL", msg]], reason: `render failed: ${msg}` };
    remove(file);
    if (i < attempts.length - 1) await new Promise((r) => setTimeout(r, 2000));
    continue;
  }
  try {
    result = validate(file, logs);
  } catch (e) {
    remove(file);
    throw e; // a missing Pillow/ffmpeg is not a render failure, so do not retry it
  }
  if (result.ok) {
    try {
      fs.renameSync(file, out);
    } catch {
      remove(out);
      fs.renameSync(file, out);
    }
    attemptNotes.push(`${label}: OK`);
    break;
  }
  console.error(`  check failed: ${result.reason}`);
  attemptNotes.push(`${label}: check failed (${result.reason})`);
  remove(file);
  if (i < attempts.length - 1) await new Promise((r) => setTimeout(r, 2000));
}

const rows = result.rows.length ? result.rows : [["render", "FAIL", result.reason]];
const md = [
  `# Final render check: ${comp} -> ${out}`,
  "",
  "## Attempts",
  ...attemptNotes.map((a) => `- ${a}`),
  "",
  "| check | status | evidence |",
  "|---|---|---|",
  ...rows.map((r) => `| ${r.join(" | ")} |`),
  "",
  result.ok ? "**ALL GREEN: render has every effect.**" : "**NOT GREEN: the render failed its checks; do not deliver it.**",
].join("\n");
const checkMd = /\.mp4$/i.test(out) ? out.replace(/\.mp4$/i, "_fxcheck.md") : `${out}_fxcheck.md`;
fs.writeFileSync(checkMd, md + "\n");
console.log("\n" + md);
process.exit(result.ok ? 0 : 1);
