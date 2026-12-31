# Google AI Studio TTS Copy-Paste Batches — `doom-latverian-yart`

Use **Google AI Studio → Generate Speech (`Gemini 2.5 Pro Preview TTS`)** in **Single-Speaker Mode** (4 quick batches — avoids the 2-speaker cap and keeps each character's `.wav` isolated for per-character FX / RVC!).

Save the 4 downloaded `.wav` files into:
`/home/jed/Large Storage/The Cape Files/episodes/doom-latverian-yart/audio/raw/`
- `narrator.wav`
- `doom.wav`
- `doombot_01.wav`
- `reed.wav`

*(Leave a clear pause between each numbered line so we can auto-split and Whisper-align every shot to the millisecond.)*

---

## Batch 1 — `NARRATOR` (9 lines · Save as `narrator.wav`)
- **Mode:** Single-speaker audio
- **Voice:** `Charon` *(or `Orus`)* — **zero RVC needed**
- **Style Instructions:**
```text
Dry, calm, composed American documentary narrator in his late 30s — National Geographic meets Arrested Development deadpan poise. Crisp studio diction, brisk clean pacing, understated ironic amusement, zero hype, zero yelling. Leave a clean 1-second pause between every separate line.
```
- **Text to Paste:**
```text
What if Doctor Doom hit the Latverian yart before Doomsday?

Five minutes earlier, Victor found a confiscated Latverian reserve pen.

One problem. Doom welded an iron mask to his face.

Leaning in, his iron elbow crushed the Doombot neural link.

Because Doombots mirror Victor's brainwaves, the whole army got fried.

So Victor shoved his top bot onto the Time Platform.

Leaving him looping, Victor dialed the Baxter Building.

With three seconds left, Victor could cancel Doomsday.

Victor had accidentally built Battleworld.
```

---

## Batch 2 — `DOOM` (9 lines · Save as `doom.wav`)
- **Mode:** Single-speaker audio
- **Voice:** `Puck` *(recommended if applying local RVC / `-2` pitch + metallic helmet FX so Doom stays snappy and NEVER drags slowly)* **OR** `Orus` *(if using raw AI Studio + ffmpeg metallic reverb only)*
- **Style Instructions:**
```text
Pompous, theatrical supervillain baritone with brisk, punchy sitcom timing — NEVER slow or drawn out. Confident and grand on early lines, then slightly distracted, embarrassed on "Wrong universe. Hang up.", and hilariously deadpan on the final line. Leave a clean 1-second pause between every separate line.
```
- **Text to Paste:**
```text
Richards could never build this.

People of Earth, kneel before—

Wait. Did I misspell Richards?

Silence, metal fool. I am Doom.

Stop staring at my shoes.

Enough. Doom erases Richards from history.

Behold your true destroyer, Richards.

Wrong universe. Hang up.

Doom meant to do that.
```

---

## Batch 3 — `DOOMBOT_01` (5 lines · Save as `doombot_01.wav`)
- **Mode:** Single-speaker audio
- **Voice:** `Orus` *(or `Puck`)* — we will add a light robotic vocoder in post
- **Style Instructions:**
```text
Snappy, indignant comic-relief henchman robot who genuinely thinks he is Doctor Doom. Fast, punchy sitcom delivery: accusatory on line 1, suddenly confused and existential on line 2, startled and cut off mid-shout on lines 3 and 4, bickering urgently on line 5. Leave a clean 1-second pause between every separate line.
```
- **Text to Paste:**
```text
Hey! Why are you wearing my cloak?

Wait. Then who am I?

FOOL— Wait, what?

FOOL— Stop looping me!

No, I am Doom! Pass the pen!
```

---

## Batch 4 — `REED` (2 lines · Save as `reed.wav`)
- **Mode:** Single-speaker audio
- **Voice:** `Puck` — we will add a subtle Baxter comms radio bandpass filter in post
- **Style Instructions:**
```text
Exhausted smartest-man-alive sitcom deadpan. Crisp, brisk, completely done with Doctor Doom's nonsense on line 1; genuinely stunned and squinting in dry disbelief on line 2. Leave a clean 1-second pause between lines.
```
- **Text to Paste:**
```text
Victor, whatever you're planning, stop right now.

Wait... Tony? Is that you?
```
