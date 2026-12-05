# Sound for "Ay Profesörü" (Goddard vs New York Times): an original documentary score — a dark D-minor
# pulse through the mocking years, a golden D-major lift at the 1969 launch, a quiet D-major resolution
# in the empty lab. SFX = free recordings only (see audio/sfx/credits.md). Standard mix: music +3 dB,
# SFX -6 dB, voice 0, loudness -14 LUFS.
#   .venv/bin/python audio/score_goddard.py voice/voice.wav stories/goddard/voice/words.json out/goddard/audio
import json, os, subprocess, sys
import numpy as np
from dsp import SR, ns, tt, rng, lp, hp, bp, colored, fades, place, read_wav, write_wav, true_peak
from instruments import m2f, pluck, pad, vibes, timpani, cymbal, brass, glock

FPS = 30
r = rng(7)
VOICE, WORDS, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(OUT, exist_ok=True)
# ---- picture times from the real word timings ----
rail = json.load(open(WORDS if os.path.isabs(WORDS) else os.path.join(ROOT_DIR, WORDS)))
def wf(beat, text, k=1):
    n = text.lower().replace("'", "").replace(",", "").replace(".", "").replace(":", "").replace(";", "").replace("-", "").replace("!", "")
    c = 0
    for w in rail:
        wn = w["w"].lower()
        for ch in "'\".,:;—-!?()": wn = wn.replace(ch, "")
        wn = "".join(ch for ch in wn if ch.isalnum())
        if w["beat"] == beat and wn == n:
            c += 1
            if c == k: return round(w["s"] * FPS)
    raise KeyError(f"word {text} beat {beat}")
SENT = []
for b in sorted({w["beat"] for w in rail}):
    ws = [w for w in rail if w["beat"] == b]
    SENT.append((round(min(x["s"] for x in ws) * FPS) - 4, round(max(x["e"] for x in ws) * FPS)))
TOTAL = SENT[-1][1] + 10
DUR = TOTAL / FPS
fr = lambda f: f / FPS
S = {n: i + 1 for i, (n, *_) in enumerate([
    ("hook",), ("verdict",), ("jab",), ("reply",), ("farm",), ("launch",), ("silence",), ("reader",),
    ("visitor",), ("proof",), ("ledger",), ("moon",), ("apollo",), ("stages",), ("sorry",), ("nomoon",), ("empty",)])}
a_of = lambda n: SENT[n - 1][0]
HISS = wf(5, "oksijenle"); LIFT0 = wf(5, "yükseldi"); LAND = wf(5, "düştü") + 6
IGN9 = wf(8, "iki")
DROP = wf(10, "yaş"); IGN13 = wf(12, "yardı"); STAGE1 = wf(13, "kademeli"); STAGE2 = wf(13, "jiroskoplu"); BOW = wf(14, "pişmanlık")
G1, G2, G3 = (wf(9, w) for w in ("yakıt", "jiroskop", "kanatçıklar"))
VOICE_END = round(rail[-1]["e"] * FPS)

# ---- free recordings (converted to 48k mono wav) ----
SFXD = os.path.join(ROOT_DIR, "audio", "sfx")
def rec(name):
    wav = os.path.join(SFXD, name + ".wav")
    if not os.path.exists(wav):
        src = next((os.path.join(SFXD, name + ext) for ext in (".mp3", ".ogg", ".wav") if os.path.exists(os.path.join(SFXD, name + ext))), None)
        if src is None: raise FileNotFoundError(name)
        if src == wav: return read_wav(wav)[0]
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-ar", str(SR), "-ac", "1", wav], check=True)
    return read_wav(wav)[0]

def cut(name, dur, seek=0.0):
    y = rec(name)
    if y.ndim == 2: y = y.mean(axis=0)
    i0 = int(seek * SR)
    seg = y[i0:i0 + int(dur * SR)]
    if len(seg) < int(dur * SR): seg = np.pad(seg, (0, int(dur * SR) - len(seg)))
    return seg[:int(dur * SR)]

# ---------------------------------------------------------------- music
SFXBUS = np.zeros(int(DUR * SR) + SR)
M = np.zeros(int(DUR * SR) + SR)
def mono(y):
    return y.mean(axis=0) if y.ndim == 2 else y
def mono_1d(y):
    return y.mean(axis=0) if y.ndim == 2 else y
def put(y, t, g=1.0):
    i = int(t * SR)
    if i < 0:
        y = y[-i:]; i = 0
    j = min(len(M), i + len(y))
    if j > i: M[i:j] += mono_1d(y[:j - i]) * g

def pad_chord(t0, dur, root, voicing, g=0.5):
    freqs = [m2f(root + semi) for semi in voicing]
    put(mono(pad(freqs, dur, g * 0.5)), t0)

def plucks(ts, root, scale, g=0.4, octv=0):
    for t in ts:
        semi = scale[int(r.random() * len(scale))] + 12 * octv
        put(mono(pluck(m2f(root + semi), g * (0.8 + 0.4 * r.random()), r, 1.6)), t)

DM = [0, 2, 3, 5, 7, 8, 10]           # D natural minor
DM7 = [0, 3, 7, 10]
# the dark years: a low pad breathing per shot, a quiet pulse under the voice
shot_starts = [a for a, b in SENT]
for k, a in enumerate(shot_starts[:12]):
    b = shot_starts[k + 1] - 1 if k + 1 < len(shot_starts) else SENT[12][1]
    if b <= a: continue
    roots = [50, 46, 41, 48]            # D2 Bb1 F1 C2
    pad_chord(fr(a), (b - a) / FPS, roots[k % 4], DM7 if k % 4 in (1, 3) else [0, 3, 7], 0.40)
plucks([fr(a) + 0.05 for a in shot_starts[:12]], 62, DM, 0.30)         # sparse piano plucks
for k, a in enumerate(shot_starts[:12]):                                # low timpani heart on every other shot
    if k % 2 == 0: put(mono(timpani(m2f(38), 0.30)), fr(a) + 0.02)
# tension drone under the reader/visitor
pad_chord(fr(a_of(S["reader"])), fr(a_of(S["proof"])) - fr(a_of(S["reader"])), 38, [0, 1, 7], 0.34)
# the proof: three little glock sparkles on the matching lines
for g, semi in ((G1, 0), (G2, 7), (G3, 12)):
    put(mono(glock(m2f(74 + semi), 0.34)), fr(g))
# the ledger: the pulse thins; a single low pluck
put(mono(pluck(m2f(38), 0.42, r, 2.2)), fr(DROP))
# the golden lift: the apollo shot goes major and full
ap = fr(a_of(S["apollo"])); ap_dur = fr(a_of(S["stages"])) - ap
pad_chord(ap, ap_dur, 50, [0, 4, 7, 11], 0.52)                          # D major 7
put(mono(brass(m2f(62), 2.4, 0.40)), ap + 0.05)                          # horn swell on the ignition
put(mono(cymbal(0.30, dur=2.2)), fr(IGN13) - 0.05)
put(mono(brass(m2f(69), 2.0, 0.34)), fr(STAGE1) - 0.1)
put(mono(brass(m2f(74), 1.8, 0.30)), fr(STAGE2) - 0.1)
st_d = fr(a_of(S["sorry"])) - fr(a_of(S["stages"]))
pad_chord(fr(a_of(S["stages"])), st_d, 55, [0, 4, 9], 0.5)              # A-major lift as it climbs
plucks([fr(a_of(S["stages"])) + k * 0.5 for k in range(int(st_d / 0.5))], 74, [0, 4, 7, 9], 0.22)
# the correction + the empty lab: warm, quiet, resolving D major on the final frame
end_pad0 = fr(a_of(S["sorry"])); end_pad1 = DUR
pad_chord(end_pad0, end_pad1 - end_pad0 - 2.0, 50, [0, 2, 4, 7], 0.30)  # D major pent warmth
put(mono(pluck(m2f(74), 0.28, r, 3.5)), fr(BOW) + 0.1)
put(mono(pad([m2f(50)], 3.2, 0.5, att=0.4, rel=1.2)), DUR - 3.4)        # final chord, resolves at the end
put(mono(pluck(m2f(62), 0.30, r, 3.0)), DUR - 3.4)

# ---------------------------------------------------------------- recordings on the picture
def fx(name, t, dur, g=1.0, seek=0.0, low=None):
    y = cut(name, dur, seek)
    if low: y = lp(y, low, 2)
    i = int(t * SR)
    if i < 0:
        y = y[-i:]; i = 0
    j = min(len(SFXBUS), i + len(y))
    if j > i: SFXBUS[i:j] += y[:j - i] * g

fx("shuttle_launch", fr(HISS) - 0.15, 1.4, 0.5, seek=0.2, low=4000)   # venting hiss
fx("rocket_launch", fr(LIFT0) - 0.25, 3.0, 0.9)                       # Nell's blast
fx("thud", fr(LAND) - 0.02, 0.5, 0.8, low=900)                        # into the cabbages
fx("snowfall", fr(a_of(S["farm"])), (fr(a_of(S["proof"])) - fr(a_of(S["farm"]))), 0.35)  # farm ambience
fx("thunder_rumble", fr(IGN9), 2.0, 0.30, low=220)                     # the V-2 climbs far away
fx("thud", fr(DROP) - 0.02, 0.6, 0.45, low=500)                       # the ledger closes
fx("shuttle_launch", fr(IGN13) - 0.3, 5.5, 1.0, seek=1.0)             # the Saturn roars
fx("whoosh", fr(STAGE1) + 0.05, 1.4, 0.55)                             # stage 1 falls away
fx("whoosh", fr(STAGE2) + 0.05, 1.2, 0.40)                            # stage 2

# ---------------------------------------------------------------- write + mix (music +3 dB, sfx -6, voice 0)
import wave
wf_ = wave.open(VOICE)
sr_v = wf_.getframerate(); nf = wf_.getnframes()
voice = np.frombuffer(wf_.readframes(nf), dtype=np.int16).astype(np.float64) / 32768.0
if sr_v != SR:
    import subprocess
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", VOICE, "-ar", str(SR), "-ac", "1", os.path.join(OUT, "voice48.wav")], check=True)
    voice = read_wav(os.path.join(OUT, "voice48.wav"))

if voice.ndim == 2: voice = voice.mean(axis=0)
V = np.zeros(len(M)); V[:min(len(M), len(voice))] += voice[:min(len(M), len(voice))]
# duck the music under the voice: a smoothed voice-envelope sidechain
env = np.abs(V)
k = int(0.08 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.70 * np.clip(env / (env.max() + 1e-9) * 3.5, 0, 1)
duck = lp(duck, 8, 2)
sfxduck = 1 - 0.78 * np.clip(env / (env.max() + 1e-9) * 3.0, 0, 1)
sfxduck = lp(sfxduck, 8, 2)
music = M * duck
sfx = SFXBUS * sfxduck
MV, SV = 10 ** (3 / 20), 10 ** (-6 / 20)
mix = music * MV + sfx * SV + V
peak = np.max(np.abs(mix)) or 1.0
if peak > 0.9: mix *= 0.9 / peak
write_wav(os.path.join(OUT, "music.wav"), music)
write_wav(os.path.join(OUT, "sfx.wav"), sfx)
write_wav(os.path.join(OUT, "mix.wav"), mix)

with open(os.path.join(OUT, "cues.md"), "w") as f:
    f.write("# cues (frames @30fps)\n")
    for n, t in [("HISS", HISS), ("LIFT0", LIFT0), ("LAND", LAND), ("IGN9", IGN9), ("DROP", DROP),
                 ("IGN13", IGN13), ("STAGE1", STAGE1), ("STAGE2", STAGE2), ("BOW", BOW)]:
        f.write(f"{n} {t}\n")
tp = true_peak(mix)
print(f"TOTAL {TOTAL} f = {DUR:.2f}s | true peak {20 * np.log10(max(tp, 1e-9)):.1f} dBFS")
