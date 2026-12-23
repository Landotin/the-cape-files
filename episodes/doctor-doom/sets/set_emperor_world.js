import {T,put,group,box,drum,ball,glow,shape,ring,gold,slate,oak,steel,clamp,floor,wall,vista,trim,panel,art,title,poly,disk} from './p7_stage.js';
import {loadScultaAsset} from '../../../engine/sets/sculta_loader.js';
import {makeLowPolyEarthTexture} from '../../../engine/sets/set_space_globe.js';
import {createBillowingSmoke} from '../../../engine/sets/prefabs.js';
import {woodPlankMat} from '../../../engine/sets/materials.js';

export function createEmperorWorldSet(){
 const root=new T.Group(),bank=group(root),prism=group(root),orbit=group(root),war=group(root),un=group(root);
 const modes={bank_vault:bank,prism_chamber:prism,purple_orbit:orbit,war_truce:war,un_boardroom:un};
 const walnut=woodPlankMat('#905944','#593635',2,1);
 floor(bank,0xe3ceae);wall(bank,'marble_hall','#c2ac90');
 for(let i=-5;i<=5;i++)for(const d of [0,1])box(bank,0xc3aa8e,d?0:i*1.2,.002,d?i*1.2:0,d?16:.017,.009,d?.017:12);
 for(const x of [-4.5,-.3,4.2]){
  drum(bank,0xedd4ba,x,2.2,-2.96,.28,4.4);
  for(const y of [.14,.35,3.72,3.92])drum(bank,gold,x,y,-2.96,.39,.16)
 }
 box(bank,walnut,-2.4,.52,-1.95,3.7,1.04,.88);box(bank,gold,-2.4,1.07,-1.95,3.83,.09,1);
 for(let i=0;i<18;i++)drum(bank,gold,-4+i*.2,1.94,-2,.025,1.7);
 panel(bank,-2.26,3,-2,3.6,.77,(c,w,h)=>title(c,w,h,'BANK','#ffdc84','#164443'));
 const vault=group(bank,1.64,1.42,-2.13);
 box(vault,steel,0,0,-.71,3.1,3.02,1);
 for(const [r,k] of [[1.41,0xc0c2c5],[1.27,0x3b3d50],[1.21,0x282339]])drum(vault,k,0,0,-r*.1,r,.15).rotation.x=Math.PI/2;
 for(let i=0;i<18;i++)ball(vault,0x636a76,1.335*Math.cos(i*.349),1.335*Math.sin(i*.349),.01,.052);
 const door=group(vault,1.32,0,.12);door.rotation.y=1.86;
 drum(door,slate,-1.26,0,0,1.27,.26).rotation.x=Math.PI/2;
 ring(door,gold,-1.26,0,.2,.61,.045);
 for(let i=0;i<5;i++)for(let j=0;j<6-i;j++)box(vault,0xffc737,(j-(5-i)/2)*.34,-1.2+i*.18,.21,.32,.162,.43);
 for(let i=0;i<35;i++)drum(bank,0xfbb535,1.37+Math.sin(i)*.6,.03+.028*(i%6),-1.45+.24*Math.cos(i*5),.09,.036);

 floor(prism,0x655f7a);wall(prism,'industrial_steel','#615e7f');trim(prism,'overhead_cables',3.6,-2.64);
 for(let j=-4;j<=4;j++){
  const x=j*1.12;drum(prism,steel,x,1.7,-3,.098,3.4);
  for(let i=0;i<7;i++)drum(prism,gold,x,.37+i*.4,-3,.132,.083);
 }
 const board=group(prism,-1.38,1.91,-1.24);
 box(board,steel,0,0,0,2.64,2.11,.38);
 panel(board,0,0,.211,2.46,1.91,(c,w,h)=>{
   c.fillStyle='#fff2d8';c.fillRect(0,0,w,h);
   c.fillStyle='#331b47';c.font='bold '+(h*.215)+'px Georgia';c.textAlign='center';c.fillText('OBEY',w*.5,h*.244);
   for(const i of [0,1]){
    const x=w*(i?.755:.245);disk(c,i?'#284432':'#532571',x,h*.51,h*.208);
    disk(c,i?'#c6c6bd':'#c588e8',x,h*.52,h*.145);
    c.fillStyle='#2c1938';for(const s of [-1,1])c.fillRect(x+s*w*.044-w*.018,h*.484,w*.036,h*.037);
    c.fillRect(x-w*.033,h*.591,w*.066,h*.019)
   }
 });
 const pointer=group(board,0,-.69,.27);box(pointer,0xc33230,0,.42,0,.073,.89,.065);
 shape(pointer,new T.ConeGeometry(.118,.26,6),0xe03436,0,.958,0);ball(board,gold,0,-.69,.33,.114);
 const select=art(board,.626,-.023,.25,.97,.97,(c,w,h)=>{c.lineWidth=32;c.strokeStyle='#00b94a';c.beginPath();c.arc(w/2,h/2,w*.46,0,7);c.stroke()},256);
 const shards=group(board);
 for(let i=0;i<28;i++)shape(shards,new T.TetrahedronGeometry(.054+i%4*.024),i%3?0xe1d9fa:0x735390,0,0,0);
 let machine;
 const ready=loadScultaAsset('assets/models/purple_prism_chamber.glb').then(m=>{machine=put(prism,m,1.33,0,-.32)});
 const stars=art(orbit,0,1.55,-6,32,17,(c,w,h)=>{
   c.fillStyle='#11142c';c.fillRect(0,0,w,h);for(let i=0;i<910;i++)disk(c,i%3?'#f5efe7':'#919ad6',i*6743%w,i*127%h,1+i%3)
 },1536);
 const tex=makeLowPolyEarthTexture();
 const earth=shape(orbit,new T.SphereGeometry(1.51,48,32),new T.MeshLambertMaterial({map:tex,emissiveMap:tex,emissive:0x49456a}),0,1.68,0);
 const waves=art(orbit,0,1.68,1.54,5.1,5.1,(c,w,h,t)=>{
   c.save();c.translate(w/2,h/2);c.shadowBlur=18;c.shadowColor='#9535ff';
   for(let i=0;i<6;i++){const k=(i/6+t*.39)%1;c.strokeStyle='rgba(217,142,255,'+(1-k)+')';c.lineWidth=11;c.beginPath();c.arc(0,0,k*w*.495,0,7);c.stroke()}
   c.restore()
 });
 const sats=[-1,1].map(d=>{const sat=group(orbit);box(sat,gold,0,0,0,.19,.23,.2);for(const j of [-1,1])box(sat,0x5271ad,j*.23,0,0,.25,.15,.07);return sat});
 floor(war,0x9c856b);vista(war,'twilight_peaks');
 const smoke=put(war,createBillowingSmoke({radius:2.43}),0,1.5,-4);
 for(let i=-12;i<=12;i++)for(let j=0;j<3;j++)ball(war,0x71614d,(i+j*.36)*.71,.137+j*.243,-2.5,.41,.15,.34);
 art(war,0,1.97,-3,14,3,(c,w,h)=>{
  c.strokeStyle='#433d43';c.lineWidth=3;
  for(let x=0;x<w;x+=22){c.beginPath();c.ellipse(x,h*.68,18,33,.5,0,7);c.stroke()}
  poly(c,'#514749',[[620,164],[659,110],[719,110],[720,85],[793,85],[816,110],[879,110],[910,146],[872,180],[644,180]]);
  c.fillStyle='#514749';c.fillRect(580,81,203,14)
 },1536);
 for(const s of [-1,1]){drum(war,slate,s*3.28,1.6,-1.86,.046,3.2);box(war,s>0?0x447699:0xa63b41,s*2.81,2.83,-1.85,.94,.61,.04);box(war,0xf2e9da,s*2.81,2.81,-1.82,.94,.13,.02)}
 floor(un,0x8a6256);wall(un,'plaster_timber','#916859');
 const map=panel(un,0,2.33,-3.63,6.2,3.36,(c,w,h)=>{
   c.fillStyle='#193e5c';c.fillRect(0,0,w,h);c.strokeStyle='#bc9561';c.lineWidth=18;c.strokeRect(8,8,w-16,h-16);
   for(const pts of [[[.08,.24],[.26,.16],[.38,.25],[.28,.35],[.24,.52],[.15,.43]],[[.24,.5],[.37,.57],[.34,.71],[.27,.86]],[[.41,.32],[.49,.14],[.84,.18],[.91,.3],[.77,.41],[.71,.58],[.65,.4],[.53,.38]],[[.44,.42],[.55,.41],[.61,.58],[.5,.79],[.405,.54]],[[.755,.71],[.827,.61],[.89,.73],[.8,.79]]])poly(c,'#f3c373',pts.map(([x,y])=>[x*w,y*h]))
 });
 for(const s of [-1,1]){
  box(un,0x93b7ca,s*4.21,2.25,-3.51,1.93,3.76,.11);
  for(let i=-1;i<=1;i++)box(un,walnut,s*4.21+i*.9,2.25,-3.33,.08,3.85,.18);
  for(let i=0;i<5;i++)box(un,walnut,s*4.21,.4+i*.93,-3.35,1.94,.073,.16)
 }
 const podium=group(un,0,0,.45);box(podium,walnut,0,.42,0,1.17,.84,.54);box(podium,gold,0,.86,0,1.37,.074,.62);ring(podium,gold,0,.44,.29,.27,.041);
 const office=group(un),chart=group(un,1.9,1.72,-.85),stacks=group(office);
 box(office,walnut,0,.69,.74,7,.12,.96);box(office,walnut,0,.29,1,6.78,.69,.12);box(office,gold,0,.58,1.09,6.84,.023,.046);
 drum(office,0xf8e4ba,.63,.89,.79,.1,.28);ring(office,0xf8e4ba,.74,.89,.79,.065,.017);
 const writingKit=group(office);
 drum(writingKit,steel,-.56,.81,.82,.09,.13);ball(writingKit,0xe5d6aa,-.66,1.09,.82,.043,.3,.019).rotation.z=.38;
 for(const d of [-1,1])for(let j=0;j<32;j++){
   const page=box(stacks,j%4?0xfff8ed:0xe2d4b7,d*(1.16+.033*Math.cos(j*7)),.78+j*.057,.72,.76,.054,.57);
   page.rotation.y=.12*Math.sin(j*19)
 }
 for(const i of [-1,1])box(chart,oak,i*.67,-.64,-.11,.076,2.38,.08);
 panel(chart,0,0,0,2.17,1.85,(c,w,h)=>{
  c.fillStyle='#fff0ce';c.fillRect(0,0,w,h);c.fillStyle='#513639';c.font='bold '+h*.2+'px Georgia';c.textAlign='center';c.fillText('GRAIN',w*.5,h*.246);
  for(let i=0;i<5;i++){c.fillStyle=i===4?'#ae4738':'#c5913b';c.fillRect(w*(.105+i*.165),h*(.69-i*.091),.125*w,h*(.2+i*.091))}
 });
 return {root,ready,update(t,r,o){
  for(const [k,v] of Object.entries(modes))v.visible=k===o.mode;
  if(prism.visible){
   const control=o.switched||o.smash||o.snap&&t>=.65;
   const k=o.smash?clamp((t-.46)/.62):0;
   pointer.rotation.z=control?-.71:.71;select.visible=!!control;
   board.children.forEach(a=>a.visible=a===shards?k>0:a===select?!!control&&!k:!k);
   shards.children.forEach((v,i)=>{v.position.set(Math.cos(i*17)*(.57+k*1.39),Math.max(-1.86+i%4*.021,Math.sin(i*17)*(.57+k*(1-k))-k*k*3.1),.33+k*(.31+i%9*.122));v.rotation.z=i*k*8});
   machine.children.forEach(m=>{
    if(m.name.startsWith('rod'))m.visible=!k;
    if(m.name==='coil1'||m.name.startsWith('rib1')||m.name==='knob1')m.visible=!k;
   });
  }
  if(orbit.visible){earth.rotation.y=t*.25;waves.visible=!!o.wave;if(waves.visible)waves.userData.redraw(t);
   sats.forEach((sat,i)=>{const a=t*.45+Math.PI*i+.38;sat.position.set(2.34*Math.cos(a),1.68+1.48*Math.sin(a),.6);sat.rotation.z=a})}
  if(war.visible)smoke.userData.updateSmoke(t);
  writingKit.position.x=o.grain?.44:0;
  podium.visible=!!o.summit;office.visible=!o.summit;chart.visible=!!o.grain;stacks.visible=!!o.paperwork;
  stacks.children.forEach((page,i)=>page.visible=i%32<2+Math.floor(30*clamp((t-.12)/1.48)));
 }};
}

