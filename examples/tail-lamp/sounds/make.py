# Cuts, layers and loops real recordings (sounds/src, credits in CREDITS.md) into the game's effects. Nothing here is synthesized.
# Run: python3 sounds/make.py
import os, subprocess
import numpy as np
from scipy.signal import butter, sosfiltfilt

H = os.path.dirname(os.path.abspath(__file__))
SRC, OUT = H + "/src/", H + "/../src/assets/snd/"
R = 44100


def load(n, rate=1.0):
    """rate under 1 plays slower and lower, like a bigger piece of the same metal"""
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", SRC + n, "-ac", "1", "-ar", str(int(R / rate)), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(r, np.float32).astype(np.float64)


def f(x, lo=None, hi=None):
    if lo:
        x = sosfiltfilt(butter(2, lo, "hp", fs=R, output="sos"), x)
    if hi:
        x = sosfiltfilt(butter(2, hi, "lp", fs=R, output="sos"), x)
    return x


def onset(x, k=0.25):
    """start just before the first real hit"""
    return x[max(0, int(np.argmax(abs(x) > k * abs(x).max())) - 120) :]


def fade(x, out=0.08, inn=0.002):
    x = x.copy()
    a, b = int(inn * R), min(len(x), int(out * R))
    x[:a] *= np.linspace(0, 1, a)
    x[-b:] *= np.linspace(1, 0, b) ** 2
    return x


def norm(x, p=0.9):
    return x / abs(x).max() * p


def mix(dur, *parts):
    y = np.zeros(int(dur * R))
    for at, g, x in parts:
        i = int(at * R)
        x = norm(x, 1)[: len(y) - i]
        y[i : i + len(x)] += x * g
    return y


def loop(x, cross=0.5):
    n = int(cross * R)
    y = x[n:].copy()
    t = np.linspace(0, np.pi / 2, n)
    y[-n:] = y[-n:] * np.cos(t) + x[:n] * np.sin(t)
    return y


def even(x, win=0.4):
    """take out slow swells so a passing recording can loop"""
    n = int(win * R)
    e = np.sqrt(np.convolve(x**2, np.ones(n) / n, "same") + 1e-9)
    return x / e * 0.16


def save(n, x, kbps=56, peak=0.89):
    x = norm(x, peak)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "-", "-b:a", f"{kbps}k", OUT + n + ".mp3"], input=x.astype(np.float32).tobytes(), check=True)
    print(n, round(len(x) / R, 2), "s")


for q in os.listdir(OUT):
    os.remove(OUT + q)
# block bells: one real domed bell, slowed until its two main tones match a recorded signal bell (1115 and 2803 Hz), and one deeper gong
save("bellL", fade(f(onset(load("bell_01.ogg", 0.6)), 500), 0.5), 72)
save("bellR", fade(f(onset(load("bell-3.mp3", 0.94)), 380), 0.45), 72)
# the brass button: plunger down, contact closes
save("tap", fade(mix(0.3, (0, 1, f(onset(load("click4.ogg", 0.8)), 200)), (0.045, 0.5, onset(load("lever-1.mp3", 1.1))))))
# lever: catch lifts, rods and wire drag, then the whole weight drops home on iron
p6, p5, p4, p1 = (load(f"MECHLvr_LeverPull_OS_0{i}.ogg") for i in (6, 5, 4, 1))
save("squeeze", fade(onset(p6)[: int(0.2 * R)], 0.05))
save("drag", fade(mix(1.25, (0, 0.8, f(load("winch7.wav", 0.6), 90, 3200)[: int(1.25 * R)]), (0, 0.55, f(p1, 60, 2600)[: int(1.25 * R)])), 0.25, 0.05))
hatch = onset(load("DOORMetl_HatchClose_OS_01.ogg", 0.85))
save("home", fade(mix(1.5, (0, 1.0, onset(p5)), (0.0, 0.75, f(onset(load("iron18.wav", 0.62)), 90)), (0.01, 0.8, f(hatch, 40, 900)), (0.07, 0.3, onset(p6))), 0.5), 72)
save("back", fade(mix(1.3, (0, 1.0, onset(p4)), (0.005, 0.6, f(onset(load("iron10.wav", 0.55)), 90)), (0.01, 0.6, f(hatch, 40, 700))), 0.45), 72)
save("thud", fade(mix(0.5, (0, 1, f(onset(load("METLImpt_MetalObjDrop_OS_01.ogg", 0.8)), 60, 3000)), (0, 0.5, f(onset(load("iron24.wav", 0.6)), 80, 2500))), 0.2))
save("latch", fade(onset(load("MECHLvr_LeverPull_OS_02.ogg"), 0.6)[: int(0.35 * R)], 0.15))
# out in the fog: a signal arm dropping against its stop
save("arm", fade(f(mix(1.1, (0, 1, onset(load("iron9.wav", 0.7))), (0.11, 0.5, onset(load("iron24.wav", 0.7))), (0.0, 0.5, f(hatch, 60))), 150, 1500), 0.5))
# telephone: two small real gongs struck by a clapper, 20 times a second, in the British double ring
g1, g2 = f(onset(load("bell_02.ogg", 0.50)), 500), f(onset(load("bell_02.ogg", 0.60)), 500)
t, parts = 0.0, []
for s0 in (0.0, 0.62):
    for i in range(9):
        parts.append((s0 + i * 0.049, 0.55 + 0.15 * (i % 3 == 0), g1 if i % 2 else g2))
parts += [(0.44, 0.5, g1), (1.06, 0.6, g1), (1.1, 0.4, g2)]
save("phone", fade(mix(2.1, *parts), 0.6))
save("lift", fade(mix(0.5, (0, 1, onset(load("lever-1.mp3", 0.8))), (0.09, 0.6, onset(load("click4.ogg", 0.7))))))
# trains
w = load("steam_whistle.wav", 1.12)
save("whistle", fade(f(w, 400), 0.35, 0.05), 64)
c = f(onset(load("steam-chuff.ogg", 0.92), 0.1), 50)
save("chuff", fade(c, 0.25, 0.006), 64)
save("steam", loop(even(f(load("steamtrain.wav"), 35))), 80)  # a real engine coasting by, Ffestiniog Railway
save("wheels", loop(even(f(load("wagons.wav"), 45), 0.7)), 80)  # a real goods train, recorded beside the line
k = onset(load("coupler-clank.ogg", 0.8))
save("joint", fade(mix(0.42, (0, 1, f(k, 70, 2200)), (0.105, 0.8, f(k, 70, 2000))), 0.2))
save("hiss", fade(f(load("air-brake-hiss.ogg", 0.8), 300), 0.5, 0.08))
# the room
save("clock", loop(load("ticking_clock.ogg", 0.8)[: int(8 * R)], 0.05), 48)
save("fire", loop(f(load("fire.ogg"), 60)[: int(14 * R)], 1), 48)
save("wind", loop(f(load("windy.ogg"), 50), 2), 48)
save("switch", fade(mix(0.3, (0, 1, onset(load("lever-1.mp3", 0.72))))))
