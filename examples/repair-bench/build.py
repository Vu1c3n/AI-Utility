# Repair bench: an electric bell built from an 1895 engraving (Avery, School Physics, p. 556, ClipArt ETC), with CC0 scans.
# Run: ./fetch.sh once, then BLENDER_PYTHON build.py [preview|final]. Made with Blender 5.3.1.   Meters, z up. Gong center is the origin of the bell.
import bpy, bmesh, math, random, sys, os
from mathutils import Vector, Matrix, Quaternion
random.seed(7)
HERE = os.path.dirname(os.path.abspath(__file__)) + "/"; A = HERE + "scans/"  # filled by fetch.sh
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.name = "Repair bench"
K = .000386  # meters per pixel of the engraving: gong 110 mm across
TOP = .018   # top of the bell's board
ROOT = bpy.data.objects.new("Bell", None); S.collection.objects.link(ROOT)
def P(px, py, z=0): return Vector(((px - 258) * K, (952 - py) * K, TOP + z))

# ---------- materials
def img(p, nc=False):
    i = bpy.data.images.load(p, check_existing=True); i.colorspace_settings.name = "Non-Color" if nc else "sRGB"; return i
class M:
    def __init__(s, n):
        s.m = bpy.data.materials.new(n); s.m.use_nodes = True; s.t = s.m.node_tree; s.b = s.t.nodes["Principled BSDF"]
    def n(s, k, **p):
        x = s.t.nodes.new(k)
        for a, v in p.items(): setattr(x, a, v)
        return x
    def l(s, a, b): s.t.links.new(a, b)
    def co(s, scale, rot=(0, 0, 0), kind="Object"):
        c = s.n("ShaderNodeTexCoord"); m = s.n("ShaderNodeMapping"); m.inputs["Scale"].default_value = (scale,) * 3; m.inputs["Rotation"].default_value = rot
        s.l(c.outputs[kind], m.inputs[0]); return m.outputs[0]
    def tex(s, p, co, nc=False):
        x = s.n("ShaderNodeTexImage", image=img(p, nc), projection="BOX", projection_blend=.25); s.l(co, x.inputs[0]); return x.outputs[0]
    def noise(s, co, sc, det=6, lo=.4, hi=.6):
        x = s.n("ShaderNodeTexNoise"); x.inputs["Scale"].default_value = sc; x.inputs["Detail"].default_value = det; s.l(co, x.inputs["Vector"])
        return s.ramp(x.outputs[0], lo, hi)
    def ramp(s, a, lo, hi, x0=0., x1=1.):
        r = s.n("ShaderNodeMapRange", clamp=True, interpolation_type="SMOOTHSTEP"); s.l(a, r.inputs[0])
        for i, v in zip((1, 2, 3, 4), (lo, hi, x0, x1)): r.inputs[i].default_value = v
        return r.outputs[0]
    def math(s, op, a, b):
        x = s.n("ShaderNodeMath", operation=op)
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)): x.inputs[i].default_value = v
            else: s.l(v, x.inputs[i])
        return x.outputs[0]
    def mix(s, f, a, b, mode="MIX"):
        x = s.n("ShaderNodeMix", data_type="RGBA", blend_type=mode)
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, (int, float)): x.inputs[i].default_value = v
            elif isinstance(v, tuple): x.inputs[i].default_value = (*v, 1)
            else: s.l(v, x.inputs[i])
        return x.outputs[2]
    def edge(s, r, lo=.02, hi=.18):
        """1 on outside corners, where hands rub"""
        b = s.n("ShaderNodeBevel", samples=6); b.inputs[0].default_value = r; g = s.n("ShaderNodeNewGeometry")
        d = s.n("ShaderNodeVectorMath", operation="DOT_PRODUCT"); s.l(b.outputs[0], d.inputs[0]); s.l(g.outputs["Normal"], d.inputs[1])
        return s.ramp(s.math("SUBTRACT", 1, d.outputs["Value"]), lo, hi)
    def hollow(s, dist, lo=.45, hi=.95):
        """1 in corners and seams, where dirt stays"""
        a = s.n("ShaderNodeAmbientOcclusion", samples=8); a.inputs["Distance"].default_value = dist
        return s.ramp(a.outputs["AO"], lo, hi, 1, 0)
    def bump(s, h, st, d=.0004, nrm=None):
        x = s.n("ShaderNodeBump"); x.inputs["Strength"].default_value = st; x.inputs["Distance"].default_value = d; s.l(h, x.inputs["Height"])
        if nrm: s.l(nrm, x.inputs["Normal"])
        return x.outputs[0]
    def set(s, **k):
        for a, v in k.items():
            i = s.b.inputs[a.replace("_", " ")]
            if isinstance(v, (int, float)): i.default_value = v
            elif isinstance(v, tuple): i.default_value = (*v, 1) if len(v) == 3 and i.type == "RGBA" else v
            else: s.l(v, i)
        return s.m

def metal(n, clean, dull, rough, rust=None, dirt=.0035, spot=(.5, .68), smear=.35):
    m = M(n); co = m.co(6)
    f = m.tex(A + "ambientcg-materials-more-3/Fingerprints003/1K-JPG/Fingerprints003_1K-JPG_Color.jpg", m.co(11, (.4, .2, .7)), True)
    sc = m.tex(A + "ambientcg-materials-metal/Metal008/1K-JPG/Metal008_1K-JPG_Roughness.jpg", m.co(7), True)
    patch = m.noise(m.co(1), 55, 8, *spot); hol = m.hollow(dirt)
    age = m.math("MINIMUM", m.math("ADD", m.math("MULTIPLY", patch, .55), m.math("MULTIPLY", hol, .95)), 1)
    c = m.mix(age, clean, dull)
    if rust: c = m.mix(m.math("MULTIPLY", m.noise(m.co(1), 120, 9, .56, .68), .8), c, rust)
    r = m.math("ADD", m.math("ADD", m.math("MULTIPLY", sc, .22), rough - .08), m.math("ADD", m.math("MULTIPLY", f, smear * .3), m.math("MULTIPLY", age, .28)))
    return m.set(Base_Color=c, Metallic=1., Roughness=r, Normal=m.bump(sc, .12, .0002))
BRASS = metal("brass, handled", (.86, .60, .25), (.24, .13, .05), .17)
GONG = metal("brass gong", (.88, .64, .29), (.36, .20, .075), .20, spot=(.46, .74), dirt=.010, smear=.6)
STEEL = metal("steel", (.56, .55, .53), (.16, .14, .12), .27)
IRON = metal("soft iron", (.25, .24, .235), (.07, .05, .04), .42, rust=(.17, .06, .022))
COPPER = metal("copper", (.90, .46, .28), (.30, .12, .06), .22)

m = M("mahogany board"); R3 = A + "polyhaven-textures-wood-3/rosewood_veneer1/2k/rosewood_veneer1_"
co = m.co(2.1, (0, 0, math.pi / 2)); col = m.tex(R3 + "diff_2k.jpg", co); rg = m.tex(R3 + "rough_2k.jpg", co, True)
ed = m.math("MULTIPLY", m.edge(.0028), m.noise(m.co(1), 70, 7, .38, .62)); hol = m.hollow(.012, .35, .9)
scr = m.tex(A + "ambientcg-materials-surface-imperfections/SurfaceImperfections003/1K-JPG/SurfaceImperfections003_1K-JPG_Color.jpg", m.co(5), True)
c = m.mix(1., col, (.62, .47, .40), "MULTIPLY"); c = m.mix(m.math("MULTIPLY", ed, .75), c, (.33, .17, .085)); c = m.mix(m.math("MULTIPLY", hol, .8), c, (.018, .010, .007))
r = m.math("ADD", m.math("MULTIPLY", rg, .35), m.math("ADD", .14, m.math("ADD", m.math("MULTIPLY", ed, .35), m.math("ADD", m.math("MULTIPLY", hol, .3), m.math("MULTIPLY", scr, .22)))))
BOARD = m.set(Base_Color=c, Roughness=r, Normal=m.bump(rg, .25, .0003), Coat_Weight=.35, Coat_Roughness=.18)

def wire(n, a, b, sc):
    m = M(n); w = m.n("ShaderNodeTexWave", wave_type="BANDS", bands_direction="DIAGONAL"); w.inputs["Scale"].default_value = sc; m.l(m.co(1), w.inputs[0])
    c = m.mix(w.outputs[1], a, b); c = m.mix(m.math("MULTIPLY", m.noise(m.co(1), 60, 6, .42, .68), .55), c, (.10, .075, .04))
    return m.set(Base_Color=c, Roughness=.78, Sheen_Weight=.3, Normal=m.bump(w.outputs[1], .5, .0002))
SILK = wire("green silk winding", (.012, .085, .050), (.035, .16, .095), 420); COTTON = wire("cotton lead", (.02, .10, .06), (.05, .19, .11), 700)
m = M("ebonite"); EBON = m.set(Base_Color=m.mix(m.edge(.0012), (.012, .011, .011), (.07, .055, .045)), Roughness=m.ramp(m.tex(A + "ambientcg-materials-surface-imperfections/SurfaceImperfections003/1K-JPG/SurfaceImperfections003_1K-JPG_Color.jpg", m.co(8), True), 0, 1, .28, .6))

m = M("bench top"); W = A + "polyhaven-textures-wood-4/wood_table_worn/2k/wood_table_worn_"
def uvtex(m, p, nc=False, sc=1.0):
    u = m.n("ShaderNodeUVMap"); mp = m.n("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (sc, sc, sc); m.l(u.outputs[0], mp.inputs[0]); x = m.n("ShaderNodeTexImage", image=img(p, nc)); m.l(mp.outputs[0], x.inputs[0]); return x.outputs[0]
oil = m.noise(m.co(1), 7, 7, .52, .70); c = uvtex(m, W + "diff_2k.jpg"); c = m.mix(m.math("MULTIPLY", oil, .72), c, m.mix(1., c, (.22, .17, .13), "MULTIPLY"))
nm = m.n("ShaderNodeNormalMap"); nm.inputs[0].default_value = 1.1; m.l(uvtex(m, W + "nor_gl_2k.jpg", True), nm.inputs[1])
BENCH = m.set(Base_Color=m.mix(1., c, (.50, .46, .42), "MULTIPLY"), Roughness=m.math("SUBTRACT", uvtex(m, W + "rough_2k.jpg", True), m.math("MULTIPLY", oil, .28)), Normal=nm.outputs[0])
m = M("leather mat"); L = A + "polyhaven-textures-textiles-and-leather/brown_leather/2k/brown_leather_"
import glob
lf = {k: [g for g in glob.glob(L + "*") if k in g][0] for k in ("nor_gl", "rough")}; lc = [g for g in glob.glob(L + "*") if "diff" in g or "albedo" in g or "col" in g][0]
nm = m.n("ShaderNodeNormalMap"); nm.inputs[0].default_value = 1.; m.l(uvtex(m, lf["nor_gl"], True, 1.6), nm.inputs[1]); w = m.noise(m.co(1), 11, 8, .45, .68)
c = m.mix(1., uvtex(m, lc, False, 1.6), (.17, .165, .17), "MULTIPLY"); c = m.mix(m.math("MULTIPLY", w, .6), c, (.009, .008, .008)); c = m.mix(m.math("MULTIPLY", m.edge(.0025), .7), c, (.17, .095, .05))
LEATHER = m.set(Base_Color=c, Roughness=m.ramp(w, 0, 1, .62, .36), Normal=nm.outputs[0])

# ---------- shapes
def add(n, me, mt, loc=(0, 0, 0), rot=None, par=ROOT, smooth=True):
    o = bpy.data.objects.new(n, me); o.location = loc
    if rot: o.rotation_euler = rot
    me.materials.append(mt); S.collection.objects.link(o); o.parent = par
    if smooth:
        for p in me.polygons: p.use_smooth = True
        me.update(); me.set_sharp_from_angle(angle=math.radians(38))
    return o
def done(bm, n):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if all(e.is_manifold for e in bm.edges) and bm.calc_volume(signed=True) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    me = bpy.data.meshes.new(n); bm.to_mesh(me); bm.free(); return me
def lathe(n, prof, mt, loc=(0, 0, 0), axis="Z", seg=96, knurl=None, par=ROOT):
    bm = bmesh.new(); R = []
    for r, z in prof:
        ring = []
        for i in range(seg):
            q = r * (1 - knurl[2] * (i % 2)) if knurl and knurl[0] <= z <= knurl[1] else r
            ring.append(bm.verts.new((q * math.cos(2 * math.pi * i / seg), q * math.sin(2 * math.pi * i / seg), z)))
        R.append(ring)
    for a, b in zip(R, R[1:]):
        for i in range(seg): bm.faces.new((a[i], a[(i + 1) % seg], b[(i + 1) % seg], b[i]))
    bm.faces.new(R[0][::-1]); bm.faces.new(R[-1])
    return add(n, done(bm, n), mt, loc, {"Z": None, "X": (0, math.pi / 2, 0), "Y": (-math.pi / 2, 0, 0)}[axis], par)
def box(n, size, loc, mt, bev=.0006, rot=None, par=ROOT, seg=3):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bev, segments=seg, affect="EDGES", profile=.5)
    return add(n, done(bm, n), mt, loc, rot, par)
def slab(n, pts, z0, z1, mt, bev, par=ROOT, seg=4):
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((x, y, z0)) for x, y in pts]); e = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, 0, z1 - z0), verts=[v for v in e["geom"] if isinstance(v, bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    rim = [d for d in bm.edges if len(d.link_faces) == 2 and abs(d.verts[0].co.z - d.verts[1].co.z) < 1e-6]
    bmesh.ops.bevel(bm, geom=rim, offset=bev, segments=seg, affect="EDGES", profile=.5)
    return add(n, done(bm, n), mt, par=par)
def tube(n, pts, r, mt, par=ROOT, res=4, cyc=False, radii=None):
    c = bpy.data.curves.new(n, "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = res; c.use_fill_caps = True
    s = c.splines.new("POLY"); s.points.add(len(pts) - 1)
    for i, p in enumerate(pts): s.points[i].co = (*p, 1); s.points[i].radius = radii[i] if radii else 1
    s.use_cyclic_u = cyc; s.use_smooth = True
    o = bpy.data.objects.new(n, c); c.materials.append(mt); S.collection.objects.link(o); o.parent = par; return o
def spline(pts, n=40):
    q = [pts[0]] + pts + [pts[-1]]; out = []
    for i in range(1, len(q) - 2):
        a, b, c, d = q[i - 1:i + 3]
        for k in range(n):
            t = k / n; out.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return out + [pts[-1]]
def pigtail(n, pts, r=.0042, pitch=.0068, bare=(1, 1), mt=COTTON, w=.00085):
    """lead wound round a pencil, as in the engraving"""
    path = spline([Vector(p) for p in pts], 60); L = [0]
    for a, b in zip(path, path[1:]): L.append(L[-1] + (b - a).length)
    tot = L[-1]; out = []; N = int(tot / pitch * 26); j = 0; up = Vector((0, 0, 1))
    for i in range(N + 1):
        d = tot * i / N
        while j < len(L) - 2 and L[j + 1] < d: j += 1
        f = (d - L[j]) / max(L[j + 1] - L[j], 1e-9); c = path[j].lerp(path[j + 1], f); t = (path[min(j + 1, len(path) - 1)] - path[max(j - 1, 0)]).normalized()
        sd = t.cross(up).normalized(); nn = sd.cross(t); g = 2 * math.pi * d / pitch; e = min(1, d / .012, (tot - d) / .012); e = max(e, 0); e = e * e * (3 - 2 * e)
        q = r * e * (1 + .12 * math.sin(d * 310)); out.append(c + sd * q * math.cos(g) + nn * q * math.sin(g) + up * (r * e * .25))
    tube(n, out, w, mt); return out
SCREW = None
def screw(loc, par=ROOT, s=1., rot=0., tilt=None, mt=BRASS, shank=False):
    global SCREW
    key = ("screw_long" if shank else "screw") + mt.name
    me = bpy.data.meshes.get(key)
    if not me:
        prof = [(.0042, 0), (.0042, .0004), (.0040, .0010), (.0034, .0017), (.0024, .0022), (.0008, .0025)]
        if shank:
            th = [(.0004, -.021)]
            for i in range(11): z = -.0195 + i * .00115; w = min(1, .35 + i * .16); th += [(.0011 * w, z), (.00185 * w, z + .00045), (.00185 * w, z + .0006)]
            prof = th + [(.0019, -.0062), (.0019, -.0002), (.0042, 0)] + prof[1:]
        o = lathe(key, prof, mt, seg=48); c = box("cut", (.012, .0009, .0022), (0, 0, .0023), mt, .00005)
        b = o.modifiers.new("b", "BOOLEAN"); b.object = c; b.operation = "DIFFERENCE"; b.solver = "EXACT"; bv = o.modifiers.new("v", "BEVEL"); bv.width = .00012; bv.segments = 2; bv.limit_method = "ANGLE"
        bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.name = key
        for x in (o, c): bpy.data.objects.remove(x)
        for p in me.polygons: p.use_smooth = True
        me.set_sharp_from_angle(angle=math.radians(38))
    o = bpy.data.objects.new("screw", me); o.location = loc; o.rotation_euler = tilt or (0, 0, rot); o.scale = (s,) * 3; S.collection.objects.link(o); o.parent = par; return o

# ---------- the bell, from the engraving
pts = [(18, 298), (517, 298), (517, 818)]
pts += [(517 - 92 * math.sin(t), 818 + 130 * (1 - math.cos(t))) for t in [math.pi / 2 * i / 12 for i in range(1, 13)]]
pts += [(258 + 167 * math.cos(t), 965 + 167 * math.sin(t)) for t in [math.pi * i / 40 for i in range(0, 41)]]
pts += [(91 - 73 * (1 - math.cos(t)), 948 - 130 * (1 - (1 - math.sin(t)))) for t in [math.pi / 2 * i / 12 for i in range(1, 13)]] + [(18, 818)]
clean = []
for p in pts:
    if not clean or math.dist(p, clean[-1]) > 2: clean.append(p)
if math.dist(clean[0], clean[-1]) < 2: clean.pop()
slab("board", [tuple(P(*p)[:2]) for p in clean], 0, TOP, BOARD, .0035, seg=5)
AX = .023  # height of coil axis and hammer above the board
# gong: spun brass, 1.6 mm wall, rolled lip, on a turned pillar
R, H, w = .0552, .036, .0016; q = [math.pi / 2 * i / 40 for i in range(41)]
sh = lambda t, d: ((R - d) * math.sin(t) ** .92, (H - d) * (math.cos(t) ** .8))
outer = [(max(sh(t, 0)[0], .0035), sh(t, 0)[1]) for t in q]; inner = [(max(sh(t, w)[0], .0035), sh(t, w)[1]) for t in q]
lathe("gong", outer + [(R + .0011, -.0006), (R + .0014, -.0018), (R + .0006, -.0028), (R - .0012, -.0026), (R - w, -.001)] + inner[::-1], GONG, P(258, 952, AX - .002), seg=160)
lathe("gong pillar", [(.011, 0), (.011, .002), (.0065, .004), (.005, .012), (.005, AX + H - .005), (.007, AX + H - .0042), (.007, AX + H - .0036)], BRASS, P(258, 952), seg=64)
lathe("gong washer", [(.0088, 0), (.009, .0006), (.0086, .0014), (.003, .0015)], BRASS, P(258, 952, AX + H - .0024), seg=64)
lathe("gong nut", [(.0055, 0), (.0066, .0006), (.0066, .0040), (.0058, .0052), (.0038, .0062), (.0032, .0066), (.0032, .0082), (.0022, .0088)], BRASS, P(258, 952, AX + H - .0010), seg=72, knurl=(.0006, .0041, .05))
# electromagnet: two silk-wound coils on a bent iron yoke
for y in (523, 634):
    z = AX; x0, x1 = 172, 322; L = (x1 - x0) * K; r = .0150
    c = lambda px: Vector((P(px, y).x, P(px, y).y, TOP + z))
    for e in (x0, x1 - 17): lathe("bobbin end", [(.0178, 0), (.0184, .0005), (.0184, .0058), (.0178, .0064)], EBON, c(e), "X", 72)
    n = 44; a = .0064; b = L - .0064; prof = [(r - .002, a)]
    for i in range(n):
        for k in range(5):
            t = math.pi * (k + .5) / 5; u = (b - a) / n; prof.append((r - .0004 + u * .5 * math.sin(t) + .00018 * math.sin(i * 2.3), a + u * (i + .5 - .5 * math.cos(t))))
    lathe("winding", prof + [(r - .002, b)], SILK, c(x0), "X", 64)
    lathe("core", [(.0056, 0), (.0060, .0004), (.0060, .0066), (.0055, .0070)], IRON, c(x1 - 1), "X", 48)
yoke = [Vector((P(172 - 56 * math.sin(t), 578.5 - 55.5 * math.cos(t)).x, P(172 - 56 * math.sin(t), 578.5 - 55.5 * math.cos(t)).y, TOP + AX)) for t in [math.pi * i / 40 for i in range(41)]]
tube("yoke", [Vector((P(182, 523).x, P(182, 523).y, TOP + AX))] + yoke + [Vector((P(182, 634).x, P(182, 634).y, TOP + AX))], .0062, IRON, res=10)
for x in (190, 300): box("magnet clamp", (.007, .064, .0022), P(x, 578, .0035), BRASS)
box("magnet bar", (.0085, .020, AX - .002), P(228, 578, (AX - .002) / 2), BRASS, .0008); box("magnet strap", (.016, .030, .0024), P(228, 578, AX - .001), BRASS, .0008); screw(P(228, 578, AX + .0002), rot=.5)
# armature on its spring, hammer, contact screw
box("spring block", (.0085, .0245, .026), P(345, 426, .013), BRASS, .0008)
for yy in (411, 441): screw(Vector((P(357, yy).x - .0006, P(357, yy).y, TOP + .019)), s=.72, tilt=(random.uniform(0, 3), math.pi / 2, 0), mt=STEEL)
box("armature spring", (.0007, .034, .010), P(351, 478, AX - .003), STEEL, .0002)
box("armature", (.0052, .0610, .0125), P(350.5, 569, AX), IRON, .0009)
for yy in (512, 628): screw(Vector((P(357, yy).x - .0002, P(357, yy).y, TOP + AX)), s=.55, tilt=(1.1, math.pi / 2, 0), mt=STEEL)
sp = spline([Vector((P(x, y).x, P(x, y).y, TOP + AX)) for x, y in ((361, 520), (366, 548), (381, 580), (388, 617))], 12)
bm = bmesh.new(); pr = None
for p in sp:
    a, b = bm.verts.new(p + Vector((0, 0, -.0042))), bm.verts.new(p + Vector((0, 0, .0042)))
    if pr: bm.faces.new((pr[0], a, b, pr[1]))
    pr = (a, b)
me = bpy.data.meshes.new("contact spring"); bm.to_mesh(me); bm.free(); o = add("contact spring", me, BRASS); o.modifiers.new("s", "SOLIDIFY").thickness = .0005
ham = spline([Vector((P(x, y).x, P(x, y).y, TOP + AX)) for x, y in ((350, 640), (354, 690), (378, 760), (412, 830), (440, 890), (448, 915))], 14); tube("hammer rod", ham, .00145, STEEL, res=6)
bb = [(.0085 * math.sin(t), -.0085 * math.cos(t)) for t in [math.pi * (i + .2) / 30.4 for i in range(31)]]; lathe("hammer", [(max(r, .0005), z) for r, z in bb], BRASS, Vector((P(449, 921).x, P(449, 921).y, TOP + AX)), seg=64)
box("contact pillar", (.0095, .0095, .030), P(433, 600, .015), BRASS, .0009)
lathe("contact screw", [(.0016, 0), (.0022, .001)] + [(.0022 + .0003 * (i % 2), .0016 + i * .00045) for i in range(36)] + [(.0022, .019), (.0062, .0192), (.0066, .0198), (.0066, .0242), (.006, .025)], BRASS, Vector((P(396, 600).x, P(396, 600).y, TOP + AX)), "X", 72, knurl=(.0196, .0244, .07))
# binding posts
for x, y in ((85, 355), (421, 354)):
    lathe("post foot", [(.0100, 0), (.0104, .0004), (.0104, .0018), (.0094, .0026), (.0045, .003), (.0042, .0046)], BRASS, P(x, y), seg=72)
    lathe("post stem", [(.0026, 0), (.0026, .019), (.0018, .0198)], BRASS, P(x, y), seg=40)
    lathe("thumb nut", [(.0060, 0), (.0066, .0004), (.0066, .0012), (.0086, .0018), (.0088, .0022), (.0088, .0070), (.0082, .0076), (.0050, .0080), (.0042, .0092)], BRASS, P(x, y, .0072 if x > 300 else .0098), seg=84, knurl=(.0019, .0072, .06))
Z = .0058
# the fault: this lead has come off its post
loose = pigtail("lead, loose", [P(292, 690, .012), P(262, 712, Z), P(190, 722, Z), P(112, 700, Z), P(72, 640, Z), P(66, 560, Z), P(60, 490, Z + .001), P(40, 445, .012), P(20, 428, .021)])
tube("lead into winding", spline([loose[0], P(295, 676, .0125), P(301, 652, .0135)], 8), .00085, COTTON)
tube("bare end", [loose[-1], loose[-1] + Vector((-.003, .002, .003)), loose[-1] + Vector((-.0065, .0012, .0045)), loose[-1] + Vector((-.009, -.0022, .0044))], .00045, COPPER)
pigtail("lead, magnet to spring", [P(292, 498, .016), P(290, 455, Z), P(294, 410, Z), P(312, 378, Z), P(334, 383, .010), P(341, 400, .020)])
pigtail("lead, contact to post", [P(426, 372, .0055), P(446, 392, Z), P(464, 440, Z), P(467, 500, Z), P(458, 552, Z), P(440, 584, .006)])
for i, (x, y) in enumerate(((42, 322), (493, 322), (42, 790), (493, 790))):
    if i != 2: screw(P(x, y, -.0002), rot=random.uniform(0, 3.1), s=1.1)
    else: lathe("empty hole", [(.0021, 0), (.0021, .0002)], EBON, P(x, y, .00002), seg=32)

ROOT.rotation_euler = (0, 0, math.radians(-31)); ROOT.location = (-.005, .0, .0032)
# ---------- bench
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=2, y_segments=2, size=1); me = bpy.data.meshes.new("bench"); bm.to_mesh(me); bm.free()
uv = me.uv_layers.new(name="UVMap")
for l in me.loops: v = me.vertices[l.vertex_index].co; uv.data[l.index].uv = (v.x / 1.15 + .31, v.y / 1.15 + .42)
add("bench", me, BENCH, par=None, smooth=False)
rr = lambda w, h, r: [(sx * (w - r) + r * math.cos(t), sy * (h - r) + r * math.sin(t)) for sx, sy, a in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for t in [math.radians(a + 90 * i / 8) for i in range(9)]]
mat_ = slab("leather mat", rr(.215, .175, .012), .0002, .0031, LEATHER, .0009, par=None, seg=3); me = mat_.data; uv = me.uv_layers.new(name="UVMap")
for l in me.loops: v = me.vertices[l.vertex_index].co; uv.data[l.index].uv = (v.x / .5, v.y / .5)
mat_.location = (.005, .045, 0); mat_.rotation_euler = (0, 0, math.radians(-8))

# ---------- scanned props (Poly Haven, CC0)
def prop(folder, n, loc, rot=(0, 0, 0), want=None):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f"{A}{folder}/{n}/2k/{n}_2k.gltf"); new = [o for o in bpy.data.objects if o not in before]
    bpy.context.view_layer.update(); V = [o.matrix_world @ Vector(c) for o in new if o.type == "MESH" for c in o.bound_box]
    lo = Vector(map(min, *V)); hi = Vector(map(max, *V)); print("PROP", n, [round(x, 3) for x in hi - lo], [o.name for o in new])
    e = bpy.data.objects.new(n, None); S.collection.objects.link(e); cen = Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, (lo.z + hi.z) / 2))
    for o in new:
        if not o.parent: o.matrix_world = Matrix.Translation(-cen) @ o.matrix_world; o.parent = e
    e.rotation_euler = [math.radians(a) for a in rot]; e.location = (0, 0, 0); bpy.context.view_layer.update()
    low = min((o.matrix_world @ v.co).z for o in new if o.type == "MESH" for v in o.data.vertices); e.location = (loc[0], loc[1], loc[2] - low); return e, new
exec(open(HERE + "stage.py").read())
