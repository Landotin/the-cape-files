import { actBeats } from '../../../engine/rig/acting_presets.js';
import { flight } from '../sets/p5_props.js';
const F = n => +(n/24).toFixed(6);
const roles={D:'doctor_doom',K:'doctor_doom_crowned',X:'doom_in_reed_body',Y:'reed_in_doom_body',R:'reed_ff',U:'sue_storm',J:'johnny_storm',B:'ben_thing',C:'doom_cosmic',S:'silver_surfer',P:'pirate_captain',G:'college_girl',M:'college_boy'};
const moods={
 '+':['happy','smile','present_right','happy_closed','grin_teeth','wave_left'],
 '!':['stern','gritted','fists_clenched','angry','shout','point_right'],
 '?':['curious','o_small','chin_think','shock','shock_o','present_both'],
 '-':['worried','frown','plead_forward','sad','sad_deep','arms_crossed'],
 '=':['curious','neutral','present_both','stern','neutral','present_right'],
 a:['smug','smug','hands_on_hips','smug','grin_teeth','arms_crossed'],
 b:['annoyed','frown','arms_crossed','bored','neutral','chin_think'],
 c:['happy','smile','present_left','curious','o_small','chin_think'],
 d:['scared','shock_o','panic_up','worried','gritted','fists_clenched'],
 e:['curious','o_small','chin_think','happy','smile','point_right'],
 f:['stern','gritted','fists_clenched','smug','smile','cast_right'],
 g:['happy','open_happy','wave_right','happy_closed','grin_teeth','wave_left'],
 h:['smug','smug','throne_rest','curious','neutral','chin_think'],
 i:['annoyed','neutral','chin_think','angry','gritted','throne_rest'],
 j:['happy','smile','relaxed','happy_closed','smile','throne_rest'],
 k:['worried','o_small','hold_right','curious','smile','hold_right_high'],
};
function stage(n,location,cast,d,x,y,flags){
 const o=Object.fromEntries(flags.map(f=>[f,true]));
 const [set,mode,lighting]={street:['baxter_manhattan','manhattan_day','avenue'],roof:['baxter_manhattan','manhattan_day','avenue'],lab:['baxter_manhattan','baxter_lab','research'],space:['baxter_manhattan','space_rocket','orbit'],news:['doom_schemes','news','research'],time:['doom_schemes','time_platform','chamber'],beach:['doom_schemes','island','avenue'],hall:['doom_schemes','power_siphon_lab','chamber'],castle:['baron_castle','hall','royal'],throne:['baron_castle','hall','royal'],cloud:['cosmic_sky','cloud_ascent','avenue'],orbit:['cosmic_sky','deep_space_barrier','orbit'],snow:['cosmic_sky','snow','avenue']}[location];
 Object.assign(o,{mode,variant:'doom_green',roof:location==='roof',x:location==='roof'?1.35:o.probe||n===228?-.78:o.label?-.56:o.sat?-.6:0,y:location==='roof'?.57:0});
 if(o.globe)o.earth=true;
 const actors=[],overlays=[];
 function add(code,mood,px=0,pz=0,py=0,scale=1,view='front',motion=''){
   const id=roles[code],i=actors.length,dir=px>0?-1:1;
   const [e,m,a,E,M,A]=moods[mood];
   const extra=mood==='k'?{prop:'wrench',propHand:'right'}:mood==='f'?{prop:'green_spark',propHand:'right'}:{};
   const pos=[px,py,pz];actors.push({id,pos,scale,rotY:motion==='ride'?0:-.11*px,animate:(tCam,tRig,u)=>{
     const pose=actBeats(tCam,tRig,[
       {at:0,view,expression:e,mouth:m,arms:a,gazeX:dir*.42,headTilt:dir*.04,wave:a.startsWith('wave'),shiver:mood==='d'?.36:0},
       {at:.53+.16*i+.09*(n%4),view,expression:E,mouth:M,arms:A,gazeX:dir*.18,headTilt:-dir*.075,nod:mood==='a'||mood==='e',wave:A.startsWith('wave'),bounce:mood==='g',shakeHead:mood==='-'},
       {at:2.23+i*.1,view,expression:E,mouth:m,arms:mood==='k'||mood==='f'?A:a,gazeX:-dir*.32,headTilt:.055},
     ],extra);pose.cue=tRig;
     let p=pos,visible=true;
     if(motion==='ride'){p=flight(u,o);p[1]-=(code==='S'?1.86:1.78)*26/1140;pose.idleSway=.008;pose.gazeY=o.probe?-.55:0}
     if(motion==='drop'){p=[-.52+u,1.01-1.85*u*u,0];pose.bodyLean=.45*Math.sin(u*6)}
     if(motion==='walk'){p=[px+u*.48,py,pz];pose.waddle=.43}
     if(motion==='vanish')visible=u<.43;
     if(motion==='appear')visible=u>=.43;
     return {pos:p,pose,visible};
   }});
 }
 const rider=(code,mood)=>add(code,mood,0,0,0,1,'front','ride');
 function team(tv){for(const [i,code] of [...'URJB'].entries())add(code,tv?'g':n===162?'?dd? '[i]:'g+a+'[i],(i-1.5)*(tv?.81:1.16),tv?-1.44:[-.57,.36,-.71,.12][i],tv?.81:0,tv?.52:1)}
 switch(cast){
 case '-':break;
 case 'tv':case 'back':team(true);if(cast==='back')add('D','b',-.9,.81,0,1,'back');break;
 case 'team':team(false);break;
 case 'crowd':add('G','g',-1.22,-.35);add('M','+',1.27,.12);add('R','a',0,-.88);break;
 case 'king':add('K',[166,170,184,242].includes(n)?'i':'h',0,-.22,.46,1.14,'seated');break;
 case 'trio':add('R','?',0,.57,.18);add('B','!',-1.29,-.38,.18);add('J','d',1.26,-.44,.18);break;
 case 'RD':add('R',n===179?'a':'?',-.84);add('D',n===179?'!':'f',.84,-.13);break;
 case 'XY':add('X','a',-.83);add('Y','d',.84);break;
 case 'SD':add('S','c',-1.34,.85,0,1,'front','walk');add('D','+',1.09,.71);break;
 case 'host':add('D','+',-1.17);add('S',n===202?'c':'j',.82,.54);break;
 case 'guest':case 'seat':case 'drain':case 'restored':
   if(cast==='seat'||cast==='drain')add(cast==='drain'?'C':'D',o.active?'a':'!',-1.17);
   add('S',n===240?'g':o.active?'d':'j',1,.055,0,1,'seated');break;
 case 'prize':add('C','a',-1.17);add('S','-',1,.055,0,1,'seated');break;
 case 'fight':case 'defeat':{
   const lost=cast==='defeat';add('J',lost?'-':'!',-2.32,-.52);add('U',lost?'d':'?',-1.37,.3);add('B',lost?'-':'!',-.7,-1.04);add('R',lost?'-':'e',.04,.21);rider('C','a');break}
 case 'SR':add('U','?',-.86,-.32);add('R','e',.73);break;
 case 'maker':add('R','k',-.81,-.44);break;
 case 'fall':add('D','d',0,0,0,1,'front','drop');break;
 case 'loss':for(const [code,move] of [['C','vanish'],['D','appear']])add(code,'d',0,0,-.04,1,'front',move);break;
 default:{let [code,mood]=cast;if(o.board)rider(code,o.hit?'d':n===228?'!':code==='C'?'a':o.net?'-':mood);else add(code,n===221?'e':n===210?'a':n===183?'b':mood,location==='beach'?-.81:location==='hall'?-1.17:0,location==='castle'?1:0,location==='time'?.18:0,1,'front',n===241?'walk':'')}
 }
 if(o.label)overlays.push({type:'callout',text:n===163?'fantastic four':'silver surfer',targetActor:n===163?'reed_ff':'silver_surfer',meshAnchor:n===163?[.24,1.64,0]:[.37,1.35,0],halo:true,side:'right',labelY:n===163?.13:.32,fontSize:62,triggerTime:.26,color:'#FFF9EB'});
 if(n===177)for(const [targetActor,text,side] of [['doom_in_reed_body','doom','left'],['reed_in_doom_body','reed','right']])overlays.push({type:'callout',targetActor,text,side,halo:true,triggerTime:.16,fontSize:52,color:'#fffcee'});
 const at=n===237?.43:n===231?.12:.84;
 if(o.flash)overlays.push({type:'flash',at:n===237?1.111:at,dur:.18,color:'#e5ffff'});
 const angle=Math.sin(n*1.7)*d*.14,tilt=[.27,-.29,.06,.58,.16][n%5],pull=n%6===0?1.09:.94;
 const camera={from:[x+angle,y+tilt,d],to:[x+angle*.48,y+tilt*.7,d*pull],lookFrom:[x,y,0],lookTo:[x+.06*Math.cos(n),y+.036*Math.sin(n),0],fov:d<3.2?34:37,ease:n%2?'linear':'easeOutCubic'};
 if(o.hit)camera.shake={at:.12,dur:.31,amp:.13};
 return {set,lighting,camera,actors,overlays,setOpts:(t,r,u)=>({...o,u}),...(d<3.3?{dof:{enabled:true,trackLook:true,focus:d,aperture:.00022,maxblur:.005}}:{})};
}
export const PHASE5_SHOTS = [
  // Back in New York, Reed Richards had made the evening news.
  { id: "S160", start: F(0), end: F(106), ...stage(160, "news", "tv", 5.3, 0, 1.32, []) },
  // Cosmic Rays had struck his spacecraft,
  { id: "S161", start: F(106), end: F(161), ...stage(161, "space", "-", 5.7, 0, 1.1, []) },
  // giving all four people aboard extraordinary abilities.
  { id: "S162", start: F(161), end: F(248), ...stage(162, "lab", "team", 5.2, 0, 1, []) },
  // As the Fantastic Four, they kept coming to the rescue.
  { id: "S163", start: F(248), end: F(336), ...stage(163, "street", "team", 5.5, 0, 1.22, ["label"]) },
  // New Yorkers couldn't get enough of them.
  { id: "S164", start: F(336), end: F(398), ...stage(164, "street", "crowd", 4.6, 0, 1, []) },
  // In Lotveria, one viewer had seen quite enough.
  { id: "S165", start: F(398), end: F(491), ...stage(165, "news", "back", 4.8, 0, 1.32, []) },
  // Here was the man Victor held responsible for his scars,
  { id: "S166", start: F(491), end: F(585), ...stage(166, "throne", "king", 2.56, 0, 1.7, []) },
  // accepting the thanks of a grateful planet.
  { id: "S167", start: F(585), end: F(655), ...stage(167, "street", "R+", 2.67, 0, 1.21, []) },
  // Doom would show everyone which of them was superior.
  { id: "S168", start: F(655), end: F(735), ...stage(168, "throne", "king", 4.6, 0, 1.35, []) },
  // Then he'd take over the planet
  { id: "S169", start: F(735), end: F(788), ...stage(169, "orbit", "-", 5.35, 0, 1, ["globe"]) },
  // for its own good.
  { id: "S170", start: F(788), end: F(822), ...stage(170, "throne", "king", 3.4, 0, 1.52, []) },
  // His opening move was to invent time travel,
  { id: "S171", start: F(822), end: F(900), ...stage(171, "time", "D!", 5.82, 0, 1.5, []) },
  // send three members of the team back centuries,
  { id: "S172", start: F(900), end: F(973), ...stage(172, "time", "trio", 5.3, 0, 1.21, ["flash"]) },
  // and have them fetch Blackbeard's treasure.
  { id: "S173", start: F(973), end: F(1047), ...stage(173, "beach", "P!", 5.2, 0, 1.03, ["chest"]) },
  // He got the chest. Reed had taken the
  { id: "S174", start: F(1047), end: F(1103), ...stage(174, "beach", "D+", 4.04, 0, 1, ["chest"]) },
  // precaution of filling it with chains.
  { id: "S175", start: F(1103), end: F(1196), ...stage(175, "beach", "D?", 2.77, .18, .82, ["chest", "chains"]) },
  // Doom tried exchanging bodies with Richards.
  { id: "S176", start: F(1196), end: F(1265), ...stage(176, "lab", "RD", 4.15, 0, 1.02, ["flash"]) },
  // For a brief and deeply unpleasant interval,
  { id: "S177", start: F(1265), end: F(1334), ...stage(177, "lab", "XY", 3.77, 0, 1.13, []) },
  // Dr. Doom was Reed Richards.
  { id: "S178", start: F(1334), end: F(1399), ...stage(178, "street", "X!", 2.58, 0, 1.24, []) },
  // That wore off. Each new scheme
  { id: "S179", start: F(1399), end: F(1456), ...stage(179, "street", "RD", 4.21, 0, .99, ["flash"]) },
  // was more ingenious than the last.
  { id: "S180", start: F(1456), end: F(1507), ...stage(180, "time", "D+", 3.71, 0, 1.05, []) },
  // Reed found a way around every one of them.
  { id: "S181", start: F(1507), end: F(1582), ...stage(181, "lab", "R+", 3.13, 0, 1.2, []) },
  // Victor reviewed his work.
  { id: "S182", start: F(1582), end: F(1628), ...stage(182, "throne", "king", 5.55, 0, 1.47, []) },
  // The plans, obviously, were flawless.
  { id: "S183", start: F(1628), end: F(1689), ...stage(183, "time", "D+", 3.58, 0, 1.33, []) },
  // What he lacked was power.
  { id: "S184", start: F(1689), end: F(1742), ...stage(184, "throne", "king", 2.67, 0, 1.7, []) },
  // and one afternoon an almost unlimited supply of
  { id: "S185", start: F(1742), end: F(1806), ...stage(185, "throne", "king", 4, 0, 1.4, []) },
  // it when sailing by on a surfboard.
  { id: "S186", start: F(1806), end: F(1878), ...stage(186, "orbit", "S=", 5.2, 0, .89, ["board", "sat"]) },
  // Its owner was known as the Silver Surfer.
  { id: "S187", start: F(1878), end: F(1949), ...stage(187, "orbit", "S=", 3.22, 0, 1.15, ["board", "label"]) },
  // He'd crossed the universe on that board,
  { id: "S188", start: F(1949), end: F(2016), ...stage(188, "orbit", "S=", 5.31, 0, .89, ["board", "sat"]) },
  // his skin gleaming like a mirror.
  { id: "S189", start: F(2016), end: F(2079), ...stage(189, "orbit", "S=", 2.52, 0, 1.29, ["board"]) },
  // With the power cosmic, he could
  { id: "S190", start: F(2079), end: F(2116), ...stage(190, "orbit", "S=", 4.2, 0, 1, ["board", "sat"]) },
  // ship entire worlds out of orbit.
  { id: "S191", start: F(2116), end: F(2195), ...stage(191, "orbit", "S=", 5.75, 0, 1.09, ["board", "sat", "move"]) },
  // These days, he had trouble getting off just
  { id: "S192", start: F(2195), end: F(2253), ...stage(192, "orbit", "S=", 4.52, 0, .87, ["board", "earth"]) },
  // one of them. Earth.
  { id: "S193", start: F(2253), end: F(2310), ...stage(193, "orbit", "-", 5.19, 0, 1, ["globe"]) },
  // The surfer had once served Galactus,
  { id: "S194", start: F(2310), end: F(2369), ...stage(194, "orbit", "S=", 6.44, 0, 1.42, ["giant", "board"]) },
  // a being who fed on planets.
  { id: "S195", start: F(2369), end: F(2430), ...stage(195, "orbit", "-", 5.51, 0, 1.41, ["giant"]) },
  // When Earth came up on the menu,
  { id: "S196", start: F(2430), end: F(2475), ...stage(196, "orbit", "-", 6, 0, 1.02, ["globe"]) },
  // the surfer defied him and saved it.
  { id: "S197", start: F(2475), end: F(2539), ...stage(197, "orbit", "S=", 4.84, 0, 1.11, ["board", "giant"]) },
  // Galactus left him here, inside an invisible barrier
  { id: "S198", start: F(2539), end: F(2634), ...stage(198, "orbit", "-", 5.33, 0, 1.02, ["globe", "shell"]) },
  // that would never let the power cosmic through.
  { id: "S199", start: F(2634), end: F(2719), ...stage(199, "orbit", "S=", 5.3, 0, 1.12, ["board", "earth", "net"]) },
  // After so long alone, the surfer welcomed
  { id: "S200", start: F(2719), end: F(2788), ...stage(200, "snow", "S-", 4.84, 0, .91, []) },
  // an invitation to the castle.
  { id: "S201", start: F(2788), end: F(2843), ...stage(201, "castle", "SD", 4.93, 0, 1, []) },
  // Victor gave him a personal tour of the laboratory,
  { id: "S202", start: F(2843), end: F(2914), ...stage(202, "hall", "host", 5.4, 0, 1.18, []) },
  // spoke warmly of world peace,
  { id: "S203", start: F(2914), end: F(2964), ...stage(203, "hall", "D+", 2.98, -1.17, 1.22, []) },
  // and offered him a seat.
  { id: "S204", start: F(2964), end: F(3008), ...stage(204, "hall", "host", 4.44, .04, 1.13, []) },
  // Once his guest was comfortable,
  { id: "S205", start: F(3008), end: F(3056), ...stage(205, "hall", "guest", 3.67, .98, .99, []) },
  // Victor threw a switch.
  { id: "S206", start: F(3056), end: F(3104), ...stage(206, "hall", "seat", 4.51, 0, 1.13, []) },
  // The machine emptied the surfer of every
  { id: "S207", start: F(3104), end: F(3165), ...stage(207, "hall", "seat", 5.37, .4, 1.32, ["active", "flash"]) },
  // last trace of cosmic energy
  { id: "S208", start: F(3165), end: F(3226), ...stage(208, "hall", "guest", 2.79, 1, 1.13, ["active"]) },
  // and poured it into doom.
  { id: "S209", start: F(3226), end: F(3277), ...stage(209, "hall", "drain", 4.04, 0, 1.05, ["active"]) },
  // Victor could now rearrange the solar system.
  { id: "S210", start: F(3277), end: F(3352), ...stage(210, "hall", "C+", 2.91, -1.17, 1.22, ["taken"]) },
  // Before leaving the laboratory, he
  { id: "S211", start: F(3352), end: F(3395), ...stage(211, "hall", "prize", 5.92, .49, 1.24, []) },
  // helped himself to the board as well.
  { id: "S212", start: F(3395), end: F(3472), ...stage(212, "cloud", "C=", 4.21, 0, .83, ["board"]) },
  // The Fantastic Four saw him coming.
  { id: "S213", start: F(3472), end: F(3534), ...stage(213, "roof", "fight", 5.9, 0, 1.17, ["board"]) },
  // It made very little difference. Their
  { id: "S214", start: F(3534), end: F(3581), ...stage(214, "roof", "fight", 5.16, 0, 1.17, ["board", "shield", "blast"]) },
  // combined efforts scarcely disturbed his cape.
  { id: "S215", start: F(3581), end: F(3648), ...stage(215, "roof", "C=", 3.54, 1.35, 1.49, ["board", "shield", "damage"]) },
  // At long last, Victor had beaten Reed Richards,
  { id: "S216", start: F(3648), end: F(3739), ...stage(216, "roof", "defeat", 5.8, 0, 1.1, ["board", "damage"]) },
  // and now he faced a rather delicate question.
  { id: "S217", start: F(3739), end: F(3815), ...stage(217, "roof", "C=", 2.6, 1.35, 1.78, ["board", "damage"]) },
  // Who would appreciate his victory if he killed the audience?
  { id: "S218", start: F(3815), end: F(3902), ...stage(218, "roof", "defeat", 5.38, -.07, 1.12, ["board", "damage"]) },
  // He spared them and settled in to savor the moment.
  { id: "S219", start: F(3902), end: F(3991), ...stage(219, "roof", "R-", 2.61, 0, 1.21, ["damage"]) },
  // Unfortunately, the longer Victor spent enjoying it,
  { id: "S220", start: F(3991), end: F(4068), ...stage(220, "roof", "C=", 4.3, 1.35, 1.31, ["board", "damage"]) },
  // the longer Reed had to think.
  { id: "S221", start: F(4068), end: F(4127), ...stage(221, "lab", "R?", 2.65, 0, 1.21, []) },
  // Matching Doom's strength was impossible, so
  { id: "S222", start: F(4127), end: F(4190), ...stage(222, "lab", "SR", 3.78, 0, 1.11, []) },
  // Reed went to his workbench and built
  { id: "S223", start: F(4190), end: F(4240), ...stage(223, "lab", "maker", 4.33, 0, 1.04, ["drone"]) },
  // a very small flying probe.
  { id: "S224", start: F(4240), end: F(4299), ...stage(224, "lab", "maker", 2.82, .68, 1.19, ["drone", "launch"]) },
  // It skimmed past Doom and shot Skyward,
  { id: "S225", start: F(4299), end: F(4376), ...stage(225, "cloud", "C=", 5.29, 0, 1.13, ["probe", "board"]) },
  // siphoning off a fraction of his new power.
  { id: "S226", start: F(4376), end: F(4456), ...stage(226, "cloud", "C=", 4.32, 0, .99, ["probe", "board", "trail"]) },
  // He could easily have managed without it.
  { id: "S227", start: F(4456), end: F(4518), ...stage(227, "cloud", "-", 3, 0, 1, ["probe", "solo"]) },
  // He wanted it back. Victor
  { id: "S228", start: F(4518), end: F(4576), ...stage(228, "cloud", "C=", 2.81, -.78, 1.21, ["board"]) },
  // tore after the little machine, threw the clouds
  { id: "S229", start: F(4576), end: F(4642), ...stage(229, "cloud", "C=", 5.72, 0, 1.18, ["board", "probe", "fast"]) },
  // out of the atmosphere and straight into the
  { id: "S230", start: F(4642), end: F(4705), ...stage(230, "orbit", "C=", 5.6, 0, 1.09, ["board", "probe", "earth", "net"]) },
  // barrier. Galactus had designed it
  { id: "S231", start: F(4705), end: F(4771), ...stage(231, "orbit", "C=", 4.46, 0, 1.18, ["board", "earth", "net", "hit", "flash"]) },
  // to recognize the power.
  { id: "S232", start: F(4771), end: F(4826), ...stage(232, "orbit", "-", 5.06, 0, .97, ["globe", "shell"]) },
  // Whoever happened to be wearing it was beside the point.
  { id: "S233", start: F(4826), end: F(4910), ...stage(233, "orbit", "S=", 4.85, 0, 1.16, ["earth", "net", "board"]) },
  // In all his preparations, Victor had neglected to wonder
  { id: "S234", start: F(4910), end: F(5004), ...stage(234, "orbit", "C=", 4.36, 0, 1.16, ["earth", "net", "board"]) },
  // what kept a man who could move planets
  { id: "S235", start: F(5004), end: F(5064), ...stage(235, "orbit", "-", 5.53, 0, .95, ["globe", "shell"]) },
  // from leaving this one.
  { id: "S236", start: F(5064), end: F(5113), ...stage(236, "orbit", "C=", 3.93, 0, 1.2, ["earth", "net", "board"]) },
  // The barrier stripped him clean.
  { id: "S237", start: F(5113), end: F(5175), ...stage(237, "orbit", "loss", 4.71, 0, 1.05, ["earth", "net", "board", "flash"]) },
  // A man in a heavy suit of
  { id: "S238", start: F(5175), end: F(5216), ...stage(238, "cloud", "fall", 4.98, 0, 1, ["fall"]) },
  // armor fell to Earth.
  { id: "S239", start: F(5216), end: F(5268), ...stage(239, "cloud", "fall", 6.19, 0, 1, ["fall", "fast"]) },
  // The power cosmic found its way back to the surfer.
  { id: "S240", start: F(5268), end: F(5359), ...stage(240, "hall", "restored", 4.72, .72, 1.25, ["active"]) },
  // Empty-handed, Doom returned to his
  { id: "S241", start: F(5359), end: F(5412), ...stage(241, "castle", "D-", 5.12, 0, 1.09, []) },
  // throne and gave the matter considerable thought.
  { id: "S242", start: F(5412), end: F(5500), ...stage(242, "throne", "king", 4.36, 0, 1.47, []) },
  // Reed Richards was responsible
  { id: "S243", start: F(5500), end: F(5576), ...stage(243, "street", "R+", 2.71, 0, 1.23, []) },
  // for once it was true.
  { id: "S244", start: F(5576), end: F(5640), ...stage(244, "roof", "maker", 4.06, 0, 1.06, ["drone"]) },
];
