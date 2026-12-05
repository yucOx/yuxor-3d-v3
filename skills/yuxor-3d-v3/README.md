# yuxor-3d-v3 (skill)

The main skill of the [Yuxor 3D](../../README.md) repository. It makes 55-70 s vertical cartoon story shorts:
two-dimensional characters in a three-dimensional world, rendered with three.js inside Remotion. The project
README explains how a short gets made, what this fork adds, and how Forma and the `prop-builder` agent are used.

`SKILL.md` is the entry Claude Code reads: the pipeline, the rules, and pointers to the files below.

| Path | What it is |
|---|---|
| `SKILL.md` | Entry point: pipeline, rules, where to read next |
| `agents/prop-builder.md` | Subagent that builds hard-surface props with Forma |
| `bible/` | Look, characters, environment, camera, and one file per look mode |
| `references/` | Workflow, rendering, audio, quality assurance, director plan, lessons |
| `presets/` | Motion presets and the review rubric (pass = 8.5) |
| `templates/rail/ bridge/ palace/ court/ diorama/` | Film templates; `rail` is the default |
| `templates/forma/` | Props: brief format, examples, library, the loader component |
| `templates/tr/`, `templates/tr-subtitle/` | Turkish voice notes, embedded subtitle component |
| `templates/audio/`, `templates/scripts/` | Audio pipeline; render and QA scripts |
| `scripts/install-agents.mjs` | Installs the subagents into `~/.claude/agents` |

## Install

```bash
cp -r skills/yuxor-3d-v3 ~/.claude/skills/        # from the repository root
```

Then start a new Claude Code session and ask for a short, for example:
*"Use the yuxor-3d-v3 skill and make a short about the first elevator brake."*

The `prop-builder` subagent needs no separate install: `SKILL.md` has the session launch it. To register it as
a permanent agent type instead, run `node ~/.claude/skills/yuxor-3d-v3/scripts/install-agents.mjs`.

## Lineage

The skill started from the MIT-licensed `cartoon-3d-short` skill by Mr omi and was extended by fahniazz with
the diorama and Minecraft looks, the director plan, motion presets, reviewer agents and lessons from shipped
shorts. This fork added the Linux render defaults, the mandatory fresh-agent review, embedded subtitles as the
default, the Turkish voice notes and the Forma prop pipeline with the `prop-builder` agent.

Story, characters and voice are always your own.
