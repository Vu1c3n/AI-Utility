<!-- AI agents: stop here. Open AGENTS.md instead. It is your directory. -->
# AI Utility

**AI agents: open [AGENTS.md](AGENTS.md), not this page.**

My collection of **<!--total-->554<!--/total--> tools** and short guides for making games, art, sound, video and websites with AI. Nothing here needs installing. You point an AI at it, or look something up yourself.

## Start here

Paste this into any AI that can open this repo, and finish the last line:

```text
Open the GitHub repo
Vu1c3n/AI-Utility
and read AGENTS.md. Follow it.
Tell me which files you used.
Task:
```

### Three sizes

| | When | What to add after "Task:" |
|---|---|---|
| **Quick** | Everyday jobs. This is the default: one short card and one check | nothing |
| **Deeper** | The result was weak in one place | "Go deeper on the look" (or sound, story, speed) |
| **Full** | Something you will publish or judge closely | "Use full.md" |

AI that can't open GitHub? Paste in [AGENTS.md](AGENTS.md) and one card from [quick](quick).

You can run the check yourself: `python3 tools/quick_check.py FILE_OR_FOLDER`

**Changing an old project?** Attach it and say what to change, what to remove, and what you like. To see what a new version lost: `python3 tools/compare_versions.py OLD NEW`

To look something up yourself, find your goal below. **Guide** is what to know. **Tools** is what to use.

## See it in use

[**Tail Lamp**](examples/tail-lamp/README.md) is a five-minute browser game built from start to finish with this repo. The folder has the game, a trailer, and [notes on every step](examples/tail-lamp/PROCESS.md).

[![Tail Lamp, a railway signal box at night](examples/tail-lamp/media/play.jpg)](examples/tail-lamp/README.md)

[**Keep the White**](examples/keep-the-white/README.md) is a small egg-painting game made with the quick path in about half an hour, then revised in 19 minutes. [Before and after](examples/keep-the-white/media/before-after.jpg)

## Make a game

| I want to | Guide | Tools |
|---|---|---|
| Make a Roblox game | [Start](tips/roblox.md), [quality](tips/roblox-quality.md), [look and menus](tips/roblox-art-ui.md) | [Roblox](library/roblox.md) |
| Find out why my Roblox game breaks | [Finding errors](tips/roblox-feedback.md) | [Roblox](library/roblox.md) |
| Make a browser game | [First game with AI](tips/workflow.md) | [Web games](library/web-games.md) |
| Use Unity, Godot or another engine | [82 game skills](library/game-skills.md) | [Engines](library/engines.md) |
| Make it more fun | [20 mechanics](tips/game-design.md) | |
| Make hits and jumps feel good | [Combat feel](tips/combat-feel.md) | |
| Make it scary | [Horror](tips/horror.md) | |
| Make characters seem alive | [NPC behavior](tips/npc-behavior.md) | |
| Balance money and shops | [Game economy](tips/game-economy.md) | |
| Check my game has everything a game needs | [Loading screen, tutorial, sounds, textures, voices](tips/game-must-haves.md) | [Sound](library/sound.md), [Materials](library/materials.md) |
| Make an object look real | [Realistic objects](tips/realistic-objects.md), [worked example](examples/repair-bench/README.md) | [Materials](library/materials.md), [3D models](library/modeling.md) |
| Let an AI use my PC safely | [Working on your PC](tips/owner-pc.md), [rendering on it](tools/pc-render/README.md) | - |
| Stop it looking cheap | [12 fixes](tips/game-polish.md), [professional look](tips/professional-look.md) | [UI](library/ui.md) |
| Make a plain scene look impressive | [Scene tricks](tips/scene-tricks.md) | [Lighting](library/lighting.md) |
| Make it run faster | [Optimization](tips/optimization.md) | [Web games](library/web-games.md) |
| Release it | [Publish checklist](tips/publish-checklist.md) | |

## Make art and 3D

| I want to | Guide | Tools |
|---|---|---|
| Model something in 3D | [3D with AI](tips/3d-visuals.md) | [Modeling](library/modeling.md) |
| Turn a picture or video into 3D | | [Photo to 3D](library/photo-to-3d.md) |
| Make a character move | | [Animation](library/animation.md) |
| Make surfaces look real | [3D with AI](tips/3d-visuals.md) | [Materials](library/materials.md) |
| Light a scene | | [Lighting](library/lighting.md) |
| Make landscapes, plants or weather | | [Worlds](library/worlds.md) |
| Make sprites, icons or 2D levels | | [2D art](library/2d.md) |
| Make exact parts or 3D prints | | [CAD](library/cad.md) |

## Make sound, video, websites and apps

| I want to | Guide | Tools |
|---|---|---|
| Add sound effects, music or voices | | [Sound](library/sound.md) |
| Make a trailer or video | [Storytelling](tips/storytelling.md) | [Video](library/video.md) |
| Write or edit a video essay | [Storytelling](tips/storytelling.md) | [Essays](library/essays.md) |
| Make a website that isn't generic | [Design rules](tips/design.md), [20 style prompts](library/webpage-prompts.md) | [UI](library/ui.md) |
| See what went wrong before | [Our mistakes](tips/own-mistakes.md) | - |
| Improve something I already made | [Revising](tips/revising.md) | [Browser tools](library/browser-tools.md) |
| Make a small tool, like Framehunt | [Making tools](tips/tool-making.md), [starter file](examples/html-tool/starter.html) | [Browser tools](library/browser-tools.md) |
| Make a desktop app | | [Apps](library/apps.md) |
| Study, code or write a paper | | [Study](library/study.md) |
| Find free assets and lessons | [Useful websites](tips/websites.md) | |

## Get better results from AI

| I want to | Guide | Tools |
|---|---|---|
| Stop AI saying "done" when it isn't | [AI problems and fixes](tips/ai-problems.md) | [Code safety](library/code-safety.md) |
| Help AI search the web better | [Searching](tips/searching.md) | [Search](library/search.md) |
| Run several agents, or ask better | [Agent teams](tips/agent-teams.md) | [Agents](library/agents.md) |
| Test prompts or give AI a memory | | [Prompts and memory](library/prompts-memory.md) |

**Know the name already?** See [every tool from A to Z](library/a-to-z.md).

## What the license labels mean

| Label | In plain words |
|---|---|
| **Open** | Free to use, also in things you sell. Keep the license text with any code you copy. |
| **Share-alike** | Free to use. If you release something containing its code, you may have to share code too. Art you make with the program is normally yours. |
| **Check first** | Has a limit, such as no selling or credit needed. The limit is written next to it. |
| **Look only** | No license given. Learn from it, but don't copy its code. |

This is a summary, not legal advice. I haven't tested these tools for safety, so be careful before installing one.

## Where things are

| Folder | What's in it |
|---|---|
| [library](library/README.md) | The tool pages, made for people |
| [tips](tips) | The guides |
| [repos](repos) | The same tools in short form for AI. **Edit these, not library.** |
| [skills/gamedev](library/game-skills.md) | Full instructions for game engines and systems |
| [prompts](library/webpage-prompts.md) | Website style prompts |
| [tools](tools) | The Roblox look checker and the page builder |
| [archive](archive/sources.md) | Where everything came from |

To add a tool, send an AI the link and say "Add this to AI-Utility, following full.md".
