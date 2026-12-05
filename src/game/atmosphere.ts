import * as THREE from 'three';

/** Sky dome gradient, moon, aurora, fireflies, glitter, chimney smoke, day/night cycle. */
export class Atmosphere {
  dome: THREE.Mesh; moon: THREE.Mesh; aurora: THREE.Mesh; fireflies: THREE.Points; glitter: THREE.Points; smoke: THREE.Points; twinkle: THREE.Points;
  private ffPos: Float32Array; private smPos: Float32Array; private glPos: Float32Array; private time = 0.18; // 0..1 day fraction, start at dusk
  tint = new THREE.Color(0x6aa8ff); tintGoal = new THREE.Color(0x6aa8ff);
  setRegion(i: number) { this.tintGoal.setHex([0x6aa8ff, 0x3f9a5a, 0xff7aa8, 0xffb04a, 0xf2a03a, 0x4ad8e8, 0xd8a03a, 0xb7c8ff, 0x9a6adf, 0xff6a6a][i % 10]); }
  constructor(private scene: THREE.Scene, private hemi: THREE.HemisphereLight, private sun: THREE.DirectionalLight, pf: number) {
    const sky = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(0x0b1030) }, mid: { value: new THREE.Color(0x2a3c7a) }, bot: { value: new THREE.Color(0xffa36b) } },
      vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: 'varying vec3 p; uniform vec3 top; uniform vec3 mid; uniform vec3 bot; void main(){ float h = clamp(p.y,0.0,1.0); vec3 c = mix(bot, mid, smoothstep(0.0,0.35,h)); c = mix(c, top, smoothstep(0.3,0.9,h)); gl_FragColor = vec4(c,1.0);}' });
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(800, 24, 12), sky); scene.add(this.dome);
    this.moon = new THREE.Mesh(new THREE.SphereGeometry(18, 20, 14), new THREE.MeshBasicMaterial({ color: 0xfff6d9, fog: false })); scene.add(this.moon);
    this.aurora = new THREE.Mesh(new THREE.PlaneGeometry(900, 160, 32, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, a: { value: 0 } },
      vertexShader: 'varying vec2 uv2; uniform float t; void main(){ uv2=uv; vec3 p=position; p.y += sin(p.x*0.01+t*0.5)*18.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}',
      fragmentShader: 'varying vec2 uv2; uniform float t; uniform float a; void main(){ float band = sin(uv2.x*18.0+t)*0.5+0.5; vec3 c = mix(vec3(0.2,1.0,0.6), vec3(0.6,0.3,1.0), uv2.y+band*0.3); float fade = smoothstep(0.0,0.3,uv2.y)*(1.0-uv2.y); gl_FragColor = vec4(c, fade*0.35*a*(0.6+band*0.4));}' })); this.aurora.position.set(0, 190, -420); scene.add(this.aurora);
    const mkPts = (n: number, size: number, color: number, spread: [number, number, number], opacity = 0.9) => { const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * spread[0]; pos[i * 3 + 1] = Math.random() * spread[1]; pos[i * 3 + 2] = (Math.random() - 0.5) * spread[2]; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color, size, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(m); return { m, pos }; };
    const ff = mkPts(Math.round(120 * pf), 0.5, 0xd8ff6b, [70, 8, 70]); this.fireflies = ff.m; this.ffPos = ff.pos; this.fireflies.visible = false;
    const sm = mkPts(Math.round(80 * pf), 1.1, 0xffffff, [4, 14, 4], 0.35); this.smoke = sm.m; this.smPos = sm.pos; this.smoke.visible = false;
    const gl = mkPts(Math.round(200 * pf), 0.25, 0xffffff, [60, 2, 60], 0.9); this.glitter = gl.m; this.glPos = gl.pos;
    this.twinkle = mkPts(0, 1, 0xffffff, [1, 1, 1]).m;
  }
  /** returns 0 (noon) .. 1 (midnight) darkness */
  get night() { return 0.5 + 0.5 * Math.cos((this.time - 0.0) * Math.PI * 2 - Math.PI) * -1; }
  setTime(t: number) { this.time = ((t % 1) + 1) % 1; }
  update(dt: number, p: THREE.Vector3, biome: string, windX: number, reducedMotion: boolean) {
    this.time = (this.time + dt / 900) % 1; // a full day = 15 minutes
    const ang = this.time * Math.PI * 2; const dayness = Math.max(0, Math.sin(ang - 0.4)); const n = 1 - dayness; // 0 day, 1 night
    const u = (this.dome.material as THREE.ShaderMaterial).uniforms; const dusk = Math.max(0, 1 - Math.abs(dayness - 0.12) * 6);
    u.top.value.setHex(0x0b1030).lerp(new THREE.Color(0x4a8ad8), dayness); u.mid.value.setHex(0x1c2a6a).lerp(new THREE.Color(0x9ac8ff), dayness); u.bot.value.setHex(0x2a3c7a).lerp(new THREE.Color(0xffa36b), dusk).lerp(new THREE.Color(0xdfeeff), dayness * 0.7);
    this.tint.lerp(this.tintGoal, Math.min(1, dt * 0.6)); u.top.value.lerp(this.tint, 0.22); u.mid.value.lerp(this.tint, 0.3 * (0.4 + dayness * 0.6)); u.bot.value.lerp(this.tint, 0.18);
    this.dome.position.copy(p); this.hemi.intensity = 0.8 + dayness * 1.0; this.sun.intensity = 0.5 + dayness * 2.0; this.sun.color.setHex(0xffe2b0).lerp(new THREE.Color(0xff9a5a), dusk);
    const fog = this.scene.fog as THREE.FogExp2; fog.color.copy(u.mid.value);
    this.moon.position.set(p.x - 300 * Math.cos(ang), 200 + 160 * Math.sin(ang + Math.PI), p.z - 380); (this.moon.material as THREE.MeshBasicMaterial).opacity = 1; this.moon.visible = n > 0.35;
    const au = this.aurora.material as THREE.ShaderMaterial; au.uniforms.t.value += dt * (reducedMotion ? 0.1 : 1); au.uniforms.a.value = Math.max(0, n - 0.3); this.aurora.position.x = p.x; this.aurora.position.z = p.z - 420;
    // fireflies in woods/marsh at night
    this.fireflies.visible = (biome === 'woods' || biome === 'marsh' || biome === 'hills') && n > 0.25; if (this.fireflies.visible && !reducedMotion) { this.fireflies.position.set(p.x, 0, p.z); const t = performance.now() / 1000; for (let i = 0; i < this.ffPos.length / 3; i++) { this.ffPos[i * 3] += Math.sin(t + i) * dt * 2; this.ffPos[i * 3 + 1] = p.y + 1.5 + (i % 5) + Math.sin(t * 1.3 + i * 2) * 1.2; this.ffPos[i * 3 + 2] += Math.cos(t * 0.8 + i) * dt * 2; } (this.fireflies.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true; }
    this.glitter.position.set(p.x, p.y - 0.5, p.z); (this.glitter.material as THREE.PointsMaterial).opacity = 0.35 + Math.sin(performance.now() / 150) * 0.3; void this.glPos; void this.smPos; void windX;
    this.smoke.visible = false;
  }
}
