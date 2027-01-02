# props, light, camera, render. Runs inside build.py
mode = sys.argv[1] if len(sys.argv) > 1 else "preview"
TE = "polyhaven-models-tools-and-equipment"; AP = "polyhaven-models-apparel-and-personal-items"; CO = "polyhaven-models-containers-and-storage"
prop(TE, "flathead_screwdriver", (-.155, -.035, .0031), (90, 0, 62))
prop(CO, "small_oil_can_01", (-.215, .265, 0), (0, 0, -35))
prop(AP, "vintage_pocket_watch", (.158, -.058, .0031), (-90, 0, 28))
# the screw that came out of the board, and its washer
screw((-.088, -.088, .0073), par=None, s=1.1, tilt=(math.radians(97), .15, 2.2), shank=True)
# light: one warm bench lamp up left, the cool workshop behind
w = bpy.data.worlds.new("workshop"); S.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes["Background"]
e = nt.nodes.new("ShaderNodeTexEnvironment"); e.image = bpy.data.images.load(A + "polyhaven-hdris-interiors-2/vintage_measuring_lab/vintage_measuring_lab_2k.hdr")
c = nt.nodes.new("ShaderNodeTexCoord"); mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Rotation"].default_value = (0, 0, math.radians(200)); nt.links.new(c.outputs["Generated"], mp.inputs[0]); nt.links.new(mp.outputs[0], e.inputs[0])
h = nt.nodes.new("ShaderNodeMix"); h.data_type = "RGBA"; h.blend_type = "MULTIPLY"; h.inputs[0].default_value = 1; h.inputs[7].default_value = (.62, .74, 1.0, 1); hs = nt.nodes.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = .45; nt.links.new(e.outputs[0], hs.inputs["Color"]); nt.links.new(hs.outputs[0], h.inputs[6]); nt.links.new(h.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = .19
def light(n, kind, loc, to, en, col, size, **k):
    l = bpy.data.lights.new(n, kind); l.energy = en; l.color = col
    if kind == "AREA": l.shape = "DISK"; l.size = size
    else: l.shadow_soft_size = size
    for a, v in k.items(): setattr(l, a, v)
    o = bpy.data.objects.new(n, l); o.location = loc; o.rotation_euler = (Vector(to) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); S.collection.objects.link(o); return o
light("bench lamp", "AREA", (-.34, .16, .50), (.0, .03, .02), 9.5, (1, .71, .42), .11)
light("window", "AREA", (.9, .75, .7), (0, .05, 0), 5, (.55, .73, 1), .5)
light("ceiling bounce", "AREA", (.10, .25, .95), (0, .04, 0), 2.6, (1, .86, .70), .7)
cam = bpy.data.cameras.new("camera"); cam.lens = 56; cam.sensor_width = 36; cam.dof.use_dof = True; cam.dof.aperture_fstop = 6.3
co = bpy.data.objects.new("camera", cam); S.collection.objects.link(co); S.camera = co
co.location = (.07, -.56, .42); tgt = Vector((.018, .060, .008)); co.rotation_euler = (tgt - co.location).to_track_quat("-Z", "Y").to_euler()
f = bpy.data.objects.new("focus", None); f.location = (.0, .025, .035); S.collection.objects.link(f); cam.dof.focus_object = f
S.render.engine = "CYCLES"; S.cycles.use_denoising = True; S.cycles.max_bounces = 10; S.cycles.sample_clamp_indirect = 6
S.view_settings.view_transform = "AgX"; S.view_settings.look = "AgX - Medium High Contrast"; S.render.image_settings.file_format = "PNG"
S.render.resolution_x, S.render.resolution_y = (1120, 700) if mode == "preview" else (2560, 1600)
S.cycles.samples = 40 if mode == "preview" else 384
bad = []
for o in S.objects:
    if o.type == "MESH" and not o.library and len(o.data.polygons) < 60000:
        bm = bmesh.new(); bm.from_mesh(o.data)
        if bm.edges and all(x.is_manifold for x in bm.edges) and bm.calc_volume(signed=True) < 0: bad.append(o.name)
        bm.free()
print("INSIDE OUT", bad)
os.makedirs(HERE + "out", exist_ok=True); OUTB = HERE + "out/repair-bench.blend"
if mode == "preview":
    S.render.filepath = HERE + "out/preview.png"; bpy.ops.render.render(write_still=True)
else:
    bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=OUTB, compress=True); print("SAVED", os.path.getsize(OUTB) / 1e6)
