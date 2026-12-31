# Roblox: how the agent learns what is wrong

## Hands-off loop (no input from the owner)
After one-time setup, the agent repeats this and does not stop to ask how it went:
1. Build one feature.
2. Start play through Studio MCP, then run a bot check: a test script walks the character, casts each spell, takes each quest, buys an item, dies, respawns and rejoins where possible.
3. Each step asserts a result and prints `[CHECK] name PASS` or `FAIL reason`. A step that times out is a FAIL (catches soft locks).
4. Read the console, take screenshots, record FPS and memory.
5. Fix failures and rerun all checks, so old features stay working.
6. After 3 failed fixes of one problem, log it, move on, and report it at the end.

Setup once: Studio open with MCP connected. The bot cannot judge fun; screenshots and timings (time to first action, first kill, deaths) are stand-ins.

### From live players, also hands-off
The server saves errors to a data store; the agent reads them later with an Open Cloud key (data store read only) from the owner's computer. Untested:
```lua
local ScriptContext = game:GetService("ScriptContext")
local store = game:GetService("DataStoreService"):GetDataStore("ErrorLog")
local pending = {}
ScriptContext.Error:Connect(function(message, trace)
	local key = string.sub(message, 1, 200)
	pending[key] = (pending[key] or 0) + 1
end)
while task.wait(60) do
	if next(pending) then
		local batch = pending
		pending = {}
		pcall(store.UpdateAsync, store, os.date("!%Y-%m-%d"), function(old)
			old = old or {}
			for key, n in batch do
				old[key] = (old[key] or 0) + n
			end
			return old
		end)
	end
end
```
No player names or chat are stored. https://create.roblox.com/docs/cloud

## While building (agent can do this itself)
- Studio MCP: start play, simulate input, read console output, take screenshots, fix, repeat.
- Print one line per check so failures are easy to search:
  `print("[CHECK] cast_fire PASS")` / `warn("[CHECK] save_reload FAIL", reason)`
- Keep a self-test script that runs on play in Studio: required objects exist, content data is valid, spells and quests load.
- Unit tests: jest-lua in Studio. Format and lint: StyLua, selene, luau-lsp (repos/roblox.md).

## Without Studio open
Simulators that need no Studio or login: repos/roblox.md, "Test loop without Studio". Order: rbx-headless, then luau-playtest, then an Open Cloud run for real-engine checks.
- Open Cloud Luau Execution runs a script on Roblox servers against an uploaded place and returns logs. Physics and the place's own scripts do not run there, so it is not a playtest.
- Use a private test place and a key limited to it. Never put the key in the repo or chat.
- https://create.roblox.com/docs/cloud/reference/features/luau-execution

## After publishing
- Creator Dashboard > Monitoring > Error Report: server and client errors, filter by version. Check before and after every update.
- F9 in game: live console.
- AnalyticsService: onboarding funnel (where players quit), economy and custom events. https://create.roblox.com/docs/production/analytics/event-types
- The agent cannot see the dashboard unless you paste or screenshot it, or let it browse while you are signed in.

## Error collector (untested starting point)
Server Script in ServerScriptService. Prints each new server error once, with a count you can inspect.
```lua
local ScriptContext = game:GetService("ScriptContext")
local seen = {}
ScriptContext.Error:Connect(function(message, trace)
	seen[message] = (seen[message] or 0) + 1
	if seen[message] == 1 then
		print("[ERRWATCH]", message, trace)
	end
end)
```
The same event works in a LocalScript. If you send client errors to the server, rate limit and cap their length.

## Player feedback
- Watch someone play without helping; note where they pause, die or quit.
- Ask three things: what were you trying to do, what confused you, would you play again?

## Report format for the agent
Error or symptom, steps to repeat, expected, actual, evidence, fix, retest result.
