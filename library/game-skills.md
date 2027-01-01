<!-- Built by tools/build_library.py. Edit repos/, prompts/ or skills/, not this file. -->

[Back to the start](../README.md)

# 82 game skills

Full instructions an AI can follow. Tell it which one to read. Copied from [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) (Apache license).


## Not sure? Start here

- **[Router](../skills/gamedev/router/SKILL.md)**: Routes any game-development request to the right skills: detects the engine (Godot, Unity, Unreal, Ebitengine, Bevy, Phaser, PixiJS, three.js, Defold, LÖVE, pygame, Roblox) and the task, then reads the chosen skill.

## Any engine

- **[AI behavior trees utility AI](../skills/gamedev/disciplines/ai-behavior-trees-utility-ai/SKILL.md)**: Engine-neutral behavior tree and utility AI code for NPCs in any language: Blackboard, reactive composites, decorators and response-curve scoring.
- **[Audio design](../skills/gamedev/disciplines/audio-design/SKILL.md)**: Engine-neutral game audio technique: bus layout, volume sliders in decibels, loudness, ducking music under dialogue, adaptive music and SFX variation, with Godot, Unity and FMOD/Wwise mappings.
- **[Camera systems](../skills/gamedev/disciplines/camera-systems/SKILL.md)**: Builds game camera rigs with engine-neutral math, Godot and Cinemachine 3 examples.
- **[Create game assets](../skills/gamedev/disciplines/create-game-assets/SKILL.md)**: Plans, generates or sources, and validates consistent game art: style guides, sprites, pixel art, tilesets, icons and textures, with QA and licence records.
- **[Dialogue systems](../skills/gamedev/disciplines/dialogue-systems/SKILL.md)**: Implements branching dialogue in Ink, Yarn Spinner or JSON.
- **[Game AI](../skills/gamedev/disciplines/game-ai/SKILL.md)**: Designs engine-neutral enemy and NPC AI: picks FSM, behavior tree, utility or GOAP, and builds perception, steering and A* pathfinding.
- **[Game feel](../skills/gamedev/disciplines/game-feel/SKILL.md)**: Adds engine-neutral juice to a working mechanic: trauma-based screen shake, hit-stop, eased tweens, squash and stretch, and knockback.
- **[Game UI UX](../skills/gamedev/disciplines/game-ui-ux/SKILL.md)**: Designs a game's HUD and menu flow.
- **[Game visuals](../skills/gamedev/disciplines/game-visuals/SKILL.md)**: Turns everyday requests for a game's look into lighting, materials, particles and rendering choices.
- **[Input systems](../skills/gamedev/disciplines/input-systems/SKILL.md)**: Engine-neutral input architecture with Godot InputMap code: named actions, stick deadzones, buffered presses and rebinding with conflict checks.
- **[Level design](../skills/gamedev/disciplines/level-design/SKILL.md)**: Engine-neutral level design with Godot checks: player metrics from the real controller, key and ability gating with a soft-lock check, and pacing.
- **[Performance optimization](../skills/gamedev/disciplines/performance-optimization/SKILL.md)**: Finds and fixes game frame-rate problems by measurement in Godot, Unity, Unreal or Roblox: CPU- vs GPU-bound, then the biggest fix (draw calls, pooling, GC spikes).
- **[Physics tuning](../skills/gamedev/disciplines/physics-tuning/SKILL.md)**: Engine-neutral physics tuning with Godot checks: fixed timestep and interpolation, CCD against tunnelling, damping, solver iterations and collision layer matrices.
- **[Procedural generation](../skills/gamedev/disciplines/procedural-gen/SKILL.md)**: Engine-neutral procedural generation in Python with Godot and Unity mappings: seeded RNG, dungeon layouts, wave function collapse, noise terrain and loot tables.
- **[Save systems](../skills/gamedev/disciplines/save-systems/SKILL.md)**: Engine-neutral save and load (Godot and Python code): what to serialize, slots, autosave, atomic writes, versioned migration.
- **[Shader programming](../skills/gamedev/disciplines/shader-programming/SKILL.md)**: Engine-neutral shader technique in GLSL with HLSL equivalents: how dissolve, outline, fresnel rim and post effects work, and porting GLSL to HLSL.

## By type of game

- **[Card game](../skills/gamedev/genres/card-game/SKILL.md)**: Designs card games and deckbuilders in any engine: cards as data with one effect interpreter, deck zones, a trigger stack and seeded shuffles.
- **[FPS shooter](../skills/gamedev/genres/fps-shooter/SKILL.md)**: Designs first-person shooter combat in any engine: hitscan vs projectiles, time-to-kill, damage falloff, recoil patterns, ADS sensitivity and lag-compensated hits.
- **[Platformer](../skills/gamedev/genres/platformer/SKILL.md)**: Designs 2D platformer movement and levels.
- **[Puzzle](../skills/gamedev/genres/puzzle/SKILL.md)**: Designs grid and logic puzzle games in any engine: match-3 cascades, Sokoban pushing, unique-solution grids (nonogram, Sudoku), exact undo and solver-checked levels.
- **[Roguelike](../skills/gamedev/genres/roguelike/SKILL.md)**: Designs run-based roguelikes and roguelites in any engine: run structure, permadeath, meta-progression, seeded and daily runs, turn order and symmetric field of view.
- **[RPG](../skills/gamedev/genres/rpg/SKILL.md)**: Designs RPG progression and combat numbers in any engine: stats with a modifier stack, XP curves, damage formulas, items and equipment (slots, rarity, affixes) and quests.
- **[Survival crafting](../skills/gamedev/genres/survival-crafting/SKILL.md)**: Designs survival-crafting loops in any engine: gathering, recipes and tech trees, carry weight, spoilage, hunger and temperature, and base building.
- **[Tower defense](../skills/gamedev/genres/tower-defense/SKILL.md)**: Designs tower defense games in any engine: lane and maze pathing, wave pacing, targeting priorities, armoured and flying counters, and the gold economy, with a wave-curve checker.
- **[Visual novel](../skills/gamedev/genres/visual-novel/SKILL.md)**: Builds visual novels and choice-driven stories in Ren'Py or any engine: routes and endings, save-anywhere, backlog, skip-read-only and typewriter text.

## Working and releasing

- **[Game docs](../skills/gamedev/workflows/game-docs/SKILL.md)**: Writes and maintains a game's design docs: a one-page GDD with a feature index and short feature notes, kept true to the code by a link and status checker.
- **[Game jam](../skills/gamedev/workflows/game-jam/SKILL.md)**: Plans and ships a game jam entry against a fixed deadline: reads the jam rules, scopes to the clock, keeps a cut list and checks the build before submitting.
- **[Game loop](../skills/gamedev/workflows/game-loop/SKILL.md)**: Builds a complete playable game from a short idea, or keeps playing and improving an existing game autonomously.
- **[Itch.io publish](../skills/gamedev/workflows/itch-publish/SKILL.md)**: Publishes and updates games on itch.io with the butler CLI: butler push to user/game:channel, channel platform tags, HTML5 builds, --userversion and CI uploads.
- **[Prototype fast](../skills/gamedev/workflows/prototype-fast/SKILL.md)**: Builds a quick throwaway prototype to answer one question, usually "is this mechanic fun?", or scopes a vertical slice for a pitch.
- **[Steam publish](../skills/gamedev/workflows/steam-publish/SKILL.md)**: Publishes or updates a game on Steam with Steamworks and SteamPipe: depots, app_build .vdf scripts, steamcmd uploads, beta branches, SetLive, store review and Coming Soon.

## Roblox and other engines

- **[Bevy ECS](../skills/gamedev/other-engines/bevy-ecs/SKILL.md)**: Builds and debugs Bevy 0.20 games in Rust: components, Query and Commands systems, schedules, States, observers and headless tests.
- **[Defold core](../skills/gamedev/other-engines/defold-core/SKILL.md)**: Builds and debugs Defold 1.14 games in Lua: collections, game objects, input focus, msg.post messaging, factories, collection proxies and Bob builds.
- **[LÖVE core](../skills/gamedev/other-engines/love2d-core/SKILL.md)**: Builds and debugs LÖVE (Love2D) 11.x games in Lua: main.lua callbacks, conf.lua, fixed steps, crisp pixel-art scaling, love.filesystem saves and a scripted run.
- **[Pygame core](../skills/gamedev/other-engines/pygame-core/SKILL.md)**: Builds and debugs 2D games in Python with pygame-ce (imported as pygame): the event-update-draw loop, delta time, Surfaces and Rects, Sprite groups and headless tests.
- **[Roblox characters](../skills/gamedev/other-engines/roblox-characters/SKILL.md)**: Roblox player characters: CharacterAdded lifecycle, Humanoid and HumanoidRootPart, R6, R15 and custom rigs, respawn and Tools.
- **[Roblox data stores](../skills/gamedev/other-engines/roblox-datastores/SKILL.md)**: Roblox DataStoreService persistence: load on join, save on leave and BindToClose, UpdateAsync vs SetAsync, session locking and OrderedDataStore leaderboards.
- **[Roblox Luau](../skills/gamedev/other-engines/roblox-luau/SKILL.md)**: Writes and debugs Roblox Luau scripts, services and modules.
- **[Roblox networking](../skills/gamedev/other-engines/roblox-networking/SKILL.md)**: Roblox client-server networking and anti-exploit: RemoteEvent and RemoteFunction contracts, server authority, rate limits, hit validation and replication.
- **[Roblox physics](../skills/gamedev/other-engines/roblox-physics/SKILL.md)**: Handles Roblox physics, assemblies, constraints, collision groups, raycasts, shapecasts and network ownership.
- **[Roblox simulator economy](../skills/gamedev/other-engines/roblox-simulator-economy/SKILL.md)**: Roblox simulator, tycoon and idle-game economies in Luau: upgrade cost curves, income per second, rebirth pacing, big-number formatting and paid-egg odds, with a Lune calculator.
- **[Roblox studio workflow](../skills/gamedev/other-engines/roblox-studio-workflow/SKILL.md)**: Edits and tests a Roblox place or Rojo project.
- **[Roblox UI](../skills/gamedev/other-engines/roblox-ui/SKILL.md)**: Roblox UI with ScreenGui and PlayerGui: ResetOnSpawn, UDim2 scale and offset, UIListLayout flex, safe areas, StyleSheet, gamepad selection and touch controls.

## Browser engines

- **[Phaser arcade physics](../skills/gamedev/web-engines/phaser-arcade-physics/SKILL.md)**: Phaser 4 Arcade Physics movement and collision: bodies, velocity, gravity, colliders vs overlaps, groups and bullet pools.
- **[Phaser core](../skills/gamedev/web-engines/phaser-core/SKILL.md)**: Sets up and debugs Phaser 4 games (and pinned Phaser 3.90): Game config, Scene lifecycle, the loader, scene transitions and Phaser 3 to 4 migration.
- **[PixiJS rendering](../skills/gamedev/web-engines/pixijs-rendering/SKILL.md)**: Builds and debugs 2D browser game rendering with PixiJS v8: async init, Assets loading, the Container and Sprite scene graph, pointer dragging and v7-to-v8 migration.
- **[Three.js glTF loading](../skills/gamedev/web-engines/threejs-gltf-loading/SKILL.md)**: Loads glTF/GLB models into three.js r188 and plays their animations: GLTFLoader, DRACO, Meshopt and KTX2 decoders, AnimationMixer cross-fades and SkeletonUtils clones.
- **[Three.js materials lighting](../skills/gamedev/web-engines/threejs-materials-lighting/SKILL.md)**: Lights and shades three.js r188 scenes: standard, physical and unlit materials, lights, shadows, HDR environment lighting and tone mapping.
- **[Three.js scene setup](../skills/gamedev/web-engines/threejs-scene-setup/SKILL.md)**: Sets up and debugs a plain three.js r188 game or 3D scene: import maps, Scene, PerspectiveCamera and WebGLRenderer, setAnimationLoop with Timer, resize, OrbitControls and WebGPURenderer.
- **[Web game playtest](../skills/gamedev/web-engines/web-game-playtest/SKILL.md)**: Playtests a browser game through real inputs and verifies the result with screenshots, game state and browser errors.

## Ebitengine

- **[Ebitengine game](../skills/gamedev/ebitengine/ebitengine-game/SKILL.md)**: Creates, debugs and packages 2D games in Go with Ebitengine v2: a play-and-retry loop, input, pixel-art scaling, text, audio and desktop, WASM or mobile builds.

## Godot

- **[Godot 2D movement](../skills/gamedev/godot/godot-2d-movement/SKILL.md)**: Godot 4 CharacterBody2D movement in GDScript: platformer run and jump, top-down 8-direction motion, slopes and one-way platforms, with a headless landing test.
- **[Godot 3D essentials](../skills/gamedev/godot/godot-3d-essentials/SKILL.md)**: Godot 4 3D scene setup: Camera3D, lights, WorldEnvironment (sky, ambient, tonemap, fog), StandardMaterial3D, GridMap and local vs global transforms, with a headless scene check.
- **[Godot animation](../skills/gamedev/godot/godot-animation/SKILL.md)**: Godot 4 animation APIs: AnimationPlayer, AnimationTree state machines, AnimatedSprite2D and create_tween() Tweens, with a headless state test.
- **[Godot audio](../skills/gamedev/godot/godot-audio/SKILL.md)**: Godot 4 audio APIs: AudioStreamPlayer 2D and 3D, the bus layout, AudioServer volume and mute, polyphony, looping imports and playback position for beat sync.
- **[Godot C#](../skills/gamedev/godot/godot-csharp/SKILL.md)**: C# and .NET in Godot 4: partial node classes, the PascalCase lifecycle, [Export] and [Signal], signals as C# events, the .csproj and calling GDScript.
- **[Godot export](../skills/gamedev/godot/godot-export/SKILL.md)**: Exports Godot 4 projects: templates, export_presets.cfg for desktop, Web and Android, command-line exports and web COOP/COEP headers.
- **[Godot GDScript](../skills/gamedev/godot/godot-gdscript/SKILL.md)**: GDScript 2.0 for Godot 4: static typing, @export and @onready, await and coroutines, and porting 3.x code.
- **[Godot GDScript headless testing](../skills/gamedev/godot/godot-gdscript-headless-testing/SKILL.md)**: Runs Godot 4 GDScript tests with godot --headless and a SceneTree runner that exits non-zero on failure, so CI can gate merges.
- **[Godot multiplayer](../skills/gamedev/godot/godot-multiplayer/SKILL.md)**: Godot 4 high-level multiplayer: ENet host and join, @rpc with rpc_id(), MultiplayerSpawner and MultiplayerSynchronizer, with a two-instance headless test.
- **[Godot nodes scenes](../skills/gamedev/godot/godot-nodes-scenes/SKILL.md)**: Godot 4 scene-tree structure: reusable .tscn scenes, instantiate(), autoloads and a checker for broken res:// paths and uids.
- **[Godot physics](../skills/gamedev/godot/godot-physics/SKILL.md)**: Godot 4 physics API in 2D and 3D: body and Area types, collision_layer and mask bits, Area signals for hurtboxes, RayCast and space queries, and Jolt (3D default since 4.6).
- **[Godot resources](../skills/gamedev/godot/godot-resources/SKILL.md)**: Godot 4 data-driven design with custom Resources: class_name and @export fields, .tres files, shared references vs duplicate_deep(), uids and threaded loading.
- **[Godot shaders](../skills/gamedev/godot/godot-shaders/SKILL.md)**: Godot 4 Shading Language syntax and pipeline: canvas_item, spatial and particle shaders, built-ins, ShaderMaterial wiring, a headless compile check and 3.x porting.
- **[Godot signals groups](../skills/gamedev/godot/godot-signals-groups/SKILL.md)**: Godot 4 signals and node groups: typed signals, connect() with Callables, one-shot and deferred connections, event-bus autoloads and call_group broadcasts.
- **[Godot tilemap](../skills/gamedev/godot/godot-tilemap/SKILL.md)**: Godot 4 tile maps with TileMapLayer and TileSet: atlas sources, data layers, terrain autotiling and set_cell or local_to_map at runtime.
- **[Godot UI control](../skills/gamedev/godot/godot-ui-control/SKILL.md)**: Godot 4 Control-node API for menus and HUDs: anchors, Containers, Theme and StyleBox, focus neighbours and stretch settings, with a headless layout check.

## Unity

- **[Unity animation](../skills/gamedev/unity/unity-animation/SKILL.md)**: Unity 6.7 and 6.3 LTS character animation with the Animator (Mecanim): states and transitions, blend trees, Avatar Mask layers, root motion and humanoid IK.
- **[Unity build pipeline](../skills/gamedev/unity/unity-build-pipeline/SKILL.md)**: Builds and ships Unity 6.7 and 6.3 LTS players: Build Profiles, IL2CPP vs Mono, managed stripping with link.xml, scripted BuildPlayer, Addressables and CI or headless builds.
- **[Unity build size](../skills/gamedev/unity/unity-build-size/SKILL.md)**: Finds and shrinks what makes a Unity 6.7 or 6.3 LTS build too big: Build Report reading, uncompressed textures, glTFast models, PCM audio and per-platform levers.
- **[Unity C# scripting](../skills/gamedev/unity/unity-csharp-scripting/SKILL.md)**: Writes and fixes Unity 6.7 and 6.3 LTS C# gameplay scripts.
- **[Unity input system](../skills/gamedev/unity/unity-input-system/SKILL.md)**: Wires Unity 6.7 and 6.3 LTS player input with the Input System package: .inputactions assets, action maps, PlayerInput and control schemes.
- **[Unity NavMesh](../skills/gamedev/unity/unity-navmesh/SKILL.md)**: Unity 6.7 and 6.3 LTS pathfinding with the AI Navigation package: NavMeshSurface baking, NavMeshAgent, NavMeshLink jumps and runtime rebakes.
- **[Unity physics](../skills/gamedev/unity/unity-physics/SKILL.md)**: Unity 6.7 and 6.3 LTS dynamic bodies in 3D and 2D.
- **[Unity scriptableobjects](../skills/gamedev/unity/unity-scriptableobjects/SKILL.md)**: Unity 6.7 and 6.3 LTS data and decoupling with ScriptableObjects: CreateAssetMenu config assets, shared runtime variables, event channels and .asset files made from code.
- **[Unity tilemap 2D](../skills/gamedev/unity/unity-tilemap-2d/SKILL.md)**: Unity 6.7 and 6.3 LTS 2D tilemaps.

## Unreal

- **[Unreal behavior trees](../skills/gamedev/unreal/unreal-behavior-trees/SKILL.md)**: Unreal Engine 5 NPC AI with Behavior Trees, Blackboards, EQS and StateTree: decorators with Observer Aborts, C++ BTTask nodes and running trees from an AIController.
- **[Unreal blueprints](../skills/gamedev/unreal/unreal-blueprints/SKILL.md)**: Unreal Engine 5 Blueprint visual scripting: Blueprint Classes vs the Level Blueprint, Event Graph, and Cast, Interfaces and Event Dispatchers.
- **[Unreal C++ gameplay](../skills/gamedev/unreal/unreal-cpp-gameplay/SKILL.md)**: Unreal Engine 5 C++ gameplay code: UCLASS and UPROPERTY reflection, the Gameplay Framework, GC-safe pointers, Build.cs and command-line builds.
- **[Unreal enhanced input](../skills/gamedev/unreal/unreal-enhanced-input/SKILL.md)**: Unreal Engine 5 player input with Enhanced Input: Input Actions (IA_), Mapping Contexts (IMC_), ETriggerEvent bindings and remappable keys.
- **[Unreal niagara](../skills/gamedev/unreal/unreal-niagara/SKILL.md)**: Unreal Engine 5 Niagara VFX: systems, emitters, User parameters, spawning from C++ or Blueprints, bounds and GPU vs CPU sim.
- **[Unreal packaging](../skills/gamedev/unreal/unreal-packaging/SKILL.md)**: Packages and ships Unreal Engine 5 projects: Shipping builds, cooking, pak/IoStore and RunUAT BuildCookRun with UAT and cook log reading.
