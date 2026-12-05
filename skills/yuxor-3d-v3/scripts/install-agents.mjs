#!/usr/bin/env node
// Copies this skill's agent definitions into Claude Code's agents folder, where they become subagent types.
//   node <skill>/scripts/install-agents.mjs [--dest <folder>] [--dry]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, "..", "agents");
const USAGE = `usage: node scripts/install-agents.mjs [--dest <folder>] [--dry]
  --dest <folder>  agents folder to write to (default: <home>/.claude/agents)
  --dry            only print what would be written
  -h, --help       show this help`;
const argv = process.argv.slice(2);
if (argv.includes("-h") || argv.includes("--help")) {
  console.log(USAGE);
  process.exit(0);
}
const known = new Set(["--dest", "--dry"]);
if (argv.some((a) => !known.has(a)) || argv.includes("--dest") && !argv[argv.indexOf("--dest") + 1]) {
  console.error(USAGE);
  process.exit(2);
}
const dry = argv.includes("--dry");
const at = argv.indexOf("--dest");
const home = process.env.HOME || process.env.USERPROFILE || "";
const dest = at >= 0 ? path.resolve(argv[at + 1]) : path.join(home, ".claude", "agents");

for (const name of fs.readdirSync(src).filter((f) => f.endsWith(".md"))) {
  const out = path.join(dest, name), text = fs.readFileSync(path.join(src, name), "utf8");
  const state = !fs.existsSync(out) ? "new" : fs.readFileSync(out, "utf8") === text ? "same" : "updated";
  if (state !== "same" && !dry) {
    fs.mkdirSync(dest, { recursive: true });
    fs.writeFileSync(out, text);
  }
  console.log(`${state.padEnd(8)} ${out}`);
}
console.log(dry ? "(dry run, nothing written)" : "Done. Start a new Claude Code session to use the agent type.");
