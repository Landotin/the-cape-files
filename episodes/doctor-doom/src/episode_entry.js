// Unified Episode Bundle (imports Three.js ONCE -> zero duplicate Three.js console warning!)
import { CapeDirector } from "../../../engine/director.js";
import { DOOM_CAST } from "../manifest/cast_doom.js";
import { PHASE1_SHOTS } from "../manifest/ch01_vertical_slice.js";
import { PHASE2_SHOTS } from "../manifest/ch02_origins.js";
import { PHASE3_SHOTS } from "../manifest/ch03_university.js";
import { CH03_LIGHTING } from "../manifest/lighting_ch03.js";
import { PHASE4_SHOTS } from "../manifest/ch04_tibet_king.js";
import { CH04_LIGHTING } from "../manifest/lighting_ch04.js";
import { createCampusQuadSet } from "../sets/set_campus_quad.js";
import { createClassroomHallSet } from "../sets/set_classroom_hall.js";
import { createDormWorkshopSet } from "../sets/set_dorm_workshop.js";
import { createHospitalClinicSet } from "../sets/set_hospital_clinic.js";
import { createTibetanMonasterySet } from "../sets/set_tibetan_monastery.js";
import { createTibetanForgeSet } from "../sets/set_tibetan_forge.js";
import { createDoomstadtSquareSet } from "../sets/set_doomstadt_square.js";
import { createDoombotFactorySet } from "../sets/set_doombot_factory.js";
import { PHASE5_SHOTS } from "../manifest/ch05_ff_surfer.js";
import { CH05_LIGHTING } from "../manifest/lighting_ch05.js";
import { createBaxterManhattanSet } from "../sets/set_baxter_manhattan.js";
import { createDoomSchemesSet } from "../sets/set_doom_schemes.js";
import { createCosmicSkySet } from "../sets/set_cosmic_sky.js";
import { PHASE6_SHOTS } from "../manifest/ch06_zorba_beyonder.js";
import { CH06_LIGHTING } from "../manifest/lighting_ch06.js";
import { createZorbaLatveriaSet } from "../sets/set_zorba_latveria.js";
import { createBattleworldSet } from "../sets/set_battleworld.js";
import { createBeyonderRealmSet } from "../sets/set_beyonder_realm.js";
import { withBankBulletin, withHeavenClouds } from "../sets/p7_stage.js";
import { PHASE7_SHOTS } from "../manifest/ch07_emperor_mephisto.js";
import { CH07_LIGHTING } from "../manifest/lighting_ch07.js";
import { createEmperorWorldSet } from "../sets/set_emperor_world.js";
import { createMysticTrialSet } from "../sets/set_mystic_trial.js";
import { createMephistoHellSet } from "../sets/set_mephisto_hell.js";
import { PHASE8_SHOTS } from "../manifest/ch08_two_valerias.js";
import { CH08_LIGHTING } from "../manifest/lighting_ch08.js";
import { createValeriaLegacySet, createRichardsTowerSet, createPactCampSet } from "../sets/set_valeria_legacy.js";
import { createScarletVowsSet } from "../sets/set_scarlet_vows.js";

const CH03_SETS = {
  campus_quad: createCampusQuadSet,
  classroom_hall: createClassroomHallSet,
  dorm_workshop: createDormWorkshopSet,
  hospital_clinic: createHospitalClinicSet,
};

const CH04_SETS = {
  tibetan_monastery: createTibetanMonasterySet,
  tibetan_forge: createTibetanForgeSet,
  doomstadt_square: createDoomstadtSquareSet,
  doombot_factory: createDoombotFactorySet,
};

window.__CapeMountCh01 = function mountCh01({ canvas3d, canvas2d, width = 1920, height = 1080 }) {
  return new CapeDirector({
    canvas3d,
    canvas2d,
    width,
    height,
    cast: DOOM_CAST,
    shots: PHASE1_SHOTS,
    fps: 24,
  });
};

window.__CapeMountCh02 = function mountCh02({ canvas3d, canvas2d, width = 1920, height = 1080 }) {
  return new CapeDirector({
    canvas3d,
    canvas2d,
    width,
    height,
    cast: DOOM_CAST,
    shots: PHASE2_SHOTS,
    fps: 24,
  });
};

window.__CapeMountCh03 = function mountCh03({ canvas3d, canvas2d, width = 1920, height = 1080 }) {
  return new CapeDirector({
    canvas3d,
    canvas2d,
    width,
    height,
    cast: DOOM_CAST,
    shots: PHASE3_SHOTS,
    fps: 24,
    customSets: CH03_SETS,
    customLighting: CH03_LIGHTING,
  });
};

window.__CapeMountCh04 = function mountCh04({ canvas3d, canvas2d, width = 1920, height = 1080 }) {
  return new CapeDirector({
    canvas3d,
    canvas2d,
    width,
    height,
    cast: DOOM_CAST,
    shots: PHASE4_SHOTS,
    fps: 24,
    customSets: CH04_SETS,
    customLighting: CH04_LIGHTING,
  });
};

const CH05_SETS = {
  baxter_manhattan: createBaxterManhattanSet,
  doom_schemes: createDoomSchemesSet,
  cosmic_sky: createCosmicSkySet,
};

window.__CapeMountCh05 = function mountCh05({ canvas3d, canvas2d, width = 1920, height = 1080 }) {
  return new CapeDirector({
    canvas3d,
    canvas2d,
    width,
    height,
    cast: DOOM_CAST,
    shots: PHASE5_SHOTS,
    fps: 24,
    customSets: CH05_SETS,
    customLighting: CH05_LIGHTING,
  });
};

const CH06_SETS = {
  zorba_latveria: createZorbaLatveriaSet,
  battleworld: createBattleworldSet,
  beyonder_realm: createBeyonderRealmSet,
  doomstadt_square: createDoomstadtSquareSet,
  baxter_manhattan: createBaxterManhattanSet,
  campus_quad: createCampusQuadSet,
};

window.__CapeMountCh06 = function mountCh06({ canvas3d, canvas2d, width = 1920, height = 1080 }) {
  return new CapeDirector({
    canvas3d,
    canvas2d,
    width,
    height,
    cast: DOOM_CAST,
    shots: PHASE6_SHOTS,
    fps: 24,
    customSets: CH06_SETS,
    customLighting: CH06_LIGHTING,
  });
};

const CH07_SETS = {
  emperor_world: createEmperorWorldSet,
  mystic_trial: createMysticTrialSet,
  mephisto_hell: createMephistoHellSet,
  doom_schemes: withBankBulletin(createDoomSchemesSet),
  baxter_manhattan: createBaxterManhattanSet,
  doomstadt_square: createDoomstadtSquareSet,
  doombot_factory: createDoombotFactorySet,
  zorba_latveria: createZorbaLatveriaSet,
  dorm_workshop: createDormWorkshopSet,
  beyonder_realm: withHeavenClouds(createBeyonderRealmSet),
};

window.__CapeMountCh07 = function mountCh07({ canvas3d, canvas2d, width = 1920, height = 1080 }) {
  return new CapeDirector({
    canvas3d,
    canvas2d,
    width,
    height,
    cast: DOOM_CAST,
    shots: PHASE7_SHOTS,
    fps: 24,
    customSets: CH07_SETS,
    customLighting: CH07_LIGHTING,
  });
};

const CH08_SETS = {
  valeria_legacy: createValeriaLegacySet,
  scarlet_vows: createScarletVowsSet,
  richards_tower: createRichardsTowerSet,
  pact_camp: createPactCampSet,
  mystic_trial: createMysticTrialSet,
  mephisto_hell: createMephistoHellSet,
};

window.__CapeMountCh08 = function mountCh08({ canvas3d, canvas2d, width = 1920, height = 1080 }) {
  return new CapeDirector({
    canvas3d,
    canvas2d,
    width,
    height,
    cast: DOOM_CAST,
    shots: PHASE8_SHOTS,
    fps: 24,
    customSets: CH08_SETS,
    customLighting: CH08_LIGHTING,
  });
};
