#!/usr/bin/env python3
"""Script parsing and word alignment for the voice pipeline.

One place for the two script shapes, the `{{spoken|shown}}` number tokens, and every
timing source the shorts use:

  * a table script:  | # | Beat | Narration | Picture |
  * a line script:   notes, a line that is exactly `%%%`, then one narration line per beat
  * plain narration: one line per beat

The result is always `[{w, s, e, beat}]` (plus `guess: true` on interpolated words), the
shape the film templates, the subtitles and the `B(beat, "word")` anchors read.

Timing sources:
  * backend word timestamps (`word`/`start_time`/`end_time` or `w`/`s`/`e`);
  * ElevenLabs character alignment;
  * faster-whisper word timestamps;
  * whisper.cpp `-ojf` token JSON, reassembled from BPE tokens into words.

`words_from_voice.py` and `gen_voice.py` both use this module. It imports no optional
package at module level; faster-whisper is imported only when it is actually used.

usage:
  python voice_align.py --selftest      # no network, no model, no optional package
"""
import argparse
import difflib
import json
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

TOKEN = re.compile(r"\{\{(.+?)\|(.+?)\}\}")
SPACE = re.compile(r"\S+")
LANG_LINE = re.compile(r"^\s*(?:\*\*)?([A-Za-z]+)(?:\*\*)?\s*:\s*(.+?)\s*$")

LANG_NAMES = {
    "english": "en", "ingilizce": "en", "ingiliz": "en",
    "turkish": "tr", "türkçe": "tr", "turkce": "tr",
    "indonesian": "id", "bahasa indonesia": "id", "indonesia": "id",
    "german": "de", "deutsch": "de",
    "french": "fr", "français": "fr", "francais": "fr",
    "spanish": "es", "español": "es", "espanol": "es",
    "italian": "it", "italiano": "it",
    "portuguese": "pt", "português": "pt", "portugues": "pt",
    "russian": "ru", "русский": "ru",
    "arabic": "ar", "japanese": "ja", "korean": "ko", "chinese": "zh",
}


class AlignmentError(Exception):
    """The script or the timings cannot be aligned; the message says what to fix."""


# ---------------------------------------------------------------- script
def read_language(text):
    """Language code from a preamble line (`Language:`, `Bahasa:`, `Dil:`), or None."""
    for line in text.splitlines()[:40]:
        m = LANG_LINE.match(line.strip().lstrip("-").strip())
        if not m or m.group(1).lower() not in ("language", "bahasa", "dil", "lang"):
            continue
        value = m.group(2).strip().strip("*` ")
        low = value.lower()
        if low in LANG_NAMES:
            return LANG_NAMES[low]
        m2 = re.match(r"([a-z]{2,3})(?:[-_].*)?$", low)
        if m2:
            return m2.group(1)
        word = re.split(r"[\s,;(]", low, 1)[0]
        return LANG_NAMES.get(word, word or None)
    return None


def split_table_row(line):
    """Split a markdown table row on `|`, ignoring pipes inside `{{spoken|shown}}`."""
    cells, current, depth, i = [], [], 0, 0
    while i < len(line):
        if line.startswith("{{", i):
            depth += 1
            current.append("{{")
            i += 2
            continue
        if line.startswith("}}", i) and depth:
            depth -= 1
            current.append("}}")
            i += 2
            continue
        if line[i] == "|" and depth == 0:
            cells.append("".join(current))
            current = []
        else:
            current.append(line[i])
        i += 1
    cells.append("".join(current))
    return cells


def _line_beats(body, beat_from, plain):
    lines = []
    for ln in body:
        if not ln or ln.startswith("#") or re.fullmatch(r"-{3,}", ln):
            continue
        if plain and LANG_LINE.match(ln.strip().lstrip("-").strip()):
            continue
        lines.append({"beat": len(lines) + beat_from, "text": ln})
    return lines


def read_script(path, beat_from=0):
    """-> ([{beat, text}, ...], {"format", "language"}).

    A line that is exactly `%%%` wins: everything after it is the narration, so a source
    table in the preamble cannot be mistaken for the script. With no separator, a
    `| # | Beat | Narration |` table wins; otherwise every non-empty, non-comment line is
    one beat. `beat_from` is the first line's beat in the line shapes (0 for goddard,
    1 for rail); a table carries its own numbers.
    """
    text = Path(path).read_text(encoding="utf-8")
    raw = [ln.strip() for ln in text.splitlines()]
    language = read_language(text)

    if "%%%" in raw:
        lines = _line_beats(raw[raw.index("%%%") + 1:], beat_from, plain=False)
        if not lines:
            raise AlignmentError(f"no narration lines after the separator in {path}")
        return lines, {"format": "lines", "language": language}

    table = []
    for ln in raw:
        if not ln.startswith("|"):
            continue
        cells = split_table_row(ln)
        # | # | Beat | Narration | Picture |
        if len(cells) >= 4 and cells[1].strip().isdigit():
            table.append({"beat": int(cells[1].strip()), "text": cells[3].strip()})
    if table:
        return table, {"format": "table", "language": language}

    lines = _line_beats(raw, beat_from, plain=True)
    if not lines:
        raise AlignmentError(f"no narration lines in {path}")
    return lines, {"format": "plain", "language": language}


def split_tokens(line):
    """-> (line as spoken, [(start, end, shown), ...]) with token ranges inside the spoken line."""
    parts, spans, pos = [], [], 0
    for m in TOKEN.finditer(line):
        parts.append(line[pos:m.start()])
        start = sum(len(p) for p in parts)
        said, shown = m.group(1).strip(), m.group(2).strip()
        if not said or not shown:
            raise AlignmentError(f"empty token in: {line}")
        parts.append(said)
        spans.append((start, start + len(said), shown))
        pos = m.end()
    parts.append(line[pos:])
    return "".join(parts), spans


class ScriptText:
    """The spoken text, its plain words with character offsets, and the token ranges."""

    def __init__(self, lines):
        self.lines = lines
        self.spoken_lines = [split_tokens(ln["text"])[0] for ln in lines]
        self.offsets, pos = [], 0
        for text in self.spoken_lines:
            self.offsets.append(pos)
            pos += len(text) + 1
        self.joined = " ".join(self.spoken_lines)
        self.bounds = [(off, ln["beat"]) for off, ln in zip(self.offsets, lines)]
        self.plain_words = []
        for m in SPACE.finditer(self.joined):
            self.plain_words.append({"w": m.group(0), "a": m.start(), "b": m.end(), "beat": self.beat_of(m.start())})
        self.token_ranges = [
            (self.offsets[k] + a, self.offsets[k] + b, shown)
            for k, (text, _spans) in enumerate((split_tokens(ln["text"]) for ln in lines))
            for a, b, shown in _spans
        ]

    def beat_of(self, idx):
        beat = self.bounds[0][1] if self.bounds else 0
        for off, k in self.bounds:
            if idx >= off:
                beat = k
        return beat


# ---------------------------------------------------------------- words
def norm_word(w):
    """Lowercase and keep Unicode letters/digits only.

    The old `[^0-9a-z]` dropped Turkish characters (`ı ş ğ ü ö ç`); this keeps them, so the
    script and the recogniser compare on the same letters.
    """
    return "".join(ch for ch in w.lower() if ch.isalnum()) or "\0" + w.lower()


def compact(words, ranges):
    """Replace the spoken words of each token range by the token's shown form."""
    out, i = [], 0
    for a, b, shown in sorted(ranges):
        while i < len(words) and words[i]["a"] < a:
            out.append(words[i])
            i += 1
        first = i
        while i < len(words) and words[i]["a"] < b:
            i += 1
        if i > first:
            out.append({"w": shown, "a": words[first]["a"], "b": words[i - 1]["b"],
                        "beat": words[first]["beat"], "s": words[first]["s"], "e": words[i - 1]["e"]})
    out.extend(words[i:])
    return out


def finalize(words):
    """Clean up the public shape: w/s/e/beat, ordered times, rounded seconds."""
    out = []
    for w in words:
        s, e = round(float(w["s"]), 3), round(float(w["e"]), 3)
        if e < s:
            e = s
        item = {"w": w["w"], "s": s, "e": e, "beat": w["beat"]}
        if w.get("guess"):
            item["guess"] = True
        out.append(item)
    for a, b in zip(out, out[1:]):
        if b["s"] < a["s"]:
            b["s"] = a["s"]
            b["e"] = max(b["e"], b["s"])
    return out


def align_words(script, recognized):
    """Align recognised words to the script's spoken words, then compact the tokens.

    Matching is exact on normalised words (`difflib`); a script word the recogniser missed
    gets times interpolated between its aligned neighbours and is marked `guess: true`.
    """
    if not recognized:
        raise AlignmentError("the aligner recognised no words; check the audio or the language")
    words = [dict(w) for w in script.plain_words]
    sm = difflib.SequenceMatcher(a=[norm_word(w["w"]) for w in words],
                                 b=[norm_word(r["w"]) for r in recognized], autojunk=False)
    for i, j, n in sm.get_matching_blocks():
        for k in range(n):
            words[i + k]["s"] = float(recognized[j + k]["s"])
            words[i + k]["e"] = float(recognized[j + k]["e"])
    hit = sum("s" in w for w in words)
    last = float(recognized[-1]["e"])
    i = 0
    while i < len(words):
        if "s" in words[i]:
            i += 1
            continue
        j = i
        while j < len(words) and "s" not in words[j]:
            j += 1
        t0 = words[i - 1]["e"] if i else 0.0
        t1 = words[j]["s"] if j < len(words) else last
        t1 = max(t0, t1)
        step = (t1 - t0) / (j - i)
        for k in range(i, j):
            words[k].update(s=t0 + (k - i) * step, e=t0 + (k - i + 1) * step, guess=True)
        i = j
    words = finalize(compact(words, script.token_ranges))
    total = len(script.plain_words)
    return words, {"script_words": total, "output_words": len(words), "recognized": len(recognized),
                   "aligned": hit, "interpolated": total - hit}


def from_char_alignment(script, characters, starts, ends):
    """ElevenLabs character alignment -> words. The arrays must cover the spoken text."""
    n = len(script.joined)
    if len(characters) != n or len(starts) != n or len(ends) != n:
        raise AlignmentError(
            f"alignment covers {len(characters)} of {n} spoken characters; "
            "the service normalised the text. Use --align faster-whisper or whisper.cpp.")
    words = []
    for w in script.plain_words:
        words.append({"w": w["w"], "a": w["a"], "b": w["b"], "beat": w["beat"],
                      "s": float(starts[w["a"]]), "e": float(ends[w["b"] - 1])})
    words = finalize(compact(words, script.token_ranges))
    total = len(script.plain_words)
    return words, {"script_words": total, "output_words": len(words), "recognized": total,
                   "aligned": total, "interpolated": 0}


def normalize_timestamps(obj, unit="auto"):
    """Backend word timestamps -> [{w, s, e}].

    Accepts a list or a dict with `timestamps`/`words`, and the usual key names
    (`word`/`w`/`text`, `start_time`/`s`/`start`, `end_time`/`e`/`end`). Repeated
    adjacent entries (a known Kokoro captioned-speech issue) are dropped.
    """
    if isinstance(obj, dict):
        for key in ("timestamps", "words"):
            if isinstance(obj.get(key), list):
                obj = obj[key]
                break
        else:
            obj = [obj]
    if not isinstance(obj, list):
        raise AlignmentError("timestamps JSON must be a list, or an object with a 'timestamps'/'words' list")
    out = []
    for item in obj:
        if not isinstance(item, dict):
            continue
        w = item.get("word", item.get("w", item.get("text")))
        s = item.get("start_time", item.get("s", item.get("start")))
        e = item.get("end_time", item.get("e", item.get("end")))
        if w is None or s is None or e is None:
            continue
        try:
            out.append({"w": str(w).strip(), "s": float(s), "e": float(e)})
        except (TypeError, ValueError):
            continue
    out = [x for x in out if x["w"]]
    if not out:
        raise AlignmentError("no word timestamps found in the JSON")
    if unit == "auto":
        unit = "ms" if max(max(x["s"], x["e"]) for x in out) > 1000 else "s"
    if unit == "ms":
        for x in out:
            x["s"] /= 1000.0
            x["e"] /= 1000.0
    dedup = []
    for x in out:
        if dedup and x["w"] == dedup[-1]["w"] and abs(x["s"] - dedup[-1]["s"]) < 1e-6 \
                and abs(x["e"] - dedup[-1]["e"]) < 1e-6:
            continue
        dedup.append(x)
    return dedup


def words_from_timestamps(script, recognized):
    return align_words(script, recognized)


# ---------------------------------------------------------------- aligners
def recognized_faster_whisper(wav, language=None, model="small", device="cpu", compute_type="int8"):
    """-> (recognised words, info). Imports faster-whisper only when called."""
    if os.environ.get("HF_CACHE_DIR"):
        os.environ.setdefault("HF_HOME", os.environ["HF_CACHE_DIR"])
    try:
        from faster_whisper import WhisperModel
    except ImportError as e:
        raise AlignmentError(
            "faster-whisper is not installed. Install it (`pip install faster-whisper`) "
            "or use --align whisper.cpp.") from e
    lang = None if language in (None, "", "auto") else language
    try:
        m = WhisperModel(model, device=device, compute_type=compute_type)
        segs, info = m.transcribe(wav, language=lang, word_timestamps=True, vad_filter=True,
                                  condition_on_previous_text=False)
        words = [{"w": x.word.strip(), "s": round(x.start, 3), "e": round(x.end, 3)}
                 for s in segs for x in s.words if x.word.strip()]
    except AlignmentError:
        raise
    except Exception as e:
        hint = ""
        if "metadata_errors" in str(e):
            hint = " The installed av is too new; pin av<16 or use --align whisper.cpp."
        raise AlignmentError(f"faster-whisper failed: {e}{hint}") from e
    if not words:
        raise AlignmentError("faster-whisper recognised no words; check the audio or the language")
    return words, {"aligner": "faster-whisper", "model": model, "device": device,
                   "language": lang or "auto", "detected_language": getattr(info, "language", None)}


def _clock_seconds(value):
    """'HH:MM:SS,mmm' / 'HH:MM:SS.mmm' -> seconds."""
    m = re.match(r"(?:(\d+):)?(\d+):(\d+(?:[.,]\d+)?)$", str(value).strip())
    if not m:
        raise AlignmentError(f"cannot read a whisper.cpp timestamp: {value!r}")
    h, mi, s = int(m.group(1) or 0), int(m.group(2)), float(m.group(3).replace(",", "."))
    return h * 3600 + mi * 60 + s


def _token_seconds(tok):
    off = tok.get("offsets")
    if isinstance(off, dict) and "from" in off and "to" in off:
        return float(off["from"]) / 1000.0, float(off["to"]) / 1000.0
    ts = tok.get("timestamps")
    if isinstance(ts, dict) and "from" in ts and "to" in ts:
        return _clock_seconds(ts["from"]), _clock_seconds(ts["to"])
    return None


def words_from_whisper_cpp_tokens(tokens):
    """Reassemble whisper.cpp BPE tokens into words.

    A token that starts with a space begins a new word; the rest are appended (so
    `" Mul" "do" "on,"` -> `"Muldoon,"`). Punctuation-only pieces join the previous word.
    Special tokens such as `[_BEG_]` are dropped. Timestamps are milliseconds in
    `offsets.from`/`offsets.to`.
    """
    out, cur = [], None
    for tok in tokens:
        text = tok.get("text", "")
        if not text or not text.strip():
            continue
        if text.startswith("[_") and text.endswith("]"):
            continue
        times = _token_seconds(tok)
        if times is None:
            continue
        a, b = times
        piece = text.strip()
        punctuation = bool(piece) and all(not ch.isalnum() for ch in piece)
        if punctuation and cur:
            cur["w"] += piece
            cur["e"] = max(cur["e"], b)
            continue
        if text[0].isspace() or cur is None:
            if cur:
                out.append(cur)
            cur = {"w": piece, "s": a, "e": b}
        else:
            cur["w"] += piece
            cur["e"] = max(cur["e"], b)
    if cur:
        out.append(cur)
    out = [x for x in out if x["w"]]
    if not out:
        raise AlignmentError("whisper.cpp returned no word tokens; use -ojf (whisper-cli) or another aligner")
    return out


def recognized_whisper_cpp(wav, binary, model, language=None, timeout=1800):
    """-> (recognised words, info). Runs the binary; needs a ggml model file."""
    if not binary or not Path(binary).exists():
        raise AlignmentError("whisper.cpp binary not found. Set --whisper-cpp-bin or WHISPER_CPP_BIN.")
    if not model or not Path(model).exists():
        raise AlignmentError("whisper.cpp model not found. Set --whisper-cpp-model or WHISPER_CPP_MODEL "
                             "(e.g. ggml-small.bin from https://huggingface.co/ggerganov/whisper.cpp).")
    with tempfile.TemporaryDirectory() as td:
        base = Path(td) / "out"
        cmd = [binary, "-m", model, "-f", str(wav), "-ojf", "-np", "-of", str(base)]
        if language not in (None, "", "auto"):
            cmd += ["-l", language]
        try:
            r = subprocess.run(cmd, capture_output=True, timeout=timeout)
        except FileNotFoundError:
            raise AlignmentError(f"whisper.cpp binary not found or not executable: {binary}")
        except PermissionError:
            raise AlignmentError(f"whisper.cpp binary is not executable: {binary}")
        except subprocess.TimeoutExpired:
            raise AlignmentError(f"whisper.cpp timed out after {timeout} s")
        if r.returncode != 0:
            detail = (r.stderr or r.stdout).decode("utf-8", "replace")[-800:]
            raise AlignmentError(f"whisper.cpp exited with {r.returncode}:\n{detail}")
        path = Path(str(base) + ".json")
        if not path.exists():
            raise AlignmentError("whisper.cpp wrote no JSON; check the -ojf support of your build")
        data = json.loads(path.read_text(encoding="utf-8"))
    tokens = [tok for seg in data.get("transcription", []) for tok in seg.get("tokens", [])]
    words = words_from_whisper_cpp_tokens(tokens)
    return words, {"aligner": "whisper.cpp", "model": model,
                   "language": language or "auto", "detected_language": data.get("result", {}).get("language")}


# ---------------------------------------------------------------- selftest
SELFTEST = """# test script
Language: Turkish
%%%
{{bin dokuz yirmide|1920'de}} bir profesör, Ay'a roket göndermeyi önerdi.
Roket {{on iki virgül beş|12,5}} metre yükseldi ve {{ve iki|V-2}} diye anıldı.
"""


def selftest():
    # Turkish letters survive normalisation
    assert norm_word("profesör,") == "profesör", norm_word("profesör,")
    assert norm_word("ığ") == "ığ", norm_word("ığ")
    assert norm_word("Ay'a") == "aya", norm_word("Ay'a")

    with tempfile.TemporaryDirectory() as td:
        p = Path(td) / "SCRIPT.md"
        p.write_text(SELFTEST, encoding="utf-8")
        lines, meta = read_script(p)
    assert len(lines) == 2 and [ln["beat"] for ln in lines] == [0, 1], lines
    assert meta["language"] == "tr", meta

    script = ScriptText(lines)
    spoken = " ".join(script.spoken_lines)
    assert "{{" not in spoken, "a token leaked into the spoken text"
    starts = [i * 0.05 for i in range(len(spoken))]
    ends = [i * 0.05 + 0.04 for i in range(len(spoken))]
    words, stats = from_char_alignment(script, list(spoken), starts, ends)
    shown = [w["w"] for w in words if any(ch.isdigit() for ch in w["w"])]
    assert shown == ["1920'de", "12,5", "V-2"], shown
    assert all("{{" not in w["w"] for w in words), "a token leaked into the words"
    first = words[0]
    assert first["w"] == "1920'de" and first["beat"] == 0 and first["s"] == 0.0, first
    # "1920'de" covers "bin dokuz yirmide": 16 characters, then the space
    assert abs(first["e"] - (16 * 0.05 + 0.04)) < 1e-6, first
    assert [w["w"] for w in words[1:4]] == ["bir", "profesör,", "Ay'a"], words[1:4]
    assert words[-1]["beat"] == 1, words[-1]
    assert stats["interpolated"] == 0, stats

    with tempfile.TemporaryDirectory() as td:
        p = Path(td) / "SCRIPT.md"
        p.write_text(SELFTEST, encoding="utf-8")
        shifted_lines, _ = read_script(p, beat_from=1)
    shifted = ScriptText(shifted_lines)
    assert shifted.lines[0]["beat"] == 1, shifted.lines
    # a table script carries its own numbers
    with tempfile.TemporaryDirectory() as td:
        p = Path(td) / "SCRIPT.md"
        p.write_text("| # | Beat | Narration | Picture |\n|---|---|---|---|\n"
                     "| 1 | a | Bir cümle. | x |\n"
                     "| 2 | b | {{bin dokuz yirmide|1920'de}} başka cümle. | y |\n",
                     encoding="utf-8")
        table, tmeta = read_script(p)
    assert [ln["beat"] for ln in table] == [1, 2] and tmeta["format"] == "table", (table, tmeta)
    assert table[1]["text"] == "{{bin dokuz yirmide|1920'de}} başka cümle.", table[1]

    # a %%% separator wins over a source table in the preamble
    with tempfile.TemporaryDirectory() as td:
        p = Path(td) / "SCRIPT.md"
        p.write_text("Language: English\n\n| # | Beat | Narration | Picture |\n|---|---|---|---|\n"
                     "| 9 | wrong | Not this line. | x |\n\n%%%\nFirst narration.\nSecond narration.\n",
                     encoding="utf-8")
        sep_lines, smeta = read_script(p)
    assert [x["text"] for x in sep_lines] == ["First narration.", "Second narration."], sep_lines
    assert smeta["format"] == "lines" and smeta["language"] == "en", smeta

    # plain narration: a Language line is metadata, not a beat
    with tempfile.TemporaryDirectory() as td:
        p = Path(td) / "narration.txt"
        p.write_text("Language: English\n\nOne line.\nTwo lines.\n", encoding="utf-8")
        plain, pmeta = read_script(p)
    assert [x["text"] for x in plain] == ["One line.", "Two lines."], plain
    assert [x["beat"] for x in plain] == [0, 1] and pmeta["format"] == "plain", (plain, pmeta)

    # word timestamps: tokens keep the shown form and the time span of the spoken words
    rec = [{"w": "bin", "s": 0.0, "e": 0.2}, {"w": "dokuz", "s": 0.2, "e": 0.5},
           {"w": "yirmide", "s": 0.5, "e": 0.9}, {"w": "bir", "s": 0.9, "e": 1.1},
           {"w": "profesör", "s": 1.1, "e": 1.5}]
    one = ScriptText([{"beat": 0, "text": "{{bin dokuz yirmide|1920'de}} bir profesör"}])
    words, stats = words_from_timestamps(one, rec)
    assert [w["w"] for w in words] == ["1920'de", "bir", "profesör"], words
    assert words[0]["s"] == 0.0 and words[0]["e"] == 0.9, words[0]
    assert stats["aligned"] == 5 and stats["interpolated"] == 0, stats

    # a missed word is interpolated between its neighbours
    words, stats = words_from_timestamps(one, [rec[0], rec[1], rec[2], rec[4]])
    assert stats["interpolated"] == 1 and words[1].get("guess"), (stats, words)

    # backend timestamps: Kokoro shape, duplicate adjacent entries dropped
    ts = normalize_timestamps({"timestamps": [
        {"word": "Hello", "start_time": 0.1, "end_time": 0.4},
        {"word": "Hello", "start_time": 0.1, "end_time": 0.4},
        {"word": "world", "start_time": 0.4, "end_time": 0.8},
    ]})
    assert [x["w"] for x in ts] == ["Hello", "world"], ts
    ts_ms = normalize_timestamps([{"w": "a", "s": 100, "e": 200}], unit="ms")
    assert abs(ts_ms[0]["s"] - 0.1) < 1e-9, ts_ms

    # whisper.cpp BPE reassembly
    toks = [{"text": "[_BEG_]", "offsets": {"from": 0, "to": 0}},
            {"text": " Hello", "offsets": {"from": 100, "to": 300}},
            {"text": " wor", "offsets": {"from": 300, "to": 500}},
            {"text": "ld", "offsets": {"from": 500, "to": 600}},
            {"text": ".", "offsets": {"from": 600, "to": 700}}]
    cpp = words_from_whisper_cpp_tokens(toks)
    assert [(x["w"], x["s"], x["e"]) for x in cpp] == [("Hello", 0.1, 0.3), ("world.", 0.3, 0.7)], cpp

    print("voice_align selftest ok:", len(words), "words; shown forms:", shown)


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(
        description="Shared script parsing and word alignment for the voice pipeline.",
        epilog="This is a module for gen_voice.py and words_from_voice.py; run it with --selftest.")
    ap.add_argument("--selftest", action="store_true", help="run the offline checks and exit")
    a = ap.parse_args()
    if a.selftest:
        selftest()
        return
    ap.print_help()


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
