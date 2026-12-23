import {spellImpact,T,put,group,box,drum,ball,glow,shape,ring,gold,slate,steel,clamp,floor,wall,vista,trim,art,disk,lightColumn,spell} from './p7_stage.js';
import {loadScultaAsset} from '../../../engine/sets/sculta_loader.js';
import {createBookshelf} from '../../../engine/sets/prefabs.js';
import {createPineTree} from '../../../engine/sets/props_common.js';
export function createMysticTrialSet(){
 const root=new T.Group(),library=group(root),snow=group(root),trial=group(root);
 floor(library,0x865745);wall(library,'stone_ashlar','#73605c');trim(library,'hanging_ivy',3.6,-2.6);
 for(let i=-3;i<=3;i++)put(library,createBookshelf({width:2.05,height:3.9,rows:6,seed:42+i}),i*2.1,0,-3.16);
 const x=-1.22;
 for(const [y,w,h] of [[.11,1.08,.22],[.56,.73,.75],[1,1.14,.18]])box(library,slate,x,y,-.4,w,h,.8);
 ring(library,gold,x,.62,.017,.23,.035);
 const book=group(library,x,1.5,-.4),sphere=group(library,1.78,1.28,-1.1);
 drum(library,gold,1.78,.42,-1.1,.063,.84);drum(library,gold,1.78,.075,-1.1,.33,.15);
 for(let i=0;i<4;i++){const rim=ring(sphere,gold,0,0,0,.37+i*.05,.022);rim.rotation.x=i*.72;rim.rotation.y=i*.43}
 ball(sphere,glow(0x49ffc5),0,0,0,.125);
 for(const s of [-1,1]){
  box(book,0x125946,s*.27,-.079,0,.57,.08,.73).rotation.z=s*.32;
  box(book,glow(0xa4ffd2),s*.27,0,0,.52,.094,.69).rotation.z=s*.32;
  for(let j=0;j<6;j++)box(book,0x4b977d,s*.27,.051,-.22+j*.08,.4,.009,.02).rotation.z=s*.32;
 }
 const glyph=spell(library,x,2.22,-.61,'#7dffba');glyph.scale.setScalar(.57);
 function candles(p,x,z,count){
   for(let i=0;i<count;i++){const h=.34+.15*Math.sin(i*17),a=x+.2*(i-(count-1)*.5),b=z+.23*Math.cos(i);
    drum(p,0xf9daaa,a,h/2,b,.049,h);ball(p,glow(0xffbc64),a,h+.07,b,.038,.097,.038)
   }
 }
 candles(library,-2.55,.18,5);candles(library,2.43,.27,6);
 floor(snow,0xa2a7c2);vista(snow,'twilight_peaks');floor(trial,0x686890);vista(trial,'twilight_peaks');
 for(let j=-7;j<=7;j++)put(snow,createPineTree({height:3.5+Math.cos(j),snow:true}),j*1.36,0,-5.94+Math.cos(j*4));
 const rift=art(snow,1.4,1.6,-2.4,4,4,(c,w,h,t)=>{
   c.save();c.translate(w/2,h/2);c.shadowBlur=24;c.shadowColor='#ff7a24';
   for(let j=0;j<4;j++){c.beginPath();for(let i=0;i<=128;i++){const a=i*Math.PI/64,r=291-j*18+Math.sin(17*a+t*6)*13+Math.cos(9*a-t*4)*7;c.lineTo(.82*r*Math.sin(a),r*Math.cos(a))}c.fillStyle=['#f63212','#ffad27','#fffe92','#420f23'][j];c.fill()}
   c.restore()
 });
 const flakes=art(snow,0,1.9,.73,10,5,(c,w,h,t)=>{for(let i=0;i<119;i++)disk(c,'#fffbf2cb',(i*311+12*Math.sin(i+t))%w,(i*107+t*(26+i%21))%h,1+i%3)});
 candles(snow,-1.89,-1.41,9);candles(snow,1.78,-1.35,7);
 const fire=[];
 for(const side of [-1,1]){
   for(const p of [snow,trial])for(let i=0;i<3;i++){
     const x=side*(3.24+i*1.7),h=3.5+.81*Math.cos(i*3),z=-1.96-i*.74;
     box(p,slate,x,h/2,z,.69,h,.69);
     shape(p,new T.ConeGeometry(.49,.8,4),slate,x,h+.4,z).rotation.y=.785;
     for(let j=0;j<4;j++)box(p,gold,x,j<2?.1+j*.2:h-.2*(j-1),z,.79,.09,.79);
     art(p,x,h/2,z+.37,.46,2.24,(c,w,h)=>{c.strokeStyle=p===snow?'#ff9b40':'#9ceaff';c.lineWidth=11;
       for(let i=0;i<4;i++){c.beginPath();c.moveTo(w*.5,h*(i+.08)/4);c.lineTo(w*.5,h*(i+.82)/4);c.lineTo(w*.18,h*(i+.27)/4);c.lineTo(w*.86,h*(i+.45)/4);c.stroke()}
     },112)
   }
   const x=side*2.4;drum(trial,gold,x,.54,-1.08,.093,1.05);drum(trial,steel,x,1.09,-1.08,.41,.34,.15);
   fire.push(art(trial,x,1.53,-1.08,.77,.97,(c,w,h,t)=>{
     for(let i=0;i<6;i++){const x=w*(i+1)/7;c.beginPath();c.moveTo(x-32,h*.77);c.quadraticCurveTo(x-68,h*.57,x+36*Math.sin(t*6+i),h*(.28+.2*Math.sin(i*7+t*5)));c.quadraticCurveTo(x+75,h*.64,x+24,h*.77);c.fillStyle=i%2?'#bffaff':'#47caff';c.fill()}
   },256))
 }
 const mandala=spell(trial,0,.019,0,'#ffdf86');mandala.rotation.x=-Math.PI/2;mandala.scale.setScalar(2.58);
 const winner=lightColumn(trial,1.08,-.46);
 const ready=loadScultaAsset('assets/models/vishanti_altar.glb').then(m=>{put(trial,m,0,0,-2.62);m.scale.setScalar(1.19)});
 const impact=spellImpact(root,-.34,.98,'#7fffb7');
 return {root,ready,update(t,r,o){
   impact(o.fight?t-(t<1.4?.87:1.73):2);
   library.visible=o.mode==='arcane_library';snow.visible=o.mode==='midsummer_shrine';trial.visible=o.mode==='sorcerer_trial';
   if(library.visible){book.position.y=1.45+.08*Math.sin(t*2.3);book.rotation.x=.33;book.rotation.y=.32*Math.sin(t);sphere.rotation.y=t;glyph.userData.redraw(r)}
   if(snow.visible){rift.visible=!!o.rift;if(o.rift)rift.userData.redraw(r);flakes.userData.redraw(t)}
   winner(trial.visible&&o.winner&&t>=.36,t,clamp((t-.36)*3.2));
   if(trial.visible){mandala.userData.redraw(t*.27);fire.forEach(m=>m.userData.redraw(r))}
 }};
}
