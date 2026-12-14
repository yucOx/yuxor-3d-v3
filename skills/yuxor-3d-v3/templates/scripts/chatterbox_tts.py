#!/usr/bin/env python3
"""Chatterbox Multilingual -> WAV for `gen_voice.py --engine command`.

The spoken text arrives on stdin (or with --text); the WAV is written to --out as
48 kHz mono PCM_16. Long text is split at sentence boundaries because Chatterbox
decodes a bounded number of tokens per call; the chunks are joined with --pause.

Install (Python 3.10-3.12, CUDA or CPU):

    pip install "chatterbox-tts @ git+https://github.com/resemble-ai/chatterbox.git"

PyPI's 0.1.7 predates the V3 checkpoint; the GitHub package is needed for
--t3-model v3. The model downloads from ResembleAI/chatterbox on first use.
Licence: MIT. Outputs carry a Perth watermark.

Voice. With no --ref the model's built-in voice is used. That voice is not a
native Turkish speaker: in a full Turkish take it pronounced "bronz" as the
English "bronze". For a Turkish voice, pass 5-10 s of clean native speech with
--ref; the same clip can be used as the reference for other cloning models.

usage:
  echo "Metin." | python chatterbox_tts.py --out take.wav
  python chatterbox_tts.py --text "Metin." --ref voice.wav --out take.wav
  python chatterbox_tts.py --selftest
"""
from __future__ import annotations

import argparse
import re
import sys


def split_text(text: str, max_chars: int = 220) -> list[str]:
    """Split at sentence ends, then merge short sentences up to max_chars."""
    text = re.sub(r"\s+", " ", text).strip()
    if not text:
        return []
    parts = [p.strip() for p in re.split(r"(?<=[.!?;:])\s+", text) if p.strip()]
    chunks: list[str] = []
    cur = ""
    for part in parts:
        if len(part) > max_chars and cur:
            chunks.append(cur)
            cur = ""
        while len(part) > max_chars:
            cut = part.rfind(", ", 0, max_chars)
            if cut < max_chars // 2:
                cut = part.rfind(" ", 0, max_chars)
            if cut <= 0:
                cut = max_chars
            chunks.append(part[:cut].strip())
            part = part[cut:].strip()
        if not part:
            continue
        if cur and len(cur) + 1 + len(part) > max_chars:
            chunks.append(cur)
            cur = part
        else:
            cur = f"{cur} {part}".strip()
    if cur:
        chunks.append(cur)
    return chunks


def selftest() -> int:
    sample = (
        "Bin altı yüz yirmi sekizde gemi limandan ayrıldı. "
        "Stockholm limanı kalabalıktı; binlerce kişi izliyordu. "
        "Kral altmış dört bronz top istedi!"
    )
    chunks = split_text(sample, 60)
    assert chunks and all(len(c) <= 60 for c in chunks), chunks
    assert " ".join(chunks).replace("  ", " ") == sample, chunks
    print(f"selftest ok: {len(chunks)} chunks; longest {max(map(len, chunks))} chars")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", help="output WAV path (required unless --selftest)")
    ap.add_argument("--text", help="spoken text (default: read stdin)")
    ap.add_argument("--language", default="tr", help="Chatterbox language id (default: tr)")
    ap.add_argument("--t3-model", default="v3", help="multilingual checkpoint: v3 or v2 (default: v3)")
    ap.add_argument("--ref", help="reference WAV for voice cloning; omit for the built-in voice")
    ap.add_argument("--device", default="auto", choices=["auto", "cuda", "cpu"], help="torch device")
    ap.add_argument("--exaggeration", type=float, default=0.5, help="emotion exaggeration (default: 0.5)")
    ap.add_argument("--cfg-weight", type=float, default=0.5, help="classifier-free guidance (default: 0.5)")
    ap.add_argument("--temperature", type=float, default=0.8, help="sampling temperature (default: 0.8)")
    ap.add_argument("--pause", type=float, default=0.15, help="seconds of silence between chunks (default: 0.15)")
    ap.add_argument("--max-chars", type=int, default=220, help="split text longer than this (default: 220)")
    ap.add_argument("--peak", type=float, default=-3.1, help="peak-normalise to this dBFS (default: -3.1)")
    ap.add_argument("--selftest", action="store_true", help="check the sentence splitter and exit")
    args = ap.parse_args()

    if args.selftest:
        return selftest()
    if not args.out:
        ap.error("--out is required")

    text = (args.text if args.text is not None else sys.stdin.read()).strip()
    if not text:
        print("empty text", file=sys.stderr)
        return 2
    chunks = split_text(text, args.max_chars)
    if not chunks:
        print("no speech after splitting", file=sys.stderr)
        return 2

    import numpy as np
    import soundfile as sf
    import torch

    if args.device == "auto":
        device = "cuda" if torch.cuda.is_available() else "cpu"
    else:
        device = args.device

    from chatterbox.mtl_tts import ChatterboxMultilingualTTS

    kwargs = {"device": device}
    import inspect

    if "t3_model" in inspect.signature(ChatterboxMultilingualTTS.from_pretrained).parameters:
        kwargs["t3_model"] = args.t3_model
    model = ChatterboxMultilingualTTS.from_pretrained(**kwargs)

    pieces: list[np.ndarray] = []
    pause = np.zeros(int(round(args.pause * model.sr)), dtype=np.float32)
    for i, chunk in enumerate(chunks, 1):
        extra = {
            "language_id": args.language,
            "exaggeration": args.exaggeration,
            "cfg_weight": args.cfg_weight,
            "temperature": args.temperature,
        }
        if args.ref:
            extra["audio_prompt_path"] = args.ref
        wav = model.generate(chunk, **extra)
        audio = wav.detach().cpu().float().numpy().reshape(-1)
        pieces.append(audio)
        if i < len(chunks):
            pieces.append(pause)
        print(f"chunk {i}/{len(chunks)}: {audio.size / model.sr:.2f} s", file=sys.stderr)

    audio = np.concatenate(pieces)
    sr = int(model.sr)
    if sr != 48000:
        from scipy.signal import resample_poly

        audio = resample_poly(audio, 48000, sr).astype(np.float32)
        sr = 48000

    peak = float(np.max(np.abs(audio))) if audio.size else 0.0
    if peak > 0 and args.peak < 0:
        audio *= 10 ** ((args.peak - 20 * np.log10(peak)) / 20)
    np.clip(audio, -1.0, 1.0, out=audio)

    from pathlib import Path

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(out), audio, sr, subtype="PCM_16")
    print(f"wrote {out} ({audio.size / sr:.2f} s @ {sr} Hz)", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
