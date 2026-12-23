import * as T from 'three';
import {put,group,box,drum,ball,glow,shape,ring} from './p5_props.js';
import {createCanvasTableau,createHeroInsertCard,createMultiplaneWall,createMicroClutterStrip,createSkyVistaLayer} from '../../../engine/sets/prefabs.js';
export {T,put,group,box,drum,ball,glow,shape,ring};
export const gold=0xd59844,slate=0x51536a,oak=0x865045,steel=0x39475b;
export const clamp=v=>Math.min(1,Math.max(0,v));
export function floor(p,color){box(p,color,0,-.105,0,30,.2,22)}
export function wall(p,style,color,z=-4){
  put(p,createMultiplaneWall({style,width:20,height:8,baseColor:color,lightPool:{x:.53,y:.36}}),0,3.8,z);
}
export function vista(p,theme){return put(p,createSkyVistaLayer({width:42,height:18,theme}),0,4,-10)}
export function trim(p,kind,y,z){return put(p,createMicroClutterStrip({width:12,height:1.2,kind}),0,y,z)}
export function panel(p,x,y,z,w,h,drawCustom){return put(p,createHeroInsertCard({width:w,height:h,drawCustom}),x,y,z)}
export function art(p,x,y,z,w,h,drawFn,res=768){
 const plane=put(p,createCanvasTableau({width:w,height:h,texW:res,texH:Math.round(res*h/w),drawFn}),x,y,z);
 plane.material.depthWrite=false;return plane;
}
export function title(c,w,h,text,ink,bg){
 c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=ink;c.lineWidth=w*.018;c.strokeRect(.03*w,.055*h,.94*w,.89*h);
 c.fillStyle=ink;c.font='bold '+Math.round(.56*h)+'px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText(text,w/2,h*.54,.85*w);
}
export function poly(c,color,pts){
 c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()
}
export function disk(c,color,x,y,r){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
export function lightColumn(p,x,z){
 const column=art(p,x,3.65,z,2.8,7.4,(c,w,h,t)=>{
   const g=c.createLinearGradient(0,0,w,0);
   for(const [a,b] of [[0,0],[.12,.08],[.22,.51],[.26,.94],[.29,.73],[.5,.94],[.71,.73],[.74,.94],[.78,.51],[.88,.08],[1,0]])g.addColorStop(a,'rgba(255,217,102,'+b+')');
   c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#fffae8';
   for(let i=0;i<96;i++){let x=w*(.5+.44*Math.sin(i*57)),y=h-((i*271+t*(120+i%17*13))%h);
    c.fillRect(x,y,1+i%3,7+i%19)}
 },384);
 column.visible=false;
 return (active,t,strength=1)=>{column.visible=!!active;if(active){column.scale.x=strength;column.userData.redraw(t)}};
}
export function spell(p,x,y,z,color){
 const a=art(p,x,y,z,2.8,2.8,(c,w,h,t)=>{
   c.save();c.translate(w/2,h/2);c.rotate(t*.54);c.strokeStyle=color;c.shadowColor=color;c.shadowBlur=13;
   for(const r of [117,194,266,285]){c.lineWidth=r===194?9:4;c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
   for(let i=0;i<18;i++){c.rotate(Math.PI/9);c.beginPath();c.moveTo(0,-314);c.lineTo(55,-180);c.lineTo(-81,-138);c.stroke();disk(c,'#fffde0',0,-236,7)}
   c.restore()
 },512);return a;
}


// Decorate only the Chapter 7 instances. Earlier chapters keep the original factories.
export const withBankBulletin=factory=>(...args)=>{
 const scene=factory(...args);
 const bulletin=panel(scene.root,0,1.54,-1.50,3.94,2.27,(c,w,h)=>{
   c.fillStyle='#18334a';c.fillRect(0,0,w,h);c.fillStyle='#9db5d6';c.fillRect(24,24,w-48,h*.69);
   c.fillStyle='#9e263a';c.fillRect(28,28,202,85);c.fillStyle='white';c.font='bold 57px sans-serif';c.fillText('LIVE',54,91);
   poly(c,'#f9e4ba',[[.21*w,.34*h],[.56*w,.079*h],[.91*w,.34*h]]);
   c.fillStyle='#463c51';c.font='bold 65px Georgia';c.textAlign='center';c.fillText('BANK',w*.56,h*.31);
   c.fillStyle='#564b60';c.fillRect(.24*w,.34*h,.64*w,.36*h);
   c.fillStyle='#f7ddbb';for(let i=0;i<6;i++)c.fillRect(w*(.24+i*.116),.34*h,w*.061,h*.36);
   c.fillStyle='#fff1cf';c.fillRect(.2*w,.69*h,.72*w,.046*h);
   c.fillStyle='white';c.font='bold 80px sans-serif';c.fillText('BANK ROBBERY',.59*w,h*.928,w*.75)
 });
 return {...scene,update(t,r,o){scene.update(t,r,o);bulletin.visible=o.mode==='news'}};
};
export const withHeavenClouds=factory=>(...args)=>{
 const scene=factory(...args);
 const banks=[0,1].map(i=>art(scene.root,0,.37+i*.41,-1-i*2.2,14,4,(c,w,h)=>{
   for(let j=0;j<3;j++){
     for(let k=-1;k<32;k++){
       const x=k*w/30,y=h*(.49+.13*j+.17*Math.cos(x/w*6.28)+.06*Math.sin(k*67+j));
       const radius=h*(.16+.054*Math.sin(k*97+j));
       disk(c,['#ecd3a2','#ecdfcf','#fff9f1'][j],x,y+6,radius);
       disk(c,['#fff5d4','#fff9ea','#ffffff'][j],x,y,radius);
     }
   }
 },1536));
 return {...scene,update(t,r,o){scene.update(t,r,o);banks.forEach((b,i)=>{b.visible=!!o.heaven;b.position.x=Math.sin(t*.35+i)*.23})}};
};

// A discrete travelling spark and an impact burst. Everything is evaluated from shot time.
export function spellImpact(root,from,to,ink){
 const plane=art(root,0,1.01,.33,1.41,1.41,(ctx,w,h,age)=>{
   const k=clamp(age/.38);
   ctx.save();ctx.translate(w/2,h/2);
   ctx.globalAlpha=1-k*k;ctx.shadowBlur=16;ctx.shadowColor=ink;
   if(age<0){
     disk(ctx,ink,0,0,30);disk(ctx,'#fffddc',0,0,14);
     for(let j=0;j<5;j++)disk(ctx,ink,-33-17*j,9*Math.sin(age*19+j),10-j*1.5);
   }else{
     ctx.strokeStyle=ink;ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,35+90*k,0,Math.PI*2);ctx.stroke();
     for(let j=0;j<13;j++){
       ctx.rotate(Math.PI*2/13);
       const d=23+117*k;
       poly(ctx,j%2?ink:'#fffbd9',[[d-19,-10],[d+74*(1-k)*(1+j%3*.32),0],[d-19,10]]);
     }
     disk(ctx,'#fffacc',0,0,39*(1-k))
   }
   ctx.restore();
 },384);
 return age=>{
   plane.visible=age>=-.30&&age<.38;
   if(!plane.visible)return;
   const k=clamp(1+age/.3);
   plane.position.x=from+(to-from)*k;
   plane.position.y=1.08-.18*k+.12*Math.sin(k*Math.PI);
   plane.userData.redraw(age);
 };
}
