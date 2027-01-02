# Revising something that already exists
For changing, fixing, restyling or rebuilding a game, page, tool, model, video or essay. Short version: quick/revise.md.

## Why AI revisions go wrong
- A feature quietly disappears because the file was written again from memory.
- The look was asked for, and the behavior changed too.
- The one example he gave is fixed and its twins are not.
- The built file is edited, and the next build erases the change.
- It opens fine for a new user and breaks for someone with old saves.
- It is called better without being compared.

## 1. Understand before touching
- Keep an untouched copy, or a commit. Work on another.
- Use it as a person first. Write down the main job and how many steps it takes.
- Find the real source. Signs of a built file: lines thousands of letters long, a generator note, a build script nearby. No source? Split it into readable parts once, prove the split gives the same result, and only then change things.
- Read what explains it: README, git log, comments, past chats. Code that looks pointless is often a fix for something. Test what breaks without it, or keep it.
- List what it touches: extensions, other files, saved data, links people have.
- Record what it does **now**, right or wrong, for a few normal and odd inputs. That is your safety net. Correct wrong behavior as its own change.

## 2. Choose the size of the job
Asked for | Do | Leave alone
Fix | Reproduce, find the cause, smallest change | Look, names, structure
Trim | Take out completely (part 4) | Everything that stays
Add | Fit its existing way of doing things | Habits people already have
Restyle | Same controls and words, new look. Name three directions first | Behavior, keys, saved data
"Make it better" | Use it, list the five worst faults, do those | What he has praised
Speed | Measure, fix the largest cost, measure again | Results must be identical
Restructure | No visible change at all | Look and behavior
Rebuild | Part 5 | The old one, until the new one wins

Two rounds fixed nothing? Go back to the last good copy and look for a different cause. Do not stack fixes.

## 3. Make the change
- Order: behavior, then structure, then look. Save a version after each, so one can be undone alone.
- Keep names of saved data. If they must change, read the old name, write the new one, and leave the old until it works.
- Keep controls where hands expect them. Moving one is a change worth telling him about.
- Each thing he reports gets one line: what he said, the cause, where else it happens, how it was checked.
- His newest words win over old notes. If they clash with something he liked, ask once.

## 4. Removing things
A removed feature leaves traces. Look for its button, page, code, keys, help text, saved data, downloads, and mentions in the README. Say what happens to what people saved in it. Do not bring it back in a later round: write it in the project's notes as "removed on purpose".

## 5. Rebuilding
Worth it only if he asks, the base cannot do what is wanted, or nobody can follow it after an honest try.
1. Write the keep list from the old one (compare_versions prints most of it). He agrees to what is dropped.
2. Take over what worked: numbers that took tuning, wording, edge cases, file formats.
3. Build the riskiest part first. Use it with real old data early.
4. Run both on the same inputs and explain every difference.
5. The old one stays until the new one does everything on the list.

## By kind
Kind | Also check
Game | Old saves load. Tuned numbers, controls and hit timing unchanged unless asked. Win one round by real input
Roblox | Names in DataStores and RemoteEvents, attributes set in Studio, place edits that are not in the code
Webpage | Old links, page title, forms, phone width
Tool | Every input and output type it took before, shortcuts, saved settings, connected extension
3D or picture | Same size, origin, names and material slots, or the game using it breaks. Same camera for before and after
Video or sound | Same length, loudness and frame rate. Cuts on the same beats unless asked
Essay | His voice and argument. Change what was asked, mark anything else as a suggestion
Repo or docs | Links, names other files point to, examples still true

## 6. Show it
Before and after, same view, side by side. Then four short lists: changed, kept, removed, not tested. If it got worse somewhere, say so.

## Seen in our own work
- Tail Lamp, second version: compare_versions listed two labels and three ids as missing. Checked one by one: renamed, replaced by something better, or only for testing. The list finds candidates, you decide.
- Keep the White: the rules passed and two parts could not be played. Use the real controls.
- Framehunt: a gallery and an Interests tab were built, then removed at his request. Extras outside the main job cost two rounds.

Sources: the idea of recording present behavior before changing it is from Michael Feathers, Working Effectively with Legacy Code, and finding the reason before removing is Chesterton's fence, as retold by [8th Light](https://8thlight.com/blog/find-value-in-legacy-code/). Full method as a skill: wondelai/skills (MIT), working-with-legacy-code.
