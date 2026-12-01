# Usage: python3 scripts/mix_one_take_brand.py <sfx dir> public/audio/the-final-clue-brand.wav public/audio/one-take-brand-mix.wav
# The eSolutify brand one-take soundtrack: the client's "The Final Clue",
# eased to the video's length (ffmpeg -af "atempo=0.8604,atrim=start=0.45"
# on public/audio/the-final-clue.wav: its pickup lands on the dive at 3 s and
# its breaks on the chat tunnel, the hearts and the pool), plus timed
# effects. <sfx dir> holds the Epidemic Sound effects downloaded for this video
# (via Higgsfield): steps, portal, bubble, text, slide, pops, glimmer, pool (.mp3).
# Downloads are per video, so they are not committed.
import subprocess, sys, wave
import numpy as np

SR = 48000
SFX, MUSIC, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
F = 1 / 30  # one video frame
# scene starts (s), matching SEGS in src/portfolio/reels/OneTakeBrand.tsx
C2, C3, C4, C5, C6, END = 181 * F, 328 * F, 475 * F, 622 * F, 769 * F, 916 * F
DIVE = 3.0  # through the centre of the e
TOTAL = (916 + 130) * F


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


m = load(MUSIC)[:, : mix.shape[1]]
put(norm(fade(m, 0.0, 1.0), 0.9), 0, -3)

# the sprint across the plaza, then through the e (portal)
put(fade(norm(seg(load(f"{SFX}/steps.mp3"), 0.4, 2.9)), 0.05, 0.3), 0.0, -9)
put(fade(norm(load(f"{SFX}/portal.mp3")), 0.05, 1.0), DIVE - 1.1, -5)
# up the website stairs
put(fade(norm(seg(load(f"{SFX}/steps.mp3"), 5.0, 7.6)), 0.1, 0.4), DIVE + 1.4, -13)
# 02: the call and chat tunnel, a bubble or a text ping every ~0.7 s
bub, txt = load(f"{SFX}/bubble.mp3"), load(f"{SFX}/text.mp3")
for k, t in enumerate(np.arange(C2 + 2.3, C3 + 0.6, 0.6)):
    put(fade(norm(bub if k % 2 == 0 else txt)), t, -9 if k % 2 == 0 else -12)
# 03: down the map pin
put(fade(norm(load(f"{SFX}/slide.mp3"))), C3 + 3.3, -5)
put(fade(norm(load(f"{SFX}/slide.mp3", 0.85))), C3 + 4.1, -9)
# 04: hearts popping
pops = load(f"{SFX}/pops.mp3")
for t in (C4 + 0.8, C4 + 2.0, C4 + 3.3):
    put(fade(norm(pops)), t, -9)
# 05: the app icon swings open (a glimmer)
put(fade(norm(load(f"{SFX}/glimmer.mp3")), 0.02, 0.6), C5 + 2.9, -8)
# 06: out at the pool: the pool and birds, a few notification pings
put(fade(norm(seg(load(f"{SFX}/pool.mp3"), 30, 30 + (TOTAL - C6 + 0.5))), 0.8, 2.0), C6, -14)
for t in (C6 + 2.4, C6 + 3.2, C6 + 4.0):
    put(fade(norm(txt)), t, -12)

# the end card: a soft low boom
t = np.arange(int(2.4 * SR)) / SR
f = 34 + 60 * np.exp(-t / 0.12)
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.8)
put(np.vstack([boom, boom]) * 0.9, END, -9)

mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix / np.abs(mix).max() * 10 ** (-3.0 / 20)
w = wave.open(OUT, "wb")
w.setnchannels(2)
w.setsampwidth(2)
w.setframerate(SR)
w.writeframes((mix.T * 32767).astype("<i2").tobytes())
w.close()
print("wrote", OUT, round(mix.shape[1] / SR, 2))
