"""Reusable Bob v1.3.1 procedural character & prop library for `geeked-dentist`.

Style target: stylized chibi-vinyl toy aesthetic (~1.25m tall, Z-up, facing -Y).
Every emitted `.pipe` variable is prefixed with a unique `prefix` so multiple
characters and props can coexist in any shot without symbol collisions.
"""

from .characters import (
    EXPRESSION_PRESETS,
    emit_animator,
    emit_cat,
    emit_crowd_person,
    emit_dentist,
    emit_dog,
    emit_grandma,
    emit_hero,
    emit_pigeon,
    emit_villain,
)
from .props import (
    emit_bounce_truck,
    emit_cash_bill,
    emit_clean_switch,
    emit_cotton_rolls,
    emit_dental_chair,
    emit_dental_polisher,
    emit_earth_with_braces,
    emit_gamer_chair,
    emit_gas_mask,
    emit_giant_toothbrush,
    emit_microwave,
    emit_mug,
    emit_no_refunds_mirror,
    emit_photo_frame,
    emit_red_convertible,
    emit_rgb_keyboard,
    emit_runaway_van,
    emit_xray_helmet_visor,
)

__all__ = [
    "EXPRESSION_PRESETS",
    # Characters
    "emit_hero",
    "emit_dentist",
    "emit_cat",
    "emit_animator",
    "emit_grandma",
    "emit_dog",
    "emit_pigeon",
    "emit_villain",
    "emit_crowd_person",
    # Props & Vehicles
    "emit_dental_chair",
    "emit_giant_toothbrush",
    "emit_xray_helmet_visor",
    "emit_dental_polisher",
    "emit_no_refunds_mirror",
    "emit_cotton_rolls",
    "emit_cash_bill",
    "emit_photo_frame",
    "emit_gamer_chair",
    "emit_rgb_keyboard",
    "emit_mug",
    "emit_runaway_van",
    "emit_red_convertible",
    "emit_bounce_truck",
    "emit_earth_with_braces",
    "emit_clean_switch",
    "emit_gas_mask",
    "emit_microwave",
]
