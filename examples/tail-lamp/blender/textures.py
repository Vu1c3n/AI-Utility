# Makes every texture from code. Run: python3 blender/textures.py
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter as G
import os

O = os.path.join(os.path.dirname(__file__), "tex")
rng = np.random.default_rng(7)


def font(s, w=700):
    return ImageFont.truetype(
        f"{O}/cabin-" + ("bold" if w >= 600 else "medium") + ".ttf", s
    )  # Cabin, OFL: close to the Gill Sans used on British railways


def noise(n, sx, sy):
    a = G(rng.standard_normal((n, n)), (sy, sx), mode="wrap")
    return (a - a.min()) / (a.max() - a.min())


def save(a, n, q=82):
    Image.fromarray(np.clip(a * 255, 0, 255).astype("uint8")).save(f"{O}/{n}.png")


def normal(h, k, n):
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    l = np.sqrt(dx * dx + dy * dy + 1)
    save(np.dstack([-dx / l * 0.5 + 0.5, dy / l * 0.5 + 0.5, 1 / l * 0.5 + 0.5]), n)


N = 512
# painted board: brush marks run along, chips where hands and boots touch are modelled as wear patches
b = noise(N, 40, 0.9) * 0.6 + noise(N, 90, 3) * 0.4
spots = noise(N, 5, 5)
col = 0.955 + 0.045 * b - 0.07 * (spots > 0.78) * noise(N, 2, 2)
save(np.repeat(col[..., None], 3, 2), "paint")
normal(G(b, 0.6) * 6, 0.35, "paint_n")
# bare wood, grain along x
g = noise(N, 60, 1.1) * 0.55 + noise(N, 120, 5) * 0.45
ring = np.sin((np.arange(N)[:, None] / N * 2 * np.pi * 9) + noise(N, 70, 20) * 7) * 0.5 + 0.5
w = 0.55 * g + 0.45 * ring
c = np.array([0.20, 0.105, 0.05])[None, None] * (1 - w[..., None]) + np.array([0.46, 0.27, 0.14])[None, None] * w[..., None]
c *= (0.85 + 0.3 * noise(N, 30, 30))[..., None]
save(c ** (1 / 1.35), "wood")
normal(w * 5, 0.35, "wood_n")
# worn brown linoleum
l = noise(N, 1.2, 1.2) * 0.25 + noise(N, 45, 45) * 0.5 + 0.35
c = np.array([0.30, 0.185, 0.125])[None, None] * (0.72 + 0.55 * l[..., None])
save(c, "lino")
# hand-polished steel: fine rings round the handle, darker old rust above and below the grip
s = 0.74 + 0.12 * noise(N, 90, 1) + 0.05 * noise(N, 14, 14)
save(np.dstack([s * 1.0, s * 0.985, s * 0.96]), "steel")
# ballast and grass, seen only through fog
a = noise(N, 2.2, 2.2)
save(np.dstack([a * 0.34 + 0.12, a * 0.32 + 0.11, a * 0.30 + 0.10]), "ballast")
a = noise(N, 1.5, 4) * 0.7 + noise(N, 30, 30) * 0.3
save(np.dstack([a * 0.16 + 0.05, a * 0.21 + 0.07, a * 0.10 + 0.03]), "grass")
# ---- label sheet, 2048, grid of cells. Every sign a player must read is on here.
S = 2048
im = Image.new("RGB", (S, S), (30, 30, 30))
d = ImageDraw.Draw(im)
CELL = {}


def ctext(x, y, t, f, fill):
    b = d.textbbox((0, 0), t, font=f)
    d.text((x - (b[2] + b[0]) / 2, y - (b[3] + b[1]) / 2), t, font=f, fill=fill)


def cell(n, x, y, w, h):
    CELL[n] = (x / S, 1 - (y + h) / S, (x + w) / S, 1 - y / S)
    return x, y, w, h


IV = (236, 232, 216)
BK = (22, 22, 24)
RD = (176, 24, 22)
# lever plates 128x352
names = {
    1: ("DISTANT", ""),
    2: ("HOME", ""),
    3: ("LOOP", "POINTS"),
    4: ("POINT", "LOCK"),
    5: ("LOOP", "EXIT"),
    6: ("STARTER", ""),
    7: ("SPARE", ""),
}
need = {1: "2 6", 2: "4", 3: "", 4: "", 5: "", 6: "", 7: ""}
for i, (k, (a, b)) in enumerate(names.items()):
    x, y, w, h = cell(f"plate{k}", i * 140, 0, 132, 352)
    d.rectangle((x, y, x + w, y + h), fill=IV)
    ctext(x + w / 2, y + 88, str(k), font(128), BK)
    f = font(30 if len(a) > 6 else 36)
    ctext(x + w / 2, y + (196 if b else 214), a, f, BK)
    ctext(x + w / 2, y + 238, b, f, BK)
    if need[k]:
        d.line((x + 24, y + 272, x + w - 24, y + 272), fill=BK, width=3)
        ctext(x + w / 2, y + 308, need[k], font(44, 600), RD)
# block dials 384: three segments, Normal / Line clear / Train on line
import math

for i, nm in enumerate(["HARROW MOOR", "COLDBROOK"]):
    x, y, w, h = cell(f"dial{i}", i * 400, 380, 384, 384)
    d.rectangle((x, y, x + w, y + h), fill=(18, 18, 18))
    cx, cy = x + 192, y + 210
    d.ellipse((x + 6, y + 6, x + 378, y + 378), fill=IV)
    R = 158
    for a0, a1, cl in ((-166, -119, (38, 104, 62)), (-117, -63, IV), (-61, -14, RD)):
        d.pieslice((cx - R, cy - R, cx + R, cy + R), a0, a1, fill=cl, outline=BK, width=4)
    d.ellipse((cx - 74, cy - 74, cx + 74, cy + 74), fill=IV)
    f = font(23, 700)
    for a, t, cl in ((-142.5, ("LINE", "CLEAR"), IV), (-90, ("LINE", "BLOCKED"), BK), (-37.5, ("TRAIN", "ON LINE"), IV)):
        tx, ty = cx + 118 * math.cos(math.radians(a)), cy + 118 * math.sin(math.radians(a))
        layer = Image.new("RGBA", (150, 70), (0, 0, 0, 0))
        q = ImageDraw.Draw(layer)
        for j, tt in enumerate(t):
            b = q.textbbox((0, 0), tt, font=f)
            q.text((75 - (b[2] - b[0]) / 2, 8 + j * 26), tt, font=f, fill=cl + (255,))
        r = layer.rotate(-(a + 90), expand=True, resample=Image.BICUBIC)
        im.paste(r, (int(tx - r.width / 2), int(ty - r.height / 2)), r)
    ctext(cx, y + 312, nm, font(34, 700), BK)
# signal repeater 256
x, y, w, h = cell("rep", 820, 380, 256, 256)
d.rectangle((x, y, x + w, y + h), fill=(18, 18, 18))
d.ellipse((x + 4, y + 4, x + 252, y + 252), fill=IV)
cx, cy = x + 128, y + 138
ctext(cx, y + 40, "DISTANT", font(28), BK)
for a, t in ((-150, "ON"), (-90, "WRONG"), (-30, "OFF")):
    pass
d.arc((cx - 84, cy - 84, cx + 84, cy + 84), -165, -15, fill=BK, width=4)
ctext(cx - 66, cy - 6, "ON", font(25), RD)
ctext(cx + 66, cy - 6, "OFF", font(25), (30, 96, 56))
ctext(cx, cy + 62, "1", font(44), BK)
# bell name plates 384x96
for i, nm in enumerate(["HARROW MOOR", "COLDBROOK"]):
    x, y, w, h = cell(f"name{i}", 1090, 380 + i * 104, 384, 96)
    d.rectangle((x, y, x + w, y + h), fill=(150, 112, 48))
    d.rectangle((x + 6, y + 6, x + w - 6, y + h - 6), outline=(70, 48, 16), width=3)
    ctext(x + w / 2, y + 48, nm, font(46), (36, 24, 8))
# code card 512x640
x, y, w, h = cell("card", 0, 790, 560, 700)
d.rectangle((x, y, x + w, y + h), fill=(226, 222, 204))
ctext(x + w / 2, y + 48, "BELL CODES", font(58), BK)
d.line((x + 30, y + 88, x + w - 30, y + 88), fill=BK, width=4)
for j, (t, cd) in enumerate(
    [("Local passenger", "3 - 1"), ("Express", "4"), ("Goods", "3"), ("Train clear, lamp seen", "2 - 1"), ("DANGER", "6")]
):
    yy = y + 150 + j * 112
    cl = RD if t == "DANGER" else BK
    d.text((x + 30, yy - 22), t, font=font(40, 600), fill=cl)
    b = d.textbbox((0, 0), cd, font=font(60))
    d.text((x + w - 34 - b[2], yy - 36), cd, font=font(60), fill=cl)
    d.line((x + 30, yy + 52, x + w - 30, yy + 52), fill=(160, 156, 140), width=2)
# track diagram 1120x420
x, y, w, h = cell("diagram", 580, 790, 1280, 480)
d.rectangle((x, y, x + w, y + h), fill=(214, 214, 200))
ctext(x + w / 2, y + 46, "HOLLIN MOSS", font(52), BK)
ym = y + 290
yl = y + 170
lx = lambda m: x + 40 + (m + 330) / 460 * 1200
d.line((lx(-330), ym, lx(130), ym), fill=BK, width=14)
d.line((lx(-60), ym, lx(-34), yl, lx(66), yl, lx(92), ym), fill=BK, width=14, joint="curve")
for m, n, yy in ((-300, 1, ym), (-105, 2, ym), (52, 5, yl), (74, 6, ym)):
    sx = lx(m)
    d.line((sx, yy + 16, sx, yy + 64), fill=BK, width=7)
    d.rectangle((sx, yy + 50, sx + 44, yy + 68), fill=(200, 160, 20) if n == 1 else RD)
    ctext(sx + 14, yy + 96, str(n), font(40), BK)
ctext(lx(-47), ym + 50, "3 4", font(40), BK)
d.text((x + 40, ym - 64), "from Harrow Moor", font=font(34, 550), fill=BK)
b = d.textbbox((0, 0), "to Coldbrook", font=font(34, 550))
d.text((x + w - 44 - b[2], ym + 118), "to Coldbrook", font=font(34, 550), fill=BK)
d.rectangle((lx(0) - 36, y + h - 62, lx(0) + 36, y + h - 28), outline=BK, width=6)
# register page, calendar, loco plate
x, y, w, h = cell("book", 580, 1290, 700, 420)
d.rectangle((x, y, x + w, y + h), fill=(206, 212, 200))
for j in range(13):
    d.line((x, y + 40 + j * 28, x + w, y + 40 + j * 28), fill=(128, 150, 160), width=2)
for v in (120, 260, 330, 480, 600):
    d.line((x + v, y, x + v, y + h), fill=(176, 90, 80), width=2)
f = font(22, 500)
for j in range(7):
    for v in (20, 140, 275, 350, 500):
        d.line(
            (x + v, y + 58 + j * 28, x + v + 40 + int(rng.integers(0, 50)), y + 58 + j * 28 + int(rng.integers(-3, 3))),
            fill=(40, 46, 84),
            width=3,
        )
x, y, w, h = cell("cal", 1300, 1290, 220, 300)
d.rectangle((x, y, x + w, y + h), fill=(222, 218, 202))
ctext(x + 110, y + 54, "NOVEMBER", font(36), RD)
ctext(x + 110, y + 180, "14", font(150), BK)
x, y, w, h = cell("loco", 1540, 1290, 260, 110)
d.rectangle((x, y, x + w, y + h), fill=(20, 20, 20))
d.rectangle((x + 8, y + 8, x + w - 8, y + h - 8), outline=(176, 140, 66), width=6)
ctext(x + 130, y + 55, "4618", font(76), (200, 164, 84))
x, y, w, h = cell("box", 1540, 1410, 480, 110)
d.rectangle((x, y, x + w, y + h), fill=(222, 218, 204))
ctext(x + 240, y + 55, "HOLLIN MOSS", font(66), BK)
# number discs for the shelf, ringed in each lever's own color, so a pulled lever never hides which one is which
for i, cl in enumerate([(226, 168, 22), RD, (24, 24, 26), (26, 70, 150), RD, RD, (150, 146, 132)]):
    x, y, w, h = cell(f"disc{i + 1}", i * 170, 1760, 160, 160)
    d.ellipse((x, y, x + w, y + h), fill=cl)
    d.ellipse((x + 15, y + 15, x + w - 15, y + h - 15), fill=IV)
    ctext(x + w / 2, y + h / 2, str(i + 1), font(104), BK)
im.save(f"{O}/labels.png")
import json

json.dump(CELL, open(f"{O}/labels.json", "w"))
print(len(CELL), "labels")
