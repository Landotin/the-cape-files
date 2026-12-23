// Starter 24fps shot manifest — lock F(frame) boundaries to WhisperX word timestamps!
// Always use actBeats() for 12fps multi-beat pantomime acting & explicit propHand for Hand-FK props.
import { actBeats } from "../../../engine/rig/acting_presets.js";

const F = (frame) => Number((frame / 24).toFixed(6));

export const SHOTS = [
  {
    id: "S01",
    start: F(0),
    end: F(96),
    set: "space_globe",
    lighting: "deep_space",
    setOpts: { mode: "intro_throne" },
    camera: { from: [0, 0.25, 10.4], to: [0, 0.25, 9.6], lookFrom: [0, 0.15, 0], fov: 38, ease: "easeOutCubic" },
    actors: [],
    overlays: [],
  },
  {
    id: "S02",
    start: F(96),
    end: F(288),
    set: "snow_mountain",
    lighting: "snow_day_overcast",
    setOpts: { mode: "snowstorm", snowIntensity: 0.45 },
    camera: { from: [0, 1.9, 8.8], to: [0.3, 1.85, 7.8], lookFrom: [0, 1.4, 0], fov: 38, ease: "linear" },
    actors: [
      {
        id: "protagonist",
        pos: [1.6, 0, 0.6],
        animate: (tCam, tRig) => ({
          pose: actBeats(tCam, tRig, [
            { at: 0, expression: "curious", mouth: "neutral", arms: "hold_right", prop: "clipboard", propHand: "right", gazeX: -0.25 },
            { at: 2.2, expression: "happy_closed", mouth: "grin_teeth", arms: "wave_left", wave: true, prop: "clipboard", propHand: "right", gazeX: 0.10, bounce: true },
          ]),
        }),
      },
    ],
    overlays: [
      {
        type: "callout",
        text: "our hero",
        triggerTime: 1.0,
        x: 0.24,
        y: 0.44,
        color: "#F4F2EA",
        fontSize: 112,
        arrowStart: [0.32, 0.50],
        arrowCtrl: [0.33, 0.58],
        arrowEnd: [0.46, 0.58],
      },
    ],
  },
];
