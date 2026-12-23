# Google AI Studio Voice Prompts — Reed Richards Is a Certified Fraud (V3: CLEAN `Orus`, ZERO RASP)

**Workflow:** Option C (`gemini-3.8-flash-tts` → **`Orus`** → **5 short clips**, each pasted as one unbroken block → post-process via `postprocess_aistudio_wav.py --voice-style orus_clean`).  
*(Clean alts if testing voices: `Zubenelgenubi` for effortless cadence, `Achird` for brightest mid-20s tenor-baritone.)*

**Formatting rules:**
- **Zero `[square brackets]`** and **zero** banned grit words (`raspy`, `gritty`, `gravelly`, `textured`, `rough`, `hoarse`, `screaming`, `yelling`, `roaring`, `unhinged`, `fast-talking`).
- **Keep normal rant lines and swears lowercase** so the model tosses them off fast with bright upward pitch flicks instead of pausing to gasp or scream.
- Keep each clip as **one continuous unbroken block** (no `<short pause>` mid-sentence drag). Reserve `ALL CAPS` strictly for the `<= 3`-word `DEEP` slow-mo highlight phrases.
- After generating, verify parody names (`Goonsday`, `Fraudchards`, `Doomstadt`) via Whisper so `3.8-flash-tts` doesn't autocorrect them.

## Shared Style Instructions (paste into Style box for Clips 1–4)
```text
Brisk, hyped, annoyed mid-20s American male YouTube comic storyteller venting to a friend about an absurd movie plot. Completely clean, smooth, crystal-clear vocal tone—zero rasp, zero vocal fry, zero gravel, zero hoarseness, and zero throat strain. Keep bright, tight, forward energy from first word to last: quick punchy emphasis on absurd plot beats and swears with light upward pitch lifts, crisp articulation, zero downward announcer drops at periods, zero audible gasps or sighs between sentences, and zero calm documentary tone.
```

## Clip 1 — Hook + MIT Setup + Slow-Mo Target
**Text:**
```text
Avengers: Goonsday tried to gaslight us into thinking Reed Fraudchards is the smartest man alive—he's A FUCKING FRAUD! First of all, the whole fucking multiverse starts collapsing, and this dumbass flies straight to Latveria to beg his old MIT buddy for help. Meanwhile, Sue literally warns him to his fucking face that Victor turned into a ruthless dictator, and this idiot really said, "Trust me, bro—WE STUDIED TOGETHER!"
```

## Clip 2 — Plasma Cannons + Basement Vault
**Text:**
```text
So Reed helps Victor build giant plasma cannons to push the colliding Earths apart. Plot twist—the bastard running a dictatorship was playing his dumb ass the entire time and fucked the whole crisis into Battleworld! Even worse, Reed can scan entire fucking universes, yet he doesn't notice shit about a giant frozen vault right underneath Doomstadt Tower.
```

## Clip 3 — Wanda, Franklin & "Answer Me!"
**Text:**
```text
Wanda's locked down there. Captured heroes are down there. His own fucking son Franklin is sitting in a box down there. Sue had to turn invisible and sneak into the basement to find that shit herself! And after getting raw-dogged from start to finish, Reed really stares at Victor like, "Answer me! Did you do this?"
```

## Clip 4 — Comment Rebuttal + Reveal
**Text:**
```text
Now watch the dickriders rush my comments crying, "Bro, he had no choice—Victor held half the tech!" My brother in Christ, the motherfucker lives in a castle called Doomstadt, wears a riveted iron mask, and calls himself LITERALLY DOCTOR DOOM! By the end, Doom wipes their minds, twists Reed's whole family, and keeps this sorry-ass bitch standing beside his throne like a hype man.
```

## Clip 5 — Deadpan Mic-Drop Kicker (isolated)
**Style Instructions (swap for Clip 5 only):**
```text
Clean, smooth, fed-up deadpan mid-20s American male comic storyteller delivering a sharp, biting two-line punchline. Zero rasp, zero vocal fry, zero hoarseness, zero gasps, and zero announcer polish—just brisk disgusted disbelief dropping into a crisp, dry final line.
```
**Text:**
```text
Smartest man in Goonsday. Dumbest motherfucker alive.
```

---

## Locked Post-Processing `DEEP` (Slow-Mo) Hit List (`<= 3` words each)
When running `postprocess_aistudio_wav.py --voice-style orus_clean` (default: `rubberband pitch=1.22 tempo=1.10 formant=preserved`, zero `tanh`/rasp; `DEEP`: `0.64x` pitch, `0.82x` net slow-mo, `-15.2 dB` RMS):
1. **`WE STUDIED TOGETHER.`** *(3 words — requested slow-mo hit)*
2. **`A FUCKING FRAUD!`** *(3 words — optional punchline hit)*
3. **`LITERALLY DOCTOR DOOM!`** *(3 words — optional punchline hit)*
