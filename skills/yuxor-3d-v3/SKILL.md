---
name: yuxor-3d-v3
description: Make a ~55-70 s vertical cartoon story short ("2D characters in a 3D world", rendered with three.js in Remotion). Looks - painted (rail, bridge, palace), PBR (court), diorama (our house style), Minecraft voxel. Use for any story short with cartoon characters in 3D, formula-B (mocked then proven right) or formula-C (how you invented X) stories, or "use the yuxor skill".
---

# Cartoon 3D story short (three.js + Remotion)

Proven example: **The Bridge That Fell for a Song** — an original 67 s short about the 1831 Broughton bridge
and 74 soldiers marching in step.
- Code: `src/videos/bridge/` of the Remotion project (composition `BridgeShort`, 1080x1920, 30 fps).
- Style research: `references/`.

The style reference is a channel studied privately. **Never upload, publish or send those videos.**
**Never copy their scripts, characters or shots.** Story, characters and voice are always OUR OWN.
**Never say the channel's name in a voice-over or description.**

## User rules (non-negotiable)
- **Embedded single-line subtitles are the DEFAULT** (`templates/tr-subtitle/Subtitle.tsx` -> `<SubtitleTrack words={WORDS} />`;
  disable with inputProps `{ subs: false }`). The separate green-screen clip (skill `yuxor-3d-v3-captions`) is OPT-IN, only when
  the user explicitly asks. No title cards, no labels.
- Language comes from the script preamble (`Language:` / `Bahasa:`); default English.
- Voice: one steady tone, flowing without pauses.
- Jokes are researched real facts.
- Standard mix (single standard): music +3 dB, SFX -6 dB, voice unchanged. SFX = free recordings only.
- Review pass threshold: 8.5 per category. One light round for new projects, max 2 for full review.
- Nobody is ever frozen: idle at all times, extras included.
- Characters and mobs stay in the Shorts safe zone (top 8, right 16, bottom 25, left 4 %).
- Final export 2K vertical: 1440x2560, `--scale 1.3333333333333333`.
- Save after every step. "Just do it" once the script is approved.

## Read first (cheap, mandatory, before step 1)
1. `references/lessons-summary.md` — the silent failures and one-line commands that cost a whole render.
2. `gold/LESSONS.md` (≤ 60 lines) and `gold/ref_cards/<style>.json` (today: `ink-painted.json`).
   Start from the gold parameters, never from zero.
`references/lessons.md` (full log, newest at the bottom) is on demand. When a lesson there disagrees with this file,
the lesson is new: move it into the file that owns that rule, then follow it. It is on demand: open it only when
the summary does not cover a problem.

## Modular references (read only the file for the task)
| Task | File |
|------|------|
| Index of the bible (style, characters, environment, camera, modes) | `bible/README.md` |
| Director mode, token rules, stages, templates, hard rules | `references/WORKFLOW.md` |
| Story beats, Formula B, Formula C (evolution ladder), script, thumbnails, colour script | `references/STORYTELLING.md` |
| toon.ts, cast.ts, cardshade.ts, poses, acting numbers | `bible/characters.md` |
| Spring rig for leads (rig.ts: overlap, planted feet, weight shift, eyes first) | `bible/characters.md` "Rig layer" |
| Default face (v3.3 emote, 33 names), wide head v3, bald by default (hair only when the story needs it) | `bible/characters.md` "Face v3.3" |
| Framing, camera grammar, story.ts data structure, readability traps | `bible/camera.md` |
| Sets, lighting, world, paint, build, measured targets, assets | `bible/environment.md` |
| Composer order, effects, QA gate, render scripts, disk, delivery | `references/RENDERING.md` |
| Voice (ElevenLabs or local TTS), SFX, music, mix, sound-off test | `references/AUDIO.md`; local engine choices and tested models: `references/TTS_MODELS.md` |
| Review rounds, script gates, final audit, look-match loop | `references/QUALITY_ASSURANCE.md` |
| Director plan: script -> validated animation plan, preview.md, gap report | `references/DIRECTOR.md` |
| PBR look (no world ink, HDRI/IBL, bevelled masonry, lit cards), its traps, the look-match round loop, the diorama style knobs | `bible/modes/pbr.md` |
| Motion presets (expressions, acting, mob, camera) + review rubric; plans name them instead of inventing motion | `presets/` (+ `bible/modes/minecraft.md`, "Motion presets") |
| Painted look numbers (ink, lens, bloom, grade) | `bible/modes/painted.md` |
| Minecraft environment mode: voxel sets from local Minecraft assets, asset extractor + manifest, VoxelSet schema, `mc-validate`, voxel renderer + `mc-preview` stills, 3D mobs + props + 2D cast cards, director plans voxel sets from SCRIPT.md (`World: minecraft`), phase status | `bible/modes/minecraft.md` |
| Start a film from the goddard template: setup commands, what to keep and replace, how Forma props are wired, beats and numbers | `templates/goddard/README.md` |
| Forma props: build order with the `prop-builder` agent, brief format, prop library, pipe examples, export, loading in Remotion, verified gotchas | `templates/forma/README.md`, `templates/forma/BRIEF.md`, `templates/forma/library/index.md` |
| Turkish voice paths, script rules, embedded single-line subtitles | `templates/tr/README.md`, `templates/tr-subtitle/README.md` |


## Linux + Turkish pipeline (validated 2026-12-04, Ubuntu + RTX 4050)

1. **GL:** AUTOMATIC now — all render scripts default by platform (linux → `vulkan`, win/mac → `angle`);
   `REMOTION_GL` remains as an override. (Headless linux `angle`/`swiftshader` cannot create a WebGL context.)
2. **Browser:** AUTOMATIC now — on linux the scripts force Remotion's own chrome-headless-shell (system Chrome
   headless + vulkan fails); `CHROME_PATH=none` forces it manually, any other value picks that browser.
   Windows/macOS keep the system-Chrome candidates.
3. **Version pins (do not drift):** `three@0.170.0`, `postprocessing@6.36.6`,
   `@react-three/postprocessing@3.0.4`. Unpinned newer @react-three/postprocessing renders BLANK frames
   under headless Remotion. Verify: `npm ls postprocessing three @react-three/postprocessing` — one copy each.
4. **Validated:** stills of the rail look render clean on this combo (1080x1920, ~1.5 s/frame).
5. **Turkish voice + embedded subtitles.** Three voice paths; every path writes the story's
   `words.json` in the rail shape `{w, s, e, beat}` into `<script folder>/voice/`:
   - `templates/scripts/eleven_voice.py` (upstream's, the rail pipeline's own path) — ElevenLabs
     request -> approve -> generate gate, one request per beat with the neighbouring lines as
     context. Key: `ELEVENLABS_API_KEY`. NOT yet run here on Turkish.
   - `templates/scripts/gen_voice.py` — ONE take for the whole script, engine-independent:
     `--engine elevenlabs` (character alignment), `--engine openai` (an OpenAI-compatible local
     server such as Kokoro-FastAPI, Speaches, LocalAI or Chatterbox-TTS-Server) or
     `--engine command` (Piper and other CLIs). It resolves `{{spoken|shown}}` numbers and writes
     `voice.wav`, `words.json` and `voice_meta.json`. Local word times come from the server's
     timestamps when it has them (`--captions-url`, `--timestamps-json`), else faster-whisper or
     whisper.cpp (`--align auto|backend|faster-whisper|whisper.cpp`). `--dry-run` prints the
     spoken text and warns about digits without spending quota. `beat` is the line number from 0,
     as the goddard template numbers it (`--beat-from 1` for rail). Examples:
     `templates/tr/README.md`. Turkish models tested through the real pipeline (Ahenk, Ahenk Cep,
     Trendyol-TTS, Qwen3 Turkish, Pocket TTS Turkish, FreyaTTS-small; full-length takes with
     Chatterbox Multilingual V3, XTTS-v2 and S2-Pro), their licences and the wrapper contract:
     `references/TTS_MODELS.md`.
   - `templates/scripts/chatterbox_tts.py` and `templates/scripts/ahenk_cep_tts.py` are ready
     `--engine command` wrappers (stdin -> 48 kHz WAV). Chatterbox splits long text at sentences;
     pass a native Turkish `--ref` because its built-in voice is English-accented. Ahenk Cep
     downloads its HF snapshot and needs no local path.
   - `templates/scripts/assemble_take.py` joins per-line WAVs with pauses, can atempo to a target
     duration, peak-normalises and writes a report; `templates/scripts/asr_wer.py` transcribes a take
     and prints a WER against the script (numbers inflate it; read the transcript).
   - `templates/scripts/make_words_ts.py` writes the template's `words.ts` from a take's
     `words.json`; `templates/scripts/with_take.sh` swaps a take into `<voice>/`, regenerates
     `words.ts`, runs a command and restores the canonical files byte-for-byte (`--keep` leaves it).
   - `templates/scripts/words_from_voice.py` — word timings for an existing `voice.wav`
     (faster-whisper by default, or whisper.cpp), aligned to the script; accepts the table, the
     `%%%` line script and the number tokens.
   - **Numbers are spoken in words.** Text-to-speech misreads digits in Turkish (years, decimals, model
     names). Write each one as a token, spoken form first and shown form second: `{{bin dokuz yirmide|1920'de}}`.
     The voice says the first form; `words.json`, the subtitles and the `B()` anchors carry the second. Keep a
     suffix inside the token on both sides. Rules and examples: `templates/tr/README.md`.
   Python packages for local alignment are optional (`templates/scripts/requirements-voice.txt`); the scripts
   need numpy and ffmpeg, and faster-whisper can be replaced by whisper.cpp.
   Details and script rules: `templates/tr/README.md`. Embedded single-line subtitles:
   `templates/tr-subtitle/Subtitle.tsx` (default on; `{ subs: false }` hides them).


> **SKELETON vs FILM SOURCE — do not confuse them (new-topic trips).** When a project is bootstrapped by
> cloning an existing Remotion project, its `src/videos/*` still contains THAT film's story (script, anchors,
> casts, world). For a new topic: copy THIS skill's proven template (`templates/goddard/` by default, see "Templates") into
> `src/videos/<name>/`, DELETE the old film folders, and wire the new script in. The templates anchor
> beats with `B(beat, "word", k)` calls that THROW if `stories/<slug>/voice/words.json` lacks the word —
> harvest every `B(...)/L(...)/BE(...)/`at(beat, "word")`` call from ALL template .ts files (story.ts AND
> cast.ts/layout.ts — casting code also queries word times), fabricate timings, then re-time with real TTS/whisper.
> Turkish voice and the embedded subtitles: see "Linux + Turkish pipeline", item 5.

## Props: Forma and the prop-builder agent

Forma is a headless modelling kernel (Rust, GPL-3.0) with a short pipe language. Use it ONLY as an external prop
generator: it writes `.glb` files that three.js loads. It does not animate, light or render video — everything
that moves stays in the three.js/Remotion templates. Call it as a CLI subprocess; never add the `forma-3d` npm
package as a dependency of these MIT templates.

This is the default route for the story's hero object and for set furniture: anything with shells, lids, threads,
bevels or more than two primitives (dishes, jars, lamps, instruments, machines, vehicles, buildings that matter
to the story). Build in three.js code only what is trivially one box, one cylinder or a flat surface, plus the
world shell, terrain and characters (they are drawn cards). When you decide that a prop is too plain for Forma,
say so in one line to the user; never silently model everything yourself.

**Build order (the two run in parallel):** the main session writes the story and the cast while the `prop-builder`
agent builds the props. Nothing has to be installed for it. Launch it in the current session with the Agent tool:
- if `prop-builder` is listed among the available agent types, use `subagent_type: "prop-builder"`;
- otherwise use `subagent_type: "general-purpose"` with `model: "sonnet"` and this prompt:
  `You are the prop-builder. Read <skill folder>/agents/prop-builder.md and follow it as your instructions.
  Brief: <path of the filled BRIEF.md>. Skill folder: <skill folder>.`

`<skill folder>` is the folder this SKILL.md was loaded from. Both ways run the same instructions. The second
way has been run once end to end: two props built to the format below, nothing written outside the output folder.

1. **Order.** Fill `templates/forma/BRIEF.md`: one block per prop with what it is, its real size, the parts that
   move or get their own colour, which side is the front and how close the camera gets. Check
   `templates/forma/library/index.md` first and name the props to reuse. Hand the brief to `prop-builder` in the
   background.
2. **Build.** The agent returns, per prop, the pipe source `<prop>.forma`, `<prop>.glb` and a 4-view studio
   preview, plus a short report. It never places props and never picks materials.
3. **Assemble (main session).** Compare the preview with the brief; if it is off, fix the brief and re-order that
   prop. Copy the glb to `public/<film>/`, load it with `useFormaProps()` from `templates/forma/FormaProps.tsx`,
   give the parts the look's own materials, and run the hero-prop look sheet of pipeline step 5.
   Worked example of the whole wiring: `templates/goddard/video/world.ts` (`FORMA_FILES`, `loadKit`, `applyMat`)
   and `templates/goddard/props/` (the brief that produced five props, with their sources and previews).
4. **Keep.** After the film, generic props go into `templates/forma/library/` (source + preview + one row in
   `index.md`).

Without the agent (one simple prop): write `props.forma` yourself and run
`npx -y -p forma-3d forma-3d eval --scene --strict --out public/<film>/props.glb props.forma`, then the shape
check `npx -y -p forma-3d forma-3d render --scene --out props.png props.forma` (4-view studio PNG). Always pass
`--scene`: without it only the last part is exported, merged into one unnamed mesh.

- Nothing to install: `npx -y -p forma-3d forma-3d spec` prints the language reference.
- `templates/forma/demo.tsx` is a standalone turntable composition for the look check.
- Colour hints: every part the agent writes ends with a colour role (`mat("primary", color=(r, g, b))`; roles
  primary / secondary / trim / accent / emissive) and `useFormaProps()` hands that role and colour to
  `make(name, hint)`, so the look's material starts from the modeller's colour. Verified once with an example prop.
- `templates/forma/examples/`: five multi-part exemplars (Apache-2.0, from nexu-io/opengame; metres). The agent
  reads two before modelling and writes the same header block (`@title`, `@desc`, `@movable`, `@param`).
- Verified here (forma-3d 0.4.5): the glb is in METRES and Y-up whatever `units()` says and carries NO materials
  unless the script calls `mat()`; Forma itself is Z-up, so `box(w, d, h)` takes the HEIGHT last; primitives are
  centred on the origin (`z0=0` puts the base on z = 0); the prop's front faces `-Y` in Forma and becomes `+Z`
  (three.js's default camera side) in the glb; `bevel(vertical, w)` matches 0 edges on a cylinder (use `top_rim` /
  `bottom_rim`; `all` works on boxes) and a too-wide bevel is silently clamped (watch for WARN).
  Details: `templates/forma/README.md`.
- MCP, optional: `npx -y -p forma-3d forma-3d-mcp` serves the same engine over stdio (`eval`, `inspect`, `tx`,
  `export`). Same results as the CLI; register it in Claude Code only if you prefer tool calls over Bash.
- In the look: a Forma tower rendered cleanly through the rail look in a smoke test
  (`docs/demo/forma-in-look.jpg`), and five Forma props ordered from `prop-builder` for the first complete v3
  film (rockets and a launch tower; frames in `docs/demo/ours/goddard-tr.jpg`).
  `docs/demo/forma-props-remotion.jpg` is the plain `MeshToonMaterial` demo.

## Templates
- **Goddard** (`templates/goddard/`) — the default for a new film. The first complete v3 film ("Ay Profesörü",
  Turkish and English), made with this skill's way of working: Forma props loaded in `world.ts` (`FORMA_FILES`)
  and placed from `layout.ts`, `solids.ts` feeding `frame_check`, embedded subtitles wired in `Bridge.tsx`,
  numbers spoken in words and shown as digits. Start from its README: it lists what is machinery (keep) and
  what is story (replace: `story.ts`, `cast.ts`, `sets.ts`, `layout.ts`, `filmfx.ts`, `words.ts`, the props,
  the scripts). Its props declare `units("cm")`, so their glb is in metres and nothing is scaled at placement.
- **Catdrop** (`templates/catdrop/`) — "Gökten Kedi Yağdı", made with Codex on the goddard machinery. Take it
  when the film needs what goddard does not show: an outdoor world built in code (sky, clouds, a field),
  characters drawn at runtime (cat, rat, farmer), or a plan-driven story. `story/shots.json` holds the cuts in
  ticks (60 per second, two per frame at 30 fps); `story.ts` reads it and runs one camera function for every
  shot. Its five machinery files are copied from goddard, not kept here. Start from its README.
- **Vasa** (`templates/vasa/`) — "Vasa · Yarım Kalan Deney", made with Codex on the catdrop bridge, Turkish
  and English (`video_en/` keeps the second language: the same cut, other words). Take it
  when the hero prop is too large or too jointed for a Forma script: `props/ship.js` is a three.js function
  (`buildShip()`: a 48 m hull, four sails as separate groups) ordered from `prop-builder` as code, with a
  six-angle sheet from `props/sheet.py`. One world is staged from the narration beat (`times.json`), the
  crowd is drawn with `toon.ts`, and `flood.ts` builds an interior set. Its five machinery files are
  copied from goddard. Start from its README.
- **Emu** (`templates/emu/`) — "Avustralya Kuşlara Nasıl Yenildi" (the Emu War), made with Codex on the
  rail machinery, Turkish and English. Take it for characters that act with the rail rig (soldiers, a
  farmer), a flock of cloned cards, a shot plan in a JSON file (`story/plan.json`: frame range, anchor
  word, camera move, action) or a Forma prop packed as static arrays (`props/pack.py` writes
  `models/lewis.json`, so the film imports it instead of loading a glb at render time). Its `toon.ts` is
  rail's with three lines changed (a straw hat takes the `cap` colour). Start from its README.
- **Rail** (`templates/rail/`) — upstream's base. The goddard template was built from it and carries the same
  machinery; rail keeps upstream's own film and numbers beats from 1 (0 in goddard). Port upstream's upgrades
  from here into bridge and palace after each short.
- **Bridge** (`templates/bridge/`) — river bridge, 1831 Broughton setting.
- **Palace** (`templates/palace/`) — indoor/outdoor intrigue, night scenes, Javanese setting.
- **Court** (`templates/court/`) — the PBR look: no world ink, HDRI light + shadowing sun, instanced bevelled
  masonry, dense grass, AO + thin-lens DOF + bloom, lit cards with costume overlays. Castle/gate courtyard set.
  Read `bible/modes/pbr.md` first. Its toon.ts has hats mop/dome, crest, bigBeard, hbelt, skirt, drill, crouch:
  port them to rail when a rail short needs them.
- **Diorama** (`templates/diorama/`) — OUR OWN house style (approved 2026-11-11), built on court:
  - paper-cutout cards (white margin, cut edge, cast shadow) in a warm toy model;
  - macro DOF, cameras above looking down, dirt spots under the cast.
  - Read its README and the diorama section of `bible/modes/pbr.md`.
  - Use it when the user wants "our style" or the diorama look.

## Pipeline (stages, details and numbers are in the modular files)
1. Topic and facts (one surprising true story with a physical cause and effect). Every claim gets a row in `sources.md`
   (link the user can open); the user checks sources before the voice (`references/STORYTELLING.md`).
2. Read first (above).
3. Script: `SCRIPT.md` + `words.json`, then the director plan, then straight to the build (no thumbnail storyboard:
   user rule 2026-11-16; the director plan's `review.md` is the per-word picture plan).
   For Turkish, every number in the narration goes in as a `{{spoken|shown}}` token (item 5 of "Linux + Turkish
   pipeline"): the voice says it in words, the subtitle shows the digits.
   Director plan: `npm run director -- plan stories/<slug>/SCRIPT.md --lean`; this session writes the draft it asks
   for, reruns until exit 0, and reads `out/director/<slug>/review.md`. The loop is in `references/DIRECTOR.md`.
4. Shot plan in `story.ts` (copy the right template to `src/videos/<name>/` — for goddard follow its README —
   and register the composition in `src/Root.tsx`).
5. **Props first, then the world.** Right after the script is approved, before any world code: list the story's
   hero object and its set furniture, fill the prop brief (`templates/forma/BRIEF.md`) and launch the
   `prop-builder` agent in the background (see "Props: Forma and the prop-builder agent"). Do it even when the
   voice-over is not ready yet. Do not postpone it and do not model those props yourself: the point is that they
   build while you work. While it builds — World: set density and lighting **from the start**, not as a late
   pass. Hero shot first (target ≥ 6/10). The hero prop is a real 3D build with a 6-angle look sheet first
   (`bible/environment.md`); when the agent returns, assemble the props and give them the look's own materials.
6. Characters — grow the pose library; key every body change through `hit()`, never `smooth()`.
   Acting line per shot (thought → eyes first → action on the stressed word → hold) and physics timing for falls
   (`bible/characters.md`).
   The director's `gap-report.json` lists the actions this short needs that have no clip yet.
7. Post — composer order, effects, grade.
8. Sound — lock picture time constants BEFORE making sound. Cues in frames, SFX peak on the contact frame,
   music resolves on the final frame (`references/AUDIO.md`).
9. Look checks — contact sheet, phone test (360 px sheet), side-by-sides, sound-off test, Opus inspection.
   Every fix = WHERE / PROBLEM / CHANGE / KEEP in frames; fix the 3 worst, re-render only that range.
   **MANDATORY agent review — self-review does NOT count:** read `references/QUALITY_ASSURANCE.md` and spawn
   a FRESH reviewer agent (model: `haiku` or `sonnet`; `fable` is rejected by the API proxy this fork was
   validated on) with the
   beat sheet + SCRIPT.md for the sound-off review, plus an Opus agent for the art review. Reviewing your own
   renders by reading frames yourself has already let a desk-buried character slip through — the builder is
   biased toward its own work. Report the agent's scores and findings to the user, not your own verdict.
10. Final render — **Pre-render QA gate first**, then `render_final.mjs` only. Never plain `npx remotion render`.
    The gate is satisfied ONLY if a fresh reviewer agent has scored the current draft (8.5+ per category, zero
    critical issues incl. covered faces). No agent review yet -> go back to step 9, do not render.
    On Linux `render_final.mjs` tries 4 tabs first, then automatically retries with one tab if the render
    throws or the FX/blank-canvas check fails — a multi-tab pass can lose the WebGL context and encode a blank
    canvas, so the retry protects the master. Pass `--concurrency N` to change the first attempt. Without a GPU,
    `REMOTION_GL=swangle` renders on the CPU (much slower; previews only). `fx_diff.py` needs Pillow; the scripts
    default `PYTHON` to `.venv/bin/python` when it exists, otherwise set `PYTHON`.
11. Deliver — `ffprobe` check (1440x2560, 30/1, planned duration), then the final mp4 is named with the upload title (`<Video Title>.mp4`, Windows-safe), then `dump_shots.mjs` + `export_extras.py` (captions.srt, shots.edl, stems/).
    Green-screen captions clip (skill `yuxor-3d-v3-captions`) is OPT-IN: produce only when the user explicitly asks for a
    separate captions clip (10 s test first, full length after OK). Default delivery is the embedded-subtitle mp4 only.

Mode branch: `World: minecraft` in the script preamble -> voxel pipeline (`src/minecraft`, `mc-*` commands,
safe-zone check; `frame_check` does not see mobs; keying uses `scripts/mccheck` (mcq + gate), see "Keying toolkit"): `bible/modes/minecraft.md`. Otherwise pick a template above.

## Learn from the best videos
- **After SHIP:** save to `gold/videos/<slug>/` (beat sheet, agent scores, key params).
- **When the user says it is uploaded:** `python scripts/gold/gold_check.py register <slug> <video url> <date> cartoon-3d-short`.
- **7 days after upload** (`gold_check.py due` at the start of every new video lists what is due): pull the channel's
  Shorts table (vidIQ channel_analytics, 5 credits, or a free Studio CSV export) and run `gold_check.py ingest <file>`
  (writes `gold/videos/<slug>/perf.json`). A video is **gold** if it is in the channel's top 20 %
  OR its average art score is ≥ 9. Write at most 3 new lines to `gold/LESSONS.md` in the form
  `- [aspect] rule -> proof (slug, frame, metric)`. Keep it ≤ 60 lines. A poor performer gets one line in `gold/ANTI.md`.

## Report to the user at the end of each video
Final scores, number of review rounds, agents used (with model), estimated token count, new lessons if any.