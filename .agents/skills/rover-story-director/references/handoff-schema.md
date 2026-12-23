# Handoff Schema — `rover-story-director` → `southpark-3d-diorama`

Everything produced by `rover-story-director` lives in `episodes/<slug>/direction/` and feeds straight into `southpark-3d-diorama` with zero manual translation guesswork.

## 1. Required Output Files

| File | Consumer | Role |
| --- | --- | --- |
| `research_brief.md` | Human + Agent | Verified chronology, central psychological paradox, sources, and cast/set rationale |
| `script.txt` | `generate_tts.mjs` + `whisperx` | Tagged Comic-Rant narration lines (`[RANT]/[RAGE]/[ASIDE]/[SOFT]` + `[0.XXs]` gaps; zero markdown/stage prose) |
| `STORYBOARD.md` | Human review gate | Scannable beat-by-beat table of spoken line, visual concept, camera/transition, acting, and audio cue |
| `storyboard.json` | `validate_storyboard.py` + `southpark-3d-diorama` | Machine-readable cast, sets, and shot list with exact engine enums |
| `audio_cues.json` | `generate_tts.mjs --reactions` + `synthesize_audio.py` | Chapter chord progressions, arpeggio, procedural SFX, and stereo-panned vocal reactions |

## 2. `storyboard.json` Contract

```json
{
  "meta": {
    "title": "Episode Title",
    "slug": "episode-slug",
    "format": "vertical_slice | short_doc | mid_doc | full_history",
    "target_duration_sec": 60,
    "target_wpm": 168,
    "central_paradox": "One-sentence driving question from the cold open",
    "renderer_target": "southpark-3d-diorama"
  },
  "cast": [
    {
      "id": "hero_id",
      "display_name": "Hero Name",
      "callout_label": "hero name",
      "role": "lead | foil | antagonist | mentor | crowd",
      "visual_design": {
        "height": 1.74,
        "skinColor": "#E4A882",
        "eyeColor": "#5B3522",
        "hair": { "style": "short", "color": "#2A1F1B" },
        "palette_notes": "Signature silhouette, cloak/jacket, helmet/mask, key accent colors"
      },
      "reaction_voice": "Orus | Puck | Aoede | Leda | Fenrir"
    }
  ],
  "sets": [
    {
      "id": "space_globe",
      "reuse_builtin": true,
      "lighting_variants": ["deep_space"],
      "architectural_notes": "Built-in spinning 3D Earth with popping map pins"
    },
    {
      "id": "custom_lab",
      "reuse_builtin": false,
      "lighting_variants": ["lab_night", "lab_explosion"],
      "architectural_notes": "Procedural brick/wood dorm lab with chalkboard, workbench, glowing coils, volumetric dust motes"
    }
  ],
  "shots": [
    {
      "id": "S01",
      "chapter": "Cold Open",
      "est_start": 0.0,
      "est_end": 2.4,
      "clause": "Exact spoken text from script.txt covered by this shot.",
      "archetype": "establishing_diorama | contrast_cut | triptych | tight_dof_portrait | aligned_dissolve | ots_reverse | prop_slam | diegetic_explainer | character_callout",
      "set": "space_globe",
      "lighting": "deep_space",
      "framing": "wide_establishing | medium_two_shot | over_the_shoulder | tight_closeup_dof | low_angle_hero | high_angle_dread | insert_prop | orbit_globe",
      "camera_move": "slow_push_in | slow_pull_out | gentle_pan | crane_rise | crane_drop | dramatic_zoom_in | impact_shake | orbit_globe",
      "dof": false,
      "transition_in": "hard_cut | aligned_dissolve | whip_pan | match_cut | cut_to_black_beat",
      "visual_concept": "What happens visually and how it complements/heightens the spoken clause.",
      "interactive_prop": null,
      "actors": [
        {
          "id": "hero_id",
          "position_hint": "center | left_third | right_third | background_crowd | levitating_center",
          "acting_arc": [
            { "at_pct": 0.0, "expression": "neutral", "mouth": "neutral", "hand": "open", "action": "Calm gaze forward" },
            { "at_pct": 0.55, "expression": "smug", "mouth": "smug", "hand": "beard_pinch", "action": "Sly eyebrow lift and chuckle" }
          ]
        }
      ],
      "callout": {
        "text": "hero name",
        "trigger_word": "Hero",
        "placement": "upper_left | upper_right | lower_left | lower_right",
        "arrow_target": "hero_id"
      },
      "audio_cue": "low_boom on reveal + subtle Orus royal chuckle"
    }
  ]
}
```

### Field Notes
- **`clause` verbatim rule:** Concatenating every shot's `clause` should cover `script.txt` in order so downstream `southpark-3d-diorama` can lock each shot's exact `F(frame)` boundary straight from `whisperx` JSON word timestamps!
- **`est_start` / `est_end`:** Pre-TTS estimates (`~3.17 words/sec` + punctuation pauses). Always re-lock to exact WhisperX word timestamps once `narration.wav` is generated.
- **`interactive_prop`:** Optional object when `archetype === "diegetic_explainer"` or `"prop_slam"`, e.g. `{ "type": "formula_sheet | spinning_globe | sign_slam | gauge | chalkboard | map_route", "detail": "Animated red circle snaps around faulty variable at 60% of shot" }`.
- **`callout`:** Set to `null` on shots without a screen-space lowercase pointer label.
- **`hold_reason`:** Optional string justifying an intentional shot `> 5.5 s` (e.g., slow multi-stage interactive prop reveal) so `validate_storyboard.py` does not flag it as an accidental static hold.

## 3. `audio_cues.json` Contract (Direct Match for `southpark-3d-diorama`)

Matches `/home/jed/.agents/skills/southpark-3d-diorama/scripts/synthesize_audio.py` and `generate_tts.mjs --reactions` verbatim:

```json
{
  "duration": 60.0,
  "chords": [
    { "at": 0.0, "dur": 12.5, "freqs": [73.42, 146.83, 220.0, 293.66], "amp": 0.14 }
  ],
  "arpeggio": {
    "start": 0.5,
    "end": 58.0,
    "step": 0.625,
    "amp": 0.05,
    "notes": [293.66, 440.0, 349.23, 329.63]
  },
  "sfx": [
    { "type": "low_boom", "at": 0.1, "dur": 0.9, "f0": 95, "f1": 38, "amp": 0.24 },
    { "type": "pop", "at": 4.2, "dur": 0.16, "f0": 180, "f1": 520, "amp": 0.22 }
  ],
  "vocalReactions": [
    {
      "id": "king_chuckle",
      "shot_id": "S04",
      "at": 7.6,
      "pan": 0.55,
      "gain": 0.24,
      "voice": "Orus",
      "style": "Brief smug royal chuckle under 1 second, no words.",
      "text": "Heh-heh!"
    }
  ]
}
```

### Mapping Into `southpark-3d-diorama` After TTS + WhisperX
1. Generate `narration.wav` from `direction/script.txt` via `generate_tts.mjs`.
2. Run `whisperx` → `manifest/narration.json`.
3. Snap each shot's `start` and `end` to the exact WhisperX word timestamps (`F(Math.round(t * 24))`) and shift `audio_cues.json` SFX/vocal reaction `at` times to match the snapped shot starts.
4. Translate `storyboard.json.cast[]` → `manifest/cast.js` (supports `front`/`seated`/non-hooded `back`, `glasses`, `shawlColor`, `cloakWrap`, `headBandage`, `redCap`, `tieColor`, plus held props `sword`, `open_book`, `stack_books`, `wrench`, `phone_and_letter`, `cloak_bundle`, `purple_spark`, `green_spark`).
5. Build bespoke story-native sets (`reuse_builtin: false`) in `episodes/<slug>/sets/set_<id>.js` and custom lighting presets in `manifest/lighting.js`, plugging them into `new CapeDirector({ ..., customSets, customLighting })`. Universal built-in sets ready out of the box: `space_globe`, `voronoi_sun`, `nature_montage`, `snow_mountain`, `harbor_dean`. Reference archetype sets (use only when matching the era): `god_throne`, `baron_castle`, `baron_bedroom`, `latveria_town`, `latveria_camp`, `tent_interior`, `castle_cliff`, `ritual_forest`.
6. Translate `shots[]` → `manifest/ch01_shots.js` (for multi-chapter films, bundle all chapters into one shared `episode_bundle.js` and subtract `host.dataset.start` inside each chapter's `hf-seek`), computing close-up camera distances from `visual-spec.md`'s exact trigonometry table.
