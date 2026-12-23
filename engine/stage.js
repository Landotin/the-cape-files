import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { createLightRig, applyLightingPreset } from "./lighting.js";

// Lifted-black cinematic grade + gentle vignette shader (matches Rover Explains' matte palette)
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uBlackFloor: { value: new THREE.Vector3(0.06, 0.065, 0.10) },
    uVignette: { value: 0.10 },
    uSaturation: { value: 1.03 },
    uContrast: { value: 1.02 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec3 uBlackFloor;
    uniform float uVignette;
    uniform float uSaturation;
    uniform float uContrast;
    varying vec2 vUv;
    void main() {
      vec4 tex = texture2D(tDiffuse, vUv);
      vec3 col = tex.rgb;

      // Subtle saturation boost around luma
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma), col, uSaturation);

      // Gentle contrast pivot
      col = (col - 0.5) * uContrast + 0.5;
      col = max(col, vec3(0.0));

      // Lifted atmospheric black floor (no crushed #000000)
      col = uBlackFloor + col * (vec3(1.0) - uBlackFloor);

      // Soft edge vignette
      vec2 d = vUv - 0.5;
      float vig = 1.0 - smoothstep(0.32, 0.88, length(d)) * uVignette;
      col *= vig;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), tex.a);
    }
  `,
};

export class CapeStage {
  constructor({ canvas3d, canvas2d, width = 1920, height = 1080, draftMode = false }) {
    this.width = width;
    this.height = height;
    this.draftMode = Boolean(draftMode);
    this.canvas3d = canvas3d;
    this.canvas2d = canvas2d;
    this.ctx2d = canvas2d.getContext("2d");

    canvas2d.width = width;
    canvas2d.height = height;

    const renderW = this.draftMode ? Math.round(width * 0.5) : width;
    const renderH = this.draftMode ? Math.round(height * 0.5) : height;

    this.renderer = new THREE.WebGLRenderer({
      canvas: canvas3d,
      antialias: !this.draftMode,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    this.renderer.setSize(renderW, renderH, false);
    this.renderer.setPixelRatio(1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.shadowMap.enabled = !this.draftMode;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 220);
    this.camera.position.set(0, 1.8, 9);

    this.lightRig = createLightRig();
    this.scene.add(this.lightRig.group);

    this.worldRoot = new THREE.Group();
    this.scene.add(this.worldRoot);

    if (this.draftMode) {
      // Lightweight single-pass WebGL path for fast low-res draft exports & lag-free Studio scrubbing
      this.composer = null;
      this.renderPass = null;
      this.bloomPass = { strength: 0, threshold: 1, radius: 0 };
      this.bokehPass = { enabled: false, uniforms: { focus: { value: 6 }, aperture: { value: 0 }, maxblur: { value: 0 } } };
      this.gradePass = { uniforms: { uBlackFloor: { value: new THREE.Vector3(0.06, 0.065, 0.10) }, uVignette: { value: 0.10 } } };
      this.outputPass = null;
      return;
    }

    // Post-processing composer (4x MSAA render target)
    const rt = new THREE.WebGLRenderTarget(width, height, {
      samples: 4,
      type: THREE.HalfFloatType,
    });
    this.composer = new EffectComposer(this.renderer, rt);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.30,
      0.48,
      0.86
    );
    this.bokehPass = new BokehPass(this.scene, this.camera, {
      focus: 6.0,
      aperture: 0.00018,
      maxblur: 0.007,
    });
    this.bokehPass.enabled = false;
    this.gradePass = new ShaderPass(GradeShader);
    this.outputPass = new OutputPass();

    this.composer.addPass(this.renderPass);
    this.composer.addPass(this.bokehPass);
    this.composer.addPass(this.bloomPass);
    this.composer.addPass(this.gradePass);
    this.composer.addPass(this.outputPass);
  }

  applyLighting(presetName, overrides = {}, customPresets = {}) {
    const p = applyLightingPreset(this.scene, this.lightRig, presetName, customPresets);
    this.bloomPass.strength = overrides.bloomStrength ?? p.bloomStrength;
    this.bloomPass.threshold = overrides.bloomThreshold ?? p.bloomThreshold;
    this.bloomPass.radius = overrides.bloomRadius ?? p.bloomRadius;
    const bf = overrides.blackFloor || p.blackFloor;
    this.gradePass.uniforms.uBlackFloor.value.set(bf[0], bf[1], bf[2]);
    this.gradePass.uniforms.uVignette.value = overrides.vignette ?? p.vignette;
    return p;
  }

  setDOF(dof) {
    if (dof && dof.enabled) {
      this.bokehPass.enabled = true;
      this.bokehPass.uniforms["focus"].value = dof.focus ?? 5.5;
      this.bokehPass.uniforms["aperture"].value = dof.aperture ?? 0.00022;
      this.bokehPass.uniforms["maxblur"].value = dof.maxblur ?? 0.0065;
    } else {
      this.bokehPass.enabled = false;
    }
  }

  clearOverlay() {
    this.ctx2d.clearRect(0, 0, this.width, this.height);
  }

  render() {
    if (this.draftMode || !this.composer) {
      this.renderer.render(this.scene, this.camera);
    } else {
      this.composer.render();
    }
  }
}
