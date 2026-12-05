import * as THREE from 'three';
import { CELL, mulberry32, type SceneDef } from '../data/scenes';
import { heightAt } from './world';
import { plant } from './ground';
import { CAST, createCast, animateCast, type CastSpec } from './cast';

export const COUPLETS = [
  'The snow is deep, the cocoa hot, I wobble more than I should not.', 'A bell, a bow, a bit of cheer: that is the sort of thing we hold dear.', 'I lost a mitten, found a hat, and nobody here minds a bit of that.',
  'Step on a puddle, hear it go crunch, then hurry up home for the Glimmermas lunch.', 'The lights are crooked, the tree leans left, but that is the way, so we are bereft... of straight things.', 'Jax is wonderful! Do not tell Grumble I said so. Or do. He pretends not to know.',
  'A cookie for you, a cookie for me, a cookie for everyone under the tree.', 'The Grumble upon the hill? I leave him a scarf. He leaves it outside. We both know the score.', 'If you hear a noise in the night, it is the sleigh. If you hear a bigger noise, it is Gran, in her way.',
  'Count the stars, one, two, three: some hide in the places you are too grumpy to see.', 'My uncle ran off with a wheel of cheese. He said he would be back in a week. That was Wednesday, please.', 'The ice sings low and the fishes wear scarves. Do not ask me why. I only say what the lake carves.',
  'Whisper a wish, then do not tell: a wish untold will ring like a bell.', 'Wind in the chimney, snow on the sill, and a mouse who has taken my best blue quill.', 'A gift is not the thing in the box. It is the box, the bow, and the knock-knock-knocks.',
  'The clock in the cave goes tick, then tock, then occasionally hiccups: a very strange clock.', 'Hang a light high and a light down low, and the one in between will glow, glow, glow.', 'Sing it loud and sing it wrong: the worst-sung verse makes the best song.',
  'The reindeer-ish things are a mystery to me. They are not deer. They are not a tree.', 'Glimmermas Eve is a night to be had, with a heart that is warm, and a scarf that is plaid.',
];
const MASCOT = ['sam', 'yukon', 'rugby', 'kermit', 'hermey', 'emmet', 'ralphie', 'cruiser', 'bleep', 'rudolph']; // one recurring guest per region
const NAMES = ['Pip', 'Dottle', 'Marzi', 'Bimble', 'Fenwick', 'Tansy', 'Oggle', 'Pomp', 'Nib', 'Wren', 'Mabbit', 'Toddle'];
const HATS = [0xc8102e, 0x2b7a3b, 0xffd35a, 0x3a6fe0, 0xff4f78, 0xb06bff];
export interface Npc { mesh: THREE.Group; name: string; line: string; home: THREE.Vector3; t: number; speed: number; cast?: CastSpec; moving?: boolean; }
export function spawnNpcs(parent: THREE.Group, s: SceneDef, count: number, D = 1): Npc[] {
  const r = mulberry32(s.seed ^ 0x51ed); const out: Npc[] = [];
  for (let i = 0; i < count; i++) {
    const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 10), new THREE.MeshStandardMaterial({ color: [0xffe0c2, 0xd8f3ff, 0xfff2b8, 0xe9d3ff][Math.floor(r() * 4)], roughness: 0.9 })); body.scale.set(1, 1.25, 1); body.position.y = 1;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 8), new THREE.MeshStandardMaterial({ color: HATS[Math.floor(r() * HATS.length)] })); hat.position.y = 2.2; hat.rotation.z = (r() - 0.5) * 0.5;
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff })); pom.position.set(hat.rotation.z * -0.9, 2.8, 0); g.add(body, hat, pom);
    if (D >= 1) { const eyeM = new THREE.MeshStandardMaterial({ color: 0x111122 }); for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), eyeM); e.position.set(0.25 * sx, 1.55, 0.7); g.add(e); const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.4, 4, 6), body.material); arm.position.set(0.85 * sx, 1.0, 0); arm.rotation.z = 0.5 * sx; g.add(arm); const boot = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), new THREE.MeshStandardMaterial({ color: 0x4a3426 })); boot.position.set(0.35 * sx, 0.12, 0.1); boot.scale.set(1, 0.6, 1.3); g.add(boot); } const nose = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshStandardMaterial({ color: 0xff8a7a })); nose.position.set(0, 1.4, 0.8); g.add(nose); }
    if (D >= 3) { const sc = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.13, 6, 14), new THREE.MeshStandardMaterial({ color: HATS[(i + 2) % HATS.length] })); sc.position.y = 1.7; sc.rotation.x = Math.PI / 2; g.add(sc); const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.02, 4, 8, Math.PI), new THREE.MeshStandardMaterial({ color: 0x331111 })); mouth.position.set(0, 1.28, 0.78); mouth.rotation.z = Math.PI; g.add(mouth); for (let k = 0; k < Math.min(40, Math.round(D * 5)); k++) { const a = r() * 6.283; const t = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 3), body.material); t.position.set(Math.cos(a) * 0.78, 0.5 + r() * 1.2, Math.sin(a) * 0.78); t.rotation.set(Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3); g.add(t); } }
    g.traverse(o => { o.castShadow = true; });
    const x = s.gx * CELL + 12 + r() * (CELL - 24), z = s.gz * CELL + 12 + r() * (CELL - 24); g.position.set(x, heightAt(x, z), z); parent.add(g);
    const name = NAMES[Math.floor(r() * NAMES.length)]; const line = COUPLETS[Math.floor(r() * COUPLETS.length)];
    out.push({ mesh: g, name: `Wobbler ${name}`, line: `${line}\n\n(${s.name}: ${s.hook})`, home: g.position.clone(), t: r() * 10, speed: 0.4 + r() * 0.6 });
  }
  const n = s.focus === 'story' ? 2 : 1; void count;
  for (let k = 0; k < n; k++) {
    const sp = s.id % 2 === 0 && k === 0 ? (CAST.find(c => c.id === MASCOT[s.region]) ?? CAST[0]) : CAST[(s.id * 2 + k * 37) % CAST.length]; const g = createCast(sp, D); const x = s.gx * CELL + 14 + r() * (CELL - 28), z = s.gz * CELL + 14 + r() * (CELL - 28);
    g.position.set(x, heightAt(x, z), z); parent.add(g);
    out.push({ mesh: g, name: sp.name, cast: sp, line: `${sp.line}\n\n(${sp.show}, visiting ${s.name})`, home: g.position.clone(), t: r() * 10, speed: 0.35 + r() * 0.3 });
  }
  return out;
}
export function updateNpcs(npcs: Npc[], dt: number, player: THREE.Vector3, reduced: boolean) {
  for (const n of npcs) {
    if (n.cast) { n.t += dt * n.speed; const nearC = n.mesh.position.distanceTo(player) < 6; let mv = false; if (!reduced && !nearC) { const x = n.home.x + Math.sin(n.t) * 9, z = n.home.z + Math.cos(n.t * 0.8) * 9; n.mesh.rotation.y = Math.atan2(x - n.mesh.position.x, z - n.mesh.position.z); n.mesh.position.set(x, plant(n.mesh, x, z, n.mesh.rotation.y, dt, 1, 0.9, 0.3), z); mv = true; } else if (nearC) n.mesh.rotation.y = Math.atan2(player.x - n.mesh.position.x, player.z - n.mesh.position.z); animateCast(n.mesh, Math.floor(n.t * 2.5 * 12) / 12, mv, nearC); continue; }
    n.t += dt * n.speed; const near = n.mesh.position.distanceTo(player) < 6;
    if (!reduced && !near) { const x = n.home.x + Math.sin(n.t) * 7, z = n.home.z + Math.cos(n.t * 0.8) * 7; n.mesh.rotation.y = Math.atan2(x - n.mesh.position.x, z - n.mesh.position.z); n.mesh.position.set(x, plant(n.mesh, x, z, n.mesh.rotation.y, dt, 1, 0.6, 0.3), z); }
    else if (near) n.mesh.rotation.y = Math.atan2(player.x - n.mesh.position.x, player.z - n.mesh.position.z);
    n.mesh.children[0].position.y = 1 + (reduced ? 0 : Math.abs(Math.sin(n.t * 6)) * 0.12);
  }
}
