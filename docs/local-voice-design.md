# Local voice engines: design note

Status: implemented and tested on Linux; branch `feature/local-voice-engines`. The full-length Vasa
short was produced with ElevenLabs, Ahenk Cep and Chatterbox V3; XTTS-v2 and S2-Pro were run full
length for comparison. See `skills/yuxor-3d-v3/references/TTS_MODELS.md`.

## 1. Why

The shorts pipeline is word-locked: every camera move and animation is tied to a word in
`stories/<slug>/voice/words.json`. Today the voice comes from ElevenLabs in two paths:

- `templates/scripts/eleven_voice.py`: one request per beat, with a request -> approve -> generate
  gate so no paid credits are spent unasked.
- `templates/tr/gen_voice_el.py`: one take for the whole script, token handling for numbers, and
  word times from the service's character alignment.

The only local piece is `templates/scripts/words_from_voice.py` (faster-whisper alignment).
The goal is to let the same pipeline run with local TTS models, while ElevenLabs stays a
first-class option.

## 2. Goals and non-goals

Goals:

- Model-agnostic local TTS: an OpenAI-compatible HTTP server, an arbitrary CLI command, or
  ElevenLabs, selected by one flag or environment variable.
- Word timings from the best available source: the backend's own timestamps when it has them,
  otherwise a local aligner (faster-whisper or whisper.cpp).
- Keep the `{w, s, e, beat}` output and the `{{spoken|shown}}` number-token rules unchanged, so
  the templates, subtitles and `B(beat, "word")` anchors keep working.
- Keep the public repository light: no torch/transformers at import time, no model files in the
  repo, no personal paths, no keys.
- Works on Linux and macOS; Python 3.10+ for the repository scripts, with an optional Python
  3.12 venv for the heavy aligner packages.

Non-goals:

- Changing `eleven_voice.py`'s paid-credit gate. It stays the ElevenLabs beat-by-beat path.
- Shipping a model or a server. The user runs the model; this repository only drives it.
- Training, fine-tuning or voice cloning by itself.
- Changing the render, audio mix or subtitle formats.

## 3. Modules

### 3.1 `templates/scripts/voice_align.py` (new, shared)

One place for script parsing and word alignment.

- Reads both script shapes:
  - table: `| # | Beat | Narration | Picture |` -> beat from the `#` column, text from
    `Narration`;
  - line form: everything after a line that is exactly `%%%`, one narration line per beat
    (`--beat-from 0` for goddard, `1` for rail);
  - plain `narration.txt`, one line per beat.
  A `%%%` separator wins over a table in the preamble; with no separator, a table wins before
  plain lines. In plain narration a leading `Language:` line is metadata, not a beat.
- Reads the language preamble (`Language:`, `Bahasa:`, `Dil:`) and maps full names to codes.
- Resolves `{{spoken|shown}}` tokens: the spoken form is synthesised and aligned; the shown form
  goes into `words.json`, the subtitles and the anchors.
- Normalizes words for alignment with Unicode-aware letters/digits. (The current
  `words_from_voice.py` uses `[^0-9a-z]`, which drops Turkish characters such as `ı ş ğ ü ö ç`;
  this must be fixed for Turkish.)
- Aligns recognised words to script words with `difflib.SequenceMatcher`; words the recogniser
  missed are interpolated between their aligned neighbours, marked `guess: true`.
- Accepts four timing sources:
  1. backend word timestamps (`word`, `start_time`, `end_time` or `w`, `s`, `e`);
  2. ElevenLabs character alignment;
  3. faster-whisper word timestamps;
  4. whisper.cpp `-ojf` token JSON, reassembled from BPE tokens into words.
- Has `--selftest`: token parsing, beat mapping and alignment with synthetic timings. No network,
  no model, no optional imports.

### 3.2 `templates/scripts/gen_voice.py` (new; replaces `templates/tr/gen_voice_el.py`)

One take for the whole script, then `words.json`.

Engines:

| Engine | How |
|---|---|
| `elevenlabs` | `POST /v1/text-to-speech/{voice}/with-timestamps`; word times from the character alignment. |
| `openai` | `POST {base}/audio/speech` with `{model, input, voice, response_format: "wav", speed}`; works with Kokoro-FastAPI, Speaches, LocalAI, Chatterbox-TTS-Server and other OpenAI-compatible servers. Optional bearer key. |
| `command` | Runs a user command (Piper, a Chatterbox CLI, ...). Placeholders: `{out}`, `{text_file}`, `{text}`, `{language}`, `{voice}`, `{speed}`. Default: spoken text on stdin; the command writes a WAV to `{out}`. |
| `auto` | Flag > `VOICE_ENGINE` > local config (`LOCAL_TTS_URL`/`LOCAL_TTS_CMD`) > ElevenLabs key. |

Timing sources, in `--align` order:

- `--align backend`: use what the engine returns (ElevenLabs alignment, `--captions-url`,
  `--timestamps-json`); error if none.
- `--captions-url`: an optional JSON endpoint that returns audio plus word timestamps.
  Kokoro-FastAPI's `/dev/captioned_speech` is the reference; duplicate adjacent words are
  de-duplicated (known Kokoro issue).
- `--timestamps-json`: a normalised external alignment file.
- `--align faster-whisper`: local alignment with faster-whisper.
- `--align whisper.cpp`: local alignment through a whisper.cpp binary and ggml model.
- `--align auto` (default for local engines): backend -> faster-whisper -> whisper.cpp -> a
  clear error with install instructions. There is no `none`: the film templates need `words.json`.
- ElevenLabs uses its alignment by default; `--align faster-whisper` can override it when the
  service normalises the text.

Outputs, in `<script folder>/voice/` unless `--out-dir`:

- `voice.wav`: 48 kHz mono, peak-normalised to -3 dB (the existing one-take convention);
- `words.json`: `[{w, s, e, beat}]`, plus `guess: true` on interpolated words;
- `voice_meta.json`: engine, model, voice, language, aligner, duration, alignment counts; no
  secrets;
- `align_raw.json`: the raw recognised words, for debugging.

`--dry-run` prints the spoken text, engine, voice and output paths and calls nothing.
`--selftest` checks token handling without a backend. `--beat-from`, `--language`, `--out-dir`
match the existing script. Digits left in the spoken text get the existing warning.

### 3.3 `templates/scripts/words_from_voice.py` (reworked)

Becomes a thin CLI over `voice_align.py`:

- still `voice.wav SCRIPT.md words.json [language]` and still writes `_raw.json`;
- gains the `%%%` and `{{spoken|shown}}` script support;
- gains `--language` (positional language kept for compatibility), `--model`, `--device`,
  `--compute-type`, `--aligner faster-whisper|whisper.cpp`, and the whisper.cpp flags;
- default language: the script preamble, else `auto` (the old default was `id`; documented).

## 4. Settings

| Variable | Meaning |
|---|---|
| `VOICE_ENGINE` | `elevenlabs`, `openai`, `command`; unset = auto. |
| `ELEVEN_KEY` / `ELEVENLABS_API_KEY` | ElevenLabs key. |
| `EL_VOICE` | ElevenLabs voice id for the one-take path. |
| `LOCAL_TTS_URL` | OpenAI-compatible base URL, e.g. `http://127.0.0.1:8880/v1`. |
| `LOCAL_TTS_MODEL` | Model name the server expects, e.g. `kokoro`, `tts-1`. |
| `LOCAL_TTS_VOICE` | Voice name, e.g. `af_heart`, `tr_TR-fettah-medium`. |
| `LOCAL_TTS_API_KEY` | Optional `Authorization: Bearer` value. |
| `LOCAL_TTS_EXTRA_BODY` | JSON object merged into the request (server-specific knobs). |
| `LOCAL_TTS_CAPTIONS_URL` | Optional captioned endpoint, e.g. Kokoro's `/dev/captioned_speech`. |
| `LOCAL_TTS_CMD` | Command template for the `command` engine. |
| `VOICE_LANGUAGE` | Language code (`tr`, `en`, ...). |
| `VOICE_ALIGN` | `auto`, `backend`, `faster-whisper`, `whisper.cpp`. |
| `WHISPER_MODEL` | faster-whisper model size or path (default `small`). |
| `WHISPER_DEVICE` | faster-whisper device (default `cpu`). |
| `WHISPER_COMPUTE_TYPE` | faster-whisper compute type (default `int8`). |
| `WHISPER_CPP_BIN` | whisper.cpp binary (e.g. `whisper-cli`). |
| `WHISPER_CPP_MODEL` | whisper.cpp ggml model path (e.g. `ggml-small.bin`). |

Examples (documentation only; no model is shipped):

```bash
# ElevenLabs, one take
python scripts/gen_voice.py stories/<slug>/SCRIPT.md --engine elevenlabs --voice <voice-id>

# Kokoro-FastAPI, English, word times from the server
python scripts/gen_voice.py stories/<slug>/SCRIPT.md --engine openai \
  --base-url http://127.0.0.1:8880/v1 --model kokoro --voice af_heart \
  --captions-url http://127.0.0.1:8880/dev/captioned_speech --language en

# Piper, Turkish, word times from faster-whisper
python scripts/gen_voice.py stories/<slug>/SCRIPT.md --engine command \
  --command 'piper -m tr_TR-fettah-medium -f {out}' --language tr \
  --align faster-whisper
```

## 5. Errors and safety

- Missing config: name the exact flag or variable to set.
- HTTP connection refused: name the URL and suggest starting the local server.
- HTTP 4xx/5xx: show the status and the response body; never the key.
- Missing whisper.cpp binary/model or faster-whisper package: show the install/download hint and
  the alternative aligner.
- Invalid backend timestamps: warn and fall back to the local aligner in `auto`; error in
  `backend`.
- No API keys or tokens in logs or `voice_meta.json`.
- The `command` engine splits the template with `shlex` and substitutes per argument; it does not
  use a shell. Shell features (pipes, redirection) are not supported; use `{text_file}` or stdin.
- Model licences are the user's choice; the docs list the common ones (XTTS-v2 non-commercial,
  Piper engine GPL-3.0, Chatterbox MIT, Kokoro Apache-2.0).

## 6. Files changed

Code:

- add `templates/scripts/voice_align.py`;
- add `templates/scripts/gen_voice.py` (moved from `templates/tr/gen_voice_el.py`);
- remove `templates/tr/gen_voice_el.py`;
- rework `templates/scripts/words_from_voice.py`.

Docs:

- `skills/yuxor-3d-v3/SKILL.md` (voice paths, local commands);
- `skills/yuxor-3d-v3/references/AUDIO.md` (local voice pipeline);
- `skills/yuxor-3d-v3/templates/tr/README.md` (Turkish examples, old path note);
- `skills/yuxor-3d-v3/templates/goddard/README.md` (script path);
- `README.md` and `README.tr.md` (install, Settings, licences, verified table, troubleshooting).

## 7. Testing

Static:

- `python -m py_compile` on every touched script;
- `--help` on `gen_voice.py`, `words_from_voice.py`, `voice_align.py`;
- `--selftest` on `gen_voice.py` and `voice_align.py`;
- `--dry-run` for each engine configuration without a network call.

Real, on this machine (RTX 5060 8 GB, Python 3.14, uv and Docker present, 36 GB free):

1. Piper (Turkish voice) through the `command` engine with a short script that includes a
   `{{spoken|shown}}` number token; align with faster-whisper; check `words.json`, beats and the
   shown form; inspect `align_raw.json`.
2. Kokoro-FastAPI in Docker (CPU image) through the `openai` engine with an English script and
   its `/dev/captioned_speech` endpoint; check the backend-timestamp path.
3. whisper.cpp alignment on the Piper take; compare word counts and interpolation stats with
   faster-whisper.
4. `--timestamps-json` with a small hand-written alignment.
5. `/check`.

Heavy test dependencies go in a temporary Python 3.12 venv (uv) and/or Docker, outside the
repository. Test outputs stay out of git (`voice/*.wav` is already ignored).

## 8. Risks and open points

- Turkish `small` whisper can mis-hear short words; the difflib alignment and interpolation
  mitigate it, but `medium` or `large-v3-turbo` is recommended when a GPU is available.
- Local TTS prosody differs from ElevenLabs; the one-take path keeps the flow. A server with a
  short text limit may need per-line synthesis later; not in this change.
- Kokoro has no official Turkish voice; Turkish users need Piper, Chatterbox or XTTS. XTTS-v2 is
  non-commercial.
- whisper.cpp's JSON token timeline has had VAD-related bugs upstream; the design does not enable
  VAD, and the test above is the verification gate.
- Python 3.14 has no torch/ctranslate2 wheels yet; the docs point to a Python 3.12 venv for
  faster-whisper, or to whisper.cpp, which needs no Python packages.

## 9. Decisions taken

- Rename `templates/tr/gen_voice_el.py` to `templates/scripts/gen_voice.py`; no compatibility
  wrapper.
- Keep `eleven_voice.py` ElevenLabs-only; the local path is the one-take script.
- Model-independent: no model is the default; the user configures the HTTP server or CLI.
- Full local test on this machine (Piper + Kokoro + faster-whisper + whisper.cpp).

## 10. Test results (2026-12-14, Linux, RTX 5060 8 GB)

Environment: Python 3.12 venv via `uv` (the system Python is 3.14), Docker, ffmpeg. Test scripts
and audio lived under `/tmp/yuxor-voice-test`, outside the repository.

- **Piper** `tr_TR-dfki-medium` (the only Turkish voice in the public `rhasspy/piper-voices`
  repository) through the `command` engine: 8.7 s, 2 lines, number tokens resolved. faster-whisper
  `small` aligned 12 of 20 spoken words; whisper.cpp `small` also 12. The rest were interpolated:
  the small model misheard "Ay'a" and read the token's spoken form "bin dokuz yirmide" as
  "1920'de", which is expected for a synthetic voice. The shown forms (`1920'de`, `12,5`) and the
  beat numbers were correct.
- **whisper.cpp**: built from source; `-ojf` BPE tokens reassembled correctly; word times were
  within ~0.1-0.3 s of faster-whisper on the same take.
- **Kokoro-FastAPI** (Docker CPU image) through the `openai` engine: the standard
  `/v1/audio/speech` endpoint with faster-whisper; `/dev/captioned_speech` backend timestamps
  (26 of 26 words aligned, 0 interpolated with the tokenized English script); and
  `--timestamps-json` with the captioned output.
- **Script shapes**: the table and `%%%` forms both parse. A table row containing a
  `{{spoken|shown}}` token exposed a pipe-in-cell parsing bug; it is fixed with a brace-aware row
  splitter and covered by the selftest.
- **ElevenLabs engine**: a local mock server returned a WAV and a character alignment; the
  request body, the `xi-api-key` header, the response parsing, the word mapping and the WAV
  writer all passed. No live account or credits were used.
- **Error paths**: missing ElevenLabs key, missing faster-whisper, an unreachable local server and
  a missing command all give the intended messages.
- **Environment note**: faster-whisper 1.2.1 with `av` 19 fails on `metadata_errors`; `av<16` works.
  `templates/scripts/requirements-voice.txt` records the pin.
- **Turkish local models** through the same `command` engine on one 34-word, three-sentence
  narration: Ahenk 34/34 words and 0% ASR WER; Ahenk Cep 34/34 and 0%; Trendyol-TTS 33/34 and
  2.9%; Qwen3 0.6B Turkish 33/34 and 2.9%; Qwen3 Tiny 33/34 and 5.9% after a sentence split
  (20/34 and 47% without); Pocket TTS Turkish 32/34 and 8.8%; FreyaTTS-small 25/34 and 61.8%
  (its duration head was unstable on the longer sentence). Licences, loaders and the wrapper
  contract: `skills/yuxor-3d-v3/references/TTS_MODELS.md`.

- **Full-length takes (237 Turkish words, 20 lines)**: Chatterbox Multilingual V3, XTTS-v2 and
  Fish Audio S2-Pro, each with the same shared reference voice; per-line assembly and ASR checks
  are handled by `assemble_take.py` and `asr_wer.py`. Chatterbox V3 needs the GitHub package
  (PyPI 0.1.7 is V2); XTTS-v2 needs `transformers==4.57`; S2-Pro fits the 8 GB card as 4-bit NF4.
  Chatterbox's built-in voice is English-accented on Turkish; use a native reference.
- **Take swaps**: `make_words_ts.py` writes `words.ts`; `with_take.sh` installs an alternate take,
  regenerates the module and restores the canonical files byte-for-byte.

Not tested: a live ElevenLabs account, macOS/Windows, and the new wrappers outside Linux.
