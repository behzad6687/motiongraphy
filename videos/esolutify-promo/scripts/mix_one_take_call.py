# Usage: python3 scripts/mix_one_take_call.py <sfx dir> public/audio/curious-motif.wav public/audio/one-take-call-mix.wav
# The AI-receptionist one-take soundtrack: the client's "Curious Motif" plus
# timed effects. <sfx dir> holds the Epidemic Sound effects downloaded for this
# video (via Higgsfield): ring, splash, shimmer, paper, chime, msg, pop (.mp3).
# Downloads are per video, so they are not committed.
import subprocess, sys, wave
import numpy as np

SR = 48000
SFX, MUSIC, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
F = 1 / 30  # one video frame
# scene starts (s), matching SEGS in src/portfolio/reels/OneTakeCall.tsx
W1, W2, W3, W4, END = 135 * F, 286 * F, 467 * F, 590 * F, 771 * F
TOTAL = 930 * F


def load(path, rate=1.0):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(int(SR / rate)), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, "<f4").reshape(-1, 2).T.copy()


def norm(x, peak=1.0):
    return x / (np.abs(x).max() + 1e-9) * peak


def fade(x, fi=0.01, fo=0.05):
    n = x.shape[1]
    a, b = int(fi * SR), int(fo * SR)
    if a:
        x[:, :a] *= np.linspace(0, 1, a)
    if b:
        x[:, n - b:] *= np.linspace(1, 0, b)
    return x


def seg(x, s, e):
    return x[:, int(s * SR): int(e * SR)].copy()


mix = np.zeros((2, int(TOTAL * SR)))


def put(x, t, db):
    a = int(t * SR)
    b = min(mix.shape[1], a + x.shape[1])
    if b > a:
        mix[:, a:b] += x[:, : b - a] * 10 ** (db / 20)


# the song, from the top (it ends with the video)
m = load(MUSIC)[:, : mix.shape[1]]
put(norm(fade(m, 0.0, 1.8), 0.9), 0, -4)

# 0–1.6 s: the phone rings once, then it's picked up (a click)
put(fade(norm(seg(load(f"{SFX}/ring.mp3"), 0, 1.55)), 0.01, 0.08), 0.15, -8)
t = np.arange(int(0.04 * SR)) / SR
click = np.sin(2 * np.pi * 1800 * t) * np.exp(-t / 0.006)
put(np.vstack([click, click]), 1.72, -6)
# ~2.9 s: she dives into the sound wave
put(fade(norm(load(f"{SFX}/splash.mp3")), 0.02, 0.6), 1.6, -5)
# W1: the wave bursts into letters (a shimmer as it transforms, and again mid-swim)
put(fade(norm(load(f"{SFX}/shimmer.mp3"))), W1 - 0.6, -7)
put(fade(norm(load(f"{SFX}/shimmer.mp3", 1.12))), W1 + 2.4, -12)
# W2: calendar pages, fluttering and building, then the 20th locks in (chime)
p = load(f"{SFX}/paper.mp3")
pp = np.concatenate([p, p], axis=1)[:, : int((W3 - W2 + 0.8) * SR)]
pp *= np.linspace(0.5, 1.0, pp.shape[1])
put(fade(norm(pp), 0.3, 0.25), W2, -9)
put(fade(norm(load(f"{SFX}/chime.mp3"))), W3 + 0.75, -6)
# W3: out into the sky (message sent), a pop on each bubble she lands on
put(fade(norm(load(f"{SFX}/msg.mp3"))), W3 + 1.35, -7)
pop = load(f"{SFX}/pop.mp3")
pops = [seg(pop, 0, 0.35), seg(pop, 0.68, 1.0), seg(pop, 1.28, 1.6)]
for k, tt in enumerate((W3 + 1.6, W3 + 2.6, W3 + 3.5)):
    put(fade(norm(pops[k % 3])), tt, -8)
# W4: the last bubble pops and she drops into the chair; a soft whoosh down
put(fade(norm(pops[0])), W4 + 1.9, -4)
put(fade(norm(load(f"{SFX}/splash.mp3", 1.3)), 0.2, 0.8), W4 + 1.9, -18)
put(fade(norm(load(f"{SFX}/msg.mp3", 0.9))), W4 + 3.4, -11)
# END: the end card, the chime again and a soft low boom
put(fade(norm(load(f"{SFX}/chime.mp3"))), END, -9)
t = np.arange(int(2.4 * SR)) / SR
f = 34 + 60 * np.exp(-t / 0.12)
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.8)
put(np.vstack([boom, boom]) * 0.9, END, -7)

mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix / np.abs(mix).max() * 10 ** (-3.0 / 20)
w = wave.open(OUT, "wb")
w.setnchannels(2)
w.setsampwidth(2)
w.setframerate(SR)
w.writeframes((mix.T * 32767).astype("<i2").tobytes())
w.close()
print("wrote", OUT, round(mix.shape[1] / SR, 2))
