<!-- Built by tools/build_library.py. Edit repos/, prompts/ or skills/, not this file. -->

[Back to the start](../README.md)

# Roblox

Building, testing and running Roblox games. 59 tools. [What the license labels mean](../README.md#what-the-license-labels-mean)

**Jump to:** [Build and tools](#build-and-tools), [Check and test](#check-and-test), [Data and AI control](#data-and-ai-control), [UI](#ui), [Game systems](#game-systems), [State and networking](#state-and-networking), [Assets, templates, reference](#assets-templates-reference), [Test loop without Studio](#test-loop-without-studio), [Agent skills and Studio control](#agent-skills-and-studio-control)


## Build and tools

- **[rojo](https://github.com/rojo-rbx/rojo)** by rojo-rbx<br>Syncs or builds Roblox places from files.<br>Good for: your RPG's Game.rbxl.<br>**Share-alike** (MPL)

- **[rokit](https://github.com/rojo-rbx/rokit)** by rojo-rbx<br>Installs and pins Roblox tools.<br>Good for: same versions every session.<br>**Open** (MIT)

- **[wally](https://github.com/UpliftGames/wally)** by UpliftGames<br>Roblox package manager.<br>Good for: shared libraries.<br>**Share-alike** (MPL)

- **[lune](https://github.com/lune-org/lune)** by lune-org<br>Runs Luau scripts outside Studio.<br>Good for: build and content checks.<br>**Share-alike** (MPL)

- **[zap](https://github.com/red-blox/zap)** by red-blox<br>Typed, compact remote events.<br>Good for: server-client networking.<br>**Open** (MIT)


## Check and test

- **[luau-lsp](https://github.com/JohnnyMorganz/luau-lsp)** by JohnnyMorganz<br>Luau language server.<br>Good for: type errors.<br>**Open** (MIT)

- **[selene](https://github.com/Kampfkarren/selene)** by Kampfkarren<br>Luau linter.<br>Good for: catching mistakes.<br>**Share-alike** (MPL)

- **[StyLua](https://github.com/JohnnyMorganz/StyLua)** by JohnnyMorganz<br>Luau formatter.<br>Good for: consistent code.<br>**Share-alike** (MPL)

- **[jest-lua](https://github.com/jsdotlua/jest-lua)** by jsdotlua<br>Test framework, runs inside Roblox.<br>Good for: unit tests.<br>**Open** (MIT)

- **[run-in-roblox](https://github.com/rojo-rbx/run-in-roblox)** by rojo-rbx<br>Runs a script in Studio and returns output.<br>Good for: proof that it works (needs Studio installed).<br>**Open** (MIT)


## Data and AI control

- **[ProfileStore](https://github.com/MadStudioRoblox/ProfileStore)** by MadStudioRoblox<br>Saving with auto-save and session locking.<br>Good for: player data.<br>**Open** (Apache)

- **[studio-rust-mcp-server](https://github.com/Roblox/studio-rust-mcp-server)** by Roblox<br>Old Studio MCP server. Roblox now recommends the one built into Studio.<br>Good for: reference only.<br>**Open** (MIT)


## UI

- **[react-lua](https://github.com/jsdotlua/react-lua)** by jsdotlua<br>React for Roblox.<br>Good for: large menus and HUDs.<br>**Open** (MIT)

- **[Fusion](https://github.com/dphfox/Fusion)** by dphfox<br>Reactive UI library.<br>Good for: menus and HUD.<br>**Open** (MIT)

- **[vide](https://github.com/centau/vide)** by centau<br>Small reactive UI library.<br>Good for: lighter option.<br>**Open** (MIT)

- **[TopbarPlus](https://github.com/1ForeverHD/TopbarPlus)** by 1ForeverHD<br>Topbar buttons and dropdowns.<br>Good for: menu access.<br>**Share-alike** (MPL)

- **[Iris](https://github.com/SirMallard/Iris)** by SirMallard<br>Debug panels in game.<br>Good for: tuning values while playing.<br>**Open** (MIT)


## Game systems

- **[RbxUtil](https://github.com/Sleitnick/RbxUtil)** by Sleitnick<br>Signal, Trove cleanup, component and other modules.<br>Good for: core code.<br>**Open** (MIT)

- **[roblox-lua-promise](https://github.com/evaera/roblox-lua-promise)** by evaera<br>Promises.<br>Good for: async loading and errors.<br>**Open** (MIT)

- **[Janitor](https://github.com/howmanysmall/Janitor)** by howmanysmall<br>Cleans up connections and instances.<br>Good for: stopping leaks.<br>**Open** (MIT)

- **[Cmdr](https://github.com/evaera/Cmdr)** by evaera<br>In-game command console.<br>Good for: test cheats. Lock to developers on the server.<br>**Open** (MIT)

- **[ZonePlus](https://github.com/1ForeverHD/ZonePlus)** by 1ForeverHD<br>Detects players in areas.<br>Good for: safe zones, islands, quests.<br>**Open** (MIT)

- **[RbxCameraShaker](https://github.com/Sleitnick/RbxCameraShaker)** by Sleitnick<br>Camera shake.<br>Good for: spell and hit impact.<br>**Open** (MIT)

- **[FastCast](https://github.com/XanTheDragon/FastCast)** by XanTheDragon<br>Projectile simulation.<br>Good for: spells and cannonballs.<br>**Look only:** no license

- **[Raycast_Hitbox_V4](https://github.com/Swordphin123/Raycast_Hitbox_V4)** by Swordphin123<br>Raycast hitboxes.<br>Good for: melee hits.<br>**Look only:** no license

- **[jecs](https://github.com/Ukendio/jecs)** by Ukendio<br>Entity component system.<br>Good for: many enemies or projectiles.<br>**Open** (MIT)

- **[matter](https://github.com/matter-ecs/matter)** by matter-ecs<br>Another entity component system.<br>Good for: same job.<br>**Open** (MIT)


## State and networking

- **[Replica](https://github.com/MadStudioRoblox/Replica)** by MadStudioRoblox<br>Sends server state to chosen clients.<br>Good for: HUD data.<br>**Open** (Apache)

- **[charm](https://github.com/littensy/charm)** by littensy<br>Small state library.<br>Good for: shared data.<br>**Open** (MIT)

- **[reflex](https://github.com/littensy/reflex)** by littensy<br>State container.<br>Good for: bigger state.<br>**Open** (MIT)

- **[ByteNet](https://github.com/ffrostflame/ByteNet)** by ffrostflame<br>Buffer networking.<br>Good for: less bandwidth.<br>**Open** (MIT)

- **[Squash](https://github.com/Data-Oriented-House/Squash)** by Data-Oriented-House<br>Packs data small.<br>Good for: saves and remotes.<br>**Open** (MIT)


## Assets, templates, reference

- **[asphalt](https://github.com/jackTabsCode/asphalt)** by jackTabsCode<br>Uploads assets and writes their IDs into code.<br>Good for: no invented asset IDs.<br>**Open** (MIT)

- **[wally-package-types](https://github.com/JohnnyMorganz/wally-package-types)** by JohnnyMorganz<br>Restores types for Wally packages.<br>Good for: type checking.<br>**Open** (MIT)

- **[roblox-project-template](https://github.com/grilme99/roblox-project-template)** by grilme99<br>Starter project with Rojo and Wally.<br>Good for: new game setup.<br>**Open** (MIT)

- **[NevermoreEngine](https://github.com/Quenty/NevermoreEngine)** by Quenty<br>Large module collection.<br>Good for: ready-made systems.<br>**Open** (MIT)

- **[creator-docs](https://github.com/Roblox/creator-docs)** by Roblox<br>Official documentation source.<br>Good for: looking up APIs offline.<br>**Check first:** MIT code; text is CC BY 4.0


## Test loop without Studio

Simulators approximate the engine. Several are new: review before running.

- **[rbx-headless](https://github.com/Intelfy-Co/rbx-headless)** by Intelfy-Co<br>Headless tests with simulated players, forced save failures, MCP server.<br>Good for: main agent loop.<br>**Open** (MIT)

- **[luau-playtest](https://github.com/nequs96/luau-playtest)** by nequs96<br>Simulated player plays your real game rules many times.<br>Good for: balance, pacing, stuck points.<br>**Open** (MIT)

- **[sert](https://github.com/kohltastrophe/sert)** by kohltastrophe<br>Tests, simulation and fake Studio services.<br>Good for: logic and random-input bugs.<br>**Open** (MIT)

- **[rbxtest](https://github.com/Virtualdesign0/rbxtest)** by Virtualdesign0<br>Headless test runner with coverage and MCP server.<br>Good for: unit tests.<br>**Open** (MIT)

- **[rbxsim](https://github.com/saedosae/rbxsim)** by saedosae<br>Studio-free simulator with renderer for agents.<br>Good for: screens without Studio.<br>**Look only:** no license

- **[jest-roblox-cli](https://github.com/christopher-buss/jest-roblox-cli)** by christopher-buss<br>Runs Jest tests in Open Cloud (or Studio).<br>Good for: real-engine tests.<br>**Open** (MIT)

- **[roblox-agent](https://github.com/m4bwav/roblox-agent)** by m4bwav<br>Agent skills for checks and Open Cloud.<br>Good for: teaching the agent the loop.<br>**Open** (MIT)

- **[place-ci-cd-demo](https://github.com/Roblox/place-ci-cd-demo)** by Roblox<br>Official sample of Open Cloud testing, last updated 2024.<br>Good for: reference.<br>**Open** (MIT)


## Agent skills and Studio control

- **[roblox-studio-agent-plugin](https://github.com/Roblox/roblox-studio-agent-plugin)** by Roblox<br>Official plugin that connects Claude or Codex to Studio's built-in MCP server.<br>Good for: start here for Studio control.<br>**Open** (MIT)

- **[roblox-skills](https://github.com/EL4CTEO/roblox-skills)** by EL4CTEO<br>23 skills with every example type-checked against the current API.<br>Good for: avoiding old or unsafe code.<br>**Open** (MIT)

- **[roblox-brain](https://github.com/TabooHarmony/roblox-brain)** by TabooHarmony<br>Skill library covering Studio, Open Cloud and publishing.<br>Good for: studio knowledge for agents.<br>**Open** (MIT)

- **[roblox-skills](https://github.com/RoDesignerAI/roblox-skills)** by RoDesignerAI<br>Skills for UI, effects, combat and Blender export, from the makers of RoDesigner.<br>Good for: game UI and VFX.<br>**Open** (MIT)

- **[rbx-studio-mcp](https://github.com/EL4CTEO/rbx-studio-mcp)** by EL4CTEO<br>35 Studio tools with screenshots and playtests.<br>Good for: if the built-in server is not enough.<br>**Open** (MIT)

- **[Roqer](https://github.com/S4US/Roqer)** by S4US<br>Agent app for Studio that uses your Claude or ChatGPT plan.<br>Good for: building inside Studio.<br>**Share-alike** (AGPL)

- **[cube](https://github.com/Roblox/cube)** by Roblox<br>Roblox's own text to 3D research model.<br>Good for: studying how it works.<br>**Check first:** Research only, no games or products

- **[roblox-ai](https://github.com/isaiahagi/roblox-ai)** by isaiahagi<br>257 real Roblox games and 328 creator posts to study, with search and MCP.<br>Good for: finding references before designing.<br>**Check first:** MIT tools only. The pictures belong to their games: study, do not reuse

- **[Stud-UI-Clean-Roblox](https://github.com/TemporaryLooker22/Stud-UI-Clean-Roblox)** by TemporaryLooker22<br>Tested Luau kit for chunky stud-style menus, shops and HUDs.<br>Good for: simulator games. One look, so not for every game.<br>**Open** (MIT)

- **[animate-roblox-characters](https://github.com/dillydog580/animate-roblox-characters)** by dillydog580<br>R6 and R15 animation in Blender with foot and loop checks, exports to Roblox.<br>Good for: walks, attacks, emotes.<br>**Open** (MIT)

- **[roblox-skills](https://github.com/AshExplained/roblox-skills)** by AshExplained<br>About 40 skills from idea to live updates.<br>Good for: economy, retention, first-minute design.<br>**Open** (MIT)

- **[roblox-ai-skills](https://github.com/SyphoDev-yt/roblox-ai-skills)** by SyphoDev-yt<br>18 skills plus helper agents from idea to launch.<br>Good for: picking an idea, launch numbers.<br>**Check first:** Free to use in games, do not sell the skills

- **[weppy-roblox-mcp](https://github.com/hope1026/weppy-roblox-mcp)** by hope1026<br>Studio control across several places, terrain, lighting, sync.<br>Good for: if the built-in server is not enough.<br>**Check first:** Own license. Basic free, Pro paid

- **[roblox-game-skill](https://github.com/brockmartin/roblox-game-skill)** by brockmartin<br>Large reference library for Luau and game systems. Last changed March 2026.<br>Good for: learning only.<br>**Look only:** no license
