import * as THREE from 'three';
import { CELL, type SceneDef, type Biome } from '../data/scenes';
import { heightAt } from './world';
import type { Gfx } from './graphics';

const G = { rock: new THREE.DodecahedronGeometry(1, 0), blade: new THREE.ConeGeometry(0.12, 1, 3), drift: new THREE.SphereGeometry(1, 8, 5), berry: new THREE.SphereGeometry(1, 5, 4), pebble: new THREE.IcosahedronGeometry(1, 0), flower: new THREE.OctahedronGeometry(1, 0) };
const TINT: Record<Biome, { rock: number; grass: number; accent: number }> = {
  peak: { rock: 0x8d98ad, grass: 0xcfe0ff, accent: 0xffffff }, woods: { rock: 0x6f7a6a, grass: 0x4b9a58, accent: 0xc8102e }, marsh: { rock: 0xd8a0b4, grass: 0xff8fb0, accent: 0xffd35a },
  square: { rock: 0x9a9aa8, grass: 0xdfe8f5, accent: 0xc8102e }, workshop: { rock: 0x8a7a66, grass: 0xc9bfae, accent: 0xe08f2f }, lake: { rock: 0x9fc4de, grass: 0xd8f0ff, accent: 0x6cc4f2 },
  hills: { rock: 0xa89c80, grass: 0xd6c88a, accent: 0xffb347 }, docks: { rock: 0xb0bad8, grass: 0xeef2ff, accent: 0xffffff }, caves: { rock: 0x625a78, grass: 0x8a7aa8, accent: 0xff8cd9 }, heights: { rock: 0xb8a888, grass: 0xf0e2b0, accent: 0xff3b5c },
};
Object.values(G).forEach(g => { g.userData.shared = true; });
const mats = new Map<string, THREE.MeshStandardMaterial>(); const mat = (c: number, r = 0.9, e = 0) => { const k = `${c}-${r}-${e}`; let m = mats.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: r, emissive: e ? c : 0, emissiveIntensity: e }); m.userData.shared = true; mats.set(k, m); } return m; };

/** Dense ground clutter: rocks, grass blades, snow drifts, berries, pebbles, flowers. Count scales with graphics preset. */
export function addClutter(g: THREE.Group, s: SceneDef, rnd: () => number, gfx: Gfx): number {
  if (gfx.clutter <= 0) return 0; const t = TINT[s.biome]; const ox = s.gx * CELL, oz = s.gz * CELL; const per = (base: number) => Math.max(1, Math.round(base * gfx.clutter)); let total = 0;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
  const make = (geo: THREE.BufferGeometry, material: THREE.Material, n: number, fn: (x: number, z: number, y: number) => void, shadow = false, tint?: () => number) => {
    const im = new THREE.InstancedMesh(geo, material, n); for (let i = 0; i < n; i++) { const x = ox + 2 + rnd() * (CELL - 4), z = oz + 2 + rnd() * (CELL - 4); fn(x, z, heightAt(x, z)); im.setMatrixAt(i, m); if (tint) { col.setHex(tint()); im.setColorAt(i, col); } } im.castShadow = shadow; g.add(im); total += n; return im;
  };
  const put = (x: number, y: number, z: number, sx: number, sy: number, sz: number, rx = 0, ry = 0, rz = 0) => { e.set(rx, ry, rz); q.setFromEuler(e); m.compose(v.set(x, y, z), q, sc.set(sx, sy, sz)); };
  const greyish = [t.rock, new THREE.Color(t.rock).multiplyScalar(0.8).getHex(), new THREE.Color(t.rock).multiplyScalar(1.15).getHex()];
  make(G.rock, mat(0xffffff, 0.95), per(40), (x, z, y) => { const s = 0.3 + rnd() * rnd() * 2.2; put(x, y + s * 0.3, z, s * (0.8 + rnd() * 0.6), s * (0.5 + rnd() * 0.5), s * (0.8 + rnd() * 0.6), rnd() * 3, rnd() * 3, rnd() * 3); }, gfx.clutter >= 2, () => greyish[Math.floor(rnd() * 3)]);
  make(G.blade, mat(0xffffff, 0.8), per(160), (x, z, y) => { const h = 0.5 + rnd() * 1.1; put(x, y + h * 0.5, z, 0.6 + rnd() * 0.8, h, 0.6 + rnd() * 0.8, (rnd() - 0.5) * 0.5, rnd() * 3, (rnd() - 0.5) * 0.5); }, false, () => new THREE.Color(t.grass).multiplyScalar(0.75 + rnd() * 0.5).getHex());
  make(G.drift, mat(0xf6f9ff, 1), per(30), (x, z, y) => { const s = 1 + rnd() * 2.6; put(x, y - s * 0.1, z, s * 1.4, s * 0.35, s, 0, rnd() * 3, 0); });
  make(G.berry, mat(0xffffff, 0.35, 0.25), per(34), (x, z, y) => { const s = 0.08 + rnd() * 0.12; put(x, y + 0.2 + rnd() * 0.5, z, s, s, s); }, false, () => rnd() < 0.6 ? t.accent : 0xffffff);
  make(G.pebble, mat(0xffffff, 0.9), per(70), (x, z, y) => { const s = 0.06 + rnd() * 0.16; put(x, y + s * 0.4, z, s * 1.2, s * 0.7, s, rnd() * 3, rnd() * 3, 0); }, false, () => greyish[Math.floor(rnd() * 3)]);
  make(G.flower, mat(0xffffff, 0.5, 0.3), per(26), (x, z, y) => { const s = 0.1 + rnd() * 0.14; put(x, y + 0.45, z, s, s * 1.4, s, 0, rnd() * 3, 0); }, false, () => [t.accent, 0xffd35a, 0xffffff, 0xb06bff][Math.floor(rnd() * 4)]);
  return total;
}
