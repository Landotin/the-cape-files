import { actBeats } from '../../../engine/rig/acting_presets.js';
const F = n => +(n/24).toFixed(6);
const roles={
 D:'doctor_doom',Z:'prince_zorba',K:'kristoff_child',N:'kristoff_mini_doom',X:'mugger_latveria',O:'mother_latveria',
 M:'latverian_man',W:'latverian_woman',R:'reed_ff',U:'sue_storm',J:'johnny_storm',B:'ben_thing',L:'beyonder_light',
 A:'cap_hero',P:'spider_hero',V:'magneto_villain',E:'enchantress_villain',Y:'victor_college',C:'doom_cosmic',
 S:'victor_scarred_hooded',H:'victor_healed_god',T:'doom_damaged_battle',
};
const places={
 throne:['baron_castle','hall','court'],hq:['zorba_latveria','rebel_hq','revolt'],
 street:['zorba_latveria','curfew_night','midnight'],square:['doomstadt_square','plaza','revolt'],
 memorial:['zorba_latveria','memorial_night','midnight'],sunset:['zorba_latveria','castle_balcony','revolt'],
 dusk:['zorba_latveria','castle_balcony','midnight'],lab:['zorba_latveria','mind_transfer_lab','current'],
 city:['baxter_manhattan','manhattan_day','daylight'],port:['harbor_dean','harbor','midnight'],
 orbit:['space_globe','space','midnight'],field:['battleworld','alien_wasteland','strange'],
 gold:['battleworld','golden_citadel','divine'],siphon:['battleworld','siphon_battle','current'],
 white:['beyonder_realm','concept_white','divine'],beyond:['beyonder_realm','outside_universe','strange'],
 college:['campus_quad','day','daylight']
};
const arcs={
 '@':'smug smug throne_rest stern neutral throne_rest',
 '!':'stern gritted fists_clenched angry shout point_right',
 '=':'curious neutral present_left smug smile present_both',
 '?':'curious o_small chin_think worried frown arms_crossed',
 '+':'happy smile wave_right happy_closed grin_teeth present_left',
 '-':'worried frown plead_forward sad sad_deep arms_crossed',
 d:'shock shock_o panic_up scared gritted fists_clenched',
 s:'angry gritted hold_right angry shout hold_right_high',
 p:'worried wavy_nervous face_cover scared gritted face_cover',
 f:'scared shock_o panic_up sleep frown relaxed',
 c:'worried frown relaxed shock shock_o panic_up',
 w:'curious neutral hold_right stern gritted hold_right_high',
 '^':'sleep neutral relaxed angry gritted fists_clenched',
 '>':'cold neutral relaxed stern neutral fists_clenched',
 '<':'angry shout point_right annoyed gritted fists_clenched',
 '~':'neutral neutral relaxed curious neutral arms_crossed',
 '#':'cold neutral chin_think angry gritted fists_clenched'
};
function direct(n,length,location,cast,d,x=0,y=1.05,flags=''){
 const [set,mode,lighting]=places[location];
 const o=Object.fromEntries(flags.split(' ').filter(Boolean).map(f=>[f,true]));
 const roster=cast?cast.split(' '):[],actors=[],overlays=[];
 for(const [i,[code,action]] of roster.entries()){
   const id=roles[code],sitting=action==='@',reverse=action==='~',side=i===0?1:-1;
   let px=(i-(roster.length-1)*.5)*1.49,py=0,pz=i%2?-.1:0;
   if(roster.length===2)px*=1.28;
   if(sitting){px=0;py=.46;pz=-.22}
   // The dais ends at z=.60. Stand in front of it, or sit on the cushion at y=.86.
   if(location==='throne'&&!sitting){
     pz=.89;
     if(code==='K')px=1.29;
     if(reverse){px=-1.12;pz=1.47}
     if(n===248)px=i===0?-.57:.92;
     if(n===269||n===270)px=i===0?-.81:.81;
   }
   if(sitting&&code==='N')py=.65;
   if(n===259)px={D:-2.12,K:-1.08,O:-.13}[code];
   if(n===255)px=-1.21;
   if(location==='lab')px=action==='c'?.7:-1.14;
   if(action==='c'){py=.59;pz=-.09}
   if(location==='siphon')px=1.02;
   if(location==='beyond')px=1.13;
   if(code==='L')py=.29;
   if(roster.length===3&&reverse){px=i===1?-1.73:1.73;pz=.91}
   if(roster.length===3&&roster[1].endsWith('~')&&i===0)px=0;
   const view=sitting?'seated':reverse?'back':'front';
   const scale=sitting?(code==='N'?1:1.14):1;
   const [e,m,a,E,M,A]=arcs[action].split(' ');
   const prop=action==='s'?'sword':action==='w'?'wrench':o.bowl&&i===0?'empty_bowl':null;
   const pos=[px,py,pz];
   actors.push({id,scale,pos,rotY:-.078*px,animate:(t,r,u)=>{
     const dir=px>0?-1:1;
     const beat=action==='f'?.65+i*.095:action==='#'?.62:.48+i*.105+(n%3)*.083;
     let pose=actBeats(t,r,[
       {at:0,view,expression:e,mouth:m,arms:prop&&o.bowl?'hold_right':a,gazeX:dir*.4,headTilt:-dir*.05,shiver:action==='p'?.32:0},
       {at:beat,view,expression:E,mouth:M,arms:prop&&o.bowl?'hold_right':A==='point_right'&&dir<0?'point_left':A,gazeX:dir*.65,headTilt:dir*.068,nod:action==='=',shakeHead:action==='!',bounce:action==='+'},
       {at:beat+1.19,view,expression:E,mouth:action==='!'?'gritted':M,arms:action==='!'?'fists_clenched':prop&&o.bowl?'hold_right':A,gazeX:dir*.2,headTilt:-dir*.03,shiver:action==='p'?.5:0}
     ],prop?{prop,propHand:'right'}:{});
     // Direct the group toward the exit instead of pointing at one another.
     if(n===247)pose=actBeats(t,r,[
       {at:0,expression:'stern',mouth:'gritted',arms:'fists_clenched',gazeX:-.7},
       {at:.16+i*.09,expression:'angry',mouth:i?'gritted':'shout',arms:i?'fists_clenched':'point_left',gazeX:-.87}
     ]);
     if(n===248&&code==='Z')pose=actBeats(t,r,[
       {at:0,expression:'stern',mouth:'gritted',arms:'fists_clenched',gazeX:-.7},
       {at:.24,expression:'angry',mouth:'shout',arms:'point_left',gazeX:-.95},
       {at:1.74,expression:'smug',mouth:'smile',arms:'arms_crossed',gazeX:-.38}
     ]);
     if(n===259&&code!=='O')pose=actBeats(t,r,[
       {at:0,expression:'worried',mouth:'frown',arms:'relaxed',gazeX:.84,gazeY:code==='K'?-.6:0},
       {at:.65,expression:'shock',mouth:'shock_o',arms:code==='K'?'face_cover':'panic_up',gazeX:.84},
       {at:1.19,expression:code==='K'?'sad':'angry',mouth:code==='K'?'sad_deep':'gritted',arms:code==='K'?'plead_forward':'fists_clenched',gazeX:.76,gazeY:.76}
     ]);
     if(n===268&&code==='N'){pose.gazeX=-.74;pose.gazeY=-.22}
     if(n===269||n===270){
       const look={gazeX:dir*.86,gazeY:dir*.58};
       const accuse={...look,expression:'angry',arms:i?'point_left':'point_right',mouth:'shout',talk:true,talkMouth:'gritted'};
       const listen={...look,expression:'annoyed',mouth:'gritted',arms:'fists_clenched'};
       pose=actBeats(t,r,n===269?[
         {at:0,...listen},{at:.23,...(i?listen:accuse)},{at:1.36,...(i?accuse:listen)}
       ]:[{at:0,...listen},{at:.76,...look,expression:i?'angry':'cold',mouth:i?'gritted':'neutral',arms:'arms_crossed',headTilt:dir*.09}]);
     }
     pose.cue=r;
     if(sitting)pose.acting='throne_rest';
     if(o.mask)pose.maskAlpha=1-Math.min(1,Math.max(0,(u-.39)*3.3));
     if(o.replace)pose.maskAlpha=Math.min(1,u*2.55);
     let [xx,yy,zz]=pos,rotZ=0,visible=true;
     if(n===248&&code==='D'){
       const leave=Math.min(1,Math.max(0,(t-.34)/1.59));
       xx-=3.7*leave;pose.stride=Math.sin(16*r);pose.waddle=.31;
       if(leave>.04){pose.view='back';pose.prop=null}
     }else if(action==='>'||action==='<'){xx+=(u-1)*1.26*(action==='>'?1:-1);pose.stride=Math.sin(13*r);pose.waddle=.39}
     if(code==='L'){yy+=Math.sin(t*2.3)*.055;if(o.hide){xx+=Math.max(0,1-u*1.6)*.32;yy+=Math.min(1,u*1.61)*.5;zz=-.78}}
     if(o.vanish)visible=u<.6+i*.04;
     if(o.land)yy+=Math.pow(Math.max(0,1-u*2.76+i*.07),2)*3.8;
     if(o.fight){xx+=side*Math.sin(u*5)*.34;pose.bodyLean=.16*side*Math.sin(u*8)}
     if(o.hit&&(code==='M'||code==='O')){
       // Rotate around the feet, then rest on the street through the reaction.
       const fall=Math.min(1,Math.max(0,(t-.65)/.52));
       rotZ=fall*fall*1.54;
       yy+=fall*.31;
       if(n===259)zz=.23;
       if(fall===1){pose.expression='sleep';pose.mouth='frown'}
       if(n===255)visible=t<3.86;
     }else if(action==='f'){const k=Math.min(1,Math.max(0,(t-beat)*2.3));yy-=k*1.96;xx-=k*.31;rotZ=k*.45;visible=k<1}
     if(action==='^'){const k=Math.min(1,Math.max(0,u*2.72-i*.145));yy-=(1-k)**2*2.15;pose.bodyLean=.19*(1-k)}
     if(o.blast&&code!=='L'){xx-=.17*Math.sin(3.14*u);pose.shiver=.29}
     return {pose,pos:[xx,yy,zz],visible,rotZ};
   }});
 }
 for(const [tag,targetActor,text] of [['zorba','prince_zorba','zorba'],['kristoff','kristoff_child','kristoff'],['beyonder','beyonder_light','the beyonder']]){
   if(o[tag])overlays.push({type:'callout',targetActor,text,side:'left',halo:true,triggerTime:.12,fontSize:49,color:'#fff6e0'});
 }
 const lock=o.mask||o.lock||o.heal;
 const angle=lock?0:Math.sin(n*1.86)*d*.145,tilt=lock?0:[.32,-.32,.06,.45,.18][n%5];
 const camera={from:[x+angle,y+tilt,d],to:[x+angle*.32,y+tilt*.42,d*(lock?1:n%4===1?1.083:.934)],lookFrom:[x,y,0],lookTo:[x,y,0],fov:d<3.3?34:37,ease:n%2?'linear':'easeOutCubic'};
 if(n===270){
   // Cut wide for the height gag, keeping both pairs of feet on the same line.
   Object.assign(camera,{from:[0,1.08,6.17],to:[0,1.08,6.17],lookFrom:[0,.94,.89],lookTo:[0,.94,.89]});
 }
 if(o.blast||o.hit||o.strike)camera.shake={at:.64,dur:.33,amp:.095};
 if(o.blast||o.hit||o.strike||o.copy||o.god||o.heal||o.vanish)overlays.push({type:'flash',at:o.vanish?length*.59:o.heal||o.god?0:.64,dur:.29,color:o.hit?'#ffa698':'#fff5be',maxAlpha:o.hit?.32:.7});
 return {set,lighting,camera,actors,overlays,setOpts:(t,r,u)=>({...o,showStatue:false,curfew:n>=253&&n<=260,clearStreet:n===255&&t>=3.86,impact:n===259?[-.13,.81,.28]:[-1.21,.81,.06],variant:'doom_green',mode,timeOfDay:location,u}),...(d<3.3?{dof:{enabled:true,trackLook:true,focus:d,aperture:.00020,maxblur:.004}}:{})};
}



export const PHASE6_SHOTS = [
  // The next thing Victor lost was his country.
  { id: "S245", start: F(0), end: F(84), ...direct(245, F(84), "throne", "D@", 4.6) },
  // Prince Zorba, whose family had occupied the throne before him, organized a rebellion.
  { id: "S246", start: F(84), end: F(217), ...direct(246, F(133), "hq", "Z!", 3.9, 0, 1.27, "zorba") },
  // The Fantastic Four helped
  { id: "S247", start: F(217), end: F(250), ...direct(247, F(33), "square", "R! U! B! J!", 6.35) },
  // throw Doom out of Latveria.
  { id: "S248", start: F(250), end: F(309), ...direct(248, F(59), "throne", "D< Z!", 5.7) },
  // For a little while, everybody felt quite good about that.
  { id: "S249", start: F(309), end: F(403), ...direct(249, F(94), "square", "M+ Z+ W+", 5.9) },
  // Zorba had promised his people freedom.
  { id: "S250", start: F(403), end: F(464), ...direct(250, F(61), "throne", "Z@", 3.7, 0, 1.55) },
  // Soon the markets were empty
  { id: "S251", start: F(464), end: F(514), ...direct(251, F(50), "square", "M- W-", 4.5, 0, 1, "bowl") },
  // and the streets were dangerous.
  { id: "S252", start: F(514), end: F(562), ...direct(252, F(48), "street", "Xs Wd", 4.8) },
  // His solution was a curfew,
  { id: "S253", start: F(562), end: F(607), ...direct(253, F(45), "street", "Z!", 4.7, 0, 1.22) },
  // enforced by giant robots.
  { id: "S254", start: F(607), end: F(665), ...direct(254, F(58), "street", "", 5.3, 1.9, 1.05, "march patrol") },
  // Anyone caught outside after dark could be killed on the spot. The streets did get quieter.
  { id: "S255", start: F(665), end: F(814), ...direct(255, F(149), "street", "Md", 5.6, 0, 1.15, "patrol hit") },
  // When Doom marched back into town,
  { id: "S256", start: F(814), end: F(873), ...direct(256, F(59), "square", "D>", 5.1) },
  // the Fantastic Four helped him too.
  { id: "S257", start: F(873), end: F(934), ...direct(257, F(61), "street", "R! D= B!", 6.2) },
  // They’d had a chance to compare governments. In the fighting, a patrol
  { id: "S258", start: F(934), end: F(1047), ...direct(258, F(113), "street", "R? D!", 4.7) },
  // robot killed a woman in front of Victor.
  { id: "S259", start: F(1047), end: F(1119), ...direct(259, F(72), "street", "D? K- Of", 6.13, 0, 1.1, "hit patrol") },
  // Her little boy, Kristoff, was suddenly alone.
  { id: "S260", start: F(1119), end: F(1207), ...direct(260, F(88), "street", "K-", 3.95, 0, 0.87, "kristoff") },
  // Victor gave him a home in the castle
  { id: "S261", start: F(1207), end: F(1265), ...direct(261, F(58), "throne", "D@ K?", 5.5, 0, 1.13) },
  // and made him his heir.
  { id: "S262", start: F(1265), end: F(1304), ...direct(262, F(39), "sunset", "D= K+", 4.5) },
  // He even arranged for Kristoff to inherit his memories. A
  { id: "S263", start: F(1304), end: F(1405), ...direct(263, F(101), "sunset", "D~ K~", 5.8) },
  // machine would write Victor’s entire personality into the boy’s mind the moment Doom was declared dead.
  { id: "S264", start: F(1405), end: F(1572), ...direct(264, F(167), "lab", "D= Kc", 4.25, 0.7, 1.16) },
  // Eventually, somebody made that declaration.
  { id: "S265", start: F(1572), end: F(1645), ...direct(265, F(73), "memorial", "M- W-", 6.4) },
  // The machine worked beautifully.
  { id: "S266", start: F(1645), end: F(1692), ...direct(266, F(47), "lab", "Kc", 4.6, 0.7, 1.2, "copy") },
  // The report was wrong.
  { id: "S267", start: F(1692), end: F(1745), ...direct(267, F(53), "memorial", "D!", 3.7, 0, 1.3) },
  // Victor came home to find Doctor Doom sitting on his throne.
  { id: "S268", start: F(1745), end: F(1840), ...direct(268, F(95), "throne", "D~ N@", 4.25, -.22, 1.21, "lock") },
  // Each accused the other of being an impostor.
  { id: "S269", start: F(1840), end: F(1910), ...direct(269, F(70), "throne", "D! N!", 4.68, 0, .99, "lock") },
  // One of them was four feet tall.
  { id: "S270", start: F(1910), end: F(1985), ...direct(270, F(75), "throne", "D! N!", 5.54, 0, 1.03, "punchline") },
  // Victor reclaimed his seat. In nineteen eighty-four, he disappeared right out of it.
  { id: "S271", start: F(1985), end: F(2117), ...direct(271, F(132), "throne", "D@", 5.4, 0, 1.25, "vanish") },
  // Across Manhattan, heroes vanished in broad daylight.
  { id: "S272", start: F(2117), end: F(2202), ...direct(272, F(85), "city", "A+ P? R!", 5.76, 0, 1.12, "vanish") },
  // Villains vanished down by the harbor.
  { id: "S273", start: F(2202), end: F(2266), ...direct(273, F(64), "port", "V! E?", 5.8, 0, 1.04, "vanish") },
  // They landed together on a
  { id: "S274", start: F(2266), end: F(2294), ...direct(274, F(28), "orbit", "", 5.85) },
  // freshly assembled planet called Battleworld.
  { id: "S275", start: F(2294), end: F(2375), ...direct(275, F(81), "field", "A? D? P? V?", 7.2, 0, 1.44, "land") },
  // Someone was speaking from the sky.
  { id: "S276", start: F(2375), end: F(2454), ...direct(276, F(79), "field", "L=", 5.4, 0, 1.48, "beyonder") },
  // The Beyonder lived outside their universe and could give them anything they wanted.
  { id: "S277", start: F(2454), end: F(2584), ...direct(277, F(130), "beyond", "L=", 6.85, 0, 1.46) },
  // All they had to do was defeat their enemies.
  { id: "S278", start: F(2584), end: F(2672), ...direct(278, F(88), "field", "L= A~ V~", 6.33, 0, 1.36) },
  // As the fighting began,
  { id: "S279", start: F(2672), end: F(2705), ...direct(279, F(33), "field", "A! V! P!", 5.8, 0, 1.22, "fight") },
  // Victor took a careful look at the fellow offering the prize.
  { id: "S280", start: F(2705), end: F(2806), ...direct(280, F(101), "field", "D?", 3.08, 0, 1.28) },
  // While everybody else traded punches, Doom assembled a machine to drain the Beyonder’s power.
  { id: "S281", start: F(2806), end: F(2952), ...direct(281, F(146), "siphon", "Dw", 5.48) },
  // Getting close enough nearly
  { id: "S282", start: F(2952), end: F(2982), ...direct(282, F(30), "field", "D! L!", 5.7, 0, 1.32, "blast") },
  // cost him his life.
  { id: "S283", start: F(2982), end: F(3020), ...direct(283, F(38), "field", "Td", 3.53, 0, 1.22) },
  // Then the machine caught the current.
  { id: "S284", start: F(3020), end: F(3088), ...direct(284, F(68), "siphon", "T!", 5.8, 0, 1.18, "blast") },
  // Suddenly, the distance between Victor imagining something
  { id: "S285", start: F(3088), end: F(3162), ...direct(285, F(74), "field", "C=", 4.48, 0, 1.18, "god") },
  // and it happening was exactly zero.
  { id: "S286", start: F(3162), end: F(3234), ...direct(286, F(72), "gold", "C~", 7.1, 0, 1.67, "build") },
  // He reached for his mask.
  { id: "S287", start: F(3234), end: F(3275), ...direct(287, F(41), "gold", "C?", 2.85, 0, 1.26, "mask") },
  // Underneath was the face he’d
  { id: "S288", start: F(3275), end: F(3312), ...direct(288, F(37), "gold", "S-", 2.85, 0, 1.26, "lock") },
  // hidden since college.
  { id: "S289", start: F(3312), end: F(3355), ...direct(289, F(43), "college", "Y+", 4.26) },
  // One thought, and the scars disappeared.
  { id: "S290", start: F(3355), end: F(3432), ...direct(290, F(77), "gold", "H+", 2.85, 0, 1.26, "heal") },
  // Standing outside his new golden citadel, Victor announced that the war was over.
  { id: "S291", start: F(3432), end: F(3559), ...direct(291, F(127), "gold", "H= R~ B~", 6.5, 0, 1.32) },
  // The heroes objected.
  { id: "S292", start: F(3559), end: F(3604), ...direct(292, F(45), "gold", "R! U! B!", 5.89) },
  // He struck them down.
  { id: "S293", start: F(3604), end: F(3644), ...direct(293, F(40), "gold", "Rf Uf Bf H!", 7.05, 0, 1.18, "strike") },
  // Then a perfectly reasonable question occurred to him.
  { id: "S294", start: F(3644), end: F(3742), ...direct(294, F(98), "gold", "H?", 3.14, 0, 1.34) },
  // What if they got back up?
  { id: "S295", start: F(3742), end: F(3799), ...direct(295, F(57), "white", "R^ U^ B^", 5.43) },
  // A god who could make any thought real
  { id: "S296", start: F(3799), end: F(3853), ...direct(296, F(54), "gold", "Hp", 3.6, 0, 1.26) },
  // had just pictured his enemies getting to their feet.
  { id: "S297", start: F(3853), end: F(3950), ...direct(297, F(97), "white", "J^ R^ B^ U^", 6.62) },
  // Victor tried desperately to think of something else.
  { id: "S298", start: F(3950), end: F(4026), ...direct(298, F(76), "gold", "Hp", 2.98, 0, 1.26) },
  // The heroes rose.
  { id: "S299", start: F(4026), end: F(4072), ...direct(299, F(46), "gold", "R^ B^ U^", 6.24) },
  // From behind the crystals, the Beyonder stepped out
  { id: "S300", start: F(4072), end: F(4136), ...direct(300, F(64), "gold", "Hd L=", 6.48, 0, 1.21, "hide") },
  // and reclaimed his power.
  { id: "S301", start: F(4136), end: F(4182), ...direct(301, F(46), "gold", "Hd L!", 5.62, 0, 1.16, "blast") },
  // The scars returned.
  { id: "S302", start: F(4182), end: F(4218), ...direct(302, F(36), "gold", "Sd", 2.85, 0, 1.26, "lock") },
  // So did the mask.
  { id: "S303", start: F(4218), end: F(4259), ...direct(303, F(41), "dusk", "D-", 4.45, 0, 1.14, "replace") },
  // Back on his balcony, Victor considered who
  { id: "S304", start: F(4259), end: F(4310), ...direct(304, F(51), "dusk", "D~", 6.36, 0, 1.35) },
  // could possibly have put that doubt in
  { id: "S305", start: F(4310), end: F(4358), ...direct(305, F(48), "dusk", "D?", 3.96, 0, 1.27) },
  // his head. Reed Richards.
  { id: "S306", start: F(4358), end: F(4464), ...direct(306, F(106), "dusk", "D#", 3.13, 0, 1.27, "end") },
];
