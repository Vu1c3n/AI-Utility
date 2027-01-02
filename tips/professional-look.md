# Professional art, UI and UX
Required for games and interactive scenes, any engine. Every game also needs tips/game-must-haves.md. The owner judged several rounds of two demos; these are the principles behind his notes, and the harbor cases are only examples. For Roblox, also follow tips/roblox-art-ui.md.

**The idea: everything on screen must be believable as a place someone uses, and every action must look and feel like the action.**

## Ask these about every object and action, not only the focal point
| Principle | Ask | Example that failed |
|---|---|---|
| A true fact can still look wrong | Would someone who never saw the reference call it a mistake? Then drop it or make it obvious | turf roof |
| Everything must be able to do its job | How do people get in, use it, fix it, move goods through it? | building with no door |
| Design the traffic first, decoration second | Can I trace the whole route of each person, vehicle or enemy? | dock with no way in for boats |
| Place evidence of people, not clutter | Who uses this spot daily? What did they just put down? | bare porch |
| Wear follows contact | Where do hands, feet, water and sun touch? Wear there, cleaner elsewhere. Even wear looks fake | spotless shop |
| Shape says what it does before words do | With labels blank, can I still tell the controls apart by outline? | all-rectangle UI |
| Ask the world to show it before adding an interface | Is there an object here that already shows this? | floating goal bar |
| Show the tool and the link from player to result | Can I see what I hold, what it touches and how they connect? | fishing line with no rod |
| The input copies the shape of the real action | Muted and without words, is it clear what activity this is? | fishing by pressing a button |
| Pressable things look pressable, labels look fixed | Cover the words: which of these would a stranger press? | bell buttons that looked like signs, number labels that looked like buttons |
| Detail comes from real surfaces | Is there a scan or photo behind this surface, or only code? | 1.4 KB "gloss paint" |
| Sound has a body | What object makes this sound, how heavy is it, where is it recorded? | beeps for bells |
| One camera for everything | Twice as far away, is it half as big? Do lines thin and arcs follow too? | float that never shrank |
| One light for everything | When light changes or a lamp passes, what stays the same color? Fix it, including what the player holds | rod that ignored sunset |
| Things in the world are made of the world | Would it make sense if the game had no interface? Give it support, shadow and a job. Show it can be used by movement, light and placement, not a frame and key icon | store sign that looked like a button |

Scene and overlay built separately will show their joins. List everything drawn over a scene and check each item for the same camera, light and materials.

**Approved examples:** examples/repair-bench (9.4/10). Ask for a score after each delivery, and what kept it from a 10.

## Design the main action
1. Write the real beats. Fishing: swing back, throw, wait, strike, fight, land. Mining: swing, crack, pry, collect.
2. Give each beat an input with the same feel: build-up = hold, release = let go, struggle = push and ease off, snap decision = quick press.
3. Put the state in the tool (rod bend = tension), not in a bar.
4. Give each beat a choice. If one input held all the time wins, it is a button, not an action.
5. Test with simulated players: careful, slow, mashing, only-holding. Results must differ.
6. The first try cannot fail. A gentle mode keeps the action and removes the risk.

## Art
- Work from real photos or strong reference art. No clear reference means no complex object or enemy.
- Big shapes and one focal point first; check small and in grayscale. Large quiet areas, some medium shapes, little fine detail.
- No flat color. Bevel visible edges. Equal detail level. If two objects look like different games, redo one.
- One main light with a reason, cooler shadow side, haze for distance.

## UI
- Rank what the player must know, build the top item first, remove until something breaks.
- One meaning per object (slate = goal, box = what you own, tag = price). At least three different outlines per screen, each from a real object.
- Limits of in-world UI: text 14 px or more, contrast 4.5:1, tap areas 44 px. Use plain text where misreading costs the player.
- Anything bought visibly changes the world or the tool.

## UX
- One goal, one next step. Every action answers at once in picture and sound.
- Mistakes say what happened and what to do. Prefer undo to "Are you sure?".
- Mouse, touch, keyboard and gamepad reach everything. Test six screen sizes and the largest text.
- Instructions disappear once the player has shown they know them.

## Owner approval: required
1. Finish one corner and the main action to final quality. Look at it, run the table on everything, fix what fails.
2. Show the owner screenshots, or something playable, and ask for art, UI and UX scores out of 10 with notes. Do not build the rest until he approves. Never approve for him or treat your own or another AI's score as approval.
3. Turn each note into a principle, then fix the cause everywhere. "No door here" means checking every building, path and container.
4. Show the finished look for approval too. If he is away, stop at "awaiting your approval" and continue only with work that does not depend on the look.
5. If a note teaches something new, offer to add it to this table.

Sources and photo credits: archive/sources.md, "Professional look".
