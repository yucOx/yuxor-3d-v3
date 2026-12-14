# Turkish TTS models with `gen_voice.py`

`gen_voice.py --engine command` can drive any local TTS that reads text and writes a WAV. This page
lists the Turkish models we ran through the real pipeline, what they produced, and how to wrap them.
It is an integration test, not a MOS benchmark: 34 words in three sentences with `faster-whisper`
`small` (`--align faster-whisper`), one run per model, on an RTX 5060 8 GB (models that did not fit
ran on CPU). The model cards carry the full WER/UTMOS evaluations.

## Results

The script was plain Turkish narration (no digits; `{{spoken|shown}}` tokens are tested separately).
`Aligned` is how many of the 34 script words the aligner matched; the rest are interpolated between
matched neighbours. `WER` compares the ASR transcript with the script — a proxy for
intelligibility, useful for spotting a model that skips or mangles words, not a substitute for the
official test sets.

| Model | Parameters | Licence | Device | Aligned | WER | Notes |
|---|---:|---|---|---:|---:|---|
| **Ahenk** (`ozgurguler/ahenk-tts-tr`) | 2B + 36M LoRA | CC-BY-4.0 | CPU, ~1 min | **34/34** | **0%** | Single designed voice; best word accuracy in this test. 48 kHz. `trnorm` + `pause_clean` included in the repo. |
| **Ahenk Cep** (`ozgurguler/ahenk-cep-tr`) | 8.6M | CC-BY-4.0 | CPU, seconds | **34/34** | **0%** | Same voice family, tiny and fast (RTF ≈0.2 on two CPU threads). 48 kHz. Best speed/accuracy trade-off. |
| **Trendyol-TTS** (`Trendyol/Trendyol-TTS`) | 2B + LoRA | MIT metadata | CPU, ~1 min | 33/34 | 2.9% | Merged VoxCPM2 + Turkish LoRA; 48 kHz; one `VoxCPM.from_pretrained` call, no reference voice. |
| **Qwen3 0.6B Turkish** (`erkamk/qwen3-0.6b-tr`) | 0.6B talker | Apache-2.0 | GPU, 1.2 GB | 33/34 | 2.9% | Reference-voice clone (5–10 s); 24 kHz; handles a paragraph in one call. |
| **Qwen3 TTS Tiny Turkish** (`erkamk/qwen3-tts-tiny-tr`) | 199M talker | Apache-2.0 | GPU, 0.8 GB | 33/34* | 5.9%* | Same API; write `İ`/`I` as `i`/`ı`. **Split into sentences in the wrapper**: one 34-word call gave 20/34 and 47% WER, sentence-by-sentence gave the numbers above. |
| **Pocket TTS Turkish** (`wite-tech/pocket-tts-turkish`) | 110M | CC-BY-4.0 | CPU, seconds | 32/34 | 8.8% | Six built-in voices, emotion tags, CPU real time. It misread `gökyüzüne` ("Görpiz'ine") in this run; otherwise clean. 24 kHz. |
| **FreyaTTS-small** (`freyavoice/freya-tts`) | 183M | Apache-2.0 | GPU, 1.5 GB | 25/34 | 61.8% | Fast and small, but the duration head was unstable on our sentence: it garbled words and repeated clauses. Short standalone sentences were clean; test on your own script before using it for a one-take narration. 48 kHz. |

\* With the sentence split shown below. Without it: 20/34 aligned, 47% WER.

Piper Turkish (`tr_TR-fettah-medium`) was verified earlier through the same `command` engine with
both faster-whisper and whisper.cpp; see the root README's *What is verified* table. Kokoro has no
Turkish voice. Fish Audio S2-Pro was evaluated separately in the lab but its
[licence](https://huggingface.co/fishaudio/s2-pro) is non-commercial, so it is not a default here.

The Ahenk model card also benchmarks two other small Turkish models on the same judge: EMA Lightning
(8.6M, TR-Zor WER 2.43, UTMOS 3.36 / 2.95) and Antalia-2 Mini (7.6M, WER 3.30, UTMOS 3.23 / 2.94).
Both trail Ahenk Cep (WER 2.32, UTMOS 3.44 / 3.18) there, so they are alternatives rather than
upgrades.

## Which one

- **Best word accuracy and clean long-form output in one call, GPU or patient CPU:** Ahenk.
- **Fast, small, CPU-only, no GPU:** Ahenk Cep. It is the safest default for a laptop pipeline.
- **Need a reference voice / cloning:** Qwen3 0.6B Turkish (or Tiny for less VRAM), with a clean
  5–10 s Turkish reference.
- **Many built-in voices and emotion tags on CPU:** Pocket TTS Turkish; check the hard words in your
  script first.
- **One-call VoxCPM2 without a reference voice:** Trendyol-TTS.

Ahenk, Ahenk Cep, Pocket TTS Turkish and FreyaTTS-small are synthetic voices: say so when you
publish the audio, and keep the attribution their CC-BY-4.0 licences ask for. CC-BY-4.0 is not
public domain — credit the model and link its card.

## Wrapping a model for `--engine command`

The contract is small:

- the spoken text arrives on **stdin** (or substitute `{text}` in the command template);
- the command writes a **WAV** to the `{out}` path;
- `--language tr` is passed to the template as `{language}` if you need it.

```bash
python3 scripts/gen_voice.py stories/<slug>/SCRIPT.md --engine command \
  --command 'python3 /path/to/my_tts_cli.py --out {out}' \
  --language tr --align faster-whisper
```

A minimal wrapper:

```python
#!/usr/bin/env python3
import argparse, sys
import numpy as np, soundfile as sf
from my_tts import load_model

ap = argparse.ArgumentParser()
ap.add_argument("--out", required=True)
args = ap.parse_args()
text = sys.stdin.read().strip()
model = load_model()
audio, sr = model.say(text)          # float32 mono
sf.write(args.out, np.asarray(audio, dtype=np.float32), sr, subtype="PCM_16")
```

Keep the WAV uncompressed PCM; `gen_voice.py` decodes it with ffmpeg. Do not add silence at the
start — the aligner handles pauses, but leading silence shifts the first word.

### Long text and small models

The pipeline sends the whole narration in one call. Some small models expect one sentence per call:

- **Qwen3 TTS Tiny** degrades badly on a paragraph (47% WER in our test). Split on sentence
  punctuation in the wrapper, synthesize each part, and concatenate with ~0.15 s of silence.
- **Pocket TTS Turkish** already splits inside its package.
- **FreyaTTS-small** splits at clauses internally, but its duration predictor was still unstable on
  our longer sentence. Prefer short sentences, or try another model.
- The 2B VoxCPM2 models (Ahenk, Trendyol) and Qwen3 0.6B handled the whole paragraph in one call.

### Numbers

Write numbers in words before synthesis — the pipeline's `{{spoken|shown}}` token does that for you.
Whisper's inverse text normalization often writes spoken numbers back as digits (`bin dokuz
yirmide` → `1920'de`), so those token words are matched by interpolation rather than by ASR text.
The timing still lands inside the token's span, but the *aligned* count for a number-token script
will look lower than for plain prose. That is expected; check that each token's start/end covers the
spoken phrase rather than chasing a 100% match count.

## Loaders used in the test

All models were loaded from their Hugging Face repo:

- **Ahenk:** `VoxCPM.from_pretrained("openbmb/VoxCPM2", lora_config=LoRAConfig(**cfg),
  lora_weights_path=<ahenk repo>)`, then `trnorm.normalize` → `generate(cfg_value=2.0,
  inference_timesteps=16, normalize=False)` → `pause_clean.clean`. Pass no reference clip.
- **Ahenk Cep:** `AhenkCep(student.pt, decoder.pt).say(text, steps=16, cfg=2.0)`.
- **Trendyol-TTS:** `VoxCPM.from_pretrained(<merged model>).generate(text, cfg_value=2.0,
  inference_timesteps=16, normalize=True)`.
- **Qwen3 0.6B / Tiny:** `Qwen3TTSModel.generate_voice_clone(text, language="Auto", ref_audio=...,
  x_vector_only_mode=True, non_streaming_mode=True)`.
- **Pocket TTS Turkish:** `TurkishTTS.from_pretrained().generate(text, voice="male_1",
  emotion="sakin")`.
- **FreyaTTS-small:** `FreyaTTS.from_pretrained("freyavoice/freya-tts").synthesize(text)`.

The model cards and repositories are the source of truth for install steps and licence terms:

- <https://huggingface.co/ozgurguler/ahenk-tts-tr>
- <https://huggingface.co/ozgurguler/ahenk-cep-tr>
- <https://huggingface.co/Trendyol/Trendyol-TTS>
- <https://huggingface.co/erkamk/qwen3-0.6b-tr>
- <https://huggingface.co/erkamk/qwen3-tts-tiny-tr>
- <https://huggingface.co/wite-tech/pocket-tts-turkish>
- <https://huggingface.co/freyavoice/freya-tts>
