# Combat feel
## Combat feel: 20 tricks
Source: [Jessica74087045](https://x.com/Jessica74087045/status/2138085409858994182)
1. Hitstop: Freeze attacker and target 2-5 frames on a real hit, longer for heavy. Avoid: Pauses that stall combos.
2. Anticipation: Short wind-up pose, longer for charged attacks. Avoid: Making every attack slow.
3. Follow-through: Weapon keeps moving, then a short recovery. Avoid: Snapping back to idle.
4. Impact flash: Target flashes 1-3 frames. Avoid: Bright full-screen flashes; offer a reduced setting.
5. Squash and stretch: Squash on the hit axis, spring back. Avoid: Deforming the collision box.
6. Screen shake: Short, fading shake on big hits, adjustable in settings. Avoid: Shaking on every hit.
7. Camera kick: Small nudge in the strike's direction. Avoid: Losing sight of the enemy.
8. Hit sparks: Brief particles at the contact point. Avoid: Spawning them at the target's center.
9. Knockback: Push along the attack, stop at walls. Avoid: Light hits pushing foes out of combo range.
10. Hitstun and stagger: Short interrupt with a recoil pose. Avoid: Endless stun-locks.
11. Attack trails: Fading arc that matches the real reach. Avoid: A huge arc on a tiny hitbox.
12. Active frames: Damage only mid-swing (example: 7 wind-up, 4 active, 9 recovery). Avoid: Hitbox on through recovery.
13. Input buffer: Remember an early press briefly, use it once. Avoid: A buffer so long old inputs fire.
14. Forgiving hitboxes: A tiny margin so visible near-contact counts. Avoid: Invisible extra reach.
15. Cancel windows: Some moves cancel into dodge, block or attack in set windows. Avoid: Canceling on any frame.
16. Layered hit audio: Whoosh on swing, crisp contact and low thud on hit. Avoid: Impact sounds on misses.
17. Combo escalation: Each hit in a chain gets more payoff; reset when the window ends. Avoid: Weak openers.
18. Enemy telegraphs: Clear pose or sound, then a punish window. Avoid: Same cue for different timings.
19. Perfect parry: Timed block gives flash, pause and a counter opening. Avoid: A window as wide as a normal block.
20. Finisher slow motion: Brief slowdown on a decisive hit only. Avoid: Slow motion on every enemy.

## Boss fights (from [Fanrex's post](https://x.com/Oxfanrex/status/2138058407961862398))
- Get the dodge right first, tune timings while playing, and let someone else test.

### Ten boss mechanics (from [Jessica Daniels' cards](https://x.com/Jessica74087045/status/2139137727090311550))
Pick two or three per boss. Every one follows the same rule: show it, let the player answer, show the result.
1. Phase change: teach a move first, then at half health change one rule about it. Not every attack at once.
2. Weak point: hits on armor clang; it opens just before its own attack. If it glows, it must be hittable.
3. Telegraph: readable pose, marked floor, aim locked before the swing, damage only on contact.
4. Summons: visible eggs that can be broken in time. Limit how many are alive.
5. Stagger: a second meter; full means a fall and a big opening. Start the recovery clock after the fall ends.
6. Breaking arena: damage shows before the floor goes. Always leave a way back to the boss.
7. Recovery: the strongest attack leaves it open. Do not cancel that when the player comes close.
8. Interrupt: a visible cast that a named move can stop. Interruptible and uninterruptible casts look different.
9. Breakable part: cracks, comes off, and that attack is gone for good.
10. Enrage: a visible clock, one penalty, and a slow careful player can still win.

## Starting numbers (from [Demetrius' post](https://x.com/Demetrius_Grego/status/2138394363722117586); tune by playing)
Frames at 60 fps.
- Attack phases: wind-up 6-8 frames light, 16-24 heavy; hitbox live only 2-4; long recovery on strong moves so a miss can be punished.
- Hitstop: 2-3 light, 5-7 heavy, 10+ parry or KO. Freeze the two fighters only, not particles or camera; a 2-4 px jitter helps.
- Input buffer 100-150 ms; newest input wins. 300 ms or more fires stale actions.
- Cancels: only in tagged recovery windows, blending over 2-3 frames.
- Telegraph: hold the wind-up, then snap; flash and sound 250-400 ms before impact.
- Dodge i-frames: start on frame 1, last 200-300 ms, then leave a vulnerable recovery.
- Parry: first 120-180 ms of a block; reward with a stagger.
- Attack hitboxes 10-20% past the visual; player hurtbox slightly smaller.
- Hit reaction follows the strike direction; light and heavy hits get different shake and sound.
- Crowds: 1-2 attack tokens. Others circle or taunt. Avoid attacks from off screen.
## Effects in numbers
From [KyLove's 10 cards](https://x.com/Kong_Hank/status/2138796093857239182) and [Artun's 12](https://x.com/boilerplatedev/status/2138417351036985623). 60 fps. Give an AI one or two at a time.
- Over about 120 ms of hitstop reads as lag. Keep reading input during the freeze; feedback never blocks control.
- Flash: bright white 2 frames, fade over 3-4, by changing a shader value, not swapping materials. Different color for a block.
- Slash: tapered arc, hot core to dark edge, breaking up as it fades, 15-20% wider than the blade.
- Black-and-white impact frame: one frame, only for parries, guard breaks and boss kills. Add an off switch.
- Shake: along the hit, dying out fast, roll under 1.5 degrees, strength slider. Slams kick down first.
- Swing: about 40% wind-up, 2-3 strike frames with a smear, overshoot, settle. Player wind-up under 0.1 s, enemy 0.3-0.8 s.
- Sparks: 12-20 stretched ones in a 35 degree cone plus 4-6 dark flecks, gone in 0.4 s. Slams add dust, debris and cracks that stay 2-4 s.
- Squash to about 72% keeping volume, back in 0.15-0.22 s.
- Zoom: 3 degrees in on wind-up, 6-8 out on release, back over 0.25 s. Separate slider.
- Damage numbers: 0.6 s, merge hits within 0.2 s.
- Sound: click, body and thump, pitch varied 5%, music dips briefly.
- Jumping: 0.1 s grace after an edge, 0.12 s for an early press.
