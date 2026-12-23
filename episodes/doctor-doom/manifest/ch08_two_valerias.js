import {actBeats} from '../../../engine/rig/acting_presets.js';
const F=n=>(27000+n)/24-1125;
const clamp=x=>Math.max(0,Math.min(1,x));
const roles={
 D:'doctor_doom',J:'johnny_storm',U:'sue_storm',R:'reed_ff',L:'reed_marked',F:'franklin_richards',S:'doctor_strange',
 v:'valeria',V:'teen_victor',A:'valeria_adult',G:'valeria_richards',Q:'black_panther',T:'doombot',
 X:'pact_left',Y:'pact_center',Z:'pact_right',H:'victor_healed_god',N:'victor_scarred_hooded',W:'wanda_maximoff',B:'billy_kaplan',m:'latverian_man',w:'latverian_woman'
};
const spaces={
 hall:['baron_castle','hall','royal'],ward:['valeria_legacy','ward','day'],lock:['valeria_legacy','lock','magic'],brain:['valeria_legacy','brain','magic'],
 roof:['richards_tower','manhattan_day','day'],lab:['richards_tower','baxter_lab','day'],
 camp:['pact_camp','snow_night','night'],book:['mystic_trial','arcane_library','royal'],hell:['mephisto_hell','hell_cavern','red'],
 mine:['scarlet_vows','mine','day'],gate:['scarlet_vows','gate','day'],garden:['scarlet_vows','garden','day'],chapel:['scarlet_vows','chapel','vows']
};
const beats={
 '>':'neutral neutral relaxed worried frown plead_forward','=':'curious neutral chin_think stern neutral arms_crossed',
 '-':'worried frown plead_forward sad sad_deep arms_crossed','?':'curious o_small chin_think worried frown hands_on_hips',
 '!':'stern gritted fists_clenched angry shout point_right','+':'happy smile wave_right happy_closed grin_teeth present_both',
 d:'shock shock_o panic_up scared gritted fists_clenched',b:'worried frown hold_both happy smile hold_both',
 k:'stern gritted hold_right angry shout cast_right','~':'neutral neutral relaxed worried frown arms_crossed',
 '@':'worried frown throne_rest sad sad_deep throne_rest','#':'cold neutral arms_crossed angry gritted fists_clenched'
};
function direct(n,len,room,roster,dist,flags=''){
 const [set,mode,lighting]=spaces[room],o=Object.fromEntries(flags.split(' ').filter(Boolean).map(k=>[k,true]));
 const cast=roster?roster.split(' '):[],actors=[],overlays=[];
 let x=0,y=dist<3.8?1.27:1.08,z=0;
 if(room==='hall')y=1.44;
 if(n===382||n===383){z=1.13;y=1.06}
 if(room==='camp'&&cast.length===1&&!o.empty)x=o.adult?-.42:0;
 if(o.work){x=.3;y=1.08}
 if(o.reunion){x=.12;y=.95}
 if(o.scar){dist=2.84;y=1.26}
 if(o.spirits)y=1.35;
 if(room==='lock'){y=1.48;if(o.seal){y=1.83;z=-1.87;dist=4.45}}
 if(room==='mine'||room==='gate')y=1.55;
 if(o.summon||o.taken||o.spirits)y=1.45;
 if(o.alarm){x=-.7;y=1.29}
 if(o.child){y=.69;x=-.42;z=1.43;dist=2.94}
 if(o.card){y=1.08;x=.18}
 if(o.brain||o.fade||o.repair)y=1.49;
 if(o.petition){y=1.17;z=.46}
 if(o.wanda)x=-.42;
 if(o.scar)y=1.25;
 if(o.leave)y=1.51;
 if(o.reclaim)cast.push('Nd');
 if(o.summon||o.taken)cast.push('X!','Y!','Z!');
 const az=o.seal?0:Math.sin(2.4*n)*dist*.125,el=[-.24,.34,-.11,.47,.09][n%5];
 const camera={from:[x+az,y+el,z+dist],to:[x+az*.29,y+el*.27,z+dist*(o.leave?1.21:n%4? .945:1.07)],lookFrom:[x,y,z],lookTo:[x,y,z],fov:dist<3.5?34:37,ease:n%2?'linear':'easeOutCubic'};
 if(o.heal||o.repel||o.taken||o.drop||o.free||o.scar||o.take||o.reclaim||o.repair){
  const at=(o.scar?.42:o.repair?.46:o.reclaim?.51:.5)*len;
  camera.shake={at,dur:.18,amp:o.heal||o.repair?.013:.044};
  overlays.push({type:'flash',at,dur:.17,color:o.heal||o.free?'#caffa6':'#ffd0cf',maxAlpha:.25})
 }
 const label=o.adult?'Valeria':o.child?'Valeria Richards':o.wanda?'the Scarlet Witch':o.sue?'Sue':null;
 if(label)overlays.push({type:'callout',text:label,targetActor:roles[o.adult?'A':o.child?'G':o.wanda?'W':'U'],side:o.sue?'left':'right',triggerTime:.18,halo:true,fontSize:46,color:'#fff8d8'});
 for(const [i,[c,a]] of cast.entries()){
   let px=(i-(cast.length-1)/2)*(cast.length===2?2:1.5),py=0,pz=i%2?-.15:0;
   const isBack=a==='~',view=a==='@'?'seated':isBack?'back':'front';
   if(isBack)pz=.87;
   if(a==='@'){px=0;py=.46;pz=-.22}
   if(o.petition&&c==='G'){px=-1.14;pz=1.19}
   if(o.alarm)px=.51;
   if(o.heal)px=-.68;
   if(o.card)px=-.67;
   if(o.adult||o.child||o.wanda)px=-.42;
   if(o.summon||o.taken){px=[-1,1,-2.8,0,2.8][i];pz=i<2?0:-1.58}
   if(o.scar){px=0;pz=0}
   if(o.reclaim){px=[-1.5,0,1.5,-1.5][i];pz=c==='W'?-.15:0}
   if(n===382||n===383)pz=1.17;
   if(o.child)pz=1.43;
   if(o.work){
    px=(cast.length===3?[-1.43,2.63,.66]:[-.82,2.52])[i];
    pz=c==='G'?1.18:-.23;
   }
   if(o.empty){px=1.09;pz=.35}
   if(o.reunion){px=i?1.21:-.42;pz=i?.4:0}
   if(room==='lock'&&c==='R')px=-1.42;
   if(o.bloom)px=[0,-2.12,2.12][i];
   if(o.leave)px=c==='W'?1.18:-.93;
   if(o.work&&cast.length===2)px-=.12;
   if(o.work&&c==='L')px+=.21;
   const [e,m,b,E,M,B]=beats[a].split(' '),dir=px>0?-1:1;
   const prop=a==='b'?'baby_victor':a==='k'?(c==='W'?'gold_spark':'green_spark'):null;
   const left=c==='W'&&o.reclaim||c==='B'&&o.reclaim||o.repel&&c==='Q';
   actors.push({id:roles[c],pos:[px,py,pz],scale:a==='@'?1.14:1,rotY:-px*.083,animate:(t,r,u)=>{
    const turn=Math.min(len*.37,.28+(i%3)*.12+(n%4)*.052);
    const target=B==='point_right'&&dir<0?'point_left':B;
    const pose=actBeats(t,r,[
     {at:0,view,expression:e,mouth:m,arms:b,gazeX:dir*.32,headTilt:.038*dir},
     {at:turn,view,expression:E,mouth:M,arms:target,gazeX:dir*.71,headTilt:-.071*dir,nod:a==='=',wave:a==='+',shiver:a==='d'?.18:0},
     {at:Math.max(turn+.29,len*.71),view,expression:E,mouth:a==='!'?'gritted':M,arms:a==='!'?'arms_crossed':target,gazeX:dir*.46,headTilt:.015*dir,bounce:a==='+'}
    ],prop?{prop,propHand:left?'left':'right'}:{});
    let xx=px,yy=py,zz=pz,visible=true,rotZ=0;
    if(a==='k'&&(u<.23||u>.66||o.reclaim&&u>.51))pose.prop=null;
    if(o.drag&&c==='D'){pose.gazeY=-.64;pose.gazeX=.94;pose.mouth='shout'}
    if(o.drop&&c==='R'){pose.gazeX=1;pose.gazeY=.82;pose.mouth='shock_o';pose.expression='shock'}
    if(o.repair&&c==='G'){pose.gazeY=-.81;pose.expression='stern';pose.mouth='neutral'}
    if(o.take&&c==='W'&&u>.54){pose.expression='sad';pose.mouth='frown';pose.headTilt=.24}
    
    if(a==='@'){pose.acting='throne_rest';pose.gazeY=.35;pose.gazeX=o.petition?-.86:0}
    if(a==='b'){pose.leftArm={shoulder:-.42,elbow:-1.05,hand:'open'};pose.rightArm={shoulder:.45,elbow:.95,hand:'open'};pose.gazeY=.67}
    if(a==='>'||o.leave&&c==='W'){
     pose.stride=Math.sin(r*13);pose.waddle=.32;
     if(o.leave)xx+=u*4.7;else if(room==='gate'){zz=1.16-u*3.7;pose.view='back'}else xx-=(1-u)*1.12;
    }
    if((o.summon||o.taken)&&i>=2){const k=o.taken?1:clamp((u-.15)*2.6);yy-=2.9*(1-k);visible=k>.04;pose.gazeY=.55}
    if((o.taken&&c==='A')||(o.drag&&c==='D')||(o.drop&&c==='F')){
     const k=clamp((u-.35)*2.1);yy-=k*k*(o.drag?1.01:2.35);visible=o.drag||k<.98;pose.expression='shock';pose.mouth='shock_o'
    }
    if(o.spirits&&i!==1)pose.gazeX=i?-.84:.84;
    if(o.scar)visible=c==='L'?u>=.42:u<.42;
    if(o.reunion&&c==='F'){xx-=clamp(u*1.56)*1.14;pose.gazeY=-.69}
    if(o.reunion&&c==='L'){pose.gazeY=.69;pose.mouth='smile';pose.rightArm={shoulder:-1.08,elbow:.37,hand:'open'}}
    if(o.scar&&c==='L'){pose.expression='shock';pose.mouth='shock_o';pose.headTilt=-.14}
    if(o.petition&&c==='G')pose.gazeY=-.96;
    if(o.child){pose.gazeY=-.5;pose.expression='curious';pose.mouth='smile'}
    if(o.adult){pose.mouth='smile';pose.expression='happy'}
    if(o.spirits||o.summon&&i>=2)pose.gazeY=.4;
    if(o.repel&&c==='D'){const k=clamp((u-.51)*3.4);xx-=k*.62;rotZ=.23*k}
    if(o.repair&&c==='D'){pose.expression=u>.5?'curious':'sad';pose.gazeX=-.92;pose.headTilt=.29*(1-clamp(u*1.5))}
    if(o.fade){pose.headTilt=u*.29;pose.gazeY=.71*u;pose.expression='sad'}
    if(o.reclaim&&c==='H')visible=u<.58;
    if(o.reclaim&&c==='N'){visible=u>=.58;pose.expression='sad';pose.mouth='frown';pose.gazeY=.72;pose.headTilt=.18}
    if(o.reclaim&&left){pose.leftArm={shoulder:1.48,elbow:.17,hand:'cup_palm'};pose.rightArm={shoulder:-.28,elbow:.35,hand:'open'}}
    if(o.work)pose.gazeY=c==='G'?-.46:.52;
    if(o.leave&&c==='N'){pose.headTilt=-.13*u;pose.gazeY=.56;pose.gazeX=.84}
    return {pos:[xx,yy,zz],pose,visible,rotZ}
   }})
 }
 return {set,lighting,camera,actors,overlays,setOpts:(t,r,u)=>({...o,u,len,mode,variant:'doom_green',roof:room==='roof',drone:!!o.work,timeOfDay:'dusk'}),...(dist<3.55?{dof:{enabled:true,trackLook:true,focus:dist,aperture:.00016,maxblur:.0031}}:{})}
}


export const PHASE8_SHOTS = [
  // Johnny Storm
  { id: "S382", start: F(0), end: F(53),...direct(382,F(53)-F(0),"hall", "J> D?", 5.9, "")},
  // to beg Doctor
  { id: "S383", start: F(53), end: F(119),...direct(383,F(119)-F(53),"hall", "J- D=", 4.5, "")},
  // His sister Sue
  { id: "S384", start: F(119), end: F(197),...direct(384,F(197)-F(119),"ward", "U? R-", 5.4, "sue")},
  // Something was
  { id: "S385", start: F(197), end: F(272),...direct(385,F(272)-F(197),"ward", "R?", 6.0, "alarm")},
  // Reed Richards
  { id: "S386", start: F(272), end: F(344),...direct(386,F(344)-F(272),"ward", "R-", 3.0, "")},
  // Victor knew
  { id: "S387", start: F(344), end: F(429),...direct(387,F(429)-F(344),"ward", "D= R?", 5.9, "")},
  // and enough magic
  { id: "S388", start: F(429), end: F(493),...direct(388,F(493)-F(429),"ward", "Dk", 4.9, "heal")},
  // He saved
  { id: "S389", start: F(493), end: F(537),...direct(389,F(537)-F(493),"ward", "Ub D=", 5.5, "normal")},
  // His entire
  { id: "S390", start: F(537), end: F(640),...direct(390,F(640)-F(537),"ward", "D! R?", 5.1, "normal")},
  // He chose
  { id: "S391", start: F(640), end: F(680),...direct(391,F(680)-F(640),"ward", "Ub", 4.65, "card")},
  // after the girl
  { id: "S392", start: F(680), end: F(779),...direct(392,F(779)-F(680),"camp", "v- V~", 5.65, "memory")},
  // Then he went
  { id: "S393", start: F(779), end: F(856),...direct(393,F(856)-F(779),"camp", "D> A?", 6.7, "")},
  // Valeria had waited
  { id: "S394", start: F(856), end: F(905),...direct(394,F(905)-F(856),"camp", "A+", 3.65, "adult")},
  // Victor say
  { id: "S395", start: F(905), end: F(952),...direct(395,F(952)-F(905),"camp", "D- A+", 5.1, "")},
  // When he finally
  { id: "S396", start: F(952), end: F(1039),...direct(396,F(1039)-F(952),"camp", "D-", 3.3, "")},
  // That was precisely
  { id: "S397", start: F(1039), end: F(1126),...direct(397,F(1126)-F(1039),"camp", "A? D=", 7.44, "summon")},
  // A trio
  { id: "S398", start: F(1126), end: F(1216),...direct(398,F(1216)-F(1126),"camp", "X! Y! Z!", 7.0, "spirits")},
  // in exchange
  { id: "S399", start: F(1216), end: F(1314),...direct(399,F(1314)-F(1216),"camp", "A? D~", 4.88, "")},
  // Victor gave
  { id: "S400", start: F(1314), end: F(1381),...direct(400,F(1381)-F(1314),"camp", "A- D=", 7.44, "taken")},
  // He used
  { id: "S401", start: F(1381), end: F(1418),...direct(401,F(1418)-F(1381),"roof", "Dk R? F?", 7.36, "open")},
  // Franklin Richards
  { id: "S402", start: F(1418), end: F(1463),...direct(402,F(1463)-F(1418),"roof", "D! R- Fd", 6.8, "drop")},
  // and shut Reed
  { id: "S403", start: F(1463), end: F(1519),...direct(403,F(1519)-F(1463),"lock", "R!", 5.65, "")},
  // a rather thoughtful
  { id: "S404", start: F(1519), end: F(1579),...direct(404,F(1579)-F(1519),"lock", "", 3.7, "seal")},
  // Only a spell
  { id: "S405", start: F(1579), end: F(1637),...direct(405,F(1637)-F(1579),"lock", "R?", 4.99, "")},
  // Fortunately
  { id: "S406", start: F(1637), end: F(1742),...direct(406,F(1742)-F(1637),"book", "S! R?", 5.38, "")},
  // Reed knew
  { id: "S407", start: F(1742), end: F(1775),...direct(407,F(1775)-F(1742),"lock", "Rk", 5.3, "free")},
  // to turn Victor's
  { id: "S408", start: F(1775), end: F(1849),...direct(408,F(1849)-F(1775),"roof", "X! Dd Z!", 6.8, "revolt")},
  // As the demons
  { id: "S409", start: F(1849), end: F(1910),...direct(409,F(1910)-F(1849),"roof", "D! R?", 5.5, "drag")},
  // he reached
  { id: "S410", start: F(1910), end: F(1987),...direct(410,F(1987)-F(1910),"roof", "R? Ld", 3.5, "scar")},
  // Reed got
  { id: "S411", start: F(1987), end: F(2044),...direct(411,F(2044)-F(1987),"roof", "L+ F+", 4.31, "reunion")},
  // Victor eventually
  { id: "S412", start: F(2044), end: F(2134),...direct(412,F(2134)-F(2044),"hell", "D>", 6.43, "return")},
  // The woman
  { id: "S413", start: F(2134), end: F(2232),...direct(413,F(2232)-F(2134),"camp", "D~", 5.61, "empty")},
  // All that extra
  { id: "S414", start: F(2232), end: F(2307),...direct(414,F(2307)-F(2232),"hall", "D@", 3.68, "")},
  // he could have
  { id: "S415", start: F(2307), end: F(2403),...direct(415,F(2403)-F(2307),"hall", "D@", 7.1, "")},
  // Doom invaded
  { id: "S416", start: F(2403), end: F(2440),...direct(416,F(2440)-F(2403),"mine", "D! Q!", 7.68, "")},
  // for its vibranium
  { id: "S417", start: F(2440), end: F(2506),...direct(417,F(2506)-F(2440),"mine", "D- Q!", 5.6, "repel")},
  // Around this time
  { id: "S418", start: F(2506), end: F(2578),...direct(418,F(2578)-F(2506),"brain", "D?", 5.96, "fade")},
  // of his intellect
  { id: "S419", start: F(2578), end: F(2614),...direct(419,F(2614)-F(2578),"brain", "D-", 3.18, "")},
  // Then a little
  { id: "S420", start: F(2614), end: F(2684),...direct(420,F(2684)-F(2614),"gate", "G>", 6.8, "")},
  // with a proposal
  { id: "S421", start: F(2684), end: F(2719),...direct(421,F(2719)-F(2684),"hall", "D@ G~", 6.34, "petition")},
  // Her name
  { id: "S422", start: F(2719), end: F(2790),...direct(422,F(2790)-F(2719),"hall", "G=", 3.1, "child")},
  // The baby
  { id: "S423", start: F(2790), end: F(2828),...direct(423,F(2828)-F(2790),"ward", "Ub", 4.65, "card")},
  // was now
  { id: "S424", start: F(2828), end: F(2904),...direct(424,F(2904)-F(2828),"brain", "G! D?", 5.67, "")},
  // She'd repair
  { id: "S425", start: F(2904), end: F(2950),...direct(425,F(2950)-F(2904),"brain", "Gk D?", 6.3, "repair")},
  // if he'd help
  { id: "S426", start: F(2950), end: F(3016),...direct(426,F(3016)-F(2950),"lab", "L?", 3.98, "")},
  // For a while
  { id: "S427", start: F(3016), end: F(3110),...direct(427,F(3110)-F(3016),"lab", "D= L= G+", 7.77, "work")},
  // He complained
  { id: "S428", start: F(3110), end: F(3180),...direct(428,F(3180)-F(3110),"lab", "D! L?", 4.67, "")},
  // He also kept
  { id: "S429", start: F(3180), end: F(3220),...direct(429,F(3220)-F(3180),"lab", "Dk L+", 6.83, "work")},
  // Then came
  { id: "S430", start: F(3220), end: F(3316),...direct(430,F(3316)-F(3220),"garden", "W?", 3.89, "wanda")},
  // She could rewrite
  { id: "S431", start: F(3316), end: F(3360),...direct(431,F(3360)-F(3316),"garden", "Wk m? w?", 7.12, "bloom")},
  // but she'd forgotten
  { id: "S432", start: F(3360), end: F(3426),...direct(432,F(3426)-F(3360),"garden", "W-", 3.3, "flowers")},
  // Victor took
  { id: "S433", start: F(3426), end: F(3465),...direct(433,F(3465)-F(3426),"chapel", "D= W+", 6.38, "")},
  // They were going
  { id: "S434", start: F(3465), end: F(3508),...direct(434,F(3508)-F(3465),"chapel", "D+ W+", 4.96, "")},
  // When her memories
  { id: "S435", start: F(3508), end: F(3551),...direct(435,F(3551)-F(3508),"chapel", "Wd", 3.68, "memory")},
  // Wanda asked
  { id: "S436", start: F(3551), end: F(3625),...direct(436,F(3625)-F(3551),"chapel", "D? W-", 5.09, "")},
  // He did
  { id: "S437", start: F(3625), end: F(3694),...direct(437,F(3694)-F(3625),"chapel", "Dk Wd", 5.96, "take")},
  // His first
  { id: "S438", start: F(3694), end: F(3810),...direct(438,F(3810)-F(3694),"chapel", "H=", 3.34, "")},
  // Wanda would
  { id: "S439", start: F(3810), end: F(3849),...direct(439,F(3849)-F(3810),"chapel", "H~ W!", 5.4, "")},
  // if he gave
  { id: "S440", start: F(3849), end: F(3902),...direct(440,F(3902)-F(3849),"chapel", "Hk", 3.36, "power")},
  // He refused
  { id: "S441", start: F(3902), end: F(3940),...direct(441,F(3940)-F(3902),"chapel", "H# W-", 4.77, "")},
  // She and her
  { id: "S442", start: F(3940), end: F(4014),...direct(442,F(4014)-F(3940),"chapel", "Hd Wk Bk", 6.99, "reclaim")},
  // The scars
  { id: "S443", start: F(4014), end: F(4068),...direct(443,F(4068)-F(4014),"chapel", "N-", 3.28, "")},
  // The wedding
  { id: "S444", start: F(4068), end: F(4152),...direct(444,F(4152)-F(4068),"chapel", "N- W~", 7.74, "leave")},
];
