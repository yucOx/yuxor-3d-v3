#!/usr/bin/env python3
"""One-take voice-over for a yuxor short, with any voice engine and real word timings.

    words.json = [{"w": word, "s": start_s, "e": end_s, "beat": line number}, ...]
    voice.wav  = 48 kHz mono

`beat` is the line number (0 for the goddard template, 1 for the upstream rail template:
pass `--beat-from 1`). A table script carries its own beat numbers.

Engines:
  elevenlabs   the service's text-to-speech with character alignment (paid credits)
  openai       an OpenAI-compatible local server, e.g. Kokoro-FastAPI, Speaches, LocalAI,
               Chatterbox-TTS-Server: POST {base}/audio/speech
  command      any CLI that writes a WAV, e.g. Piper; the spoken text goes to stdin (or
               into {text}) and the command writes {out}
  auto         --engine > VOICE_ENGINE > LOCAL_TTS_URL/LOCAL_TTS_CMD > ELEVENLABS_API_KEY

Word timings, in this order (force one with --align):
  backend          the engine's own timestamps: ElevenLabs alignment, --captions-url
                   (Kokoro's /dev/captioned_speech) or --timestamps-json
  faster-whisper   local alignment with faster-whisper
  whisper.cpp      local alignment with a whisper.cpp binary and a ggml model
  auto             backend -> faster-whisper -> whisper.cpp -> a clear error

Numbers. Text-to-speech misreads digits in Turkish (years, decimals, model names). Write each
one as a token with the SPOKEN form first and the SHOWN form second:

    {{bin dokuz yirmide|1920'de}} bir profesör, Ay'a roket göndermeyi önerdi.
    Roket {{on iki virgül beş|12,5}} metre yükseldi.

The voice says the first form. words.json (and so the subtitles and the `B(beat, "word")`
anchors in story.ts) carries the second one, with the time span of its spoken words. Keep a
suffix inside the token on both sides ("bin dokuz yirmide" | "1920'de").

usage:
  python scripts/gen_voice.py SCRIPT.md                       # engine from the environment
  python scripts/gen_voice.py SCRIPT.md --engine elevenlabs --voice <voice-id>
  python scripts/gen_voice.py SCRIPT.md --engine openai \\
      --base-url http://127.0.0.1:8880/v1 --model kokoro --voice af_heart --language en
  python scripts/gen_voice.py SCRIPT.md --engine command \\
      --command 'piper -m tr_TR-fettah-medium -f {out}' --language tr --align faster-whisper
  python scripts/gen_voice.py SCRIPT.md --dry-run             # print the spoken text, call nothing
  python scripts/gen_voice.py --selftest                      # offline token/CLI checks
  python scripts/gen_voice.py --list-voices                   # an openai-compatible server's voices

Keys and local settings come from the environment or a .env file in the project root:
ELEVEN_KEY/ELEVENLABS_API_KEY, EL_VOICE, LOCAL_TTS_URL, LOCAL_TTS_MODEL, LOCAL_TTS_VOICE,
LOCAL_TTS_API_KEY, LOCAL_TTS_EXTRA_BODY, LOCAL_TTS_CAPTIONS_URL, LOCAL_TTS_CMD, VOICE_ENGINE,
VOICE_LANGUAGE, VOICE_ALIGN, WHISPER_MODEL, WHISPER_DEVICE, WHISPER_COMPUTE_TYPE,
WHISPER_CPP_BIN, WHISPER_CPP_MODEL.

Needs ffmpeg, and numpy for the WAV writer.
"""
import argparse
import base64
import json
import os
import re
import shlex
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import wave
from pathlib import Path

try:
    import voice_align as va
except ImportError:
    sys.exit("voice_align.py must sit next to gen_voice.py (copy all of templates/scripts/).")

SR = 48000
ELEVEN_API = "https://api.elevenlabs.io"
ELEVEN_MODEL = "eleven_multilingual_v2"
DEFAULT_VOICE = "JBFqnCBsd6RMkjVDRZzb"  # George, "Warm, Captivating Storyteller"


# ---------------------------------------------------------------- settings
_DOTENV = None


def dotenv():
    """KEY=VALUE lines from the project .env (git-ignored), first match wins; env vars win."""
    global _DOTENV
    if _DOTENV is None:
        _DOTENV = {}
        for path in (Path(__file__).resolve().parent.parent / ".env", Path.cwd() / ".env"):
            if not path.exists():
                continue
            for line in path.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, value = line.split("=", 1)
                key, value = key.strip(), value.strip().strip("'\"")
                if key:
                    _DOTENV.setdefault(key, value)
    return _DOTENV


def env(name):
    return os.environ.get(name) or dotenv().get(name)


def eleven_key():
    return env("ELEVEN_KEY") or env("ELEVENLABS_API_KEY")


def fail(message):
    raise SystemExit(message)


# ---------------------------------------------------------------- http + audio
def post(url, body, headers=None, timeout=180):
    """-> (response bytes, content type). Raises SystemExit with the server's message."""
    req = urllib.request.Request(
        url, data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json", **(headers or {})}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read(), r.headers.get("Content-Type", "")
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")[:800]
        hint = " (the ElevenLabs quota may be used up.)" if "quota" in detail.lower() else ""
        fail(f"{url}: HTTP {e.code}{hint}\n{detail}")
    except urllib.error.URLError as e:
        fail(f"cannot reach {url}: {e.reason}\nStart the local TTS server or check the URL.")


def get_json(url, headers=None):
    req = urllib.request.Request(url, headers=headers or {})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        fail(f"{url}: HTTP {e.code}\n" + e.read().decode("utf-8", "replace")[:500])
    except urllib.error.URLError as e:
        fail(f"cannot reach {url}: {e.reason}\nStart the local TTS server or check the URL.")


def extract_audio(data, content_type):
    """Raw audio bytes from a response; JSON responses may carry base64 audio."""
    if "json" in (content_type or "").lower():
        obj = json.loads(data)
        for key in ("audio", "audio_base64", "data"):
            value = obj.get(key) if isinstance(obj, dict) else None
            if isinstance(value, str):
                return base64.b64decode(value)
        fail("the server returned JSON without audio: " + json.dumps(obj)[:500])
    return data


def decode_audio(data):
    """Any audio ffmpeg can probe -> 48 kHz mono float32 bytes."""
    try:
        r = subprocess.run(["ffmpeg", "-v", "error", "-i", "pipe:0", "-f", "f32le",
                            "-acodec", "pcm_f32le", "-ar", str(SR), "-ac", "1", "-"],
                           input=data, capture_output=True)
    except FileNotFoundError:
        fail("ffmpeg not found; install ffmpeg (it decodes the engine's audio).")
    if r.returncode != 0:
        detail = r.stderr.decode("utf-8", "replace")[-800:]
        fail("ffmpeg could not decode the synthesized audio (is ffmpeg installed?):\n" + detail)
    return r.stdout


def write_wav(path, f32_bytes, normalize=True):
    """Write 48 kHz mono int16; returns the duration in seconds."""
    try:
        import numpy as np
    except ImportError:
        fail("numpy is required for the WAV writer: pip install numpy")

    samples = np.frombuffer(f32_bytes, dtype="<f4")
    if samples.size == 0:
        fail("the engine returned no audio")
    peak = float(np.max(np.abs(samples)))
    if peak == 0:
        fail("the engine returned silent audio")
    if normalize:
        samples = samples / peak * 10 ** (-3 / 20)
    pcm = (np.clip(samples, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    return samples.size / SR


def openai_endpoint(base):
    b = base.rstrip("/")
    if b.endswith("/audio/speech"):
        return b
    return b + "/audio/speech" if b.endswith("/v1") else b + "/v1/audio/speech"


def command_argv(template, out, text_file, text, language="", voice="", speed=1.0):
    """Split the template first, then substitute, so text with spaces stays one argument.

    `{text}` is substituted last: placeholders inside the narration must stay literal.
    """
    parts = shlex.split(template, posix=(os.name != "nt"))
    first = {"{out}": str(out), "{text_file}": str(text_file), "{language}": language or "",
             "{voice}": voice or "", "{speed}": str(speed)}
    argv = []
    for part in parts:
        for key, value in first.items():
            part = part.replace(key, value)
        argv.append(part.replace("{text}", text))
    return argv


def parse_extra_values(items, raw_env=None):
    extra = {}
    if raw_env:
        try:
            obj = json.loads(raw_env)
        except ValueError:
            fail("LOCAL_TTS_EXTRA_BODY must be a JSON object")
        if not isinstance(obj, dict):
            fail("LOCAL_TTS_EXTRA_BODY must be a JSON object")
        extra.update(obj)
    for item in items or []:
        if "=" not in item:
            fail("--extra-body expects KEY=VALUE")
        key, value = item.split("=", 1)
        try:
            value = json.loads(value)
        except ValueError:
            pass
        extra[key.strip()] = value
    return extra


def parse_extra(args):
    return parse_extra_values(args.extra_body, env("LOCAL_TTS_EXTRA_BODY"))


# ---------------------------------------------------------------- engines
def resolve_engine(args):
    eng = args.engine if args.engine not in (None, "", "auto") else env("VOICE_ENGINE")
    if eng in (None, "", "auto"):
        if env("LOCAL_TTS_URL"):
            eng = "openai"
        elif env("LOCAL_TTS_CMD"):
            eng = "command"
        elif eleven_key():
            eng = "elevenlabs"
    if eng not in ("elevenlabs", "openai", "command"):
        fail("No voice engine configured. Set VOICE_ENGINE=elevenlabs|openai|command, "
             "or LOCAL_TTS_URL / LOCAL_TTS_CMD / ELEVENLABS_API_KEY. See --help.")
    return eng


def synth_elevenlabs(text, args):
    key = eleven_key()
    if not key:
        fail("No ElevenLabs key: set ELEVEN_KEY or ELEVENLABS_API_KEY (or use a local engine).")
    voice = args.voice or env("EL_VOICE") or DEFAULT_VOICE
    model = args.model or env("EL_MODEL") or ELEVEN_MODEL
    body = {"text": text, "model_id": model,
            "voice_settings": {"stability": args.stability, "similarity_boost": args.similarity,
                               "speed": args.speed}}
    url = f"{ELEVEN_API}/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128"
    data, _content_type = post(url, body, {"xi-api-key": key}, timeout=getattr(args, "timeout", 180))
    obj = json.loads(data)
    al = obj.get("alignment") or {}
    chars = al.get("characters") or []
    starts = al.get("character_start_times_seconds") or []
    ends = al.get("character_end_times_seconds") or []
    if len(chars) != len(text) or len(starts) != len(text) or len(ends) != len(text):
        fail(f"ElevenLabs alignment covers {len(chars)} of {len(text)} characters; the service "
             "normalised the text. Use --align faster-whisper or whisper.cpp.")
    audio = base64.b64decode(obj["audio_base64"])
    backend = {"characters": chars, "character_start_times_seconds": starts,
               "character_end_times_seconds": ends}
    info = {"engine": "elevenlabs", "model": model, "voice": voice}
    return decode_audio(audio), backend, info, backend


def synth_openai(text, args):
    base = args.base_url or env("LOCAL_TTS_URL")
    if not base:
        fail("No local server: set LOCAL_TTS_URL or --base-url (e.g. http://127.0.0.1:8880/v1).")
    model = args.model or env("LOCAL_TTS_MODEL")
    voice = args.voice or env("LOCAL_TTS_VOICE")
    key = args.api_key or env("LOCAL_TTS_API_KEY")
    if not model:
        fail("No local model: set LOCAL_TTS_MODEL or --model (e.g. kokoro, tts-1).")
    if not voice:
        fail("No local voice: set LOCAL_TTS_VOICE or --voice (e.g. af_heart).")
    headers = {"Authorization": f"Bearer {key}"} if key else {}
    body = {"model": model, "input": text, "voice": voice, "response_format": "wav"}
    if args.speed != 1.0:
        body["speed"] = args.speed
    body.update(parse_extra(args))
    timeout = getattr(args, "timeout", 180)
    captions = args.captions_url or env("LOCAL_TTS_CAPTIONS_URL")
    backend, backend_raw, f32 = None, None, None
    if captions:
        cbody = dict(body)
        cbody["stream"] = False
        try:
            data, _ctype = post(captions, cbody, headers, timeout=timeout)
            obj = json.loads(data)
            audio = obj.get("audio") or obj.get("audio_base64")
            ts = obj.get("timestamps") or obj.get("words")
            if audio and ts is not None:
                f32 = decode_audio(base64.b64decode(audio))
                backend = va.normalize_timestamps(ts, args.timestamp_unit)
                backend_raw = ts
            else:
                print(f"warning: {captions} returned no audio+timestamps; using the standard endpoint",
                      file=sys.stderr)
        except (SystemExit, ValueError) as e:
            print(f"warning: captioned endpoint failed ({e}); using the standard endpoint", file=sys.stderr)
    if f32 is None:
        data, ctype = post(openai_endpoint(base), body, headers, timeout=timeout)
        f32 = decode_audio(extract_audio(data, ctype))
    if args.timestamps_json:
        obj = json.loads(Path(args.timestamps_json).read_text(encoding="utf-8"))
        if isinstance(obj, dict) and "characters" in obj:
            backend = ("char", obj)
        else:
            backend = va.normalize_timestamps(obj, args.timestamp_unit)
        backend_raw = obj
    info = {"engine": "openai", "model": model, "voice": voice, "base_url": base}
    if captions:
        info["captions_url"] = captions
    return f32, backend, info, backend_raw


def synth_command(text, args, language):
    template = args.command or env("LOCAL_TTS_CMD")
    if not template:
        fail("No command: set LOCAL_TTS_CMD or --command (e.g. 'piper -m voice.onnx -f {out}').")
    with tempfile.TemporaryDirectory() as td:
        td = Path(td)
        out = td / "command.wav"
        text_file = td / "text.txt"
        text_file.write_text(text, encoding="utf-8")
        argv = command_argv(template, out, text_file, text, language,
                            args.voice or env("LOCAL_TTS_VOICE") or "", args.speed)
        stdin = text.encode("utf-8") if args.command_stdin == "text" else None
        try:
            r = subprocess.run(argv, input=stdin, capture_output=True, timeout=1800)
        except FileNotFoundError:
            fail(f"command not found: {argv[0] if argv else template}")
        except subprocess.TimeoutExpired:
            fail(f"command timed out after 1800 s: {template}")
        if r.returncode != 0:
            detail = (r.stderr or r.stdout).decode("utf-8", "replace")[-1000:]
            fail(f"command exited with {r.returncode}:\n{detail}")
        if not out.exists() or out.stat().st_size == 0:
            stdout = (r.stdout or b"").decode("utf-8", "replace")[-500:]
            fail(f"the command wrote no file to {out}; use {{out}} as its output path.\n{stdout}")
        f32 = decode_audio(out.read_bytes())
    info = {"engine": "command"}
    return f32, None, info, None


# ---------------------------------------------------------------- alignment
def resolve_language(args, meta):
    return args.language or env("VOICE_LANGUAGE") or meta.get("language") or "auto"


def faster_whisper_available():
    import importlib.util
    return importlib.util.find_spec("faster_whisper") is not None


def resolve_align(args, engine, backend):
    al = args.align or env("VOICE_ALIGN") or "auto"
    if al == "auto":
        if backend is not None:
            return "backend"
        if faster_whisper_available():
            return "faster-whisper"
        if args.whisper_cpp_bin and args.whisper_cpp_model:
            return "whisper.cpp"
        fail("No local aligner available. Install faster-whisper (`pip install faster-whisper`) "
             "or set --whisper-cpp-bin and --whisper-cpp-model (WHISPER_CPP_BIN/WHISPER_CPP_MODEL).")
    if al == "backend" and backend is None:
        fail("--align backend needs an engine with timestamps: ElevenLabs, --captions-url, "
             "or --timestamps-json.")
    if al == "faster-whisper" and not faster_whisper_available():
        fail("faster-whisper is not installed; use --align whisper.cpp or install it.")
    if al == "whisper.cpp" and not (args.whisper_cpp_bin and args.whisper_cpp_model):
        fail("--align whisper.cpp needs --whisper-cpp-bin and --whisper-cpp-model "
             "(or WHISPER_CPP_BIN/WHISPER_CPP_MODEL).")
    if al not in ("backend", "faster-whisper", "whisper.cpp"):
        fail(f"unknown aligner {al!r} (auto, backend, faster-whisper, whisper.cpp)")
    return al


def build_words(script, aligner, backend, wav, args, language):
    if aligner == "backend":
        if isinstance(backend, tuple) and backend and backend[0] == "char":
            obj = backend[1]
        elif isinstance(backend, dict):
            obj = backend
        else:
            obj = None
        if obj is not None:
            chars = obj.get("characters")
            starts = obj.get("character_start_times_seconds") or obj.get("starts")
            ends = obj.get("character_end_times_seconds") or obj.get("ends")
            if chars is None or starts is None or ends is None:
                fail("character alignment JSON needs characters, character_start_times_seconds "
                     "and character_end_times_seconds.")
            words, stats = va.from_char_alignment(script, chars, starts, ends)
            return {"words": words, "stats": stats, "aligner": "backend:character-alignment"}
        if isinstance(backend, list):
            words, stats = va.words_from_timestamps(script, backend)
            return {"words": words, "stats": stats, "aligner": "backend:word-timestamps"}
        fail("--align backend found no timestamps")
    if aligner == "faster-whisper":
        rec, info = va.recognized_faster_whisper(wav, language, args.whisper_model,
                                                 args.whisper_device, args.whisper_compute_type)
        words, stats = va.words_from_timestamps(script, rec)
        return {"words": words, "stats": stats, "aligner": "faster-whisper",
                "recognized": rec, "info": info}
    if aligner == "whisper.cpp":
        rec, info = va.recognized_whisper_cpp(wav, args.whisper_cpp_bin, args.whisper_cpp_model, language)
        words, stats = va.words_from_timestamps(script, rec)
        return {"words": words, "stats": stats, "aligner": "whisper.cpp",
                "recognized": rec, "info": info}
    fail(f"unknown aligner {aligner!r}")


def list_voices(args):
    base = args.base_url or env("LOCAL_TTS_URL")
    if not base:
        fail("--list-voices needs --base-url or LOCAL_TTS_URL.")
    key = args.api_key or env("LOCAL_TTS_API_KEY")
    headers = {"Authorization": f"Bearer {key}"} if key else {}
    b = base.rstrip("/")
    urls = [b + "/audio/voices"]
    if not b.endswith("/v1"):
        urls.append(b + "/v1/audio/voices")
    last = None
    for url in urls:
        try:
            obj = get_json(url, headers)
            break
        except SystemExit as e:
            last = e
    else:
        raise last
    voices = obj.get("voices", obj) if isinstance(obj, dict) else obj
    if isinstance(voices, dict):
        voices = list(voices.values())
    for v in voices:
        if isinstance(v, str):
            print(v)
        elif isinstance(v, dict):
            print(v.get("id") or v.get("voice_id") or v.get("name") or json.dumps(v, ensure_ascii=False))
        else:
            print(v)


# ---------------------------------------------------------------- selftest
def selftest():
    va.selftest()
    assert openai_endpoint("http://127.0.0.1:8880/v1") == "http://127.0.0.1:8880/v1/audio/speech"
    assert openai_endpoint("http://127.0.0.1:8880") == "http://127.0.0.1:8880/v1/audio/speech"
    assert openai_endpoint("http://x/v1/audio/speech") == "http://x/v1/audio/speech"
    argv = command_argv("piper -m voice.onnx -f {out}", "/tmp/o.wav", "/tmp/t.txt", "merhaba dünya")
    assert argv == ["piper", "-m", "voice.onnx", "-f", "/tmp/o.wav"], argv
    argv = command_argv('tts --text "{text}" --lang {language} --out {out}',
                        "/tmp/o.wav", "/tmp/t.txt", "merhaba dünya", "tr")
    assert argv == ["tts", "--text", "merhaba dünya", "--lang", "tr", "--out", "/tmp/o.wav"], argv
    argv = command_argv("tts --text {text} --voice {voice}", "/tmp/o.wav", "/tmp/t.txt",
                        "say {voice} now", voice="bob")
    assert argv == ["tts", "--text", "say {voice} now", "--voice", "bob"], argv
    assert parse_extra_values(["speed=1.2", "lang=tr", "flag=true"]) == \
        {"speed": 1.2, "lang": "tr", "flag": True}
    print("gen_voice selftest ok")


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(
        description="One-take voice-over with word timings, for ElevenLabs or a local TTS engine.",
        epilog="The number token is {{spoken|shown}}; see the module docstring for engine examples.")
    ap.add_argument("script", nargs="?", help="SCRIPT.md (a | # | Beat | Narration | table, a line script, "
                                             "or narration.txt)")
    ap.add_argument("--engine", choices=("auto", "elevenlabs", "openai", "command"), default=None,
                    help="voice engine (default: VOICE_ENGINE, else local config, else ElevenLabs)")
    ap.add_argument("--out-dir", help="where voice.wav and words.json go (default: <script folder>/voice)")
    ap.add_argument("--beat-from", type=int, choices=(0, 1), default=0,
                    help="first line's beat for a line or plain script (0 goddard, 1 rail); tables carry their own")
    ap.add_argument("--language", help="language code; default: the script preamble, VOICE_LANGUAGE, else auto")
    ap.add_argument("--align", choices=("auto", "backend", "faster-whisper", "whisper.cpp"), default=None,
                    help="word-timing source (default: VOICE_ALIGN, else auto)")
    ap.add_argument("--timestamps-json", help="external word timestamps (or an ElevenLabs character alignment)")
    ap.add_argument("--timestamp-unit", choices=("auto", "s", "ms"), default="auto",
                    help="unit of --timestamps-json values (auto: ms above 1000)")
    ap.add_argument("--voice", help="voice id/name (ElevenLabs or the local server; env EL_VOICE/LOCAL_TTS_VOICE)")
    ap.add_argument("--model", help="model id/name (env EL_MODEL/LOCAL_TTS_MODEL)")
    ap.add_argument("--speed", type=float, default=1.0, help="speech speed where the engine supports it")
    ap.add_argument("--stability", type=float, default=0.5, help="ElevenLabs voice setting")
    ap.add_argument("--similarity", type=float, default=0.75, help="ElevenLabs similarity_boost")
    ap.add_argument("--base-url", help="OpenAI-compatible base URL (env LOCAL_TTS_URL)")
    ap.add_argument("--api-key", help="optional Bearer key for the local server (env LOCAL_TTS_API_KEY)")
    ap.add_argument("--extra-body", action="append", metavar="KEY=VALUE",
                    help="extra JSON field for the local server request (repeatable)")
    ap.add_argument("--captions-url", help="captioned endpoint returning audio+timestamps, e.g. Kokoro's "
                                           "/dev/captioned_speech (env LOCAL_TTS_CAPTIONS_URL)")
    ap.add_argument("--timeout", type=int, default=180, help="HTTP timeout in seconds (default: %(default)s)")
    ap.add_argument("--command", help="command template for the command engine, e.g. 'piper -m voice.onnx -f {out}' "
                                      "(env LOCAL_TTS_CMD)")
    ap.add_argument("--command-stdin", choices=("text", "none"), default="text",
                    help="send the spoken text to the command's stdin (default: text)")
    ap.add_argument("--whisper-model", default=env("WHISPER_MODEL") or "small",
                    help="faster-whisper model size or path (default: %(default)s)")
    ap.add_argument("--whisper-device", default=env("WHISPER_DEVICE") or "cpu",
                    help="faster-whisper device (default: %(default)s)")
    ap.add_argument("--whisper-compute-type", default=env("WHISPER_COMPUTE_TYPE") or "int8",
                    help="faster-whisper compute type (default: %(default)s)")
    ap.add_argument("--whisper-cpp-bin", default=env("WHISPER_CPP_BIN"),
                    help="whisper.cpp binary (env WHISPER_CPP_BIN)")
    ap.add_argument("--whisper-cpp-model", default=env("WHISPER_CPP_MODEL"),
                    help="whisper.cpp ggml model (env WHISPER_CPP_MODEL)")
    ap.add_argument("--no-normalize", action="store_true", help="leave the engine's peak level alone")
    ap.add_argument("--list-voices", action="store_true", help="list an openai-compatible server's voices")
    ap.add_argument("--dry-run", action="store_true", help="print the spoken text and settings; call nothing")
    ap.add_argument("--selftest", action="store_true", help="run the offline checks and exit")
    a = ap.parse_args()

    if a.selftest:
        selftest()
        return
    sys.stdout.reconfigure(encoding="utf-8")
    if a.list_voices:
        list_voices(a)
        return
    if not a.script:
        ap.error("give the script path (or --selftest / --list-voices)")

    try:
        lines, meta = va.read_script(a.script, a.beat_from)
        script = va.ScriptText(lines)
    except va.AlignmentError as e:
        fail(str(e))
    except FileNotFoundError as e:
        fail(f"file not found: {e.filename}")
    spoken = " ".join(script.spoken_lines)
    bare = [i + 1 for i, text in enumerate(script.spoken_lines) if re.search(r"\d", text)]
    if bare:
        print(f"WARNING: line(s) {', '.join(map(str, bare))} still contain digits; the voice may misread "
              f"them. Write them as {{{{spoken|shown}}}}.", file=sys.stderr)
    language = resolve_language(a, meta)
    out_dir = Path(a.out_dir) if a.out_dir else Path(a.script).resolve().parent / "voice"

    if a.dry_run:
        try:
            eng = resolve_engine(a)
        except SystemExit as e:
            eng = f"not configured ({e})"
        print(spoken)
        print(f"\nengine {eng}; language {language}; align {a.align or env('VOICE_ALIGN') or 'auto'}; "
              f"{len(lines)} lines, {len(spoken)} characters. Output would be {out_dir}/",
              file=sys.stderr)
        return

    eng = resolve_engine(a)
    if eng == "elevenlabs":
        f32, backend, info, backend_raw = synth_elevenlabs(spoken, a)
    elif eng == "openai":
        f32, backend, info, backend_raw = synth_openai(spoken, a)
    else:
        f32, backend, info, backend_raw = synth_command(spoken, a, language)

    out_dir.mkdir(parents=True, exist_ok=True)
    wav = out_dir / "voice.wav"
    duration = write_wav(wav, f32, normalize=not a.no_normalize)

    aligner = resolve_align(a, eng, backend)
    try:
        result = build_words(script, aligner, backend, wav, a, language)
    except va.AlignmentError as e:
        fail(str(e))

    (out_dir / "words.json").write_text(
        json.dumps(result["words"], ensure_ascii=False, indent=1), encoding="utf-8")
    if result.get("recognized") is not None:
        (out_dir / "align_raw.json").write_text(
            json.dumps({"aligner": result["aligner"], "info": result.get("info"),
                        "recognized": result["recognized"]}, ensure_ascii=False, indent=1),
            encoding="utf-8")
    if backend_raw is not None:
        (out_dir / "align_backend_raw.json").write_text(
            json.dumps(backend_raw, ensure_ascii=False, indent=1), encoding="utf-8")

    voice_meta = {"script": str(a.script), "engine": info.get("engine"), "model": info.get("model"),
                  "voice": info.get("voice"), "language": language, "aligner": result["aligner"],
                  "duration_s": round(duration, 3), "sample_rate": SR, **result["stats"],
                  "created": time.strftime("%Y-%m-%d %H:%M:%S")}
    for key in ("base_url", "captions_url"):
        if info.get(key):
            voice_meta[key] = info[key]
    (out_dir / "voice_meta.json").write_text(
        json.dumps(voice_meta, ensure_ascii=False, indent=1), encoding="utf-8")

    print(f"{len(result['words'])} words in {len(lines)} lines, {duration:.1f} s -> "
          f"{out_dir}/voice.wav, words.json")
    print(f"engine {info.get('engine')}  aligner {result['aligner']}  "
          f"{result['stats']['aligned']} aligned, {result['stats']['interpolated']} interpolated")


if __name__ == "__main__":
    main()
