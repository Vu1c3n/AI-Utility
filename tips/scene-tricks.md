# Scene tricks that make a small game look expensive
Ideas from [Eric Djavid's 20 cards](https://x.com/ericdjav/status/2138976034402062694), retold, plus two posts below. Pick one or two that fit the subject. All of them together is a new kind of generic.

## Light and color
- One warm light in a cold scene, placed where the player must look. A second bright color ruins it.
- Low sun (about 10 degrees) behind the action: bright edges, long shadows. Noon is the default look.
- Two opposite color families, about 70/30. The player gets the strongest color.
- Wet ground: puddles smooth (roughness near 0.1), the rest rough (near 0.6). Never a mirror everywhere.

## Hide what you did not build
- Fog in exactly the sky's color, a row of dark silhouettes inside it, loading hidden behind it.
- A cloud layer with a few peaks through it replaces the ground in a flying game.
- Something 50 times your size, slow, partly lit, heard before it is seen. Never shown whole.

## Speed
- Field of view from about 70 to 95 as speed rises, blur at the edges only, slight shake near the top.
- Ground needs ripples, lines or tracks sliding by. Flat color looks parked.
- Rain tilts with speed; wheels throw spray.

## One strong idea
- Everything from one material (paper, wool, wood) with visible thickness. One odd object breaks it.
- Cartoon: 2 or 3 light steps, dark outlines, about six colors. Not on top of realistic textures.
- Tiny hero in a normal room: camera at its height, everyday objects at true scale.
- Shallow focus makes things look like toys. Keep the path ahead sharp.

## Life
- Crowds as instances, each with its own delay, reacting to how you play.
- A passenger, coach or radio that reacts within half a second, about 10 lines per event, none repeated soon.
- Hands on screen that turn, brace and follow about 80 ms late.
- Menu over the real running game, not a video of it.
- Interface made from the world's own stuff and lit by the same light.
- Hits: about 60 ms freeze, flash and sparks at the contact, camera push the same way. Bigger only for heavy hits. Numbers: tips/combat-feel.md.

## "PBR materials" in a prompt
[xQc's tip, tested by Revizual](https://x.com/RevizualTV/status/2139070290365964605) went around because it works as a word: it makes the AI give surfaces roughness and metalness. On its own it still gets you invented textures. Ask for scanned color, roughness and normal maps (repos/materials.md), then check them.
Useful words for the same request, from [Felix Yang](https://x.com/gofelixpy/status/2138944255049728502): edge wear, surface imperfections, decals, micro-bevels, panel seams; contact shadows, ambient occlusion, bounce light, HDRI; ACES tone mapping, depth fog, slight bloom.

## See it running
[Ten scenes written in code only](https://maple-pebble-kite.potetos.workers.dev) by [Lauren Tan](https://x.com/poteto/status/2138743424945881331). Needs a good graphics card. Not opened or tested here.
