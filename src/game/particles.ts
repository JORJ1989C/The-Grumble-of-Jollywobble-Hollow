import * as THREE from 'three';

/** Pooled 3D particle bursts: sparkles, confetti and snow puffs. One draw call. */
export class Particles {
  private pts: THREE.Points; private pos: Float32Array; private col: Float32Array; private vel: Float32Array; private life: Float32Array; private grav: Float32Array; private next = 0;
  constructor(scene: THREE.Scene, private max = 1200) {
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 3); this.vel = new Float32Array(max * 3); this.life = new Float32Array(max); this.grav = new Float32Array(max); this.pos.fill(-9999);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.col, 3));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.45, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true })); this.pts.frustumCulled = false; scene.add(this.pts);
  }
  burst(p: THREE.Vector3, color: number, n = 24, speed = 6, gravity = 9) {
    const c = new THREE.Color(color);
    for (let k = 0; k < n; k++) { const i = this.next++ % this.max; const a = Math.random() * 6.283, b = Math.random() * 3.14 - 1.2; const s = speed * (0.4 + Math.random() * 0.8); this.pos.set([p.x, p.y, p.z], i * 3); this.vel.set([Math.cos(a) * Math.cos(b) * s, Math.sin(b) * s + 2, Math.sin(a) * Math.cos(b) * s], i * 3); this.col.set([c.r * (0.7 + Math.random() * 0.5), c.g * (0.7 + Math.random() * 0.5), c.b * (0.7 + Math.random() * 0.5)], i * 3); this.life[i] = 0.9 + Math.random() * 0.8; this.grav[i] = gravity; }
  }
  confetti(p: THREE.Vector3, n = 120) { const cols = [0xc8102e, 0x2b7a3b, 0xffd35a, 0x3a6fe0, 0xff4f78, 0xffffff]; for (let i = 0; i < n; i += 20) this.burst(p, cols[(i / 20) % cols.length], 20, 9, 7); }
  update(dt: number) {
    for (let i = 0; i < this.max; i++) { if (this.life[i] <= 0) continue; this.life[i] -= dt; const j = i * 3; this.vel[j + 1] -= this.grav[i] * dt; this.pos[j] += this.vel[j] * dt; this.pos[j + 1] += this.vel[j + 1] * dt; this.pos[j + 2] += this.vel[j + 2] * dt; if (this.life[i] <= 0) this.pos[j + 1] = -9999; }
    (this.pts.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true; (this.pts.geometry.attributes.color as THREE.BufferAttribute).needsUpdate = true;
  }
}
