---
name: cartoon-3d-short-audio
description: Voice, SFX, music, and audio mix for cartoon 3D shorts
---

# Audio Production

User rules for the mix, SFX and language are in SKILL.md; this file holds the how.

## Core Files (`templates/audio/ (copied into the project)`)
- `timeline.py` — event table
- `sfx_gen.py` — SFX event helpers (template copy: `templates/audio/`; `door_yank` + `effort` for a locked-door pull, timed to rail `tugAt().yanks`). **Only as timing and level scaffolding**: the sound itself is a free recording (see Rules)
- `sfx.py` — SFX placement
- `music.py` — original score (procedural music is fine)
- `instruments.py` — instrument definitions
- `dsp.py` — DSP utilities
- `mix.py` — final mix

---

## Standard Mix
Music +3 dB, SFX −6 dB, voice unchanged (one standard, set in SKILL.md; no per-short bumps).

---

## Output
- `mix.wav` — 48 kHz, exact length
- Stems: voice, music, sfx
- `cues.md` — cue list

---

## Rules
- Lock picture's time constants BEFORE making sound. Any later timing change = re-run sound.
- **SFX = free recordings only** (CC0 or CC-BY; user rule 2026-11-11). Send the list first (name, source, link, license, beat); download only after the user's OK. No synthetic SFX.
- Music: original score ducked under the voice. Sampled orchestra: `vsco-instruments` memory (`<ASSETS_DIR>/vsco2ce`, `inst_vsco.py`).
- Generated SFX (Mirelo) only on request, listing the SFX first.
- Voice: one steady tone.
- Language comes from the script's preamble (`Language:`), see SKILL.md.
- **Cue list in frames (`cues.md`):** each SFX is written next to its picture event with the same global frame
  (`BALL DROP 1254 metal release`, `FROG HIT 1262 bronze clink`). SFX only where something physical happens; the same
  whoosh at most twice per short.
- **Peak offset:** a recording with a soft lead-in hits late. Find the transient (first sample above 50 % of the clip's
  peak) and start the clip `onset` samples early so the peak lands ON the contact frame, not the file start.
- **Music resolves on the final frame:** the last chord/hit lands on the last frame (or the final word's end), never
  cut mid-phrase or ending early. At the twist, the music may drop out for ~15-20 f to make the moment land
  (music only; the voice keeps flowing, no VO pause).

## Voice Pipeline
1. Record or generate `voice.wav` (e.g., `<project>/voice/`)
   - **ElevenLabs, paid and gated:** `python scripts/eleven_voice.py voices` → `request <story> --voice NAME`
     (prices it, spends nothing) → show the user → `approve` ONLY after the user says yes → `generate` → `use`.
     Gives words.json directly (no whisper).
   - **One take, any engine:** `python scripts/gen_voice.py SCRIPT.md` with `--engine elevenlabs`,
     `--engine openai` (an OpenAI-compatible local server: Kokoro-FastAPI, Speaches, LocalAI,
     Chatterbox-TTS-Server) or `--engine command` (Piper and other CLIs). It writes `voice.wav`,
     `words.json` and `voice_meta.json`. Local timings come from the engine's own timestamps when it has
     them (ElevenLabs alignment, `--captions-url`, `--timestamps-json`), else faster-whisper or
     whisper.cpp. Examples and env vars: `templates/tr/README.md`, root README *Settings*.
   - **Ready `--engine command` wrappers:** `scripts/chatterbox_tts.py` (Chatterbox Multilingual;
     sentence-splits long text; `--ref` for a native voice) and `scripts/ahenk_cep_tts.py` (Ahenk Cep;
     downloads its HF snapshot). Both write 48 kHz mono.
   - **Per-line models:** synthesise each sentence to its own WAV, then
     `python scripts/assemble_take.py out/lines <project>/voice/voice.wav --target-duration 76.369 --meta out/take.json`
     joins them with pauses, tempo-fits and peak-normalises. Follow with `words_from_voice.py`.
   - **Check the take:** `python scripts/asr_wer.py voice.wav SCRIPT.md --language tr` prints the transcript
     and a WER. Numbers inflate the WER (`1920'de` vs `bin dokuz yüz yirmide`); read the transcript.
   - **Your own recording:** put it at `<project>/voice/voice.wav`.
2. Word timings `words.json`: `gen_voice.py` writes them as part of step 1. For an existing recording or a
   take without timestamps, `python scripts/words_from_voice.py voice.wav SCRIPT.md words.json --language tr`
   (faster-whisper by default; `--aligner whisper.cpp` with `WHISPER_CPP_BIN`/`WHISPER_CPP_MODEL`). It
   aligns every script word to the recognised words, so the script's spelling wins; missed words are
   interpolated. It accepts the table, the `%%%` line script and the `{{spoken|shown}}` number tokens.
   **Alternate take:** `make_words_ts.py` writes the template's `words.ts` from a take's `words.json`;
   `with_take.sh <take_dir> <voice_dir> <words.ts> -- <command>` installs it, regenerates `words.ts`, runs
   the command and restores the canonical files byte-for-byte (`--keep` leaves the take in place). Add
   `<voice_dir>/.canonical/` to `.gitignore`.
3. **Hand-fix word timings** — everything is timed to words.json

---

## Palace Template Audio (`templates/audio/`)
- `score_intrigue.py` writes whole score, SFX, mix from voice.wav + words.json:
  ```bash
  python score_intrigue.py voice.wav words.json out_dir
  ```

---

## Audio Scripts
- `contact_sheet.py <dir>` — makes one sheet from stills
- `frame_check.mjs` — reports characters cut by frame edge
- `beat_sheet.py` — one frame per narration phrase, labelled with phrase

---

## Sound-Off Test (on every draft)
- `python -I scripts/beat_sheet.py draft.mp4 words.json out/<name>/beats`
- Watch draft **muted**, then give sheets + SCRIPT.md to fresh Opus agent
- Per phrase: (1) does picture show what line says, at that moment not before (no spoilers); (2) without sound, can you tell who it is and what they feel; (3) is subject centred and every character whole; (4) anything covering a face/key prop
- Fix every "no" before final