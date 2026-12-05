import * as THREE from 'three';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

/** Shared look-and-feel helpers that make the world feel hand-made and warm instead of clean CG. */
export const swayTime = { value: 0 };

let paper: THREE.CanvasTexture | null = null;
/** A felt/paper grain used as a bump map so flat colours get a handmade surface. */
export function paperTexture(): THREE.CanvasTexture | null {
  if (paper || typeof document === 'undefined') return paper;
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')!;
  x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256);
  // lumpy dents and bumps, like pressed plasticine
  for (let i = 0; i < 260; i++) { const px = Math.random() * 256, py = Math.random() * 256, r = 3 + Math.random() * 16; const g = x.createRadialGradient(px, py, 0, px, py, r); const lt = Math.random() > 0.5; g.addColorStop(0, lt ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(128,128,128,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, 6.283); x.fill(); }
  // thumbprint swirls
  x.strokeStyle = 'rgba(0,0,0,0.16)'; x.lineWidth = 1.4; for (let k = 0; k < 7; k++) { const px = Math.random() * 256, py = Math.random() * 256, rot = Math.random() * 3; for (let r = 3; r < 20; r += 2.6) { x.beginPath(); x.ellipse(px, py, r, r * 0.8, rot, 0.4, 5.6); x.stroke(); } }
  const im = x.getImageData(0, 0, 256, 256); for (let i = 0; i < im.data.length; i += 4) { const n = (Math.random() - 0.5) * 18; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; } x.putImageData(im, 0, 0);
  paper = new THREE.CanvasTexture(c); paper.wrapS = paper.wrapT = THREE.RepeatWrapping; paper.repeat.set(4, 4); return paper;
}

/** Nudges vertices with a deterministic low-frequency wobble so silhouettes are slightly uneven. Duplicated vertices move together, so no cracks. */
export function jitterGeometry(g: THREE.BufferGeometry, amp: number) {
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x + Math.sin(y * 7.1 + z * 4.3) * amp, y + Math.sin(x * 5.7 + z * 6.1) * amp, z + Math.sin(x * 4.9 + y * 7.7) * amp); }
  g.computeVertexNormals();
}

/** Makes an instanced material sway in the wind (trees and tall props). */
export function makeSway(mat: THREE.MeshStandardMaterial, strength = 0.07) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime = swayTime;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
  float swPh = instanceMatrix[3].x * 0.13 + instanceMatrix[3].z * 0.11;
  float swH = max(0.0, position.y + 0.5);
  transformed.x += sin(uTime * 1.3 + swPh) * swH * ${strength.toFixed(3)};
  transformed.z += cos(uTime * 1.1 + swPh * 1.3) * swH * ${(strength * 0.7).toFixed(3)};
#endif`);
  };
}

/** Shared window material: warm glow that brightens at night. */
export const windowMat = new THREE.MeshBasicMaterial({ color: 0x6a5a40, fog: true }); windowMat.userData.shared = true;
export function updateWindows(night: number) { windowMat.color.setHex(0x7a6a50).lerp(new THREE.Color(0xffc66b), Math.min(1, night * 1.3)); }

/** Full-screen finishing pass: soft ink edges, warm grade, film grain and vignette. */
export function createStylePass(edge: number) {
  return new ShaderPass({
    uniforms: { tDiffuse: { value: null }, res: { value: new THREE.Vector2(1280, 720) }, time: { value: 0 }, edge: { value: edge }, grain: { value: 0.035 }, vig: { value: 0.32 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 res; uniform float time, edge, grain, vig; varying vec2 vUv;
      float lum(vec3 c){ return log2(1.0 + dot(c, vec3(0.299, 0.587, 0.114))); }
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        vec2 px = 1.0 / res; float stepT = floor(time * 10.0); vec2 wob = vec2(sin(vUv.y * 38.0 + stepT * 1.7), cos(vUv.x * 33.0 + stepT * 2.3)) * 0.0011; vec2 uvw = vUv + wob; vec4 c = texture2D(tDiffuse, uvw);
        float a = lum(texture2D(tDiffuse, uvw + vec2(px.x, 0.0)).rgb), b = lum(texture2D(tDiffuse, uvw - vec2(px.x, 0.0)).rgb), d = lum(texture2D(tDiffuse, uvw + vec2(0.0, px.y)).rgb), e = lum(texture2D(tDiffuse, uvw - vec2(0.0, px.y)).rgb);
        float g = length(vec2(a - b, d - e));
        float ink = smoothstep(0.07, 0.26, g) * edge;
        vec3 col = mix(c.rgb, c.rgb * 0.38 + vec3(0.03, 0.015, 0.01), ink);
        col = mix(vec3(dot(col, vec3(0.333))), col, 1.18); col *= vec3(1.04, 1.0, 0.94);
        col += (h(vUv * res + stepT) - 0.5) * grain;
        vec2 q = vUv - 0.5; col *= 1.0 - dot(q, q) * vig * 2.0;
        gl_FragColor = vec4(col, c.a);
      }`,
  });
}

/** Soft rising puffs: chimney smoke and cold-air breath. */
export class Puffs {
  private pts: THREE.Points; private pos: Float32Array; private age: Float32Array; private vel: Float32Array; private i = 0;
  constructor(scene: THREE.Scene, private max: number, color: number, size: number, private life: number, opacity = 0.35) {
    this.pos = new Float32Array(max * 3); this.age = new Float32Array(max).fill(2); this.vel = new Float32Array(max * 3);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('aAge', new THREE.BufferAttribute(this.age, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uColor: { value: new THREE.Color(color) }, uSize: { value: size }, uOp: { value: opacity } },
      vertexShader: 'attribute float aAge; varying float vA; uniform float uSize; void main(){ vA = aAge; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = aAge >= 1.0 ? 0.0 : uSize * (1.0 + aAge * 2.2) * (260.0 / -mv.z); gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'varying float vA; uniform vec3 uColor; uniform float uOp; void main(){ float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; gl_FragColor = vec4(uColor, (1.0 - vA) * smoothstep(0.5, 0.1, d) * uOp); }' });
    this.pts = new THREE.Points(g, m); this.pts.frustumCulled = false; scene.add(this.pts);
  }
  emit(x: number, y: number, z: number, vx = 0, vz = 0) { const k = this.i++ % this.max; this.pos.set([x, y, z], k * 3); this.vel.set([vx + (Math.random() - 0.5) * 0.4, 1.2 + Math.random() * 0.6, vz + (Math.random() - 0.5) * 0.4], k * 3); this.age[k] = 0; }
  update(dt: number) { for (let k = 0; k < this.max; k++) { if (this.age[k] >= 1) continue; this.age[k] += dt / this.life; this.pos[k * 3] += this.vel[k * 3] * dt; this.pos[k * 3 + 1] += this.vel[k * 3 + 1] * dt; this.pos[k * 3 + 2] += this.vel[k * 3 + 2] * dt; } (this.pts.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true; (this.pts.geometry.attributes.aAge as THREE.BufferAttribute).needsUpdate = true; }
}
