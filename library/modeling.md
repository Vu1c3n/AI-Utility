<!-- Built by tools/build_library.py. Edit repos/, prompts/ or skills/, not this file. -->

[Back to the start](../README.md)

# Modeling

Making and repairing 3D models, mostly in Blender. 25 tools. [What the license labels mean](../README.md#what-the-license-labels-mean)

**Jump to:** [Claude in Blender](#claude-in-blender), [Characters and mesh cleanup](#characters-and-mesh-cleanup), [More Blender and model tools](#more-blender-and-model-tools), [Agent engines, hair and clothes](#agent-engines-hair-and-clothes), [Sculpting, people and mesh scripts](#sculpting-people-and-mesh-scripts)


## Claude in Blender

- **[mcp-for-blender](https://github.com/ahujasid/mcp-for-blender)** by ahujasid<br>Lets Claude work in an open Blender file. Save first.<br>Good for: building game models by asking.<br>**Share-alike** (GPL)

- **[blender-skills](https://github.com/EL4CTEO/blender-skills)** by EL4CTEO<br>28 Blender skills and 45 headless tools.<br>Good for: modeling, rigging, render checks and export. Needs Blender 5.2 or 5.3.<br>**Open** (MIT)

- **[blender-game-skills](https://github.com/majidmanzarpour/blender-game-skills)** by majidmanzarpour<br>Skill folders with scripts for game assets.<br>Good for: checking a model against a reference picture.<br>**Open** (MIT)

- **[mesh-miser](https://github.com/Patriciadesu/mesh-miser)** by Patriciadesu<br>Builds models as Blender code using fewer tokens, exports GLB.<br>Good for: cheap static props.<br>**Look only:** no license

- **[prop-forge](https://github.com/ChaitanyaKis/prop-forge)** by ChaitanyaKis<br>Models real-size, game-ready props in headless Blender.<br>Good for: furniture, tools, scenery. Needs Blender 5.2.<br>**Open** (MIT)

- **[dollkit](https://github.com/king78122/dollkit)** by king78122<br>Character sheet to a model you can dress. Slow.<br>Good for: outfit and character customization.<br>**Open** (MIT)

- **[Tripo-Studio-MCP](https://github.com/Tripo-Developer/Tripo-Studio-MCP)** by Tripo-Developer<br>Create, texture, rig and export from text or drawings.<br>Good for: fast characters and props. Uses Tripo credits.<br>**Look only:** no license

- **[rust-blender-mcp](https://github.com/EL4CTEO/rust-blender-mcp)** by EL4CTEO<br>Faster Blender control: 21 typed tools, up to 200 steps in one call, undo on failure. Its 30x is tool calls, not whole jobs.<br>Good for: blender 4.2+.<br>**Open** (Apache)

- **[frontier_blender_skill](https://github.com/Hash-7777/frontier_blender_skill)** by Hash-7777<br>Skill for lit, realistic scenes and short films with sound, checking its own pictures.<br>Good for: trailers and cutscenes. New.<br>**Open** (MIT)


## Characters and mesh cleanup

- **[mpfb2](https://github.com/makehumancommunity/mpfb2)** by makehumancommunity<br>Human generator for Blender.<br>Good for: base bodies and hands for characters.<br>**Share-alike** (GPL code, CC0 parts)

- **[QRemeshify](https://github.com/ksami/QRemeshify)** by ksami<br>Remesher that makes quad topology.<br>Good for: cleaning models before rigging.<br>**Share-alike** (GPL)

- **[meshlab](https://github.com/cnr-isti-vclab/meshlab)** by cnr-isti-vclab<br>Desktop mesh editing and processing.<br>Good for: repairing and simplifying heavy models.<br>**Share-alike** (GPL)

- **[pymeshfix](https://github.com/pyvista/pymeshfix)** by pyvista<br>Python mesh repair.<br>Good for: closing holes in generated meshes.<br>**Share-alike** (GPL)


## More Blender and model tools

- **[blender](https://github.com/blender/blender)** by blender<br>The full 3D suite: modeling, rigging, animation, rendering.<br>Good for: making any 3D asset.<br>**Share-alike** (GPL)

- **[MifBlender](https://github.com/mifsopo1/MifBlender)** by mifsopo1<br>Typed Blender tools for an agent (the post says 759).<br>Good for: controlled edits and render comparison.<br>**Open** (MIT)

- **[blender-mcp](https://github.com/sandraschi/blender-mcp)** by sandraschi<br>Controls Blender in plain language, can run without a screen.<br>Good for: batch exporting GLB and STL.<br>**Open** (MIT)

- **[blockbench](https://github.com/JannisX11/blockbench)** by JannisX11<br>Low-poly editor with pixel textures.<br>Good for: blocky characters and props.<br>**Share-alike** (GPL)

- **[meshy-mcp-server](https://github.com/meshy-dev/meshy-mcp-server)** by meshy-dev<br>Meshy text or image to 3D. This package stops working on March 15, 2027; use their hosted MCP or website. Cloud sessions may have meshy.ai blocked, and the owner must sign in himself.<br>Good for: quick models of soft or organic props, uses credits.<br>**Open** (MIT)


## Agent engines, hair and clothes

- **[bob](https://github.com/Bndrwe/bob)** by Bndrwe<br>Small engine an agent scripts to model, light and render. Exports GLB, STL, OBJ.<br>Good for: props and scenes without Blender.<br>**Open** (MIT)

- **[BlenderGBHTool](https://github.com/GixoXYZ/BlenderGBHTool)** by GixoXYZ<br>Procedural hair and hair cards in Blender.<br>Good for: character hair.<br>**Check first:** no license; updates funded by Gumroad sales

- **[GarmentCode](https://github.com/maria-korosteleva/GarmentCode)** by maria-korosteleva<br>Sewing patterns and garments written as code.<br>Good for: character clothing.<br>**Open** (MIT)


## Sculpting, people and mesh scripts

- **[SculptForge](https://github.com/islandmed/SculptForge)** by islandmed<br>Desktop 3D sculpting with detail levels, a Python API and MCP; exports to Blender, FBX, glTF.<br>Good for: creatures and rocks.<br>**Share-alike** (GPL with a scripting exception)

- **[humanoit](https://github.com/azakhary/humanoit)** by azakhary<br>Browser editor to shape, dress and animate 3D people.<br>Good for: character drafts.<br>**Check first:** MIT code only; models, data and art have separate terms (LICENSES.md)

- **[trimesh](https://github.com/mikedh/trimesh)** by mikedh<br>Python mesh loading, checks and export.<br>Good for: automatic model checks.<br>**Open** (MIT)

- **[Open3D](https://github.com/isl-org/Open3D)** by isl-org<br>Python 3D data processing.<br>Good for: scans and point clouds.<br>**Open** (MIT)
