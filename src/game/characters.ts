import * as THREE from 'three';
import { paperTexture } from './cozy';

export interface Pose { speed: number; grounded: boolean; vy: number; wave: number; glide: boolean; merry: number; dash: boolean; talking: boolean; t: number; dt: number }
export interface Rig { group: THREE.Group; update(p: Pose): void; setHat?(h: THREE.Object3D | null): void; setColor?(part: 'scarf' | 'collar', v: string): void }
export const SCARF_COLORS: Record<string, number> = { red: 0xc8102e, blue: 0x2f6fe0, gold: 0xe8b923, green: 0x2b9a4a, pink: 0xff5fa2, purple: 0x8e4bd6, black: 0x1b1b24 };

const std = (c: number, rough = 0.95, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: Math.min(rough, 0.62), ...extra }); const t = rough >= 0.5 ? paperTexture() : null; if (t) { m.bumpMap = t; m.bumpScale = 1.1; } return m; };
const outlineMat = new THREE.MeshBasicMaterial({ color: 0x0b2a12, side: THREE.BackSide });
/** storybook ink outline: inverted hull */
function outline(m: THREE.Mesh, k = 1.045) { const o = new THREE.Mesh(m.geometry, outlineMat); o.scale.setScalar(k); o.name = 'outline'; m.add(o); return m; }
function mesh(g: THREE.BufferGeometry, m: THREE.Material, parent?: THREE.Object3D, pos?: [number, number, number], ol = false) { const x = new THREE.Mesh(g, m); x.castShadow = true; if (pos) x.position.set(...pos); if (ol) outline(x); parent?.add(x); return x; }
function lathe(pts: [number, number][], seg = 20) { return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); }
function tufts(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, count: number, place: (i: number, o: THREE.Object3D) => void) { const im = new THREE.InstancedMesh(new THREE.ConeGeometry(0.09, 0.32, 4), mat, count); const o = new THREE.Object3D(); for (let i = 0; i < count; i++) { place(i, o); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } void geo; im.castShadow = false; parent.add(im); return im; }
const rnd = (() => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();

export function createGrumble(D = 1): Rig {
  const sg = (n: number) => Math.max(5, Math.round(n * Math.min(2.5, 0.7 + 0.3 * Math.pow(Math.max(D, 0.05), 0.7)))); const T = (n: number) => Math.max(0, Math.round(n * D));
  const root = new THREE.Group(); const fur = std(0x5ec24a), furD = std(0x3f9a37), belly = std(0xb6e58a), skin = std(0xe9b97a, 0.7), dark = std(0x143a1a, 0.6), gold = std(0xffe14d, 0.3, { emissive: 0xffe14d, emissiveIntensity: 0.5 }), white = std(0xffffff, 0.4), red = std(0xc8102e, 0.8);
  const body = new THREE.Group(); root.add(body); // pivots for squash and lean
  // pear-shaped torso, belly patch, shoulder fur ring
  const torso = mesh(lathe([[0.01, 0.0], [0.62, 0.05], [0.95, 0.5], [0.9, 1.0], [0.62, 1.55], [0.4, 1.8], [0.01, 1.85]], sg(24)), fur, body, [0, 0.55, 0], true); torso.scale.set(0.68, 1.06, 0.74); // lean, wiry build
  const bel = mesh(new THREE.SphereGeometry(0.62, 16, 12), belly, torso, [0, 0.65, 0.5]); bel.scale.set(1, 1.15, 0.5);
  tufts(torso, new THREE.ConeGeometry(0.09, 0.3, 4), furD, T(90), (i, o) => { const a = rnd() * 6.283, y = 0.15 + rnd() * 1.5, r = (y < 0.5 ? 0.62 + (y / 0.5) * 0.33 : y < 1 ? 0.95 - (y - 0.5) * 0.1 : 0.9 - (y - 1) * 0.5) + 0.02; o.position.set(Math.cos(a) * r, y, Math.sin(a) * r); o.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); o.scale.setScalar(0.7 + rnd() * 0.8); void i; });
  // head with brow ridge, snout, nose, mouth
  const head = new THREE.Group(); head.position.set(0, 2.55, 0.05); body.add(head);
  const skull = mesh(new THREE.SphereGeometry(0.78, sg(24), sg(18)), fur, head, [0, 0, 0], true); skull.scale.set(1, 0.95, 0.95);
  tufts(skull, new THREE.ConeGeometry(0.09, 0.3, 4), furD, T(60), (_i, o) => { const a = rnd() * 6.283, b = 0.2 + rnd() * 1.1; o.position.set(Math.cos(a) * Math.sin(b) * 0.78, Math.cos(b) * 0.74, Math.sin(a) * Math.sin(b) * 0.74); o.lookAt(o.position.clone().multiplyScalar(2)); o.rotateX(Math.PI / 2); o.scale.setScalar(0.8 + rnd() * 0.7); });
  const snout = mesh(new THREE.SphereGeometry(0.34, 14, 10), belly, head, [0, -0.2, 0.62]); snout.scale.set(1.15, 0.8, 0.85);
  const nose = mesh(new THREE.SphereGeometry(0.12, 10, 8), dark, head, [0, -0.06, 0.92]); nose.scale.set(1.3, 0.9, 1);
  // ears: tall pointy, pivot for twitch
  const ears: THREE.Object3D[] = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(0.58 * s, 0.5, 0); const e = mesh(new THREE.ConeGeometry(0.28, 0.95, 8), fur, p, [0.12 * s, 0.35, 0], true); e.rotation.z = -0.5 * s; const inner = mesh(new THREE.ConeGeometry(0.17, 0.7, 8), skin, p, [0.09 * s, 0.32, 0.07]); inner.rotation.z = -0.5 * s; head.add(p); return p; });
  // eyes: sclera, pupil, lids + brows
  const eyes: { sc: THREE.Mesh; lid: THREE.Mesh; brow: THREE.Mesh; pupil: THREE.Mesh; s: number }[] = [-1, 1].map(s => { const sc = mesh(new THREE.SphereGeometry(0.2, 14, 10), gold, head, [0.3 * s, 0.1, 0.62]); sc.scale.set(1.1, 0.85, 0.6); const pupil = mesh(new THREE.SphereGeometry(0.075, 10, 8), std(0x7a0d0d, 0.4), sc, [0.02 * s, -0.01, 0.78]); const lid = mesh(new THREE.SphereGeometry(0.215, 14, 10, 0, 6.283, 0, Math.PI / 2), fur, sc, [0, 0.02, 0.05]); lid.rotation.x = 0.35; const brow = mesh(new THREE.BoxGeometry(0.42, 0.11, 0.12), dark, head, [0.3 * s, 0.38, 0.64]); return { sc, lid, brow, pupil, s }; });
  // mouth: arc (frown <-> smile) + fang
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 6, 14, Math.PI), dark); mouth.position.set(0, -0.38, 0.72); head.add(mouth);
  const fang = mesh(new THREE.ConeGeometry(0.04, 0.12, 5), white, head, [0.1, -0.42, 0.74]); fang.rotation.x = Math.PI;
  // hands (3 fingers), arms with two segments
  const arms = [-1, 1].map(s => { const sh = new THREE.Group(); sh.position.set(0.66 * s, 2.0, 0); body.add(sh); mesh(new THREE.CapsuleGeometry(0.17, 0.5, 4, 8), fur, sh, [0.1 * s, -0.35, 0], true); const el = new THREE.Group(); el.position.set(0.1 * s, -0.75, 0); sh.add(el); mesh(new THREE.CapsuleGeometry(0.15, 0.45, 4, 8), fur, el, [0, -0.3, 0], true); const hand = mesh(new THREE.SphereGeometry(0.18, 10, 8), furD, el, [0, -0.68, 0]); for (let f = -1; f <= 1; f++) { const fi = mesh(new THREE.CapsuleGeometry(0.045, 0.15, 3, 6), furD, hand, [f * 0.09, -0.15, 0.03]); fi.rotation.z = f * 0.25; if (D >= 3) { const cl = mesh(new THREE.ConeGeometry(0.03, 0.12, 4), white, hand, [f * 0.11, -0.3, 0.04]); cl.rotation.z = Math.PI + f * 0.25; } } return { sh, el, s }; });
  // legs and feet
  const legs = [-1, 1].map(s => { const hip = new THREE.Group(); hip.position.set(0.26 * s, 0.7, 0); body.add(hip); mesh(new THREE.CapsuleGeometry(0.2, 0.4, 4, 8), fur, hip, [0, -0.3, 0], true); const foot = mesh(new THREE.SphereGeometry(0.28, 12, 8), furD, hip, [0, -0.68, 0.1]); foot.scale.set(0.95, 0.5, 1.45); for (let t = -1; t <= 1; t++) mesh(new THREE.SphereGeometry(0.07, 6, 5), std(0xf4ecd0), foot, [t * 0.14, 0.0, 0.62]); return { hip, s }; });
  // scarf: ring + two tails that flap with speed
  const ring = mesh(new THREE.TorusGeometry(0.5, 0.17, 10, 20), red, body, [0, 2.08, 0]); ring.rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) { const st = mesh(new THREE.BoxGeometry(0.1, 0.36, 0.3), white, ring, [0, 0, 0]); const a = i / 8 * 6.283; st.position.set(Math.cos(a) * 0.66, Math.sin(a) * 0.66, 0); st.rotation.z = a; }
  const tails = [0, 1].map(i => { const p = new THREE.Group(); p.position.set(0.5 - i * 0.3, 1.85, -0.5); const seg1 = mesh(new THREE.BoxGeometry(0.28, 0.6, 0.08), red, p, [0, -0.3, 0]); const seg2 = new THREE.Group(); seg2.position.y = -0.6; p.add(seg2); mesh(new THREE.BoxGeometry(0.28, 0.55, 0.08), i ? white : red, seg2, [0, -0.28, 0]); body.add(p); void seg1; return { p, seg2 }; });
  if (D >= 3) { // high-detail extras: neck ruff, teeth, ear fuzz, scarf fringe, belly fluff
    tufts(body, new THREE.ConeGeometry(0.1, 0.38, 4), fur, T(18), (_i, o) => { const a = rnd() * 6.283; o.position.set(Math.cos(a) * 0.74, 2.1 + rnd() * 0.25, Math.sin(a) * 0.74); o.rotation.set(Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3); o.scale.setScalar(0.9 + rnd() * 0.7); });
    for (let i = 0; i < 7; i++) { const tth = mesh(new THREE.BoxGeometry(0.05, 0.07, 0.03), white, head, [-0.18 + i * 0.06, -0.36 + Math.abs(i - 3) * 0.015, 0.73]); tth.visible = true; }
    ears.forEach(e => tufts(e, new THREE.ConeGeometry(0.05, 0.2, 3), furD, T(10), (_i, o) => { o.position.set((rnd() - 0.5) * 0.3, 0.1 + rnd() * 0.5, -0.1 - rnd() * 0.1); o.rotation.set(-1.2, 0, 0); }));
    tails.forEach(t => { for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(0.035, 0.18, 0.03), red, t.seg2, [-0.12 + i * 0.048, -0.62, 0]); });
    tufts(torso, new THREE.ConeGeometry(0.07, 0.22, 3), belly, T(14), (_i, o) => { o.position.set((rnd() - 0.5) * 0.7, 0.4 + rnd() * 0.8, 0.88 - Math.abs((rnd() - 0.5)) * 0.2); o.rotation.set(1.2, 0, 0); });
  }
  // ground shadow blob
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.95, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.04; root.add(blob);
  let rainbow = false; let blinkT = 3, blinking = 0, hatSlot: THREE.Object3D | null = null, mood = 0, bobPhase = 0;
  return {
    group: root,
    setColor(_p, v) { if (v === 'rainbow') rainbow = true; else { rainbow = false; red.color.setHex(SCARF_COLORS[v] ?? SCARF_COLORS.red); } },
    setHat(h) { if (hatSlot) head.remove(hatSlot); hatSlot = h; if (h) { h.position.set(0, 0.3, 0); head.add(h); } },
    update(p) {
      if (rainbow) red.color.setHSL((p.t * 0.2) % 1, 0.85, 0.52);
      mood += (p.merry - mood) * Math.min(1, p.dt * 2); const m = Math.max(0, Math.min(1, mood / 40)); const w = Math.min(1, p.speed / 9); bobPhase += p.dt * (4 + p.speed * 0.9); const ph = bobPhase; const air = !p.grounded;
      body.position.y = air ? 0 : Math.abs(Math.sin(ph)) * 0.1 * w + Math.sin(p.t * 2) * 0.02; body.rotation.x = air ? Math.max(-0.35, Math.min(0.35, -p.vy * 0.02)) : w * 0.12; body.rotation.z = Math.sin(ph) * 0.05 * w; head.rotation.y = p.talking ? Math.sin(p.t * 8) * 0.12 : Math.sin(p.t * 0.7) * 0.15 * (1 - w); head.rotation.x = -w * 0.1 + (p.talking ? Math.sin(p.t * 12) * 0.05 : 0);
      legs.forEach(l => { l.hip.rotation.x = air ? (l.s * 0.5 - 0.2) : Math.sin(ph + (l.s > 0 ? 0 : Math.PI)) * 0.9 * w; });
      arms.forEach(a => { const swing = Math.sin(ph + (a.s > 0 ? Math.PI : 0)) * 0.7 * w; if (p.glide) { a.sh.rotation.set(0, 0, a.s * -1.4); a.el.rotation.set(0, 0, a.s * -0.2); } else if (p.wave > 0 && a.s < 0) { a.sh.rotation.set(0, 0, -2.4 + Math.sin(p.t * 14) * 0.3); a.el.rotation.set(0, 0, Math.sin(p.t * 14) * 0.5); } else { a.sh.rotation.set(swing, 0, a.s * (0.2 + (air ? 0.9 : 0) + (p.dash ? 0.6 : 0))); a.el.rotation.set(-0.3 - w * 0.5, 0, 0); } });
      // expression: grumpier brows at low merry, softer and smiling at high merry
      blinkT -= p.dt; if (blinkT <= 0) { blinking = 0.14; blinkT = 2 + Math.random() * 3; } blinking = Math.max(0, blinking - p.dt); const lidDrop = blinking > 0 ? 1 : 0.35 - m * 0.3;
      eyes.forEach(e => { e.brow.rotation.z = e.s * (0.45 - m * 0.55); e.brow.position.y = 0.38 + m * 0.07; e.lid.rotation.x = 0.35 + lidDrop * 0.9; e.pupil.scale.setScalar(1 + m * 0.3); });
      mouth.rotation.z = m > 0.35 ? 0 : Math.PI; mouth.position.y = m > 0.35 ? -0.3 : -0.4; mouth.scale.set(1 + m * 0.5, 1 + m * 0.2, 1); fang.visible = m < 0.35;
      ears.forEach((e, i) => { e.rotation.z = (i ? -1 : 1) * (0.1 + (air ? 0.4 : 0) + Math.sin(p.t * 1.3 + i) * 0.04) * -1; e.rotation.x = air ? -0.3 : 0; });
      tails.forEach((t, i) => { const f = p.speed * 0.045 + (air ? 0.4 : 0); t.p.rotation.x = f + Math.sin(p.t * 6 + i) * 0.1 * (0.3 + w); t.seg2.rotation.x = f * 0.8 + Math.sin(p.t * 7 + i * 2) * 0.2 * (0.3 + w); t.p.rotation.z = Math.sin(p.t * 3 + i) * 0.1; });
      body.scale.setScalar(1 + Math.sin(p.t * 1.8) * 0.01);
      (blob.material as THREE.MeshBasicMaterial).opacity = air ? 0.12 : 0.28; blob.scale.setScalar(air ? 0.8 : 1);
    },
  };
}

export function createJax(D = 1): Rig {
  const sg = (n: number) => Math.max(5, Math.round(n * Math.min(2.5, 0.7 + 0.3 * Math.pow(Math.max(D, 0.05), 0.7)))); const T = (n: number) => Math.max(0, Math.round(n * D));
  const root = new THREE.Group(); const coat = std(0xd9a15b), cream = std(0xf6e3bd), spot = std(0x7a4a22), dark = std(0x1c1208, 0.5), pink = std(0xff7a93, 0.6), collar = std(0x2b7a3b, 0.5), gold = std(0xffd35a, 0.25, { metalness: 0.6, emissive: 0xffd35a, emissiveIntensity: 0.2 });
  const S = 1.0; const body = new THREE.Group(); root.add(body); body.position.y = 1.15 * S;
  const torso = mesh(new THREE.CapsuleGeometry(0.42 * S, 0.8 * S, 8, 14), coat, body, [0, 0, 0], true); torso.rotation.x = Math.PI / 2; const chest = mesh(new THREE.SphereGeometry(0.46 * S, 14, 10), cream, body, [0, -0.05, 0.42 * S]); chest.scale.set(0.9, 0.95, 0.8);
  const patch = mesh(new THREE.SphereGeometry(0.3 * S, 12, 8), spot, body, [0.25 * S, 0.22 * S, -0.1 * S]); patch.scale.set(1, 0.4, 1.4);
  tufts(body, new THREE.ConeGeometry(0.09, 0.3, 4), coat, T(55), (_i, o) => { const a = rnd() * 6.283, z = (rnd() - 0.5) * 1.1; o.position.set(Math.cos(a) * 0.42 * S, Math.sin(a) * 0.42 * S, z); o.rotation.set(0, 0, a - Math.PI / 2); o.scale.setScalar(0.5 + rnd() * 0.5); });
  const neck = new THREE.Group(); neck.position.set(0, 0.35 * S, 0.62 * S); body.add(neck); const head = new THREE.Group(); head.position.set(0, 0.28 * S, 0.25 * S); neck.add(head);
  mesh(new THREE.SphereGeometry(0.4 * S, sg(18), sg(14)), coat, head, [0, 0, 0], true); const muzzle = mesh(new THREE.CapsuleGeometry(0.17 * S, 0.22 * S, 6, 10), cream, head, [0, -0.1 * S, 0.38 * S]); muzzle.rotation.x = Math.PI / 2; const nose = mesh(new THREE.SphereGeometry(0.1 * S, 10, 8), dark, head, [0, -0.01 * S, 0.66 * S]); nose.scale.set(1.3, 0.9, 1); mesh(new THREE.SphereGeometry(0.025, 6, 5), std(0xffffff, 0.1), nose, [-0.03, 0.04, 0.08]);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.2 * S, 0.3 * S); head.add(jaw); const jawM = mesh(new THREE.CapsuleGeometry(0.1 * S, 0.2 * S, 5, 8), cream, jaw, [0, -0.02, 0.15 * S]); jawM.rotation.x = Math.PI / 2; const tongue = mesh(new THREE.CapsuleGeometry(0.055 * S, 0.12 * S, 4, 6), pink, jaw, [0, 0.0, 0.2 * S]); tongue.rotation.x = Math.PI / 2; tongue.visible = false; void jawM;
  const eyes = [-1, 1].map(s => { const sc = mesh(new THREE.SphereGeometry(0.11 * S, 12, 10), std(0xffffff, 0.2), head, [0.18 * S * s, 0.1 * S, 0.32 * S]); const pu = mesh(new THREE.SphereGeometry(0.075 * S, 10, 8), dark, sc, [0, 0, 0.05]); mesh(new THREE.SphereGeometry(0.022, 6, 5), std(0xffffff, 0.1), pu, [0.025, 0.03, 0.06]); const lid = mesh(new THREE.SphereGeometry(0.115 * S, 12, 8, 0, 6.283, 0, Math.PI / 2), coat, sc, [0, 0.01, 0]); lid.rotation.x = -0.9; const brow = mesh(new THREE.SphereGeometry(0.06 * S, 8, 6), spot, head, [0.18 * S * s, 0.24 * S, 0.32 * S]); brow.scale.set(1.4, 0.5, 0.8); return { lid, brow, s }; });
  const ears = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(0.3 * S * s, 0.28 * S, 0); head.add(p); const e = mesh(new THREE.CapsuleGeometry(0.14 * S, 0.34 * S, 5, 8), spot, p, [0.08 * S * s, -0.18 * S, 0], true); e.scale.set(0.6, 1, 1.2); return { p, s }; });
  // collar and tag
  const col = mesh(new THREE.TorusGeometry(0.31 * S, 0.055 * S, 8, 18), collar, neck, [0, 0.0, 0.0]); col.rotation.x = Math.PI / 2 - 0.4; const tag = mesh(new THREE.CylinderGeometry(0.07 * S, 0.07 * S, 0.02, 12), gold, body, [0, -0.1 * S, 0.78 * S]); tag.rotation.x = Math.PI / 2;
  // four legs with paws
  const legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, sz]) => { const hip = new THREE.Group(); hip.position.set(0.26 * S * sx, -0.25 * S, 0.5 * S * sz); body.add(hip); mesh(new THREE.CapsuleGeometry(0.115 * S, 0.5 * S, 5, 8), coat, hip, [0, -0.3 * S, 0], true); const paw = mesh(new THREE.SphereGeometry(0.16 * S, 10, 8), cream, hip, [0, -0.62 * S, 0.04 * S]); paw.scale.set(0.9, 0.55, 1.25); for (let t = -1; t <= 1; t++) mesh(new THREE.SphereGeometry(0.025, 5, 4), dark, paw, [t * 0.06, 0, 0.18]); return { hip, front: sz > 0, sx, sz }; });
  // tail: 4 segments for a proper wag
  const tailRoot = new THREE.Group(); tailRoot.position.set(0, 0.2 * S, -0.8 * S); body.add(tailRoot); const segs: THREE.Group[] = []; let parent: THREE.Object3D = tailRoot; for (let i = 0; i < 4; i++) { const sg = new THREE.Group(); sg.position.y = i ? 0.2 * S : 0; parent.add(sg); mesh(new THREE.CapsuleGeometry((0.09 - i * 0.012) * S, 0.2 * S, 4, 6), i === 3 ? cream : coat, sg, [0, 0.1 * S, 0]); segs.push(sg); parent = sg; }
  if (D >= 3) { // high-detail extras: whiskers, claws, collar studs, chest ruff, tail fluff, ear fur
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const w = mesh(new THREE.CylinderGeometry(0.004, 0.002, 0.42, 4), std(0xffffff, 0.3), head, [0.14 * sx, -0.12 - i * 0.025, 0.58]); w.rotation.set(0.1 * (i - 1), 0, Math.PI / 2 - sx * (0.15 + i * 0.12)); w.position.x += 0.18 * sx; }
    legs.forEach(l => { for (let t = -1; t <= 1; t++) { const cl = mesh(new THREE.ConeGeometry(0.018, 0.07, 4), std(0x2a1e10), l.hip, [t * 0.06, -0.68, 0.2]); cl.rotation.x = Math.PI / 2 + 0.3; } });
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; mesh(new THREE.SphereGeometry(0.018, 5, 4), gold, col, [Math.cos(a) * 0.31, Math.sin(a) * 0.31, 0]); }
    tufts(body, new THREE.ConeGeometry(0.08, 0.3, 4), cream, T(12), (_i, o) => { const a = (rnd() - 0.5) * 2.4; o.position.set(Math.sin(a) * 0.4, -0.1 - rnd() * 0.3, 0.7 + Math.cos(a) * 0.1); o.rotation.set(2.2, 0, 0); o.scale.setScalar(0.8 + rnd() * 0.6); });
    tufts(segs[3], new THREE.ConeGeometry(0.05, 0.22, 4), cream, T(5), (_i, o) => { const a = rnd() * 6.283; o.position.set(Math.cos(a) * 0.06, 0.12 + rnd() * 0.2, Math.sin(a) * 0.06); o.rotation.set(Math.sin(a), 0, -Math.cos(a)); });
    ears.forEach(e => tufts(e.p, new THREE.ConeGeometry(0.05, 0.2, 3), spot, T(6), (_i, o) => { o.position.set(0.05 * e.s + (rnd() - 0.5) * 0.12, -0.3 - rnd() * 0.25, -0.1); o.rotation.set(-1.2, 0, 0); }));
  }
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.8, 20), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.04; blob.scale.set(0.9, 1.4, 1); root.add(blob);
  let blinkT = 2, blinking = 0, ph = 0, sitBlend = 0;
  let rainbowC = false;
  return { group: root, setColor(_p, v) { if (v === 'rainbow') rainbowC = true; else { rainbowC = false; collar.color.setHex(SCARF_COLORS[v] ?? 0x2b7a3b); } }, update(p) {
    if (rainbowC) collar.color.setHSL((p.t * 0.25) % 1, 0.85, 0.5);
    const w = Math.min(1, p.speed / 8); ph += p.dt * (5 + p.speed * 0.9); const idle = p.speed < 0.5 && p.grounded; sitBlend += ((idle ? 1 : 0) - sitBlend) * Math.min(1, p.dt * 3); const excited = p.merry > 20 || p.wave > 0;
    body.position.y = (1.15 + (p.grounded ? Math.abs(Math.sin(ph)) * 0.07 * w : 0) - sitBlend * 0.28) * S; body.rotation.x = -sitBlend * 0.5 + (p.grounded ? 0 : Math.max(-0.4, Math.min(0.4, -p.vy * 0.025)));
    legs.forEach(l => { const diag = (l.sx * l.sz) > 0 ? 0 : Math.PI; const run = Math.sin(ph + diag) * 0.95 * w; l.hip.rotation.x = p.grounded ? (l.front ? run : run) * (1 - sitBlend) + (l.front ? 0 : sitBlend * 1.1) : (l.front ? -0.7 : 0.7); });
    neck.rotation.x = -0.2 + sitBlend * 0.35 + (p.talking ? Math.sin(p.t * 10) * 0.05 : 0); head.rotation.y = Math.sin(p.t * 0.8) * 0.2 * sitBlend; head.rotation.x = p.glide ? 0.2 : 0;
    const panting = idle || p.speed > 12; jaw.rotation.x = panting ? 0.25 + Math.sin(p.t * 14) * 0.12 : p.wave > 0 ? 0.5 + Math.sin(p.t * 20) * 0.3 : 0.02; tongue.visible = panting || p.wave > 0; tongue.position.y = -0.04 - (panting ? 0.04 + Math.sin(p.t * 14) * 0.02 : 0);
    const wag = excited ? 14 : idle ? 6 : 3; segs.forEach((s, i) => { s.rotation.z = Math.sin(p.t * wag - i * 0.7) * (0.25 + i * 0.12) * (excited ? 1.6 : 1); s.rotation.x = i === 0 ? -0.9 + w * 0.5 : -0.12; });
    ears.forEach(e => { e.p.rotation.z = e.s * (0.5 + w * 0.5 + (p.grounded ? 0 : 0.6)) + Math.sin(ph * 1.2 + e.s) * 0.12 * w; e.p.rotation.x = -w * 0.3; });
    blinkT -= p.dt; if (blinkT <= 0) { blinking = 0.12; blinkT = 2 + Math.random() * 3; } blinking = Math.max(0, blinking - p.dt); eyes.forEach(e => { e.lid.rotation.x = blinking > 0 ? 0.4 : -0.9 - (excited ? 0.2 : 0); e.brow.position.y = (0.24 + (excited ? 0.04 : 0) + Math.sin(p.t * 3) * 0.004) * S; });
    (blob.material as THREE.MeshBasicMaterial).opacity = p.grounded ? 0.28 : 0.12;
  } };
}
