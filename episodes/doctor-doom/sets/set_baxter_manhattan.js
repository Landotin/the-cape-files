import * as T from 'three';
import {put,group,shape,box,ball,drum,glow,ring,deck,flight,probe} from './p5_props.js';
import {createStarfield,createCrate} from '../../../engine/sets/props_common.js';
import {createSkyVistaLayer,createStreetLamp,createBillowingSmoke,createMultiplaneWall,createMicroClutterStrip,createCanvasTableau} from '../../../engine/sets/prefabs.js';
import {woodPlankMat} from '../../../engine/sets/materials.js';
export function createBaxterManhattanSet(){
 const root=new T.Group(),city=group(root),lab=group(root),space=group(root),plaza=group(city),roof=group(city);
 put(city,createSkyVistaLayer({theme:'city_skyline',width:34,height:14}),0,2,-11);
 box(city,0x8894a3,0,-.11,0,24,.22,10);
 for(let i=-8;i<=8;i++)for(const s of [-1,1])box(city,0x717f8e,s===1?i:0,.001,s===1?0:i,s===1?.014:20,.002,s===1?10:.014);
 const label=(p,x,y,z,w,h,txt,col='#23394c')=>put(p,createCanvasTableau({width:w,height:h,texW:768,texH:192,drawFn(c,W,H){c.fillStyle=col;c.fillRect(0,0,W,H);c.strokeStyle='#edca87';c.lineWidth=6;c.strokeRect(7,7,W-14,H-14);c.fillStyle='#fff6dc';c.font='bold 108px Georgia';c.textAlign='center';c.fillText(txt,W/2,132,W*.9)}}),x,y,z);
 for(let i=-2;i<=2;i++){
  const x=i*4.1;box(plaza,[0x8b7166,0xcaa58c,0x93877c,0x917466,0x79959b][i+2],x,4,-4.43,4.06,8,1);
  for(let j=-1;j<=1;j++)for(let k=0;k<4;k++){
   const y=k?1.98+1.35*k:1;box(plaza,0xe3dac4,x+j*1.22,y,-3.86,1.09,k?1.12:2,.15);box(plaza,0x385571,x+j*1.22,y,-3.76,.93,k?.96:1.86,.08);box(plaza,0x779db5,x+j*1.22,y+.25,-3.71,.88,.39,.03)
  }
  for(let j=-5;j<=5;j++){const b=box(plaza,j%2?0xffe6be:i===0?0x215786:0xab4440,x+j*.36,2.12,-3.46,.36,.16,.89);b.rotation.x=.24;box(plaza,b.material,x+j*.36,1.95,-3.04,.36,.22,.07)}
  label(plaza,x,2.59,-3.73,3.95,.64,['DINER','DAILY NEWS','BAXTER BUILDING','HATS','COFFEE'][i+2]);
 }
 for(const s of [-1,1])put(plaza,createStreetLamp({height:2.55}),s*3.28,0,-1.38);
 box(roof,0x996b5c,0,.24,-2.9,15,.48,.42);box(roof,0xcab8aa,0,.5,-2.9,15,.08,.51);
 const tank=group(roof,-3.18,0,-2);for(const x of [-.5,.5])for(const z of [-.5,.5])box(tank,0x3e4851,x,.63,z,.11,1.26,.11);
 drum(tank,woodPlankMat('#956952','#663d26',5,1),0,1.99,0,.84,1.62);for(const y of [1.28,2,2.72])drum(tank,0x404755,0,y,0,.87,.055);drum(tank,0x434757,0,3.15,0,.04,.78,1.05);
 box(roof,0x975b46,3.8,1.33,-2.38,2.65,2.66,1.2);box(roof,0x524d50,3.8,2.72,-2.38,2.85,.17,1.4);label(roof,3.56,1.83,-1.76,1.84,.57,'BAXTER');
 const smoke=put(roof,createBillowingSmoke({radius:.79}),-1.85,1.85,-4);put(roof,createCrate(.61),2.77,.31,-.55);
 const board=deck(city),shield=ring(city,glow(0x97ffce),1.35,1.47,-.14,1.14,.055),blast=ball(city,glow(0xffa02b),0,1.4,0,.26,.09,.1);
 put(lab,createMultiplaneWall({style:'industrial_steel',baseColor:'#9aafbb',width:14,height:6}),0,3,-3.2);box(lab,0x72909a,0,-.09,0,20,.18,12);
 put(lab,createMicroClutterStrip({kind:'overhead_cables'}),0,3.4,-2.84);
 put(lab,createCanvasTableau({width:4.4,height:2.15,texW:1024,texH:512,drawFn(c,w,h){c.fillStyle='#274858';c.fillRect(0,0,w,h);c.strokeStyle='#bbddd9';c.lineWidth=5;c.strokeRect(12,12,w-24,h-24);c.fillStyle='#f1e9c9';c.font='italic 52px Georgia';c.fillText('ΔE = ∫ P dt',70,104);c.fillText('v² = GM / r',70,193);for(let j=0;j<4;j++){c.beginPath();c.ellipse(716,238,210-j*34,115-j*12,-.49,0,7);c.stroke()}c.fillStyle='#ffb552';c.beginPath();c.arc(718,238,48,0,7);c.fill();c.beginPath();for(let i=0;i<420;i++)c.lineTo(57+i,351+Math.sin(i/27)*53);c.stroke()}}),0,2.11,-3.1);
 for(const s of [-1,1]){box(lab,0x364765,3.08*s,1.27,-2.64,1.25,2.54,.79);for(let j=0;j<6;j++){box(lab,0x7a91a3,3.08*s,.3+j*.38,-2.23,1.14,.31,.06);for(let i=0;i<4;i++)ball(lab,glow(i===0?0xff9172:0x7cffff),3.08*s-.4+i*.21,.3+j*.38,-2.16,.048)}}
 const bench=group(lab,1,0,.25);box(bench,0x94603d,0,.77,0,2.24,.14,.92);for(const x of [-.9,.9])box(bench,0x465367,x,.35,0,.16,.7,.74);
 for(let i=0;i<3;i++){const x=.61+i*.14;drum(bench,0xa5deed,x,1,0,.055,.32);drum(bench,[0xff775e,0xf8cb36,0x60cc9f][i],x,.91,0,.058,.14)}
 const drone=probe(lab);
 put(space,createStarfield({count:740,width:24,height:14,z:-7}));ball(space,0x528ace,0,-7.3,-4,7.4);const rocket=group(space);drum(rocket,0xe7e8de,0,0,0,.33,1.65);drum(rocket,0xd24f44,0,1.17,0,.012,.72,.33);drum(rocket,0x385069,0,-.93,0,.19,.24,.32);ball(rocket,glow(0xffab32),0,-1.36,0,.19,.49,.19);
 for(let j=0;j<3;j++){ring(rocket,0x496682,0,.55-j*.38,.32,.12,.03);ball(rocket,glow(0x85defe),0,.55-j*.38,.32,.1,.1,.03)}
 for(const s of [-1,1])box(rocket,0xbe473d,s*.36,-.68,0,.17,.66,.16).rotation.z=s*.4;
 const rays=Array.from({length:24},(_,i)=>{const b=box(space,glow([0xffdd63,0x60ffff,0xff7ef4][i%3]),0,0,i%4-2,.024,2+i%3,.024);b.rotation.z=.94;return b});
 return {root,update(t,r,o){city.visible=o.mode==='manhattan_day';lab.visible=o.mode==='baxter_lab';space.visible=o.mode==='space_rocket';plaza.visible=!o.roof;roof.visible=!!o.roof;smoke.userData.updateSmoke(t);smoke.visible=!!o.damage;
 board.visible=!!o.board;board.position.set(...flight(o.u,o));shield.visible=!!o.shield;shield.scale.setScalar(.96+.04*Math.cos(8*t));blast.visible=!!o.blast;blast.position.x=-1.7+2.19*Math.min(1,o.u*1.8);blast.position.y=1.13+o.u*.6;
 drone.visible=!!o.drone;bench.visible=!!o.drone;drone.position.set(.84,1.07+(o.launch?o.u**2*2:0),.26);drone.rotation.y=.25*Math.sin(5*t);
 rocket.position.set(o.u*1.9-1,.8+o.u*.65,0);rocket.rotation.z=-.65+.06*Math.sin(7*t);rays.forEach((v,i)=>v.position.set(((i*2.37+t*8)%12)-6,((i*3.51-t*6+60)%8)-3,i%4-2))}}
}
