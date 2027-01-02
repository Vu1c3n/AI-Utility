# Render on the owner's PC
The agent's cloud computer has no graphics card. The owner's PC has an RTX 3070 Ti and Blender 5.3.1. Tail Lamp's light took 649 s in the cloud and 61 s on the PC with about half the grain.

## How it works
- The PC folder is `3D Objects\Claude Render` in the owner's user folder. It holds render_worker.py and Start render worker.bat from here, plus jobs/ and done/.
- The owner (or an agent with approved computer use) double-clicks the .bat. Closing its window stops it. It does not start with Windows.
- It can only bake light and render pictures. A job is data; nothing in it runs as code and it cannot name files outside the folder. Keep it that way.

## Steps for an agent
1. Ask for access to that folder with the remote-devices tools. Read status.json: `state`, `blender`, `gpu`, `time`. `time` changes only when work happens, so an old time does not prove that it stopped.
2. Export the scene as .glb and write the job (below). Textures at 256 px are enough when only baking light.
3. Copy the .glb to jobs/ first, then NAME.json. Use a new NAME each time. The worker starts when the .glb size equals `scene_bytes`. Files over 25 MB need a file_uuid from the send-file tool.
4. Wait for done/NAME/result.json. `ok: false` comes with the error. If the job file stays in jobs/, the worker is not running: ask the owner to start it.
5. Copy the results back, look at them, and compare with a draft before using them.

## Job
```
{"scene": "room.glb", "scene_bytes": 6675188,
 "states": {"lamp": {"lights": [{"type": "SPOT", "loc": [1,-1,2.2], "rot": [0,0,0], "energy": 210, "color": [1,0.74,0.46], "size": 0.05, "cone": 150, "blend": 0.5}],
                     "sky": [0,0,0], "sky_strength": 0, "glow": {"bulb": 30}}},
 "bakes": [{"object": "near", "state": "lamp", "out": "lm_near_lamp", "size": 2048, "samples": 768}],
 "pictures": [{"state": "lamp", "out": "view", "size": [1920,1080], "samples": 256, "fov": 50, "loc": [0,-1.4,1.6], "rot": [80,0,0]}]}
```
Meters, degrees, Blender axes (z up). Bakes go to the last UV set and come back as light without surface color, .exr. `glow` is emission strength by material name. Lights are POINT, SPOT, SUN or AREA. Also allowed: `bounces`, `clamp_indirect`, `margin`, `view`, `"device": "CPU"`.

Working example: `job` mode in examples/tail-lamp/blender/light.py (add `draft` for a small quick one) and from_pc.py.

## What it does not speed up
Browser games filmed frame by frame (test/trailer.mjs) are drawn by the browser, not by Blender.

## Blender MCP
Connected and tested 2027-01-01: the official Blender Lab add-on 1.0.3 with the Blender connector in the Claude desktop app. Tools are named `mcp__remote-devices__Blender__*`. Blender must be open on the PC.

- Use it to build and look at models live, and for quick stills: a 1280x800 test at 256 samples took 6 s. Use the worker for bakes and long jobs, since a long render freezes the open window.
- It runs any code with no guard. Look first (`get_objects_summary`, `bpy.data.is_dirty`), work in a new scene or a copy, and never delete, overwrite or save the owner's file unless asked.
- The graphics card is off by default here. Set `compute_device_type = 'OPTIX'` in the Cycles preferences for the render, then put the old value back.
- Pictures saved under `3D Objects\Claude Render\done` can be copied back and checked.
- To hand over a big scene: build it in the cloud with the same Blender version, pack the textures into the .blend, copy it to the folder, then load only its scene with `bpy.data.libraries.load`. The owner's open work stays as it was.
- For a render over about 50 s, start it with `render('INVOKE_DEFAULT', write_still=True)` from a timer and check `bpy.app.is_job_running('RENDER')`, or the call times out. Put the graphics card setting back afterwards.
