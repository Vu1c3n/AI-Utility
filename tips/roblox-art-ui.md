# Roblox art, UI and UX: required standard
Applies to every Roblox game made with this repo. Do not call the look finished until `python3 -I tools/roblox_look_check.py PROJECT_DIR` prints READY, which needs the owner's approval. Read tips/professional-look.md first: it holds the principles; this file adds the Roblox specifics. The usual failure is a world of code-made blocks with stock-font panels: working game, amateur look.

## 0. Studio decides what is possible
- Studio MCP connected: use `search_asset`, `insert_asset`, `generate_mesh`, `generate_material`, `upload_image`, and judge with `screen_capture`.
- Not connected: finish the game logic and UI structure, call the build a gray-box, say the art is not professional yet, and give the connect step (tips/roblox.md). Never pass off a simulator picture as the game.

## 1. Direction first: DESIGN.md
Fill these headings before any art: References (3+ real games or photos, and what to take from each), Palette (4+ hex, with roles), Type, Shapes, Materials, Lighting, UI, Signature. Follow tips/design.md; differ from its look log. Look at the references, do not rely on memory of them.

## 2. World art, in this order
1. Gray-box at character scale. Check the route, landmarks and camera view.
2. Beauty corner: finish one small area to final quality. Screenshot it beside the references. Run the question table on it, then get the owner's approval before building the rest.
3. Kit: walls, roofs, floors, trims, nature and props as meshes that share one shape language. Primitive parts are for blockout, collision and hidden structure.
4. Sources, best fit first: the game's own Blender models, then CC0 packs (Kenney, Quaternius, Poly Haven, ambientCG), then Creator Store items, then generated meshes. Mixed sources need the same palette, material and detail level, or they look pasted together.
5. Remove every script from inserted assets. Check the license. Log each one in ASSETS.md: `| id | what | source | license |`. Never invent an ID.
6. Materials: MaterialVariant for tiling surfaces, SurfaceAppearance for hero props. No default Plastic. Bevel visible edges; add trim, wear and ground contact.
7. Lighting: choose LightingStyle (Realistic or Soft), then sun angle, Atmosphere, Sky and gentle ColorCorrection. One warm and cool contrast, one focal point per view. Bloom low.
8. Set dressing: large, medium, small shapes; clusters, not even spacing; a story clue. Leave quiet space on routes.
9. Characters, animation and VFX follow the same style. Replace default movement if the theme needs it.
Budget: mesh limit 20,000 triangles; textures about 256 px for a 5-stud prop, 512 for 10, 1024 for 20. Reuse meshes and textures. Roblox's docs give under 1,000 draw calls and 1,000,000 triangles as an example for a weak phone; measure on yours.

## 3. UI
- List what the player must know now. Show only that; the rest opens on demand.
- Build the panel from the game's world (its paper, metal, cloth, signage) with real image or 9-slice art, not rounded dark boxes with a stroke.
- One display font and one readable font. Sizes: 14 minimum, body 16-18, clear jumps for titles. Avoid TextScaled: it ignores the player's text size setting.
- One spacing scale (4, 8, 12, 16, 24). Align everything to it.
- One icon set, same weight and angle. No emoji.
- Every button: normal, hover, pressed, selected, disabled, busy. The main action looks different from the others.
- Contrast 4.5:1, or 3:1 for large text. Never color alone.

## 4. UX
- Loading screen, tutorial, sounds: tips/game-must-haves.md is required. The checker fails a game with no loading screen.
- First 30 seconds: one goal, one action, one reward, no text wall.
- Phone first. Tap areas 44x44 or larger, clear of the thumbstick, jump button and top bar. Rearrange for narrow screens instead of shrinking everything.
- Touch, mouse and gamepad all reach every action. Use Activated; show hints for PreferredInput.
- Respect ReducedMotionEnabled, PreferredTextSize and PreferredTransparency.
- Every action answers within 0.1 s. Show empty, loading, error and can't-afford states. Confirm only costly choices.
- Close button in the same place on every panel; Back works; menus never trap the player.
How to build it: skills/gamedev/other-engines/roblox-ui/SKILL.md. Look problems: skills/gamedev/disciplines/game-visuals/SKILL.md. Feel: tips/game-polish.md.

## 5. Prove it
Capture in Studio play mode into `evidence/`: world-wide, world-player, world-detail, hud-desktop, hud-phone, menu-desktop, menu-phone (.png). Then have a separate reviewer agent, given only the screenshots, DESIGN.md and references, write `evidence/review.json`:
```json
{"captured_in": "Roblox Studio",
 "scores": {"silhouette": 0, "materials": 0, "lighting": 0, "cohesion": 0, "ui-hierarchy": 0, "ui-craft": 0, "readability": 0, "feedback": 0},
 "weakest": ["", "", ""]}
```
Scores: 1 default Roblox, 2 hobby project, 3 decent but generic, 4 could sit beside the references, 5 better than them. Judge what is visible, not effort. No reviewer agent: score it yourself and say so. These scores only help you find problems; AI judges looks worse than human designers do. Fix the 3 weakest things, recapture, rescore, up to 5 rounds.

Then the checker should say READY TO SHOW. Show the owner the screenshots and ask for art, UI and UX scores with notes. Fix the causes, show it again, and add this to review.json only after he approves, quoting him exactly:
```json
"owner": {"approved": true, "date": "YYYY-MM-DD", "words": "his exact words"}
```
Never write it for him, and remove it if the look changes afterwards.

A deliberate style choice may waive an A or U rule with a line in DESIGN.md: `Waive: A1 toy-brick world is the point`. Report every waiver. Evidence rules cannot be waived.

## Report to the owner
Paste the checker's last line, attach the screenshots, and list waivers and scores. NOT READY: fix it. READY TO SHOW: basics and evidence are there, awaiting the owner. READY: he approved.

## New surface controls (Early Access, announced 2026-12-11)
[Roblox's post](https://devforum.roblox.com/t/early-access-build-richer-more-believable-materials-coat-occlusion-and-new-surface-controls/5027583). Apply, then test in a copy: such places cannot be published or used in Team Create yet, and names may change. **Do not use in a game he will publish until it leaves Early Access.**
- SurfaceAppearance gets Roughness and Metalness (no map) or RoughnessScale and MetalnessScale (with a map), so one texture set gives matte, satin and polished versions.
- SpecularWeight: lower it for cloth and chalky paint. Metals go dark.
- Coat: clear gloss for car paint, varnish, glazed pots. Occlusion: darker seams and vents, from a map or from the normal map.
- They can change while the game runs, for example surfaces getting wet in rain.
