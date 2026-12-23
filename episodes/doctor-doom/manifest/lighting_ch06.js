import {CH05_LIGHTING as prior} from './lighting_ch05.js';
const key={...prior.avenue,blackFloor:[.034,.038,.048],fog:null,keyIntensity:2.24,hemiIntensity:1.07,bloomThreshold:.94,bloomStrength:.23};
export const CH06_LIGHTING={
  daylight:{...key},
  revolt:{...key,bg:0xc49286,keyColor:0xffe2b3,fillColor:0xcfcaff},
  court:{...prior.royal,fog:null,keyIntensity:2.34,hemiIntensity:1.06,blackFloor:key.blackFloor},
  midnight:{...key,bg:0x22294b,keyColor:0xcddeff,fillColor:0xb6bdff,hemiGround:0x494765},
  current:{...key,bg:0x555579,keyColor:0xe3eaff,fillColor:0x63ffea,bloomStrength:.31},
  strange:{...key,bg:0x655896,keyColor:0xffefe3,fillColor:0xcaafff,hemiGround:0x6f5982},
  divine:{...key,bg:0xe5bb75,keyColor:0xffefc6,fillColor:0xffe5a6,bloomStrength:.27}
};


