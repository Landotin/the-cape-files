import {spellImpact,T,put,group,box,drum,ball,glow,shape,steel,clamp,floor,art,poly,disk,lightColumn} from './p7_stage.js';
import {loadScultaAsset} from '../../../engine/sets/sculta_loader.js';
export function createMephistoHellSet(){
 const root=new T.Group();
 floor(root,0x653237);
 art(root,0,3.9,-10,39,19,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#301325');g.addColorStop(.38,'#ae3031');g.addColorStop(.62,'#ffad4a');g.addColorStop(1,'#4a242f');
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let i=0;i<50;i++){
     const x=i*w/49;
     poly(c,'#371523',[[x-50,0],[x+18,h*(.18+.23*Math.abs(Math.sin(i*13)))],[x+79,0]]);
     poly(c,i%2?'#852435':'#c03932',[[x-83,h],[x+34,h*(.6+.13*Math.sin(i*17))],[x+63,h]])
   }
 },1600);
 const fissures=art(root,0,.008,0,18,13,(c,w,h)=>{
   c.strokeStyle='#ff9c36';c.shadowColor='#ff4618';c.shadowBlur=12;
   for(let i=0;i<21;i++){
    c.beginPath();c.lineWidth=i%3+1;c.moveTo(w*.5+150*Math.cos(i*4),h*.5+95*Math.sin(i*4));
    for(let j=1;j<10;j++)c.lineTo(w*.5+(150+64*j)*Math.cos(i*4)+24*Math.sin(i*j),h*.5+(95+j*46)*Math.sin(i*4)+15*Math.cos(j*13+i));c.stroke()
   }
 },1536);fissures.rotation.x=-Math.PI/2;
 const shade=art(root,0,2.82,-5.7,9,6.3,(c,w,h,t)=>{
   c.save();c.scale(w/900,h/630);c.translate(450,0);
   poly(c,'#271420',[[-386,630],[-322,401],[-213,371],[-170,250],[-80,235],[-150,178],[-212,4],[-67,109],[0,81],[67,109],[212,4],[150,178],[80,235],[170,250],[213,371],[322,401],[386,630]]);
   for(const d of [-1,1]){
    c.save();c.scale(d,1);
    poly(c,'#55202a',[[31,611],[35,371],[236,302],[300,419],[275,415],[210,356],[60,390]]);
    c.shadowBlur=16;c.shadowColor='#ffae21';poly(c,'#ffda58',[[15,193],[92,153],[63,194],[26,206]]);
    c.restore()
   }
   c.translate(0,230);c.scale(1,.64+.29*Math.sin(t*6));
   poly(c,'#f54f24',[[-70,-14],[0,0],[70,-14],[28,29],[-29,29]]);
   for(let i=-3;i<=3;i++)poly(c,'#ffd289',[[i*16-7,-i*i],[i*16+7,-i*i],[i*16,10-i*i]]);
   c.restore()
 },900);
 const flames=[];
 for(const d of [-1,1]){
   for(let i=0;i<11;i++){
    const x=d*(3.93+i*.6),h=2.6+2.3*Math.cos(i*7);
    shape(root,new T.ConeGeometry(.93,h,5),i%2?0x522232:0x381f2e,x,h*.5,-3-i%3).rotation.z=-d*.19;
   }
   art(root,3.44*d,2.59,-2.31,.88,4.4,(c,w,h)=>{
    poly(c,'#8c2436',[[0,0],[w,0],[w,h],[w/2,h*.88],[0,h]]);
    c.strokeStyle='#ffa555';c.lineWidth=6;for(let j=0;j<6;j++){c.beginPath();c.moveTo(30,45+j*118);c.lineTo(w-30,115+j*118);c.lineTo(40,114+j*118);c.lineTo(w-40,44+j*118);c.stroke()}
   },180);
   art(root,d*2.86,.46,-1.19,2.1,1.12,(c,w,h)=>{
     for(let i=0;i<22;i++){c.save();c.translate(w*.5+w*.46*Math.sin(i*23)*(1-i*.026),h*(.92-i*.032));c.rotate(.55*Math.cos(i*3));disk(c,'#d9ae88',0,0,37);c.fillStyle='#d9ae88';c.fillRect(-22,23,44,24);
       for(const x of [-14,14])disk(c,'#4c2530',x,3,11);c.fillStyle='#572433';c.fillRect(-3,14,6,8);for(const x of [-9,0,9])c.fillRect(x,33,3,14);c.restore()}
   },620);
   flames.push(art(root,d*3.19,1.37,-4.76,4.1,3.8,(c,w,h,t)=>{
     for(let j=0;j<3;j++)for(let i=0;i<10;i++){
       const x=i*w/9,v=Math.sin(t*4+i*17),top=h*(.27+.15*v+.21*j);c.fillStyle=['#cf2721','#ff7a23','#ffce4e'][j];c.beginPath();c.moveTo(x-68,h);
       c.bezierCurveTo(x-92,h*.74,x+24,top+50,x+56*v,top);c.quadraticCurveTo(x+115,h*.85,x+46,h);c.fill()
     }
   },512))
 }
 const beam=lightColumn(root,-1.55,-.37);
 const chain=art(root,-.79,.44,.23,1.68,.71,(c,w,h,t)=>{
   c.strokeStyle='#ff5941';c.lineWidth=8;c.shadowBlur=12;c.shadowColor='#ff4536';
   const split=clamp((t-1.58)*2);
   for(let i=0;i<14;i++){
    const side=i<7?-1:1;
    const travel=split*(1-Math.abs(i-6.5)/7);
    c.beginPath();c.ellipse(24+i*42+side*travel*213,84+104*Math.sin(i*.24)+6*Math.sin(t*7+i)+split*split*192-90*travel,30,i%2?11:20,.39*Math.cos(i*.24)+side*travel*2,0,7);c.stroke()
   }
   if(split>0&&split<.78)for(let i=0;i<11;i++)disk(c,'#ffe0a3',295+Math.cos(i*2.4)*split*191,166+Math.sin(i*2.4)*split*180,7-8*split);
 },600);
 let cage;
 const ready=loadScultaAsset('assets/models/hell_soul_cage.glb').then(model=>{
   cage=put(root,model,-1.55,0,0);
   // Open a sightline between the two nearest uprights for faces.
   model.children.forEach(m=>{if(/^(iron|rod)(0|11)$/.test(m.name))m.position.x+=m.name.endsWith('11')?-.17:.17});
   for(const d of [-1,1]){const extra=model.clone();extra.scale.setScalar(.45);put(root,extra,d*4.52,2.45,-3.8)}
 });
 const impact=spellImpact(root,.52,1.72,'#ffcc53');
 return {root,ready,update(t,r,o){
   impact(o.descent?t-(.80):2);
   shade.userData.redraw(r);flames.forEach(f=>f.userData.redraw(r));
   const drop=o.slam?1-clamp(t/.72):0,rise=o.free?clamp((t-.33)/.8):0;
   cage.visible=!!(o.captive||o.prison)&&rise<1;
   cage.position.set(o.captive?-1.55:1.55,.025+4.45*(drop*drop+rise*rise),0);
   chain.visible=!!o.chain&&t<2.08;if(chain.visible)chain.userData.redraw(t);
   const k=clamp((o.u-.04)*6)*clamp((.96-o.u)*8);
   beam(o.ascendBeam===true&&k>0,t,k);
 }};
}
