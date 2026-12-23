import {CH07_LIGHTING as previous} from './lighting_ch07.js';
const light=(base,keyColor,fillColor,bloomStrength)=>({...base,keyColor,fillColor,bloomStrength,hemiIntensity:1.06,keyIntensity:2.33,fog:null});
export const CH08_LIGHTING={
 day:light(previous.marble,0xffeedb,0xb3cdee,.15),
 night:light(previous.ritual,0xffcdab,0xb0bceb,.22),
 magic:light(previous.pulse,0xffe1b7,0x9798e1,.29),
 red:light(previous.ember,0xffc498,0xef8d97,.25),
 royal:light(previous.throne,0xffe4ae,0xa5c8ea,.18),
 vows:light(previous.council,0xffdbbd,0xd09eb7,.22)
};
