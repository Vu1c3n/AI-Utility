# agents: owner/repo | what; use | license

## Design and testing
Donchitos/Claude-Code-Game-Studios | Claude Code setup that takes a game from a short brief; Planning and building step by step | MIT
luisMDev/game-mechanics-skill | Claude Code skill with 20 engagement mechanics; Making a loop more fun | !none
ramenvr/autopilot | Playtester that learns your game; Finding bugs and exploring levels | Apache

## Unity
CoplayDev/unity-mcp | Connects AI assistants to the Unity editor; Building scenes and scripts | MIT
undreamai/LLMUnity | Language models inside Unity; Characters you can talk to | Apache
MirrorNetworking/Mirror | Networking library for Unity; Online multiplayer | MIT

## Godot
Coding-Solo/godot-mcp | Lets an agent run Godot and read debug output; Building and fixing by asking | MIT

## Claude setup and memory
anthropics/claude-code | Anthropic coding agent; Running the other tools here | !Anthropic commercial terms, not open source
anthropics/skills | Example skill folders for Claude; Templates for your own skills | !Check each skill folder
modelcontextprotocol/servers | Reference MCP servers; Connecting Claude to local tools | Apache
poteto/brainmaxxing | Markdown memory vault and skill upkeep for Claude Code; Keeping project rules between sessions | MIT

## Agent pipeline tools
anthropics/anthropic-sdk-python | Python library for the Claude API (paid, needs a key); Your own agent scripts | Apache library
treeverse/dvc | Versions large files next to git; Models and textures | Apache
opencv/opencv | Image analysis library; Comparing model renders with references | Apache

## Game skill packs
gamedev-skills/awesome-gamedev-agent-skills | 82 game dev skills for 12 engines incl. Roblox, with a build-and-playtest loop; Better agent game work ; Full copy in skills/gamedev/ | Apache
## Working style
cursor/plugins | Open folder pstack: Lauren Tan's skills for expert wording, design choices, attack-testing answers and proof; Better prompts and checks | MIT in pstack; check other folders

## Build whole games by asking
SummerEngine/summer | Game engine, command line and MCP tools for agents. Downloads a 660 MB app; Full games by asking | MIT
genex-games/genex-desktop | Desktop app that builds in Unreal, Unity, Godot, Roblox or three.js. Windows version is an unsigned preview; One app for many engines | MIT
IvanMurzak/Unity-MCP | Unity skills and tools with a build and test loop; Another Unity option | Apache
IvanMurzak/Godot-MCP | Controls the Godot editor, written in C#; Another Godot option | Apache
fennaraOfficial/fennara-godot-ai | Chat window and MCP inside Godot; Asking without leaving the editor | MIT
a16z-infra/ai-town | Small town where AI characters live and talk; Studying AI characters | MIT

## Better coding agents
obra/superpowers | Skills that make an agent plan, test and review; Fewer half-finished builds | MIT
oraios/serena | Lets an agent find and edit code by symbol; Large projects | !Mixed MIT and GPL parts
ryoppippi/ccusage | Shows Claude Code token use by day and session; Saving tokens | MIT
anomalyco/opencode | Open coding agent that works with many models; Alternative to Claude Code | MIT
openai/codex | OpenAI's coding agent; Second opinion on code | Apache
OpenHands/OpenHands | Open coding agent with its own workspace; Long coding jobs | MIT
Aider-AI/aider | Coding agent in the terminal that saves each change to git; Small edits | Apache
wshobson/agents | Large set of ready agent roles and skills; Borrow one, do not install all | MIT
bmad-code-org/BMAD-METHOD | Planning method with roles from idea to code; Big projects | MIT
eyaltoledano/claude-task-master | Splits a plan into tracked tasks; Long builds | !MIT, may not be sold
gastownhall/beads | Task list that agents read and update; Work across many sessions | MIT
agentsmd/agents.md | The AGENTS.md format itself; Writing project rules | MIT
poteto/how | Explains how existing code works before it is changed; Old or AI-written projects | MIT

## Running many agents
matt-quant-heads-io/spool | Swarms with different ways of talking to each other; Experiments. The 109,000-agent run used eight H200 GPUs | MIT
poteto/noodle | Runs a team of agents from skill files; Automated pipelines | MIT
openai/symphony | Turns tickets into separate agent runs; Automated pipelines | Apache
openai/openai-agents-python | Library for building agents; Your own agent app | MIT
openai/openai-guardrails-python | Checks on what goes in and out of an AI; Chat apps for other people | MIT
openai/codex-action | Runs Codex inside GitHub Actions; Automatic reviews | Apache
max-sixty/worktrunk | A separate working folder per agent; Two agents on one project | MIT or Apache
tmux/tmux | Many terminals in one, keeps running; Long jobs on Mac or Linux | ISC
e2b-dev/E2B | Cloud sandboxes for running AI code. Needs an account; Untrusted code | Apache
langfuse/langfuse | Records what an AI app did and cost; Finding waste | !MIT except enterprise folders
karpathy/llm-council | Several models answer, rank each other, one sums up; Hard questions | none
karpathy/autoresearch | Agent that runs and measures its own experiments; Idea to copy | none
