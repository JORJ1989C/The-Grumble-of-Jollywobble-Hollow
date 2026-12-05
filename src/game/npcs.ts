import * as THREE from 'three';
import { CELL, mulberry32, type SceneDef } from '../data/scenes';
import { heightAt } from './world';

export const COUPLETS = [
  'The snow is deep, the cocoa hot, I wobble more than I should not.', 'A bell, a bow, a bit of cheer: that is the sort of thing we hold dear.', 'I lost a mitten, found a hat, and nobody here minds a bit of that.',
  'Step on a puddle, hear it go crunch, then hurry up home for the Glimmermas lunch.', 'The lights are crooked, the tree leans left, but that is the way, so we are bereft... of straight things.', 'Pickle is wonderful! Do not tell Grumble I said so. Or do. He pretends not to know.',
  'A cookie for you, a cookie for me, a cookie for everyone under the tree.', 'The Grumble upon the hill? I leave him a scarf. He leaves it outside. We both know the score.', 'If you hear a noise in the night, it is the sleigh. If you hear a bigger noise, it is Gran, in her way.',
  'Count the stars, one, two, three: some hide in the places you are too grumpy to see.', 'My uncle ran off with a wheel of cheese. He said he would be back in a week. That was Wednesday, please.', 'The ice sings low and the fishes wear scarves. Do not ask me why. I only say what the lake carves.',
  'Whisper a wish, then do not tell: a wish untold will ring like a bell.', 'Wind in the chimney, snow on the sill, and a mouse who has taken my best blue quill.', 'A gift is not the thing in the box. It is the box, the bow, and the knock-knock-knocks.',
  'The clock in the cave goes tick, then tock, then occasionally hiccups: a very strange clock.', 'Hang a light high and a light down low, and the one in between will glow, glow, glow.', 'Sing it loud and sing it wrong: the worst-sung verse makes the best song.',
  'The reindeer-ish things are a mystery to me. They are not deer. They are not a tree.', 'Glimmermas Eve is a night to be had, with a heart that is warm, and a scarf that is plaid.',
];
const NAMES = ['Pip', 'Dottle', 'Marzi', 'Bimble', 'Fenwick', 'Tansy', 'Oggle', 'Pomp', 'Nib', 'Wren', 'Mabbit', 'Toddle'];
const HATS = [0xc8102e, 0x2b7a3b, 0xffd35a, 0x3a6fe0, 0xff4f78, 0xb06bff];
export interface Npc { mesh: THREE.Group; name: string; line: string; home: THREE.Vector3; t: number; speed: number; }
export function spawnNpcs(parent: THREE.Group, s: SceneDef, count: number): Npc[] {
  const r = mulberry32(s.seed ^ 0x51ed); const out: Npc[] = [];
  for (let i = 0; i < count; i++) {
    const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 10), new THREE.MeshStandardMaterial({ color: [0xffe0c2, 0xd8f3ff, 0xfff2b8, 0xe9d3ff][Math.floor(r() * 4)], roughness: 0.9 })); body.scale.set(1, 1.25, 1); body.position.y = 1;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 8), new THREE.MeshStandardMaterial({ color: HATS[Math.floor(r() * HATS.length)] })); hat.position.y = 2.2; hat.rotation.z = (r() - 0.5) * 0.5;
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff })); pom.position.set(hat.rotation.z * -0.9, 2.8, 0); g.add(body, hat, pom); g.traverse(o => { o.castShadow = true; });
    const x = s.gx * CELL + 12 + r() * (CELL - 24), z = s.gz * CELL + 12 + r() * (CELL - 24); g.position.set(x, heightAt(x, z), z); parent.add(g);
    const name = NAMES[Math.floor(r() * NAMES.length)]; const line = COUPLETS[Math.floor(r() * COUPLETS.length)];
    out.push({ mesh: g, name: `Wobbler ${name}`, line: `${line}\n\n(${s.name}: ${s.hook})`, home: g.position.clone(), t: r() * 10, speed: 0.4 + r() * 0.6 });
  }
  return out;
}
export function updateNpcs(npcs: Npc[], dt: number, player: THREE.Vector3, reduced: boolean) {
  for (const n of npcs) {
    n.t += dt * n.speed; const near = n.mesh.position.distanceTo(player) < 6;
    if (!reduced && !near) { const x = n.home.x + Math.sin(n.t) * 7, z = n.home.z + Math.cos(n.t * 0.8) * 7; n.mesh.rotation.y = Math.atan2(x - n.mesh.position.x, z - n.mesh.position.z); n.mesh.position.set(x, heightAt(x, z), z); }
    else if (near) n.mesh.rotation.y = Math.atan2(player.x - n.mesh.position.x, player.z - n.mesh.position.z);
    n.mesh.children[0].position.y = 1 + (reduced ? 0 : Math.abs(Math.sin(n.t * 6)) * 0.12);
  }
}
