#!/usr/bin/env python3
"""Transcribe a take with faster-whisper and compare it with the script.

This is the QA pass for a local voice: it catches a model that skips, repeats or
mangles words before the film is re-timed around them. The word error rate is a
gross signal, not a benchmark: Whisper writes numbers back as digits ("1920'de"
for "bin dokuz yüz yirmide"), which inflates the WER on any script with numbers.
Read the transcript, and use the number as a relative check.

usage:
  python asr_wer.py voice.wav SCRIPT.md --language tr --model small
  python asr_wer.py voice.wav --text "spoken text" --json report.json
  python asr_wer.py --selftest
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import unicodedata
from pathlib import Path


def norm_words(s: str) -> list[str]:
    s = s.lower().replace("'", "").replace("’", "")
    s = unicodedata.normalize("NFC", s)
    s = re.sub(r"[^\wçğıöşü ]+", " ", s, flags=re.UNICODE)
    return s.split()


def wer(ref: list[str], hyp: list[str]) -> float:
    d = list(range(len(hyp) + 1))
    for i, r in enumerate(ref, 1):
        prev, d[0] = d[0], i
        for j, h in enumerate(hyp, 1):
            cur = min(d[j] + 1, d[j - 1] + 1, prev + (r != h))
            prev, d[j] = d[j], cur
    return d[-1] / max(1, len(ref))


def selftest() -> int:
    ref = norm_words("Kral altmış dört bronz top istedi.")
    hyp = norm_words("Kral 64 bronz top istedi.")
    assert ref == ["kral", "altmış", "dört", "bronz", "top", "istedi"]
    assert wer(ref, ref) == 0.0
    assert 0.0 < wer(ref, hyp) <= 1.0
    print("selftest ok: Turkish letters retained; WER works")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("audio", nargs="?", help="voice.wav to transcribe")
    ap.add_argument("script", nargs="?", help="SCRIPT.md used for the take")
    ap.add_argument("--text", help="spoken text (instead of a script file)")
    ap.add_argument("--language", help="Whisper language code (default: the script preamble, else tr)")
    ap.add_argument("--model", default="small", help="faster-whisper model or path (default: small)")
    ap.add_argument("--device", default="cpu", help="faster-whisper device: cpu, cuda, auto (default: cpu)")
    ap.add_argument("--compute-type", default="int8", help="faster-whisper compute type (default: int8)")
    ap.add_argument("--beat-from", type=int, default=0, help="first line's beat in a line script (default: 0)")
    ap.add_argument("--out", help="transcript path (default: <audio>.asr.txt)")
    ap.add_argument("--json", help="write WER, word counts and the transcript here")
    ap.add_argument("--selftest", action="store_true", help="check normalisation and WER without a model")
    args = ap.parse_args()

    if args.selftest:
        return selftest()
    if not args.audio:
        ap.error("audio is required")

    spoken = args.text
    language = args.language
    if spoken is None:
        if not args.script:
            ap.error("give SCRIPT.md or --text")
        import voice_align

        lines, meta = voice_align.read_script(args.script, beat_from=args.beat_from)
        spoken = voice_align.ScriptText(lines).joined
        language = language or meta.get("language")
    language = language or "tr"

    from faster_whisper import WhisperModel

    model = WhisperModel(args.model, device=args.device, compute_type=args.compute_type)
    segments, info = model.transcribe(args.audio, language=language, beam_size=5, vad_filter=False)
    text = " ".join(s.text.strip() for s in segments)

    ref, hyp = norm_words(spoken), norm_words(text)
    score = wer(ref, hyp)
    transcript = Path(args.out) if args.out else Path(args.audio + ".asr.txt")
    transcript.parent.mkdir(parents=True, exist_ok=True)
    transcript.write_text(text + "\n", encoding="utf-8")

    print(f"{args.audio}: {len(hyp)} words, WER {score * 100:.1f}% (numbers inflate this; read the transcript)")
    print(text)
    print(f"transcript -> {transcript}")
    if args.json:
        json_path = Path(args.json)
        json_path.parent.mkdir(parents=True, exist_ok=True)
        json_path.write_text(json.dumps({
            "audio": str(args.audio),
            "language": language,
            "model": args.model,
            "wer": round(score, 4),
            "reference_words": len(ref),
            "transcript_words": len(hyp),
            "transcript": text,
        }, indent=1, ensure_ascii=False), encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
