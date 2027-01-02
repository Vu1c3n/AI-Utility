"""Renders jobs on the owner's PC. Runs inside Blender 3.5 or newer, started by "Start render worker.bat".

It watches the jobs folder for NAME.json plus a .glb scene, renders on the graphics card, and puts the results in done/NAME.
It can only bake light and render pictures. A job is data: nothing in it is run as code, and it cannot name files outside this folder.
"""

import json
import math
import os
import re
import sys
import time
import traceback

import bpy

ROOT = os.path.dirname(os.path.abspath(__file__))
JOBS, DONE = os.path.join(ROOT, "jobs"), os.path.join(ROOT, "done")
SAFE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]{0,60}$")
SAFE_GLB = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]{0,60}\.glb$")
GPU = {"kind": "CPU", "names": []}


def status(**k):
    data = dict(time=time.strftime("%Y-%m-%d %H:%M:%S"), blender=bpy.app.version_string, gpu=GPU, **k)
    tmp = os.path.join(ROOT, "status.tmp")
    with open(tmp, "w") as f:
        json.dump(data, f, indent=1)
    os.replace(tmp, os.path.join(ROOT, "status.json"))


def find_gpu():
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
        except Exception:
            continue
        mine = [d for d in prefs.devices if d.type == kind]
        if mine:
            for d in prefs.devices:
                d.use = d.type == kind
            GPU.update(kind=kind, names=[d.name for d in mine])
            return
    GPU.update(kind="CPU", names=[])


def name(s):
    if not SAFE.match(str(s)):
        raise ValueError(f"name not allowed: {s!r}")
    return str(s)


def number(v, low, high):
    v = float(v)
    if not low <= v <= high:
        raise ValueError(f"{v} is outside {low} to {high}")
    return v


def set_up(job):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    find_gpu()
    if not SAFE_GLB.match(str(job["scene"])):
        raise ValueError("scene must be a .glb in the jobs folder")
    bpy.ops.import_scene.gltf(filepath=os.path.join(JOBS, job["scene"]))
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU" if GPU["kind"] == "CPU" or job.get("device") == "CPU" else "GPU"
    s.cycles.max_bounces = int(number(job.get("bounces", 6), 0, 32))
    s.cycles.sample_clamp_indirect = number(job.get("clamp_indirect", 4), 0, 1000)
    s.cycles.use_denoising = True
    if "view" in job:  # falls back where this Blender lacks it (AgX came in 4.0)
        for v in (job["view"], "Filmic"):
            try:
                s.view_settings.view_transform = v
                break
            except TypeError:
                pass
    w = bpy.data.worlds.new("world")
    w.use_nodes = True
    s.world = w
    return s


def light_state(s, st):
    """one lighting setup: lamps, sky and glowing materials"""
    for o in [o for o in s.objects if o.type == "LIGHT" and o.name.startswith("job_")]:
        bpy.data.objects.remove(o)
    for i, d in enumerate(st.get("lights", [])):
        kind = d["type"]
        if kind not in ("POINT", "SPOT", "SUN", "AREA"):
            raise ValueError("unknown light " + str(kind))
        lamp = bpy.data.lights.new(f"job_{i}", kind)
        lamp.energy = float(d["energy"])
        lamp.color = d["color"]
        if kind in ("POINT", "SPOT"):
            lamp.shadow_soft_size = float(d.get("size", 0.05))
        if kind == "AREA":
            lamp.size = float(d.get("size", 1))
        if kind == "SUN":
            lamp.angle = math.radians(float(d.get("angle", 0.5)))
        if kind == "SPOT":
            lamp.spot_size = math.radians(float(d.get("cone", 60)))
            lamp.spot_blend = float(d.get("blend", 0.3))
        o = bpy.data.objects.new(f"job_{i}", lamp)
        o.location = d["loc"]
        o.rotation_euler = [math.radians(a) for a in d.get("rot", (0, 0, 0))]
        s.collection.objects.link(o)
    bg = s.world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = list(st.get("sky", (0, 0, 0))) + [1]
    bg.inputs[1].default_value = float(st.get("sky_strength", 1))
    for mat, v in st.get("glow", {}).items():
        for n in bpy.data.materials[mat].node_tree.nodes:
            if "Emission Strength" in n.inputs:
                n.inputs["Emission Strength"].default_value = float(v)
            elif n.type == "EMISSION":
                n.inputs["Strength"].default_value = float(v)


def bake(s, job, out, say):
    """light only, no surface color, into the last UV set. Saved as EXR."""
    s.render.bake.use_pass_direct = s.render.bake.use_pass_indirect = True
    s.render.bake.use_pass_color = False
    s.render.bake.margin = int(number(job.get("margin", 6), 0, 64))
    for b in job["bakes"]:
        t0 = time.time()
        o = s.objects[b["object"]]
        light_state(s, job["states"][b["state"]])
        s.cycles.samples = int(number(b.get("samples", 64), 1, 16384))
        size = int(number(b["size"], 16, 8192))
        im = bpy.data.images.new("bake", size, size, float_buffer=True, alpha=False)
        im.colorspace_settings.name = "Non-Color"
        nodes = []
        for m in {x.material for x in o.material_slots if x.material}:
            m.use_nodes = True
            t = m.node_tree.nodes.new("ShaderNodeTexImage")
            t.image = im
            m.node_tree.nodes.active = t
            nodes.append((m.node_tree.nodes, t))
        o.data.uv_layers.active_index = len(o.data.uv_layers) - 1
        bpy.ops.object.select_all(action="DESELECT")
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        bpy.ops.object.bake(type="DIFFUSE")
        im.filepath_raw = os.path.join(out, name(b["out"]) + ".exr")
        im.file_format = "OPEN_EXR"
        im.save()
        for ns, t in nodes:
            ns.remove(t)
        bpy.data.images.remove(im)
        say(b["out"], round(time.time() - t0, 1))


def pictures(s, job, out, say):
    """stills from cameras given in the job"""
    for c in job["pictures"]:
        t0 = time.time()
        light_state(s, job["states"][c["state"]])
        s.render.resolution_x, s.render.resolution_y = (int(number(v, 16, 8192)) for v in c["size"])
        s.render.resolution_percentage = 100
        s.cycles.samples = int(number(c.get("samples", 64), 1, 16384))
        cam = bpy.data.cameras.new("cam")
        cam.sensor_fit = "VERTICAL"
        cam.angle = math.radians(number(c.get("fov", 50), 1, 170))
        o = bpy.data.objects.new("cam", cam)
        o.location = c["loc"]
        o.rotation_euler = [math.radians(a) for a in c["rot"]]
        s.collection.objects.link(o)
        s.camera = o
        s.render.image_settings.file_format = "PNG"
        s.render.filepath = os.path.join(out, name(c["out"]) + ".png")
        bpy.ops.render.render(write_still=True)
        say(c["out"], round(time.time() - t0, 1))


def run(path):
    job_name = name(os.path.splitext(os.path.basename(path))[0])
    out = os.path.join(DONE, job_name)
    os.makedirs(out, exist_ok=True)
    times, t0 = {}, time.time()
    result = {"ok": False}

    def say(what, sec):
        times[what] = sec
        print(f"  {what}: {sec} s", flush=True)
        status(state="working", job=job_name, finished=times)

    try:
        with open(path, encoding="utf-8") as f:
            job = json.load(f)
        status(state="working", job=job_name, finished=times)
        print("Job", job_name, flush=True)
        s = set_up(job)
        times["open scene"] = round(time.time() - t0, 1)
        if job.get("bakes"):
            bake(s, job, out, say)
        if job.get("pictures"):
            pictures(s, job, out, say)
        result = {"ok": True}
    except Exception as e:
        traceback.print_exc()
        result = {"ok": False, "error": f"{type(e).__name__}: {e}", "trace": traceback.format_exc()[-1500:]}
    result.update(seconds=times, total=round(time.time() - t0, 1), device=GPU, blender=bpy.app.version_string)
    with open(os.path.join(out, "result.json"), "w") as f:
        json.dump(result, f, indent=1)
    os.replace(path, os.path.join(out, "job.json"))
    print("Done" if result["ok"] else "Failed", job_name, result["total"], "s", flush=True)


def waiting():
    """jobs whose scene file has fully arrived"""
    for f in sorted(os.listdir(JOBS)):
        if not f.endswith(".json"):
            continue
        p = os.path.join(JOBS, f)
        try:
            with open(p, encoding="utf-8") as h:
                j = json.load(h)
            if os.path.getsize(os.path.join(JOBS, os.path.basename(str(j["scene"])))) == j["scene_bytes"]:
                return p
        except (OSError, ValueError, KeyError, TypeError):
            continue  # still being written
    return None


def main():
    os.makedirs(JOBS, exist_ok=True)
    os.makedirs(DONE, exist_ok=True)
    find_gpu()
    print("\nRender worker, Blender", bpy.app.version_string)
    print("Rendering on:", GPU["kind"], ", ".join(GPU["names"]) or "processor")
    print("Waiting for jobs. Close this window to stop.\n", flush=True)
    status(state="waiting")
    while True:
        p = waiting()
        if p:
            run(p)
            status(state="waiting")
        elif "--once" in sys.argv:
            break
        else:
            time.sleep(2)


if __name__ == "__main__":
    main()
