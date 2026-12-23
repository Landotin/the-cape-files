import * as T from 'three';
import {makeLowPolyEarthTexture} from '../../../engine/sets/set_space_globe.js';
import {put,group,shape,box,ball,drum,ring,glow,deck,flight,probe} from './p5_props.js';
import {createStarfield,createLowPolyCloud,createPineTree} from '../../../engine/sets/props_common.js';
import {createSkyVistaLayer,createCanvasTableau} from '../../../engine/sets/prefabs.js';
export function createCosmicSkySet(){
 const root=new T.Group(),space=group(root),sky=group(root),snow=group(root),board=deck(root),drone=probe(root);
 put(space,createStarfield({count:780,width:25,height:13,z:-7}));
 const earth=shape(space,new T.SphereGeometry(1,48,32),new T.MeshBasicMaterial({map:makeLowPolyEarthTexture()}));
 const sat=group(space,3,2.26,-3.25);ball(sat,0xf49156,0,0,0,.83);for(let i=0;i<4;i++){const a=ring(sat,glow(0xffdf9e),0,0,0,1.08+i*.085,.03);a.rotation.x=1.34;a.rotation.y=.33}
 const giant=put(space,createCanvasTableau({width:7.4,height:6.2,drawFn(c,w,h){c.scale(w/1000,h/1000);for(const s of [1,-1]){c.save();c.translate(500,0);c.scale(s,1);function poly(color,...p){c.fillStyle=color;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()}
 poly('#38265f',-1,200,142,247,155,495,477,554,500,934,0,1000);poly('#634084',0,220,122,262,115,401,0,451);poly('#9452a8',111,306,259,72,216,363,117,409);poly('#6c3d86',126,327,239,127,167,350);poly('#352245',-1,396,129,366,104,491,0,564);poly('#efa6ff',21,429,95,404,82,439,21,449);poly('#a462b6',0,544,135,471,102,539,0,606);poly('#854b98',142,513,392,440,499,557,408,728,174,708);poly('#46296f',177,537,387,479,453,561,389,684,200,667);poly('#a968c4',13,680,159,556,188,712,472,757,447,798,146,764);c.restore()}}}),0,1.6,-4.2);
 const net=put(space,createCanvasTableau({width:15,height:6,texW:1536,texH:614,drawFn(c,w,h){c.strokeStyle='#8bfaff';c.lineWidth=3;for(let i=-1;i<24;i++)for(let j=0;j<6;j++){const x=i*76,y=j*88+(i%2)*44+26+.000095*(x-768)**2;c.beginPath();for(let k=0;k<=6;k++)c.lineTo(x+50.75*Math.cos(k*Math.PI/3),y+50.75*Math.sin(k*Math.PI/3));c.stroke()}c.shadowColor='#68ceff';c.shadowBlur=21;c.strokeStyle='#e0fdff';c.lineWidth=9;c.beginPath();c.moveTo(0,h-23);c.quadraticCurveTo(w/2,h-236,w,h-23);c.stroke()}}),0,4.68,-.54);
 const shell=shape(space,new T.IcosahedronGeometry(1.09,4),new T.MeshBasicMaterial({color:0x82ecff,wireframe:true,transparent:true,opacity:.28,depthWrite:false}));
 const halo=shape(space,new T.SphereGeometry(1.08,48,32),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 n;void main(){float f=clamp(1.-normalize(n).z,0.,1.);gl_FragColor=vec4(.35,.85,1.,.78*f*f);}' }));
 put(sky,createSkyVistaLayer({width:32,height:18}),0,-4,-10);const clouds=Array.from({length:20},(_,i)=>put(sky,createLowPolyCloud(.53+i%4*.23),i*5.43%14-7,0,-2-i%6));
 put(snow,createSkyVistaLayer({width:34,height:13}),0,2,-9);box(snow,0xd5e5ed,0,-.1,0,20,.2,14);for(let i=0;i<12;i++)put(snow,createPineTree({height:2+i%5*.65,snow:true}),i*1.34-7.4,0,-2-i%3);
 const trail=group(root);for(let i=0;i<32;i++)ball(trail,glow(0xa3fbff),0,0,0,.03+i%3*.017);
 return {root,update(t,r,o){let u=o.u;sky.visible=o.mode==='cloud_ascent';space.visible=o.mode==='deep_space_barrier';snow.visible=o.mode==='snow';board.visible=!!o.board;board.position.set(...flight(u,o));giant.visible=!!o.giant;sat.visible=!!o.sat;sat.position.x=o.move?3+u*2:3;earth.visible=!!o.earth;earth.position.set(o.globe?0:1,o.globe?1:-6.3,o.globe?-2.2:-5);earth.scale.setScalar(o.globe?1.88:6.75);earth.rotation.y=t*.14;earth.rotation.x=.28;
 for(const v of [shell,halo]){v.visible=!!o.shell;v.position.copy(earth.position);v.scale.copy(earth.scale);v.rotation.y=t*.11}shell.material.opacity=.24+.08*Math.sin(t*5);net.visible=!!o.net;net.material.opacity=o.hit?.93:.51+.17*Math.sin(5*t);
 clouds.forEach((v,i)=>{v.position.y=((i*3.77+60+(o.fall?1:-1)*u*(o.fast?14:6))%12)-5});drone.visible=!!o.probe;drone.scale.setScalar(o.solo?1.34:.63);drone.position.set(o.solo?0:1.12,o.solo?.87+.21*u:.43+u*(o.net?3.71:1.93),.02);
 trail.visible=!!o.trail;trail.children.forEach((v,i)=>{const a=(u*1.7+i/32)%1;v.position.set((o.x||0)+(1.12-(o.x||0))*a+.09*Math.sin(i),.79+a*(drone.position.y-.79)+.12*Math.sin(i*3),.12)})}}
}
