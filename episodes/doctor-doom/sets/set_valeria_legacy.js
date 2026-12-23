import {T,group,put,box,drum,ball,ring,glow,clamp,floor,wall,vista,trim,panel,art,poly,disk,title,spell,spellImpact,decorateSet} from '../../../engine/sets/stage_kit.js';
import {loadScultaAsset} from '../../../engine/sets/sculta_loader.js';
import {createBookshelf} from '../../../engine/sets/prefabs.js';
import {createBaxterManhattanSet} from './set_baxter_manhattan.js';
import {createLatveriaCampSet} from '../../../engine/sets/set_latveria_camp.js';

const gold=0xd9a247,metal=0x49556b,cream=0xffefd3;
export function createValeriaLegacySet(){
 const root=new T.Group(),ward=group(root),lock=group(root),brain=group(root);
 const modes={ward,lock,brain};
 floor(ward,0xc8d4d3);vista(ward,'city_skyline');
 for(const d of [-1,1]){
   box(ward,0xb5c9d1,d*5.5,2.43,-3.92,5.67,5.1,.24);
   for(let i=0;i<6;i++)box(ward,cream,d*(2.87+.69*i),2.26,-3.72,.036,4.68,.1);
   for(const y of [.64,3.82])box(ward,0x537183,d*5.54,y,-3.68,5.67,.14,.19);
 }
 for(let j=-2;j<=2;j++)box(ward,cream,j*1.31,2.55,-3.82,.073,5.2,.13);
 for(let j=0;j<4;j++)box(ward,cream,0,.43+1.23*j,-3.81,5.52,.082,.15);
 // Crib with rounded rails, rolling chassis, name card and mobile.
 const crib=group(ward,1.27,0,-1.75);
 for(const d of [-1,1]){
   drum(crib,metal,.93*d,.56,0,.047,1.04);
   ball(crib,cream,.93*d,1.13,0,.084);
   drum(crib,metal,.93*d,.106,0,.1,.088).rotation.x=Math.PI/2;
 }
 box(crib,0x6589a3,0,.61,0,1.94,.24,.78);
 box(crib,cream,0,.795,0,1.78,.17,.76);
 for(let j=-5;j<=5;j++)box(crib,cream,j*.17,.94,.37,.031,.44,.048);
 box(crib,cream,0,1.16,.37,1.93,.048,.067);
 drum(crib,metal,.92,1.67,-.31,.024,1.35);box(crib,metal,.45,2.35,-.31,.98,.045,.05);
 const mobile=group(crib,.36,2.29,-.31);
 for(let i=-1;i<2;i++){drum(mobile,cream,i*.29,-.18,0,.012,.4);ball(mobile,i?gold:0x75c8d1,i*.29,-.41,0,.1,.12,.075)}
 const name=panel(crib,0,.795,.45,1.69,.39,(c,w,h)=>title(c,w,h,'VALERIA','#20416a','#fff8d8'));
 box(ward,metal,-1.71,1.71,-2.46,2.05,1.61,.28);
 const display=art(ward,-1.71,1.71,-2.29,1.83,1.34,(c,w,h,t)=>{
   c.fillStyle='#142b3d';c.fillRect(0,0,w,h);
   for(let i=0;i<17;i++){c.fillStyle='#2c4457';c.fillRect(i*w/16,0,2,h);c.fillRect(0,i*h/16,w,2)}
   const alive=t>=0;c.strokeStyle=alive?'#73f5bc':'#ff7465';c.lineWidth=10;c.beginPath();
   for(let i=0;i<w;i++){const phase=(i/w*3+Math.abs(t))%1;c.lineTo(i,h*(.52+(alive?.13*Math.exp(-((phase-.37)**2)*500)-.34*Math.exp(-((phase-.45)**2)*800)+.18*Math.exp(-((phase-.53)**2)*600):.021*Math.sin(i/21))))}c.stroke()
 },480);
 const medicine=spell(ward,.72,1.28,-.82,'#7dfcc9',1.66);
 floor(lock,0x64515c);wall(lock,'stone_ashlar','#554959');trim(lock,'overhead_cables',3.93,-2.98);
 for(const d of [-1,1])put(lock,createBookshelf({width:2.3,height:3.8,rows:6,seed:d+5}),d*3.53,0,-3);
 const doorway=group(lock,0,0,-2.69);
 box(doorway,0x18172e,0,1.88,0,4.07,3.76,.21);
 const door=group(doorway);box(door,0x3d3446,0,1.88,.16,3.76,3.76,.18);
 for(let i=-4;i<=4;i++)box(door,0x483a4c,i*.407,1.88,.3,.388,3.66,.1);
 for(const i of [-1,1]){
   box(doorway,metal,i*2.07,1.96,.3,.26,3.92,.27);
   for(const y of [.32,1.78,3.28]){box(door,gold,0,y,.41,3.76,.134,.08);ball(door,0xffcb74,i*1.63,y,.47,.055)}
 }
 const sigil=spell(door,0,1.83,.55,'#9bffb2',3.41);
 const ready=loadScultaAsset('assets/models/arcane_seal.glb').then(model=>put(door,model,0,1.83,.6));
 floor(brain,0x665454);wall(brain,'industrial_steel','#556074');trim(brain,'overhead_cables',3.8,-2.23);
 box(brain,metal,0,2.12,-3,5.65,2.94,.25);
 const chart=art(brain,0,2.12,-2.83,5.43,2.7,(c,w,h,v)=>{
   c.fillStyle='#152b44';c.fillRect(0,0,w,h);
   for(let i=0;i<25;i++){c.fillStyle='#29435b';c.fillRect(i*w/24,0,2,h);c.fillRect(0,i*h/24,w,2)}
   c.strokeStyle='#adccf2';c.lineWidth=7;c.beginPath();c.arc(w*.263,h*.5,h*.353,2.3,6.28);c.lineTo(.44*w,.66*h);c.lineTo(.414*w,.66*h);c.lineTo(.41*w,.83*h);c.lineTo(.25*w,.83*h);c.stroke();
   const col=v>.5?'#75efba':'#ee7774';
   for(let i=0;i<13;i++){const x=.265*w+Math.cos(i*2.4)*w*.028*Math.sqrt(i),y=.41*h+Math.sin(i*2.4)*h*.04*Math.sqrt(i);disk(c,col,x,y,h*.084)}
   for(let i=0;i<8;i++){const b=h*(.16+(.11+.54*v)*(i+1)/8);c.fillStyle=col;c.fillRect(w*(.53+i*.054),h*.84-b,w*.038,b)}
 },768);
 for(const d of [-1,1])for(let i=0;i<4;i++){
   box(brain,metal,d*3.3,.41+i*.72,-2.62,.98,.68,.62);
   for(let j=-1;j<=1;j++)ball(brain,glow(j?gold:0x82e4d8),d*3.3+.2*j,.53+i*.72,-2.27,.054)
 }
 const restore=spellImpact(brain,-.44,.84,'#79ecca');
 return {root,ready,update(t,r,o){
   for(const [key,g] of Object.entries(modes))g.visible=key===o.mode;
   if(ward.visible){
    name.visible=!!o.card;mobile.rotation.y=.55*Math.sin(t*1.44);
    display.userData.redraw(o.normal||o.card||o.heal&&o.u>.48?r:-1-r);
    medicine.visible=!!o.heal&&o.u>.1&&o.u<.82;if(medicine.visible)medicine.userData.redraw(r);
   }
   if(lock.visible){door.position.x=o.free?4.45*clamp((o.u-.52)*2.4):0;sigil.visible=!o.free||o.u<.61;sigil.scale.setScalar(o.free?clamp((.61-o.u)*9):1);if(sigil.visible)sigil.userData.redraw(o.free?4*r:r*.43)}
   if(brain.visible){chart.userData.redraw(o.fade?1-o.u:o.repair?clamp((o.u-.46)*4):.16);restore(o.repair?t-o.len*.46:2)}
 }};
}
function portal(p,x){
 const a=spell(p,x,.012,0,'#ff7845',2.15);a.rotation.x=-Math.PI/2;
 const b=art(p,x,.021,0,1.85,1.85,(c,w,h)=>{disk(c,'#370b24',w/2,h/2,w*.44);disk(c,'#190f25',w/2,h/2,w*.35)},192);b.rotation.x=-Math.PI/2;
 return (k,t)=>{for(const m of [a,b]){m.visible=k>0;m.scale.setScalar(Math.max(0,k))}if(k>0)a.userData.redraw(t)}
}
export const createRichardsTowerSet=decorateSet(createBaxterManhattanSet,scene=>{
 const rift=portal(scene.root,1.5),under=portal(scene.root,-1);
 const mark=spellImpact(scene.root,-1.06,.173,'#ffb05a',{y:1.35,z:.13});
 return (t,r,o)=>{
   rift(o.open?clamp((o.u-.47)*3):o.drop?clamp((1-o.u)*5):0,r);
   // Keep the rift under Doom until the cut to the scar insert.
   under(o.drag?Math.min(1,o.u*5):0,r);
   mark(o.scar?t-o.len*.42:2)
 }
});
export const createPactCampSet=decorateSet(createLatveriaCampSet,scene=>{
 // Reframe the existing fire and its smoke together, out of the actors' plane.
 const hearth=scene.root.children.find(g=>g.children.some(c=>c.isPointLight)&&g.position.z===.5);
 if(!hearth)throw Error('Camp hearth missing');
 hearth.position.set(2.65,0,-1.87);
 const smoke=scene.root.children[scene.root.children.indexOf(hearth)+1];
 smoke.position.set(2.65,0,-2.37);
 const circle=portal(scene.root,-1);
 const curtain=spell(scene.root,-1,1,-.3,'#ff6847',2.46);
 const chair=group(scene.root,-1,0,0);
 for(let i of [-1,1]){box(chair,0x6c432a,i*.3,.64,-.19,.08,1.28,.09);box(chair,0x6c432a,i*.3,.245,.19,.08,.49,.09)}
 box(chair,0xb37342,0,.5,0,.74,.09,.61);box(chair,0xa0683e,0,1.09,-.19,.7,.38,.085);
 return (t,r,o)=>{chair.visible=!!o.empty;circle(o.taken?Math.min(1,o.u*6,(.96-o.u)*6):0,r);curtain.visible=!!o.taken&&o.u>.1&&o.u<.88;if(curtain.visible)curtain.userData.redraw(r)}
});
