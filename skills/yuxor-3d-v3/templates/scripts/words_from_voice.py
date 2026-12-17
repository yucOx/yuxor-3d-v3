#!/usr/bin/env python3
"""Word timings from a voice-over, aligned to the script.

The recogniser (faster-whisper or whisper.cpp) gives word times; every script word is
then aligned to the recognised words (difflib), so `words.json` always carries the
script's own spelling. Script words the recogniser missed get times interpolated between
their aligned neighbours and are marked `guess: true`. `{{spoken|shown}}` tokens keep the
shown form, exactly as `gen_voice.py` writes them.

The script may be a `| # | Beat | Narration | Picture |` table, a `%%%` line script, or
plain narration (one line per beat). The language comes from `--language`, the script's
`Language:`/`Bahasa:`/`Dil:` preamble, or `auto`.

usage:
  python scripts/words_from_voice.py voice.wav SCRIPT.md words.json [language]
  python scripts/words_from_voice.py voice.wav SCRIPT.md words.json --language tr
  python scripts/words_from_voice.py voice.wav SCRIPT.md words.json --aligner whisper.cpp \\
      --whisper-cpp-bin whisper-cli --whisper-cpp-model ggml-small.bin

Output: [{"w": word, "s": start_s, "e": end_s, "beat": n}], plus <out>_raw.json with the
untouched recognition.
"""
import argparse
import json
import os
import sys
from pathlib import Path

try:
    import voice_align as va
except ImportError:
    sys.exit("voice_align.py must sit next to words_from_voice.py (copy all of templates/scripts/).")


def raw_path(out):
    p = Path(out)
    return p.with_name(p.stem + "_raw.json") if p.suffix else Path(str(p) + "_raw.json")


def main():
    ap = argparse.ArgumentParser(
        description="Extract word timings from a voice-over and align them to the script.",
        epilog="example: python scripts/words_from_voice.py voice.wav SCRIPT.md words.json --language tr")
    ap.add_argument("voice", help="voice-over audio file (e.g. voice.wav)")
    ap.add_argument("script", help="SCRIPT.md: a | # | Beat | Narration | table, a line script after a separator, "
                                   "or narration.txt")
    ap.add_argument("out", help="output JSON path for aligned word timings (also writes <out>_raw.json)")
    ap.add_argument("language", nargs="?", default=None,
                    help="Whisper language code (default: the script preamble, else auto)")
    ap.add_argument("--language", dest="language_opt", default=None,
                    help="same as the positional language; use one or the other")
    ap.add_argument("--beat-from", type=int, choices=(0, 1), default=0,
                    help="first line's beat for a line or plain script (0 goddard, 1 rail); tables carry their own")
    ap.add_argument("--aligner", choices=("faster-whisper", "whisper.cpp"),
                    default=os.environ.get("WHISPER_ALIGNER", "faster-whisper"),
                    help="aligner (env WHISPER_ALIGNER; default: %(default)s)")
    ap.add_argument("--model", default=os.environ.get("WHISPER_MODEL", "small"),
                    help="faster-whisper model size or path (default: %(default)s)")
    ap.add_argument("--device", default=os.environ.get("WHISPER_DEVICE", "cpu"),
                    help="faster-whisper device: cpu, cuda, auto (default: %(default)s)")
    ap.add_argument("--compute-type", default=os.environ.get("WHISPER_COMPUTE_TYPE", "int8"),
                    help="faster-whisper compute type (default: %(default)s)")
    ap.add_argument("--whisper-cpp-bin", default=os.environ.get("WHISPER_CPP_BIN"),
                    help="whisper.cpp binary (e.g. whisper-cli); env WHISPER_CPP_BIN")
    ap.add_argument("--whisper-cpp-model", default=os.environ.get("WHISPER_CPP_MODEL"),
                    help="whisper.cpp ggml model (e.g. ggml-small.bin); env WHISPER_CPP_MODEL")
    a = ap.parse_args()

    if a.language and a.language_opt:
        ap.error("give the language once: either positional or --language")
    sys.stdout.reconfigure(encoding="utf-8")

    try:
        lines, meta = va.read_script(a.script, a.beat_from)
        script = va.ScriptText(lines)
        lang = a.language_opt or a.language or meta.get("language") or "auto"
        if a.aligner == "whisper.cpp":
            rec, info = va.recognized_whisper_cpp(a.voice, a.whisper_cpp_bin, a.whisper_cpp_model, lang)
        else:
            rec, info = va.recognized_faster_whisper(
                a.voice, lang, a.model, a.device, a.compute_type)
        words, stats = va.words_from_timestamps(script, rec)
    except va.AlignmentError as e:
        sys.exit(str(e))
    except FileNotFoundError as e:
        sys.exit(f"file not found: {e.filename}")
    except OSError as e:
        sys.exit(str(e))

    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
    raw_path(out).write_text(
        json.dumps({"script": str(a.script), "aligner": a.aligner, "info": info,
                    "recognized": rec}, ensure_ascii=False, indent=1), encoding="utf-8")

    print(f"{stats['script_words']} script words, {stats['aligned']} aligned, "
          f"{stats['interpolated']} interpolated; recognised {len(rec)}; "
          f"speech {words[0]['s']:.2f}-{words[-1]['e']:.2f} s  [{a.aligner}]")
    for b in sorted({w["beat"] for w in words}):
        ws = [w for w in words if w["beat"] == b]
        print(f"beat {b}: {ws[0]['s']:6.2f}-{ws[-1]['e']:6.2f}  {' '.join(w['w'] for w in ws[:5])} ...")


if __name__ == "__main__":
    main()
