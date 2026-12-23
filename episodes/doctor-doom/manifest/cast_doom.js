// Parametric character cast definitions for Episode 1: Doctor Doom (Phase 1 Vertical Slice)
// Every color is calibrated directly against the 1080p reference frames.

export const DOOM_CAST = {
  doctor_doom: {
    height: 1.78,
    hasMask: true,
    scarred: true, // Revealed underneath whenever maskAlpha < 1 (S14 -> S15!)
    skinColor: "#CE9B7E",
    eyeColor: "#5B3522",
    browColor: "#231917",
    hood: { color: "#368E42", innerShadow: "#0E1C0D" },
    cape: {
      color: "#368E42",
      backColor: "#1A371E",
      frontDrapes: true,
      clasps: true,
      claspColor: "#DCB84A",
    },
    torsoColor: "#40A14E",
    scallopedHem: true,
    beltColor: "#8A542F",
    buckleColor: "#E0BA45",
    sleeveColor: "#B9C3CC",
    gloveColor: "#BCC6CF",
    pantsColor: "#B9C3CC",
    armorLegs: true,
    bootColor: "#9BA3AD",
  },

  doom_vitrine: {
    height: 1.92,
    emissiveLift: 0.32,
  },

  doom_cloak_stand: {
    height: 2.35,
    emissiveLift: 0.28,
  },

  king_generic: {
    height: 1.72,
    skinColor: "#E4A882",
    eyeColor: "#588CB4",
    hair: { style: "short", color: "#543D2C" },
    beard: { style: "full", color: "#543D2C" },
    crown: "#E2B63A",
    furCollar: "#F2E9D5",
    cape: { color: "#9C1726", backColor: "#6B0F1A", frontDrapes: false, clasps: false },
    torsoColor: "#B61E2E",
    sleeveColor: "#B61E2E",
    royalButtons: true,
    pantsColor: "#262324",
    bootColor: "#1D1B1C",
  },

  sue_queen: {
    height: 1.64,
    skinColor: "#EBB696",
    eyeColor: "#5D92BE",
    browColor: "#B49044",
    hair: { style: "long_parted", color: "#E6C762", backLength: 1.15 },
    crown: "#DFB43E",
    cape: { color: "#DFDCD0", backColor: "#C5C2B6", frontDrapes: true, clasps: false },
    torsoColor: "#EDEBE2",
    sleeveColor: "#EDEBE2",
    skirtColor: "#E4E1D6",
    skirtTrim: "#D8B447",
    beltColor: "#D8B447",
    bootColor: "#B7BDC6",
  },

  young_victor: {
    height: 1.12,
    isChild: true,
    skinColor: "#CA9979",
    eyeColor: "#563320",
    browColor: "#1E1413",
    hair: { style: "spiky_victor", color: "#1F1514" },
    torsoColor: "#E7DFC5",
    vestColor: "#8A332A",
    sleeveColor: "#E7DFC5",
    pantsColor: "#75604A",
    bootColor: "#463628",
  },

  werner: {
    height: 1.72,
    skinColor: "#E59D6D",
    eyeColor: "#5B3522",
    browColor: "#4A3C35",
    hair: { style: "bald_sides", color: "#A2968C" },
    beard: { style: "full", color: "#9E8D7C" },
    torsoColor: "#E8D4AE",
    sleeveColor: "#E8D4AE",
    apronColor: "#8B9F63",
    pantsColor: "#6B5747",
    bootColor: "#47372B",
  },

  cynthia: {
    height: 1.62,
    skinColor: "#E59C6F",
    eyeColor: "#5B3522",
    browColor: "#261B17",
    hair: { style: "long_parted", color: "#2D1E18", backLength: 1.55 },
    headscarf: "#CFA038",
    earrings: true,
    torsoColor: "#F0E2BE",
    sleeveColor: "#F0E2BE",
    skirtColor: "#4B7C57",
    bootColor: "#4E3A2C",
  },

  the_baron: {
    height: 1.72,
    skinColor: "#E3A682",
    eyeColor: "#5E3B25",
    browColor: "#3D2B22",
    hair: { style: "bald_sides", color: "#8C8279" },
    beard: { style: "goatee", color: "#5E544D" },
    furCollar: "#E4D3B2",
    cape: { color: "#4D3729", backColor: "#38261B", frontDrapes: false, clasps: false },
    torsoColor: "#8F1E30",
    sleeveColor: "#8F1E30",
    gloveColor: "#413328",
    royalButtons: true,
    pantsColor: "#292425",
    bootColor: "#1D191A",
  },

  guard_latveria: {
    height: 1.68,
    skinColor: "#DFAA86",
    eyeColor: "#583A26",
    browColor: "#3A2B24",
    helmet: "#989FA9",
    torsoColor: "#82202E",
    sleeveColor: "#A6ADB6",
    gloveColor: "#47382D",
    chestDiamond: "#DFB848",
    beltColor: "#463122",
    buckleColor: "#DFB848",
    pantsColor: "#332E32",
    bootColor: "#221E20",
  },

  villager_man: {
    height: 1.66,
    skinColor: "#DFAA84",
    eyeColor: "#4E3524",
    hair: { style: "short", color: "#2D211C" },
    beard: { style: "mustache", color: "#2D211C" },
    torsoColor: "#EFE6D2",
    vestColor: "#633D75",
    sleeveColor: "#EFE6D2",
    pantsColor: "#5E6254",
    bootColor: "#423329",
  },

  villager_woman_scarf: {
    height: 1.58,
    skinColor: "#E3AC88",
    eyeColor: "#5A3824",
    hair: { style: "long_parted", color: "#38251C", backLength: 0.95 },
    headscarf: "#3B5E94",
    torsoColor: "#EFE4CC",
    sleeveColor: "#EFE4CC",
    skirtColor: "#8E312E",
    skirtTrim: "#DFB84A",
    bootColor: "#433126",
  },

  villager_girl: {
    height: 1.08,
    isChild: true,
    skinColor: "#E4AF8A",
    eyeColor: "#563422",
    hair: { style: "ponytail", color: "#4D3224" },
    torsoColor: "#EFE8D6",
    vestColor: "#9E3530",
    sleeveColor: "#EFE8D6",
    skirtColor: "#3E7B58",
    bootColor: "#3B2B22",
  },

  villager_elder: {
    height: 1.60,
    skinColor: "#DCA47E",
    eyeColor: "#5A3D29",
    hair: { style: "bald_sides", color: "#B8B2AA" },
    beard: { style: "full", color: "#B5AFA6" },
    torsoColor: "#756750",
    sleeveColor: "#756750",
    beltColor: "#4A3B2A",
    buckleColor: "#D8B34A",
    pantsColor: "#4F463D",
    bootColor: "#3A312A",
  },

  villager_curly: {
    height: 1.62,
    skinColor: "#DFA682",
    eyeColor: "#4A3122",
    hair: { style: "curly", color: "#221A18" },
    torsoColor: "#39619E",
    sleeveColor: "#39619E",
    beltColor: "#4B3726",
    buckleColor: "#DFB848",
    pantsColor: "#473D35",
    bootColor: "#332A24",
  },

  // --- PHASE 2 ADDITIONAL CAST (Ch02 Origins S27..S69) ---
  cynthia_shawl: {
    height: 1.62,
    skinColor: "#E59C6F",
    eyeColor: "#5B3522",
    browColor: "#261B17",
    hair: { style: "long_parted", color: "#2D1E18", backLength: 1.55 },
    headscarf: "#D6A538",
    earrings: true,
    shawlColor: "#A6282E",
    torsoColor: "#F0E2BE",
    sleeveColor: "#F0E2BE",
    skirtColor: "#4B7C57",
    skirtTrim: "#D9B24A",
    bootColor: "#4E3A2C",
  },

  villager_bandaged: {
    height: 1.64,
    skinColor: "#DFAA84",
    eyeColor: "#4E3524",
    beard: { style: "mustache", color: "#54473D" },
    headBandage: true,
    torsoColor: "#CFC6B4",
    sleeveColor: "#CFC6B4",
    beltColor: "#5A4634",
    pantsColor: "#4D4842",
    bootColor: "#332B24",
  },

  werner_cloak: {
    height: 1.72,
    skinColor: "#E59D6D",
    eyeColor: "#5B3522",
    browColor: "#4A3C35",
    hair: { style: "bald_sides", color: "#A2968C" },
    beard: { style: "full", color: "#9E8D7C" },
    cloakWrap: "#7C5A3E",
    torsoColor: "#E8D4AE",
    sleeveColor: "#7C5A3E",
    pantsColor: "#6B5747",
    bootColor: "#47372B",
  },

  werner_frozen: {
    height: 1.72,
    skinColor: "#B7C6D4", // Cold pale frostbitten tint (S50!)
    eyeColor: "#4F5E6E",
    browColor: "#6E7B88",
    hair: { style: "bald_sides", color: "#B8C2CC" },
    beard: { style: "full", color: "#A8B4C0" },
    torsoColor: "#D6DCE0",
    sleeveColor: "#D6DCE0",
    apronColor: "#7A9468",
    pantsColor: "#5E6268",
    bootColor: "#3C4048",
  },

  young_victor_cloak: {
    height: 1.18,
    isChild: true,
    skinColor: "#CA9979",
    eyeColor: "#563320",
    browColor: "#1E1413",
    hair: { style: "spiky_victor", color: "#1F1514" },
    cloakWrap: "#74543B", // Oversized brown father's cloak (S50-S54!)
    torsoColor: "#74543B",
    sleeveColor: "#74543B",
    pantsColor: "#58483A",
    bootColor: "#382C22",
  },

  teen_victor: {
    height: 1.48,
    skinColor: "#CE9B7E",
    eyeColor: "#563320",
    browColor: "#1E1413",
    hair: { style: "spiky_victor", color: "#1F1514" },
    torsoColor: "#EAE2CC",
    vestColor: "#8E332B",
    sleeveColor: "#EAE2CC",
    pantsColor: "#4B443E",
    bootColor: "#2C2420",
  },

  sailor_cap: {
    height: 1.66,
    skinColor: "#C98D68",
    eyeColor: "#4A3122",
    beard: { style: "full", color: "#362B28" },
    redCap: "#9A222E",
    torsoColor: "#3B5775",
    sleeveColor: "#3B5775",
    pantsColor: "#2C3542",
    bootColor: "#211E20",
  },

  sailor_beard: {
    height: 1.68,
    skinColor: "#E4AA85",
    eyeColor: "#527B9E",
    hair: { style: "short", color: "#7D4728" },
    beard: { style: "full", color: "#7D4728" },
    torsoColor: "#E8E2D2",
    vestColor: "#3A5476",
    sleeveColor: "#E8E2D2",
    pantsColor: "#3A3F48",
    bootColor: "#282422",
  },

  university_dean: {
    height: 1.72,
    skinColor: "#E8B494",
    eyeColor: "#485E70",
    browColor: "#7A7470",
    hair: { style: "bald_sides", color: "#C4C0BA" },
    glasses: true,
    torsoColor: "#6B503B",
    sleeveColor: "#6B503B",
    tieColor: "#8C222A",
    pantsColor: "#4D3B2C",
    bootColor: "#2E241E",
  },

  valeria: {
    height: 1.46,
    skinColor: "#E5AA84",
    eyeColor: "#5E3C26",
    browColor: "#6B3820",
    hair: { style: "ponytail", color: "#8C4222", backLength: 1.05 },
    torsoColor: "#F2E9D6",
    vestColor: "#B38E5A",
    sleeveColor: "#F2E9D6",
    skirtColor: "#426391",
    bootColor: "#4A3528",
  },

  // --- PHASE 3: EMPIRE STATE UNIVERSITY, REED & THE MACHINE ---
  college_victor: {
    height: 1.70,
    skinColor: "#CE9979",
    eyeColor: "#583422",
    browColor: "#1F1514",
    hair: { style: "spiky_victor", color: "#1F1514" },
    torsoColor: "#42464B",
    jacketColor: "#466447",
    sleeveColor: "#466447",
    pantsColor: "#323438",
    bootColor: "#221F1E",
  },

  reed_richards: {
    height: 1.74,
    skinColor: "#EAB794",
    eyeColor: "#486E92",
    browColor: "#4A3222",
    hair: { style: "short", color: "#523827" },
    torsoColor: "#F4F2EC",
    collarColor: "#FAF9F5",
    tieColor: "#2E62A8",
    sleeveColor: "#F4F2EC",
    pantsColor: "#4A525E",
    bootColor: "#2A2624",
  },

  reed_labcoat: {
    height: 1.74,
    skinColor: "#EAB794",
    eyeColor: "#486E92",
    browColor: "#4A3222",
    hair: { style: "short", color: "#523827" },
    labCoat: true,
    torsoColor: "#E8EFF5",
    collarColor: "#FAF9F5",
    tieColor: "#2E62A8",
    sleeveColor: "#F2F4F7",
    pantsColor: "#3D444E",
    bootColor: "#25262B",
  },

  bandaged_victor: {
    height: 1.70,
    mummyBandage: true,
    skinColor: "#CE9979",
    eyeColor: "#583422",
    browColor: "#1F1514",
    torsoColor: "#42464B",
    jacketColor: "#466447",
    sleeveColor: "#466447",
    pantsColor: "#323438",
    bootColor: "#221F1E",
  },

  bandaged_victor_cloaked: {
    height: 1.70,
    mummyBandage: true,
    skinColor: "#CE9979",
    eyeColor: "#583422",
    browColor: "#1F1514",
    cloakWrap: "#5E432C",
    torsoColor: "#42464B",
    sleeveColor: "#5E432C",
    pantsColor: "#323438",
    bootColor: "#221F1E",
  },

  scarred_victor: {
    height: 1.70,
    scarred: true,
    scarStyle: "thin",
    skinColor: "#CE9979",
    eyeColor: "#583422",
    browColor: "#1F1514",
    hair: { style: "spiky_victor", color: "#1F1514" },
    torsoColor: "#42464B",
    jacketColor: "#466447",
    sleeveColor: "#466447",
    pantsColor: "#323438",
    bootColor: "#221F1E",
  },

  scarred_victor_ruined: {
    height: 1.70,
    scarred: true,
    scarStyle: "ruined",
    skinColor: "#CE9979",
    eyeColor: "#583422",
    browColor: "#1F1514",
    hair: { style: "spiky_victor", color: "#1F1514" },
    torsoColor: "#42464B",
    jacketColor: "#466447",
    sleeveColor: "#466447",
    pantsColor: "#323438",
    bootColor: "#221F1E",
  },

  hospital_nurse: {
    height: 1.62,
    skinColor: "#EBB796",
    eyeColor: "#4D6F8A",
    browColor: "#6B4229",
    hair: { style: "ponytail", color: "#854D2E", backLength: 0.72 },
    nurseCap: true,
    torsoColor: "#EFF4F8",
    sleeveColor: "#EFF4F8",
    skirtColor: "#DDE6EF",
    bootColor: "#C7CFD8",
  },

  prof_physics: {
    height: 1.72,
    skinColor: "#E5B190",
    eyeColor: "#495B6B",
    browColor: "#B2AEA8",
    hair: { style: "bald_sides", color: "#BEB9B2" },
    beard: { style: "mustache", color: "#BEB9B2" },
    glasses: true,
    labCoat: true,
    torsoColor: "#DCE3EB",
    tieColor: "#7E2B2E",
    sleeveColor: "#EEF2F6",
    pantsColor: "#42464E",
    bootColor: "#262424",
  },

  college_girl: {
    height: 1.60,
    skinColor: "#EAB796",
    eyeColor: "#587B4C",
    browColor: "#754322",
    hair: { style: "long_parted", color: "#965629", backLength: 1.05 },
    torsoColor: "#F2EAE0",
    vestColor: "#B85B6C",
    sleeveColor: "#F2EAE0",
    skirtColor: "#3B4A66",
    bootColor: "#4A362C",
  },

  college_boy: {
    height: 1.68,
    skinColor: "#D89E78",
    eyeColor: "#423328",
    browColor: "#2D211B",
    hair: { style: "curly", color: "#36271F" },
    torsoColor: "#8C3D34",
    vestColor: "#C8AC7D",
    sleeveColor: "#8C3D34",
    pantsColor: "#3D4652",
    bootColor: "#292624",
  },

  mephisto_demon: {
    height: 1.82,
    skinColor: "#B82222",
    eyeColor: "#FFCF40",
    browColor: "#2A0606",
    hair: { style: "spiky_victor", color: "#3A0909" },
    beard: { style: "goatee", color: "#3A0909" },
    cape: { color: "#4D090E", backColor: "#290407", frontDrapes: true, clasps: false },
    torsoColor: "#6B1117",
    sleeveColor: "#8E1A1A",
    pantsColor: "#2E080A",
    bootColor: "#1A0506",
  },

  // --- PHASE 4: TIBETAN MONASTERY, FORGED IRON MASK, KING OF LATVERIA & DOOMBOTS ---
  bandaged_victor_travel: {
    height: 1.70,
    mummyBandage: true,
    skinColor: "#CE9979",
    eyeColor: "#583422",
    browColor: "#1F1514",
    cloakWrap: "#5E4632",
    torsoColor: "#4D3928",
    sleeveColor: "#5E4632",
    pantsColor: "#323438",
    bootColor: "#221F1E",
  },

  bandaged_victor_monk: {
    height: 1.70,
    mummyBandage: true,
    skinColor: "#CE9979",
    eyeColor: "#583422",
    browColor: "#1F1514",
    torsoColor: "#7A1E24",
    monkSash: "#D87D2A",
    sleeveColor: "#7A1E24",
    skirtColor: "#5E151A",
    bootColor: "#3D2A1E",
  },

  bandaged_victor_armored: {
    height: 1.76,
    mummyBandage: true,
    skinColor: "#CE9979",
    eyeColor: "#583422",
    browColor: "#1F1514",
    torsoColor: "#40A14E",
    scallopedHem: true,
    beltColor: "#8A542F",
    buckleColor: "#E0BA45",
    sleeveColor: "#B9C3CC",
    gloveColor: "#BCC6CF",
    pantsColor: "#B9C3CC",
    armorLegs: true,
    bootColor: "#9BA3AD",
  },

  monk_elder: {
    height: 1.66,
    skinColor: "#DFAA84",
    eyeColor: "#4B3526",
    browColor: "#CFCBC2",
    hair: { style: "bald_sides", color: "#CFCBC2" },
    beard: { style: "full", color: "#CFCBC2" },
    torsoColor: "#8E2128",
    monkSash: "#D87D2A",
    sleeveColor: "#8E2128",
    skirtColor: "#6B1B20",
    bootColor: "#463122",
  },

  monk_young: {
    height: 1.62,
    skinColor: "#DFAA84",
    eyeColor: "#422E20",
    browColor: "#2C1E16",
    hair: null,
    torsoColor: "#E28A32",
    monkSash: "#842228",
    sleeveColor: "#E28A32",
    skirtColor: "#751E24",
    bootColor: "#422F22",
  },

  monk_smith: {
    height: 1.70,
    skinColor: "#CE946D",
    eyeColor: "#3A281E",
    browColor: "#241914",
    hair: { style: "short", color: "#2D211C" },
    beard: { style: "mustache", color: "#2D211C" },
    torsoColor: "#D87D2A",
    sleeveColor: "#D87D2A",
    apronColor: "#5C3D28",
    monkSash: "#7A1E24",
    pantsColor: "#5E181E",
    bootColor: "#3A281D",
  },

  doctor_doom_crowned: {
    height: 1.78,
    hasMask: true,
    scarred: true,
    crown: "#ECC03B",
    skinColor: "#CE9B7E",
    eyeColor: "#5B3522",
    browColor: "#231917",
    hood: { color: "#368E42", innerShadow: "#0E1C0D" },
    cape: {
      color: "#368E42",
      backColor: "#1A371E",
      frontDrapes: true,
      clasps: true,
      claspColor: "#DCB84A",
    },
    torsoColor: "#40A14E",
    scallopedHem: true,
    beltColor: "#8A542F",
    buckleColor: "#E0BA45",
    sleeveColor: "#B9C3CC",
    gloveColor: "#BCC6CF",
    pantsColor: "#B9C3CC",
    armorLegs: true,
    bootColor: "#9BA3AD",
  },

  doombot: {
    height: 1.78,
    hasMask: true,
    skinColor: "#B2BCC8",
    eyeColor: "#3F7850",
    browColor: "#231917",
    hood: { color: "#368E42", innerShadow: "#0E1C0D" },
    cape: {
      color: "#368E42",
      backColor: "#1A371E",
      frontDrapes: true,
      clasps: true,
      claspColor: "#DCB84A",
    },
    torsoColor: "#40A14E",
    scallopedHem: true,
    beltColor: "#8A542F",
    buckleColor: "#E0BA45",
    sleeveColor: "#AEB9C6",
    gloveColor: "#AEB9C6",
    pantsColor: "#AEB9C6",
    armorLegs: true,
    bootColor: "#8E98A4",
  },

  doombot_damaged: {
    height: 1.78,
    hasMask: true,
    robotDamaged: true,
    skinColor: "#9AA4B0",
    eyeColor: "#FFCF40",
    browColor: "#231917",
    hood: { color: "#2D7637", innerShadow: "#0E1C0D" },
    cape: {
      color: "#2D7637",
      backColor: "#162C19",
      frontDrapes: true,
      clasps: true,
      claspColor: "#C8A642",
    },
    torsoColor: "#358540",
    scallopedHem: true,
    beltColor: "#78492A",
    buckleColor: "#C8A642",
    sleeveColor: "#96A0AC",
    gloveColor: "#96A0AC",
    pantsColor: "#96A0AC",
    armorLegs: true,
    bootColor: "#7B848E",
  },
};

// Chapter 5. Materials are painted beneath the eye and mouth layers.
function plates(c,x,y,w,h){
  c.save(); c.translate(x,y);
  for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
    const a=66*i+32*(j&1),b=j*60;
    if(Math.abs(a)>w*.6||Math.abs(b)>h*.6)continue;
    c.fillStyle=['#EF822D','#DB6223','#FF9942','#EF7425'][Math.abs(i*5+j*7)%4];
    c.beginPath();c.moveTo(a-29,b-18);c.lineTo(a+10,b-34);c.lineTo(a+30,b-14);c.lineTo(a+29,b+24);c.lineTo(a-12,b+34);c.lineTo(a-31,b+19);c.fill();
    c.strokeStyle='#ffb761';c.lineWidth=4;c.beginPath();c.moveTo(a-26,b-16);c.lineTo(a+10,b-31);c.stroke();
  } c.restore();
}
function stone(c,x,y,w,h){c.save();c.beginPath();c.ellipse(x,y,w*.492,h*.50,0,0,7);c.clip();plates(c,x,y,w,h);c.restore()}
function chrome(c,x,y,w,h){
  c.save();c.beginPath();c.ellipse(x,y,w*.49,h*.5,0,0,7);c.clip();
  const g=c.createLinearGradient(x-w*.5,y-h*.35,x+w*.5,y+h*.3);
  ['#526786','#e6fbff','#94abc4','#637b9a','#f4ffff','#879cb9','#354767'].forEach((v,i)=>g.addColorStop(i/6,v));
  c.fillStyle=g;c.fillRect(x-w,y-h,w*2,h*2);c.fillStyle='#ffffffba';c.beginPath();c.ellipse(x-w*.24,y-h*.33,55,14,-.65,0,7);c.fill();c.restore();
}
function aura(fire){return (c,x,y,s)=>{
  c.save();const t=s.cue||0; const g=c.createRadialGradient(x,y+194,116,x,y+194,490);
  g.addColorStop(0,fire?'#ffda37':'#ffffff');g.addColorStop(.55,fire?'#ff7410cb':'#63ecffba');g.addColorStop(1,'#69ffff00');c.fillStyle=g;c.fillRect(0,0,1024,1140);
  for(let i=0;i<23;i++){
    const a=i*2.4+t*.35,dx=x+Math.sin(a)*(fire?205:305),dy=y+270+Math.cos(a)*475;
    c.fillStyle=fire?'#ffba14':'#ceffff';c.beginPath();c.arc(dx,dy,5+4*Math.sin(t*9+i),0,7);c.fill();
  }
  if(fire) for(let i=-4;i<=4;i++){
    const a=x+i*44,b=y-115+6*i*i;
    c.fillStyle='#ff5817'; c.beginPath();c.moveTo(a-57,b+85);c.quadraticCurveTo(a-52,b-40,a+22*Math.sin(t*7+i),b-137-55*Math.sin(i+t*9));c.quadraticCurveTo(a+10,b-40,a+55,b+86);c.fill();
  } c.restore();
}}
const uniform={height:1.78,skinColor:'#EDB98D',eyeColor:'#315b8d',browColor:'#483228',torsoColor:'#2861BA',pantsColor:'#2256AA',sleeveColor:'#306AC8',gloveColor:'#182944',bootColor:'#17263e',beltColor:'#152440',chestEmblem:'4'};
const scientist={...uniform,hair:DOOM_CAST.reed_richards.hair,drawHelmet(c,x,y){for(const s of [-1,1]){c.fillStyle='#dbe1e8';c.beginPath();c.ellipse(x+183*s,y-55,18,65,-s*.21,0,7);c.fill()}}};
Object.assign(DOOM_CAST,{
  reed_ff: {...scientist},
  sue_storm: {...uniform,height:1.71,hair:{style:'long_parted',color:'#F6C345',backLength:1.1}},
  johnny_storm: {...uniform,skinColor:'#ffb634',torsoColor:'#ff8022',sleeveColor:'#ff761a',pantsColor:'#ff9320',gloveColor:'#ffdc33',bootColor:'#ffb328',hair:{style:'short',color:'#ffe553'},drawAura:aura(true),emissiveLift:.42},
  ben_thing: {...uniform,height:2.03,chestEmblem:null,skinColor:'#ad451a',torsoColor:'#b84d1a',sleeveColor:'#da6221',gloveColor:'#f18432',bootColor:'#d8661f',drawComplexion:stone,drawChest(c,x,y){c.save();c.beginPath();c.roundRect(x-149,y+12,298,258,42);c.clip();plates(c,x,y+134,300,265);c.restore()}},
  silver_surfer: {height:1.86,skinColor:'#a1b6cc',eyeColor:'#28416c',browColor:'#47576a',torsoColor:'#abc0d6',pantsColor:'#99afcc',gloveColor:'#d2e8ff',bootColor:'#7e99bb',sleeveColor:'#e0f2ff',drawComplexion:chrome,drawChest(c,x,y){chrome(c,x,y+140,285,255)}},
  doom_cosmic: {...DOOM_CAST.doctor_doom,drawAura:aura(false),emissiveLift:.26},
  pirate_captain: {...DOOM_CAST.college_boy,beard:{style:'full',color:'#2d2423'},headscarf:'#b43328',vestColor:'#493034',sleeveColor:'#ffe5bc',drawHelmet(c,x,y){c.fillStyle='#292333';c.beginPath();c.moveTo(x-236,y-178);c.quadraticCurveTo(x,y-74,x+236,y-178);c.lineTo(x+180,y-72);c.lineTo(x-180,y-72);c.fill();c.fillStyle='#fff1bc';c.font='bold 62px serif';c.fillText('☠',x-28,y-89)}},
  reed_in_doom_body: {...DOOM_CAST.doctor_doom,eyeColor:scientist.eyeColor},
  doom_in_reed_body: {...scientist,eyeColor:'#663012',browColor:'#24150e'},
});

// Chapter 6. Derive the variants without changing any earlier costume.
function solarAura(c,x,y,s) {
  c.save();
  const g=c.createRadialGradient(x,y+200,90,x,y+200,500);
  g.addColorStop(0,'#fffad7');g.addColorStop(.53,'#ffda6799');g.addColorStop(1,'#ffc54300');
  c.fillStyle=g;c.fillRect(0,0,1024,1140);
  for(let i=0;i<21;i++){
    const t=s.cue||0,a=2.4*i+t*.22;
    c.fillStyle='#ffefad';c.fillRect(x+Math.sin(a)*300,y+265+Math.cos(a)*418,7,7);
  }
  c.restore();
}
function royalWhiskers(c,x,y,w,h){
  c.save();c.fillStyle='#352123';
  for(const s of [-1,1]){
    c.beginPath();c.ellipse(x+s*w*.082,y+h*.14,w*.101,h*.033,s*.19,0,7);c.fill();
  }
  c.restore();
}
const metalSuit=DOOM_CAST.doctor_doom;
const unmasked={...metalSuit,hasMask:false,scarred:false};
const heroSuit={...uniform,chestEmblem:null};
Object.assign(DOOM_CAST,{
  victor_college: {...DOOM_CAST.college_victor},
  latverian_man: {...DOOM_CAST.villager_man},
  latverian_woman: {...DOOM_CAST.villager_woman_scarf},
  prince_zorba: {...DOOM_CAST.king_generic,beard:null,monkSash:'#fff3de',browColor:'#281b1c',drawHelmet:royalWhiskers},
  mugger_latveria: {...DOOM_CAST.villager_man,hair:null,hood:{color:'#383247',innerShadow:'#241d33'},torsoColor:'#393a50',sleeveColor:'#49465c',drawHelmet(c,x,y,w,h){
    c.fillStyle='#312d47';c.beginPath();c.ellipse(x,y+h*.225,w*.37,h*.184,0,0,7);c.fill();
  }},
  mother_latveria: {...DOOM_CAST.villager_woman_scarf,headscarf:'#d9b987',torsoColor:'#7b8d45',skirtColor:'#677841',sleeveColor:'#c6cd92'},
  kristoff_child: {...DOOM_CAST.young_victor,height:1.18,isChild:true,hair:{style:'curly',color:'#f5c566'},eyeColor:'#456fa5',torsoColor:'#56a5d5',sleeveColor:'#82bce7',pantsColor:'#275b91'},
  kristoff_mini_doom: {...metalSuit,height:1.21,isChild:true},
  victor_scarred_hooded: {...unmasked,scarred:true},
  victor_healed_god: {...unmasked,drawAura:solarAura,emissiveLift:.17},
  doom_damaged_battle: {...metalSuit,torsoColor:'#486243',sleeveColor:'#736656',drawPostMask(c,x,y,w,h){
    c.save();c.strokeStyle='#3f3533';c.lineWidth=9;c.beginPath();c.moveTo(x-.22*w,y-.35*h);c.lineTo(x-.14*w,y-.24*h);c.lineTo(x-.18*w,y-.20*h);c.lineTo(x-.09*w,y-.11*h);c.stroke();c.restore();
  }},
  beyonder_light: {...heroSuit,height:1.92,skinColor:'#ffe8a1',browColor:'#c7943c',eyeColor:'#fffef5',torsoColor:'#ffe390',gloveColor:'#fff9cd',pantsColor:'#ffe7ac',sleeveColor:'#fff1b2',bootColor:'#ffe391',beltColor:'#f9cf65',drawAura:solarAura,emissiveLift:.38},
  cap_hero: {...heroSuit,chestEmblem:'star',helmet:'#244f91',gloveColor:'#ac343d',bootColor:'#ac343d',beltColor:'#faf4e1',drawHelmet(c,x,y,w,h){
    c.save();c.fillStyle='#fff';c.font='bold 94px sans-serif';c.textAlign='center';c.fillText('A',x,y-h*.24);c.restore();
  }},
  spider_hero: {...heroSuit,skinColor:'#c7353e',torsoColor:'#c7353e',gloveColor:'#bb2938',bootColor:'#bb2938',drawHelmet(c,x,y,w,h){
    c.save();c.fillStyle='#d83c45';c.beginPath();c.ellipse(x,y,w*.5,h*.5,0,0,7);c.fill();
    c.strokeStyle='#852637';c.lineWidth=5;
    for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.sin(a)*w*.49,y+Math.cos(a)*h*.49);c.stroke()}
    for(let i=1;i<5;i++){c.beginPath();c.ellipse(x,y,w*.10*i,h*.10*i,0,0,7);c.stroke()}
    for(const s of [-1,1]){c.fillStyle='#fbf6ed';c.beginPath();c.ellipse(x+s*.2*w,y-.03*h,w*.09,h*.18,s*.55,0,7);c.fill()}c.restore();
  }},
  magneto_villain: {...heroSuit,magnetoHelmet:'#ae2550',cape:{color:'#743e95',backColor:'#542c76'},torsoColor:'#ab2e47',sleeveColor:'#ab2e47',pantsColor:'#8d2541',gloveColor:'#643082'},
  enchantress_villain: {...DOOM_CAST.sue_queen,crown:'#529449',torsoColor:'#25795b',sleeveColor:'#27805c',skirtColor:'#216146',cape:{color:'#629743',backColor:'#43612c'}},
});



// Chapter 7. Draw through the standard cutout's costume hooks.
function regalia(c,x,y,color,points){
  c.save();c.translate(x,y);c.fillStyle=color;c.beginPath();
  for(const [i,[a,b]] of points.entries())i?c.lineTo(a,b):c.moveTo(a,b);
  c.closePath();c.fill();c.restore();
}
function formalSuit(color,tie,skin,hair){
  return {height:1.74,skinColor:skin,hair:{style:'short',color:hair},browColor:hair,
    torsoColor:color,pantsColor:color,sleeveColor:color,bootColor:'#252331',
    drawChest(c,x,y){
      regalia(c,x,y,'#fff8eb',[[-101,1],[101,1],[0,218]]);
      regalia(c,x,y,tie,[[-28,38],[28,38],[13,78],[28,177],[0,209],[-28,177],[-13,78]]);
    }};
}
function uniform7(color,guard=false){
  return {...formalSuit(color,'#eec453','#e5af80','#443138'),
    drawChest(c,x,y){c.fillStyle='#f7d273';c.fillRect(x+55,y+101,62,22);for(let i=1;i<4;i++)c.fillRect(x-8,y+59*i+35,16,16)},
    drawHelmet(c,x,y){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y-67,222,166,0,Math.PI,2*Math.PI);c.fill();
      c.fillStyle=guard?'#162037':'#30384a';c.beginPath();c.ellipse(x,y-70,224,26,0,0,7);c.fill();
      regalia(c,x,y,guard?'#eebd56':'#e1dcca',[[-30,-172],[30,-172],[25,-123],[0,-103],[-25,-123]]);
    }};
}
const adept=(color,trim)=>({torsoColor:color,skirtColor:color,skirtTrim:trim,sleeveColor:color,monkSash:trim});
Object.assign(DOOM_CAST,{
  purple_man: {...formalSuit('#442169','#a340c0','#9A56D6','#2a123c'),beard:{style:'goatee',color:'#2b113b'},eyeColor:'#421244'},
  doctor_strange: {...heroSuit,hair:{style:'short',color:'#211f2e'},beard:{style:'goatee',color:'#231a21'},torsoColor:'#18538d',sleeveColor:'#22599b',gloveColor:'#f5bc45',pantsColor:'#213754',beltColor:'#bf3345',
    cape:{color:'#c62338',backColor:'#94253a',frontDrapes:true,clasps:false},
    drawAura(c,x,y){for(const d of [-1,1])regalia(c,x,y,'#c82e3d',[[d*78,224],[d*279,-124],[d*225,283]])},
    drawHelmet(c,x,y){for(const d of [-1,1])regalia(c,x,y,'#eee9db',[[d*199,-93],[d*205,18],[d*165,-65],[d*132,-113]])},
    drawChest(c,x,y){
      c.save();c.strokeStyle='#efb64c';c.lineWidth=12;c.beginPath();c.moveTo(x-131,y+26);c.lineTo(x,y+113);c.lineTo(x+131,y+26);c.stroke();
      for(const [w,h,color] of [[59,59,'#f2b33e'],[47,29,'#703520'],[23,23,'#86ffb6']]){
        c.fillStyle=color;c.beginPath();c.ellipse(x,y+112,w,h,0,0,7);c.fill()
      }c.restore();
    }},
  bank_guard: {...uniform7('#253c61',true),drawPalm(c,h,cue){
    if(cue!=='loot')return;
    c.save();c.translate(h.handX,h.handY);
    c.fillStyle='#c49448';c.beginPath();c.ellipse(0,108,99,97,0,0,7);c.fill();
    regalia(c,0,0,'#f2bf59',[[-58,-26],[58,-26],[22,14],[69,52],[-69,52],[-22,14]]);
    c.fillStyle='#694122';c.fillRect(-39,4,78,15);c.font='bold 137px Georgia';c.textAlign='center';c.fillText('$',0,157);
    c.restore();
  },beard:{style:'mustache',color:'#39272a'}},
  world_leader_a: {...formalSuit('#4a5166','#963342','#a66645','#dbd4c6'),glasses:true},
  world_leader_b: {...formalSuit('#85394a','#d4993c','#f7cc97','#774228'),hair:{style:'curly',color:'#804631'},earrings:true},
  bureaucrat_glasses: {...formalSuit('#505248','#b09253','#f0c391','#302634'),glasses:true},
  soldier_green: {...uniform7('#56633e')},
  soldier_blue: {...uniform7('#4c6686'),skinColor:'#97573d'},
  mystic_elder: {...DOOM_CAST.villager_elder,...adept('#f3deaa','#a76939')},
  mystic_mage_a: {...DOOM_CAST.cynthia,...adept('#8e537e','#ffc169'),headscarf:'#663d76',skinColor:'#955437'},
  mystic_mage_b: {...DOOM_CAST.villager_man,...adept('#257372','#cbe2c0'),hair:{style:'bald_sides',color:'#3d2b20'}},
  shadow_demon: {...DOOM_CAST.mephisto_demon,skinColor:'#302338',torsoColor:'#282139',pantsColor:'#252038',sleeveColor:'#36243c',hair:null,beard:null,cape:null,
    drawHelmet(c,x,y){
      c.save();c.fillStyle='#302338';c.beginPath();c.ellipse(x,y,207,205,0,0,7);c.fill();
      for(const d of [-1,1]){
        regalia(c,x,y,'#302338',[[d*86,-112],[d*248,-263],[d*177,-47]]);
        c.fillStyle='#ffe35b';c.beginPath();c.ellipse(x+d*74,y,43,19,-d*.43,0,7);c.fill()
      }c.restore();
    }},
});


// The Two Valerias. Adult Valeria keeps her Chapter 3 ponytail. The child wears her family's Four.
const cast8=DOOM_CAST;
function paint8(c,x,y,col,pts){
 c.save();c.translate(x,y);c.fillStyle=col;c.beginPath();pts.forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));c.closePath();c.fill();c.restore()
}
Object.assign(DOOM_CAST,{
  valeria_adult: {...cast8.valeria,height:1.72,vestColor:null,torsoColor:'#416896',skirtColor:'#355889',sleeveColor:'#4773a3',drawChest(c,x,y){paint8(c,x,y,'#f3c45a',[[0,-32],[21,0],[0,28],[-21,0]])}},
  valeria_richards: {...cast8.sue_storm,isChild:true,height:1.14,hair:{style:'long_parted',color:'#f7da70',backLength:.92},torsoColor:'#fff6e4',sleeveColor:'#fff6e4',gloveColor:'#f0bf97',pantsColor:'#223460',skirtColor:'#274579',bootColor:'#203865',drawChest(c,x,y){
    c.save();c.fillStyle='#1f519c';c.beginPath();c.arc(x,y,63,0,7);c.fill();c.font='bold 100px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText('4',x,y+36);c.restore()
  }},
  franklin_richards: {...cast8.kristoff_child,height:1.19,torsoColor:'#b83d37',sleeveColor:'#be473c',pantsColor:'#354a6d',gloveColor:'#f3c9a2',hair:{style:'short',color:'#e7b544'}},
  reed_marked: {...cast8.reed_ff,drawComplexion(c,x,y){paint8(c,x,y,'#a65047',[[75,39],[129,68],[112,86],[148,125],[90,91],[99,75],[66,51]])}},
  black_panther: {...cast8.cap_hero,helmet:null,hair:null,chestEmblem:null,torsoColor:'#292741',sleeveColor:'#2c2941',pantsColor:'#222137',gloveColor:'#1f2033',bootColor:'#1d1932',beltColor:'#9896bf',
    drawHelmet(c,x,y,w,h){c.save();c.fillStyle='#201e37';c.beginPath();c.ellipse(x,y,w*.51,h*.51,0,0,7);c.fill();
     for(const d of [-1,1]){const mirror=pts=>pts.map(([a,b])=>[d*a,b]);
      paint8(c,x,y,'#201e37',mirror([[82,-161],[202,-251],[191,-36]]));
      paint8(c,x,y,'#b9b4dc',mirror([[40,54],[155,-60],[88,40],[111,101],[59,145],[89,91]]));
      paint8(c,x,y,'#faf9ff',mirror([[24,-11],[124,-40],[78,10],[37,9]]));
     }c.restore()},
    drawChest(c,x,y){for(let i=-2;i<=2;i++)paint8(c,x+51*i,y-13*i*i,'#d6d6eb',[[-16,-16],[16,-16],[0,28]])}},
  wanda_maximoff: {...cast8.valeria,height:1.8,hair:{style:'long_parted',color:'#852c32',backLength:1.34},vestColor:null,torsoColor:'#ae1638',skirtColor:'#8b1033',sleeveColor:'#b8213e',gloveColor:'#b61736',bootColor:'#701334',cape:{color:'#c22344',backColor:'#801e3c'},beltColor:'#efb845',
    drawHelmet(c,x,y){paint8(c,x,y,'#b80f36',[[-166,100],[-243,-172],[-173,-259],[0,-128],[173,-259],[243,-172],[166,100],[151,-81],[0,-46],[-151,-81]]);
     paint8(c,x,y,'#ed4356',[[-143,-194],[0,-114],[143,-194],[0,-80]])}},
  billy_kaplan: {...cast8.reed_ff,height:1.46,hair:{style:'short',color:'#282035'},torsoColor:'#1d2c56',sleeveColor:'#25365b',chestEmblem:null,cape:{color:'#ae293b',backColor:'#7e172a'},beltColor:'#b9cfeb',drawHelmet(c,x,y){paint8(c,x,y,'#b7c5df',[[-182,-108],[0,-59],[182,-108],[147,-64],[0,-32],[-147,-64]])}},
  pact_left: {...cast8.shadow_demon,height:2.35},
  pact_center: {...cast8.mephisto_demon,height:2.68},
  pact_right: {...cast8.shadow_demon,height:2.35},
});
