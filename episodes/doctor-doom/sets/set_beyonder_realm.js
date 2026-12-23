import * as T from 'three';
import {put,group,box,drum,ball,glow} from './p5_props.js';
import {createCanvasTableau} from '../../../engine/sets/prefabs.js';

export function starCurtain(p,mode){
 const dawn=mode==='concept_white',web=mode==='outside_universe';
 const art=createCanvasTableau({width:32,height:15,texW:2048,texH:1024,transparent:false,drawFn(c,w,h){
   const g=c.createLinearGradient(0,0,0,h);
   g.addColorStop(0,dawn?'#f1dbac':web?'#462245':'#191c51');
   g.addColorStop(.54,dawn?'#fffcdf':web?'#d0724a':'#734983');
   g.addColorStop(1,dawn?'#fff5de':web?'#913d4c':'#f79381');c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let i=0;i<1024;i++){
     const x=i*1367%w,y=(i*i*31+i*71)%h;
     c.fillStyle=i%3?'#fff3cfb3':'#a6ecff9b';c.fillRect(x,y,1+i%4,1+i%4);
   }
   if(web){
     c.lineWidth=3;c.strokeStyle='#ffd69295';
     for(let i=0;i<28;i++){
       c.beginPath();c.moveTo(0,i*43);c.bezierCurveTo(712,730*Math.sin(i)+529,1374,860*Math.cos(i)+530,w,1050-i*43);c.stroke();
     }
     c.save();c.translate(783,456);c.shadowBlur=48;c.shadowColor='#ffd973';c.fillStyle='#2d244d';c.beginPath();c.arc(0,0,155,0,7);c.fill();c.strokeStyle='#ffe5aa';c.lineWidth=8;c.stroke();
     for(let i=0;i<1500;i++){let r=i/10,a=i*.007+(i%2)*Math.PI;c.fillStyle=i%2?'#b48aff':'#ffedcf';c.fillRect(r*Math.sin(a)+12*Math.sin(i*2),r*Math.cos(a)+11*Math.cos(i*5),3,3)}c.restore();
   }else{
     c.save();c.translate(w/2,dawn?530:330);
     for(let i=0;i<38;i++){
       c.rotate(Math.PI/19);c.fillStyle=dawn?'#fffef3b5':'#ffe8b737';c.beginPath();c.moveTo(0,0);c.lineTo(-30,500+i%3*150);c.lineTo(27,500+i%3*150);c.fill();
     }
     const sun=c.createRadialGradient(0,0,3,0,0,182);
     sun.addColorStop(0,'#ffffff');sun.addColorStop(.3,'#fff39b');sun.addColorStop(1,'#ffa54d00');
     c.fillStyle=sun;c.fillRect(-183,-183,366,366);c.restore();
     if(!dawn){
       c.save();c.translate(665,372);c.rotate(.27);c.fillStyle='#be7182';c.beginPath();c.arc(0,0,102,0,7);c.fill();
       c.strokeStyle='#ffd9c7';c.lineWidth=8;c.beginPath();c.ellipse(0,0,169,23,0,0,Math.PI);c.stroke();c.restore();
       for(let i=0;i<3;i++){c.fillStyle=['#7e739f','#635486','#493761'][i];c.beginPath();c.moveTo(0,h);
         for(let j=0;j<36;j++)c.lineTo(j*63,551+i*55+Math.sin(j*4+i)*56);c.lineTo(w,h);c.fill()}
     }
   }
 }});
 return put(p,art,0,2.17,-11);
}
export function createBeyonderRealmSet(){
 const root=new T.Group(),outer=starCurtain(root,'outside_universe'),white=starCurtain(root,'concept_white');
 const sparks=group(root);
 for(let i=0;i<55;i++)ball(sparks,glow(0xffe39b),Math.sin(i*7)*4,1.45+Math.cos(i*13)*2.3,-1-i%4,.013+i%3*.009);
 return {root,update(t,r,o){outer.visible=o.mode==='outside_universe';white.visible=!outer.visible;sparks.rotation.z=t*.062}};
}


