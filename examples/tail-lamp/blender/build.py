# Models the signal box, the line and the trains from measured parts, bakes the light, exports for the web.
# Run: <blender python> blender/build.py [preview|bake|export]   Units: metres. +x = direction of trains, +y = towards the track, z up, z=0 = operating floor.
import bpy, math, sys, json, os, random  # noqa: E401,F401  light.py runs inside this file and needs all of them
from mathutils import Matrix, Vector  # noqa: F401

HERE = os.path.dirname(os.path.abspath(__file__))
TEX = HERE + "/tex/"
OUT = HERE + "/out/"
os.makedirs(OUT, exist_ok=True)
LAB = json.load(open(TEX + "labels.json"))
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
RAIL = -1.75  # top of rail below the floor
# ---------- materials
MATS = {}


def img(n, nc=False):
    i = bpy.data.images.load(TEX + n + ".png", check_existing=True)
    i.colorspace_settings.name = "Non-Color" if nc else "sRGB"
    return i


def mat(n, col, rough=0.5, metal=0, tex=None, nrm=None, emit=None, coat=0):
    if n in MATS:
        return MATS[n]
    m = bpy.data.materials.new(n)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    c = tuple(((x / 255) / 12.92 if x / 255 <= 0.04045 else ((x / 255 + 0.055) / 1.055) ** 2.4) for x in col) + (1,)
    b.inputs["Base Color"].default_value = c
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if tex:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = img(tex)
        uv = nt.nodes.new("ShaderNodeUVMap")
        uv.uv_map = "UVMap"
        nt.links.new(uv.outputs[0], t.inputs[0])
        mx = nt.nodes.new("ShaderNodeMix")
        mx.data_type = "RGBA"
        mx.blend_type = "MULTIPLY"
        mx.inputs[0].default_value = 1
        nt.links.new(t.outputs[0], mx.inputs[6])
        mx.inputs[7].default_value = c
        nt.links.new(mx.outputs[2], b.inputs["Base Color"])
    if emit:
        b.inputs["Emission Color"].default_value = c
        b.inputs["Emission Strength"].default_value = emit
    m["tex"] = tex or ""
    m["nrm"] = nrm or ""
    m["lin"] = list(c[:3])
    m["rough"] = rough
    m["metal"] = metal
    m["emit"] = emit or 0
    MATS[n] = m
    return m


W = (255, 255, 255)
M = lambda n: MATS[n]
mat("cream", (226, 208, 164), 0.42, 0, "paint", "paint_n")
mat("green", (36, 72, 52), 0.34, 0, "paint", "paint_n")
mat("shelf", (30, 64, 46), 0.28, 0, "paint", "paint_n")
mat("white", (232, 226, 208), 0.4, 0, "paint", "paint_n")
mat("red", (178, 28, 24), 0.28, 0, "paint", "paint_n")
mat("yellow", (226, 168, 22), 0.3, 0, "paint", "paint_n")
mat("blue", (26, 70, 150), 0.28, 0, "paint", "paint_n")
mat("black", (24, 24, 26), 0.3, 0, "paint", "paint_n")
mat("iron", (44, 44, 46), 0.5, 0.5, "paint", "paint_n")
mat("wood", W, 0.45, 0, "wood", "wood_n")
mat("mahog", (214, 120, 90), 0.25, 0, "wood", "wood_n")
mat("lino", W, 0.38, 0, "lino")
mat("steel", (216, 214, 208), 0.36, 0.85, "steel")
mat("brass", (214, 168, 82), 0.22, 1, "steel")
mat("label", W, 0.3, 0, "labels")
mat("label_em", W, 0.5, 0, "labels")
mat("cloth", (196, 188, 172), 0.9, 0, "paint")
mat("cloth_red", (160, 40, 40), 0.9)
mat("bulb", (255, 214, 150), 0.5, 0, emit=30)
mat("fire", (255, 110, 30), 0.5, 0, emit=8)
mat("coal", (16, 15, 16), 0.7)
mat("enamel", (238, 236, 226), 0.2)
mat("bake", (30, 28, 30), 0.25)
mat("ketl", (28, 70, 98), 0.18)
mat("ballast", W, 1, 0, "ballast")
mat("grass", W, 1, 0, "grass")
mat("sleeper", (58, 46, 38), 0.95, 0, "wood")
mat("rail", (150, 146, 142), 0.25, 1, "steel")
mat("rust", (74, 48, 36), 0.9)
mat("concrete", (126, 122, 114), 0.9, 0, "paint")
mat("locogreen", (34, 54, 40), 0.32, 0, "paint")
mat("locoblack", (20, 20, 22), 0.4, 0.2, "paint")
mat("coach", (112, 36, 34), 0.3, 0, "paint")
mat("coachcream", (206, 188, 142), 0.3, 0, "paint")
mat("roof", (66, 66, 68), 0.8, 0, "paint")
mat("grey", (104, 104, 104), 0.8, 0, "paint")
mat("bauxite", (106, 54, 36), 0.8, 0, "paint")
mat("litglass", (255, 206, 130), 0.5, 0, emit=2.2)
mat("lens_r", (255, 26, 14), 0.3, 0, emit=1)
mat("lens_g", (40, 255, 150), 0.3, 0, emit=1)
mat("lens_w", (255, 232, 190), 0.3, 0, emit=6)
# ---------- geometry helpers: one mesh per call, box-projected UVs in metres so grain is the same size everywhere
GROUPS = {}


def finish(me, m, loc=(0, 0, 0), rot=(0, 0, 0), bev=0, seg=2, grp=None, uvs=1.0, along=None, name="p", smooth=True, label=None):
    o = bpy.data.objects.new(name, me)
    S.collection.objects.link(o)
    o.rotation_euler = rot
    o.location = loc
    if bev:
        b = o.modifiers.new("b", "BEVEL")
        b.width = bev
        b.segments = seg
        b.limit_method = "ANGLE"
        b.angle_limit = math.radians(40)
        b.harden_normals = False
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
        bpy.ops.object.modifier_apply(modifier="b")
        o.select_set(False)
    me = o.data
    me.materials.clear()
    me.materials.append(M(m))
    if not me.uv_layers:
        me.uv_layers.new(name="UVMap")
    uv = me.uv_layers[0]
    uv.name = "UVMap"
    if label is None:
        ox, oy = random.random(), random.random()
        ext = [max(v.co[i] for v in me.vertices) - min(v.co[i] for v in me.vertices) for i in range(3)]
        L = ext.index(max(ext)) if along is None else along
        for p in me.polygons:
            n = p.normal
            a = max(range(3), key=lambda i: abs(n[i]))
            ax = [i for i in range(3) if i != a]
            u, v = ax if ax[0] == L else ax[::-1]
            for li in p.loop_indices:
                c = me.vertices[me.loops[li].vertex_index].co
                uv.data[li].uv = (c[u] * uvs + ox, c[v] * uvs + oy)
    if smooth:
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(42)) if hasattr(me, "set_sharp_from_angle") else None
    if grp is not None:
        GROUPS.setdefault(grp, []).append(o)
    return o


def mesh(v, f):
    me = bpy.data.meshes.new("m")
    me.from_pydata(v, [], f)
    me.update()
    return me


def box(m, size, loc, grp, rot=(0, 0, 0), bev=0.004, **k):
    x, y, z = [s / 2 for s in size]
    v = [(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)]
    return finish(
        mesh(v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]),
        m,
        loc,
        rot,
        bev,
        grp=grp,
        **k,
    )


def lathe(m, prof, loc, grp, rot=(0, 0, 0), n=24, cap=True, **k):
    """prof: list of (radius, z) bottom to top"""
    v = []
    f = []
    for r, z in prof:
        v += [(r * math.cos(2 * math.pi * i / n), r * math.sin(2 * math.pi * i / n), z) for i in range(n)]
    for j in range(len(prof) - 1):
        f += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    if cap:
        if prof[0][0] > 1e-4:
            f.append(tuple(range(n))[::-1])
        if prof[-1][0] > 1e-4:
            f.append(tuple((len(prof) - 1) * n + i for i in range(n)))
    return finish(mesh(v, f), m, loc, rot, 0, grp=grp, **k)


def rod(m, a, b, r, grp, n=10, **k):
    a, b = Vector(a), Vector(b)
    d = b - a
    q = d.to_track_quat("Z", "Y").to_euler()
    return lathe(m, [(r, 0), (r, d.length)], a, grp, q, n, **k)


def prism(m, poly, depth, loc, grp, rot=(0, 0, 0), bev=0, **k):
    """poly in x,z; pushed along y"""
    n = len(poly)
    v = [(x, -depth / 2, z) for x, z in poly] + [(x, depth / 2, z) for x, z in poly]
    return finish(
        mesh(
            v,
            [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)],
        ),
        m,
        loc,
        rot,
        bev,
        grp=grp,
        **k,
    )


def sign(cell, w, h, loc, grp, rot=(0, 0, 0), m="label"):
    """flat label facing -y before rotation"""
    me = mesh([(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)], [(0, 1, 2, 3)])
    me.uv_layers.new(name="UVMap")
    u0, v0, u1, v1 = LAB[cell]
    for li, (u, v) in enumerate([(u0, v0), (u1, v0), (u1, v1), (u0, v1)]):
        me.uv_layers[0].data[li].uv = (u, v)
    return finish(me, m, loc, rot, 0, grp=grp, label=cell, smooth=False)


def disc_sign(cell, rad, loc, grp, n=40):
    """round label facing -y"""
    me = mesh(
        [(rad * math.cos(2 * math.pi * i / n), 0, rad * math.sin(2 * math.pi * i / n)) for i in range(n)], [tuple(range(n))]
    )
    me.uv_layers.new(name="UVMap")
    u0, v0, u1, v1 = LAB[cell]
    for i, l in enumerate(me.loops):
        c = me.vertices[l.vertex_index].co
        me.uv_layers[0].data[i].uv = ((u0 + u1) / 2 + c.x / rad * (u1 - u0) * 0.5, (v0 + v1) / 2 + c.z / rad * (v1 - v0) * 0.5)
    return finish(me, "label", loc, (0, 0, 0), 0, grp=grp, label=cell, smooth=False)


# ================= ROOM (static, baked). near = what the player stares at, far = the rest
N, F = "near", "far"
XW, YF, YB, ZC = 2.75, 1.05, -2.3, 2.95
SILL, HEAD = 0.62, 2.3
for i in range(14):
    box(
        "lino",
        (5.5 / 2, 3.35 / 7, 0.03),
        (-XW / 2 + (i % 2) * XW, YB + 0.24 + (i // 2) * 3.35 / 7, -0.015),
        F,
        bev=0.001,
        smooth=False,
    )


def boards(x0, x1, z0, z1, m, wall, grp, w=0.115):
    n = max(1, round((x1 - x0) / w))
    w = (x1 - x0) / n
    for i in range(n):
        c = x0 + (i + 0.5) * w
        t = 0.02
        if wall == "front":
            box(m, (w - 0.003, t, z1 - z0), (c, YF + t / 2, (z0 + z1) / 2), grp, bev=0.004)
        if wall == "back":
            box(m, (w - 0.003, t, z1 - z0), (c, YB - t / 2, (z0 + z1) / 2), grp, bev=0.004)
        if wall == "left":
            box(m, (t, w - 0.003, z1 - z0), (-XW - t / 2, c, (z0 + z1) / 2), grp, bev=0.004)
        if wall == "right":
            box(m, (t, w - 0.003, z1 - z0), (XW + t / 2, c, (z0 + z1) / 2), grp, bev=0.004)


boards(-XW, XW, 0, SILL, "green", "front", N)
boards(-XW, XW, HEAD + 0.1, ZC, "cream", "front", N)
for w in ("left", "right"):
    boards(YB, YF, 0, SILL, "green", w, F)
    boards(YB, YF, HEAD + 0.1, ZC, "cream", w, F)
    boards(YB, -0.95, SILL, HEAD + 0.1, "cream", w, F)
boards(-XW, XW, 0, 1.05, "green", "back", F)
boards(-XW, XW, 1.05, ZC, "cream", "back", F)
box("white", (5.5, 0.045, 0.06), (0, YB + 0.01, 1.05), F)
for i in range(30):
    box("white", (5.5, 0.108, 0.02), (0, YB + 0.06 + i * 0.114, ZC + 0.01), F, bev=0.004)
for x in (-1.7, 1.7):
    box("white", (0.1, 3.35, 0.14), (x, (YF + YB) / 2, ZC - 0.07), F, bev=0.01)


# windows: sliding sashes, 2 x 3 panes, one slid a little open
def sash(c, w, wall, off, grp):
    h = HEAD - SILL
    fr = 0.045
    P = lambda a, z: (
        (a, YF + off, z) if wall == "front" else ((XW if wall == "right" else -XW) + (off if wall == "right" else -off), a, z)
    )
    D = lambda a, z: (a, 0.032, z) if wall == "front" else (0.032, a, z)
    for s in (-1, 1):
        box("white", D(fr, h), P(c + s * (w / 2 - fr / 2), SILL + h / 2), grp, bev=0.006)
    for z in (SILL + fr / 2 + 0.01, HEAD - fr / 2):
        box("white", D(w - 2 * fr + 0.002, fr), P(c, z), grp, bev=0.006)
    for i in (1,):
        box("white", D(0.018, h - 2 * fr), P(c, SILL + h / 2), grp, bev=0.004)
    for i in (1, 2):
        box("white", D(w - 2 * fr, 0.018), P(c, SILL + h * i / 3), grp, bev=0.004)


for i, c in enumerate((-2.2, -1.1, 0, 1.1, 2.2)):
    sash(c + (0.09 if i == 4 else 0), 1.12, "front", 0.03 if i % 2 else 0.075, N)
for w in ("left", "right"):
    for i, c in enumerate((0.5, -0.45)):
        sash(c, 1.0, w, 0.03 if i else 0.075, F)
    box(
        "white",
        (0.11, 0.09, HEAD - SILL + 0.12),
        ((XW + 0.02) * (1 if w == "right" else -1), YF + 0.02, (HEAD + SILL) / 2),
        N,
        bev=0.008,
    )
box("white", (5.5, 0.17, 0.045), (0, YF - 0.03, SILL - 0.01), N, bev=0.012)
box("white", (5.5, 0.13, 0.1), (0, YF + 0.03, HEAD + 0.05), N, bev=0.01)
for s in (-1, 1):
    box("white", (0.17, 2.05, 0.045), (s * (XW - 0.03), 0, SILL - 0.01), F, bev=0.012)
    box("white", (0.13, 2.05, 0.1), (s * (XW + 0.03), 0, HEAD + 0.05), F, bev=0.01)
# frame: ribbed iron quadrant cover, as at Instow
LX = [(-3 + i) * 0.2 for i in range(7)]
PIV = -0.42
RAD = 0.62
arc = [(-0.44 + i * 0.88 / 22) for i in range(23)]
for i in range(8):
    x = LX[0] - 0.1 + i * 0.2
    pts = [(RAD * math.sin(a), PIV + RAD * math.cos(a)) for a in arc]
    poly = pts + [(pts[-1][0], -0.02), (pts[0][0], -0.02)]
    prism("iron", poly, 0.113, (x, 0.0, 0), N, rot=(0, 0, math.pi / 2), bev=0.005)
for i in range(7):
    for s in (-1, 1):
        pts = [((RAD - 0.03) * math.sin(a), PIV + (RAD - 0.03) * math.cos(a)) for a in arc]
        prism(
            "iron", pts + [(pts[-1][0], -0.02), (pts[0][0], -0.02)], 0.018, (LX[i] + s * 0.034, 0, 0), N, rot=(0, 0, math.pi / 2)
        )
box("wood", (1.75, 0.16, 0.05), (0, -0.42, 0.025), N, bev=0.01)
box("iron", (1.7, 0.05, 0.07), (0, 0.32, 0.035), N)
# foot-worn treadboard where the signaller braces
box("wood", (1.9, 0.34, 0.028), (0, -0.72, 0.014), N, bev=0.006)
# instrument shelf on iron hangers
SY, SZ = 0.52, 1.83
box("shelf", (2.5, 0.36, 0.035), (0, SY, SZ), N, bev=0.008)
box("shelf", (2.5, 0.03, 0.12), (0, SY - 0.18, SZ - 0.06), N, bev=0.008)
for x in (-1.2, -0.2, 0.2, 1.2):
    rod("iron", (x, SY + 0.15, SZ), (x, SY + 0.15, ZC), 0.011, N)
for x in (-0.19, 0.19):
    box("mahog", (0.05, 0.06, 0.05), (x, SY + 0.04, SZ + 0.04), N)


# block instruments: mahogany cases, arched top, dial, commutator
def case(x, w, h, d, z=SZ + 0.018, top=0.05):
    n = 10
    poly = (
        [(-w / 2, 0), (w / 2, 0), (w / 2, h - top)]
        + [(w / 2 * math.cos(math.pi * i / n), h - top + top * math.sin(math.pi * i / n)) for i in range(1, n)]
        + [(-w / 2, h - top)]
    )
    prism("mahog", poly, d, (x, SY, z), N, bev=0.006)
    box("mahog", (w + 0.03, d + 0.03, 0.022), (x, SY, z + 0.011), N, bev=0.006)


DX = 0.415
BX = 0.72
for s in (-1, 1):
    case(s * DX, 0.205, 0.27, 0.17)
    lathe(
        "brass",
        [(0.094, 0), (0.097, 0.012), (0.088, 0.022), (0.083, 0.022)],
        (s * DX, SY - 0.085, SZ + 0.148),
        N,
        rot=(math.pi / 2, 0, 0),
        n=40,
        cap=False,
    )
    disc_sign("dial0" if s < 0 else "dial1", 0.0885, (s * DX, SY - 0.0862, SZ + 0.148), N)
    case(s * BX, 0.25, 0.135, 0.19, top=0.0)
    sign("name0" if s < 0 else "name1", 0.17, 0.0425, (s * BX, SY - 0.0965, SZ + 0.112), N)
    rod("brass", (s * BX, SY + 0.02, SZ + 0.15), (s * BX, SY + 0.02, SZ + 0.2), 0.006, N)
# track diagram between the instruments, in a real frame
box("mahog", (0.53, 0.03, 0.222), (0, SY + 0.05, SZ + 0.172), N, bev=0.006, rot=(-0.12, 0, 0))
sign("diagram", 0.5, 0.1875, (0, SY + 0.0325, SZ + 0.172), N, rot=(-0.12, 0, 0))
# repeater under the shelf front, code card, calendar, telephone backboard
lathe(
    "brass",
    [(0.05, 0), (0.052, 0.03), (0.046, 0.036), (0.043, 0.036)],
    (-0.93, SY - 0.195, SZ - 0.05),
    N,
    rot=(math.pi / 2, 0, 0),
    n=32,
    cap=False,
)
disc_sign("rep", 0.0455, (-0.93, SY - 0.2285, SZ - 0.05), N)
for i, x in enumerate(LX):
    lathe("brass", [(0.04, 0), (0.041, 0.004), (0.039, 0.006)], (x * 0.89, SY - 0.195, SZ - 0.058), N, rot=(math.pi / 2, 0, 0), n=32, cap=False)
    disc_sign(f"disc{i + 1}", 0.039, (x * 0.89, SY - 0.2005, SZ - 0.058), N)
box("mahog", (0.235, 0.014, 0.29), (1.03, SY - 0.05, SZ + 0.172), N, bev=0.004, rot=(-0.1, 0, 0))
sign("card", 0.214, 0.2675, (1.03, SY - 0.058, SZ + 0.172), N, rot=(-0.1, 0, 0))
box("bake", (0.17, 0.15, 0.07), (-1.03, SY - 0.02, SZ + 0.05), N, bev=0.02, seg=4)
lathe("bake", [(0.05, 0), (0.046, 0.01), (0.03, 0.012)], (-1.03, SY - 0.1, SZ + 0.06), N, rot=(math.pi / 2 - 0.5, 0, 0))
for s in (-1, 1):
    box("bake", (0.018, 0.05, 0.045), (-1.03 + s * 0.05, SY - 0.02, SZ + 0.1), N, bev=0.006)
# desk with the train register, right window; stool, lamp
DKX = 2.3
box("wood", (0.62, 1.0, 0.035), (DKX, 0.3, 0.86), F, rot=(0, 0.10, 0), bev=0.008)
for y in (-0.15, 0.75):
    for x in (2.06, 2.58):
        box("wood", (0.055, 0.055, 0.85), (x, y, 0.42), F, bev=0.006)
box("wood", (0.5, 0.9, 0.1), (DKX, 0.3, 0.79), F, bev=0.006)
box("green", (0.44, 0.62, 0.02), (DKX - 0.02, 0.3, 0.893), F, rot=(0, 0.10, 0), bev=0.004)
sign("book", 0.60, 0.36, (DKX - 0.02, 0.3, 0.906), F, rot=(-math.pi / 2, 0.0, math.pi / 2))
GROUPS[F][-1].rotation_euler = (
    Matrix.Rotation(0.10, 4, "Y") @ Matrix.Rotation(-math.pi / 2, 4, "Z") @ Matrix.Rotation(-math.pi / 2, 4, "X")
).to_euler()
rod("wood", (2.2, 0.52, 0.93), (2.34, 0.60, 0.925), 0.004, F)
lathe(
    "enamel",
    [(0.0, 0), (0.036, 0), (0.04, 0.02), (0.042, 0.085), (0.039, 0.085), (0.035, 0.01), (0, 0.008)],
    (2.45, 0.0, 0.875),
    F,
    cap=False,
)
lathe("wood", [(0.17, 0), (0.175, 0.02), (0.165, 0.035), (0, 0.04)], (1.75, -0.25, 0.60), F, cap=False)
for a in range(4):
    q = a * math.pi / 2 + 0.6
    rod(
        "wood",
        (1.75 + 0.11 * math.cos(q), -0.25 + 0.11 * math.sin(q), 0.6),
        (1.75 + 0.19 * math.cos(q), -0.25 + 0.19 * math.sin(q), 0),
        0.015,
        F,
    )
# stove, kettle, scuttle on the left: the warm end of the room
box("iron", (0.62, 0.62, 0.03), (-2.3, -0.1, 0.015), F)
lathe(
    "iron",
    [(0.19, 0.03), (0.21, 0.05), (0.19, 0.09), (0.185, 0.5), (0.215, 0.53), (0.215, 0.56), (0.1, 0.58)],
    (-2.3, -0.1, 0),
    F,
    n=28,
)
rod("iron", (-2.3, 0.02, 0.56), (-2.3, 0.02, ZC), 0.055, F, n=18)
box("iron", (0.02, 0.18, 0.16), (-2.108, -0.1, 0.26), F, bev=0.006)
box("fire", (0.006, 0.13, 0.016), (-2.096, -0.1, 0.315), F, bev=0)
box("fire", (0.006, 0.13, 0.016), (-2.096, -0.1, 0.275), F, bev=0)
KX, KY, KZ = -2.28, -0.17, 0.58
lathe(
    "ketl",
    [
        (0, 0),
        (0.092, 0),
        (0.102, 0.008),
        (0.108, 0.025),
        (0.109, 0.045),
        (0.105, 0.07),
        (0.095, 0.093),
        (0.08, 0.11),
        (0.062, 0.121),
        (0.05, 0.125),
    ],
    (KX, KY, KZ),
    F,
    n=40,
    cap=False,
)
lathe("ketl", [(0.052, 0.124), (0.05, 0.13), (0.034, 0.139), (0.014, 0.144), (0, 0.145)], (KX, KY, KZ), F, n=32, cap=False)
lathe(
    "bake",
    [(0.006, 0.142), (0.006, 0.152), (0.014, 0.158), (0.014, 0.168), (0.008, 0.174), (0, 0.175)],
    (KX, KY, KZ),
    F,
    n=18,
    cap=False,
)
for i in range(7):  # curved, tapering spout
    f = lambda t: (KX + 0.09 + 0.085 * t, KY - 0.02 * t, KZ + 0.04 + 0.10 * t**1.7)
    a, b = Vector(f(i / 7)), Vector(f((i + 1) / 7))
    q = (b - a).to_track_quat("Z", "Y").to_euler()
    lathe("ketl", [(0.021 - 0.0016 * i, 0), (0.0194 - 0.0016 * i, (b - a).length * 1.08)], a, F, q, 16, cap=False)
for i in range(9):
    a = i / 9 * math.pi
    b = (i + 1) / 9 * math.pi
    rod(
        "bake" if 2 < i < 6 else "iron",
        (KX + 0.088 * math.cos(a), KY, KZ + 0.085 + 0.115 * math.sin(a)),
        (KX + 0.088 * math.cos(b), KY, KZ + 0.085 + 0.115 * math.sin(b)),
        0.0085 if 2 < i < 6 else 0.0045,
        F,
        n=10,
    )
lathe("iron", [(0.1, 0), (0.15, 0.2), (0.155, 0.24), (0.145, 0.24), (0.1, 0.03)], (-2.25, -0.72, 0), F, cap=False)
for i in range(26):
    box(
        "coal",
        (0.07, 0.06, 0.05),
        (-2.25 + random.uniform(-0.09, 0.09), -0.72 + random.uniform(-0.09, 0.09), 0.16 + random.uniform(0, 0.07)),
        F,
        rot=(random.random() * 3, random.random() * 3, 0),
        bev=0.01,
    )
# coat and lamp hooks on the back wall, calendar
box("wood", (1.1, 0.02, 0.09), (0.6, YB + 0.02, 1.7), F)
sign("cal", 0.22, 0.3, (-0.5, YB + 0.005, 1.62), F, rot=(0, 0, math.pi))
# pendant lamps: enamel shades
LAMPS = [(0.95, -0.95, 2.28), (2.25, 0.25, 1.95)]
for x, y, z in LAMPS:
    lathe("bake", [(0.155, 0), (0.15, 0.01), (0.07, 0.07), (0.035, 0.1), (0.03, 0.15), (0.012, 0.16)], (x, y, z), F, cap=False)
    lathe("enamel", [(0.152, 0.002), (0.066, 0.064), (0.03, 0.09)], (x, y, z), F, cap=False)
    lathe("bulb", [(0, -0.03), (0.02, -0.024), (0.03, 0), (0.022, 0.03), (0.014, 0.06)], (x, y, z + 0.02), F, n=14, cap=False)
    rod("bake", (x, y, z + 0.15), (x, y, ZC), 0.004, F, n=6)


# ================= PROPS (move in the game; each group has its own origin)
def group(n, loc):
    GROUPS[n] = []
    GROUPS[n + "@"] = loc
    return n


COL = {1: "yellow", 2: "red", 3: "black", 4: "blue", 5: "red", 6: "red", 7: "white"}
for k in range(1, 8):
    g = group(f"lever{k}", (LX[k - 1], 0, PIV))
    o = lambda x, y, z: (x, y, z)
    # tapered blade, collar, polished handle (built upright at the pivot, tilted in the game)
    prism(
        COL[k],
        [(-0.036, 0.3), (0.036, 0.3), (0.03, 1.33), (0.024, 1.38), (-0.024, 1.38), (-0.03, 1.33)],
        0.05,
        (0, 0, 0),
        g,
        rot=(0, 0, math.pi / 2),
        bev=0.009,
    )
    lathe(
        "steel",
        [(0.019, 1.36), (0.026, 1.375), (0.026, 1.40), (0.020, 1.42), (0.020, 1.70), (0.0212, 1.712), (0.018, 1.726), (0, 1.731)],
        (0, 0, 0),
        g,
        n=20,
        cap=False,
    )
    sign(f"plate{k}", 0.084, 0.224, (0, -0.0385, 1.215), g)
    box("iron", (0.088, 0.004, 0.232), (0, -0.0355, 1.215), g, bev=0.0015)
    c = group(f"catch{k}", (0, -0.04, 1.37))
    rod("steel", (0, -0.012, 0.02), (0, -0.045, 0.24), 0.0068, c, n=10)
    lathe(
        "steel", [(0, 0), (0.0085, 0.004), (0.0085, 0.014), (0, 0.018)], (0, -0.0445, 0.232), c, rot=(0.15, 0, 0), n=10, cap=False
    )
    box(COL[k], (0.02, 0.03, 0.05), (0, 0, 0), c, bev=0.005)
    rod("steel", (0, 0.01, -0.02), (0, 0.006, -0.95), 0.004, c, n=6)
for s, nm in ((-1, "L"), (1, "R")):
    g = group("dome" + nm, (s * BX, SY + 0.02, SZ + 0.2))
    if s < 0:
        lathe(
            "brass",
            [(0.082, 0), (0.083, 0.004), (0.078, 0.02), (0.06, 0.048), (0.03, 0.064), (0, 0.068)],
            (0, 0, 0),
            g,
            n=36,
            cap=False,
        )
    else:
        lathe(
            "steel",
            [(0.07, 0), (0.072, 0.004), (0.071, 0.03), (0.066, 0.052), (0.045, 0.066), (0, 0.07)],
            (0, 0, 0),
            g,
            n=36,
            cap=False,
        )
    lathe("brass", [(0.01, 0.066), (0.012, 0.074), (0.006, 0.084), (0, 0.086)], (0, 0, 0), g, n=14, cap=False)
    g = group("tap" + nm, (s * BX, SY - 0.095, SZ + 0.052))
    box("brass", (0.05, 0.03, 0.012), (0, -0.008, 0), g, bev=0.004)
    lathe(
        "brass",
        [(0.008, 0), (0.008, 0.02), (0.019, 0.026), (0.021, 0.034), (0.014, 0.042), (0, 0.044)],
        (0, -0.02, 0),
        g,
        rot=(math.pi / 2, 0, 0),
        n=22,
        cap=False,
    )
    g = group("hammer" + nm, (s * BX + 0.1, SY + 0.02, SZ + 0.15))
    rod("steel", (0, 0, 0), (0, 0, 0.07), 0.003, g, n=6)
    lathe(
        "brass",
        [(0, 0), (0.009, 0.005), (0.009, 0.014), (0, 0.019)],
        (0.008, 0, 0.07),
        g,
        rot=(0, -math.pi / 2, 0),
        n=12,
        cap=False,
    )
    g = group("needle" + nm, (s * DX, SY - 0.09, SZ + 0.139))
    prism("black", [(-0.0035, -0.018), (0.0035, -0.018), (0.0022, 0.058), (0, 0.066), (-0.0022, 0.058)], 0.0016, (0, 0, 0), g)
    lathe("brass", [(0.007, 0), (0.006, 0.004), (0, 0.005)], (0, 0, 0), g, rot=(math.pi / 2, 0, 0), n=14, cap=False)
g = group("needleD", (-0.93, SY - 0.232, SZ - 0.0535))
prism("black", [(-0.002, -0.008), (0.002, -0.008), (0.0012, 0.026), (0, 0.03), (-0.0012, 0.026)], 0.001, (0, 0, 0), g)
lathe("brass", [(0.004, 0), (0.003, 0.002), (0, 0.003)], (0, 0, 0), g, rot=(math.pi / 2, 0, 0), n=10, cap=False)
g = group("phone", (-1.03, SY - 0.02, SZ + 0.125))
for s in (-1, 1):
    lathe(
        "bake", [(0.0, -0.022), (0.03, -0.02), (0.032, -0.008), (0.02, 0.008), (0, 0.012)], (s * 0.075, 0, 0), g, n=20, cap=False
    )
for i in range(8):
    f = lambda t: (-0.075 + 0.15 * t, 0, 0.012 + 0.02 * math.sin(math.pi * t))
    rod("bake", f(i / 8), f((i + 1) / 8), 0.0125, g, n=12)
# the duster, hung over the spare lever
g = group("duster", (LX[6], 0, PIV))
nx, ny = 40, 22
v = []
f = []
for j in range(ny + 1):  # a cloth thrown over the handle: gathered at the top, falling in deep uneven folds, one corner lower
    t = j / ny
    r0 = 0.034 + 0.024 * t**0.55
    for i in range(nx):
        a = 2 * math.pi * i / nx
        fold = (0.0035 + 0.019 * t) * math.cos(a * 5 + 1.1 * math.sin(a) + 0.5 * t) + 0.007 * t * math.cos(a * 3 + 1)
        rx = r0 * (1.25 + 0.25 * t) + fold
        ry = r0 * 0.78 + fold * 0.7
        drop = 0.27 + 0.035 * math.cos(a - 2.1) + 0.012 * math.cos(a * 5)
        v.append((rx * math.cos(a), ry * math.sin(a) - 0.004, 1.738 - drop * t))
v.append((0, 0, 1.748))
for j in range(ny):
    for i in range(nx):
        f.append((j * nx + i, (j + 1) * nx + i, (j + 1) * nx + (i + 1) % nx, j * nx + (i + 1) % nx))
f += [(i, (i + 1) % nx, len(v) - 1) for i in range(nx)]
vb = [(x * 1.02, y * 1.02, z) for t in (ny - 3, ny - 2) for x, y, z in v[t * nx : (t + 1) * nx]]
finish(mesh(v, f), "cloth", grp=g)
finish(mesh(vb, [(i, nx + i, nx + (i + 1) % nx, (i + 1) % nx) for i in range(nx)]), "cloth_red", grp=g)
# ================= OUTSIDE
YM, YL = 8.6, 12.6
Z0 = RAIL - 0.17
O = "outside"


def strip(m, x0, x1, y0, y1, z, grp, uvs=0.35, bump=0):
    nx, ny = int((x1 - x0) / 6) + 1, max(1, int((y1 - y0) / 1.5))
    v = [
        (x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny, z(x0 + (x1 - x0) * i / nx, y0 + (y1 - y0) * j / ny))
        for j in range(ny + 1)
        for i in range(nx + 1)
    ]
    return finish(
        mesh(
            v,
            [
                (j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i)
                for j in range(ny)
                for i in range(nx)
            ],
        ),
        m,
        grp=grp,
        uvs=uvs,
        smooth=True,
    )


import mathutils.noise as mn

strip(
    "ballast",
    -170,
    170,
    6.3,
    15,
    lambda x, y: Z0 - 0.03 + 0.05 * mn.noise((x * 0.6, y * 0.9, 0)) - (0.3 if y < 6.9 or y > 14.4 else 0),
    O,
    0.5,
)
strip(
    "grass",
    -170,
    170,
    -30,
    6.4,
    lambda x, y: Z0 - 0.25 + 0.22 * mn.noise((x * 0.25, y * 0.4, 3)) - (0.0 if y > 1 else min(3, (1 - y) * 0.12)),
    O,
    0.5,
)
strip(
    "grass",
    -170,
    170,
    13.9,
    42,
    lambda x, y: (
        Z0 - 0.15 - (0.12 if y < 14.6 else 0) + min(4.2, max(0, (y - 16) * 0.24)) + 0.5 * mn.noise((x * 0.07, y * 0.1, 9))
    ),
    O,
    0.3,
)
for x in range(-160, 161, 40):
    rod("sleeper", (x + 7, 16.6, Z0), (x + 7, 16.6, Z0 + 6.4), 0.11, O, n=8)
    [box("sleeper", (0.08, 1.5, 0.09), (x + 7, 16.6, Z0 + 5.9 - 0.4 * k), O, bev=0) for k in range(3)]
    [
        lathe("enamel", [(0.03, 0), (0.035, 0.05), (0.02, 0.1)], (x + 7, 16.6 + s * q, Z0 + 5.95 - 0.4 * k), O, n=8)
        for k in range(3)
        for s in (-1, 1)
        for q in (0.35, 0.65)
    ]
for k in range(3):
    for s in (-0.65, -0.35, 0.35, 0.65):
        for x in range(-153, 150, 40):
            for i in range(5):
                f = lambda t: (x + 40 * t, 16.6 + s, Z0 + 6.02 - 0.4 * k - 1.1 * 4 * t * (1 - t) * 0.5)
                rod("black", f(i / 5), f((i + 1) / 5), 0.008, O, n=3)
# lineside hut, coal heap, buckets: someone works here
box("sleeper", (2.2, 1.9, 1.9), (-14, 15.9, Z0 + 0.95), O, bev=0.02)
prism("roof", [(-1.35, 0), (1.35, 0), (0, 0.62)], 2.3, (-14, 15.9, Z0 + 1.88), O)
box("black", (0.7, 0.03, 1.6), (-13.6, 14.93, Z0 + 0.8), O, bev=0.01)
rod("iron", (-14.6, 16.2, Z0 + 2), (-14.6, 16.2, Z0 + 3.1), 0.07, O)
# rails go in as their own group, sleepers are repeated in the game
g = group("rails", (0, 0, 0))


def railpath(pts):
    for s in (-0.7175, 0.7175):
        for a, b in zip(pts, pts[1:]):
            a = (a[0], a[1] + s)
            b = (b[0], b[1] + s)
            L = math.dist(a, b)
            an = math.atan2(b[1] - a[1], b[0] - a[0])
            c = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
            box("rail", (L + 0.01, 0.068, 0.02), (c[0], c[1], RAIL - 0.01), g, rot=(0, 0, an), bev=0)
            box("rust", (L + 0.01, 0.02, 0.1), (c[0], c[1], RAIL - 0.07), g, rot=(0, 0, an), bev=0)
            box("rust", (L + 0.01, 0.13, 0.016), (c[0], c[1], RAIL - 0.128), g, rot=(0, 0, an), bev=0)


smooth = lambda t: t * t * (3 - 2 * t)
LOOP = (
    [(-52 + 26 * i / 12, YM + (YL - YM) * smooth(i / 12)) for i in range(13)]
    + [(76, YL)]
    + [(76 + 26 * i / 12, YL - (YL - YM) * smooth(i / 12)) for i in range(1, 13)]
)
railpath([(x, YM) for x in range(-170, 171, 20)])
railpath(LOOP)
json.dump(
    dict(
        loop=LOOP,
        YM=YM,
        YL=YL,
        RAIL=RAIL,
        Z0=Z0,
        LX=LX,
        PIV=PIV,
        lamps=LAMPS,
        DX=DX,
        BX=BX,
        SY=SY,
        SZ=SZ,
        YF=YF,
        XW=XW,
        SILL=SILL,
        HEAD=HEAD,
    ),
    open(OUT + "layout.json", "w"),
)
g = group("sleeper", (0, 0, 0))
box("sleeper", (0.25, 2.6, 0.13), (0, 0, -0.065), g, bev=0.012)
for s in (-0.7175, 0.7175):
    box("rust", (0.2, 0.36, 0.045), (0, s, 0.02), g, bev=0.008)


# semaphore: lattice-free tubular post, balanced arm, spectacle with lenses, ladder, lamp case
def post(n, h, dist=False):
    g = group(n, (0, 0, 0))
    rod("white", (0, 0, 0), (0, 0, h), 0.085, g, n=14)
    rod("black", (0, 0, 0), (0, 0, 1.1), 0.092, g, n=14)
    lathe("iron", [(0.11, 0), (0.05, 0.08), (0.03, 0.3), (0.05, 0.34), (0, 0.42)], (0, 0, h), g, n=12)
    for s in (-0.13, 0.13):
        rod("iron", (0.28, s, 0), (0.2, s, h - 0.6), 0.014, g, n=5)
    for i in range(int((h - 0.8) / 0.28)):
        rod("iron", (0.28 - 0.08 * i / 16, -0.13, 0.25 + 0.28 * i), (0.28 - 0.08 * i / 16, 0.13, 0.25 + 0.28 * i), 0.008, g, n=5)
    box("black", (0.17, 0.15, 0.24), (0, -0.2, h - 0.62), g, bev=0.01)
    box("iron", (0.5, 0.5, 0.03), (0.2, 0, h - 1.3), g)
    return g


post("postTall", 6.2)


def arm(n, c, dist):
    g = group(n, (0, 0, 0))
    L = 1.25
    pts = (
        [(0.1, -0.13), (L, -0.16), (L, 0.16), (0.1, 0.13)]
        if not dist
        else [(0.1, -0.13), (L, -0.16), (L - 0.17, 0), (L, 0.16), (0.1, 0.13)]
    )
    prism(c, pts, 0.02, (0, -0.13, 0), g)
    w = 0.19
    if not dist:
        prism("white", [(L - 0.42, -0.151), (L - 0.23, -0.155), (L - 0.23, 0.155), (L - 0.42, 0.151)], 0.006, (0, -0.144, 0), g)
    else:
        prism(
            "black",
            [(L - 0.62, -0.15), (L - 0.43, -0.152), (L - 0.60, 0), (L - 0.43, 0.152), (L - 0.62, 0.15), (L - 0.79, 0)],
            0.006,
            (0, -0.144, 0),
            g,
        )
    for a, m in ((180, "lens_r"), (180 + 48, "lens_g")):
        q = math.radians(a)
        x, z = 0.27 * math.cos(q), 0.27 * math.sin(q) * 1
        lathe(
            "iron",
            [(0.115, 0), (0.115, 0.03), (0.095, 0.03), (0.095, 0)],
            (x, -0.12, z),
            g,
            rot=(math.pi / 2, 0, 0),
            n=20,
            cap=False,
        )
        lathe(
            m if not (dist and m == "lens_r") else "yellow",
            [(0.096, 0), (0.096, 0.008)],
            (x, -0.125, z),
            g,
            rot=(math.pi / 2, 0, 0),
            n=20,
        )
    box("iron", (0.3, 0.02, 0.07), (0, -0.12, 0), g, bev=0.005)
    return g


arm("armStop", "red", False)
arm("armDist", "yellow", True)


# ================= TRAINS. Origin at the front buffer beam, rail level; body runs towards -x
def wheel(x, r, g, side=-0.75, spokes=10, nm=None):
    lathe(
        "locoblack",
        [(r, 0), (r + 0.03, 0.0), (r + 0.03, 0.03), (r, 0.05), (r - 0.07, 0.05), (r - 0.07, 0.02)],
        (x, side, r),
        g,
        rot=(math.pi / 2, 0, 0),
        n=30,
        cap=False,
    )
    lathe("locoblack", [(0.1, 0), (0.1, 0.08), (0, 0.09)], (x, side + 0.0, r), g, rot=(math.pi / 2, 0, 0), n=12, cap=False)
    for i in range(spokes):
        a = i * 2 * math.pi / spokes
        rod(
            "locoblack",
            (x + 0.06 * math.cos(a), side - 0.03, r + 0.06 * math.sin(a)),
            (x + (r - 0.05) * math.cos(a), side - 0.03, r + (r - 0.05) * math.sin(a)),
            0.022,
            g,
            n=5,
        )


g = group("loco", (0, 0, 0))
L = 8.7
box("locoblack", (L, 2.45, 0.1), (-L / 2, 0, 1.24), g, bev=0.01)
box("locoblack", (L - 0.2, 2.2, 0.28), (-L / 2, 0, 1.06), g, bev=0.01)
for x in (0, -L):
    box("red", (0.06, 2.5, 0.42), (x, 0, 1.06), g, bev=0.01)
    [
        lathe(
            "red" if x == 0 else "locoblack",
            [(0.13, 0), (0.1, 0.2), (0.1, 0.34)],
            (x, s * 0.87, 1.06),
            g,
            rot=(0, math.pi / 2 * (1 if x == 0 else -1), 0),
            n=16,
        )
        for s in (-1, 1)
    ]
    [
        lathe(
            "iron",
            [(0.2, 0), (0.22, 0.02), (0.2, 0.05), (0, 0.07)],
            (x + (0.34 if x == 0 else -0.34), s * 0.87, 1.06),
            g,
            rot=(0, math.pi / 2 * (1 if x == 0 else -1), 0),
            n=18,
            cap=False,
        )
        for s in (-1, 1)
    ]
lathe("locoblack", [(0.66, 0), (0.66, 1.1)], (-1.55, 0, 2.12), g, rot=(0, math.pi / 2, 0), n=36)
lathe(
    "locoblack", [(0.62, 0), (0.6, 0.03), (0.3, 0.11), (0, 0.13)], (-0.45, 0, 2.12), g, rot=(0, math.pi / 2, 0), n=36, cap=False
)
lathe("steel", [(0.67, 0), (0.67, 0.03)], (-0.5, 0, 2.12), g, rot=(0, math.pi / 2, 0), n=36)
box("locoblack", (1.1, 1.25, 0.75), (-1.0, 0, 1.5), g)
lathe("locogreen", [(0.69, 0), (0.69, 4.2)], (-5.9, 0, 2.12), g, rot=(0, math.pi / 2, 0), n=30)
for s in (-1, 1):  # the pannier tanks: slab sides, rounded top edge, hanging clear of the footplate
    r = 0.24
    x0, x1 = 0.46, 1.22
    z0, z1 = 1.72, 2.92
    poly = (
        [(x0, z0 + 0.06), (x1 - 0.05, z0), (x1, z0 + 0.05), (x1, z1 - r)]
        + [(x1 - r + r * math.cos(a), z1 - r + r * math.sin(a)) for a in (math.pi / 8, math.pi / 4, 3 * math.pi / 8, math.pi / 2)]
        + [(x0 - 0.1, z1 + 0.02), (x0, z0 + 0.4)]
    )
    if s < 0:
        poly = [(-a, b) for a, b in poly][::-1]
    prism("locogreen", poly, 5.1, (-3.35, 0, 0), g, rot=(0, 0, math.pi / 2))
    rod("steel", (-0.85, s * 1.25, 2.55), (-5.85, s * 1.25, 2.55), 0.014, g, n=6)
    box("locoblack", (0.9, 0.5, 0.4), (-4.9, s * 0.95, 1.5), g)
    box("steel", (0.35, 0.05, 0.05), (-3.1, s * 1.24, 2.22), g, bev=0.01)
    for x, zz in ((-1.75, 0.0), (-3.95, 0), (-6.35, 0)):
        wheel(x, 0.70, g, side=s * 0.76)
    box("locoblack", (7.2, 0.04, 0.62), (-4.2, s * 0.60, 0.86), g, bev=0)
    box("steel", (4.6, 0.05, 0.1), (-4.05, s * 0.86, 0.62), g, bev=0.01)
    box("locoblack", (0.35, 0.1, 0.5), (-1.35, s * 1.1, 0.75), g)
    box("locoblack", (0.4, 0.25, 0.04), (-7.6, s * 1.1, 0.55), g)
lathe(
    "locoblack",
    [(0.3, 0), (0.21, 0.12), (0.19, 0.25), (0.185, 0.62), (0.25, 0.66), (0.26, 0.72), (0.2, 0.74), (0.16, 0.74)],
    (-1.0, 0, 2.72),
    g,
    n=28,
    cap=False,
)
lathe("locogreen", [(0.33, 0), (0.33, 0.3), (0.28, 0.46), (0.15, 0.55), (0, 0.57)], (-3.6, 0, 2.84), g, n=28, cap=False)
lathe("brass", [(0.13, 0), (0.1, 0.1), (0.09, 0.32), (0.14, 0.36), (0.12, 0.37)], (-5.1, 0, 2.8), g, n=20, cap=False)
box("locogreen", (0.06, 2.44, 1.9), (-5.95, 0, 2.3), g, bev=0.01)
[box("locogreen", (0.62, 0.05, 1.9), (-6.25, s * 1.2, 2.3), g, bev=0.01) for s in (-1, 1)]
[box("locogreen", (0.5, 0.05, 1.05), (-7.45, s * 1.2, 1.85), g, bev=0.01) for s in (-1, 1)]
[box("locogreen", (0.95, 0.05, 0.25), (-6.95, s * 1.2, 3.13), g, bev=0.01) for s in (-1, 1)]
[box("locogreen", (0.12, 0.05, 1.9), (-7.66, s * 1.2, 2.3), g, bev=0.01) for s in (-1, 1)]
box("locogreen", (0.06, 2.44, 1.9), (-7.7, 0, 2.3), g, bev=0.01)
box("fire", (0.05, 0.5, 0.35), (-5.99, 0, 1.75), g, bev=0)
prism(
    "roof",
    [(1.3 * math.sin(a), 0.28 * math.cos(a)) for a in [-math.pi / 2 + i * math.pi / 10 for i in range(11)]],
    1.95,
    (-6.85, 0, 3.22),
    g,
    rot=(0, 0, math.pi / 2),
)
box("locoblack", (0.95, 2.3, 0.95), (-8.15, 0, 1.75), g, bev=0.02)
[
    box(
        "coal",
        (0.3, 0.3, 0.25),
        (-8.1 + random.uniform(-0.3, 0.3), random.uniform(-0.9, 0.9), 2.25),
        g,
        rot=(random.random(), random.random(), 0),
        bev=0.04,
    )
    for _ in range(14)
]
for s in (-1, 1):
    sign("loco", 0.48, 0.2, (-6.25, s * 1.23, 2.05), g, rot=(0, 0, 0 if s < 0 else math.pi))
box("enamel", (0.14, 0.14, 0.2), (0.06, -0.75, 1.45), g, bev=0.01)
lathe("lens_w", [(0.06, 0), (0.055, 0.02), (0, 0.03)], (0.13, -0.75, 1.47), g, rot=(0, math.pi / 2, 0), n=16, cap=False)


# coach: 17.6 m, wood-panel style, compartments with lit windows
def under(g, L, bog=True):
    box("black", (L - 0.3, 0.12, 0.3), (-L / 2, -1.05, 0.98), g, bev=0)
    box("black", (L - 0.3, 0.12, 0.3), (-L / 2, 1.05, 0.98), g, bev=0)
    for x in (0, -L):
        [
            lathe(
                "iron",
                [(0.07, 0), (0.07, 0.3), (0.2, 0.31), (0.2, 0.35)],
                (x, s * 0.87, 1.06),
                g,
                rot=(0, math.pi / 2 * (1 if x == 0 else -1), 0),
                n=12,
            )
            for s in (-1, 1)
        ]


def disc(x, r, g):
    [
        lathe(
            "locoblack",
            [(r + 0.03, 0), (r + 0.03, 0.03), (r, 0.05), (0.2, 0.03), (0.1, 0.06), (0, 0.07)],
            (x, s * 0.76, r),
            g,
            rot=(math.pi / 2 * (1 if s < 0 else -1), 0, 0),
            n=22,
            cap=False,
        )
        for s in (-1, 1)
    ]


g = group("coach", (0, 0, 0))
L = 17.6
under(g, L)
box("black", (5, 1.2, 0.45), (-L / 2, 0, 0.72), g)
for c in (-2.6, -L + 2.6):
    for d in (-1.2, 1.2):
        disc(c + d, 0.46, g)
    [box("black", (3.1, 0.08, 0.34), (c, s * 1.0, 0.6), g, bev=0.01) for s in (-1, 1)]
H0, H1, H2, H3 = 1.2, 2.05, 2.95, 3.3
for s in (-1, 1):
    box("coach", (L - 0.1, 0.06, H1 - H0), (-L / 2, s * 1.36, (H0 + H1) / 2), g, bev=0.01)
    box("coach", (L - 0.1, 0.06, H3 - H2), (-L / 2, s * 1.36, (H2 + H3) / 2), g, bev=0.01)
    box("coachcream", (L - 0.1, 0.02, 0.035), (-L / 2, s * 1.395, H1 + 0.02), g, bev=0)
    nb = 8
    bw = (L - 0.9) / nb
    for i in range(nb + 1):
        box("coach", (0.22, 0.06, H2 - H1), (-0.45 - i * bw, s * 1.36, (H1 + H2) / 2), g, bev=0.01)
    for i in range(nb):
        cx = -0.45 - (i + 0.5) * bw
        box("coach", (0.1, 0.06, H2 - H1), (cx - 0.42, s * 1.36, (H1 + H2) / 2), g, bev=0.008)
        box("coach", (0.1, 0.06, H2 - H1), (cx + 0.42, s * 1.36, (H1 + H2) / 2), g, bev=0.008)
        box("black", (0.012, 0.012, 2.0), (cx - 0.37, s * 1.395, 2.2), g, bev=0)
        box("black", (0.012, 0.012, 2.0), (cx + 0.37, s * 1.395, 2.2), g, bev=0)
        box("brass", (0.1, 0.03, 0.025), (cx + 0.28, s * 1.41, 1.95), g, bev=0)
    box("litglass", (L - 0.5, 0.01, H2 - H1), (-L / 2, s * 1.30, (H1 + H2) / 2), g, bev=0)
for x in (-0.05, -L + 0.05):
    box("coach", (0.06, 2.7, 2.1), (x, 0, 2.25), g, bev=0.01)
for i in range(7):
    box("bauxite", (0.08, 2.4, 1.6), (-0.45 - (i + 1) * (L - 0.9) / 8, 0, 2.1), g, bev=0)
prism(
    "roof",
    [(1.42 * math.sin(a), 0.5 * math.cos(a)) for a in [-math.pi / 2 + i * math.pi / 14 for i in range(15)]],
    L,
    (-L / 2, 0, H3),
    g,
    rot=(0, 0, math.pi / 2),
)
[lathe("roof", [(0.13, 0), (0.13, 0.06), (0.05, 0.1)], (-1.5 - i * 2.1, 0, H3 + 0.48), g, n=10) for i in range(8)]
# open coal wagon and goods brake van
g = group("wagon", (0, 0, 0))
L = 5.8
under(g, L)
[disc(x, 0.46, g) for x in (-1.5, -L + 1.5)]
box("grey", (L - 0.1, 2.4, 0.08), (-L / 2, 0, 1.24), g)
for s in (-1, 1):
    for k in range(5):
        box("grey" if k < 4 else "bauxite", (L - 0.1, 0.06, 0.212), (-L / 2, s * 1.2, 1.4 + k * 0.218), g, bev=0.006)
    for x in (-0.6, -2.35, -3.45, -L + 0.6):
        box("black", (0.09, 0.03, 1.1), (x, s * 1.245, 1.84), g, bev=0)
    box("black", (3.2, 0.05, 0.06), (-L / 2, s * 1.28, 0.72), g, bev=0)
for x in (-0.05, -L + 0.05):
    [box("grey", (0.06, 2.4, 0.212), (x, 0, 1.4 + k * 0.218), g, bev=0.006) for k in range(5)]
for i in range(70):
    box(
        "coal",
        (random.uniform(0.25, 0.5), random.uniform(0.25, 0.5), random.uniform(0.2, 0.4)),
        (random.uniform(-L + 0.35, -0.35), random.uniform(-1, 1), 2.2 + random.uniform(0, 0.2)),
        g,
        rot=(random.random() * 3, random.random() * 3, 0),
        bev=0.03,
        seg=1,
    )
g = group("van", (0, 0, 0))
L = 6.7
under(g, L)
[disc(x, 0.46, g) for x in (-1.4, -L + 1.4)]
box("bauxite", (L - 0.1, 2.5, 0.08), (-L / 2, 0, 1.24), g)
for s in (-1, 1):
    box("bauxite", (4.3, 0.06, 1.9), (-L / 2, s * 1.24, 2.2), g, bev=0.01)
    [box("black", (0.012, 0.012, 1.9), (-1.3 - 0.3 * i, s * 1.275, 2.2), g, bev=0) for i in range(14)]
    [box("bauxite", (1.1, 0.06, 0.95), (x, s * 1.24, 1.72), g, bev=0.01) for x in (-0.62, -L + 0.62)]
    [box("bauxite", (0.1, 0.07, 1.9), (x, s * 1.24, 2.2), g, bev=0.01) for x in (-0.12, -L + 0.12)]
    box("litglass", (0.55, 0.02, 0.42), (-L / 2 + 0.3, s * 1.28, 2.55), g, bev=0)
    rod("white", (-0.55, s * 1.3, 1.5), (-0.55, s * 1.3, 2.9), 0.018, g)
    rod("white", (-L + 0.55, s * 1.3, 1.5), (-L + 0.55, s * 1.3, 2.9), 0.018, g)
for x in (-1.2, -L + 1.2):
    box("bauxite", (0.06, 2.44, 1.9), (x, 0, 2.2), g)
    box("litglass", (0.07, 0.45, 0.5), (x, 0.5, 2.6), g, bev=0)
prism(
    "roof",
    [(1.36 * math.sin(a), 0.3 * math.cos(a)) for a in [-math.pi / 2 + i * math.pi / 12 for i in range(13)]],
    L,
    (-L / 2, 0, 3.15),
    g,
    rot=(0, 0, math.pi / 2),
)
rod("iron", (-L / 2 - 0.6, 0.7, 3.2), (-L / 2 - 0.6, 0.7, 4.0), 0.06, g)
# the lamp the whole game is about
g = group("taillamp", (0, 0, 0))
box("red", (0.17, 0.17, 0.24), (0, 0, 0), g, bev=0.012)
lathe("red", [(0.06, 0.12), (0.07, 0.15), (0.04, 0.2), (0, 0.21)], (0, 0, 0), g, n=14, cap=False)
lathe("steel", [(0.078, 0), (0.078, 0.03), (0.066, 0.03)], (-0.085, 0, 0.01), g, rot=(0, -math.pi / 2, 0), n=24, cap=False)
lathe(
    "lens_r",
    [(0.068, 0.0), (0.06, 0.026), (0.03, 0.04), (0, 0.044)],
    (-0.09, 0, 0.01),
    g,
    rot=(0, -math.pi / 2, 0),
    n=24,
    cap=False,
)
# ================= join each group
JO = {}
for n, obs in list(GROUPS.items()):
    if n.endswith("@") or not obs:
        continue
    bpy.ops.object.select_all(action="DESELECT")
    for o in obs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o.name = n
    JO[n] = o
    if n + "@" in GROUPS:
        lx = GROUPS[n + "@"]
        o.location = lx
for k in range(1, 8):
    JO[f"catch{k}"].parent = JO[f"lever{k}"]
JO["duster"].parent = None
print("tris", {n: sum(len(p.vertices) - 2 for p in o.data.polygons) for n, o in JO.items()})
NORMAL = -0.34  # lever leans towards the window when normal
for k in range(1, 8):
    JO[f"lever{k}"].rotation_euler = (NORMAL, 0, 0)
JO["duster"].rotation_euler = (NORMAL, 0, 0)
exec(open(HERE + "/light.py").read())
