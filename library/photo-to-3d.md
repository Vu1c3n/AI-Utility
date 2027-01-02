<!-- Built by tools/build_library.py. Edit repos/, prompts/ or skills/, not this file. -->

[Back to the start](../README.md)

# Photo to 3D

Turning pictures, scans and videos into 3D. 26 tools. [What the license labels mean](../README.md#what-the-license-labels-mean)

**Jump to:** [Object from a picture](#object-from-a-picture), [Scenes from photos](#scenes-from-photos), [More generators](#more-generators), [People, parts and splats](#people-parts-and-splats), [Hunyuan 2.1](#hunyuan-21), [Motion and more scanning tools](#motion-and-more-scanning-tools), [Full pipelines and photogrammetry](#full-pipelines-and-photogrammetry)


## Object from a picture

- **[TRELLIS.2](https://github.com/microsoft/TRELLIS.2)** by microsoft<br>Image to 3D model.<br>Good for: props and collectibles from concept art.<br>**Open** (MIT)

- **[TripoSG](https://github.com/VAST-AI-Research/TripoSG)** by VAST-AI-Research<br>High-detail image to 3D shape.<br>Good for: characters and objects from drawings.<br>**Check first:** MIT. The demo's preprocessing step is non-commercial

- **[img2threejs](https://github.com/img2threejs/img2threejs)** by img2threejs<br>One photo to an editable Three.js model made of code. Installer is Mac and Linux only.<br>Good for: web game props without model files.<br>**Open** (Apache)


## Scenes from photos

- **[HunyuanWorld-1.0](https://github.com/Tencent-Hunyuan/HunyuanWorld-1.0)** by Tencent-Hunyuan<br>Photo to explorable 3D world.<br>Good for: backdrops and level ideas.<br>**Check first:** Tencent license. not EU/UK/KR

- **[vggt](https://github.com/facebookresearch/vggt)** by facebookresearch<br>Camera and 3D shape from photos.<br>Good for: capturing a real place.<br>**Check first:** Own license. Only the Commercial checkpoint allows commercial use

- **[Depth-Anything-3](https://github.com/ByteDance-Seed/Depth-Anything-3)** by ByteDance-Seed<br>Depth and 3D from photos or video.<br>Good for: depth effects and scans.<br>**Check first:** Apache code. Large and giant models are mostly CC BY-NC


## More generators

- **[Hunyuan3D-2](https://github.com/Tencent-Hunyuan/Hunyuan3D-2)** by Tencent-Hunyuan<br>Textured 3D models from images or text.<br>Good for: props and creatures.<br>**Check first:** Tencent license. not EU/UK/KR

- **[hf-assets-mcp](https://github.com/IvanGlazyrin/hf-assets-mcp)** by IvanGlazyrin<br>Makes images, meshes, sound and music through free Hugging Face Spaces.<br>Good for: assets without your own GPU.<br>**Check first:** MIT code. Check each model used

- **[stable-fast-3d](https://github.com/Stability-AI/stable-fast-3d)** by Stability-AI<br>One picture to a mesh with UVs and materials.<br>Good for: quick props.<br>**Check first:** Stability community license, read before selling

- **[Depth-Anything-V2](https://github.com/DepthAnything/Depth-Anything-V2)** by DepthAnything<br>Depth from one picture.<br>Good for: turning a photo into layers or relief.<br>**Check first:** Apache for the Small model only, larger ones non-commercial


## People, parts and splats

- **[GaussianHaircut](https://github.com/eth-ait/GaussianHaircut)** by eth-ait<br>Rebuilds hair strands from a video of one person.<br>Good for: hair reference.<br>**Check first:** CC BY-NC: no commercial use

- **[hamer](https://github.com/geopavlakos/hamer)** by geopavlakos<br>3D hands from images.<br>Good for: hand poses.<br>**Check first:** MIT code; needs the MANO model, which has its own terms

- **[sam-3d-objects](https://github.com/facebookresearch/sam-3d-objects)** by facebookresearch<br>Objects in a photo turned into 3D meshes.<br>Good for: props from photos.<br>**Check first:** SAM License (custom)

- **[TripoSR](https://github.com/VAST-AI-Research/TripoSR)** by VAST-AI-Research<br>Fast mesh from a single image.<br>Good for: rough props.<br>**Open** (MIT)

- **[PartCrafter](https://github.com/wgsxm/PartCrafter)** by wgsxm<br>Generates a model as separate parts.<br>Good for: props with movable pieces.<br>**Open** (MIT)

- **[supersplat](https://github.com/playcanvas/supersplat)** by playcanvas<br>Browser editor for 3D Gaussian splats.<br>Good for: cleaning up scanned scenes.<br>**Open** (MIT)

- **[gsplat](https://github.com/nerfstudio-project/gsplat)** by nerfstudio-project<br>GPU library for training splats. Needs CUDA.<br>Good for: scanned backgrounds.<br>**Open** (Apache)


## Hunyuan 2.1

- **[Hunyuan3D-2.1](https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1)** by Tencent-Hunyuan<br>Textured 3D asset from an image.<br>Good for: creatures and props.<br>**Check first:** Tencent license. not EU/UK/KR


## Motion and more scanning tools

- **[ActionMeshV2](https://github.com/facebookresearch/ActionMeshV2)** by facebookresearch<br>Turns a video into an animated 3D mesh, or moves your own model from a video. NVIDIA GPU.<br>Good for: creature motion reference.<br>**Check first:** FAIR noncommercial research license

- **[TRELLIS](https://github.com/microsoft/TRELLIS)** by microsoft<br>First version of TRELLIS.2, image or text to 3D.<br>Good for: fallback.<br>**Check first:** MIT; one optional part is non-commercial

- **[InstantMesh](https://github.com/TencentARC/InstantMesh)** by TencentARC<br>Image to mesh.<br>Good for: rough props. Last update January 2025.<br>**Open** (Apache)

- **[nerfstudio](https://github.com/nerfstudio-project/nerfstudio)** by nerfstudio-project<br>Train and view scenes from photos.<br>Good for: scanned places.<br>**Open** (Apache)


## Full pipelines and photogrammetry

- **[image-to-3dlab](https://github.com/Bingeljell/image-to-3dlab)** by Bingeljell<br>AssetFurnace: picture or prompt to textured, rigged, moving character. Little tested on Windows, sends anonymous usage counts unless turned off.<br>Good for: game characters.<br>**Check first:** Apache app; each model it downloads has its own license

- **[Meshroom](https://github.com/alicevision/Meshroom)** by alicevision<br>Builds a 3D model from many photos.<br>Good for: scanning real objects.<br>**Share-alike** (MPL)

- **[colmap](https://github.com/colmap/colmap)** by colmap<br>Works out camera positions from photos.<br>Good for: first step for splats.<br>**Open** (BSD)

- **[sam2](https://github.com/facebookresearch/sam2)** by facebookresearch<br>Cuts objects out of photos and video.<br>Good for: clean input for image to 3D.<br>**Open** (Apache)
