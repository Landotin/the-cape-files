import {CH06_LIGHTING as earlier} from './lighting_ch06.js';
function light(bg,keyColor,fillColor,bloomStrength=.16) {
  return {...earlier.daylight,bg,keyColor,fillColor,bloomStrength,
    hemiIntensity:1.09,keyIntensity:2.35,blackFloor:[.038,.038,.046],fog:null,bloomThreshold:.92};
}
export const CH07_LIGHTING={
  marble:light(0x92bbd6,0xffe8bc,0xcddcff),
  pulse:light(0x191635,0xfbe6ff,0x9762ff,.34),
  council:light(0xbad0dc,0xffdea2,0xb6cbff),
  ritual:light(0x2b2855,0xffeccd,0x7a88ff,.26),
  ember:light(0x7a2735,0xffcf93,0xeb6347,.28),
  mercy:light(0xffebc7,0xfff8ec,0xf3ddbd,.24),
  throne:{...earlier.court,hemiIntensity:1.05,keyIntensity:2.28,fog:null},
};

