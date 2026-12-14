#!/usr/bin/env python3
"""Generate a film's `words.ts` from a take's `words.json`.

The goddard/rail templates import `words.ts`, not `words.json`, so a new voice
take is installed by swapping both files. This script writes the module from a
take's JSON and is the piece a take-swap helper (`with_take.sh`) calls.

`--label` goes into the generated header; the data is copied as-is. The module
also exports `SENT_TIMES`: [first start, last end] per beat, used by the story.

usage:
  python make_words_ts.py stories/<slug>/voice/words.json src/videos/<name>/words.ts
  python make_words_ts.py alt/words.json src/videos/<name>/words.ts --label "alt take"
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


def main() -> int:
    ap = argparse.ArgumentParser(description="Generate words.ts from a words.json take.")
    ap.add_argument("words", help='words.json: [{"w", "s", "e", "beat"}, ...]')
    ap.add_argument("out", help="output TypeScript file (e.g. src/videos/<name>/words.ts)")
    ap.add_argument("--label", default="", help="source note for the header comment")
    args = ap.parse_args()

    src = Path(args.words)
    words = json.loads(src.read_text(encoding="utf-8"))
    if not isinstance(words, list) or not words:
        sys.exit(f"{src}: expected a non-empty JSON list")
    beats = sorted({int(w["beat"]) for w in words})
    if beats != list(range(len(beats))):
        sys.exit(f"{src}: beats are not contiguous from 0: {beats}")
    sent = []
    for b in beats:
        line = [w for w in words if int(w["beat"]) == b]
        sent.append([min(w["s"] for w in line), max(w["e"] for w in line)])

    def compact(obj: object) -> str:
        return json.dumps(obj, ensure_ascii=False, separators=(", ", ": "))

    label = args.label or str(src)
    body = (
        f"// GENERATED from {label}; do not edit by hand\n"
        "export type W = { w: string; s: number; e: number; beat: number };\n"
        f"export const WORDS: W[] = {compact(words)};\n"
        "export const SUBWORDS: W[] = WORDS;\n"
        f"export const SENT_TIMES: [number, number][] = {compact(sent)};\n"
    )
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(body, encoding="utf-8")
    print(f"{out}: {len(words)} words, {len(beats)} lines, last end {sent[-1][1]:.3f} s")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
