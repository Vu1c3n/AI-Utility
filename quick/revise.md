# Change something that already exists
**Use:** this card first, then the card for its kind. `python3 -I tools/compare_versions.py OLD NEW --shot both.png`
**Do**
1. Copy the original somewhere safe. Use it before reading its code. Save a picture or output as "before".
2. List what it does now: controls, keys, saved data, files, and other things that connect to it.
3. Sort his words into change, remove and keep. Anything not mentioned is keep. One pass condition per change.
4. Pick the smallest job that does it: fix, trim, add, restyle, restructure. Rebuild only if he asks, or the base blocks the goal.
5. Something looks odd? Find out why it is there before removing it.
6. One kind of change at a time: never behavior, structure and look together. Edit in place, do not rewrite whole files.
7. A complaint is an example. Find the cause, then fix every place that has it.
8. Old saves, settings and links must still work.
**Check:** compare_versions: every MISSING line is meant, renamed or a mistake. Then do the main job by hand in the new one, with old saved data.
**Report:** changed, kept, removed, not tested.
**More when:** rebuild, removal, no source, or round two failed -> tips/revising.md.
