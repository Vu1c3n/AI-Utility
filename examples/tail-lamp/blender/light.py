mode = sys.argv[-1] if sys.argv[-1] in ("preview", "bake", "export", "job") else "preview"
S.render.engine = "CYCLES"
S.cycles.device = "CPU"
S.render.threads_mode = "AUTO"
S.view_settings.view_transform = "AgX"
S.view_settings.look = "AgX - Medium High Contrast"
w = bpy.data.worlds.new("w")
S.world = w
w.use_nodes = True
bg = w.node_tree.nodes["Background"]
LIT = []


def lamp(kind, loc, e, col, size=0.06, rot=None):
    l = bpy.data.lights.new("l", kind)
    l.energy = e
    l.color = col
    if kind == "POINT":
        l.shadow_soft_size = size
    if kind == "SPOT":
        l.spot_size = math.radians(150)
        l.spot_blend = 0.5
        l.shadow_soft_size = size
    o = bpy.data.objects.new("l", l)
    o.location = loc
    S.collection.objects.link(o)
    LIT.append(o)
    return o


def warm(on):
    for o in LIT:
        o.hide_render = not on


WARM = (1, 0.74, 0.46)
for x, y, z in LAMPS:
    lamp("SPOT", (x, y, z - 0.02), 210 if x < 2 else 60, WARM, 0.05)
lamp("POINT", (LAMPS[0][0], LAMPS[0][1], LAMPS[0][2] - 0.1), 30, WARM, 0.12)
lamp("POINT", (-1.98, -0.1, 0.34), 16, (1, 0.34, 0.08), 0.06)


def sky(col, s):
    bg.inputs[0].default_value = col + (1,)
    bg.inputs[1].default_value = s


OUTS = ["outside", "rails", "sleeper", "postTall", "armStop", "armDist", "loco", "coach", "wagon", "van", "taillamp"]
for n in OUTS:
    JO[n].hide_render = True
if mode == "preview":
    sky((0.05, 0.09, 0.17), 0.25)
    cam = bpy.data.cameras.new("c")
    co = bpy.data.objects.new("c", cam)
    S.collection.objects.link(co)
    S.camera = co
    cam.sensor_fit = "VERTICAL"
    cam.angle = math.radians(60)
    for n in ("outside", "rails"):
        JO[n].hide_render = False
    S.render.resolution_x, S.render.resolution_y = 1200, 675
    S.cycles.samples = 40
    S.cycles.use_denoising = True
    for nm, yaw in (("mid", 0), ("right", -62), ("left", 62)):
        co.location = (0, -1.45, 1.64)
        co.rotation_euler = (math.radians(80.5), 0, math.radians(yaw))
        S.render.filepath = f"{HERE}/../shots/pv_{nm}.png"
        bpy.ops.render.render(write_still=True)
    sys.exit()
    # trains on a plain ground
    for o in JO.values():
        o.hide_render = True
    sky((0.7, 0.75, 0.8), 1.0)
    for n, x in (("loco", 0), ("coach", -9.4), ("wagon", -28), ("van", -34.6)):
        JO[n].hide_render = False
        JO[n].location = (x, 0, 0)
    co.location = (-20, -36, 5)
    co.rotation_euler = (math.radians(85), 0, 0)
    cam.angle = math.radians(16)
    S.render.resolution_x, S.render.resolution_y = 1500, 420
    cam.sensor_fit = "AUTO"
    cam.angle = math.radians(60)
    S.render.filepath = f"{HERE}/../shots/pv_train.png"
    bpy.ops.render.render(write_still=True)

if mode in ("bake", "export", "job"):
    # second UV set for baked light, one layout per room half
    for n in (N, F):
        o = JO[n]
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        if "LM" not in o.data.uv_layers:
            o.data.uv_layers.new(name="LM")
        o.data.uv_layers.active = o.data.uv_layers["LM"]
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.0008, area_weight=0, scale_to_bounds=False)
        bpy.ops.object.mode_set(mode="OBJECT")
if mode == "job":
    # hand the bake to a PC with a graphics card (tools/pc-render): scene as .glb, lighting as plain numbers
    J = OUT + "job/"
    os.makedirs(J, exist_ok=True)
    for im in bpy.data.images:  # only the color of bounced light depends on these, so small is enough
        if im.size[0] > 256:
            im.scale(256, 256)
            im.pack()
    bpy.ops.object.select_all(action="DESELECT")
    for n, o in JO.items():
        o.select_set(n not in OUTS)
    bpy.ops.export_scene.gltf(filepath=J + "tail-lamp.glb", use_selection=True, export_apply=False, export_animations=False, export_lights=False)
    lights = []
    for o in LIT:
        d = dict(type=o.data.type, loc=list(o.location), energy=o.data.energy, color=list(o.data.color), size=o.data.shadow_soft_size)
        if o.data.type == "SPOT":
            d.update(cone=150, blend=0.5)
        lights.append(d)
    glow = {m: MATS[m]["emit"] for m in ("fire", "bulb")}
    draft = "draft" in sys.argv
    json.dump(
        dict(
            scene="tail-lamp.glb",
            scene_bytes=os.path.getsize(J + "tail-lamp.glb"),
            states=dict(
                lamp=dict(lights=lights, sky=[0, 0, 0], sky_strength=0, glow=glow),
                sky=dict(lights=[], sky=[0.42, 0.58, 0.85], sky_strength=1, glow={m: 0 for m in glow}),
            ),
            bakes=[
                dict(object=n, state=st, out=f"lm_{n}_{st}", size=(z // 2 if draft else z), samples=(8 if draft else k))
                for n, z in ((N, 2048), (F, 1280))
                for st, k in (("lamp", 768), ("sky", 384))  # a graphics card is fast enough for clean light
            ],
        ),
        open(J + "job.json", "w"),
        indent=1,
    )
    print("JOB WRITTEN", J)
if mode == "bake":
    import numpy as np, time

    S.cycles.use_denoising = True
    S.render.bake.use_pass_direct = True
    S.render.bake.use_pass_indirect = True
    S.render.bake.use_pass_color = False
    S.render.bake.margin = 6
    S.cycles.max_bounces = 6
    S.cycles.sample_clamp_indirect = 4
    for n in (N, F):
        o = JO[n]
        size = 2048 if n == N else 1280
        im = bpy.data.images.new("b" + n, size, size, float_buffer=True, alpha=False)
        im.colorspace_settings.name = "Non-Color"
        for m in o.data.materials:
            t = m.node_tree.nodes.new("ShaderNodeTexImage")
            t.image = im
            t.name = "BAKE"
            m.node_tree.nodes.active = t
            t.select = True
        for st in ("lamp", "sky"):
            t0 = time.time()
            warm(st == "lamp")
            sky((0.42, 0.58, 0.85), 0 if st == "lamp" else 1.0)
            S.cycles.samples = 56 if st == "lamp" else 36
            for mm in ("fire", "bulb"):
                MATS[mm].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = (
                    MATS[mm]["emit"] if st == "lamp" else 0
                )
            bpy.ops.object.select_all(action="DESELECT")
            o.select_set(True)
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.bake(type="DIFFUSE")
            a = np.empty(size * size * 4, dtype=np.float32)
            im.pixels.foreach_get(a)
            np.save(OUT + f"lm_{n}_{st}.npy", a.reshape(size, size, 4)[::-1, :, :3].astype(np.float16))
            print("BAKED", n, st, round(time.time() - t0), "s", flush=True)
        for m in o.data.materials:
            m.node_tree.nodes.remove(m.node_tree.nodes["BAKE"])
if mode in ("bake", "export", "job"):
    JO["lever1"].rotation_euler = (0, 0, 0)
    for k in range(1, 8):
        JO[f"lever{k}"].rotation_euler = (0, 0, 0)
    JO["duster"].rotation_euler = (0, 0, 0)
    for o in JO.values():
        o.hide_render = False
    # every moving part hangs under an empty at its pivot, because web compression rewrites mesh transforms
    for n, o in list(JO.items()):
        if n in (N, F):
            continue
        o.name = n + "_mesh"
        e = bpy.data.objects.new(n, None)
        S.collection.objects.link(e)
        par = o.parent
        pi = o.matrix_parent_inverse.copy()
        loc = o.location.copy()
        o.parent = None
        e.location = loc
        o.location = (0, 0, 0)
        o.parent = e
        o.matrix_parent_inverse = Matrix()
        JO[n + "_e"] = e
    for k in range(1, 8):
        JO[f"catch{k}_e"].parent = JO[f"lever{k}_e"]
    bpy.ops.object.select_all(action="DESELECT")
    for o in JO.values():
        o.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=OUT + "raw.glb",
        use_selection=True,
        export_image_format="NONE",
        export_yup=True,
        export_apply=False,
        export_animations=False,
        export_cameras=False,
        export_lights=False,
    )
    json.dump(
        {
            n: dict(
                lin=[round(x, 4) for x in m["lin"]],
                rough=m["rough"],
                metal=m["metal"],
                tex=m["tex"],
                nrm=m["nrm"],
                rgh=m["rgh"],
                emit=m["emit"],
            )
            for n, m in MATS.items()
        },
        open(OUT + "materials.json", "w"),
    )
    print("EXPORTED")
