# Prepares every surface from photo scans (Poly Haven and ambientCG, CC0) and draws the lettering. Run: python3 blender/textures.py
# The scans come from github.com/zuujis-cc0, see CREDITS.md. blender/fetch_scans.sh downloads them into blender/scans/.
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


SC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "scans") + "/"


def scan(n, k, size=1024):
    im = Image.open(f"{SC}{n}_{k}.jpg").convert("RGB").resize((size, size), Image.LANCZOS)
    return np.asarray(im).astype(np.float32) / 255


def lum(a):
    return a @ np.array([0.299, 0.587, 0.114], np.float32)


def level(l, keep=0.35, mean=0.86):
    """keep a scan's detail, drop its overall color and most of its big light and dark patches, so a paint color can multiply it"""
    big = G(l, 60, mode="wrap")
    return np.clip((l / big) * (big / big.mean()) ** keep * mean, 0, 1)


def gray3(l):
    return np.repeat(l[..., None], 3, 2)


def put(n, c=None, nrm=None, r=None):
    if c is not None:
        save(c, n)
    if nrm is not None:
        save(nrm, n + "_n")
    if r is not None:
        save(gray3(np.clip(r, 0.04, 1)), n + "_r")


smudge = G(lum(scan("Fingerprints003", "c")), 1) * 0.5 + lum(scan("SurfaceImperfections003", "c")) * 0.9  # grease, dust, handling
smudge /= smudge.max()

# gloss paint on boards: brush drag, old knocks painted over, grime that settled in the grain
p = scan("PaintedWood008A", "c")
l = level(lum(p), 0.5, 0.88)
grime = np.clip((0.80 - l) * 4, 0, 1)[..., None]
put("paint", gray3(l) * (1 - grime) + gray3(l) * np.array([1.0, 0.86, 0.68]) * grime, scan("PaintedWood008A", "n"), 0.30 + 0.45 * lum(scan("PaintedWood008A", "r")) * 0.9 + 0.12 * smudge)
# lever paint: the scan's chips become old dark paint at the edge and worn steel in the middle
m = scan("PaintedMetal004", "m", 768)[..., 0]
base = level(lum(scan("PaintedMetal002", "c", 768)), 0.25, 0.9)
chip = np.clip((G(m, 0.8) - 0.45) * 5, 0, 1) * (G(m, 9) > 0.30)
edge = np.clip(G(chip, 2.2) * 2.2, 0, 1)
for n, c in dict(red=(176, 26, 22), yellow=(222, 160, 22), blue=(30, 76, 156), black=(30, 30, 33), white=(226, 220, 202)).items():
    c = np.array(c, np.float32) / 255
    a = gray3(base**0.8) * c
    a = a * (1 - 0.55 * edge[..., None])
    steel = np.array([0.42, 0.39, 0.36]) * (0.7 + 0.5 * base[..., None])
    save(a * (1 - chip[..., None]) + steel * chip[..., None], "lev_" + n)
put("lev", None, scan("PaintedMetal004", "n", 768), 0.24 + 0.3 * edge + 0.22 * smudge[:768, :768])
# neutral paint for rolling stock: soot and streaks, no clean areas
put("stock", gray3(level(lum(scan("PaintedMetal002", "c", 512)), 0.6, 0.8) * (0.72 + 0.28 * level(lum(scan("Metal055A", "c", 512)), 1, 0.9))))
# wood: desk and treads, instrument cases, floor boards
put("wood", scan("wood_table_worn", "c") ** 0.82, scan("wood_table_worn", "n"), 0.25 + 0.6 * lum(scan("wood_table_worn", "r")))
c = scan("rosewood_veneer1", "c")
put("mahog", c * np.array([0.86, 0.66, 0.56]), None, 0.16 + 0.3 * lum(scan("rosewood_veneer1", "r")) + 0.25 * smudge)
c = scan("wood_floor_worn", "c")
put("floor", c ** 1.25 * np.array([0.52, 0.52, 0.50]), scan("wood_floor_worn", "n"), 0.22 + 0.5 * lum(scan("wood_floor_worn", "r")) + 0.25 * smudge)
# metals
l = level(lum(scan("Metal055A", "c", 512)), 1.0, 0.86)
put("steel", gray3(l) * np.array([1, 0.975, 0.94]), None, np.clip(0.16 + 0.5 * lum(scan("Metal009", "r", 512)) + 0.5 * smudge[::2, ::2], 0, 0.8))
l = level(lum(scan("Metal008", "c", 512)), 1.0, 0.84)
put("brass", np.clip(gray3(l) ** np.array([0.9, 1.1, 1.5]), 0, 1), scan("Metal008", "n", 512), 0.12 + 0.55 * lum(scan("Metal008", "r", 512)) + 0.3 * smudge[::2, ::2])
put("iron", gray3(level(lum(scan("Metal038", "c", 512)), 0.9, 0.8)), scan("Metal038", "n", 512), 0.25 + 0.5 * lum(scan("Metal038", "r", 512)) + 0.2 * smudge[::2, ::2])
put("smudge", None, None, 0.12 + 0.55 * smudge[::2, ::2])
# cloth: the signaller's duster
c = scan("gingham_check", "c", 512)
l = lum(c)
put("cloth", gray3(l) * (1 - 0.1 * (1 - l[..., None])) + (1 - l[..., None]) * np.array([0.06, 0.08, 0.16]), scan("gingham_check", "n", 512))
# outside
put("ballast", scan("Gravel022", "c", 768) ** 1.25 * 0.62, scan("Gravel022", "n", 768))
c = scan("withered_grass", "c", 768)
put("grass", c**1.5 * np.array([0.34, 0.42, 0.22]), scan("withered_grass", "n", 768))
put("sleeper", scan("brown_planks_03", "c", 512) * 0.8, scan("brown_planks_03", "n", 512))
put("coal", scan("gravel_stones", "c", 512) ** 1.6 * 0.5, scan("gravel_stones", "n", 512))
# scanned props keep their own photographs
for n, f, k in (("lantern", "Lantern_01", "_brass"), ("stool", "wooden_stool_01", ""), ("clock", "mantel_clock_01", ""), ("bucket", "wooden_bucket_01", ""), ("broom", "wooden_broom", "")):
    d = f"{SC}models/{f}/textures/{f}{k}_"
    q = lambda s: np.asarray(Image.open(f"{d}{s}_1k.jpg").convert("RGB").resize((512, 512), Image.LANCZOS)).astype(np.float32) / 255
    rough = q("arm")[..., 1] if os.path.exists(f"{d}arm_1k.jpg") else q("rough")[..., 0]
    put("sc_" + n, q("diff"), q("nor_gl"), rough)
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
import math

# block dials 384: three segments, Normal / Line clear / Train on line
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
# tapper faces: white enamel, the next box's name round the rim, as on the Fremington tapper at Instow
for i, nm in enumerate(["HARROW MOOR", "COLDBROOK"]):
    x, y, w, h = cell(f"tap{i}", 1090 + i * 330, 380, 320, 320)
    d.rectangle((x, y, x + w, y + h), fill=(18, 18, 18))
    d.ellipse((x + 2, y + 2, x + w - 2, y + h - 2), fill=IV)
    d.ellipse((x + 12, y + 12, x + w - 12, y + h - 12), outline=BK, width=3)
    f = font(44)
    wid = [d.textlength(ch, font=f) + 5 for ch in nm]
    # along the lower curve: seen from the floor, the knob covers the upper half
    a = 90 + sum(wid) / 122 * 180 / math.pi / 2
    for ch, q in zip(nm, wid):
        a -= q / 122 * 90 / math.pi
        la = Image.new("L", (80, 80), 0)
        ImageDraw.Draw(la).text((40, 40), ch, font=f, fill=255, anchor="mm")
        la = la.rotate(-(a - 90), resample=Image.BICUBIC)
        im.paste(BK, (int(x + 160 + 122 * math.cos(math.radians(a)) - 40), int(y + 160 + 122 * math.sin(math.radians(a)) - 40)), la)
        a -= q / 122 * 90 / math.pi
# code card 512x640
x, y, w, h = cell("card", 0, 790, 560, 700)
d.rectangle((x, y, x + w, y + h), fill=(226, 222, 204))
ctext(x + w / 2, y + 46, "BELL CODES", font(54), BK)
d.line((x + 30, y + 84, x + w - 30, y + 84), fill=BK, width=4)
# one dot for each ring, a gap for each pause: what you hear is what you see
for j, (t, cd) in enumerate([("Local passenger", (3, 1)), ("Express", (4,)), ("Goods", (3,)), ("Gone by, lamp seen", (2, 1)), ("DANGER, no lamp", (6,))]):
    yy = y + 100 + j * 118
    cl = RD if j == 4 else BK
    d.text((x + 30, yy + 4), t, font=font(41, 700), fill=cl)
    px = x + 52
    for q, k in enumerate(cd):
        if q:
            d.line((px - 14, yy + 80, px + 26, yy + 80), fill=(150, 146, 130), width=5)
            px += 62
        for _ in range(k):
            d.ellipse((px - 20, yy + 60, px + 20, yy + 100), fill=cl)
            px += 56
    d.line((x + 30, yy + 113, x + w - 30, yy + 113), fill=(160, 156, 140), width=2)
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
# nothing printed stays clean: dust, thumb marks and yellowing over the whole sheet
age = np.asarray(im).astype(np.float32) / 255
q = np.tile(smudge, (2, 2))
age = age * (1 - 0.30 * q[..., None] * np.array([0.7, 0.95, 1.35])) * np.array([1.0, 0.985, 0.94])
im = Image.fromarray(np.clip(age * 255, 0, 255).astype("uint8"))
im.save(f"{O}/labels.png")
import json

json.dump(CELL, open(f"{O}/labels.json", "w"))
print(len(CELL), "labels")
