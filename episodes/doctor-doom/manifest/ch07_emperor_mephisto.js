import {actBeats} from '../../../engine/rig/acting_presets.js';
// Match the global seek clock at chapter-relative frame boundaries.
const F=n=>(21696+n)/24-904;
const clamp=v=>Math.max(0,Math.min(1,v));
const roles={
 D:'doctor_doom',P:'purple_man',G:'bank_guard',S:'doctor_strange',C:'cynthia_shawl',c:'cynthia',M:'mephisto_demon',X:'shadow_demon',
 a:'world_leader_a',l:'world_leader_b',q:'bureaucrat_glasses',g:'soldier_green',b:'soldier_blue',A:'cap_hero',F:'spider_hero',
 R:'reed_ff',U:'sue_storm',J:'johnny_storm',B:'ben_thing',V:'victor_college',m:'latverian_man',w:'latverian_woman',e:'villager_elder',
 T:'doombot',i:'mystic_elder',j:'mystic_mage_a',k:'mystic_mage_b'
};
const spaces={
 white:['beyonder_realm','concept_white','mercy'],throne:['baron_castle','hall','throne'],news:['doom_schemes','news','pulse'],
 bank:['emperor_world','bank_vault','marble'],prism:['emperor_world','prism_chamber','pulse'],orbit:['emperor_world','purple_orbit','pulse'],
 war:['emperor_world','war_truce','council'],un:['emperor_world','un_boardroom','council'],office:['emperor_world','un_boardroom','council'],
 city:['baxter_manhattan','manhattan_day','marble'],feast:['doomstadt_square','feast','council'],balcony:['zorba_latveria','castle_balcony','ritual'],
 dorm:['dorm_workshop','lab','pulse'],factory:['doombot_factory','factory','pulse'],library:['mystic_trial','arcane_library','council'],
 snow:['mystic_trial','midsummer_shrine','ritual'],trial:['mystic_trial','sorcerer_trial','ritual'],hell:['mephisto_hell','hell_cavern','ember'],
 tent:['tent_interior','default','council'],forest:['ritual_forest','hell_eruption','ember']
};
const beats={
 '=':'smug smile present_both stern neutral arms_crossed','!':'stern gritted fists_clenched angry shout point_right',
 '@':'cold neutral throne_rest sad frown throne_rest','~':'neutral neutral relaxed worried frown arms_crossed',
 '?':'curious o_small chin_think worried frown arms_crossed','+':'happy smile wave_right happy_closed grin_teeth present_both',
 '-':'worried wavy_nervous plead_forward sad sad_deep arms_crossed','>':'stern neutral relaxed smug smile fists_clenched',
 d:'shock shock_o panic_up scared gritted fists_clenched',k:'stern gritted hold_right angry shout cast_right',
 b:'happy smile hold_both happy_closed grin_teeth hold_both','#':'cold neutral arms_crossed stern frown fists_clenched',
 '$':'bored neutral hold_both happy smile hold_both'
};



// Positions use feet on the stage, except where the actual pedestal supports the actor.
function direct(n,length,room,roster,d,flags=''){
 const [set,mode,lighting]=spaces[room];
 const o=Object.fromEntries(flags.split(' ').filter(Boolean).map(k=>[k,true]));
 const cast=roster?roster.split(' '):[],actors=[],overlays=[];
 let x=0,y=d<3.8?1.26:1.05,z=0;
 if(room==='throne')y=o.final?1.52:1.46;
 if(room==='office')y=1.26;
 if(room==='prism'){y=1.5;if(o.dial){x=-1.38;y=1.91;z=-1.03}if(o.quiet||n===333){x=-.74;y=1.24}}
 if(room==='orbit')y=1.68;
 if(room==='hell'&&d>6.5)y=1.58;
 if(o.focus){x=o.prison?1.55:-1.55;y=1.32}
 if(o.grain)x=.67;
 if(o.ascendBeam)y=1.88;
 if(o.altar){y=2.12;z=-2.4;d=4.66}
 if(room==='trial'&&d>5)y=1.38;
 if(room==='forest')y=2.15;
 if(room==='feast')y=1.23;
 if(room==='news')y=1.51;
 if(o.purple){x=-.48;y=1.04}
 if(room==='bank'&&!o.purple)y=1.32;
 if(room==='office'&&o.grain)y=1.43;
 if(n===324)y=1.04;
 if(n===353||n===354)y=1.20;
 if(n===333||n===334)x=-1.51;
 if(o.heaven)y=1.34;
 const fixed=o.dial||o.focus||o.altar||o.still||o.ascendBeam||o.winner;
 const az=fixed?0:.126*Math.sin(2.35*n)*d,el=fixed?0:[.22,-.37,.46,.13,-.11][n%5];
 const camera={from:[x+az,y+el,z+d],to:[x+az*.21,y+el*.4,z+d*(o.final?1.24:n%5===0?1.07:.94)],lookFrom:[x,y,z],lookTo:[x,y,z],fov:d<3.5?33:37,ease:n%2?'easeOutCubic':'linear'};
 if(o.ascendBeam)camera.lookTo=[-.29,2.28,0];
 if(o.slam||o.smash||o.lose||o.winner||o.snap||o.free){
   const at=o.slam?.72:o.smash?.46:o.winner?.36:o.free?.33:.65;
   camera.shake={at,dur:.27,amp:o.slam||o.smash?.086:.037};
   overlays.push({type:'flash',at,dur:.22,color:o.snap?'#e2b5ff':'#fff2c5',maxAlpha:o.slam?.235:.46});
 }
 if(o.purple)overlays.push({type:'callout',targetActor:'purple_man',text:'the purple man',halo:true,side:'left',triggerTime:.17,fontSize:49,color:'#fff5d4'});
 for(const [i,[c,a]] of cast.entries()){
   const id=roles[c],view=a==='@'?'seated':a==='~'?'back':'front';
   let px=(i-(cast.length-1)*.5)*(cast.length===2?1.98:1.38),py=0,pz=i%2?-.21:0;
   if(a==='@'){px=0;py=.46;pz=-.22}
   if(room==='office'){
     if(o.grain)px=c==='q'?.28:-1.11;
     if(c==='D')py=.127;
   }
   if(room==='prism'){
     if(c==='P'){px=1.33;py=.314;pz=-.32}
     if(c==='D')px=n===315||o.snap?-2.49:-1.51;
     if(o.smash&&c==='P'){px=1.33;pz=-.32}
     if(c==='A')px=-2.28;
     if(c==='B')px=-1.32;
   }
   if(room==='feast'){pz=-.69;py=.19;px*=1.24}
   if(room==='dorm')px=-1.47;
   if(room==='library')px=.12;
   if(room==='trial'&&cast.length===2)px=c==='D'?-1.08:1.08;
   if(room==='snow'&&cast.length>1)px=c==='D'?-.99:1.1;
   if(o.descent)px=[-1.89,-.13,1.84][i];
   if(o.captive||o.prison||o.ascendBeam||o.chain){
     px=c==='C'?-1.55:c==='S'?1.55:c==='D'&&o.ascendBeam?.88:0;
     if(o.captive&&c==='C'||o.prison&&c==='S'){py=.235;pz=0}
   }
   if(o.meet||o.reject)px=c==='C'?-.96:1.03;
   if(a==='~'){pz=1.1;if(room==='news')px=-1.36}
   if(o.heaven)py=.16;
   const pos=[px,py,pz],dir=px>0?-1:1;
   const [e,m,b,E,M,B]=beats[a].split(' ');
   const prop=a==='k'?(c==='D'?'green_spark':'gold_spark'):a==='b'?'baby_victor':room==='feast'?(i?'mug':'bread_loaf'):c==='q'?'clipboard':o.summit&&c==='a'?'expulsion_paper':null;
   actors.push({id,pos,scale:a==='@'?1.14:1,rotY:-.079*px,animate:(t,r,u)=>{
     const turn=Math.min(length*.5,.33+i*.117+(n%4)*.078);
     const hand=(prop&&c==='q'||o.duel&&c==='S')?'left':'right';
     const arm=prop&&a!=='b'&&a!=='k'?(hand==='left'?'hold_left':'hold_right_high'):b;
     const action=B==='point_right'&&dir<0?'point_left':B;
     let pose=actBeats(t,r,[
       {at:0,view,expression:e,mouth:m,arms:arm,gazeX:dir*.49,headTilt:-dir*.04},
       {at:turn,view,expression:E,mouth:M,arms:prop&&a!=='k'&&a!=='b'?arm:action,gazeX:dir*.76,headTilt:dir*.065,wave:a==='+',nod:a==='=',shiver:a==='d'?.21:0},
       {at:Math.max(turn+.29,length*.68),view,expression:E,mouth:a==='!'?'gritted':M,arms:a==='!'?'fists_clenched':action,gazeX:dir*.24,headTilt:dir*.028,bounce:a==='+'}
     ],prop?{prop,propHand:hand}:{});
     let [xx,yy,zz]=pos,rotZ=0,visible=true;
     if(a==='@'){pose.acting='throne_rest';pose.gazeX=0;pose.gazeY=.17+.68*u;pose.headTilt=-.047*u;
       if(n!==308){pose.expression=u<.32?'worried':'sad';pose.mouth='frown';pose.idleSway=.006}}
     if(a==='b'){pose.leftArm={shoulder:-.42,elbow:-1.05,hand:'open'};pose.rightArm={shoulder:.45,elbow:.95,hand:'open'};pose.gazeY=.6}
     if(a==='>'||o.carry||o.home){xx-=(1-u)*(o.home?2.2:.87);pose.stride=Math.sin(r*14);pose.waddle=.34}
     if(o.home){xx+=1;zz=0}
     if(c==='G'&&a==='$'){
       pose.cue='loot';pose.propHand='right';pose.rightArm={shoulder:-1.36,elbow:.29,hand:'fist'};
     }
     if(o.truce||o.wake)pose=actBeats(t,r,[
       {at:0,expression:o.wake?'bored':'angry',mouth:o.wake?'smile':'gritted',arms:o.wake?'relaxed':'fists_clenched'},
       {at:turn,expression:'shock',mouth:'shock_o',arms:'panic_up',headTilt:-dir*.14},
       {at:turn+.53,expression:o.wake?'angry':'happy',mouth:o.wake?'gritted':'smile',arms:o.wake?'fists_clenched':'wave_right',gazeX:dir*.62}
     ]);
     if(o.smash&&c==='B'){zz=-.44;xx+=.18*Math.sin(Math.PI*clamp((t-.05)/.78));pose.leftArm={shoulder:1.04+1.36*Math.sin(Math.PI*clamp((t-.04)/.84)),elbow:-.12,hand:'fist'}}
     if(o.smash&&c==='P'){yy*=1-clamp((t-.5)*3);xx+=1.52*clamp((t-.53)*1.3);zz+=1.41*clamp((t-.53)*3)}
     if(o.grain&&c==='q'){pose.rightArm={shoulder:-1.97,elbow:.06,hand:'point'};pose.gazeX=.89;pose.mouth=Math.sin(r*17)>0?'o_small':'neutral'}
     if(o.tired&&c==='D'){
       const slouch=clamp(u*.57+(n-325)*.126);yy-=slouch*.27;pose.headTilt=.15*slouch;
       pose.expression=u<.64?'bored':'sleep';pose.mouth=u>.6&&u<.85?'o_small':'frown'
     }
     if(o.duel&&c==='S'){
       pose.gazeX=-.78;pose.leftArm={shoulder:1.45,elbow:.25,hand:'cup_palm'};
       pose.rightArm={shoulder:-.3,elbow:.35,hand:'open'};
     }
     if(o.eliminate){const k=clamp(u*2.45-i*.52);xx+=(i===1?1:-1)*5*k;pose.stride=Math.sin(r*15);pose.waddle=.3}
     if(o.lose&&c==='D'){const k=clamp((r-.65)*1.82);rotZ=k*1.51;yy+=k*.39}
     if(o.cheer){
       const beat=Math.max(0,r-.16-(i%3)*.083);
       const open=Math.pow(Math.abs(Math.cos(beat*Math.PI/.54)),1.35);
       const bend= -.12+open*.79;
       pose.wave=false;pose.leftArm={shoulder:bend,elbow:-1.98,hand:'open'};
       pose.rightArm={shoulder:-bend,elbow:1.98,hand:'open'};
       pose.expression='happy';pose.mouth='smile';pose.nod=true
     }
     if(o.fight||o.descent){
       if(o.descent)yy+=Math.pow(1-clamp(u*3.1),2)*3.2;
       if(c==='X'){
         const elapsed=t-(o.descent?.80:t>1.44?1.73:.87);
         const recoil=Math.sin(Math.PI*clamp(elapsed/.54));
         xx+=.39*recoil;yy+=.16*recoil;rotZ=-.21*recoil;
         if(recoil>.05){pose.expression='shock';pose.mouth='shock_o'}
       }
     }
     if(o.free&&c==='S'){const k=clamp((t-.94)/Math.max(.8,length-1));xx+=k*1.1;yy*=1-k;pose.stride=Math.sin(r*15);pose.waddle=.27*k}
     if(o.ascendBeam&&c==='C'){yy=5.16*Math.pow(clamp((u-.15)/.77),1.58);pose.gazeY=-.64;pose.expression='sad'}
     if(o.heaven){pose.gazeY=.85;pose.mouth='sad_deep';pose.expression='sad'}
     if(o.reveal&&c==='D')pose.gazeX=-.93;
     if(o.request&&c==='S'&&u>.27){pose.expression='shock';pose.mouth='shock_o';pose.gazeX=-.82}
     if(o.reject&&c==='C'){pose.gazeX=.88;pose.expression='angry';if(u>.74)pose.view='back'}
     if(o.aftermath||o.quiet||o.still){pose.expression='sad';pose.gazeY=.59;pose.mouth='frown'}
     return {pos:[xx,yy,zz],pose,visible,rotZ};
   }});
 }
 return {set,lighting,camera,actors,overlays,setOpts:(t,r,u)=>({...o,mode,u,variant:'doom_green',timeOfDay:'dusk',portalMode:'hell_rift',raiseDealHand:true,showArmy:true}),
   ...(d<3.5?{dof:{enabled:true,trackLook:true,focus:d,aperture:.00018,maxblur:.0035}}:{})};
}


export const PHASE7_SHOTS = [
  // Twice now, Victor had been a god.
  { id: "S307", start: F(0), end: F(75), ...direct(307, F(75), "white", "D=", 5.1, "dream") },
  // Both appointments had been remarkably short.
  { id: "S308", start: F(75), end: F(152), ...direct(308, F(77), "throne", "D@", 4.15) },
  // His next idea came from
  { id: "S309", start: F(152), end: F(188), ...direct(309, F(36), "news", "D~", 5.6) },
  // a man who could walk into a bank,
  { id: "S310", start: F(188), end: F(250), ...direct(310, F(62), "bank", "P> G?", 6.9) },
  // ask the guard for the money,
  { id: "S311", start: F(250), end: F(297), ...direct(311, F(47), "bank", "P! Gd", 5.42) },
  // and get help carrying it out.
  { id: "S312", start: F(297), end: F(351), ...direct(312, F(54), "bank", "P+ G$", 5.8, "carry") },
  // They called him the Purple Man.
  { id: "S313", start: F(351), end: F(413), ...direct(313, F(62), "bank", "P=", 3.22, "purple") },
  // At close range, people simply obeyed him.
  { id: "S314", start: F(413), end: F(495), ...direct(314, F(82), "bank", "P! G$", 4.58, "obey") },
  // Victor locked him inside a machine
  { id: "S315", start: F(495), end: F(538), ...direct(315, F(43), "prism", "D! Pd", 6.63, "lock") },
  // that extended his reach to the far side of the Earth.
  { id: "S316", start: F(538), end: F(636), ...direct(316, F(98), "orbit", "", 7.05, "wave") },
  // He made one small adjustment.
  { id: "S317", start: F(636), end: F(707), ...direct(317, F(71), "prism", "", 3.44, "dial") },
  // Everybody would obey Victor.
  { id: "S318", start: F(707), end: F(770), ...direct(318, F(63), "prism", "D= P!", 6.24, "snap") },
  // Soldiers laid down their arms.
  { id: "S319", start: F(770), end: F(837), ...direct(319, F(67), "war", "g! b!", 6.95, "truce") },
  // Presidents gladly handed him their countries.
  { id: "S320", start: F(837), end: F(912), ...direct(320, F(75), "un", "a+ D= l+", 6.48, "summit") },
  // Even the heroes applauded.
  { id: "S321", start: F(912), end: F(962), ...direct(321, F(50), "city", "A+ R+ U+ B+ J+", 7.97, "cheer") },
  // And for a while, Emperor Doom did an excellent job.
  { id: "S322", start: F(962), end: F(1063), ...direct(322, F(101), "un", "D=", 4.11, "summit") },
  // Wars ended.
  { id: "S323", start: F(1063), end: F(1096), ...direct(323, F(33), "war", "g+ b+", 5.78, "peace") },
  // Food got to the people who needed it.
  { id: "S324", start: F(1096), end: F(1162), ...direct(324, F(66), "feast", "m+ w+ e+", 5.54) },
  // Then came Monday morning.
  { id: "S325", start: F(1162), end: F(1216), ...direct(325, F(54), "office", "D?", 3.73, "tired") },
  // There was a meeting about grain.
  { id: "S326", start: F(1216), end: F(1281), ...direct(326, F(65), "office", "D? q!", 6.65, "grain") },
  // It ran late, which put him behind on the reports
  { id: "S327", start: F(1281), end: F(1364), ...direct(327, F(83), "office", "a= D? l?", 5.74, "tired") },
  // from the previous meeting about grain.
  { id: "S328", start: F(1364), end: F(1435), ...direct(328, F(71), "office", "D? q!", 4.99, "grain tired") },
  // Victor had spent his whole adult life dreaming of this office.
  { id: "S329", start: F(1435), end: F(1530), ...direct(329, F(95), "white", "D+", 4.74, "dream") },
  // Nobody had warned him about the paperwork.
  { id: "S330", start: F(1530), end: F(1624), ...direct(330, F(94), "office", "D-", 5.22, "paperwork tired") },
  // In nineteen eighty-seven, a few heroes broke the spell.
  { id: "S331", start: F(1624), end: F(1734), ...direct(331, F(110), "city", "A? F? B?", 6.39, "wake") },
  // Victor watched them approach the controls.
  { id: "S332", start: F(1734), end: F(1809), ...direct(332, F(75), "prism", "A> B> P!", 7.05, "switched approach") },
  // One order would have stopped them.
  { id: "S333", start: F(1809), end: F(1862), ...direct(333, F(53), "prism", "D! Pd", 3.65, "switched") },
  // He kept quiet.
  { id: "S334", start: F(1862), end: F(1907), ...direct(334, F(45), "prism", "D? Pd", 2.86, "switched quiet") },
  // They smashed the machine,
  { id: "S335", start: F(1907), end: F(1950), ...direct(335, F(43), "prism", "B! Pd", 6.56, "smash") },
  // and the former emperor walked home.
  { id: "S336", start: F(1950), end: F(2020), ...direct(336, F(70), "balcony", "D~", 6.24, "home") },
  // Reed Richards hadn't even been there.
  { id: "S337", start: F(2020), end: F(2092), ...direct(337, F(72), "city", "R?", 4.2, "reed") },
  // There was one defeat Victor kept to himself.
  { id: "S338", start: F(2092), end: F(2186), ...direct(338, F(94), "balcony", "D~", 4.67) },
  // Mephisto still held his mother's soul.
  { id: "S339", start: F(2186), end: F(2265), ...direct(339, F(79), "hell", "C-", 7.54, "captive") },
  // Reaching her had been the whole point of that disastrous experiment at college.
  { id: "S340", start: F(2265), end: F(2402), ...direct(340, F(137), "dorm", "Vd", 6.94) },
  // As king, Victor found another way to try.
  { id: "S341", start: F(2402), end: F(2481), ...direct(341, F(79), "library", "Dk", 5.28) },
  // Every Midsummer's Eve, he fought the demon's servants
  { id: "S342", start: F(2481), end: F(2560), ...direct(342, F(79), "snow", "Dk X!", 6.61, "rift fight") },
  // for Cynthia's freedom.
  { id: "S343", start: F(2560), end: F(2608), ...direct(343, F(48), "hell", "C-", 4.5, "captive focus") },
  // Every year he lost.
  { id: "S344", start: F(2608), end: F(2676), ...direct(344, F(68), "snow", "Dd X!", 5.54, "rift lose") },
  // He could have sent an army of identical metal substitutes.
  { id: "S345", start: F(2676), end: F(2767), ...direct(345, F(91), "factory", "T!", 6.75) },
  // For this particular appointment, Victor always showed up in person.
  { id: "S346", start: F(2767), end: F(2891), ...direct(346, F(124), "snow", "D#", 3.54) },
  // Then the world's finest magicians gathered to compete
  { id: "S347", start: F(2891), end: F(2989), ...direct(347, F(98), "trial", "i= j? k! D! S=", 8.07, "gather") },
  // for the title of Sorcerer Supreme.
  { id: "S348", start: F(2989), end: F(3069), ...direct(348, F(80), "trial", "", 5.85, "altar") },
  // One by one they fell away,
  { id: "S349", start: F(3069), end: F(3123), ...direct(349, F(54), "trial", "i= j? k!", 6.72, "eliminate") },
  // until only Doom and Doctor Strange remained.
  { id: "S350", start: F(3123), end: F(3214), ...direct(350, F(91), "trial", "Dk Sk", 6.2, "duel") },
  // Strange won.
  { id: "S351", start: F(3214), end: F(3247), ...direct(351, F(33), "trial", "D- S=", 5.86, "winner") },
  // Under the rules, he owed the runner-up a favor.
  { id: "S352", start: F(3247), end: F(3339), ...direct(352, F(92), "trial", "D~ S?", 4.99, "favor") },
  // Strange braced himself for a request involving unlimited power.
  { id: "S353", start: F(3339), end: F(3465), ...direct(353, F(126), "trial", "S?", 2.78) },
  // Victor wanted somebody
  { id: "S354", start: F(3465), end: F(3498), ...direct(354, F(33), "trial", "D-", 3.17) },
  // to come with him to Hell and help bring his mother home.
  { id: "S355", start: F(3498), end: F(3627), ...direct(355, F(129), "trial", "D- Sd", 4.86, "request") },
  // Together they fought their way
  { id: "S356", start: F(3627), end: F(3665), ...direct(356, F(38), "hell", "Dk Sk X!", 7.59, "descent") },
  // to Mephisto,
  { id: "S357", start: F(3665), end: F(3698), ...direct(357, F(33), "hell", "D~ S~", 8.19, "offer") },
  // who offered Victor a very simple exchange.
  { id: "S358", start: F(3698), end: F(3782), ...direct(358, F(84), "hell", "C- D? S?", 7.68, "captive") },
  // He could have Cynthia if he left Strange behind.
  { id: "S359", start: F(3782), end: F(3896), ...direct(359, F(114), "hell", "C- D~ Sd", 6.86, "captive") },
  // Victor agreed.
  { id: "S360", start: F(3896), end: F(3929), ...direct(360, F(33), "hell", "D! Sd", 6.12, "slam prison") },
  // For the first time
  { id: "S361", start: F(3929), end: F(3962), ...direct(361, F(33), "hell", "C? D-", 5.72, "meet") },
  // since she'd held him as a baby,
  { id: "S362", start: F(3962), end: F(4005), ...direct(362, F(43), "tent", "cb", 3.83) },
  // Cynthia stood face to face with her son.
  { id: "S363", start: F(4005), end: F(4087), ...direct(363, F(82), "hell", "C- D~", 5.27, "meet") },
  // Then she saw the man in the cage.
  { id: "S364", start: F(4087), end: F(4155), ...direct(364, F(68), "hell", "C~ D? Sd", 7.52, "prison") },
  // She refused to buy her freedom
  { id: "S365", start: F(4155), end: F(4220), ...direct(365, F(65), "hell", "C!", 3.12, "refuse") },
  // with an innocent man's soul.
  { id: "S366", start: F(4220), end: F(4285), ...direct(366, F(65), "hell", "S-", 4.01, "prison focus") },
  // She told Victor he was no son of hers.
  { id: "S367", start: F(4285), end: F(4369), ...direct(367, F(84), "hell", "C! D-", 5.52, "reject") },
  // Years ago, a bargain had put her in Mephisto's hands.
  { id: "S368", start: F(4369), end: F(4467), ...direct(368, F(98), "forest", "c- M=", 8.88) },
  // Refusing this one broke his hold.
  { id: "S369", start: F(4467), end: F(4547), ...direct(369, F(80), "hell", "C# D?", 6.35, "chain") },
  // Cynthia rose beyond his reach.
  { id: "S370", start: F(4547), end: F(4618), ...direct(370, F(71), "hell", "C- D~", 7.18, "ascendBeam") },
  // Victor had worked it out
  { id: "S371", start: F(4618), end: F(4651), ...direct(371, F(33), "library", "Dk", 4.12, "reveal") },
  // before they ever set foot in Hell.
  { id: "S372", start: F(4651), end: F(4712), ...direct(372, F(61), "library", "D#", 3.18) },
  // Strange walked free.
  { id: "S373", start: F(4712), end: F(4755), ...direct(373, F(43), "hell", "Dk S?", 6.4, "prison free") },
  // His mother was safe.
  { id: "S374", start: F(4755), end: F(4807), ...direct(374, F(52), "white", "C?", 5.1, "heaven") },
  // She left believing her son was a monster,
  { id: "S375", start: F(4807), end: F(4883), ...direct(375, F(76), "hell", "D~ S-", 6.26, "aftermath") },
  // and he let her.
  { id: "S376", start: F(4883), end: F(4931), ...direct(376, F(48), "hell", "D-", 3.16) },
  // Victor could easily have explained himself.
  { id: "S377", start: F(4931), end: F(5014), ...direct(377, F(83), "balcony", "D?", 4.95) },
  // For once in his life, he'd been willing
  { id: "S378", start: F(5014), end: F(5068), ...direct(378, F(54), "throne", "D@", 4.52) },
  // to let somebody think the worst of him,
  { id: "S379", start: F(5068), end: F(5139), ...direct(379, F(71), "white", "C-", 3.57, "heaven") },
  // even after he'd won.
  { id: "S380", start: F(5139), end: F(5205), ...direct(380, F(66), "throne", "D@", 3.16, "still") },
  // He has never told anyone it was a plan.
  { id: "S381", start: F(5205), end: F(5304), ...direct(381, F(99), "throne", "D@", 7.51, "final") },
];
