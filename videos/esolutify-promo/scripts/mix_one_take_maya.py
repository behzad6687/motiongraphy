# Usage: python3 scripts/mix_one_take_maya.py <sfx dir> public/audio/harmonium-folk-melody.wav public/audio/one-take-maya-mix.wav
# <sfx dir> holds the Epidemic Sound effects downloaded for this video (via Higgsfield):
#   dive, slide, whoosh, rice, bread, sizzle, amb (.mp3). Downloads are per video, so they are not committed.
# Mix the Maya one-take soundtrack: the user's harmonium track + timed effects.
import subprocess, sys, numpy as np, wave
SR = 48000
SFX, MUSIC, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
TOTAL = 782 / 30
def load(path, rate=1.0):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "2", "-ar", str(int(SR / rate)), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, "<f4").reshape(-1, 2).T.copy()  # resampled at SR/rate then read at SR: pitch/speed * rate
def norm(x, peak=1.0):
    return x / (np.abs(x).max() + 1e-9) * peak
def fade(x, fi=0.02, fo=0.05):
    n = x.shape[1]; a, b = int(fi * SR), int(fo * SR)
    if a: x[:, :a] *= np.linspace(0, 1, a)
    if b: x[:, n - b:] *= np.linspace(1, 0, b)
    return x
def seg(x, s, e):
    return x[:, int(s * SR): int(e * SR)].copy()
def lp(x, f):
    k = int(SR / f); k = max(k, 1)
    return np.array([np.convolve(c, np.ones(k) / k, "same") for c in x])
mix = np.zeros((2, int(TOTAL * SR)))
def put(x, t, db):
    a = int(t * SR); b = min(mix.shape[1], a + x.shape[1])
    if b > a: mix[:, a:b] += x[:, : b - a] * 10 ** (db / 20)

# music: the harmonium track from the top, fading out over the last 1.5 s
m = load(MUSIC)[:, : mix.shape[1]]
m = fade(m, 0.0, 1.5)
put(norm(m, 0.9), 0, -3)

# 1.0–1.6 s: the dive into the sauce, a deep splash pitched down (thicker)
put(fade(norm(lp(load(f"{SFX}/dive.mp3", 0.82), 2500))), 0.22, -6)
# 2–13 s: the slide, wet granular movement under the music
put(fade(norm(lp(load(f"{SFX}/slide.mp3"), 3500)), 0.6, 1.2), 2.2, -15)
# 13.5 s: out of the tunnel
put(fade(norm(load(f"{SFX}/whoosh.mp3"))), 13.1, -5)
# 14.0 s: landing on the rice
put(fade(norm(load(f"{SFX}/rice.mp3"))), 13.65, -3)
# 18.9 s: the dough seal cracks and tears
put(fade(norm(seg(load(f"{SFX}/bread.mp3"), 2.6, 4.4)), 0.01, 0.3), 18.5, -1)
# from 19.2 s: through the opening, the dining room (walla) and the karahi sizzling
put(fade(norm(seg(load(f"{SFX}/amb.mp3"), 20, 27.5)), 0.6, 1.5), 19.2, -19)
put(fade(norm(seg(load(f"{SFX}/sizzle.mp3"), 1.0, 7.0)), 0.4, 1.5), 20.3, -13)
# 22.07 s: end card, a soft low boom
t = np.arange(int(2.4 * SR)) / SR
f = 34 + 60 * np.exp(-t / 0.12)
boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.8)
put(np.vstack([boom, boom]) * 0.9, 22.07, -6)

mix = np.tanh(mix * 1.1) / np.tanh(1.1)
mix = mix / np.abs(mix).max() * 10 ** (-3.0 / 20)
w = wave.open(OUT, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix.T * 32767).astype("<i2").tobytes()); w.close()
print("wrote", OUT, mix.shape[1] / SR)
