# Slow game, big download, or release
**Use:** donmccurdy/glTF-Transform (MIT) for models, FFmpeg for sound and video, itchio/butler (MIT) for uploads.
**Do**
1. Measure first: frame time, draw calls, triangles, file sizes. Fix the largest one only, measure again.
2. Usual order: picture sizes, repeated objects as instances, hidden things switched off, fewer shadows.
3. Before release, start from an empty save on a phone-sized screen.
4. Name, first picture and first 5 seconds must show what the player does.
5. Credits for anything that needs them, inside the game.
**Check:** quick_check on the built game. Write the number before and after.
**More when:** still slow -> tips/optimization.md. Publishing -> tips/publish-checklist.md.
