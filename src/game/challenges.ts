import * as THREE from 'three';
import { CELL, mulberry32, type SceneDef } from '../data/scenes';
import { heightAt, type World } from './world';
import type { SaveData } from './save';
import type { Particles } from './particles';

export type ChallengeType = 'lanterns' | 'race' | 'hotcold' | 'bounce' | 'deliver' | 'photo';
export const CH_TYPES: ChallengeType[] = ['lanterns', 'race', 'hotcold', 'bounce', 'deliver', 'photo'];
export const CH_INFO: Record<ChallengeType, { title: string; blurb: string }> = {
  lanterns: { title: 'Light the Lanterns', blurb: 'Walk through every glowing lantern before time runs out.' },
  race: { title: 'Checkpoint Race', blurb: 'Run through the rings in order. Your best time is saved.' },
  hotcold: { title: 'Treasure Dig', blurb: 'Something is buried nearby. Follow the hot and cold hints, then dig with E.' },
  bounce: { title: 'Snowball Targets', blurb: 'Hit every floating target with snowballs (R).' },
  deliver: { title: 'Gift Delivery', blurb: 'Pick up the gift, then carry it to the green ring.' },
  photo: { title: 'Landmark Photo', blurb: 'Switch to photo mode (P), frame the big crooked building and take a photo.' },
};
const ADJ = ['Frosty', 'Wobbly', 'Glimmering', 'Crooked', 'Merry', 'Sleepy', 'Jingly', 'Sparkly', 'Grumbly', 'Cozy', 'Twinkly', 'Snowy', 'Plucky', 'Cheery', 'Rusty', 'Giddy', 'Hushed', 'Tangled', 'Gleaming', 'Mossy'];
const NOUN = ['Mitten', 'Lantern', 'Gumdrop', 'Snowglobe', 'Tinsel', 'Chimney', 'Sleigh', 'Pinecone', 'Ribbon', 'Icicle', 'Bauble', 'Scarf', 'Kettle', 'Bell', 'Wreath', 'Cookie', 'Teapot', 'Star', 'Clockwork', 'Gift'];
export const cardName = (i: number) => `${ADJ[i % 20]} ${NOUN[Math.floor(i / 5) % 20]}`; // 100 distinct cards across scenes
export const challengeFor = (s: SceneDef): { type: ChallengeType; count: number; time: number } => { const r = mulberry32(s.seed ^ 0xc4a1); const type = CH_TYPES[(s.id * 7 + s.region * 3) % CH_TYPES.length]; return { type, count: 4 + Math.floor(r() * 4) + Math.floor(s.region / 4), time: 40 + Math.floor(r() * 25) }; };

export interface ChCtx { scene: THREE.Scene; pos: THREE.Vector3; save: () => SaveData; toast: (t: string) => void; persist: () => void; sfx: (k: 'star' | 'win' | 'miss' | 'hit' | 'click') => void; world: World; camera: THREE.Camera; particles: Particles; jaxPos: () => THREE.Vector3; npcPositions: () => THREE.Vector3[]; night: () => number; reward: (coins: number, card?: string) => void }

export class Challenges {
  active: { s: SceneDef; type: ChallengeType; t: number; total: number; found: number; need: number; carrying?: boolean; started: number } | null = null;
  private g = new THREE.Group(); private targets: { m: THREE.Mesh; v: THREE.Vector3; hit?: boolean }[] = []; private treasure = new THREE.Vector3(); private digs = 0; private ring: THREE.Mesh | null = null; private dest = new THREE.Vector3();
  constructor(private c: ChCtx) { c.scene.add(this.g); }
  private clear() { this.g.traverse(o => { const m = o as THREE.Mesh; m.geometry?.dispose(); (m.material as THREE.Material | undefined)?.dispose(); }); this.g.clear(); this.targets = []; this.ring = null; }
  cancel(msg?: string) { if (this.active && msg) this.c.toast(msg); this.active = null; this.clear(); }
  private spot(s: SceneDef, r: () => number, pad = 14) { const x = s.gx * CELL + pad + r() * (CELL - pad * 2), z = s.gz * CELL + pad + r() * (CELL - pad * 2); return new THREE.Vector3(x, heightAt(x, z), z); }
  private orb(p: THREE.Vector3, color: number, size = 0.9) { const m = new THREE.Mesh(new THREE.SphereGeometry(size, 14, 10), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.4, roughness: 0.3 })); m.position.copy(p).add(new THREE.Vector3(0, 1.6, 0)); this.g.add(m); return m; }
  start(s: SceneDef) {
    if (this.active) this.cancel(); const def = challengeFor(s); const r = mulberry32(s.seed ^ Date.now() % 997); const info = CH_INFO[def.type];
    this.active = { s, type: def.type, t: def.time, total: def.time, found: 0, need: def.count, started: performance.now() }; this.digs = 0;
    if (def.type === 'lanterns') for (let i = 0; i < def.count; i++) { const p = this.spot(s, r); this.targets.push({ m: this.orb(p, 0xffb347), v: p }); }
    else if (def.type === 'race') { this.active.need = 6; this.active.t = def.time + 15; this.active.total = this.active.t; const cx = s.gx * CELL + CELL / 2, cz = s.gz * CELL + CELL / 2; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + r(); const rad = 30 + r() * 25; const x = cx + Math.cos(a) * rad, z = cz + Math.sin(a) * rad; const p = new THREE.Vector3(x, heightAt(x, z), z); const m = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.3, 8, 20), new THREE.MeshStandardMaterial({ color: i === 0 ? 0x30d158 : 0x4aa8ff, emissive: i === 0 ? 0x30d158 : 0x4aa8ff, emissiveIntensity: 1.2 })); m.position.copy(p).add(new THREE.Vector3(0, 2.6, 0)); this.g.add(m); this.targets.push({ m, v: p }); } }
    else if (def.type === 'hotcold') { this.active.t = 90; this.active.total = 90; this.active.need = 1; this.treasure = this.spot(s, r, 20); }
    else if (def.type === 'bounce') for (let i = 0; i < def.count; i++) { const p = this.spot(s, r, 18); const m = this.orb(p.clone().add(new THREE.Vector3(0, 2 + r() * 5, 0)), 0xff453a, 1.1); this.targets.push({ m, v: p }); }
    else if (def.type === 'deliver') { this.active.need = 1; const a = this.spot(s, r, 20), b = this.spot(s, r, 20); this.dest.copy(b); this.targets.push({ m: this.orb(a, 0xffd35a, 1.1), v: a }); this.ring = new THREE.Mesh(new THREE.TorusGeometry(3, 0.35, 8, 24), new THREE.MeshStandardMaterial({ color: 0x30d158, emissive: 0x30d158, emissiveIntensity: 1.2 })); this.ring.position.copy(b).add(new THREE.Vector3(0, 3, 0)); this.ring.visible = false; this.g.add(this.ring); }
    else if (def.type === 'photo') { this.active.need = 1; this.active.t = 75; this.active.total = 75; }
    this.c.toast(`${info.title}: ${info.blurb}`); this.c.sfx('click');
  }
  private win() { const a = this.active!; const sv = this.c.save(); const id = `ch-${a.s.id}`; const first = !sv.challenges.includes(id); if (first) { sv.challenges.push(id); this.c.reward(4 + a.s.region, cardName(a.s.id)); } else this.c.reward(1); if (a.type === 'race') { const t = (performance.now() - a.started) / 1000; const best = sv.trials[id]; if (!best || t < best) { sv.trials[id] = Math.round(t * 10) / 10; this.c.toast(`New best time: ${t.toFixed(1)}s`); } } this.c.particles.confetti(this.c.pos.clone().add(new THREE.Vector3(0, 3, 0))); this.c.sfx('win'); this.c.persist(); this.cancel(); }
  /** Returns true if a snowball at p hit a target. */
  onSnowball(p: THREE.Vector3): boolean { const a = this.active; if (!a || a.type !== 'bounce') return false; for (const t of this.targets) if (!t.hit && t.m.position.distanceTo(p) < 1.9) { t.hit = true; t.m.visible = false; a.found++; this.c.particles.burst(t.m.position, 0xff453a, 30); this.c.sfx('hit'); if (a.found >= a.need) this.win(); return true; } return false; }
  dig() { const a = this.active; if (!a || a.type !== 'hotcold') return false; this.digs++; const d = Math.hypot(this.c.pos.x - this.treasure.x, this.c.pos.z - this.treasure.z); if (d < 4) { this.c.particles.burst(this.treasure.clone().add(new THREE.Vector3(0, 1, 0)), 0xffd35a, 60); this.win(); } else { this.c.toast(`Nothing here (${this.hint(d)}). Digs: ${this.digs}`); this.c.sfx('miss'); } return true; }
  private hint(d: number) { return d < 6 ? 'burning hot' : d < 14 ? 'hot' : d < 30 ? 'warm' : d < 55 ? 'cool' : 'freezing'; }
  /** Called when a photo is taken in photo mode. */
  shoot(): boolean { const a = this.active; if (!a || a.type !== 'photo') return false; const lm = this.c.world.landmarkOf(a.s.id); if (!lm) return false; const fwd = new THREE.Vector3(); this.c.camera.getWorldDirection(fwd); const to = lm.clone().sub(this.c.camera.position); const dist = to.length(); to.normalize(); if (dist < 90 && fwd.dot(to) > 0.9) { this.win(); return true; } this.c.toast(dist >= 90 ? 'Too far from the landmark' : 'Frame the big crooked building in the centre'); return false; }
  hud(): string | null {
    const a = this.active; if (!a) return null; const left = Math.max(0, a.t).toFixed(0); const info = CH_INFO[a.type];
    if (a.type === 'hotcold') return `${info.title}: ${this.hint(Math.hypot(this.c.pos.x - this.treasure.x, this.c.pos.z - this.treasure.z))} · ${left}s · [E] dig`;
    if (a.type === 'deliver') return `${info.title}: ${a.carrying ? 'bring it to the green ring' : 'grab the gift'} · ${left}s`;
    if (a.type === 'photo') return `${info.title}: P then take the photo · ${left}s`;
    return `${info.title}: ${a.found}/${a.need} · ${left}s`;
  }
  update(dt: number, sceneId: number, tt: number) {
    const a = this.active; if (!a) return; if (sceneId !== a.s.id) return this.cancel('Challenge cancelled: you left the scene'); a.t -= dt; if (a.t <= 0) { this.c.sfx('miss'); return this.cancel('Out of time! Try again at the blue beacon.'); }
    const p = this.c.pos;
    for (const t of this.targets) { if (t.hit) continue; if (a.type === 'lanterns' && Math.hypot(p.x - t.v.x, p.z - t.v.z) < 3.2 && Math.abs(p.y - t.v.y) < 6) { t.hit = true; t.m.visible = false; a.found++; this.c.particles.burst(t.m.position, 0xffb347, 24); this.c.sfx('star'); if (a.found >= a.need) return this.win(); } if (a.type === 'bounce') t.m.position.y += Math.sin(tt * 2 + t.v.x) * 0.01; }
    if (a.type === 'race') { const t = this.targets[a.found]; if (t) { t.m.rotation.y = tt * 2; if (Math.hypot(p.x - t.v.x, p.z - t.v.z) < 4 && Math.abs(p.y - t.v.y) < 6) { (t.m.material as THREE.MeshStandardMaterial).color.setHex(0x888888); (t.m.material as THREE.MeshStandardMaterial).emissiveIntensity = 0; a.found++; this.c.sfx('star'); const n = this.targets[a.found]; if (n) { (n.m.material as THREE.MeshStandardMaterial).color.setHex(0x30d158); (n.m.material as THREE.MeshStandardMaterial).emissive.setHex(0x30d158); } else return this.win(); } } }
    if (a.type === 'deliver') { if (!a.carrying) { const t = this.targets[0]; if (t && Math.hypot(p.x - t.v.x, p.z - t.v.z) < 3.5) { a.carrying = true; t.m.visible = false; if (this.ring) this.ring.visible = true; this.c.sfx('star'); } } else if (Math.hypot(p.x - this.dest.x, p.z - this.dest.z) < 4) return this.win(); if (a.carrying && this.ring) this.ring.rotation.y = tt * 2; }
    void tt;
  }
}

/** Photo album: take a picture of each subject. */
export const PHOTO_SUBJECTS = [
  { id: 'jax', title: 'A portrait of Jax' }, { id: 'wobbler', title: 'A Wobbler caught mid-wobble' }, { id: 'landmark', title: 'A crooked landmark' }, { id: 'moon', title: 'The moon' }, { id: 'aurora', title: 'The aurora' },
];
export function checkPhoto(c: ChCtx, sceneId: number): string[] {
  const fwd = new THREE.Vector3(); c.camera.getWorldDirection(fwd); const cam = c.camera.position; const hits: string[] = [];
  const inCone = (p: THREE.Vector3, dist: number, dot = 0.93) => { const to = p.clone().add(new THREE.Vector3(0, 1.5, 0)).sub(cam); const d = to.length(); return d < dist && fwd.dot(to.normalize()) > dot; };
  if (inCone(c.jaxPos(), 22)) hits.push('jax'); if (c.npcPositions().some(p => inCone(p, 22))) hits.push('wobbler'); const lm = c.world.landmarkOf(sceneId); if (lm && inCone(lm, 90, 0.9)) hits.push('landmark');
  if (c.night() > 0.5 && fwd.y > 0.45) hits.push('moon'); if (c.night() > 0.6 && fwd.y > 0.2 && fwd.y < 0.6) hits.push('aurora'); return hits;
}
