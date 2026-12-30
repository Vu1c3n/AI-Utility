# Webpage Prompts

Twenty prompts for very different page styles. The tool picks are suggestions; none of these prompts has been built or tested here.

| Prompt | Good for | Tools from your list |
|---|---|---|
| Hot sauce shop | Online shop | motion, plinkfx |
| Cinema seats | Booking screen | motion, plinkfx |
| Eleven thousand metres | Scrolling story | None needed |
| Pocket thunder | Music toy | Tone.js |
| Perch stool | 3D product page | three.js, camera-controls, n8ao |
| Parcel tower | Arcade game | ZzFX, LittleJS |
| Fair rent | Drag calculator | konva |
| Endless wall | Generative art | None needed |
| Window seat | Shader scene | lygia (check its license), Tone.js |
| Pocket desktop | Interface with mini apps | plinkfx |
| The Harbour Sentinel | Editorial page and puzzle | None needed |
| Stretch | Type experiment | None needed |
| Junk drawer | Physics portfolio | matter.js (not on your list yet), plinkfx |
| Halden moonphase | Luxury product page | motion |
| Crow Hill | Illustrated guide | None needed |
| Report a pothole | Accessible form | None needed |
| Name your own stars | Explorable sky | three.js |
| Tiny town | Building toy | konva, plinkfx |
| Gig flyer maker | Image maker | konva |
| Departures | Animated display | plinkfx |

Most share one shape to reuse for your own: what it is and who it is for, then Function, Look and Avoid.

## Hot sauce shop

Store with a filter and a bag

```
Build a one-screen shop for a small-batch hot sauce brand called Scald, for people who buy with their eyes.
Layout: the shelf is the page. Each sauce is a full-height column of its own color, scrolling sideways.
Function: a heat slider folds away sauces hotter than you can take. Add to bag, change quantities, show how far you are from free shipping.
Look: fat rounded lettering, flat loud color taken from the peppers, bottles drawn in SVG.
Avoid: white product cards, star ratings, stock photos, invented reviews.
```

## Cinema seats

Seat booking

```
Build a seat picker for a one-screen 1930s cinema.
Layout: a curved seat map lit by the glow of the screen, with a real ticket stub underneath that fills in as you choose.
Function: switch showtimes, pick seats, block taken ones, charge less for the back rows, hold the booking. Seats must work by keyboard.
Look: plum and pale pink like velvet and old paint, marquee lettering for the title only.
Avoid: a grid of grey squares, a checkout form, a dark page with a neon accent.
```

## Eleven thousand metres

Scrolling story

```
Build a scroll story about how deep the ocean is, where one pixel is one metre and the page is really 11,000 pixels tall.
Function: a fixed readout shows depth and pressure. Water darkens at the true depths where sunlight fades and ends.
Content: nine stops, each a drawing, a name and one or two plain sentences. Only widely published facts, rounded.
Look: a bookish serif over the water. Leave the long empty stretches empty, because that is the point.
Avoid: sections that fade in, progress dots, cards.
```

## Pocket thunder

Drum machine with sound

```
Build a playable drum machine that looks like a chunky plastic toy sitting on a table.
Function: six sounds by eight steps, made with Web Audio and no sound files. Play, stop, tempo, swing, three starter beats, and a small LCD that draws the live waveform.
Look: teal plastic, coral table, one big yellow play button. Buttons look pressed when they play.
It must fit a phone with no scrolling, with pads big enough for thumbs.
Avoid: a dark studio interface, thin neon lines, tiny knobs.
```

## Perch stool

3D product builder

```
Build a product page for a wooden stool you design yourself, using three.js.
Layout: the stool is huge, in front of its own name. Controls sit in one strip along the bottom.
Function: drag to spin. Change seat color, wood, height and number of legs, and rebuild the model and price each time.
Look: a photo studio. The backdrop color changes to suit the seat, with a soft real shadow.
Avoid: feature lists, badges, a second section. If 3D is unavailable, say so and keep the options working.
```

## Parcel tower

One-button game

```
Build a one-button stacking game about balancing parcels, drawn on a low-resolution canvas in exactly two colors.
Function: a crane swings a parcel, tap or space drops it, overhang is sliced off, a perfect drop gets a small flash. It speeds up. Save the best score on the device.
Look: brick red on pale peach, dithering for every mid-tone, pixel lettering, a skyline that moves slower than the tower.
It should start in one tap and restart in one tap.
Avoid: gradients, a third color, a menu.
```

## Fair rent

Calculator you drag

```
Build a rent splitter for flatmates where the input is a floor plan instead of a form.
Function: drag the walls to resize rooms and watch each share change. Shared space is split evenly, and a private bathroom adds 8 percent. Shares must add up to the exact rent. Copy the result as text.
Look: white page, thick dark walls, one flat color per person used in both the plan and their total.
The arrow keys should move walls too.
Avoid: a stack of number fields, pie charts, a dashboard.
```

## Endless wall

Generated art to explore

```
Build an endless wall of posters that code paints, so no two walls match.
Function: drag in any direction and it never ends. Tap a poster to see it large. Repaint makes a new wall. Give a flick some momentum.
Art: eight kinds of poster and eight limited palettes, each poster drawn from a number so it can be recreated.
Look: a plain putty-colored gallery wall, so the posters are the only loud thing.
Avoid: a masonry grid, hover zoom, captions on every poster.
```

## Window seat

Realistic rain you can wipe

```
Build a full-screen view through a rainy window at night, painted live by a WebGL shader, with no images.
Function: drops bead, run and bend the light behind them. The glass fogs over, and wiping it with a finger clears a patch that slowly fogs again. Sliders set how hard it rains and the hour of day. A button adds rain sound.
Look: soft out-of-focus city lights. The interface is one line of text and a thin strip along the bottom.
Avoid: cartoon raindrops, a headline, any panel covering the view.
```

## Pocket desktop

Old computer with working apps

```
Build a tiny early-90s computer desktop that never existed, with its own look rather than a copy of a real system.
Function: windows drag, stack and close, and reopen from icons. Include notes, a paint program and a playable minefield game.
Look: chunky two-tone bevels, striped title bars, a dithered green background, pixel lettering.
On a phone, open fewer windows and keep the title bars easy to grab.
Avoid: smooth shadows, rounded corners, blur.
```

## The Harbour Sentinel

Newspaper with a crossword

```
Build the front page of a small-town newspaper that takes silly news completely seriously.
Layout: a real broadsheet, with blackletter masthead, column rules, justified text, a drop cap and one big picture in halftone dots drawn by code.
Function: today's date, stories that open up, and a small playable crossword that marks wrong squares.
Look: black ink on white only.
Avoid: color, cards, buttons that look like an app, tan parchment.
```

## Stretch

Type as the whole page

```
Build a page where the words are the entire design.
Function: type anything and it fills the screen edge to edge. Letters and lines nearest the pointer swell and the rest squeeze to make room. When nobody touches it, it moves by itself.
Look: one heavy condensed typeface, pure black and white, and a button that flips them.
Avoid: a third color, a logo, scrolling, any explanation.
```

## Junk drawer

Portfolio with physics

```
Build a portfolio for an invented product designer that is a messy desk drawer seen from above.
Function: every object can be dragged, thrown and knocked into others, using matter.js. Tap one and a paper note tells you about that project.
Look: realistic wood, metal, rubber and card drawn with gradients and shadows. Lifting an object raises its shadow.
Copy: dry, short and specific, one or two sentences a project.
Avoid: a project grid, an about section, skill bars.
```

## Halden moonphase

Luxury product, live

```
Build a product page for one invented steel watch, and nothing else on the page.
Function: it tells the real time, the moon window shows tonight's real phase, the stopwatch hands work, and the strap can be changed.
Look: a realistic watch in SVG with brushed steel, a sunburst dial, applied markers with shadows and glass glare. Quiet studio grey, thin lettering, lots of space.
Avoid: gold on black, a spec table, words like timeless or crafted.
```

## Crow Hill

Hand-drawn map

```
Build a trail guide that looks like a friend drew it in biro on lined paper.
Function: drag along the walk. A stick figure moves on the map, a marker moves on the height drawing, and the note changes to suit where you are.
Look: blue pen for the place, red pen for the route and remarks. Every line wobbles and is drawn twice. Handwriting throughout.
Avoid: straight lines, a map library, icons, tidy boxes.
```

## Report a pothole

Plain public service form

```
Build a council form for reporting a pothole that anyone can finish, including someone stressed, on an old phone, or using a screen reader.
Function: one question per page, plain error messages at the top and beside the field, Back that keeps answers, a page to check and change them, and a result that depends on what was said.
Look: large text, black on white, one green button, a very visible focus outline.
Avoid: placeholder text as labels, icons, progress animation, decoration of any kind.
```

## Name your own stars

Sky you can draw on

```
Build a night sky you can turn in every direction, with invented stars all around you.
Function: drag to look about, tap stars to join them with lines, then name your constellation and it stays in the sky. Undo works. Start with two silly ones already named.
Look: an old star atlas, with deep blue, faint grid lines, cream engraving-style lettering and slightly colored stars.
Avoid: glowing nebulas, purple, spaceships.
```

## Tiny town

Little city builder

```
Build a toy city on an eight by eight board, drawn in isometric view on a canvas with no images.
Function: pick home, tower, trees, lake or road, then tap or drag to place them. Things pop up with a small bounce. Count people and trees. A night button turns the lights on.
Look: matte clay blocks in soft pastels, three shades per block, on a peach table.
Avoid: money, goals, menus, realistic textures.
```

## Gig flyer maker

Punk collage you can save

```
Build a tool that makes photocopied punk gig flyers.
Function: type a band, the support acts and the place. Every letter becomes its own torn scrap with a random typeface. Rip it up makes a new version. Save it as a picture.
Look: xerox black, dirty white, one hot pink, tape, paper grain, a halftone speaker. Slightly crooked everywhere.
Avoid: neat alignment, templates to choose from, soft colors.
```

## Departures

Split-flap station board

```
Build a railway departures board with real split-flap behavior.
Function: each cell flips through the alphabet to reach its letter, rippling across the row. Trains leave and new ones arrive. Visitors can type their own message and watch the board flip to it.
Look: a heavy dark metal board on a concrete wall, white letters, yellow times, with color only for boarding and late.
Avoid: a plain table, scrolling text, fading letters.
```
