#!/usr/bin/env python3
"""Voice-over for a yuxor short: ONE ElevenLabs take for the whole script, with word timings taken from the
character alignment and written in the shape the film templates read.

    words.json = [{"w": word, "s": start_s, "e": end_s, "beat": line number}, ...]

`beat` is the line number, from 0 as the goddard template numbers it. The upstream rail template numbers
lines from 1: pass `--beat-from 1` for it.
    voice.wav  = 48 kHz mono

Numbers. Text-to-speech misreads digits in Turkish (years, decimals, model names). Write each one as a token
with the SPOKEN form first and the SHOWN form second:

    {{bin dokuz yirmide|1920'de}} bir profesör, Ay'a roket göndermeyi önerdi.
    Roket {{on iki virgül beş|12,5}} metre yükseldi.

The voice says the first form. words.json (and so the subtitles and the `B(beat, "word")` anchors in story.ts)
carries the second one, with the time span of its spoken words. Keep a suffix inside the token on both sides
("bin dokuz yirmide" | "1920'de"); a suffix left outside would become a word of its own.

usage:
  python3 gen_voice_el.py SCRIPT.md                 # writes <script folder>/voice/voice.wav and words.json
  python3 gen_voice_el.py SCRIPT.md --dry-run       # print the text that would be spoken, spend nothing
  python3 gen_voice_el.py --selftest                # check the token handling without the API

The script: notes first, a line that is exactly `%%%`, then one narration line per beat.
Keys: ELEVEN_KEY or ELEVENLABS_API_KEY in the environment. Needs numpy and ffmpeg.
"""
import argparse
import base64
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
import wave
from pathlib import Path

import numpy as np

MODEL = "eleven_multilingual_v2"
DEFAULT_VOICE = "JBFqnCBsd6RMkjVDRZzb"  # George, "Warm, Captivating Storyteller"
SR = 48000
TOKEN = re.compile(r"\{\{(.+?)\|(.+?)\}\}")


# ---------------------------------------------------------------- script
def read_script(path):
    """The narration lines: everything after a line that is exactly `%%%` (the whole file when there is none)."""
    lines = [ln.strip() for ln in Path(path).read_text(encoding="utf-8").splitlines()]
    if "%%%" in lines:
        lines = lines[lines.index("%%%") + 1:]
    return [ln for ln in lines if ln and not ln.startswith("#")]


def split_line(line):
    """-> (the line as spoken, [(start, end, shown), ...]) where start and end bound the spoken form inside it."""
    parts, spans, pos = [], [], 0
    for m in TOKEN.finditer(line):
        parts.append(line[pos:m.start()])
        start = sum(len(p) for p in parts)
        said, shown = m.group(1).strip(), m.group(2).strip()
        if not said or not shown:
            raise SystemExit(f"empty token in: {line}")
        parts.append(said)
        spans.append((start, start + len(said), shown))
        pos = m.end()
    parts.append(line[pos:])
    return "".join(parts), spans


# ---------------------------------------------------------------- words
def words_in(text, starts, ends, beat_of):
    """One entry per run of non-space characters in `text`, timed by the alignment arrays."""
    out = []
    for m in re.finditer(r"\S+", text):
        a, b = m.start(), m.end()
        out.append({"w": m.group(0), "a": a, "b": b, "beat": beat_of(a), "s": float(starts[a]), "e": float(ends[b - 1])})
    return out


def compact(words, ranges):
    """Replace the spoken words of each token (character range in the whole text) by its shown form."""
    out, i = [], 0
    for a, b, shown in sorted(ranges):
        while i < len(words) and words[i]["a"] < a:
            out.append(words[i])
            i += 1
        first = i
        while i < len(words) and words[i]["a"] < b:
            i += 1
        if i > first:
            out.append({"w": shown, "a": words[first]["a"], "b": words[i - 1]["b"], "beat": words[first]["beat"],
                        "s": words[first]["s"], "e": words[i - 1]["e"]})
    out.extend(words[i:])
    return out


def build(script_lines, starts, ends, beat_from=0):
    """words ({w, s, e, beat}) for one alignment of the joined spoken text."""
    spoken = [split_line(ln) for ln in script_lines]
    offsets, pos = [], 0
    for text, _spans in spoken:
        offsets.append(pos)
        pos += len(text) + 1
    whole = " ".join(text for text, _spans in spoken)
    bounds = [(off, k + beat_from) for k, off in enumerate(offsets)]

    def beat_of(idx):
        beat = beat_from
        for off, k in bounds:
            if idx >= off:
                beat = k
        return beat

    ranges = [(offsets[k] + a, offsets[k] + b, shown) for k, (_text, spans) in enumerate(spoken) for a, b, shown in spans]
    words = compact(words_in(whole, starts, ends, beat_of), ranges)
    for w in words:
        w["s"], w["e"] = round(w["s"], 4), round(w["e"], 4)
    return [{k: w[k] for k in ("w", "s", "e", "beat")} for w in words]


# ---------------------------------------------------------------- audio
def api_key():
    key = os.environ.get("ELEVEN_KEY") or os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        raise SystemExit("No key: set ELEVEN_KEY (or ELEVENLABS_API_KEY).")
    return key


def synthesize(text, voice, speed, stability, similarity):
    """-> (per-character start times, per-character end times, float32 mono samples at 48 kHz)"""
    body = {"text": text, "model_id": MODEL,
            "voice_settings": {"stability": stability, "similarity_boost": similarity, "speed": speed}}
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice}/with-timestamps?output_format=mp3_44100_128",
        data=json.dumps(body).encode(), headers={"xi-api-key": api_key(), "Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            data = json.loads(r.read())
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")[:300]
        hint = " The ElevenLabs quota is used up (quota_exceeded)." if "quota" in detail.lower() else ""
        raise SystemExit(f"ElevenLabs HTTP {e.code}:{hint}\n{detail}")
    al = data["alignment"]
    starts, ends, chars = al["character_start_times_seconds"], al["character_end_times_seconds"], al["characters"]
    if len(chars) != len(text) or len(starts) != len(text):
        raise SystemExit(f"alignment covers {len(chars)} of {len(text)} characters; cannot map word times")
    mp3 = base64.b64decode(data["audio_base64"])
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-f", "mp3", "-i", "pipe:0", "-f", "f32le", "-acodec", "pcm_f32le",
                          "-ar", str(SR), "-ac", "1", "-"], input=mp3, capture_output=True)
    return starts, ends, np.frombuffer(pcm.stdout, dtype=np.float32)


def write_wav(path, samples):
    peak = float(np.max(np.abs(samples))) or 1.0
    pcm = (np.clip(samples / peak * 10 ** (-3 / 20), -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


# ---------------------------------------------------------------- selftest
SELFTEST = """# test script
%%%
{{bin dokuz yirmide|1920'de}} bir profesör, Ay'a roket göndermeyi önerdi.
Roket {{on iki virgül beş|12,5}} metre yükseldi ve {{ve iki|V-2}} diye anıldı.
"""


def selftest():
    lines = read_script_text(SELFTEST)
    spoken = [split_line(ln)[0] for ln in lines]
    assert "{{" not in " ".join(spoken), "a token leaked into the spoken text"
    text = " ".join(spoken)
    starts, ends = [i * 0.05 for i in range(len(text))], [i * 0.05 + 0.04 for i in range(len(text))]
    words = build(lines, starts, ends)
    shown = [w["w"] for w in words if any(ch.isdigit() for ch in w["w"])]
    assert shown == ["1920'de", "12,5", "V-2"], shown
    assert all("{{" not in w["w"] for w in words), "a token leaked into the words"
    first = words[0]
    assert first["w"] == "1920'de" and first["beat"] == 0 and first["s"] == 0.0, first
    # "1920'de" covers "bin dokuz yirmide": three spoken words, 16 characters, then the space
    assert abs(first["e"] - (16 * 0.05 + 0.04)) < 1e-6, first
    assert [w["w"] for w in words[1:4]] == ["bir", "profesör,", "Ay'a"], words[1:4]
    assert words[-1]["beat"] == 1, words[-1]
    shifted = build(lines, starts, ends, beat_from=1)
    assert shifted[0]["beat"] == 1 and shifted[-1]["beat"] == 2, "beat_from"
    assert [w["w"] for w in shifted] == [w["w"] for w in words], "beat_from changed the words"
    v2 = next(w for w in words if w["w"] == "V-2")
    assert abs((v2["e"] - v2["s"]) - (5 * 0.05 + 0.04)) < 1e-6, v2  # "ve iki": six characters
    assert all(a["s"] <= b["s"] for a, b in zip(words, words[1:])), "words are not in time order"
    print("selftest ok:", len(words), "words; shown forms:", shown)
    print(json.dumps(words[:4], ensure_ascii=False))


def read_script_text(text):
    lines = [ln.strip() for ln in text.splitlines()]
    return [ln for ln in lines[lines.index("%%%") + 1:] if ln and not ln.startswith("#")]


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description="One-take ElevenLabs voice-over with word timings; numbers as {{spoken|shown}}.")
    ap.add_argument("script", nargs="?", help="SCRIPT.md (one narration line per beat after the separator line)")
    ap.add_argument("--out-dir", help="where voice.wav and words.json go (default: <script folder>/voice)")
    ap.add_argument("--voice", default=os.environ.get("EL_VOICE", DEFAULT_VOICE))
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--stability", type=float, default=0.5)
    ap.add_argument("--similarity", type=float, default=0.75)
    ap.add_argument("--beat-from", type=int, choices=(0, 1), default=0,
                    help="first line's beat number: 0 as the goddard template numbers lines, 1 for the upstream rail template")
    ap.add_argument("--dry-run", action="store_true", help="print the spoken text and warnings; call nothing")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        selftest()
        return
    if not a.script:
        ap.error("give the script path (or --selftest)")
    lines = read_script(a.script)
    if not lines:
        raise SystemExit("no narration lines after %%%")
    spoken = [split_line(ln)[0] for ln in lines]
    bare = [k + 1 for k, text in enumerate(spoken) if re.search(r"\d", text)]
    if bare:
        print(f"WARNING: line(s) {', '.join(map(str, bare))} still contain digits; the voice may misread them."
              f" Write them as {{{{spoken|shown}}}}.", file=sys.stderr)
    text = " ".join(spoken)
    out_dir = Path(a.out_dir) if a.out_dir else Path(a.script).resolve().parent / "voice"
    if a.dry_run:
        print(text)
        print(f"\n{len(lines)} lines, {len(text)} characters. Output would be {out_dir}/", file=sys.stderr)
        return
    starts, ends, samples = synthesize(text, a.voice, a.speed, a.stability, a.similarity)
    words = build(lines, starts, ends, a.beat_from)
    out_dir.mkdir(parents=True, exist_ok=True)
    write_wav(out_dir / "voice.wav", samples)
    (out_dir / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(words)} words in {len(lines)} lines, {len(samples) / SR:.1f} s -> {out_dir}/voice.wav, words.json")


if __name__ == "__main__":
    main()
