import * as T from 'three';
import {put,group,shape,box,ball,drum,ring,glow,deck} from './p5_props.js';
import {createHeroInsertCard,createMultiplaneWall,createMicroClutterStrip,createSkyVistaLayer,createSailingShip,createCanvasTableau,createMullionedWindow} from '../../../engine/sets/prefabs.js';
import {drawHeroArmorBlueprint} from '../../../engine/sets/illustrations.js';
import {createBarrel,createCrate} from '../../../engine/sets/props_common.js';
import {woodPlankMat} from '../../../engine/sets/materials.js';
export function createDoomSchemesSet(){
 const root=new T.Group(),room=group(root),beach=group(root),time=group(room),lab=group(room),news=group(room);
 const brass=0xc09648,iron=0x344157,ice=glow(0x8cfdff),oak=woodPlankMat('#955632','#623921',2,1);
 box(room,0x52606b,0,-.12,0,22,.24,14);
 put(room,createMultiplaneWall({baseColor:'#768184',height:7,width:16}),0,3.5,-3.45);
 put(room,createMicroClutterStrip({kind:'overhead_cables',width:11}),0,3.65,-2.78);
 for(const s of [-1,1]){
  put(room,createMullionedWindow({width:1.2,height:3.5,arched:true,glassColor:0x71aa9c,frameColor:brass,emissive:true}),s*3.36,2.07,-3.28);
  for(const x of [2.46,4.31]){drum(room,iron,x*s,2,-3, .15,4);for(let i=0;i<6;i++)drum(room,brass,x*s,.28+i*.69,-3,.18,.075)}
  put(room,new T.PointLight(0xffb352,2,6),s*2.75,2.6,-1.47);
  for(let j=0;j<4;j++)box(room,brass,s*(2.7+j*.31),.006,0,.04,.01,8);
 }
 const screen=put(news,createHeroInsertCard({width:3.9,height:2.25,drawCustom(c,w,h){c.fillStyle='#244367';c.fillRect(0,0,w,h);c.fillStyle='#b0d7ef';c.fillRect(25,25,w-50,h-165);for(let i=0;i<20;i++){c.fillStyle='#7593ac';c.fillRect(25+i*48,330+110*Math.sin(i*8),48,203-110*Math.sin(i*8))}c.fillStyle='#b43233';c.fillRect(36,39,156,72);c.fillStyle='white';c.font='bold 51px sans-serif';c.fillText('LIVE',51,94);c.font='bold 65px sans-serif';c.fillText('FOUR SAVE NEW YORK',59,618,w-118)}}),0,1.54,-1.54);
 box(news,iron,0,1.54,-1.78,4.28,2.63,.38);
 for(const s of [-1,1])for(let j=0;j<5;j++){box(news,iron,s*2.65,.36+j*.55,-1.82,.82,.51,.38);for(let k=0;k<3;k++)ball(news,k===1?ice:brass,s*2.65+(k-1)*.22,.34+j*.55,-1.6,.061)}
 const wheel=group(time,0,1.86,-2.38);for(const r of [1.46,1.32,1.02,.76,.22])ring(wheel,r===1.46?brass:ice,0,0,0,r,.037);
 for(let i=0;i<60;i++){const a=i*Math.PI/30;box(wheel,i%5?ice:brass,1.16*Math.sin(a),1.16*Math.cos(a),0,.037,i%5?.08:.23,.055).rotation.z=-a}
 box(wheel,brass,0,.46,.1,.09,1.03,.07);box(wheel,brass,.29,0,.1,.65,.09,.07);
 for(let i=0;i<3;i++)drum(time,i===1?ice:iron,0,.03+i*.06,0,2.03-i*.065,.06);
 const ship=put(beach,createSailingShip({scale:.48}),-.5,-.6,-5.8);put(beach,createSkyVistaLayer({width:35,height:15}),0,1,-12);
 box(beach,0x57afbb,0,-.16,-6,24,.28,9);box(beach,0xe5bc7f,0,-.13,.65,18,.26,5.5);
 for(const s of [-1,1]){put(beach,createBarrel(.94),s*2.6,0,-1);put(beach,createCrate(.58),s*3,.29,-.5);const palm=group(beach,3.49*s,0,-1.56);palm.rotation.z=s*.25;drum(palm,0x8e6137,0,1.63,0,.11,3.26,.21);for(let i=0;i<7;i++){let leaf=group(palm,0,3.2,0);leaf.rotation.y=i*.94;ball(leaf,0x388340+i*0x050400,.68,0,0,1,.12,.27).rotation.z=-.24+i*.09}}
 const chest=group(beach,.56,0,.14);box(chest,oak,0,.35,0,1.41,.7,.8);const lid=group(chest,0,.7,-.4);box(lid,oak,0,.11,.4,1.41,.22,.81);
 for(const s of [-1,1]){box(chest,brass,s*.52,.35,0,.09,.73,.84);box(lid,brass,s*.52,.11,.4,.09,.24,.84)}box(chest,brass,0,.53,.44,.22,.28,.065);ball(chest,iron,0,.54,.48,.05);
 const treasure=group(chest),chain=group(chest);for(let i=0;i<27;i++){
 const x=.49*Math.sin(i*4.11),z=.29*Math.cos(i*3.9),y=.76+.21*Math.cos(i*5)**2;
 drum(treasure,0xffc442,x,y,z,.114,.053).rotation.z=Math.sin(i)*.87;ring(chain,0x65788e,x,y,z,.104,.034).rotation.y=i*1.31}
 put(lab,createCanvasTableau({width:1.84,height:1.99,drawFn:drawHeroArmorBlueprint}),-1.35,2.07,-3.24);
 const chair=group(lab,1,0,0);box(chair,iron,0,1.18,-.55,1.21,2.36,.27);box(chair,0x85383c,0,1.25,-.38,.93,1.99,.14);box(chair,0x7a363a,0,.33,-.31,1.04,.66,.54);
 for(const s of [-1,1]){drum(chair,iron,s*.85,1.28,-.37,.145,2.56);for(let j=0;j<15;j++)drum(chair,brass,s*.85,1.48+j*.065,-.37,.19,.04);ball(chair,ice,s*.85,2.62,-.37,.21);box(chair,iron,s*.55,.42,0,.16,.84,.54)}
 const arcs=group(chair);for(let i=0;i<3;i++){const pts=Array.from({length:16},(_,j)=>new T.Vector3(-.85+j*.113,2.6+Math.sin(32*j+i)*.105,.01));shape(arcs,new T.TubeGeometry(new T.CatmullRomCurve3(pts),40,.015,4),ice)}
 const lever=group(lab,-.13,.82,.13);box(lab,iron,-.13,.41,.13,.34,.82,.42);box(lever,brass,0,.19,0,.054,.38,.052);ball(lever,0xdd322a,0,.39,0,.09);
 const conveyor=group(lab);for(let i=0;i<26;i++)ball(conveyor,ice,0,0,0,.037+.018*Math.sin(i));
 const board=deck(lab);board.position.set(2.45,1.21,-.66);board.rotation.z=1.57;
 return {root,update(t,r,o){const u=o.u;beach.visible=o.mode==='island';room.visible=!beach.visible;news.visible=o.mode==='news';lab.visible=o.mode==='power_siphon_lab';time.visible=o.mode==='time_platform';wheel.rotation.z=-t*1.9;ship.rotation.z=.028*Math.sin(t*2);chest.visible=!!o.chest;lid.rotation.x=o.chains?-1.71*Math.min(u*4,1):-1.61;chain.visible=!!o.chains;treasure.visible=!chain.visible;arcs.visible=conveyor.visible=!!o.active;arcs.scale.y=1+Math.sin(r*29)*.035;lever.rotation.z=o.active?-.85:1.04;board.visible=!o.taken;
 conveyor.children.forEach((v,i)=>{const a=(i/26+t*.8)%1;v.position.set(.93-2.1*a,.83+.24*Math.sin(a*3.14)+.09*Math.sin(i+r*13),.32)})}}
}
