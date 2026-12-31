# Roblox: how the agent learns what is wrong

## While building (agent can do this itself)
- Studio MCP: start play, simulate input, read console output, take screenshots, fix, repeat.
- Print one line per check so failures are easy to search:
  `print("[CHECK] cast_fire PASS")` / `warn("[CHECK] save_reload FAIL", reason)`
- Keep a self-test script that runs on play in Studio: required objects exist, content data is valid, spells and quests load.
- Unit tests: jest-lua in Studio. Format and lint: StyLua, selene, luau-lsp (repos/roblox.md).

## Without Studio open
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
