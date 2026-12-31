# Before You Publish

Short rewrite of David Norman's "50 checks for game developers" ([post](https://x.com/1DavidNorman/status/2138325847056544116)). His pictures have an example test for each.

## Design
- Is there still a choice to make after the controls are mastered?
- Can a new player say why they lost, and was there enough warning?
- Does one tactic beat every enemy?
- Do rewards and items change what the player does next?
- Is it fun before the tutorial ends? Are risky shortcuts worth it?
- Can buying and selling make unlimited money?

## Marketing
- Can a stranger tell what you do from the thumbnail, or from a muted clip?
- Does the trailer show what the player can actually do early?
- Is a screenshot recognizable next to similar games?
- How many taps from a clip to the demo? Does the pitch fit the audience?

## Planning and scope
- Test the riskiest assumption first and set a pass mark for the prototype.
- Cut rooms that teach nothing new. Find the longest step from edit to release.
- What is the smallest complete game? Can one system be removed?
- Count the art, translation and testing each promise adds.
- Reuse a room with a second goal. Watch for features that became a second game.

## Technical
- Saving works offline, and old saves survive a new build.
- The busiest scene holds frame rate on the weakest device.
- A fresh checkout builds. Seeds replay the same level.
- Swapping input devices works. Jumps match at 30, 60 and 120 FPS.
- Fast shots cannot pass through walls.

## Testing and communication
- Check the test device's controls first. Items read without color.
- A new player knows what to do with no coaching; breaking the intended order works.
- Pausing or interrupting does not lose money or progress. Old fixes still hold.
- Ability text has one meaning. Locked buttons say what is missing.
- Bug reports include a clip, build number and the player's own words.
- Changes and the reasons for them are written down.

## Tools
- Time the slowest edit-to-play step. Tune values without rebuilding.
- The project survives a missing plugin, and old builds can be rebuilt.
- Replace manual steps that keep causing mistakes. Show hitboxes when an attack misses.
