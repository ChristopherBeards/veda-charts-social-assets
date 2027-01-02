# veda-charts-social-assets

Public image host for VedaCharts social posts (Instagram, Threads, X via Buffer).

- Images are rendered from the VedaCharts brand templates and committed automatically by the daily social run.
- Layout: `YYYY/MM/<slug>.jpg`, 1080×1350.
- Buffer pulls each image from its raw URL when the post publishes, so **don't delete or rename files** until their posts have gone out.
- Reels: `video/YYYY/MM/<YYYY-MM-DD>-<slug>.mp4`, 1080×1920. The same rule applies: never delete or rename one.
- Nothing private lives here: only finished images that are posted publicly.

## backgrounds/

Space photos used as optional card backgrounds (NASA Image and Video Library). `credits.json` lists the source, credit line and license note for each. NASA-produced images carry no copyright but need credit; co-credited ESA/Hubble content is CC BY 4.0. Every card that uses one shows its credit line. No agency logos, and nothing implies endorsement.

## kit/reels: Reels

Short vertical films (1080×1920, 30 fps, 10 to 32 seconds) for Instagram and Facebook. There are three looks, and they take turns. A look is a set of materials, not a template: every film gets its own idea, pictures, colours, layout and ending.

```bash
cd kit && npm i
pip install --break-system-packages pyswisseph imageio-ffmpeg   # imageio-ffmpeg only if ffmpeg isn't installed
node reels/render.js my-film.json out/ --stills   # the checks, one picture per scene, and <file>-sheet.jpg with all of them
node reels/render.js my-film.json out/            # the same, plus the .mp4
```

The script prints a `FIX` line and makes no video if words are covered, too long, on screen too briefly, or under the app's buttons. It can't tell whether a film is good. Look at the sheet for that.

Keep three files for every finished film in `video/YYYY/MM/`: `<name>.mp4`, `<name>.json` (what made it) and `<name>-sheet.jpg` (what it looks like). Look at the latest sheets before designing the next one.

### What makes a film worth posting

1. **One idea that only fits this subject.** Say it in a sentence first: "Dec 23 is the closest full Moon of the year, so put it beside the farthest one at the same scale." If the sentence would work for any sign or planet, it isn't an idea yet.
2. **The first frame stops a stranger.** It's moving or odd, it's readable in a second, and it's about the viewer or something they know.
3. **Pictures do the telling.** Something happens in every scene: the crab knocks the lion off the page, the daylight goes out, someone renames the chat. A row of scenes with the same layout and different words is a slide show.
4. **It ends by asking for one thing:** send it to someone, go outside and look, answer a question. Use new words each time.

### The looks

| look | What it is | Best for | What makes it work |
|---|---|---|---|
| `atlas` | Creatures from an 1824 star atlas, cut out of paper and moved by hand | One sign, two signs, a story, a planet's character | The creatures act. Big type, flat colours, hard cuts, a different layout in each scene |
| `sky` | The real sky for a real time and place, with the old drawings lying on their own stars | Something in the sky that people can go and look at | It's true. One slow camera move with a surprise in it, and few words |
| `chat` | A group chat | Signs as people, everyday situations | It's funny with the sound off and without knowing astrology. Each person has a voice, someone gets teased, and the last line turns it |

Samples, in `kit/reels/samples/`. They show the fields and the standard. Never post one with the words swapped.

| Sample | Shows |
|---|---|
| `atlas-leo` | Creatures knocking each other away, and two strips of the zodiac sliding apart |
| `sky-supermoon` | Snowy ground, moonrise, a zoom, two halves of the Moon side by side, a change of date |
| `sky-sun-in-the-crab` | Switching the daylight off, two figures, a camera that pans and pulls back |
| `chat-nye` | Twelve people in one chat |
| `chat-leo-season` | Four people, a running joke, the chat's name changing |

### Sound

Choose the sound for each film, like its colours. Lively, funny and dramatic music are all fine. One thing went wrong once: the first full Moon film (2026-12-21) had a constant low drone with runs of bells, like meditation music, and it overpowered the film. So don't use that drone. This is not a reason to make other films quiet.

`atlas` has its plucked tunes and `chat` its pops. `sky` starts from faint night air and a few soft notes, at -26 LUFS; when a `sky` film's idea wants something livelier, add a sound for it. `lufs` sets how loud a look plays. Run with `--sound` to put new sound on a finished .mp4 without rendering the picture again.

### The Threads cut

Threads gets the same films as 3:4 video (1080 by 1440), because tall video leaves empty space in its feed:

```
ffmpeg -i <file>.mp4 -vf crop=1080:1440:0:130 -c:v libx264 -crf 21 -pix_fmt yuv420p -c:a copy -movflags +faststart <file>-threads.mp4
```

This keeps y 130 to 1570, so all the words survive. Look at frames of the cut. If a closing picture is sliced, move it up in a copy of the spec, render that and cut it.

### Fields shared by all

`look`, `file` (the output name). Text may use `<br>`. Keep words inside x 56 to 1024 and y 170 to 1530; pictures can go anywhere, including off the edge.

Pictures, for `what`: `aries` `taurus` `gemini` `cancer` `leo` `virgo` `libra` `scorpio` `sagittarius` `capricorn` `aquarius` `pisces`.

### atlas

`tune`: `a` to `d`. `beat`: seconds per note (.25; lower is faster). `scenes`, each with:

- `dur` (seconds), `bg` (a colour), `enter` (`right` `left` `up` `down` `none`: how the new sheet of paper arrives), `ink` (text colour, if not automatic).
- `words`: `text`, `size`, `y`, and optionally `x`, `w`, `align`, `color`, `style: "italic"`, `tilt`, `at` and `until` (seconds into the scene), `over: true` (allowed to sit on a picture).
- `art`: `what`, `x` and `y` (its middle), `w`, and optionally `tilt`, `flip`, `z`, `at`, `in` (`pop` `slap-right` `slap-left` `drop` `rise` `spin` `none`), `move` (`still` `sway` `scuttle` `bob` `charge` `spin` `drift`), `out` (`knock-left` `knock-right` `fall`) with `outAt`.
- Besides the creatures, `what` can be `sun`, `moon` (`phase`: 0 new, .25 first quarter, .5 full), `star`, `disc` (a planet: `color`, `bands: true`, `ring: "#colour"`), `label` (`text`, `size`, `color`) or `wheel` (`only`: the signs left in colour). `galaxy` (added 2026-12-20) is a paper-cut spiral galaxy: `color` (main arms, default gold), `color2` (thin inner arms), `arms` (default 2); pair it with `move: "spin"`.
- `strips`: the two-zodiacs strip, `{sign, y, at (degrees into the sign), shift, slideAt, top, bottom}`.

- Added 2026-12-25 (see `video/2026/12/2026-12-25-aquarius-turn-off-the-water.json`), all optional:
  - `water` (on a scene): a sea of paper waves, `{colors (up to 5, back to front), from, to, at, over}`. `from` and `to` are heights in pixels, so the water can rise or fall. The first layer is behind art with `z` 2 to 4 and the rest are in front, which hides whatever is below the surface.
  - Art `stream` (poured water, with `h`) and `podium` (1, 2, 3; `color`, `color2`).
  - `path` on any art: `[[seconds, x, y], ...]`, to move it from place to place. `until` hides it again. An art with `in: "none"` and its own `at` now waits for that time.
  - `sounds` on a scene: extra sounds such as `pour` and `splash`, timed from the start of the scene.
- Added 2026-12-27 (see `video/2026/12/2026-12-27-chart-for-your-car.json`), all optional:
  - Art `emoji` (`e`): any emoji as a paper cut-out with a cream edge.
  - Art `cabinet`: a card catalogue, three drawers to a row, `drawers: [[label, emoji], ...]`. From `from` seconds, one drawer opens every `step` seconds; `loop: true` starts again. `color` and `color2` are the wood.
  - Art `drawer` (`text`, `color`) and `drawer-back`: one big open drawer in two pieces. Give the back a low `z`, the front a high one, and put the contents between them.
  - Sounds `honk` and `ring`, with `d` for how many seconds they last.

- Added 2026-12-28 (see `video/2026/12/2026-12-28-aries-you-came-in-last.json`), all optional:
  - Art `bib` (`text`, `name`, `color`): a runner's number. Give it the same `move` as the creature under it, and `out: "fall"` to take it off.
  - Art `track` (`color`, `color2`, `run`: pixels a second that the lanes slide by, `finish`: where a chequered line crosses, in its 1300 units). Place it with `in: "none"`.
  - Art `lap`: the zodiac as a twelve-part running track seen from above, with the finish line between 12 and 1. Move a `sun` round it with `path`.
  - Art `baton`, move `gallop`, and the sounds `whistle` and `crowd` (`d`: seconds).

- Added 2026-12-30 (see `video/2026/12/2026-12-30-taurus-wheres-your-back-half.json`), all optional:
  - Art `sofa-back` and `sofa` (`color`, `color2`): a sofa in two pieces. Give the back a low `z`, the seat a high one, and put whoever is sitting between them.
  - Art `tape`: a strip of sticky tape, to hold two cut-outs together. Art `starfield` (`n`, `seed`): loose stars for a night sheet, a pattern and not a real sky.
  - Move `tug`: a sharp pull to the right and a slow slide back. Give it to everything that is joined together.
  - Sounds `moo` and `bleat` (`d`: seconds, `f`: pitch).
  - To keep a picture on screen while the words change, use one scene with `until` on the words. A new scene, even in the same colour, blinks.

- Added 2027-01-01 (see `video/2027/01/2027-01-01-gemini-we-can-see-your-feet.json`), all optional:
  - Art `costume` (`color`, `color2`): a bull costume with two people's bare feet under it. `walk: [[seconds, speed], ...]` moves the legs, `stretch: [[seconds, pixels], ...]` pulls the two halves apart.
  - Art `stage` (`color`), `curtain` (`color`, `color2`) and `poster` (`top`, `pic`, `text`, `sub`, `color`, `ink`, `ink2`; `|` breaks a line in `sub`): a theatre and its posters. The word check leaves `stage` and `starfield` out.
- Added 2027-01-03 (see `video/2027/01/2027-01-03-sun-is-the-dad.json`), all optional:
  - Art `dad`: an engraved Sun with glasses, a moustache, shorts and slippers. `arms` is `hips`, `reach`, `down` or `none`; `legs: false`, `shut: true` (eyes), `eye` (where it looks, in pixels), `color`, `color2`.
  - Art `earth` (hat and scarf), `thermostat` (`turn: [[seconds, degrees], ...]`), `lamp` (`off: true`), `chair-back` and `chair` (put a figure between them), `kundli` (an empty North Indian chart) and `stripes` (`color`, `color2`: wallpaper and floor; left out of the word check).
  - Art `bubble`: `text`, `size`, `tail` (percent from the left), `lean: "right"`.
  - `grow: [[seconds, scale], ...]` on any art, and the moves `shiver` and `snooze`.
  - Sounds `click`, `snore` (`d`) and `punch`.

Plain discs and wheels look generic. Give the creatures the main part.

### sky

- `len`; `when` (UTC, `2026-12-23T21:25:00Z`), `lat`, `lon`; `seed` (changes the notes and the trees).
- `cam`: steps of `t`, `look` (`"Sun"`, `"Moon"`, a planet, a sign, or `[RA, Dec]`) or `az` and `alt`, `x` and `y` (where on screen that lands; 540, 900), `zoom` (pixels per degree: 10 is wide, 26 normal, 60 or more is close), and `when` to run the clock forward.
- `day`: steps of `[seconds, 0 to 1]`, night to day. Around .35 is dusk.
- `ground`: `forest` `snow` `hills` `sea` `rooftops`; `treeDeg` (their height in degrees); `snowfall: true`.
- Added 2026-12-24 (see `video/2026/12/2026-12-24-birth-hour.json`), all optional:
  - `colors`: your own sky, `[[seconds, [top, upper, lower, horizon]], ...]` as hex colours. `day` still decides when the stars show.
  - `ground: "town"`: a street of small houses, coloured by day and lit at night. `home`: the compass point where a bigger house with its lights on stands.
  - `sunR`: draws the Sun as a disc with rays, this many pixels in radius. `trail`: hours of its path to draw behind it as dots.
  - `under`: `{from, to}`, the ground cut open to show the Sun on the far side of the Earth. Aim the camera at `alt` -34 with `zoom` about 7.
  - `dial`: the day as a wheel with twelve slices, `{from, y, r, turn (seconds for one trip round), bg, slices: [{h, n, c}]}`. The slices start at the right (6 PM) and go clockwise.
  - `clearStars: true` keeps stars out from behind the words. A word can have a `color`.
  - `pluck`: `{beat, notes, bass}`, a plucked tune in place of the soft notes. `sounds`: extra sounds such as `bird` and `cricket`. `lufs` sets the loudness.
- Added 2026-12-27 (see `video/2026/12/2026-12-27-starlight-from-1947.json`), all optional:
  - `hero`: one star made the subject, `{at: [RA, Dec], size: [[seconds, pixels], ...], color}`.
  - `beam`: light travelling from the `hero` star to the `home` house, `{from, land, to, years: [first, last], size, bow, color}`. The year counts up beside it.
  - `homeAt`: the house's windows stay dark until this second. `moonFrom` and `planetsFrom` hide the Moon and the planets until then.
- Added 2026-12-28 (see `video/2026/12/2026-12-28-plane-isnt-moving.json`), all optional:
  - `ground: "airfield"`: a runway with lights, a terminal and a control tower. `tower`: the compass point where it stands, or a list of them. `power`: `[[seconds, 0 to 1], ...]` turns the lights off and on.
  - `flights`: planes crossing the sky, `[{from, to, a: [x, y], b: [x, y], w, climb}]`, in screen places.
  - `hero.at` also takes a planet's name, so the subject can be a planet that moves from month to month when the `cam` steps change `when`.
  - `noSun: true` hides the Sun while the clock runs from one date to another.
- Added 2027-01-01 (see `video/2027/01/2027-01-01-another-new-year.json`), all optional:
  - `ground: "garden"`: a back garden with a tree. `season`: `[[seconds, 0 to 1], ...]`, snow to spring flowers.
  - `snowman`: `{x, y, h, wake}`, in a party hat, melts as `season` rises. `lamb`: `{at, x, y, w}` walks in and takes the hat. `party`: `[[seconds, x, y, colour], ...]`, bursts of confetti.
  - `says`: speech bubbles, `[{at, to, x, y, text, tail}]`, at least 1.1 seconds each. The render checks that they stay clear of the words.
  - A figure can have `bold` (draws it that many times). A label can have `size` and `left`.
- `figures`: `name`, `at`, `to`, `strength`. `planets`: a list of names to draw. `noMoon`, `moonMin` (smallest size in pixels).
- `labels`: `text`, `of` (anything `look` takes) or `x` and `y`, `dx`, `dy`, `at`, `to`.
- `words`: `from`, `to`, `text`, `size`, `y`. `<small>` gives a smaller second line.
- `split`: two halves of the Moon at the same scale, `{from, to, y, px, left: {km}, right: {km}}`.

Places, distances and phases come from the Swiss Ephemeris, so the picture is right for that moment. Check that the thing is above the horizon for most viewers at the time you name.

### chat

- `len`; `theme` (`bg`, and `me` for your own bubbles); `title`, `sub`; `title2` with `titleAt` when someone renames the chat; `seed` (the closing chord).
- `people`: `name` and `face` (a sign, or an emoji and a colour: `"🐶|#c9d99a"`).
- `messages`: `who` (`me` for you, `sys` for a notice), `text` (3 lines at most), `at` (below 0 means it's there from the start), `react`, `reactAt`, `typing` (seconds of dots), `quick: true` (no dots).
- Added 2026-12-25 (see `video/2026/12/2026-12-25-who-owes-you.json`): `pay` on a message turns it into a payment of that many dollars, with `text` as the note. `tally: {goal}` adds the payments up in a bar under the title. `theme.pay` is their colour.
- `end`: `at`, `bg`, `text`, `size`, `y`, `sub`, `subY`, `art` (creatures, or `emoji` in place of `what`). It needs at least 2.6 seconds.

### chat, as a video call (added 2026-12-26)

`"look": "chat"` with `"call": true` draws a video call in place of a text chat (`call.html`; example: `video/2026/12/2026-12-26-pisces-your-fish-called.json`). The callers are creatures cut out of the star atlas: `fish1` and `fish2` (the two halves of Pisces, tied together by a cord that goes tight at each time in `tugs`) and `aquarius`. To add a caller, give it an outline in `PIECES` and a seat in each layout in `LAY`.

- `len`, `lufs`, `clock` (where the call timer starts), `colors`, `names`, `you`: `{bg, faces: [{at, face}]}` (your own small window, an emoji that changes).
- `layouts`: `[{at, is}]`, where `is` is `duo` (two tiles), `trio` (three) or `share` (a shared screen of the sky, with the callers in a row below). `note`: a notice such as "Aquarius joined the call".
- `lines`: `who`, `at`, `text`, and optionally `size`, `until`, `hot` (a colour, for the line that matters), `tag` (the speaker's name in the bubble) and `solo` (clears every other bubble).
- `share.path`: `[[seconds, days after February 19], ...]`. The Sun moves one degree a day across the end of Aquarius and the start of Pisces, and the date follows it.
- `music`: `{beat, notes, bass}`. `sounds`: extra sounds. `end`: `at`, `bg`, `ink`, `text`, `size`, `y`, `sub`, `subY`, `fish: [x1, y1, x2, y2, size]`.

### chat, on the street (added 2026-12-29)

`"look": "chat"` with `"street": true` draws a village street where the animals talk in speech bubbles and a weather app sits on top (`street.html`; example: `video/2026/12/2026-12-29-dog-on-the-roof.json`). A dog is on the roof, ants carry eggs, cows look up, a snake climbs the tree a lizard is sitting in, a cat digs, frogs call and a fish jumps out of the pond. The sky goes from hot to stormy and then it rains.

- `len`, `lufs`, `seed`, `colors`. `dark`: `[[seconds, 0 to 1], ...]`, clear sky to storm. `rain`: when it starts. `flash`: lightning, a list of seconds.
- `cam`: `[[seconds, x, y, zoom], ...]`, the point of the street that sits in the middle of the screen. Two steps at the same second make a cut.
- `act`: when each animal starts (`dog`, `ants`, `snake`, `scoot`, `cat`, `frogs`, `fish`, `brolly` for the dog's umbrella).
- `app`: `[{at, icon, text, size, ding}]`, what the weather app says. `appEnd` takes it away.
- `lines`: speech bubbles with `text`, `at`, `until`, `x` (middle), `y`, `size`, `tail` (where it points), `f` (pitch of its pop), `shake`; or big words with `word: true` and a `color`. `<small>` gives a smaller second line.
- `music`: `{beat, until, notes, bass}`. New sounds: `croak`, `scratch`, `thunder` and `rain` (`d`: seconds).

### chat, in the nursery (added 2026-12-31)

`"look": "chat"` with `"nursery": true` draws a hospital nursery (`nursery.html`; example: `video/2026/12/2026-12-31-first-baby-of-2027.json`). Each baby has a crib and a window, the sign's star-atlas figure rises in the window, and the babies talk in speech bubbles. The light in the room follows the hour of birth.

- `len`, `lufs`, `colors`: `{wall, wall2, floor, floor2, accent, curtain}`.
- `babies`: `sign`, `h` (hour of birth, 0 to 24; the card's time comes from it), `wrap`, `hat`, `skin`, `eyes` (`open`, `shut`, `squint`, `wide`, `half`), `mouth` (`flat`, `smile`, `smirk`, `frown`, `o`, `grin`). Optional: `party` (paper hat), `shades`, `prop` with `px`, `py`, `pw` (a Twemoji code and where it goes), `enter` (`roll` or `drop`), `wobble`, `card` (words in place of the time), `figH` and `figY` (height and middle of the figure), `rise` (when the figure starts to rise), `up` (it has already risen), `front` (heads or phones in front of the crib). Check every time against the real rising sign for that place and date.
- `shots`: `[{at, bay, z, y, dx, tilt, cut}]`, which crib the camera is on and how close.
- `outside`: `{from, to, next, clock: [h1, h2], signs}`, the hospital from outside with one sign rising after another.
- `lines`: bubbles with `who`, `at`, `until`, `text`, `size`, `f` (pitch of the pop); or big words with `word: true`, `y` and `color`.
- `grid`: `{at, of, bg, y, h}`, all the babies on one card. `fireworks`: `[[seconds, x, y, color, size], ...]`. `flash`: camera flashes, a list of seconds.
- `music`: `{beat, pickup, tune: [[note, beats], ...], bass}`, on a toy piano. New sounds: `toy`, `burst` (a firework) and `coo` (a baby; `d`: seconds, `f`: pitch).

### chat, supper (added 2027-01-02)

`"look": "chat"` with `"supper": true` draws two flats, one above the other (`supper.html`; example: `video/2027/01/2027-01-02-cancer-dinners-getting-cold.json`). The crab downstairs has cooked for the Sun, who can't get away from the twins upstairs.

- `len`, `lufs`, `colors`. `scenes`: `[{at, is, pan}]`, where `is` is `down`, `up` or `cut` (the whole building cut open, with the stairs). `pan` slides up through the floor.
- `days`: `[[seconds, month, day], ...]`, the tear-off calendar. `food`: `[{e, x, y, w, at, r}]`, Twemoji codes that land on the table. `card`: the place card. `cold`: when the steam stops. `bangs`: when the broom hits the ceiling.
- The Sun: `worry` (upstairs), `leave` and `arrive` (the stairs), `full` and `beg` (at the table). The crab's room lights up when it arrives.
- `lines`: bubbles with `who` (`crab`, `twins`, `sun`), `x`, `y`, `tail`; or big words with `word: true`. `peek`: extra stills for the sheet.
- `music`: `{beat, fast: [[seconds, 0 or 1], ...], notes, bass}`. `fast` adds a toy piano on top, for the party and the ending.

### chat, the shift (added 2027-01-03)

`"look": "chat"` with `"shift": true` draws the planets' staff room, with a window and a time clock (`shift.html`; example: `video/2027/01/2027-01-03-night-shift-or-day-shift.json`).

- `len`, `lufs`, `colors`. `day`: `[[seconds, 0 to 1], ...]`, from night through dusk to noon. `clock`: `[[seconds, hour], ...]`; hours may run past 24. `cam`: `[[seconds, x, y, zoom], ...]`; keep y at 960 when the zoom is under 1.1, or the floor runs out. `punches`: when a card goes in the clock.
- `actors`: any of `sun`, `moon`, `mars`, `mercury`, `jupiter`, `venus`, `saturn`, each with `x: [[seconds, x], ...]` (it walks when x changes), `side` (which hand holds things: 1, -1 or a list over time), `hold: [[seconds, Twemoji code, width], ...]`, `arm`, `mood`, `sleepy`, `fast`, `twitch`.
- `props`: `[{e, x, y, w, at, to}]`, Twemoji that land in the room. `board`: `{at, to, bg}`, the day and night table.
- `lines`, `music`, `peek`: as in supper.

### Credits

- Creatures: *Urania's Mirror* (1824), engraved by Sidney Hall, public domain.
- Stars and figure lines: d3-celestial by Olaf Frohn (BSD 3-Clause).
- Moon photo: NASA, iss017e011436.
- Emoji: Twemoji (CC BY 4.0).
- Every sound is made by `sound.js`, so there is nothing to license.
- "Auld Lang Syne" in the nursery film: traditional tune, public domain.
