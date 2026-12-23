import * as T from 'three';
import {put,group,box,drum,ball,glow,shape} from './p5_props.js';
import {createCanvasTableau} from '../../../engine/sets/prefabs.js';
import {loadScultaAsset} from '../../../engine/sets/sculta_loader.js';
import {starCurtain} from './set_beyonder_realm.js';

export function createBattleworldSet(){
 const root=new T.Group(),palace=group(root),stones=group(root);
 starCurtain(root,'battleworld');
 box(root,0xad7666,0,-.13,-.5,30,.25,20);
 for(let i=0;i<58;i++){
   let x=Math.sin(i*13)*8,z=-2.6+Math.cos(i*23)*3.2;
   if(Math.abs(x)<2.3&&z>-.8)continue;
   const rock=shape(root,new T.DodecahedronGeometry(.07+i%4*.038),i%2?0x985f60:0xd39775,x,.03,z);rock.scale.set(1.6,.7,1);rock.rotation.y=i;
 }
 for(let i=-4;i<=4;i++){
   const x=i*1.14,h=3.55+1.85*Math.cos(i*1.51),z=-6.9+Math.abs(i)*.29;
   box(palace,0xd6a244,x,h/2,z,1.14,h,1.12);
   box(palace,0xffd56f,x,h-.08,z,1.24,.24,1.21);
   const roof=shape(palace,new T.ConeGeometry(.89,1.35,4),0xcd733d,x,h+.68,z);roof.rotation.y=.785;
   ball(palace,glow(0xffdd77),x,h+1.38,z,.072);
   for(let j=0;j<3;j++)for(let k=0;k<2;k++)box(palace,glow(0xffed98),x+(k-.5)*.49,h*(.24+j*.27),z+.569,.17,.36,.04);
 }
 for(let i=0;i<4;i++)box(palace,0xeac378,0,.08+i*.16,-4.6-i*.35,4.8-i*.47,.16,.39);
 box(palace,0x965237,0,1.28,-6.16,1.35,1.48,.24);
 for(const s of [-1,1])box(palace,0xffda74,s*.335,2.32,-6.16,.99,.17,.27).rotation.z=-s*.76;
 function crystal(p,x,z,h,i){
   const g=group(p,x,0,z);g.rotation.z=.28*Math.sin(i*4);
   shape(g,new T.CylinderGeometry(.158,.191,h*.77,5),i%2?0x47d7cb:0x76accf,0,h*.385,0);
   shape(g,new T.ConeGeometry(.158,h*.23,5),i%2?0xa0fff1:0x9cdef7,0,h*.885,0);
   box(g,glow(0xd2ffff),-.071,.46*h,.144,.019,h*.54,.015);
 }
 for(let i=0;i<38;i++){
   const side=i%2?1:-1;
   crystal(root,side*(2.47+Math.abs(Math.sin(i*13))*4),-1.21-i%7*.63,.53+(i%6)*.41,i);
 }
 for(let i=0;i<6;i++)crystal(stones,.62+i*.28,.12,1.05+.32*(i%3),i);
 const discharge=put(root,createCanvasTableau({width:4.75,height:2.9,texW:1024,texH:512,drawFn(c,w,h,t){
   if(!t)return;
   c.save();c.shadowBlur=20;c.shadowColor='#86fcff';c.lineJoin='round';
   for(let j=0;j<6;j++){c.beginPath();c.moveTo(850,192);
     for(let k=1;k<=30;k++){const u=k/30;c.lineTo(850-670*u,192+111*u+(44*Math.sin(u*13+j+t*10)+13*Math.cos(k*3+j))*Math.sin(Math.PI*u))}
     c.strokeStyle=j%2?'#fff5bd':'#8ffaff';c.lineWidth=2+j;c.stroke();
   }
   c.restore();
 }}),0,1.34,.53);
 discharge.material.depthWrite=false;
 let machine;
 const ready=loadScultaAsset('assets/models/beyonder_siphon.glb').then(model=>{machine=put(root,model,-1.27,0,-.44)});
 return {root,ready,update(t,r,o){
   palace.visible=o.mode==='golden_citadel';palace.position.y=o.build?-6*Math.pow(1-Math.min(1,o.u*1.6),3):0;
   stones.visible=!!o.hide;machine.visible=o.mode==='siphon_battle';
   discharge.visible=!!o.blast&&t>=.5&&o.u<.84;if(discharge.visible)discharge.userData.redraw(t);
 }};
}


