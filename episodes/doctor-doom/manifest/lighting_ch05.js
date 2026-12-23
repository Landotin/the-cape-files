import {CH04_LIGHTING as prior} from './lighting_ch04.js';
const base={...prior.monastery_day,fog:null,blackFloor:[.034,.038,.048],hemiIntensity:1.02,keyIntensity:2.18,bloomThreshold:.93};
export const CH05_LIGHTING={
  avenue:{...base,bg:0xa1cbee},
  research:{...base,bg:0x556779,fillColor:0x69ecff,keyColor:0xf7fbff},
  chamber:{...base,bg:0x414558,keyColor:0xffe6b4,hemiGround:0x485264,fillColor:0x74ffd4,bloomStrength:.27},
  orbit:{...base,bg:0x101431,hemiSky:0xd9deff,keyColor:0xddeaff,fillColor:0x74cbff,bloomStrength:.32},
  royal:{...prior.doom_takeover_throne,fog:null,blackFloor:base.blackFloor}
};
