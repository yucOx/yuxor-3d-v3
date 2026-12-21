# Yuxor 3D

**English** · [Türkçe](README.tr.md) · [![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**Yuxor 3D** is a skill package for [Claude Code](https://claude.com/claude-code) that makes vertical cartoon
story shorts: 55-70 second videos for Shorts, TikTok and Reels, with two-dimensional characters in a
three-dimensional world, thick ink outlines, gliding cameras, narration, music and sound effects.

The picture does not come from a video generation model. Every frame is drawn on your own machine with three.js
inside Remotion; the film is not a clip but a Remotion project you can edit.

<img src="docs/demo/ours/goddard-tr.jpg" alt="Four frames from the first complete short made with Yuxor 3D v3" width="100%">

*"Ay Profesörü — Goddard vs New York Times": the first complete short made with Yuxor 3D v3. 80 seconds,
1440x2560, Turkish narration and embedded subtitles; an English version was made too. The props were ordered
from the `prop-builder` agent: the V-2, Nell, Saturn V, telescope and launch tower were modelled with Forma.*

## Shorts made with this repository

**"Ay Profesörü" (v3, Turkish, 80 seconds).** The lift-off and the complete film:

<img src="docs/demo/ours/goddard-liftoff.gif" width="180" alt="The Saturn V lifting off">
[Complete film, 540p, 4 MB](docs/demo/ours/goddard-tr.mp4)

**"Kesilmiş İpin Dersi" (v3, Turkish, 72 seconds).** Made in the diorama look — a style this repository had
never tried before. The rope-cut catch and the complete film:

<img src="docs/demo/ours/otis-tr.jpg" width="100%" alt="Four frames from the Otis short, made in the diorama look">

<img src="docs/demo/ours/otis-drop.gif" width="180" alt="The rope cut and the catch">
[Complete film, 540p, 4 MB](docs/demo/ours/otis-tr.mp4)

**"Ay'ın Kralı" (skill + Codex, Turkish, 62 seconds).** The Apollo 15 hammer-and-feather drop retold as a
race on the Moon, made with Codex through the full v3 pipeline: Goddard's composition and the rail rig, three
prop-builder props (crown, beacon, saw), the FX gate, one independent review round, and the Ahenk Cep local
voice. The tie at the finish and the complete film:

<img src="docs/demo/ours/ayin-krali.jpg" width="100%" alt="Four frames from Ay'ın Kralı, the Moon race">

<img src="docs/demo/ours/ayin-krali-drop.gif" width="180" alt="The hammer and the feather land in the same instant">
[Complete film, 540p, 4 MB](docs/demo/ours/ayin-krali-tr.mp4)

**"Gökten Kedi Yağdı" (skill + Codex, Turkish, 67 seconds).** Operation Cat Drop (Sarawak, 1960) retold: cats
delivered by parachute against a rat plague, and the 14,000 cats of the legend against the 23 in the newspapers
of the day. Made with Codex on the Goddard template, in the painted look: its line, lens, colour and subtitle
components, four prop-builder props (crate, cargo plane, mousetrap, hut), the FX gate, two independent review
rounds and the Ahenk Cep local voice. The crate lands and the complete film:

<img src="docs/demo/ours/catdrop.jpg" width="100%" alt="Four frames from Gökten Kedi Yağdı, the parachute cat drop">

<img src="docs/demo/ours/catdrop-landing.gif" width="180" alt="The crate lands under its parachute">
[Complete film, 540p, 5 MB](docs/demo/ours/catdrop-tr.mp4)

**"Vasa · Yarım Kalan Deney" (skill + Codex, Turkish, 60 seconds).** The sinking of the Swedish warship Vasa in
1628: the stability test at the quay that was cut short, the voyage with four of ten sails set, the open gunports
and an inquest in which nobody was punished. Made with Codex on the Goddard machinery: a hero prop built in code
(a 48 m warship as a three.js function), one world staged from the narration beat and a crowd drawn at runtime. An
English version was made too. The ship goes under and the complete film:

<img src="docs/demo/ours/vasa.jpg" width="100%" alt="Four frames from Vasa: the runners on deck, the captain and the admiral, water entering the gun deck, the inquest">

<img src="docs/demo/ours/vasa-sinking.gif" width="180" alt="The Vasa heels and goes under">
[Complete film, 540p, 4 MB](docs/demo/ours/vasa-tr.mp4)

**"Avustralya Kuşlara Nasıl Yenildi" (skill + Codex, Turkish, 63 seconds).** The Emu War of 1932: an army sent
against 20,000 emus with two machine guns; the flock splitting as the soldiers aim, the gun that jammed, a truck
chase across rough ground and the retreat. Made with Codex on the rail template: soldiers and the farmer drawn
with `toon.ts` and moved by the rail rig, an emu and a rabbit of the film's own drawing, a Lewis gun modelled
with Forma, and a truck, a windmill and a fence built in three.js. An English version was made too. The truck
chase and the complete film:

<img src="docs/demo/ours/emu.jpg" width="100%" alt="Four frames from the Emu War short: an emu and a soldier, the flock at the farm, the machine guns, the ending">

<img src="docs/demo/ours/emu-truck.gif" width="180" alt="A truck with a mounted gun chases an emu through the wheat">
[Complete film, 540p, 5 MB](docs/demo/ours/emu-tr.mp4)

## Why render with code

- **Word-locked timing.** Every camera move is tied to a word the narrator says. Change the voice-over and the
  shot plan follows it.
- **Deterministic.** The same code and the same voice-over give the same video. Change one word, one light or
  one prop and render again.
- **Yours from the start.** Story, characters and voice begin in the script; the templates only bring the look
  and the workflow.

## How it works

```mermaid
flowchart LR
    A["Story and sources"] --> B["Script"]
    B --> C["Voice-over and word timings"]
    C --> D["Shot plan"]
    D --> E["World and characters"]
    D --> F["Props: Forma + prop-builder"]
    E --> G["Post-processing"]
    F --> G
    G --> H["Music and effects"]
    H --> I["Review: fresh agents"]
    I --> J["2K vertical render"]
```

### How a short gets made

1. **Story and sources.** One surprising true story with a physical cause and effect. Every claim in the script
   gets a row with an openable link in `sources.md`.
2. **Script.** One beat per line. The formula: hook, escalation, an everyday analogy that explains why, the
   lesson and a callback.
3. **Voice-over.** The narration recording and its word timings (`words.json`). The voice can come from ElevenLabs
   or from a local TTS server/CLI; timings come from the engine's own timestamps, a local aligner
   (faster-whisper or whisper.cpp) or the voice service's character alignment. Numbers are written out in words in
   the spoken text and shown as digits in the subtitles.
4. **Shot plan.** `story.ts` ties every shot to a word: cuts, glides, depth of field, impact shakes.
5. **World and characters.** Sets are built from three.js geometry and code-painted textures. Characters are
   drawn at runtime with Canvas 2D and stand in the scene as lit cards.
6. **Props.** Hard-surface hero props and set furniture are produced with Forma by a separate subagent.
7. **Post-processing.** Ink outlines, lens blur, bloom, tone mapping and colour grade.
8. **Sound.** An original score ducked under the narration, and sound effects written against frame numbers.
9. **Review.** Automatic gates plus fresh reviewer agents that did not build the film. The pass mark is 8.5/10.
10. **Render and delivery.** 1440x2560 at 30 fps, with the subtitle file and the audio stems.

## What this repository adds

Yuxor 3D is a fork. Its foundation and most of its workflow come from upstream (see
[Foundations and licenses](#foundations-and-licenses)). This repository contributes:

| Area | Change |
|---|---|
| Linux rendering | The render scripts pick their defaults by platform: `vulkan` and Remotion's own headless browser on Linux, `angle` and system Chrome on Windows and macOS. No environment variables needed. The final render tries four tabs first and retries with one tab if the render or the FX check fails. |
| Review | The session that built the film cannot grade its own render. No final render before a fresh reviewer agent has scored it. |
| Subtitles | Embedded single-line subtitles are the default. A green-screen captions clip is a separate, optional skill. |
| Turkish | The voice path used for Turkish and the script rules for it. |
| Forma | An external modelling tool that produces hard-surface props as `.glb`; a prop library and CLI and MCP usage. |
| `prop-builder` agent | A background subagent that builds props: it takes an order and delivers the source file, the model and a preview. |

## Props: Forma and the `prop-builder` agent

[Forma](https://github.com/wrong-nebula/forma) models hard-surface objects with a short pipe language and
writes `.glb`. It brings no animation, materials or lighting; everything that moves in the 3D scene stays in
this repository's templates. Forma is used only as an external tool, through its command line.

```text
# the arm of a 1900s optical microscope (shortened); centimetres
_arm = tube([(0,11.0,26.0), (0,10.8,28.5), (0,10.0,30.6), (0,8.6,32.0)], r=1.9)
```

1. **Order.** The main session writes a short brief per prop: what it is, its real size, the separate parts,
   the front, the camera distance ([`BRIEF.md`](skills/yuxor-3d-v3/templates/forma/BRIEF.md)).
2. **Build.** The `prop-builder` agent works in the background and delivers, per prop, the pipe source, the
   `.glb` file and a four-view preview. It never places props and never picks materials.
3. **Assemble.** The main session loads the prop, gives it the look's material and renders the six-angle check
   for the hero prop. Meanwhile the script and the shot plan keep being written.
4. **Library.** Generic props accumulate in the repository, so later films do not rebuild the same jar.

<p align="center">
  <img src="docs/demo/ours/prop-builder-props.jpg" width="49%" alt="Three props built by the prop-builder agent"><img src="docs/demo/forma-colour-hints.jpg" width="24%" alt="A Forma prop loaded with its colour roles">
</p>

*Left: the props the `prop-builder` built in its first run (microscope, stool, oil lamp). Right: a Forma prop in
Remotion, loaded with the colour roles from its script.*

Props in the library: petri dish, jar, tray, microscope, stool, oil lamp, shipping crate, street lantern, cat
crate, cargo plane, mousetrap, stilt hut, beacon, crown, hand saw and Lewis gun
([`templates/forma/library`](skills/yuxor-3d-v3/templates/forma/library)). Five multi-part example scripts are
included under Apache-2.0.

<details>
<summary>What else can be modelled with Forma (20 props from the community)</summary>

<img src="docs/demo/forma-community-props.jpg" width="100%" alt="20 Forma props from the nexu-io/opengame repository">

These props come from the [nexu-io/opengame](https://github.com/nexu-io/opengame) repository (Apache-2.0) and
were not made with this repository. All twenty build without errors on `forma-3d` 0.4.5.
</details>

## Install

You need Node 20+, Python 3.10+, ffmpeg and at least 10 GB of free disk. On Linux, Chrome does not have to be
installed: Remotion downloads its own headless browser.

```bash
git clone https://github.com/yucOx/yuxor-3d-v3
mkdir -p ~/.claude/skills
cp -r yuxor-3d-v3/skills/yuxor-3d-v3 yuxor-3d-v3/skills/yuxor-3d-v3-captions ~/.claude/skills/
claude
```

Skills are read when a session starts; start a new session after installing. The `prop-builder` subagent needs
no separate install: the skill launches it in every session.

Forma needs no separate install: it arrives on first use through `npx -y -p forma-3d ...`. Narration works with
ElevenLabs (optional key) or with a local TTS server or CLI you run yourself (see [Settings](#settings)). The voice
scripts need numpy and ffmpeg; `templates/scripts/requirements-voice.txt` lists the optional Python packages for
local word alignment.

## Use

In Claude Code:

> Use the yuxor-3d-v3 skill and make a short about the collapse of the Broughton bridge, in Turkish.

The skill first brings the story and its sources, shows you the script for approval, then follows the chain from
the voice-over to the render. When props are needed, the `prop-builder` agent builds them in the background.

Ready templates (`skills/yuxor-3d-v3/templates/`):

| Template | Look |
|---|---|
| `goddard` | The default and the starting point for new films. This repository's first complete short: Forma props wired into the scene, digits in the subtitles, a bilingual setup. |
| `catdrop` | "Gökten Kedi Yağdı", the second film made on the Goddard machinery (with Codex): an outdoor world built in code, characters drawn at runtime, and a shot plan in a JSON file. |
| `vasa` | "Vasa · Yarım Kalan Deney", made with Codex on the catdrop bridge (Turkish and English): a hero prop built in code (a 48 m warship as a three.js function), one world staged from the narration beat, a crowd drawn at runtime. |
| `emu` | "Avustralya Kuşlara Nasıl Yenildi", made with Codex on the rail machinery (Turkish and English): characters posed with the rail rig, a flock of cloned cards, a shot plan in a JSON file, a Forma prop packed as static arrays. |
| `rail`, `bridge`, `palace` | Upstream's templates. The same painted look and the same machinery, with their own films and sets (a railway; a river bridge; a palace and night scenes). |
| `court`, `diorama` | The PBR look: no world outlines, HDRI light; the diorama adds paper-cutout characters in a toy world. |

## Repository layout

```text
yuxor-3d-v3/
├─ skills/
│  ├─ yuxor-3d-v3/                 # the main skill
│  │  ├─ SKILL.md                  # the entry the agent reads: workflow, rules, pointers
│  │  ├─ agents/prop-builder.md    # the subagent that builds props with Forma
│  │  ├─ bible/                    # look, character, environment and camera rules
│  │  ├─ references/               # workflow, rendering, audio, quality assurance, director plan
│  │  ├─ presets/                  # motion presets and the review rubric
│  │  ├─ scripts/install-agents.mjs
│  │  └─ templates/
│  │     ├─ goddard/                 # the first complete film; the starting point for new films
│  │     ├─ catdrop/                  # the second film on the goddard machinery
│  │     ├─ vasa/                    # a hero prop built in code; one world staged by narration beat
│  │     ├─ emu/                     # characters on the rail rig; a shot plan in a JSON file
│  │     ├─ rail/ bridge/ palace/ court/ diorama/   # upstream's film templates
│  │     ├─ forma/                 # props: commands, examples, library, the loader component
│  │     ├─ tr/ tr-subtitle/       # Turkish voice notes and the embedded subtitle component
│  │     └─ audio/ scripts/        # audio and render scripts
│  ├─ yuxor-3d-v3-captions/        # optional green-screen captions clip
│  └─ minecraft-*/                 # unchanged from upstream
├─ engines/minecraft/              # upstream's voxel engine, unchanged
└─ docs/demo/                      # the images in this file
```

The Minecraft skills and engine were carried over from upstream unchanged and have not been tried in this
repository.

## Foundations and licenses

| Layer | Source | License |
|---|---|---|
| 3D scene | [three.js](https://threejs.org/) 0.170 | MIT |
| Video framework | [Remotion](https://www.remotion.dev/) 4 and React | Free for individuals and companies of up to three people; larger companies need a [paid company license](https://www.remotion.dev/docs/license/pricing) |
| Origin of the skill | [fahniazz/claude-shorts-skills](https://github.com/fahniazz/claude-shorts-skills), itself derived from [mromidev/claude-animated-shorts](https://github.com/mromidev/claude-animated-shorts) | MIT |
| Prop modelling | [Forma](https://github.com/wrong-nebula/forma), used only through its command line | GPL-3.0; not distributed with this repository |
| Example props | Five scripts from [nexu-io/opengame](https://github.com/nexu-io/opengame) | Apache-2.0 |
| Voice-over (optional) | ElevenLabs or a local TTS model you run | Commercial (ElevenLabs) or the model's own licence: Ahenk/Ahenk Cep/Pocket TTS Turkish CC-BY-4.0, Trendyol-TTS MIT metadata, Qwen3 Turkish/FreyaTTS-small Apache-2.0, XTTS-v2 non-commercial, Piper engine GPL-3.0, Chatterbox MIT, Kokoro Apache-2.0 |

Most of the workflow, the look measurements, the review system and the Minecraft parts come from upstream. What
this repository itself adds is [in the table above](#what-this-repository-adds).

## What is verified

| Verified | Not verified yet |
|---|---|
| A complete short made end to end with this version ("Ay Profesörü", Turkish and English), including the 2K render | The main session ordering props from `prop-builder` by itself: in the first film it started when the user asked |
| Rendering on Linux (Ubuntu, RTX 4050; no environment variables) | macOS and Windows (upstream tried them, this repository did not) |
| A second complete short in the diorama look ("Kesilmiş İpin Dersi" / Otis 1854) — the style had never been tried here; N8AO + HDRI rendered headless at 2K | |
| The mandatory review: once with a zero-context agent, and with fresh reviewer agents in both films | |
| Turkish voice-over, embedded subtitles and numbers spoken in words (both shorts) | |
| The `{{spoken|shown}}` number tokens end to end with a real voice (in the Otis short) | |
| The skill outside Claude Code: "Ay'ın Kralı" made with Codex through the full v3 pipeline (Goddard composition, rail rig, Forma props, FX gate) | |
| The `catdrop` template ("Gökten Kedi Yağdı", made with Codex): set up from its README in an empty folder; four frames byte-identical with the film's own project | |
| The `vasa` template ("Vasa", made with Codex): set up from its README in an empty folder; 21 frames byte-identical with the film's own project, and its prop sheet and its mix reproduce the film's | |
| The `emu` template ("Avustralya Kuşlara Nasıl Yenildi", made with Codex): set up from its README in an empty folder; 26 Turkish and 13 English frames byte-identical with the film's own project, and its prop build reproduces the film's Lewis model | |
| A local Turkish voice in a delivered short: Ahenk Cep + Ahenk (CC-BY-4.0), the tokens resolved for the local engine too | |
| Documentary score, CC0 sound effects and the ducked mix (in both films) | |
| Forma props in both looks: the cartoon look (a tower; rockets and a launch tower in the first film) and the diorama look (platform, barrels, crate and more in the Otis short) | |
| `prop-builder`: two props launched without a registered agent type; five props for the first film, six for the second | |
| Local voice (Linux, RTX 5060): Piper Turkish through the `command` engine with faster-whisper `small` and whisper.cpp `small`; Kokoro-FastAPI (Docker, CPU) through the OpenAI-compatible engine, its `/dev/captioned_speech` timestamps and `--timestamps-json`; table and line scripts with `{{spoken|shown}}` tokens; Turkish models through the same pipeline (Ahenk and Ahenk Cep 34/34 words, Trendyol-TTS and Qwen3 Turkish 33/34, Qwen3 Tiny 33/34 with a sentence split, Pocket TTS Turkish 32/34, FreyaTTS-small 25/34); full-length 237-word takes with **Chatterbox Multilingual V3**, **XTTS-v2** and **Fish Audio S2-Pro** (one shared reference voice; 20-line assembly; ASR check) — see [the model page](skills/yuxor-3d-v3/references/TTS_MODELS.md) | The `gen_voice.py --engine elevenlabs` path was checked against a local mock response, not a live account (no key); macOS/Windows local paths are untested |

Frames from the last smoke test: [the Forma-built tower in the cartoon look](docs/demo/ours/eiffel-smoke-test.jpg)
on the left, a template character on the right.

## Settings

| Variable | Used for |
|---|---|
| `REMOTION_GL` | Optional override. When unset: `vulkan` on Linux, `angle` on Windows and macOS. `swangle` renders WebGL on the CPU (slow; previews only). |
| `CHROME_PATH` | Optional browser path. `none` → Remotion's own headless browser (the default on Linux). |
| `REMOTION_TMP` | Remotion's temp folder. Put it on a large drive for big asset sets. |
| `ELEVENLABS_API_KEY` | For `templates/scripts/eleven_voice.py` and `gen_voice.py --engine elevenlabs`. Environment variable or the project's `.env` file; never commit it. |
| `ELEVEN_KEY` | Alias for the same ElevenLabs key, accepted by `gen_voice.py`. |
| `VOICE_ENGINE` | `elevenlabs`, `openai` or `command`; unset = local config if present, else ElevenLabs. |
| `LOCAL_TTS_URL` | OpenAI-compatible local TTS base URL, e.g. `http://127.0.0.1:8880/v1`. |
| `LOCAL_TTS_MODEL` / `LOCAL_TTS_VOICE` | Model and voice names for that server (e.g. `kokoro` / `af_heart`). |
| `LOCAL_TTS_API_KEY` | Optional Bearer key for the local server. |
| `LOCAL_TTS_CAPTIONS_URL` | Optional captioned endpoint returning word timestamps (Kokoro: `/dev/captioned_speech`). |
| `LOCAL_TTS_CMD` | Command template for the `command` engine, e.g. `piper -m voice.onnx -f {out}`. |
| `VOICE_LANGUAGE` / `VOICE_ALIGN` | Default language code and aligner (`auto`, `backend`, `faster-whisper`, `whisper.cpp`). |
| `WHISPER_MODEL` / `WHISPER_DEVICE` / `WHISPER_COMPUTE_TYPE` | faster-whisper alignment settings (default `small`, `cpu`, `int8`). |
| `WHISPER_ALIGNER` | `words_from_voice.py` aligner: `faster-whisper` (default) or `whisper.cpp`. |
| `WHISPER_CPP_BIN` / `WHISPER_CPP_MODEL` | whisper.cpp binary and ggml model for `--align whisper.cpp`. |
| `PYTHON` | The Python that the Node QA and render scripts call (`python3` on Linux and macOS). |

## Troubleshooting

- **No WebGL context on Linux.** Headless Chrome cannot open one with `angle` or `swiftshader`. The skill's
  render scripts select `vulkan` themselves; when calling `npx remotion render` directly, pass `--gl=vulkan`.
- **System Chrome crashes.** On Linux leave `CHROME_PATH` unset; Remotion uses its own headless browser.
- **Blank frames.** Keep `three@0.170.0`, `postprocessing@6.36.6` and `@react-three/postprocessing@3.0.4`.
  Newer `@react-three/postprocessing` renders blank frames under headless Remotion. Check with
  `npm ls postprocessing three @react-three/postprocessing` (one copy of each).
- **The local TTS server is unreachable.** Start the server and check `LOCAL_TTS_URL`; `gen_voice.py --list-voices`
  lists the voices an OpenAI-compatible server offers. A connection refused message names the URL it tried.
- **faster-whisper will not install or fails with `metadata_errors`.** Its wheels lag behind Python 3.14; run the
  voice scripts in a Python 3.12 venv (`uv venv --python 3.12`). On current versions pin `av<16`
  (`templates/scripts/requirements-voice.txt`), or use `--align whisper.cpp`, which needs no Python packages.
- **A digit is read wrong in Turkish.** Write it as a `{{spoken|shown}}` token; the voice says the first form and
  the subtitles show the second. `gen_voice.py --dry-run` warns about digits left in the spoken text.
- **A skill or agent update does not show up.** Both are read when a session starts; start a new session.
- **A reviewer agent cannot be spawned.** This repository was validated on an API proxy that does not offer the
  `fable` model. Spawn reviewers with `haiku`, `sonnet` or `opus`.

## Examples from upstream

The videos below are YouTube Shorts from the upstream project; they were not made with this repository. They
show what the skill's output looks like.

<p align="center">
  <a href="https://www.youtube.com/shorts/SyGejh7OGvc"><img src="docs/demo/cut-the-rope.gif" width="190" alt="Cut the Rope"></a>
  <a href="https://www.youtube.com/shorts/-dr5RuXq-is"><img src="docs/demo/invented-electricity.gif" width="190" alt="How You Invented Electricity"></a>
  <a href="https://www.youtube.com/shorts/JcwlOpPGPBg"><img src="docs/demo/saved-by-the-stink.gif" width="190" alt="Saved by the Stink"></a>
  <a href="https://www.youtube.com/shorts/D0rqckAfzV8"><img src="docs/demo/invented-lighthouse.gif" width="190" alt="How You Invented the Lighthouse"></a>
</p>

## Contributing

Bug reports, documentation fixes and new props are welcome: [CONTRIBUTING.md](CONTRIBUTING.md).

## Thanks

- **[Mr omi](https://github.com/mromidev)** — the first `cartoon-3d-short` skill.
- **[fahniazz](https://github.com/fahniazz)** — the diorama and Minecraft looks, the director plan, motion
  presets, reviewer agents and lessons from shipped shorts; upstream contributors
  [@vugn](https://github.com/vugn), [@FSA-G](https://github.com/FSA-G), [@tun1r](https://github.com/tun1r) and
  [@Divyanshgupta2580](https://github.com/Divyanshgupta2580).
- **[wrong-nebula](https://github.com/wrong-nebula)** — Forma.
- **[nexu-io](https://github.com/nexu-io)** — the example prop scripts.

Story, characters and voice should always be your own. References are for measuring the look, never for copying
content.

## License

MIT, see [`LICENSE`](LICENSE). `skills/yuxor-3d-v3/LICENSE` keeps the original MIT notice. Third-party
licenses are [in the table above](#foundations-and-licenses).
