# Making Roblox games with AI
Libraries and tools: repos/roblox.md. Platform rules below were read from Roblox docs on 2026-12-31; recheck before release.

## Connect the AI to Studio
1. In Studio: Assistant > ... > Manage MCP Servers > Enable Studio as MCP server.
2. Assistant Settings > MCP Servers > Quick connect: turn on your AI app. Restart both.
- It can read and change any place you can open in Studio. Connect only apps you trust.
- Docs: https://create.roblox.com/docs/studio/mcp

## Build order
1. One sentence core loop; smallest playable version.
2. Gray-box test: movement, one action, one reward. No art yet.
3. Foundation: Rojo project, save system, one remote module, debug tools.
4. One system per milestone. Playtest, keep the old build, write what changed.
5. Once the loop is fun, art, UI and polish to the standard in tips/roblox-art-ui.md (required).

## Layout
- ServerScriptService: rules, saving, rewards. ReplicatedStorage: shared types, content data, remotes. StarterPlayerScripts: input, camera, UI.
- Content (spells, enemies, quests) as ModuleScript data, not code branches.
- Use --!strict and task.wait / task.spawn.

## Never trust the client
- Server decides damage, money, items, cooldowns and position limits.
- Check every remote argument's type, range, distance and rate. Numbers: reject NaN and infinity.
- Client sends intent ("cast fire at point"), never results.

## Saving
- ProfileStore or UpdateAsync with retry, session locking, autosave and BindToClose.
- Version the data. Never overwrite a save after a failed load.
- Developer products: grant in ProcessReceipt, return PurchaseGranted only after saving.

## Feel and performance
- Each action: wind-up, sound, VFX, hit reaction, camera response (tips/combat-feel.md).
- VFX and tweens on the client. Clean up connections; pool projectiles.
- Test phones and touch controls. Scale UI; keep clear of the topbar.
- Turn on StreamingEnabled for big maps and wait for parts that may not be loaded.

## Prompting the AI
- Give: goal, what exists, one feature, pass conditions, what must not change.
- Ask it to check current API docs, not invent asset IDs, and say what it did not test.
- Paste the full Output error, not a description of it.
- Test with 2+ players (Studio test server), a phone, and a rejoin to check saves.

## Release (who can play)
- 16+: account in good standing, 2+ days old, age check, content questionnaire.
- Select (9-15): also verified account, 2-step verification, 100 unique plays by highly engaged players in 60 days, rating up to Moderate.
- Kids (5-8): same, rating Minimal or Mild, plus a refundable per-game fee or 2+ months of Plus/Premium.
- https://create.roblox.com/docs/production/publishing/kids-and-select

## Claude plugins, if installed
roblox-dev (security, saving, testing, UI), luausmith (debug, performance), clipclip (launch checklist), game-ui-design (menus, HUD).
