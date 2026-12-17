#!/usr/bin/env python3
"""Join per-line TTS WAVs into one narration take (48 kHz mono PCM_16).

Some models are best called one sentence at a time (Chatterbox, Qwen3 TTS Tiny,
Pocket TTS); a film take still has to be one `voice.wav` whose word times line up
with the script. This script:

  1. sorts <line_dir>/*.wav, converts each to --sr mono, and joins them with --pause;
  2. if --target-duration is given, applies atempo so the result lands on that
     length (useful to fit a take to an existing score or edit);
  3. peak-normalises to --peak dBFS and writes the WAV plus an optional JSON report.

It uses ffmpeg/ffprobe only (no Python audio package). Word timing is a separate
step: `words_from_voice.py voice.wav SCRIPT.md words.json --language tr`.

usage:
  python assemble_take.py out/lines out/voice.wav
  python assemble_take.py out/lines out/voice.wav --target-duration 76.369 --meta out/take.json
  python assemble_take.py --selftest
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path


def run(*args: str) -> subprocess.CompletedProcess:
    return subprocess.run(["ffmpeg", "-v", "error", "-y", *args], capture_output=True, text=True, check=True)


def probe_duration(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return float(out) if out else 0.0


def max_volume(path: Path) -> float:
    err = subprocess.run(["ffmpeg", "-i", str(path), "-af", "volumedetect", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    m = re.search(r"max_volume:\s*(-?[\d.]+) dB", err)
    return float(m.group(1)) if m else 0.0


def atempo_chain(tempo: float) -> str:
    """atempo is limited to 0.5-2.0 per instance; chain it for larger factors."""
    parts = []
    while tempo > 2.0 - 1e-9:
        parts.append("atempo=2.0")
        tempo /= 2.0
    while tempo < 0.5 + 1e-9:
        parts.append("atempo=0.5")
        tempo /= 0.5
    parts.append(f"atempo={tempo:.6f}")
    return ",".join(parts)


def natural_key(path: Path) -> list:
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", path.name)]


def assemble(line_dir: Path, out: Path, pause: float, sr: int, target: float | None, peak_db: float,
             meta_path: Path | None) -> int:
    lines = sorted(line_dir.glob("*.wav"), key=natural_key)
    if not lines:
        print(f"{line_dir}: no *.wav", file=sys.stderr)
        return 2
    out.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="yuxor-take-") as tmp:
        tmpdir = Path(tmp)
        for i, line in enumerate(lines):
            run("-i", str(line), "-ar", str(sr), "-ac", "1", "-c:a", "pcm_s16le", str(tmpdir / f"{i:04d}.wav"))
        run("-f", "lavfi", "-i", f"anullsrc=r={sr}:cl=mono", "-t", f"{pause:.3f}", "-c:a", "pcm_s16le",
            str(tmpdir / "sil.wav"))

        listing = []
        for i in range(len(lines)):
            if i:
                listing.append(f"file '{tmpdir / 'sil.wav'}'")
            listing.append(f"file '{tmpdir / f'{i:04d}.wav'}'")
        list_path = tmpdir / "list.txt"
        list_path.write_text("\n".join(listing) + "\n", encoding="utf-8")
        joined = tmpdir / "joined.wav"
        run("-f", "concat", "-safe", "0", "-i", str(list_path), "-c:a", "pcm_s16le", str(joined))

        raw_duration = probe_duration(joined)
        tempo = raw_duration / target if target and target > 0 else 1.0
        gain_db = peak_db - max_volume(joined)
        filters = []
        if abs(tempo - 1.0) > 1e-4:
            filters.append(atempo_chain(tempo))
        if gain_db:
            filters.append(f"volume={gain_db:.3f}dB")
        if filters:
            run("-i", str(joined), "-af", ",".join(filters), "-ar", str(sr), "-ac", "1",
                "-c:a", "pcm_s16le", str(out))
        else:
            run("-i", str(joined), "-ar", str(sr), "-ac", "1", "-c:a", "pcm_s16le", str(out))

    final_duration = probe_duration(out)
    print(f"{out}: {len(lines)} lines, {final_duration:.3f} s, tempo {tempo:.6f}, peak {peak_db:.1f} dBFS")
    if meta_path:
        meta_path.write_text(json.dumps({
            "lines": len(lines),
            "line_files": [p.name for p in lines],
            "pause_s": pause,
            "sample_rate": sr,
            "raw_duration_s": round(raw_duration, 3),
            "tempo": round(tempo, 6),
            "duration_s": round(final_duration, 3),
            "peak_dbfs": peak_db,
        }, indent=1, ensure_ascii=False), encoding="utf-8")
    return 0


def selftest() -> int:
    with tempfile.TemporaryDirectory(prefix="yuxor-take-selftest-") as tmp:
        tmpdir = Path(tmp)
        for i, freq in enumerate((440, 660)):
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"sine=frequency={freq}:duration=1",
                            str(tmpdir / f"line_{i}.wav")], check=True)
        out = tmpdir / "take.wav"
        rc = assemble(tmpdir, out, pause=0.25, sr=48000, target=2.5, peak_db=-3.1, meta_path=None)
        if rc:
            return rc
        dur = probe_duration(out)
        assert abs(dur - 2.5) < 0.05, dur
        print(f"selftest ok: {dur:.3f} s")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("line_dir", nargs="?", help="folder of line_*.wav files")
    ap.add_argument("out", nargs="?", help="output voice.wav")
    ap.add_argument("--pause", type=float, default=0.25, help="silence between lines in seconds (default: 0.25)")
    ap.add_argument("--target-duration", type=float, help="atempo the result to this many seconds")
    ap.add_argument("--sr", type=int, default=48000, help="output sample rate (default: 48000)")
    ap.add_argument("--peak", type=float, default=-3.1, help="peak target in dBFS (default: -3.1)")
    ap.add_argument("--meta", help="write a JSON report here")
    ap.add_argument("--selftest", action="store_true", help="assemble two test tones and check the length")
    args = ap.parse_args()

    if args.selftest:
        return selftest()
    if not args.line_dir or not args.out:
        ap.error("line_dir and out are required")

    return assemble(Path(args.line_dir), Path(args.out), args.pause, args.sr,
                    args.target_duration, args.peak, Path(args.meta) if args.meta else None)


if __name__ == "__main__":
    raise SystemExit(main())
