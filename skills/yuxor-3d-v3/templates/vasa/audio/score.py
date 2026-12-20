# Sound for "Vasa · Yarım Kalan Deney": an original score (a four-chord figure on a plucked synth, then a rising
# figure as the ship goes under) under 16 sound cues, mixed to -14 LUFS. SFX = free recordings only
# (audio/sfx_credits.md).
#   python audio/score.py                       from the project root, with this film's default paths
#   python audio/score.py --voice stories/<isim>/voice/voice.wav --duration 66.5
import argparse
import subprocess
from pathlib import Path

ap = argparse.ArgumentParser(description="Mix the narration, the score and the sound cues of this film.")
ap.add_argument("--voice", default="stories/vasa/voice/voice.wav", help="the narration recording (default: %(default)s)")
ap.add_argument("--sfx", default="audio/wav", help="folder with whoosh.wav, clack.wav and thud.wav (default: %(default)s)")
ap.add_argument("--out", default="audio/out", help="output folder for the stems and mix.wav (default: %(default)s)")
ap.add_argument("--duration", type=float, default=60, help="film length in seconds (default: %(default)s)")
args = ap.parse_args()

import numpy as np, soundfile as sf  # optional packages: imported after --help has worked
from scipy.signal import resample_poly

OUT = Path(args.out)
OUT.mkdir(parents=True, exist_ok=True)
R = 48000
N = int(args.duration * R)
def read(p):
 a, r = sf.read(p, always_2d = True); return resample_poly(a.mean(1), R, r)
voice = np.zeros(N); a = read(args.voice); voice[:len(a)] = a
m = np.zeros(N); s = m.copy()
def add(x, t, a):
 i = round(t * R); x[i:i + len(a)] += a[:N - i]
def note(t, n, d, g):
 u = np.arange(int(d * R)) / R; ph = 2 * np.pi * 440 * 2 ** ((n - 69) / 12) * u
 add(m, t, g * (1 - np.exp(-u * 300)) * np.exp(-5 * u / d) * (np.sin(ph + .55 * np.sin(2 * ph) * np.exp(-19 * u)) + .27 * np.sin(2.003 * ph) + .1 * np.sin(3 * ph)))
for i in range(144):
 t = i * .375
 c = [[50, 53, 57, 64], [46, 50, 53, 60], [48, 52, 55, 62], [45, 49, 52, 58]][i // 6 % 4]
 if t > 50: continue
 if i % 3 == 0: note(t, c[0] - 12, 1.9, .079)
 if t < 34 or i % 2 == 0: note(t, c[[1, 2, 3, 2, 1, 2][i % 6]] + (12 if i % 6 == 0 else 0), .81, .041)
 if 34 < t < 49: note(t + .1875, c[0], .31, .048)
for i, n in enumerate([38, 45, 50, 53, 57, 62]):
 note(50 + i * .1, n, 4, .048)
 note(58.33 + i * .04, n, 1.42, .05)
for i, n in enumerate([57, 60, 58, 52, 49]): note(54.55 + .41 * i, n, .92, .043)
# (frame at 30 fps, recording): each cue is placed so its loudest sample lands on the frame
cues = [(0, 'whoosh'), (94, 'clack'), (359, 'whoosh'), (433, 'whoosh'), (565, 'thud'), (686, 'clack'), (853, 'whoosh'), (956, 'thud'),
        (959, 'thud'), (1019, 'whoosh'), (1177, 'whoosh'), (1342, 'thud'), (1426, 'whoosh'), (1514, 'thud'), (1636, 'whoosh'), (1750, 'clack')]
for f, k in cues:
 a = read(str(Path(args.sfx) / (k + '.wav'))); i = np.argmax(abs(a)); a = a / max(abs(a)) * 0.44; start = f * 1600 - i; add(s, max(0, start) / R, a[max(0, -start):])
(OUT / 'cues.md').write_text('\n'.join(f'{f} {k}' for f, k in cues) + '\n', encoding = 'utf-8')
m *= 10 ** .15; s *= 10 ** -.3   # music +1.5 dB, SFX -3 dB
for k, a in [('voice', voice), ('music', m), ('sfx', s), ('raw', voice + m + s)]: sf.write(str(OUT / (k + '.wav')), a, R, subtype = 'FLOAT')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', str(OUT / 'raw.wav'), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=7', '-ar', '48000',
                str(OUT / 'mix.wav')], check = True)
print(f"stems and mix.wav written to {OUT}/")
