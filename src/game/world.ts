import * as THREE from 'three';
import { CELL, GRID, SCENES, hasChallenge, mulberry32, type SceneDef, type Biome } from '../data/scenes';
import { decorate } from './decor';
import { addClutter } from './detail';
import { getGfx, type Gfx } from './graphics';

const PALETTE: Record<Biome, { ground: number; accent: number; prop: number }> = {
  peak: { ground: 0xe8f1ff, accent: 0x8aa0c8, prop: 0x9fb3d9 }, woods: { ground: 0xd5ecd8, accent: 0x2f7d4a, prop: 0x1f5f3a },
  marsh: { ground: 0xffe6ee, accent: 0xff4f78, prop: 0xff97b3 }, square: { ground: 0xf4f4ff, accent: 0xc8102e, prop: 0xffd35a },
  workshop: { ground: 0xece6dc, accent: 0x7a5a3a, prop: 0xe08f2f }, lake: { ground: 0xbfe6ff, accent: 0x6cc4f2, prop: 0xdff6ff },
  hills: { ground: 0xf6f2e0, accent: 0xffb347, prop: 0xffd88a }, docks: { ground: 0xdfeaff, accent: 0xf2f6ff, prop: 0xb8c8ee },
  caves: { ground: 0xb5b0c8, accent: 0x6b5b95, prop: 0xd9a05b }, heights: { ground: 0xfff2d6, accent: 0xff3b5c, prop: 0xffe48a },
};

export function heightAt(x: number, z: number): number {
  const mx = Math.max(0, 1 - x / (CELL * 2)); // Crooked Peak is high and rugged
  const n = Math.sin(x * 0.021) * Math.cos(z * 0.017) * 9 + Math.sin(x * 0.07 + z * 0.05) * 2.2 + Math.cos(z * 0.043 - x * 0.03) * 3;
  return 6 + n * (0.55 + mx * 1.1) + mx * 28;
}

export interface Collider { x: number; z: number; r: number; top: number }
export interface Interactable { kind: 'minigame' | 'story' | 'star' | 'challenge' | 'secret'; pos: THREE.Vector3; mesh: THREE.Object3D; scene: SceneDef; id: string; taken?: boolean }
interface Chunk { group: THREE.Group; scene: SceneDef; items: Interactable[]; spinners: THREE.Object3D[]; colliders: Collider[]; landmark: THREE.Vector3; boosts: THREE.Vector3[] }

export class World {
  root = new THREE.Group(); chunks = new Map<number, Chunk>(); mats = new Map<string, THREE.Material>();
  geos = { cone: new THREE.ConeGeometry(1, 1, 7), cyl: new THREE.CylinderGeometry(1, 1, 1, 8), box: new THREE.BoxGeometry(1, 1, 1), sph: new THREE.SphereGeometry(1, 10, 8), ring: new THREE.TorusGeometry(2.4, 0.22, 8, 20) };
  gfx: Gfx = getGfx('ultra'); get quality() { return this.gfx.props; }
  constructor(public three: THREE.Scene) { three.add(this.root); Object.values(this.geos).forEach(g => { g.userData.shared = true; }); }
  mat(c: number, rough = 0.8, emissive = 0) { const k = `${c}-${rough}-${emissive}`; let m = this.mats.get(k); if (!m) { m = new THREE.MeshStandardMaterial({ color: c, roughness: rough, emissive: emissive ? c : 0x000000, emissiveIntensity: emissive }); m.userData.shared = true; this.mats.set(k, m); } return m; }

  build(scene: SceneDef, dist = 0): Chunk {
    const g = new THREE.Group(); const pal = PALETTE[scene.biome]; const rnd = mulberry32(scene.seed);
    const ox = scene.gx * CELL, oz = scene.gz * CELL; const far = dist >= 2; const seg = far ? Math.max(16, Math.round(this.gfx.seg / 2)) : this.gfx.seg; // distant chunks use a coarser mesh and no clutter (LOD)
    const geo = new THREE.PlaneGeometry(CELL, CELL, seg, seg); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position as THREE.BufferAttribute; const col = new Float32Array(p.count * 3); const base = new THREE.Color(pal.ground), acc = new THREE.Color(pal.accent);
    for (let i = 0; i < p.count; i++) { const wx = p.getX(i) + ox + CELL / 2, wz = p.getZ(i) + oz + CELL / 2; const h = heightAt(wx, wz); p.setY(i, h); const t = Math.min(1, Math.max(0, (Math.sin(wx * 0.11) * Math.cos(wz * 0.09) + 1) * 0.12)); const nz = (Math.sin(wx * 1.7) * Math.cos(wz * 1.3) + Math.sin(wx * 4.1 + wz * 3.3)) * 0.025 * (this.gfx.seg / 40); const cc = base.clone().lerp(acc, t).offsetHSL(0, 0, nz); col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const ground = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 })); ground.position.set(ox + CELL / 2, 0, oz + CELL / 2); ground.receiveShadow = true; g.add(ground);

    // instanced props, varied by biome so every scene reads differently
    const n = Math.round(scene.props * this.gfx.props); const spots: { x: number; z: number; s: number; r: number }[] = [];
    for (let i = 0; i < n; i++) spots.push({ x: ox + 6 + rnd() * (CELL - 12), z: oz + 6 + rnd() * (CELL - 12), s: 0.7 + rnd() * 1.6, r: rnd() * 6.28 });
    const trunk = new THREE.InstancedMesh(this.geos.cyl, this.mat(0x6b4a2f), n), top = new THREE.InstancedMesh(this.geos.cone, this.mat(pal.prop, 0.6), n), cap = new THREE.InstancedMesh(this.geos.sph, this.mat(pal.accent, 0.4, 0.15), n); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    const colliders: Collider[] = [];
    spots.forEach((s, i) => { const y = heightAt(s.x, s.z); colliders.push({ x: s.x, z: s.z, r: 0.7 * s.s, top: y + (scene.biome === 'woods' || scene.biome === 'marsh' ? 7 : scene.biome === 'workshop' ? 5 : 4) * s.s }); const tall = scene.biome === 'woods' || scene.biome === 'marsh' ? 7 : scene.biome === 'workshop' ? 5 : 4; const lean = (rnd() - 0.5) * 0.5; // Seussian crooked lean
      e.set(lean, s.r, lean * 0.8); q.setFromEuler(e); m.compose(v.set(s.x, y + tall * s.s * 0.25, s.z), q, sc.set(0.35 * s.s, tall * s.s * 0.5, 0.35 * s.s)); trunk.setMatrixAt(i, m);
      m.compose(v.set(s.x + lean * tall * s.s * 0.4, y + tall * s.s * 0.9, s.z), q, sc.set(1.8 * s.s, tall * s.s * 0.9, 1.8 * s.s)); top.setMatrixAt(i, m);
      m.compose(v.set(s.x + lean * tall * s.s * 0.6, y + tall * s.s * 1.45, s.z), q, sc.set(0.4 * s.s, 0.4 * s.s, 0.4 * s.s)); cap.setMatrixAt(i, m); });
    [trunk, top, cap].forEach(x => { x.castShadow = this.gfx.shadows; g.add(x); });

    // a crooked landmark per scene
    const lm = new THREE.Group(); const lx = ox + CELL / 2 + (rnd() - 0.5) * 30, lz = oz + CELL / 2 + (rnd() - 0.5) * 30, ly = heightAt(lx, lz);
    const body = new THREE.Mesh(this.geos.box, this.mat(pal.accent, 0.6)); body.scale.set(8 + rnd() * 6, 10 + rnd() * 10, 8 + rnd() * 6); body.position.y = body.scale.y / 2; const roof = new THREE.Mesh(this.geos.cone, this.mat(0xc8102e, 0.5)); roof.scale.set(body.scale.x * 0.8, 8 + rnd() * 6, body.scale.z * 0.8); roof.position.y = body.scale.y + roof.scale.y / 2; roof.rotation.z = (rnd() - 0.5) * 0.3;
    colliders.push({ x: lx, z: lz, r: Math.max(body.scale.x, body.scale.z) * 0.62, top: ly + body.scale.y + roof.scale.y }); lm.add(body, roof); lm.position.set(lx, ly, lz); lm.rotation.set((rnd() - 0.5) * 0.18, rnd() * 6, (rnd() - 0.5) * 0.18); lm.traverse(o => { o.castShadow = this.gfx.shadows; }); g.add(lm);
    // string lights between prop positions
    for (let i = 0; i < Math.min(6, n - 1); i++) { const a = spots[i], b = spots[i + 1]; const pts: THREE.Vector3[] = []; for (let k = 0; k <= 8; k++) { const t = k / 8; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * t, Math.max(heightAt(a.x, a.z), heightAt(b.x, b.z)) + 6 - Math.sin(t * Math.PI) * -1.5, a.z + (b.z - a.z) * t)); } g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffe48a }))); }

    // interactables: 1 story/minigame beacon + 3 glimmer stars
    const items: Interactable[] = []; const mk = (kind: Interactable['kind'], x: number, z: number, color: number, id: string, size = 1.4) => { const mesh = new THREE.Mesh(kind === 'star' ? new THREE.OctahedronGeometry(size) : new THREE.CylinderGeometry(size, size, 9, 12, 1, true), this.mat(color, 0.2, 0.9)); const y = heightAt(x, z) + (kind === 'star' ? 2.2 : 4.5); mesh.position.set(x, y, z); g.add(mesh); const it: Interactable = { kind, pos: new THREE.Vector3(x, y, z), mesh, scene, id }; items.push(it); };
    if (scene.minigame !== 'none') mk('minigame', ox + CELL / 2 + 10, oz + CELL / 2 + 10, 0xff4f78, `mg-${scene.id}`, 2.2);
    mk('story', ox + CELL / 2, oz + CELL / 2 - 12, 0x6bff9e, `story-${scene.id}`, 1.8);
    if (scene.id % 10 === 5) { mk('secret', ox + 20 + rnd() * (CELL - 40), oz + 20 + rnd() * (CELL - 40), 0xffd35a, `secret-${scene.region}`, 1.6); items[items.length - 1].mesh.visible = false; }
    if (hasChallenge(scene)) mk('challenge', ox + CELL / 2 - 12, oz + CELL / 2 + 12, 0x4aa8ff, `ch-${scene.id}`, 2);
    for (let i = 0; i < scene.stars; i++) mk('star', ox + 15 + rnd() * (CELL - 30), oz + 15 + rnd() * (CELL - 30), 0xffd35a, `star-${scene.id}-${i}`, 0.9);
    // boost rings: a gold trail along the path to the next scene (shorter trips, a reason to follow the path)
    const boosts: THREE.Vector3[] = []; const spin0: THREE.Object3D[] = [];
    if (scene.gz < GRID - 1) { const ringM = new THREE.MeshBasicMaterial({ color: 0xffd35a, transparent: true, opacity: 0.85, fog: false }); for (let i = 0; i < 4; i++) { const z = oz + CELL * (0.58 + i * 0.1), x = ox + CELL / 2 + Math.sin(i * 1.4 + scene.id) * 6, y = heightAt(x, z) + 3.2; const r = new THREE.Mesh(this.geos.ring, ringM); r.position.set(x, y, z); r.userData.spin = 0; g.add(r); boosts.push(new THREE.Vector3(x, y, z)); spin0.push(r); } }
    const spinners = decorate(g, scene, rnd, this.quality * (far ? 0.4 : 1)); if (!far) addClutter(g, scene, rnd, this.gfx); this.root.add(g); void spin0; return { group: g, scene, items, spinners, colliders, boosts, landmark: new THREE.Vector3(lx, ly + 6, lz) };
  }

  rebuild() { for (const c of this.chunks.values()) this.root.remove(c.group); this.chunks.clear(); }
  /** Chunks still waiting to be built. Building is spread over frames so entering a scene never hitches. */
  pending: SceneDef[] = []; lastCollected: Set<string> = new Set();
  update(px: number, pz: number, collected: Set<string>, budget = 1) {
    this.lastCollected = collected; const cx = Math.floor(px / CELL), cz = Math.floor(pz / CELL); const need = new Set<number>(); const radius = this.gfx.radius; const want: { s: SceneDef; d: number }[] = [];
    for (let dx = -radius; dx <= radius; dx++) for (let dz = -radius; dz <= radius; dz++) { const gx = cx + dx, gz = cz + dz; if (gx < 0 || gz < 0 || gx >= GRID || gz >= GRID) continue; const s = SCENES.find(s => s.gx === gx && s.gz === gz); if (!s) continue; need.add(s.id); if (!this.chunks.has(s.id)) want.push({ s, d: Math.abs(dx) + Math.abs(dz) }); }
    want.sort((a, b) => a.d - b.d); this.pending = want.map(w => w.s);
    for (let n = 0; n < budget && this.pending.length; n++) { const s = this.pending.shift()!; const d = Math.max(Math.abs(s.gx - cx), Math.abs(s.gz - cz)); const c = this.build(s, d); this.chunks.set(s.id, c); c.items.forEach(i => { if (collected.has(i.id)) { i.taken = true; i.mesh.visible = false; } }); }
    for (const [id, c] of this.chunks) if (!need.has(id)) { this.root.remove(c.group); c.group.traverse(o => { const mm = o as THREE.Mesh; if ((mm as THREE.InstancedMesh).isInstancedMesh) (mm as THREE.InstancedMesh).dispose(); if (mm.geometry && !mm.geometry.userData.shared) mm.geometry.dispose(); const mt = mm.material as THREE.Material | undefined; if (mt && !mt.userData.shared) mt.dispose(); }); this.chunks.delete(id); }
    return this.pending.length;
  }
  /** Push a sphere-ish body out of trees and buildings. Returns the push normal on a hit, or null. */
  resolve(p: THREE.Vector3, radius = 0.9): { nx: number; nz: number } | null {
    let hit: { nx: number; nz: number } | null = null; const cx = Math.floor(p.x / CELL), cz = Math.floor(p.z / CELL);
    for (const c of this.chunks.values()) { if (Math.abs(c.scene.gx - cx) > 1 || Math.abs(c.scene.gz - cz) > 1) continue; for (const k of c.colliders) { const dx = p.x - k.x, dz = p.z - k.z, d = Math.hypot(dx, dz), min = k.r + radius; if (d < min && p.y < k.top - 0.3) { const nx = d > 1e-4 ? dx / d : 1, nz = d > 1e-4 ? dz / d : 0; p.x = k.x + nx * min; p.z = k.z + nz * min; hit = { nx, nz }; } } }
    return hit;
  }
  /** True if the point is inside any tree trunk or building (used to keep the camera out of solid things). */
  blocked(x: number, y: number, z: number): boolean { const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); for (const c of this.chunks.values()) { if (Math.abs(c.scene.gx - cx) > 1 || Math.abs(c.scene.gz - cz) > 1) continue; for (const k of c.colliders) if (Math.hypot(x - k.x, z - k.z) < k.r && y < k.top) return true; } return false; }
  /** Jax's nose: reveals hidden secrets within range for a while. Returns how many were revealed. */
  revealSecrets(p: THREE.Vector3, range = 55): number { let n = 0; for (const c of this.chunks.values()) for (const i of c.items) if (i.kind === 'secret' && !i.taken && !i.mesh.visible && i.pos.distanceTo(p) < range) { i.mesh.visible = true; n++; setTimeout(() => { if (!i.taken) i.mesh.visible = false; }, 25000); } return n; }
  landmarkOf(sceneId: number): THREE.Vector3 | null { return this.chunks.get(sceneId)?.landmark ?? null; }
  nearest(p: THREE.Vector3, range = 6): Interactable | null { let best: Interactable | null = null, bd = range; for (const c of this.chunks.values()) for (const i of c.items) { if (i.taken || !i.mesh.visible) continue; const d = i.pos.distanceTo(p); if (d < bd) { bd = d; best = i; } } return best; }
  animate(t: number, dt = 0.016) { for (const c of this.chunks.values()) { for (const o of c.spinners) { if (o.userData.spin) o.rotation.y += o.userData.spin * dt; if (o.userData.spinZ) o.rotation.z += o.userData.spinZ * dt; } }
    for (const c of this.chunks.values()) for (const i of c.items) if (!i.taken) { i.mesh.rotation.y = t; if (i.kind === 'star') i.mesh.position.y = i.pos.y + Math.sin(t * 2 + i.pos.x) * 0.4; } }
}
export const WORLD_SIZE = CELL * GRID;
