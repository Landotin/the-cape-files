#!/usr/bin/env python3
"""
Deterministic pre-production validator for `rover-story-director` packages.
Checks `script.txt`, `storyboard.json`, and optional `audio_cues.json` for:
  1. Required schema structure & valid southpark-3d-diorama engine enums
  2. Pacing health (WPM vs target duration, avg shot length, static holds > 5.5s, 3-in-a-row same framing)
  3. Set-reuse discipline (flags bloated set counts vs format budget)
  4. Living diorama acting & audio coverage (multi-beat acting_arc, vocal reactions, SFX)
  5. Script anti-slop lint (banned essay cliches, markdown/bracket artifacts, bloated sentences)
"""
import argparse
import json
import pathlib
import re
import sys

VALID_FORMATS = {"vertical_slice", "short_doc", "mid_doc", "full_history"}
VALID_ARCHETYPES = {
    "establishing_diorama",
    "contrast_cut",
    "triptych",
    "tight_dof_portrait",
    "aligned_dissolve",
    "ots_reverse",
    "prop_slam",
    "diegetic_explainer",
    "character_callout",
}
VALID_FRAMINGS = {
    "wide_establishing",
    "medium_two_shot",
    "over_the_shoulder",
    "tight_closeup_dof",
    "low_angle_hero",
    "high_angle_dread",
    "insert_prop",
    "orbit_globe",
}
VALID_CAMERA_MOVES = {
    "slow_push_in",
    "slow_pull_out",
    "gentle_pan",
    "crane_rise",
    "crane_drop",
    "dramatic_zoom_in",
    "impact_shake",
    "orbit_globe",
}
VALID_TRANSITIONS = {
    "hard_cut",
    "aligned_dissolve",
    "whip_pan",
    "match_cut",
    "cut_to_black_beat",
}
VALID_EXPRESSIONS = {
    "neutral", "happy", "happy_closed", "sad", "angry", "smug", "bored",
    "scared", "shock", "shocked", "sleep", "annoyed", "curious", "worried",
    "stern", "cold", "vitrine",
}
VALID_MOUTHS = {
    "neutral", "smile", "smug", "open_happy", "grin_teeth", "frown", "sad_deep",
    "gritted", "shock_o", "o_small", "shout", "wavy_nervous", "baby_sleep",
}
VALID_HANDS = {"open", "fist", "grip", "hold", "point", "beard_pinch", "panic", "hip", "wave", "cup_palm"}
VALID_SFX = {
    "pop", "whoosh", "low_boom", "shimmer", "ocean_splash", "campfire_wind",
    "door_slam", "lever_clunk", "explosion", "ekg_beeps", "checkmark_ding", "scribble", "campus_bell",
    "yart_inhale", "yart_exhale", "cough", "glass_shatter", "button_click", "portal_whoosh",
    "footsteps", "hydraulic_hiss", "body_thud", "laser_whir", "comms_beep", "metal_clank",
}
VALID_REACTION_VOICES = {"Orus", "Puck", "Aoede", "Leda", "Fenrir", "Charon", "Kore"}

VALID_SHOT_ROLES = {"ESTABLISH", "TRIGGER", "PROP_INSERT", "SILENT_PAYOFF", "TALK_REACTION"}
VALID_EYELINES = {
    "at_prop", "at_actor_left", "at_actor_right", "up_at_sky", "down_at_floor",
    "at_camera_deadpan", "none",
}
VALID_LOOP_TYPES = {
    "cold_open_rewind", "canon_power_misuse", "suspended_callback", "finale_callback", "rule_of_3",
}

SET_BUDGETS = {
    "vertical_slice": 10,
    "short_doc": 15,
    "mid_doc": 20,
    "full_history": 24,
}

# Doctor Doom-specific archetype sets — warn if an unrelated story copies them instead of building story-native sets!
DOOM_ARCHETYPE_SETS = {
    "god_throne",
    "baron_castle",
    "baron_bedroom",
    "latveria_town",
    "latveria_camp",
    "tent_interior",
    "castle_cliff",
}

BANNED_PHRASES = [
    r"\bin this video\b",
    r"\bwelcome back\b",
    r"\blet'?s dive in\b",
    r"\bbuckle up\b",
    r"\bhave you ever wondered\b",
    r"\bstick around until the end\b",
    r"\btoday we(?:'re| are) going to explore\b",
    r"\bin conclusion\b",
    r"\bto summarize\b",
    r"\btapestry\b",
    r"\bdelve\b",
    r"\bmultifaceted\b",
    r"\ba stark reminder\b",
    r"\blittle did (?:he|she|they) know\b",
]

BOILERPLATE_CATCHPHRASES = [
    r"\bdickriders?\s+(?:run|rush)\s+(?:to\s+)?my\s+comments\b",
    r"\bwatch the\s+(?:glazers|dickriders)\s+(?:run|rush|cry)\b",
]

HARD_SWEAR_RE = re.compile(
    r"\b(?:fuck\w*|shit\w*|bitch\w*|bullshit|motherfuck\w*|dickrider\w*|dumbass\w*)\b",
    re.I,
)


def norm_words(text: str) -> list[str]:
    return re.findall(r"[a-z0-9']+", text.lower())


TAG_LINE_RE = re.compile(r"^\[(RANT|RAGE|ASIDE|SOFT)\]\s*(.+?)(?:\s*\[([0-9.]+)s?\])?$", re.I)
VALID_TAGS = {"RANT", "RAGE", "ASIDE", "SOFT"}


def validate_script(script_text: str, errors: list[str], warnings: list[str]) -> list[str]:
    stripped = script_text.strip()
    if not stripped:
        errors.append("script.txt is empty.")
        return []

    # Check for stage directions / markdown artifacts that would break TTS
    if re.search(r"^\s*#{1,6}\s", script_text, re.MULTILINE):
        errors.append("script.txt contains markdown headings (# ...). Strip all headers for clean TTS.")
    if "**" in script_text or "__" in script_text:
        errors.append("script.txt contains markdown bold/emphasis markers (** or __).")

    # Enforce strict Comic-Rant tagged format: [RANT|RAGE|ASIDE|SOFT] spoken text [0.XXs]
    lines = [ln.strip() for ln in script_text.splitlines() if ln.strip()]
    tag_counts = {t: 0 for t in VALID_TAGS}
    spoken_lines: list[str] = []

    for i, ln in enumerate(lines, start=1):
        # Allow standalone [PAUSE:X.XX] lines
        if re.fullmatch(r"\[PAUSE:[0-9.]+\]", ln, re.I):
            continue
        m = TAG_LINE_RE.match(ln)
        if not m:
            errors.append(
                f"script.txt line {i} must start with [RANT], [RAGE], [ASIDE], or [SOFT] "
                f"(optional trailing [0.XXs]): '{ln[:65]}'"
            )
            spoken_lines.append(ln)
            continue
        tag = m.group(1).upper()
        body = m.group(2).strip()
        tag_counts[tag] += 1

        # Reject any unexpected brackets remaining inside spoken text (other than [PAUSE:X.XX])
        bad_brackets = [
            bm.group(0)
            for bm in re.finditer(r"\[[^\]]+\]", body)
            if not re.fullmatch(r"\[PAUSE:[0-9.]+\]", bm.group(0), re.I)
        ]
        if bad_brackets:
            errors.append(
                f"script.txt line {i} contains invalid bracketed tags ({bad_brackets[:3]}). "
                "Use only leading [RANT|RAGE|ASIDE|SOFT] and trailing [0.XXs]."
            )
        clean_body = re.sub(r"\[PAUSE:[0-9.]+\]", "", body, flags=re.I).strip()
        if not clean_body:
            errors.append(f"script.txt line {i} [{tag}] has no spoken text.")
        spoken_lines.append(clean_body)

    if tag_counts["RAGE"] == 0:
        warnings.append("script.txt has 0 [RAGE] lines — Comic-Rant tone expects 2-4 [RAGE] punchlines per 60-90s.")
    if tag_counts["ASIDE"] == 0:
        warnings.append("script.txt has 0 [ASIDE] lines — add deadpan contrast beats.")
    last_tagged = next((ln for ln in reversed(lines) if TAG_LINE_RE.match(ln)), "")
    if last_tagged and TAG_LINE_RE.match(last_tagged).group(1).upper() == "SOFT":
        warnings.append("script.txt ends on [SOFT] — whisper endings feel silent after [RAGE] on phone/laptop speakers; prefer [ASIDE] or [RANT] unless explicitly requested.")

    spoken_text = " ".join(spoken_lines)
    lower = spoken_text.lower()
    for pat in BANNED_PHRASES:
        m = re.search(pat, lower)
        if m:
            errors.append(f"Banned essay/AI-slop phrase in script.txt: '{m.group(0)}'")

    for pat in BOILERPLATE_CATCHPHRASES:
        m = re.search(pat, lower)
        if m:
            warnings.append(
                f"Overused boilerplate catchphrase '{m.group(0)}' — replace with a natural varied pivot "
                "('before you call me crazy, hear me out' / 'you bums do realize...') or cut for pure story flow."
            )
            break

    words = norm_words(spoken_text)
    hard_swears = HARD_SWEAR_RE.findall(spoken_text)
    swear_cap = max(6, round((len(words) / 240.0) * 6))
    if len(hard_swears) > swear_cap:
        warnings.append(
            f"Hard swear count is {len(hard_swears)} (budget <= {swear_cap} for {len(words)} words) — "
            "Comic Flash uses 0-6 per 60s and lets deadpan understatement carry the jokes."
        )

    # Sentence length distribution on tag-stripped spoken text
    sentences = [s.strip() for s in re.split(r"[.!?]+", spoken_text) if s.strip()]
    if sentences:
        lens = [len(norm_words(s)) for s in sentences]
        avg_len = sum(lens) / len(lens)
        if avg_len > 20.0:
            warnings.append(f"Average sentence length is {avg_len:.1f} words (target 8-15 for crisp Comic-Rant pacing).")
        long_sents = [(i + 1, l, sentences[i][:60]) for i, l in enumerate(lens) if l > 30]
        for idx, l, preview in long_sents[:5]:
            warnings.append(f"Sentence #{idx} is {l} words (>30): '{preview}...' — consider splitting.")

    return words


def validate_cast_script_mode_c(
    cast_script: dict,
    errors: list[str],
    warnings: list[str],
    target_dur: float = 85.0,
) -> tuple[list[str], dict]:
    """Validate Mode C multi-character `cast_script.json` (Chronos Interactive Yart)."""
    lines = cast_script.get("lines", [])
    if not isinstance(lines, list) or not lines:
        errors.append("cast_script.json must define a non-empty 'lines' array.")
        return [], {}

    all_words: list[str] = []
    narr_words = 0
    char_words = 0
    char_line_lens: list[tuple[str, int, str]] = []
    seen_ids = set()

    for idx, ln in enumerate(lines, start=1):
        lid = ln.get("id") or f"L{idx:02d}"
        if lid in seen_ids:
            errors.append(f"cast_script.json duplicate line id '{lid}'.")
        seen_ids.add(lid)
        spk = (ln.get("speaker") or "").upper()
        txt = re.sub(r"\[[^\]]+\]", "", str(ln.get("text") or "")).strip()
        if not spk:
            errors.append(f"cast_script.json line '{lid}' missing 'speaker'.")
        if not txt:
            errors.append(f"cast_script.json line '{lid}' missing 'text'.")
            continue

        lower = txt.lower()
        for pat in BANNED_PHRASES:
            m = re.search(pat, lower)
            if m:
                errors.append(f"Banned essay/AI-slop phrase in cast_script.json ({lid}): '{m.group(0)}'")

        w = norm_words(txt)
        all_words.extend(w)
        if spk == "NARRATOR":
            narr_words += len(w)
        else:
            char_words += len(w)
            char_line_lens.append((lid, len(w), txt))

    tot_words = len(all_words)
    max_words = max(110, round(target_dur * 2.35))
    min_words = max(55, round(target_dur * 1.15))
    if tot_words > max_words:
        warnings.append(
            f"Mode C script has {tot_words} spoken words (>{max_words} for {target_dur:.0f}s) — risk of 'illustrated radio play'. "
            "Chronos sweet spot is 140-175 words for 80-95s so 25-35% remains pure visual comedy."
        )
    elif tot_words < min_words:
        warnings.append(f"Mode C script has only {tot_words} spoken words (<{min_words} for {target_dur:.0f}s) — verify pacing isn't under-written.")

    if tot_words > 0:
        narr_pct = (narr_words / tot_words) * 100.0
        if narr_pct < 20.0 or narr_pct > 60.0:
            warnings.append(f"Mode C narrator share is {narr_pct:.0f}% (target 30-55% deadpan narrator vs 45-70% cast).")

    avg_char_len = (sum(x[1] for x in char_line_lens) / len(char_line_lens)) if char_line_lens else 0.0
    if avg_char_len > 7.5:
        warnings.append(
            f"Mode C average character line is {avg_char_len:.1f} words (target 3-6 words for crisp TTS/RVC sitcom timing)."
        )
    for lid, wlen, preview in char_line_lens:
        if wlen > 12:
            warnings.append(
                f"Mode C character line {lid} is {wlen} words (>12): '{preview[:60]}...' — split across a reaction cut so TTS never drags."
            )

    return all_words, {
        "lines": len(lines),
        "total_words": tot_words,
        "narrator_words": narr_words,
        "character_words": char_words,
        "avg_words_per_char_line": round(avg_char_len, 1),
    }


def validate_storyboard(
    sb: dict,
    script_words: list[str],
    errors: list[str],
    warnings: list[str],
    mode: str = "AB",
) -> dict:
    meta = sb.get("meta")
    if not isinstance(meta, dict):
        errors.append("storyboard.json missing top-level 'meta' object.")
        return {}

    is_mode_c = (mode.upper() == "C") or (str(meta.get("script_mode", "")).upper() == "C")

    for key in ("title", "slug", "format", "target_duration_sec", "central_paradox"):
        if not meta.get(key):
            errors.append(f"meta.{key} is required.")

    fmt = meta.get("format", "vertical_slice")
    if fmt not in VALID_FORMATS:
        errors.append(f"meta.format '{fmt}' not in {sorted(VALID_FORMATS)}.")

    cast = sb.get("cast", [])
    sets = sb.get("sets", [])
    shots = sb.get("shots", [])
    if not isinstance(cast, list) or not cast:
        errors.append("storyboard.json must define at least 1 character in 'cast'.")
    if not isinstance(sets, list) or not sets:
        errors.append("storyboard.json must define at least 1 set in 'sets'.")
    if not isinstance(shots, list) or not shots:
        errors.append("storyboard.json must define at least 1 shot in 'shots'.")
        return {}

    cast_ids = set()
    for c in cast:
        cid = c.get("id")
        if not cid:
            errors.append("Cast entry missing 'id'.")
        elif cid in cast_ids:
            errors.append(f"Duplicate cast id '{cid}'.")
        cast_ids.add(cid)
        rv = c.get("reaction_voice")
        if rv and rv not in VALID_REACTION_VOICES:
            warnings.append(f"Cast '{cid}' reaction_voice '{rv}' not in {sorted(VALID_REACTION_VOICES)}.")

    set_ids = set()
    for s in sets:
        sid = s.get("id")
        if not sid:
            errors.append("Set entry missing 'id'.")
        elif sid in set_ids:
            errors.append(f"Duplicate set id '{sid}'.")
        set_ids.add(sid)

    budget = 6 if is_mode_c else SET_BUDGETS.get(fmt, 16)
    if len(set_ids) > budget:
        warnings.append(f"Set count ({len(set_ids)}) exceeds recommended reusable budget ({budget}) for '{'Mode C' if is_mode_c else fmt}'.")

    # Per-shot checks
    shot_ids = set()
    shot_index_map: dict[str, int] = {}
    durations = []
    clause_words = []
    char_shots = 0
    multi_beat_char_shots = 0
    hard_cuts = 0
    framings = []
    prev_end = 0.0

    # Mode C trackers
    role_seq: list[tuple[str, str]] = []
    prop_insert_count = 0
    silent_payoff_count = 0
    silent_dur = 0.0

    for i, sh in enumerate(shots):
        sid = sh.get("id", f"index_{i}")
        if sid in shot_ids:
            errors.append(f"Duplicate shot id '{sid}'.")
        shot_ids.add(sid)
        shot_index_map[sid] = i

        is_silent_beat = bool(sh.get("is_silent_beat", False)) or (is_mode_c and sh.get("shot_role") in {"SILENT_PAYOFF"} and not sh.get("clause"))

        req_fields = ["archetype", "set", "lighting", "framing", "camera_move", "transition_in", "visual_concept"]
        if not is_silent_beat:
            req_fields.insert(0, "clause")
        for req in req_fields:
            if not sh.get(req):
                errors.append(f"Shot {sid} missing required field '{req}'.")

        if sh.get("archetype") and sh["archetype"] not in VALID_ARCHETYPES:
            errors.append(f"Shot {sid} invalid archetype '{sh['archetype']}'.")
        if sh.get("set") and sh["set"] not in set_ids:
            errors.append(f"Shot {sid} references undeclared set '{sh['set']}'.")
        if sh.get("framing") and sh["framing"] not in VALID_FRAMINGS:
            errors.append(f"Shot {sid} invalid framing '{sh['framing']}'.")
        if sh.get("camera_move") and sh["camera_move"] not in VALID_CAMERA_MOVES:
            errors.append(f"Shot {sid} invalid camera_move '{sh['camera_move']}'.")
        if sh.get("transition_in") and sh["transition_in"] not in VALID_TRANSITIONS:
            errors.append(f"Shot {sid} invalid transition_in '{sh['transition_in']}'.")

        if sh.get("transition_in") == "hard_cut":
            hard_cuts += 1

        st, en = sh.get("est_start"), sh.get("est_end")
        dur = 0.0
        if st is None or en is None or float(en) <= float(st):
            errors.append(f"Shot {sid} has invalid est_start/est_end ({st} -> {en}).")
        else:
            st, en = float(st), float(en)
            dur = en - st
            durations.append(dur)
            if i > 0 and abs(st - prev_end) > 0.35:
                warnings.append(f"Shot {sid} est_start ({st:.2f}s) does not meet previous est_end ({prev_end:.2f}s).")
            prev_end = en
            if dur > 5.8 and not sh.get("hold_reason"):
                warnings.append(f"Shot {sid} lasts {dur:.2f}s (>5.8s) without 'hold_reason' — risk of static dead air.")

        if is_silent_beat or not (sh.get("clause") or "").strip():
            silent_dur += dur

        clause_words.extend(norm_words(sh.get("clause", "")))
        framings.append((sid, sh.get("framing")))

        # Mode C interactive storyboard enforcement
        if is_mode_c:
            role = sh.get("shot_role")
            if not role:
                errors.append(f"Mode C shot {sid} missing required 'shot_role' ({sorted(VALID_SHOT_ROLES)}).")
            elif role not in VALID_SHOT_ROLES:
                errors.append(f"Mode C shot {sid} invalid shot_role '{role}'.")
            else:
                role_seq.append((sid, role))
                if role == "PROP_INSERT":
                    prop_insert_count += 1
                elif role == "SILENT_PAYOFF":
                    silent_payoff_count += 1

            eyeline = sh.get("eyeline_target")
            if not eyeline:
                errors.append(f"Mode C shot {sid} missing required 'eyeline_target' ({sorted(VALID_EYELINES)}).")
            elif eyeline not in VALID_EYELINES:
                errors.append(f"Mode C shot {sid} invalid eyeline_target '{eyeline}'.")

            if not sh.get("interactive_change"):
                errors.append(f"Mode C shot {sid} missing required 'interactive_change' (physical Cause->Effect description).")

            mt = (sh.get("mute_test_5w") or "").strip()
            if not mt:
                errors.append(f"Mode C shot {sid} missing required 'mute_test_5w' (<=8-word muted readability test).")
            elif len(norm_words(mt)) > 9:
                warnings.append(f"Mode C shot {sid} mute_test_5w has {len(norm_words(mt))} words (>9): '{mt}' — tighten to 1 clear visual idea.")

            if sh.get("callout"):
                errors.append(
                    f"Mode C shot {sid} includes explainer UI 'callout' — strictly banned in Chronos style (set callout: null; use diegetic_text only)."
                )

        actors = sh.get("actors", [])
        if actors:
            char_shots += 1
            shot_has_arc = False
            for act in actors:
                aid = act.get("id")
                if aid not in cast_ids:
                    errors.append(f"Shot {sid} references undeclared actor '{aid}'.")
                arc = act.get("acting_arc", [])
                if len(arc) >= 2:
                    shot_has_arc = True
                for beat in arc:
                    ex = beat.get("expression")
                    mo = beat.get("mouth")
                    ha = beat.get("hand")
                    if ex and ex not in VALID_EXPRESSIONS:
                        errors.append(f"Shot {sid} actor '{aid}' invalid expression '{ex}'.")
                    if mo and mo not in VALID_MOUTHS:
                        errors.append(f"Shot {sid} actor '{aid}' invalid mouth '{mo}'.")
                    if ha and ha not in VALID_HANDS:
                        errors.append(f"Shot {sid} actor '{aid}' invalid hand '{ha}'.")
            if shot_has_arc:
                multi_beat_char_shots += 1
            elif not is_mode_c or dur >= 1.5:
                warnings.append(f"Shot {sid} has actors but lacks a 2+ beat 'acting_arc' (risk of frozen cutout).")

        callout = sh.get("callout")
        if callout and not is_mode_c:
            txt = callout.get("text", "")
            if txt != txt.lower():
                warnings.append(f"Shot {sid} callout text '{txt}' should be lowercase per Rover Explains style.")

    # Framing repetition check (3 consecutive identical framings)
    for idx in range(2, len(framings)):
        if framings[idx][1] == framings[idx - 1][1] == framings[idx - 2][1]:
            warnings.append(
                f"Shots {framings[idx-2][0]}-{framings[idx][0]} repeat framing '{framings[idx][1]}' 3x in a row — vary angles/sizes."
            )

    # Mode C global Open/Close Loops & visual-comedy rhythm checks
    loops_summary = 0
    if is_mode_c:
        # 1. Anti-talking-head consecutive rule (>2 TALK_REACTION in a row)
        for idx in range(2, len(role_seq)):
            if role_seq[idx][1] == role_seq[idx - 1][1] == role_seq[idx - 2][1] == "TALK_REACTION":
                warnings.append(
                    f"Mode C shots {role_seq[idx-2][0]}-{role_seq[idx][0]} run 3 consecutive TALK_REACTION shots — "
                    "insert a PROP_INSERT, ESTABLISH, or SILENT_PAYOFF to avoid talking-head fatigue."
                )

        # 2. Interactive prop & silent payoff quotas
        interactive_total = prop_insert_count + silent_payoff_count
        min_interactive = max(4, round(len(shots) * 0.20))
        if interactive_total < min_interactive:
            warnings.append(
                f"Mode C has only {interactive_total} PROP_INSERT+SILENT_PAYOFF shots ({prop_insert_count} inserts, {silent_payoff_count} silent payoffs; target >= {min_interactive})."
            )
        silent_pct = (silent_dur / max(1.0, prev_end)) * 100.0
        if silent_pct < 20.0:
            warnings.append(
                f"Mode C wordless visual-gag runtime is {silent_pct:.0f}% ({silent_dur:.1f}s / {prev_end:.1f}s) — target >= 22-35% like Chronos."
            )

        # 3. Open & Close Loops registry check
        loops = sb.get("loops", [])
        loops_summary = len(loops) if isinstance(loops, list) else 0
        if not isinstance(loops, list) or len(loops) < 3:
            errors.append(
                f"Mode C storyboard.json must define >= 3 nested Open->Close loops in top-level 'loops[]' (found {loops_summary})."
            )
        else:
            loop_types = set()
            for li, lp in enumerate(loops, start=1):
                lid = lp.get("id") or f"LOOP_{li}"
                ltype = lp.get("type")
                osh = lp.get("open_shot")
                csh = lp.get("close_shot")
                if ltype not in VALID_LOOP_TYPES:
                    errors.append(f"Mode C {lid} invalid loop type '{ltype}' (valid: {sorted(VALID_LOOP_TYPES)}).")
                else:
                    loop_types.add(ltype)
                if osh not in shot_index_map:
                    errors.append(f"Mode C {lid} open_shot '{osh}' not found in shots[].")
                if csh not in shot_index_map:
                    errors.append(f"Mode C {lid} close_shot '{csh}' not found in shots[].")
                if osh in shot_index_map and csh in shot_index_map:
                    oi, ci = shot_index_map[osh], shot_index_map[csh]
                    if ci <= oi:
                        errors.append(f"Mode C {lid} close_shot '{csh}' must occur after open_shot '{osh}'.")
                    elif ltype == "suspended_callback" and (ci - oi) < 3:
                        warnings.append(
                            f"Mode C {lid} (suspended_callback) closes only {ci - oi} shots after opening — "
                            "cut away for at least 2-3 B-scene shots before slamming back for maximum callback payoff!"
                        )
                if not lp.get("premise"):
                    warnings.append(f"Mode C {lid} missing 'premise' description.")
            if "cold_open_rewind" not in loop_types:
                warnings.append("Mode C missing a 'cold_open_rewind' loop (0:00 flash-forward hook -> origin rewind).")
            if "suspended_callback" not in loop_types:
                warnings.append("Mode C missing a 'suspended_callback' loop (mid-video unresolved thread paid off after cutaway).")
            if not (loop_types & {"finale_callback", "rule_of_3"}):
                warnings.append("Mode C missing a 'finale_callback' or 'rule_of_3' ending loop (avoid flat wholesome wrap-ups).")

    # Pacing metrics
    avg_shot = sum(durations) / len(durations) if durations else 0.0
    total_est = prev_end
    if is_mode_c:
        if avg_shot < 1.1 or avg_shot > 2.8:
            warnings.append(f"Mode C average shot duration is {avg_shot:.2f}s (Chronos sweet spot 1.6-2.4s).")
    else:
        if avg_shot < 1.3 or avg_shot > 4.2:
            warnings.append(f"Average shot duration is {avg_shot:.2f}s (sweet spot 1.8-3.4s).")

    hard_cut_pct = (hard_cuts / len(shots)) * 100.0 if shots else 0.0
    if hard_cut_pct < 80.0:
        warnings.append(f"Only {hard_cut_pct:.0f}% hard cuts — Rover Explains uses ~90-98% clean 1-frame hard cuts.")

    # Anti-Clone World Check: non-Doctor-Doom stories should build story-native sets instead of copying Latveria/Doom sets!
    slug_title = f"{meta.get('slug', '')} {meta.get('title', '')}".lower()
    is_doom_story = "doom" in slug_title or "latveria" in slug_title
    if not is_doom_story and shots:
        doom_set_shots = sum(1 for sh in shots if sh.get("set") in DOOM_ARCHETYPE_SETS)
        doom_ratio = doom_set_shots / len(shots)
        if doom_ratio > 0.40:
            warnings.append(
                f"{doom_ratio:.0%} of shots reuse Doctor Doom-specific sets ({sorted(s for s in set_ids if s in DOOM_ARCHETYPE_SETS)}) "
                "on an unrelated story — design bespoke story-native customSets (reuse_builtin: false) matching this topic's actual world!"
            )

    # Script coverage check
    if script_words:
        ratio = len(clause_words) / len(script_words)
        if ratio < 0.85 or ratio > 1.15:
            warnings.append(
                f"Shot clauses have {len(clause_words)} words vs {len(script_words)} in script ({ratio:.0%}) — align clauses verbatim for WhisperX snapping."
            )
        target_dur = float(meta.get("target_duration_sec", total_est or 60.0))
        est_wpm = (len(script_words) / max(1.0, target_dur)) * 60.0
        if is_mode_c:
            if est_wpm > 145:
                warnings.append(
                    f"Mode C implied pace is {est_wpm:.0f} WPM against target_duration_sec={target_dur}s "
                    "(Chronos sweet spot is 90-130 WPM so 25-35% of runtime stays pure visual comedy)."
                )
        else:
            if est_wpm < 155 or est_wpm > 265:
                warnings.append(
                    f"Implied pace is {est_wpm:.0f} WPM against target_duration_sec={target_dur}s "
                    "(target 225-250 WPM for orus_clean Option C, or 160-185 WPM for Puck Option B)."
                )

    out = {
        "mode": "C" if is_mode_c else "A/B",
        "shots": len(shots),
        "sets": len(set_ids),
        "cast": len(cast_ids),
        "est_total_sec": round(total_est, 2),
        "avg_shot_sec": round(avg_shot, 2),
        "hard_cut_pct": round(hard_cut_pct, 1),
        "char_shots_with_arc": f"{multi_beat_char_shots}/{char_shots}",
        "script_words": len(script_words),
    }
    if is_mode_c:
        out["loops"] = loops_summary
        out["prop_inserts"] = prop_insert_count
        out["silent_payoffs"] = silent_payoff_count
        out["silent_visual_pct"] = round((silent_dur / max(1.0, total_est)) * 100.0, 1)
    return out


def validate_audio(audio: dict, errors: list[str], warnings: list[str], mode: str = "AB") -> dict:
    is_mode_c = mode.upper() == "C"
    dur = audio.get("duration")
    if not dur or float(dur) <= 0:
        errors.append("audio_cues.json missing positive 'duration'.")
    chords = audio.get("chords", [])
    sfx = audio.get("sfx", [])
    for idx, ev in enumerate(sfx):
        t = ev.get("type")
        if t not in VALID_SFX:
            errors.append(f"audio_cues.json sfx[{idx}] invalid type '{t}' (valid: {sorted(VALID_SFX)}).")

    if is_mode_c:
        if chords:
            warnings.append("Mode C audio_cues.json defines 'chords' — Chronos style uses ZERO BGM (room_tone_beds + diegetic foley only).")
        beds = audio.get("room_tone_beds", [])
        if not beds:
            warnings.append("Mode C audio_cues.json missing 'room_tone_beds' — add subtle -34 dBFS per-set room beds so silent visual gags never sound dead.")
        min_sfx = max(5, int(float(dur or 60.0) / 8.0))
        if len(sfx) < min_sfx:
            warnings.append(f"Mode C audio_cues.json has only {len(sfx)} foley/SFX cues (target >= {min_sfx} for tactile physical comedy).")
        return {"room_tone_beds": len(beds), "sfx": len(sfx), "voice_fx": len(audio.get("voice_fx", []))}

    if not chords:
        warnings.append("audio_cues.json has no 'chords' defined for music bed.")
    vrs = audio.get("vocalReactions", [])
    if not vrs:
        warnings.append("audio_cues.json has 0 vocalReactions — add subtle non-verbal laughs/gasps/sighs for expressive life.")
    for idx, vr in enumerate(vrs):
        v = vr.get("voice")
        if v not in VALID_REACTION_VOICES:
            errors.append(f"audio_cues.json vocalReactions[{idx}] invalid voice '{v}'.")
        pan = float(vr.get("pan", 0.5))
        if not (0.0 <= pan <= 1.0):
            errors.append(f"audio_cues.json vocalReactions[{idx}] pan {pan} out of [0.0, 1.0].")
        words = norm_words(vr.get("text", ""))
        if len(words) > 3:
            warnings.append(f"audio_cues.json vocalReactions[{idx}] text '{vr.get('text')}' has >3 words — keep non-verbal/short so it never steps on narration.")
    return {"chords": len(chords), "sfx": len(sfx), "vocal_reactions": len(vrs)}


def main():
    ap = argparse.ArgumentParser(description="Validate rover-story-director pre-production package.")
    ap.add_argument("--script", help="Path to script.txt (required for Mode A/B)")
    ap.add_argument("--cast-script", help="Path to cast_script.json (preferred for Mode C)")
    ap.add_argument("--storyboard", required=True, help="Path to storyboard.json")
    ap.add_argument("--audio", help="Optional path to audio_cues.json")
    ap.add_argument("--mode", choices=["auto", "AB", "C"], default="auto", help="Script mode: AB (Comic-Rant) or C (Chronos Interactive Yart)")
    ap.add_argument("--strict", action="store_true", help="Fail with exit code 1 on warnings too")
    args = ap.parse_args()

    errors: list[str] = []
    warnings: list[str] = []

    sb_path = pathlib.Path(args.storyboard)
    if not sb_path.exists():
        print(f"[ERROR] Missing storyboard file: {sb_path}", file=sys.stderr)
        sys.exit(1)

    sb = json.loads(sb_path.read_text(encoding="utf-8"))
    resolved_mode = args.mode
    if resolved_mode == "auto":
        if str(sb.get("meta", {}).get("script_mode", "")).upper() == "C" or args.cast_script:
            resolved_mode = "C"
        else:
            resolved_mode = "AB"

    script_words: list[str] = []
    cast_summary: dict = {}

    if resolved_mode == "C":
        if args.cast_script:
            cp = pathlib.Path(args.cast_script)
            if not cp.exists():
                print(f"[ERROR] Missing cast_script file: {cp}", file=sys.stderr)
                sys.exit(1)
            target_dur = float(sb.get("meta", {}).get("target_duration_sec") or 85.0)
            script_words, cast_summary = validate_cast_script_mode_c(
                json.loads(cp.read_text(encoding="utf-8")), errors, warnings, target_dur=target_dur
            )
        elif args.script:
            sp = pathlib.Path(args.script)
            if not sp.exists():
                print(f"[ERROR] Missing script file: {sp}", file=sys.stderr)
                sys.exit(1)
            script_words = norm_words(re.sub(r"\[[^\]]+\]", "", sp.read_text(encoding="utf-8")))
        else:
            errors.append("Mode C requires --cast-script <cast_script.json> (or --script <script.txt>).")
    else:
        if not args.script:
            print("[ERROR] Mode A/B requires --script <script.txt>.", file=sys.stderr)
            sys.exit(1)
        script_path = pathlib.Path(args.script)
        if not script_path.exists():
            print(f"[ERROR] Missing script file: {script_path}", file=sys.stderr)
            sys.exit(1)
        script_words = validate_script(script_path.read_text(encoding="utf-8"), errors, warnings)

    summary = validate_storyboard(sb, script_words, errors, warnings, mode=resolved_mode)
    if cast_summary:
        summary["cast_script"] = cast_summary

    if args.audio:
        audio_path = pathlib.Path(args.audio)
        if not audio_path.exists():
            errors.append(f"Missing audio cues file: {audio_path}")
        else:
            summary["audio"] = validate_audio(json.loads(audio_path.read_text(encoding="utf-8")), errors, warnings, mode=resolved_mode)

    print("=== Rover Story Director Validation Report ===")
    print(json.dumps(summary, indent=2))
    for w in warnings:
        print(f"[WARN]  {w}")
    for e in errors:
        print(f"[ERROR] {e}")

    if errors or (args.strict and warnings):
        print(f"\nRESULT: FAIL ({len(errors)} errors, {len(warnings)} warnings)")
        sys.exit(1)
    print(f"\nRESULT: PASS ({len(errors)} errors, {len(warnings)} warnings)")


if __name__ == "__main__":
    main()
