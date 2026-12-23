import {T,group,put,box,drum,ball,ring,glow,clamp,floor,wall,vista,trim,panel,art,poly,disk,title,spell,spellImpact} from '../../../engine/sets/stage_kit.js';
const gold=0xd3a345,stone=0x897d89,cream=0xffefd3;
export function createScarletVowsSet(){
 const root=new T.Group(),mine=group(root),gate=group(root),garden=group(root),chapel=group(root);
 const modes={mine,gate,garden,chapel};
 for(const p of [mine,gate,garden]){
   vista(p,p===mine?'twilight_peaks':'city_skyline');floor(p,p===mine?0x926352:p===garden?0xcaa78d:0x789465);
   art(p,0,1.56,-7.4,29,5.4,(c,w,h)=>{
     for(let i=0;i<29;i++)disk(c,p===mine?'#265c43':'#638155',i*w/28,h,h*(.42+.22*Math.sin(6.9*i)))
   });
 }
 box(gate,0xbda083,0,.001,0,2.5,.014,14);
 box(gate,stone,0,1.96,-5,9,4,.64);
 for(let i=-6;i<=6;i++){
   const x=i*.67;box(gate,stone,x,4.1,-5,.43,.54,.6);
   if(i)box(gate,0x394150,x,2.66,-4.63,.18,.59,.09)
 }
 box(gate,0x533832,0,1.07,-4.59,1.46,2.14,.19);
 drum(gate,0x533832,0,2.07,-4.59,.73,.19).rotation.x=Math.PI/2;
 for(let k=-3;k<=3;k++)box(gate,0x875442,k*.196,1.31,-4.46,.17,2.38,.08);
 for(const d of [-1,1]){
   drum(gate,0x9f948c,d*2.54,2.58,-4.16,.72,5.16);
   drum(gate,0x8a3535,d*2.54,5.84,-4.16,.02,1.66,.91);
   box(gate,0x215e44,d*2.54,3.3,-3.41,.83,2.4,.08);
   box(gate,gold,d*2.54,3.28,-3.34,.44,.44,.05).rotation.z=.785;
   for(let i=0;i<6;i++){const x=d*(2.42+i*.87);drum(gate,0x634436,x,.8,-2,.1,1.6);drum(gate,0x2f5e44,x,1.45,-2,.03,2.37,.71)}
 }
 // Terraced city in the hills above a vibranium seam.
 for(let i=-6;i<=6;i++){
   const x=i*.88,h=2.7+1.21*Math.cos(i*1.9);
   drum(mine,0x564965,x,h*.5,-5.1,.38,h,.57);
   for(const j of [.37,.64,.91])drum(mine,j===.64?0x7ad2de:gold,x,j*h,-5.1,.445,.086);
   drum(mine,0xb5864a,x,h+.32,-5.1,.06,.72,.53)
 }
 for(let i=-4;i<=4;i++){
   const h=.99+1.57*Math.abs(Math.cos(7*i));
   const gem=group(mine,i*.29,.03,-2.1);gem.rotation.z=-i*.17;
   drum(gem,i%2?0x674692:0x492c75,0,h*.4,0,.22,h*.8,.34,6);
   drum(gem,i%2?0x9268d9:0xb39cfa,0,h*.9,0,.001,h*.2,.221,6)
 }
 const reject=spellImpact(mine,.38,-.88,'#d5aeff');
 for(const d of [-1,1])for(let i=0;i<3;i++){
   const x=d*(2.18+1.76*i);
   box(garden,i%2?0xc07e5f:0xe8c49c,x,1.5,-4.2,1.83,3.3,.83);
   drum(garden,0x903d3b,x,3.62,-4.2,0,1.32,1.39,4).rotation.y=.785;
   for(const y of [.72,2.25]){box(garden,0x5c4239,x,y,-3.76,.93,1.11,.12);box(garden,0xefd194,x,y,-3.69,.66,.84,.05);box(garden,0x694b37,x,y,-3.64,.056,.87,.03)}
 }
 const orchard=group(garden);
 for(let i=0;i<7;i++){
   const x=(i-3)*1.94,z=i%2?-2.32:-3.27,h=2.84+.24*Math.sin(i);
   drum(orchard,0x603744,x,h*.5,z,.088,h,.21);
   for(let d=-1;d<=1;d++){
     const branch=group(orchard,x,h*.59,z);branch.rotation.z=.56*d;drum(branch,0x653841,0,.5,0,.04,1.42,.089);
     ball(branch,d?0xb22d53:0xcd4966,0,1.24,z*.014,.97,.77,.81)
   }
 }
 const petals=art(orchard,0,2.13,.31,10,4.81,(c,w,h,t)=>{
   for(let i=0;i<96;i++){const x=(w*5+i*139+16*Math.cos(t+i))%w,y=(i*57+t*(39+i%17))%h;
    if(Math.abs(x-w/2)>74)disk(c,i%2?'#ffd1e1':'#fa96b7',x,y,1+i%3)}
 });
 floor(chapel,0x5c555d);wall(chapel,'stone_ashlar','#54485a');box(chapel,0x29604a,0,.003,0,3.6,.02,17);
 for(const d of [-1,1]){
   box(chapel,gold,1.75*d,.016,0,.045,.015,17);
   for(let i=0;i<4;i++){
    const x=d*(1.85+i*1.74),z=-2.15;
    drum(chapel,stone,x,2.18,z,.27,4.36);
    for(const y of [.16,.4,3.81,4.1])drum(chapel,gold,x,y,z,.36,.2);
    for(let j=0;j<45;j++){
      const a=j*.33;ball(chapel,j%3===0?0xb81b45:j%3===1?0xfff1e0:0x356345,x+Math.sin(a)*.34,.58+j*.069,z+.33*Math.cos(a),.119)
    }
   }
 }
 panel(chapel,0,2.63,-3.78,3.35,4.22,(c,w,h)=>{
   c.fillStyle='#4c3842';c.fillRect(0,0,w,h);
   for(let i=0;i<13;i++)for(let j=0;j<9;j++){
    const x=w*(j+.5*(i%2))/8,y=i*h/12;
    poly(c,['#ffe69b','#dc8273','#8bc8ac','#fff1cc'][(i*7+j)%4],[[x-w*.058,y],[x,y-h*.075],[x+w*.058,y],[x,y+h*.075]])
   }
 });
 box(chapel,0x4e3838,0,.54,-2.88,2.46,1.08,.72);box(chapel,cream,0,1.08,-2.88,2.64,.12,.84);
 for(const d of [-1,1]){
  drum(chapel,gold,d*.81,1.36,-2.88,.046,.44);
  drum(chapel,cream,d*.81,1.68,-2.88,.064,.29);ball(chapel,glow(0xffcb62),d*.81,1.89,-2.88,.055,.129,.055)
 }
 const band=group(chapel,0,1.24,-2.82);
 for(const d of [-1,1]){const loop=ring(band,gold,d*.084,.06,0,.153,.027);loop.rotation.y=d*.58}
 const transfer=spellImpact(chapel,.73,-.84,'#ff5a9a',{travelDur:.45});
 const retrieve=spellImpact(chapel,-1.36,-.21,'#f24d93',{travelDur:.43});
 const blue=spellImpact(chapel,1.12,-1.28,'#9fd8ff',{travelDur:.38});
 const aura=spell(chapel,0,1.02,-.44,'#ff87a8',2.71);
 return {root,update(t,r,o){
   for(const [k,m] of Object.entries(modes))m.visible=o.mode===k;
   const age=t-o.len*.51;
   reject(o.repel?age:2);
   orchard.visible=!!o.flowers||!!o.bloom&&o.u>.22;
   if(orchard.visible){orchard.scale.y=o.bloom?clamp((o.u-.22)*3.45):1;petals.userData.redraw(r)}
   transfer(o.take?age:2);retrieve(o.reclaim?age-.19:2);blue(o.reclaim?age+.2:2);
   aura.visible=!!o.power||!!o.memory&&o.u>.23&&o.u<.77;
   if(aura.visible)aura.userData.redraw(r);band.visible=!o.leave;
 }};
}
