# What every game ships with
Required for every game, any engine, any size. Each part comes from a note the owner gave on a finished game that lacked it.

## 1. Loading screen
- It is the first thing drawn, before the big files. In a single HTML file put the script at the end of the body, or the page stays blank while it is read.
- Progress is measured from what has really arrived, never a timer. Say in plain words what is happening. On failure say what went wrong and what to try.
- Make it from the game's world (a train pulling in, not a gray bar), and hand over to the title without a jump.
- Draw every large model once before removing it, in steps with a pause between, so the bar keeps moving and the first look round does not stutter.
- Decode sound here too. Start it on the first click, since browsers block it before.
- Roblox: a LocalScript in ReplicatedFirst that calls `RemoveDefaultLoadingScreen` and shows `ContentProvider:PreloadAsync` progress for the few assets needed first, not the whole game.

## 2. Tutorial that is part of the world
- Someone in the world teaches, for a reason that fits the story (the man going home hands over the shift). No pop-up cards, no pausing, no list of controls.
- The real objects, with no risk. Order: see it, do it once, meet one thing going wrong and learn why, then put it back.
- Each step waits for the player's hands and accepts being done early. Once done, stop pointing at it, even if the teacher is still talking.
- If nothing happens for about 9 seconds, say it again in other words and light the object itself.
- Name the control for the device in use: click, tap, key or pad button.
- Can be skipped from the title and during. The first real task after it is the easy one just practiced.

## 3. Buttons look pressable, labels look fixed
- Cover the words. Can a stranger tell which things can be pressed? If the label looks more pressable than the button, swap their shapes.
- Pressable: stands out from its surface, has a rim and a gap around it, looks touched by many fingers, moves in when pressed. Label: flat, held by screws, or painted on.
- Put the button where the hand goes and print its name on its own rim.

## 4. Signs and plates are objects
Look at a photo of the real one first. Build what it is made of: thickness, raised edge, raised or engraved letters, screws, chips down to the metal, dirt in the corners. Text pasted on a flat rectangle reads as fake at any resolution.

## 5. Textures from scans, not from code
- Start at the CC0 shelves (repos/materials.md, first section). Code is for recoloring, wear masks and mixing, not for inventing wood or iron.
- Every surface near the player needs color, roughness and normal maps, at the real size in meters.
- Quick check: list the texture files by size. A 1 to 2 KB "paint" texture is a flat color with a name.
- A part that stays black however much light you add is probably inside out. Check that closed shapes have positive volume before baking.

## 6. Sound from recordings
- Search recordings first (repos/sound.md). Sound made in code suits retro games only. Bells, engines, metal, wood, water, weather and animals made in code sound fake.
- Write down what physically makes each sound, then layer recordings of those parts: lever = catch, dragging rods, then heavy iron dropping home.
- Slowing a recording makes the object sound bigger. Compare its main tones with a recording of the real thing.
- Keep the source files, the cutting script and the license of each clip.
- Agents cannot hear. Say "not checked by ear" and ask the owner to listen.

## 7. Codes, rhythms and sequences
- Show them as shapes at the button to press: one dot per press, a gap for a pause. Dots fill as the player presses, then turn green, or show what was wrong.
- Before the first press, play the rhythm on the dots and the button itself.
- Judge the count, not the timing, unless timing is the challenge. Never make the player remember a code chart.
- When two answers are possible show both with their meaning, and do not hint which is right.

## 8. Voices
- If someone explains, let them speak. Small local models are enough (kokoro in repos/sound.md).
- Keep every line in one file that makes both the audio and the captions, so they cannot differ. Captions always on, voices can be turned off.
- One voice per person, treated for where they are (a telephone sounds like one). Answers to the player's own action may interrupt; routine talk waits.
- Short sentences. Generated voices need a person to listen for odd stress.

## Before saying done
Play from a cold start: loading, title, tutorial, first real task, with each input device. Roblox games: tools/roblox_look_check.py checks for a loading screen and sounds.
Worked example of all eight: examples/tail-lamp/PROCESS.md, section 9.
