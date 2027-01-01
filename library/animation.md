<!-- Built by tools/build_library.py. Edit repos/, prompts/ or skills/, not this file. -->

[Back to the start](../README.md)

# Animation

Skeletons, movement, cloth and motion taken from video. 20 tools. [What the license labels mean](../README.md#what-the-license-labels-mean)

**Jump to:** [Add a skeleton](#add-a-skeleton), [Make it move](#make-it-move), [Clothes and wobble](#clothes-and-wobble), [Hand motions](#hand-motions), [Motion from text](#motion-from-text), [Video to motion and cleanup](#video-to-motion-and-cleanup), [Check any animation](#check-any-animation), [2D characters, animals and reference](#2d-characters-animals-and-reference), [Rigging and lip sync](#rigging-and-lip-sync)


## Add a skeleton

- **[UniRig](https://github.com/VAST-AI-Research/UniRig)** by VAST-AI-Research<br>Automatic rigging. Its page points to a newer one, SkinTokens.<br>Good for: rigging generated characters.<br>**Open** (MIT)

- **[mesh2motion-app](https://github.com/Mesh2Motion/mesh2motion-app)** by Mesh2Motion<br>Import a model, rig it and export animations, much like Mixamo.<br>Good for: walk, run and fight cycles.<br>**Open** (MIT code, CC0 parts)


## Make it move

- **[kimodo](https://github.com/nv-tlabs/kimodo)** by nv-tlabs<br>Motion from a typed description, trained on motion capture.<br>Good for: attacks, emotes, dances.<br>**Open** (Apache code)

- **[HY-Motion-1.0](https://github.com/Tencent-Hunyuan/HY-Motion-1.0)** by Tencent-Hunyuan<br>Text to human motion on a skeleton.<br>Good for: custom character moves.<br>**Check first:** Tencent license. not EU/UK/KR


## Clothes and wobble

- **[robust-weight-transfer](https://github.com/sentfromspacevr/robust-weight-transfer)** by sentfromspacevr<br>One-click weight transfer in Blender.<br>Good for: making clothing follow the body.<br>**Share-alike** (GPL)

- **[blender-jiggle-physics](https://github.com/naelstrof/blender-jiggle-physics)** by naelstrof<br>Jiggle add-on for Blender 4.2 and up.<br>Good for: capes, hair, ropes, tails.<br>**Share-alike** (GPL)


## Hand motions

- **[handcraft](https://github.com/kevintngo/handcraft)** by kevintngo<br>64 hand motions at 60 fps for Blender, glTF and Unreal.<br>Good for: first-person hands, gestures.<br>**Open** (MIT)


## Motion from text

- **[motion-diffusion-model](https://github.com/GuyTevet/motion-diffusion-model)** by GuyTevet<br>Human motion from a written description.<br>Good for: attack and gesture drafts.<br>**Check first:** MIT code; SMPL and datasets have their own terms


## Video to motion and cleanup

- **[GVHMR](https://github.com/zju3dv/GVHMR)** by zju3dv<br>Full-body 3D motion from one video.<br>Good for: attack and emote reference.<br>**Check first:** Custom: not for commercial games; needs SMPL

- **[SmoothNet](https://github.com/cure-lab/SmoothNet)** by cure-lab<br>Smooths jittery pose sequences.<br>Good for: cleaning captured motion.<br>**Check first:** Apache file, but README says non-commercial research; uses SMPL data

- **[momentum](https://github.com/facebookresearch/momentum)** by facebookresearch<br>Human kinematics and optimization library.<br>Good for: posing and constraints.<br>**Open** (MIT)

- **[Keemap-Blender-Rig-ReTargeting-Addon](https://github.com/nkeeline/Keemap-Blender-Rig-ReTargeting-Addon)** by nkeeline<br>Moves animation between rigs in Blender.<br>Good for: reusing clips on your character.<br>**Share-alike** (GPL)

- **[blender-tweenMachine](https://github.com/fabiencollet/blender-tweenMachine)** by fabiencollet<br>Makes in-between poses.<br>Good for: timing keyframes.<br>**Open** (MIT)

- **[wiggle-bones](https://github.com/Hans-xwh/wiggle-bones)** by Hans-xwh<br>Springy bones in Blender.<br>Good for: hair, capes, tails.<br>**Share-alike** (GPL)

- **[aitviewer](https://github.com/eth-ait/aitviewer)** by eth-ait<br>Views and checks 3D motion sequences.<br>Good for: spotting bad frames.<br>**Open** (MIT)


## Check any animation

Scrub frame by frame and play it: no sliding feet or hands, no joint snaps, varied speed, followers lag behind.


## 2D characters, animals and reference

- **[rigby2d](https://github.com/jaisurya-dev-art/rigby2d)** by jaisurya-dev-art<br>2D bone and mesh animation app, desktop or browser, for Godot, Unity, Defold, Cocos and Phaser.<br>Good for: spine alternative.<br>**Open** (MIT or Apache)

- **[animaJS](https://github.com/maxliebscher/animaJS)** by maxliebscher<br>329 animated animals for three.js with behavior.<br>Good for: wildlife in web games.<br>**Open** (MIT)

- **[motion2code](https://github.com/lovisdotio/motion2code)** by lovisdotio<br>Skill that rebuilds a motion video as SVG and GSAP code and compares side by side.<br>Good for: copying timing, not art.<br>**Open** (MIT)


## Rigging and lip sync

- **[SkinTokens](https://github.com/VAST-AI-Research/SkinTokens)** by VAST-AI-Research<br>Newer replacement for UniRig, skeleton and weights in one step.<br>Good for: rigging generated characters.<br>**Open** (MIT)

- **[rhubarb-lip-sync](https://github.com/DanielSWolf/rhubarb-lip-sync)** by DanielSWolf<br>Turns speech into mouth shapes.<br>Good for: talking characters.<br>**Open** (MIT)
