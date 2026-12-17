#!/usr/bin/env python3
"""Ahenk Cep -> WAV for `gen_voice.py --engine command`.

The spoken text arrives on stdin (or with --text); the WAV is written to --out as
48 kHz mono PCM_16. Ahenk Cep is a 6.8M-parameter CPU model with one designed
female voice (f022, not a real person); the weights are CC BY 4.0. Credit
"Ahenk Cep, Ahenk" and mark the audio as synthetic when publishing.

Install (any Python with torch and the model's small dependencies):

    pip install torch --index-url https://download.pytorch.org/whl/cpu
    pip install huggingface_hub soundfile numpy

The model snapshot is downloaded from ozgurguler/ahenk-cep-tr on first use; no
path is configured. The repo ships `ahenk_cep.py`, `student.pt` and `decoder.pt`.

usage:
  echo "Metin." | python ahenk_cep_tts.py --out take.wav
  python ahenk_cep_tts.py --text "Metin." --steps 16 --out take.wav
  python ahenk_cep_tts.py --selftest
"""
from __future__ import annotations

import argparse
import sys


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", help="output WAV path (required unless --selftest)")
    ap.add_argument("--text", help="spoken text (default: read stdin)")
    ap.add_argument("--model", default="ozgurguler/ahenk-cep-tr", help="Hugging Face repo id")
    ap.add_argument("--steps", type=int, default=16, help="inference steps (default: 16)")
    ap.add_argument("--cfg", type=float, default=2.0, help="classifier-free guidance (default: 2.0)")
    ap.add_argument("--style", default="neutral", help="style preset (default: neutral)")
    ap.add_argument("--speed", type=float, default=1.0, help="model speed factor (default: 1.0)")
    ap.add_argument("--seed", type=int, default=0, help="sampling seed (default: 0)")
    ap.add_argument("--peak", type=float, default=-3.1, help="peak-normalise to this dBFS (default: -3.1)")
    ap.add_argument("--selftest", action="store_true", help="print the argument contract and exit")
    args = ap.parse_args()

    if args.selftest:
        print("selftest ok: stdin -> --out WAV; repo default ozgurguler/ahenk-cep-tr")
        return 0
    if not args.out:
        ap.error("--out is required")

    text = (args.text if args.text is not None else sys.stdin.read()).strip()
    if not text:
        print("empty text", file=sys.stderr)
        return 2

    import numpy as np
    import soundfile as sf
    from huggingface_hub import snapshot_download

    snap = snapshot_download(args.model)
    sys.path.insert(0, snap)
    from ahenk_cep import AhenkCep

    from pathlib import Path

    root = Path(snap)
    tts = AhenkCep(str(root / "student.pt"), str(root / "decoder.pt"))
    audio, sr = tts.say(
        text,
        style=args.style,
        steps=args.steps,
        cfg=args.cfg,
        speed=args.speed,
        seed=args.seed,
    )
    audio = np.asarray(audio, dtype=np.float32).reshape(-1)

    # Drop near-digital-silence at the very start; leading silence shifts the first word.
    peak = float(np.max(np.abs(audio))) if audio.size else 0.0
    if peak > 0:
        loud = np.flatnonzero(np.abs(audio) > peak * 1e-4)  # about -80 dBFS
        if loud.size:
            keep = max(0, int(loud[0]) - int(0.005 * sr))  # 5 ms guard
            audio = audio[keep:]
        if args.peak < 0:
            audio *= 10 ** ((args.peak - 20 * np.log10(float(np.max(np.abs(audio))))) / 20)
    np.clip(audio, -1.0, 1.0, out=audio)

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out), audio, sr, subtype="PCM_16")
    print(f"wrote {out} ({audio.size / sr:.2f} s @ {sr} Hz)", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
