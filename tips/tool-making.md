# Making tools
For small things that do one job: an HTML file, extension, script or desktop app. Short version: quick/tool.md. Starter: examples/html-tool/starter.html.

## The idea
1. **One job.** "I have X, I want Y." If it needs "and", it may be two tools.
2. **Fewer steps than today.** Count clicks and copied things before and after. No saving, no tool.
3. **Meet the material where it is.** Accept whatever he already has: a paste, a dropped file, a link, a screenshot.
4. **Finish the trip.** The result goes straight to where it is used next: copied, saved, or opened there.
5. **Good without settings.** Most people never change one. Remember the last choice.
6. **Honest.** Say what it cannot do, how sure it is, and what leaves the computer.
7. **Hard to hurt yourself.** Originals are never changed. Undo beats "are you sure?". Running it twice does no harm.
8. **Small enough to change.** One readable file that an AI can read whole is easier to improve than a clever one.

## Which kind
Need | Make
Convert, check, view, edit something he gives it | One HTML file
Act on pages he visits, or right-click something | Browser extension
Many files, a schedule, another program's job | Script with a double-click starter
Real folders, secrets, several tools together | Desktop app (Electron, quick/app.md)
An AI will use it | Command: prints problems only, exits with an error code, has a dry run
Start as an HTML file. Move up only when something in the table below stops you.

## What a double-clicked HTML file can do
Tested in Chromium 159 on 2027-01-02. Other browsers differ.
Works | Does not
Code and styles inside the file | Loading another file beside it with fetch, or as a module
A worker made from text (Blob) | A worker from a separate file
localStorage and IndexedDB | Private file system (OPFS), service workers, SharedArrayBuffer
Files he picks or drops, WebAssembly | Reading pixels from a picture beside the file
Web services that allow every site | Services that only allow certain sites. The page's origin is "null"
Picking files, copying, encryption functions exist | Some need a click or permission first: always have a fallback

- **All local HTML files share one storage.** A second file read what the first had saved. Start every name with the tool's own, and never store a key there. Ask for it each time, or use a desktop app's safeStorage.
- A chat preview is stricter than a file. It refused Framehunt's converter. Test where it will really be opened.
- It can't get around a login or a site that refuses. Design the handover: copy the picture, open the search page, say "press Ctrl+V".

## A ladder for every risky part
Framehunt's videos: play it directly, else convert it in the page, else say which file to save and how. Write all the rungs before building the first. Each message says what happened and the next thing to do.

## Building it
- Try the riskiest part alone first, ten lines, in the real place.
- Small libraries go inside the file. Big ones (FFmpeg is about 31 MB) download when first needed: say the size, pin the version, keep a copy.
- Anything over half a second runs in a worker with progress and Stop. Set a size limit and say it. Keep big files as files: showing one in a text box freezes the page.
- Outside services change. Keep them in one list (name, address, what it takes, date checked), so a dead one is a one-line fix. Handle slow, busy, limit reached and changed answers separately.
- Text from files, pages and people is shown as text, never as HTML. If it must be HTML, clean it with DOMPurify.
- Settings he may want to share go in the address after #. Never private things.
- Version and date in the file. Give him the source if the file is built from parts.
- Keyboard: Ctrl+Enter runs, Escape stops, Tab reaches everything.

## Its look
A tool has a subject too (tips/design.md). Framehunt became a film editing table. The main thing fills the screen and the next step is the clearest control. Empty, working, failed and done are four designed states.

## Before handing it over
Opened by double-click. Then: nothing, one, many, huge, wrong type, damaged, odd names, no internet, twice in a row, stopped halfway. Do the real job once with his kind of file. Write what was only tested with fake answers.

## More
[Simon Willison's HTML tool patterns](https://simonwillison.net/2025/Dec/10/html-tools/), with over 150 examples in simonw/tools. He keeps keys in localStorage, which is fine on a website of your own and not in a file opened from disk. [Command Line Interface Guidelines](https://clig.dev/) for errors, dry runs and repeat-safe actions.
