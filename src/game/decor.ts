import * as THREE from 'three';
import { CELL, type SceneDef, type Biome } from '../data/scenes';
import { heightAt } from './world';

type Rnd = () => number;
const cache = new Map<string, THREE.Material>();
function mat(c: number, rough = 0.7, emissive = 0) { const k = `${c}-${rough}-${emissive}`; let m = cache.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, emissive: emissive ? c : 0, emissiveIntensity: emissive }); m.userData.shared = true; cache.set(k, m); } return m; }
let stripeTex: THREE.CanvasTexture | null = null;
function stripes() { if (stripeTex) return stripeTex; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d')!; for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#c8102e'; x.fillRect(0, i * 8, 64, 8); } stripeTex = new THREE.CanvasTexture(c); stripeTex.wrapS = stripeTex.wrapT = THREE.RepeatWrapping; stripeTex.colorSpace = THREE.SRGBColorSpace; return stripeTex; }
const G = { cyl: new THREE.CylinderGeometry(1, 1, 1, 8), box: new THREE.BoxGeometry(1, 1, 1), sph: new THREE.SphereGeometry(1, 10, 8), cone: new THREE.ConeGeometry(1, 1, 7), tor: new THREE.TorusKnotGeometry(1, 0.28, 48, 6), oct: new THREE.OctahedronGeometry(1), tor2: new THREE.TorusGeometry(1, 0.3, 6, 12) };
Object.values(G).forEach(g => { g.userData.shared = true; });
const spot = (s: SceneDef, r: Rnd, pad = 8) => { const x = s.gx * CELL + pad + r() * (CELL - pad * 2), z = s.gz * CELL + pad + r() * (CELL - pad * 2); return new THREE.Vector3(x, heightAt(x, z), z); };
const put = (g: THREE.Group, m: THREE.Mesh, p: THREE.Vector3, sc: [number, number, number], rot = 0, lean = 0) => { m.position.copy(p); m.scale.set(...sc); m.rotation.set(lean, rot, lean * 0.7); m.castShadow = true; g.add(m); return m; };

function snowman(g: THREE.Group, p: THREE.Vector3, r: Rnd) { const w = mat(0xf4f8ff, 1); [[1.1, 1.1], [0.8, 2.6], [0.55, 3.8]].forEach(([s, y]) => put(g, new THREE.Mesh(G.sph, w), p.clone().add(new THREE.Vector3(0, y - 0.3, 0)), [s, s, s])); put(g, new THREE.Mesh(G.cone, mat(0xff8c1a)), p.clone().add(new THREE.Vector3(0.6, 3.8, 0)), [0.12, 0.9, 0.12]).rotation.z = -Math.PI / 2; put(g, new THREE.Mesh(G.cyl, mat(0x222222)), p.clone().add(new THREE.Vector3(0, 4.45, 0)), [0.5, 0.5, 0.5], 0, (r() - 0.5) * 0.4); }
function candyCane(g: THREE.Group, p: THREE.Vector3, r: Rnd) { const t = stripes().clone(); t.needsUpdate = true; t.repeat.set(1, 3); const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.4 }); put(g, new THREE.Mesh(G.cyl, m), p.clone().add(new THREE.Vector3(0, 3, 0)), [0.35, 3, 0.35], 0, (r() - 0.5) * 0.3); const top = new THREE.Mesh(G.tor2, m); put(g, top, p.clone().add(new THREE.Vector3(0.6, 6, 0)), [0.6, 0.6, 0.6]); }
function giftBox(g: THREE.Group, p: THREE.Vector3, r: Rnd) { const cols = [0xc8102e, 0x2b7a3b, 0xffd35a, 0x3a6fe0, 0xff4f78]; const s = 0.9 + r() * 1.4; put(g, new THREE.Mesh(G.box, mat(cols[Math.floor(r() * 5)], 0.5)), p.clone().add(new THREE.Vector3(0, s / 2, 0)), [s, s, s], r() * 3); put(g, new THREE.Mesh(G.box, mat(0xffffff, 0.4)), p.clone().add(new THREE.Vector3(0, s / 2, 0)), [s * 1.02, s * 1.02, s * 0.18], 0); }
function lampPost(g: THREE.Group, p: THREE.Vector3, r: Rnd) { put(g, new THREE.Mesh(G.cyl, mat(0x2a2a3a)), p.clone().add(new THREE.Vector3(0, 2.5, 0)), [0.14, 2.5, 0.14], 0, (r() - 0.5) * 0.25); put(g, new THREE.Mesh(G.sph, mat(0xffe48a, 0.3, 1.4)), p.clone().add(new THREE.Vector3(0, 5.2, 0)), [0.45, 0.45, 0.45]); }
function swirl(g: THREE.Group, p: THREE.Vector3, r: Rnd, color: number) { const m = put(g, new THREE.Mesh(G.tor, mat(color, 0.35)), p.clone().add(new THREE.Vector3(0, 3.5 + r() * 2, 0)), [1.6, 1.6, 1.6], r() * 6); m.userData.spin = 0.2; }
function crystal(g: THREE.Group, p: THREE.Vector3, r: Rnd, color: number) { const s = 0.8 + r() * 1.8; put(g, new THREE.Mesh(G.oct, mat(color, 0.15, 0.55)), p.clone().add(new THREE.Vector3(0, s * 1.2, 0)), [s * 0.6, s * 1.6, s * 0.6], r() * 3, (r() - 0.5) * 0.3); }
function gumdrop(g: THREE.Group, p: THREE.Vector3, r: Rnd) { const cols = [0xff4f78, 0x6bff9e, 0xffd35a, 0xb06bff]; const s = 0.8 + r() * 1.2; put(g, new THREE.Mesh(G.sph, mat(cols[Math.floor(r() * 4)], 0.25)), p.clone().add(new THREE.Vector3(0, s * 0.6, 0)), [s, s * 0.75, s]); }
function cloudPuff(g: THREE.Group, p: THREE.Vector3, r: Rnd) { for (let i = 0; i < 4; i++) put(g, new THREE.Mesh(G.sph, mat(0xffffff, 1)), p.clone().add(new THREE.Vector3((i - 1.5) * 1.4, 3 + r(), r())), [1.6, 1.2, 1.4]); }
function gear(g: THREE.Group, p: THREE.Vector3, r: Rnd) { const m = put(g, new THREE.Mesh(G.cyl, mat(0xd9a05b, 0.4)), p.clone().add(new THREE.Vector3(0, 2.2, 0)), [1.8, 0.35, 1.8], 0, Math.PI / 2); m.userData.spin = 0.6 * (r() < 0.5 ? 1 : -1); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; put(g, new THREE.Mesh(G.box, mat(0xd9a05b, 0.4)), p.clone().add(new THREE.Vector3(Math.cos(a) * 1.9, 2.2 + Math.sin(a) * 1.9, 0)), [0.35, 0.35, 0.4], a); } }
function iceSpire(g: THREE.Group, p: THREE.Vector3, r: Rnd) { const s = 1 + r() * 2.5; put(g, new THREE.Mesh(G.cone, new THREE.MeshStandardMaterial({ color: 0xcfeeff, roughness: 0.05, transparent: true, opacity: 0.8, emissive: 0x4488cc, emissiveIntensity: 0.25 })), p.clone().add(new THREE.Vector3(0, s * 1.5, 0)), [s * 0.6, s * 3, s * 0.6], 0, (r() - 0.5) * 0.2); }
function lantern(g: THREE.Group, p: THREE.Vector3, r: Rnd) { put(g, new THREE.Mesh(G.cyl, mat(0x6b4a2f)), p.clone().add(new THREE.Vector3(0, 2, 0)), [0.1, 2, 0.1]); put(g, new THREE.Mesh(G.sph, mat(0xffb347, 0.3, 1.6)), p.clone().add(new THREE.Vector3(0, 4.3, 0)), [0.6, 0.8, 0.6], r()); }
function windmill(g: THREE.Group, p: THREE.Vector3) { put(g, new THREE.Mesh(G.cyl, mat(0xeadfc8)), p.clone().add(new THREE.Vector3(0, 4, 0)), [1.8, 4, 1.8]); const blade = put(g, new THREE.Mesh(G.box, mat(0xc8102e)), p.clone().add(new THREE.Vector3(0, 8.4, 1.8)), [7, 0.5, 0.2]); blade.userData.spinZ = 0.8; }

const MAP: Record<Biome, ((g: THREE.Group, p: THREE.Vector3, r: Rnd, s: SceneDef) => void)[]> = {
  peak: [snowman, (g, p, r) => iceSpire(g, p, r), (g, p, r) => swirl(g, p, r, 0x9fb3d9), lampPost],
  woods: [(g, p, r) => lantern(g, p, r), (g, p, r) => swirl(g, p, r, 0x2f7d4a), giftBox, snowman],
  marsh: [gumdrop, candyCane, (g, p, r) => swirl(g, p, r, 0xff4f78)],
  square: [lampPost, snowman, giftBox, candyCane],
  workshop: [(g, p, r) => gear(g, p, r), giftBox, lampPost, (g, p, r) => swirl(g, p, r, 0xe08f2f)],
  lake: [(g, p, r) => iceSpire(g, p, r), snowman, (g, p, r) => lantern(g, p, r)],
  hills: [(g, p, r) => lantern(g, p, r), (g, p) => windmill(g, p), snowman, candyCane],
  docks: [(g, p, r) => cloudPuff(g, p, r), (g, p, r) => swirl(g, p, r, 0xb8c8ee), lampPost],
  caves: [(g, p, r) => crystal(g, p, r, 0x6b5bff), (g, p, r) => gear(g, p, r), (g, p, r) => crystal(g, p, r, 0xff8cd9)],
  heights: [lampPost, candyCane, giftBox, (g, p, r) => lantern(g, p, r), (g, p, r) => swirl(g, p, r, 0xff3b5c)],
};

/** Biome-specific decoration. Returns spinning meshes so the world can animate them. */
export function decorate(g: THREE.Group, s: SceneDef, r: Rnd, quality: number): THREE.Object3D[] {
  const fns = MAP[s.biome]; const n = Math.round((14 + s.props * 0.5) * quality); const before = g.children.length;
  for (let i = 0; i < n; i++) fns[Math.floor(r() * fns.length)](g, spot(s, r), r, s);
  // frozen pond in lake region, glowing windows on a hut elsewhere
  if (s.biome === 'lake') { const p = spot(s, r, 30); const m = new THREE.Mesh(new THREE.CircleGeometry(16 + r() * 8, 24), new THREE.MeshStandardMaterial({ color: 0xaee6ff, roughness: 0.04, metalness: 0.4, transparent: true, opacity: 0.85 })); m.rotation.x = -Math.PI / 2; m.position.set(p.x, p.y + 0.15, p.z); m.userData.ice = true; g.add(m); }
  if (s.biome === 'square') { const c = new THREE.Vector3(s.gx * CELL + CELL / 2, 0, s.gz * CELL + CELL / 2); c.y = heightAt(c.x, c.z); if (s.name.includes('Glimmertree')) { put(g, new THREE.Mesh(G.cone, mat(0x1f7a3a)), c.clone().add(new THREE.Vector3(0, 12, 0)), [7, 22, 7]); put(g, new THREE.Mesh(G.oct, mat(0xffd35a, 0.2, 2)), c.clone().add(new THREE.Vector3(0, 24.5, 0)), [1.4, 1.4, 1.4]).userData.spin = 1; } }
  const out: THREE.Object3D[] = []; for (let i = before; i < g.children.length; i++) { const o = g.children[i]; if (o.userData.spin || o.userData.spinZ) out.push(o); } return out;
}
