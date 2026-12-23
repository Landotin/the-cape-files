import * as T from 'three';
import {put,group,box,drum,ball,glow} from './p5_props.js';
import {createMultiplaneWall,createSkyVistaLayer,createMicroClutterStrip,createHeroInsertCard,createStreetLamp,createCanvasTableau} from '../../../engine/sets/prefabs.js';
import {loadScultaAsset} from '../../../engine/sets/sculta_loader.js';

export function createZorbaLatveriaSet(){
 const root=new T.Group(),street=group(root),hq=group(root),lab=group(root),balcony=group(root);
 const gold=0xd9a25b,stone=0x74768b,iron=0x3a4156;
 box(root,0x777585,0,-.1,0,26,.19,16);
 for(let i=-10;i<=10;i++)box(root,0x575666,i*.86,-.004,-.4,.015,.007,11);
 function plaque(p,x,y,z,w,title,fill){
   return put(p,createHeroInsertCard({width:w,height:w*.32,drawCustom(c,W,H){
     c.fillStyle=fill;c.fillRect(0,0,W,H);c.strokeStyle='#f3cf7e';c.lineWidth=20;c.strokeRect(22,28,W-44,H-56);
     c.fillStyle='#fff4d0';c.font='bold 168px Georgia';c.textAlign='center';c.fillText(title,W/2,H*.61,W*.86);
   }}),x,y,z);
 }
 for(const p of [hq,lab]){
   put(p,createMultiplaneWall({width:18,height:7,style:'stone_ashlar',baseColor:p===hq?'#865452':'#45587a',lightPool:{x:.5,y:.4}}),0,3.35,-3.8);
   for(let i=-3;i<=3;i++){
     box(p,iron,i*2.5,2.4,-3.65,.19,5,.25);
     for(let j=0;j<3;j++)box(p,gold,i*2.5,.33+1.9*j,-3.62,.32,.11,.36);
   }
 }
 const map=createHeroInsertCard({width:3.9,height:2.32,drawCustom(c,w,h){
   c.fillStyle='#d9b887';c.fillRect(0,0,w,h);c.strokeStyle='#b29064';c.lineWidth=3;
   for(let i=0;i<16;i++){c.beginPath();c.moveTo(i*70,0);c.lineTo(i*70,h);c.stroke();c.beginPath();c.moveTo(0,i*70);c.lineTo(w,i*70);c.stroke()}
   c.fillStyle='#8e9956';c.beginPath();
   for(let i=0;i<28;i++){const a=i*Math.PI/14,r=230+50*Math.sin(i*4);c.lineTo(525+1.42*r*Math.cos(a),332+r*Math.sin(a))}c.fill();
   c.strokeStyle='#a73837';c.lineWidth=12;c.setLineDash([20,8]);c.beginPath();c.moveTo(147,498);c.quadraticCurveTo(305,145,653,238);c.stroke();
   c.fillStyle='#984135';c.font='bold 96px serif';c.fillText('✕',620,272);
   c.font='bold 44px Georgia';c.fillStyle='#503b33';c.fillText('LATVERIA',54,69);
 }});
 put(hq,map,.36,2.16,-3.43);
 for(const s of [-1,1]){
   box(hq,0x9d3248,3.57*s,2.49,-3.36,1.06,2.49,.1);
   box(hq,gold,3.57*s,3.76,-3.34,1.3,.1,.13);
   for(let j=0;j<3;j++)box(hq,gold,3.57*s+(j-1)*.2,2.45,-3.27,.16,.24+.14*(j===1),.04);
   box(lab,iron,2.53*s,.72,-1.84,1.32,1.44,.58);
   for(let j=0;j<5;j++){
     box(lab,0x566077,2.53*s,.21+j*.24,-1.52,1.18,.2,.06);
     for(let i=0;i<4;i++)ball(lab,glow(i%2?0x56ebeb:0xe6a44d),2.53*s+i*.17-.4,.21+j*.24,-1.47,.04);
   }
   const path=new T.CatmullRomCurve3([new T.Vector3(s*2.6,1.42,-1.8),new T.Vector3(s*2,3.55,-2),new T.Vector3(s*.65,3.18,-.8),new T.Vector3(.7,2.38,-.36)]);
   lab.add(new T.Mesh(new T.TubeGeometry(path,40,.043,8,false),new T.MeshStandardMaterial({color:0x2a3348})));
 }
 put(street,createSkyVistaLayer({theme:'twilight_peaks',width:38,height:15}),0,4,-10);
 for(let i=-2;i<=2;i++){
   const x=i*3.82;
   put(street,createMultiplaneWall({width:3.84,height:4.7,style:'plaster_timber',baseColor:i%2?'#665e78':'#686c83'}),x,2.3,-4.1);
   for(let j=-1;j<=1;j++){
     box(street,iron,x+j*1.16,3.24,-4,.84,1.22,.12);
     for(let k=0;k<4;k++)box(street,k===2||i%2?glow(0xffd68e):0x7693ae,x+j*1.16+(k%2-.5)*.34,2.99+Math.floor(k/2)*.5,-3.92,.29,.44,.04);
   }
   box(street,0x3d3a52,x,.93,-3.94,1.34,1.86,.13);
   for(let j=-4;j<=4;j++)box(street,j%2?0xb04651:0xe8cda9,x+j*.36,2.28,-3.55,.36,.16,1.04).rotation.x=.29;
 }
 const curfew=plaque(street,1.7,2.48,-2.79,2.04,'CURFEW','#84333c');
 const shrine=group(street);
 box(shrine,iron,0,.71,-1.7,1.34,1.44,.66);
 plaque(shrine,0,1.08,-1.33,1.24,'DOOM','#205539');
 for(let i=0;i<21;i++){
   const x=Math.cos(i*2.4)*(1.32+i*.027),z=-1+Math.sin(i*2.4)*.52;
   drum(shrine,0xffedcc,x,.135,z,.043,.27);ball(shrine,glow(0xffb64a),x,.32,z,.036,.081,.036);
 }
 const skies=['city_skyline','twilight_peaks'].map(theme=>put(balcony,createSkyVistaLayer({width:35,height:14,theme}),0,3.51,-9));
 for(let i=-12;i<=12;i++){
   drum(balcony,stone,i*.53,.46,-1.75,.083,.86,.13);
   for(const h of [.15,.77])drum(balcony,0xb1a195,i*.53,h,-1.75,.14,.09);
 }
 box(balcony,0xa99b91,0,.94,-1.75,14,.16,.41);
 put(balcony,createMicroClutterStrip({kind:'hanging_ivy',width:11,height:.58}),0,.85,-1.53);
 for(const p of [street,balcony])for(const s of [-1,1])put(p,createStreetLamp({height:2.8}),s*2.79,0,-1.53);
 const beam=put(street,createCanvasTableau({width:3.6,height:.62,texW:800,texH:160,drawFn(c,w,h){
   c.shadowBlur=27;c.shadowColor='#ff1515';c.fillStyle='#ff3232';c.fillRect(0,70,w,20);c.fillStyle='#fff6d7';c.fillRect(0,77,w,6);
 }}),-.2,.97,.23);
 beam.material.depthWrite=false;
 beam.visible=false;
 const axis=new T.Vector3(1,0,0),port=new T.Vector3(),target=new T.Vector3(),direction=new T.Vector3();
 const spark=ball(street,glow(0xffedaa),0,0,0,.11);
 spark.visible=false;
 // Compute the pulse from shot time alone, including after a reverse seek.
 function updatePulse(t,o){
   const firing=patrol.visible && o.hit===true && t>=.55 && t<.82;
   beam.visible=firing;
   spark.visible=firing && t>=.65 && t<.78;
   if(!firing)return;
   port.set(-.59,.99,.52).applyQuaternion(patrol.quaternion).add(patrol.position);
   target.fromArray(o.impact);
   const head=Math.min(1,(t-.55)/.10),tail=Math.max(0,(t-.72)/.10);
   direction.subVectors(target,port);
   beam.position.copy(port).addScaledVector(direction,(head+tail)*.5);
   beam.scale.x=direction.length()*(head-tail)/3.6;
   beam.quaternion.setFromUnitVectors(axis,direction.normalize());
   spark.position.copy(target);spark.scale.setScalar(.09+.09*Math.sin((t-.65)*24));
 }
 let patrol,chair;
 const ready=Promise.all([loadScultaAsset('assets/models/zorba_patrol_robot.glb'),loadScultaAsset('assets/models/mind_transfer_chair.glb')]).then(([robot,seat])=>{
   patrol=put(street,robot,1.67,0,-.33);chair=put(lab,seat,.7,0,-.35);
 });
 return {root,ready,update(t,r,o){
   hq.visible=o.mode==='rebel_hq';lab.visible=o.mode==='mind_transfer_lab';balcony.visible=o.mode==='castle_balcony';
   street.visible=o.mode==='curfew_night'||o.mode==='memorial_night';shrine.visible=o.mode==='memorial_night';
   skies[0].visible=o.timeOfDay==='sunset';skies[1].visible=!skies[0].visible;
   curfew.visible=!!o.curfew;
   patrol.visible=!!o.patrol&&!o.clearStreet;patrol.position.x=1.69+(1-o.u)*(o.march?.88:0);patrol.rotation.y=-.57;
   patrol.position.y=o.march?Math.abs(Math.sin(t*5))*.056:0;
   updatePulse(t,o);
 }};
}


