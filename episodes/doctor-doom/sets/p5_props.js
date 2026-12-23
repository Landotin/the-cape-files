import * as T from 'three';
import {flatMat,emissiveMat} from '../../../engine/sets/materials.js';
export function put(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
export const group=(p,...a)=>put(p,new T.Group(),...a);
export function shape(p,g,c,...a){return put(p,new T.Mesh(g,c.isMaterial?c:flatMat(c)),...a)}
export const box=(p,c,x,y,z,w,h,d)=>shape(p,new T.BoxGeometry(w,h,d),c,x,y,z);
export const drum=(p,c,x,y,z,r,h,r2=r)=>shape(p,new T.CylinderGeometry(r,r2,h,32),c,x,y,z);
export const ring=(p,c,x,y,z,r,w=.025)=>shape(p,new T.TorusGeometry(r,w,8,64),c,x,y,z);
export const glow=emissiveMat;
export function ball(p,c,x,y,z,w,h=w,d=w){const b=shape(p,new T.SphereGeometry(1,24,16),c,x,y,z);b.scale.set(w,h,d);return b}
export function probe(p){
 const g=group(p);ball(g,0xe3f4ff,0,0,0,.37,.23,.31);drum(g,0x295993,0,-.04,0,.39,.09);ball(g,glow(0xff394d),0,.22,0,.065);ball(g,0x1c2f50,0,.084,.27,.073);ball(g,glow(0x7deaff),0,.096,.325,.031);
 for(const s of [-1,1]){box(g,0x728ba1,s*.43,0,0,.27,.06,.08);drum(g,0x384862,s*.54,0,0,.08,.27);drum(g,glow(0x91ffff),s*.54,-.17,0,.055,.09,.09);box(g,0xfbd273,s*.54,.15,0,.38,.02,.05)}return g
}
// Deck top is the common contact plane for both riders.
export function deck(p){const g=group(p);for(const [y,h,w,c] of [[-.074,.071,1.16,0x53799e],[-.04,.032,1.19,glow(0xacf2ff)],[-.024,.026,1.17,0xe5f4ff]])ball(g,c,0,y,0,w,h,.42);return g}
export function flight(u,opts){return [opts.x??0,(opts.y??0)+.065*Math.sin(u*5),0]}
