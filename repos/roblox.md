# roblox: owner/repo | what; use | license

## Build and tools
rojo-rbx/rojo | Syncs or builds Roblox places from files; Your RPG's Game.rbxl | MPL
rojo-rbx/rokit | Installs and pins Roblox tools; Same versions every session | MIT
UpliftGames/wally | Roblox package manager; Shared libraries | MPL
lune-org/lune | Runs Luau scripts outside Studio; Build and content checks | MPL
red-blox/zap | Typed, compact remote events; Server-client networking | MIT

## Check and test
JohnnyMorganz/luau-lsp | Luau language server; Type errors | MIT
Kampfkarren/selene | Luau linter; Catching mistakes | MPL
JohnnyMorganz/StyLua | Luau formatter; Consistent code | MPL
jsdotlua/jest-lua | Test framework, runs inside Roblox; Unit tests | MIT
rojo-rbx/run-in-roblox | Runs a script in Studio and returns output; Proof that it works (needs Studio installed) | MIT

## Data and AI control
MadStudioRoblox/ProfileStore | Saving with auto-save and session locking; Player data | Apache
Roblox/studio-rust-mcp-server | Old Studio MCP server. Roblox now recommends the one built into Studio; Reference only | MIT

## UI
jsdotlua/react-lua | React for Roblox; Large menus and HUDs | MIT
dphfox/Fusion | Reactive UI library; Menus and HUD | MIT
centau/vide | Small reactive UI library; Lighter option | MIT
1ForeverHD/TopbarPlus | Topbar buttons and dropdowns; Menu access | MPL
SirMallard/Iris | Debug panels in game; Tuning values while playing | MIT

## Game systems
Sleitnick/RbxUtil | Signal, Trove cleanup, component and other modules; Core code | MIT
evaera/roblox-lua-promise | Promises; Async loading and errors | MIT
howmanysmall/Janitor | Cleans up connections and instances; Stopping leaks | MIT
evaera/Cmdr | In-game command console; Test cheats. Lock to developers on the server | MIT
1ForeverHD/ZonePlus | Detects players in areas; Safe zones, islands, quests | MIT
Sleitnick/RbxCameraShaker | Camera shake; Spell and hit impact | MIT
XanTheDragon/FastCast | Projectile simulation; Spells and cannonballs | none
Swordphin123/Raycast_Hitbox_V4 | Raycast hitboxes; Melee hits | none
Ukendio/jecs | Entity component system; Many enemies or projectiles | MIT
matter-ecs/matter | Another entity component system; Same job | MIT

## State and networking
MadStudioRoblox/Replica | Sends server state to chosen clients; HUD data | Apache
littensy/charm | Small state library; Shared data | MIT
littensy/reflex | State container; Bigger state | MIT
ffrostflame/ByteNet | Buffer networking; Less bandwidth | MIT
Data-Oriented-House/Squash | Packs data small; Saves and remotes | MIT

## Assets, templates, reference
jackTabsCode/asphalt | Uploads assets and writes their IDs into code; No invented asset IDs | MIT
JohnnyMorganz/wally-package-types | Restores types for Wally packages; Type checking | MIT
grilme99/roblox-project-template | Starter project with Rojo and Wally; New game setup | MIT
Quenty/NevermoreEngine | Large module collection; Ready-made systems | MIT
Roblox/creator-docs | Official documentation source; Looking up APIs offline | !MIT code; text is CC BY 4.0

## Test loop without Studio
Simulators approximate the engine. Several are new: review before running.
Intelfy-Co/rbx-headless | Headless tests with simulated players, forced save failures, MCP server; Main agent loop | MIT
nequs96/luau-playtest | Simulated player plays your real game rules many times; Balance, pacing, stuck points | MIT
kohltastrophe/sert | Tests, simulation and fake Studio services; Logic and random-input bugs | MIT
Virtualdesign0/rbxtest | Headless test runner with coverage and MCP server; Unit tests | MIT
saedosae/rbxsim | Studio-free simulator with renderer for agents; Screens without Studio | none
christopher-buss/jest-roblox-cli | Runs Jest tests in Open Cloud (or Studio); Real-engine tests | MIT
m4bwav/roblox-agent | Agent skills for checks and Open Cloud; Teaching the agent the loop | MIT
Roblox/place-ci-cd-demo | Official sample of Open Cloud testing, last updated 2024; Reference | MIT

## Agent skills and Studio control
Roblox/roblox-studio-agent-plugin | Official plugin that connects Claude or Codex to Studio's built-in MCP server; Start here for Studio control | MIT
EL4CTEO/roblox-skills | 23 skills with every example type-checked against the current API; Avoiding old or unsafe code | MIT
TabooHarmony/roblox-brain | Skill library covering Studio, Open Cloud and publishing; Studio knowledge for agents | MIT
RoDesignerAI/roblox-skills | Skills for UI, effects, combat and Blender export, from the makers of RoDesigner; Game UI and VFX | MIT
EL4CTEO/rbx-studio-mcp | 35 Studio tools with screenshots and playtests; If the built-in server is not enough | MIT
S4US/Roqer | Agent app for Studio that uses your Claude or ChatGPT plan; Building inside Studio | AGPL
Roblox/cube | Roblox's own text to 3D research model; Studying how it works | !Research only, no games or products
isaiahagi/roblox-ai | 257 real Roblox games and 328 creator posts to study, with search and MCP; Finding references before designing | !MIT tools only. The pictures belong to their games: study, do not reuse
TemporaryLooker22/Stud-UI-Clean-Roblox | Tested Luau kit for chunky stud-style menus, shops and HUDs; Simulator games. One look, so not for every game | MIT
dillydog580/animate-roblox-characters | R6 and R15 animation in Blender with foot and loop checks, exports to Roblox; Walks, attacks, emotes | MIT
AshExplained/roblox-skills | About 40 skills from idea to live updates; Economy, retention, first-minute design | MIT
SyphoDev-yt/roblox-ai-skills | 18 skills plus helper agents from idea to launch; Picking an idea, launch numbers | !Free to use in games, do not sell the skills
hope1026/weppy-roblox-mcp | Studio control across several places, terrain, lighting, sync; If the built-in server is not enough | !Own license. Basic free, Pro paid
brockmartin/roblox-game-skill | Large reference library for Luau and game systems. Last changed March 2026; Learning only | none
