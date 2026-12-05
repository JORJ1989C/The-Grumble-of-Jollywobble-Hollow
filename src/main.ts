import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { SCENES, CELL, sceneAt, type SceneDef } from './data/scenes';
import { ACTS, BEATS, endingFor } from './data/story';
import { World, heightAt, WORLD_SIZE } from './game/world';
import { audio } from './game/audio';
import { emptySave, loadSave, writeSave, medalFor, type SaveData } from './game/save';
import { MINIGAMES } from './minigames/games';

const $ = (id: string) => document.getElementById(id)!;
const canvas = $('game') as HTMLCanvasElement;
const low = matchMedia('(pointer:coarse)').matches || (navigator.hardwareConcurrency ?? 4) <= 4;
const quality = low ? 0.55 : 1;
$('quality').textContent = `Graphics: ${low ? 'Light (auto)' : 'High (auto)'}`;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, low ? 1 : 1.75)); renderer.shadowMap.enabled = !low; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x14204f); scene.fog = new THREE.FogExp2(0x2a3c7a, 0.0065);
const camera = new THREE.PerspectiveCamera(60, 1, 0.5, 900);
const hemi = new THREE.HemisphereLight(0xcfe3ff, 0x6a5a88, 1.6); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe2b0, 2.1); sun.position.set(-80, 120, 60); sun.castShadow = !low; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 1, far: 400 }); sun.shadow.bias = -0.0004; scene.add(sun, sun.target);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), low ? 0 : 0.45, 0.6, 0.85); composer.addPass(bloom); composer.addPass(new OutputPass());
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

// stars in the sky
{ const g = new THREE.BufferGeometry(); const p: number[] = []; for (let i = 0; i < 700; i++) { const a = Math.random() * 6.28, b = Math.random() * 1.2; p.push(Math.cos(a) * Math.cos(b) * 700, Math.sin(b) * 700 + 40, Math.sin(a) * Math.cos(b) * 700); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2, fog: false }))); }
// snow
const SN = low ? 900 : 2600; const snowPos = new Float32Array(SN * 3); for (let i = 0; i < SN; i++) { snowPos[i * 3] = (Math.random() - 0.5) * 120; snowPos[i * 3 + 1] = Math.random() * 60; snowPos[i * 3 + 2] = (Math.random() - 0.5) * 120; }
const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3)); const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0.85, depthWrite: false })); scene.add(snow);

const world = new World(scene); world.quality = quality;

// characters
function furry(color: number, s = 1) { const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial({ color, roughness: 1 }); const body = new THREE.Mesh(new THREE.SphereGeometry(0.9 * s, 18, 14), mat); body.scale.set(1, 1.15, 0.95); body.position.y = 1.1 * s; const head = new THREE.Mesh(new THREE.SphereGeometry(0.62 * s, 18, 14), mat); head.position.y = 2.35 * s; g.add(body, head); const eyeM = new THREE.MeshStandardMaterial({ color: 0xffe14d, emissive: 0xffe14d, emissiveIntensity: 0.6 }); for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.13 * s, 8, 8), eyeM); e.position.set(0.24 * s * sx, 2.45 * s, 0.5 * s); const br = new THREE.Mesh(new THREE.BoxGeometry(0.34 * s, 0.07 * s, 0.07 * s), new THREE.MeshStandardMaterial({ color: 0x143a1a })); br.position.set(0.24 * s * sx, 2.62 * s, 0.52 * s); br.rotation.z = -0.4 * sx; g.add(e, br); } const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.6 * s, 0.17 * s, 8, 16), new THREE.MeshStandardMaterial({ color: 0xc8102e })); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.85 * s; g.add(scarf); g.traverse(o => { o.castShadow = !low; }); return g; }
const player = furry(0x5ec24a); scene.add(player);
const pickle = furry(0xc9a26b, 0.45); scene.add(pickle);

// state
let save: SaveData = loadSave() ?? emptySave(); let started = false, paused = false, inMG = false, inDialog = false, photo = false;
const collected = new Set<string>([...save.stars.map(i => 'star-' + i), ...save.beats.map(b => 'story-b-' + b)]);
const keys = new Set<string>(); const pos = new THREE.Vector3(...save.pos); let vy = 0, grounded = false, yaw = 0, camYaw = 0, camPitch = 0.35, jumps = 0; let lastScene = -1;
addEventListener('keydown', e => { const k = e.key.toLowerCase(); keys.add(k); if (!started) return; if (inDialog && (k === 'e' || k === ' ' || k === 'enter')) nextLine(); else if (k === 'e' && !inMG) interact(); if (k === 'escape') { paused = !paused; toast(paused ? 'Paused' : 'Go!'); } if (k === 'p') { photo = !photo; $('hud').style.display = photo ? 'none' : 'block'; } if (k === 'm') toggleMap(); if (k === 'n') { audio.toggle(); toast('Music toggled'); } if (k === ' ' && !inMG) e.preventDefault(); });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
let dragging = false; canvas.addEventListener('pointerdown', e => { dragging = true; canvas.setPointerCapture(e.pointerId); }); canvas.addEventListener('pointerup', () => dragging = false);
canvas.addEventListener('pointermove', e => { if (!dragging && document.pointerLockElement !== canvas) return; camYaw -= e.movementX * 0.005; camPitch = Math.max(-0.1, Math.min(1.2, camPitch + e.movementY * 0.004)); });
// touch controls
const touch = { x: 0, y: 0 }; if (matchMedia('(pointer:coarse)').matches) { const mk = (t: string, css: string, fn: () => void) => { const b = document.createElement('button'); b.textContent = t; b.style.cssText = `position:fixed;${css};z-index:3;opacity:.7;font-size:26px;padding:14px 20px`; b.addEventListener('pointerdown', fn); document.body.appendChild(b); }; mk('▲', 'left:70px;bottom:130px', () => touch.y = -1); mk('▼', 'left:70px;bottom:20px', () => touch.y = 1); mk('◀', 'left:10px;bottom:75px', () => touch.x = -1); mk('▶', 'left:130px;bottom:75px', () => touch.x = 1); mk('Jump', 'right:20px;bottom:110px', () => { keys.add(' '); setTimeout(() => keys.delete(' '), 120); }); mk('E', 'right:20px;bottom:30px', () => interact()); addEventListener('pointerup', () => { touch.x = touch.y = 0; }); }

function toast(t: string) { const el = $('toast'); el.textContent = t; el.style.opacity = '1'; clearTimeout((toast as any).t); (toast as any).t = setTimeout(() => el.style.opacity = '0', 2200); }
function hud() {
  const stars = save.stars.length; const sc = sceneAt(pos.x, pos.z); const total = SCENES.length;
  $('stats').textContent = `★ ${stars}/${total * 3}   Scenes ${save.visited.length}/${total}   ⏱ ${(save.playSeconds / 60).toFixed(0)} min`;
  $('region').textContent = sc ? `${sc.regionName} — ${sc.name}` : 'Beyond the Hollow';
  const next = BEATS.find(b => !save.beats.includes(b.id)); $('quest').textContent = next ? `${ACTS[next.act - 1]} → head to ${SCENES[next.scene].name} (${SCENES[next.scene].regionName})` : 'Story complete! Collect every Glimmer Star.';
  $('meter').textContent = `Merry ${save.merry} · Mischief ${save.mischief}`;
}

// dialogue
let lines: string[] = [], li = 0, speaker = '';
function say(sp: string, l: string[]) { speaker = sp; lines = l; li = 0; inDialog = true; showLine(); }
function showLine() { const d = $('dialog'); d.style.display = 'block'; d.innerHTML = `<b>${speaker}</b><br>${lines[li]}<small>[E] continue</small>`; audio.sfx('talk'); }
function nextLine() { li++; if (li >= lines.length) { inDialog = false; $('dialog').style.display = 'none'; afterDialog?.(); afterDialog = null; } else showLine(); }
let afterDialog: (() => void) | null = null;

function persist() { save.pos = [pos.x, pos.y, pos.z]; writeSave(save); }
function award(id: string) { collected.add(id); }

function interact() {
  const it = world.nearest(pos, 7); if (!it) return toast('Nothing to interact with here');
  if (it.kind === 'star') { it.taken = true; it.mesh.visible = false; save.stars.push(parseInt(it.id.split('-')[1]) * 3 + parseInt(it.id.split('-')[2])); award(it.id); audio.sfx('star'); toast('Glimmer Star!'); persist(); return; }
  if (it.kind === 'story') {
    const beat = BEATS.find(b => b.scene === it.scene.id && !save.beats.includes(b.id));
    if (beat) { const prereq = BEATS.filter(b => b.scene < beat.scene && !save.beats.includes(b.id)); if (prereq.length > 2) { say('Narrator', [`Not yet, Grumble. The story still has ${prereq.length} earlier chapters to visit.`, ACTS[prereq[0].act - 1] + ' awaits.']); return; }
      afterDialog = () => { save.beats.push(beat.id); save.mischief += beat.mischief ?? 0; save.merry += beat.merry ?? 0; if (beat.id === 'feast') finale(); persist(); }; say(beat.speaker, beat.lines); }
    else say('Narrator', [it.scene.rhyme, `${it.scene.name}: ${it.scene.hook}`]);
    return;
  }
  if (it.kind === 'minigame') { startMG(it.scene, it); }
}
function finale() { const e = endingFor(save.mischief, save.merry); setTimeout(() => say(`ENDING: ${e.title}`, [e.text, `Merry ${save.merry}, Mischief ${save.mischief}. Thanks for playing. Keep exploring: stars and minigames remain!`]), 400); }

// minigames
let mgHandle: ReturnType<typeof MINIGAMES['snowball']['run']> | null = null; let mgRaf = 0;
function startMG(sc: SceneDef, it: { id: string }) {
  const g = MINIGAMES[sc.minigame]; if (!g) return; inMG = true; $('mg').style.display = 'flex'; $('mgtext').textContent = `${g.title} — ${g.intro} (press Enter)`;
  const c = ($('mgc') as HTMLCanvasElement); const ctx = c.getContext('2d')!;
  const wait = (e: KeyboardEvent) => { if (e.key !== 'Enter') return; removeEventListener('keydown', wait); $('mgtext').textContent = g.title; mgHandle = g.run(ctx, c.width, c.height, sc.difficulty, keys, score => endMG(g.id, g.thresholds, score, it.id)); let last = performance.now(); const loop = (t: number) => { if (!mgHandle) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; mgHandle.update(dt); mgHandle?.draw(); mgRaf = requestAnimationFrame(loop); }; mgRaf = requestAnimationFrame(loop); };
  addEventListener('keydown', wait);
  c.onclick = e => { const r = c.getBoundingClientRect(); mgHandle?.click?.((e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height); };
}
function endMG(_id: string, th: [number, number, number], score: number, itemId: string) {
  cancelAnimationFrame(mgRaf); mgHandle?.stop(); mgHandle = null; $('mg').style.display = 'none'; inMG = false; keys.clear();
  const m = medalFor(score, th); const key = itemId; const best = save.medals[key] ?? 0; if (m > best) { const gain = m - best; save.medals[key] = m; save.merry += gain * 2; } audio.sfx(m ? 'win' : 'miss');
  say('Result', [`Score ${score}. ${['No medal. Try again!', 'Bronze medal!', 'Silver medal!', 'GOLD medal!'][m]}`]); persist();
}

// map
let mapOn = false; function toggleMap() {
  let el = document.getElementById('map'); if (!el) { el = document.createElement('canvas'); el.id = 'map'; (el as HTMLCanvasElement).width = 520; (el as HTMLCanvasElement).height = 520; el.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);border:4px solid #ffd35a;border-radius:12px;z-index:4;display:none;background:#0b1030'; document.body.appendChild(el); }
  mapOn = !mapOn; el.style.display = mapOn ? 'block' : 'none'; if (!mapOn) return; const c = (el as HTMLCanvasElement).getContext('2d')!; const s = 520 / 10;
  SCENES.forEach(sc => { c.fillStyle = save.visited.includes(sc.id) ? ['#e8f1ff', '#2f7d4a', '#ff97b3', '#ffd35a', '#e08f2f', '#6cc4f2', '#ffb347', '#b8c8ee', '#6b5b95', '#ff3b5c'][sc.region] : '#1c2550'; c.fillRect(sc.gx * s + 1, sc.gz * s + 1, s - 2, s - 2); c.fillStyle = '#000'; c.font = '9px sans-serif'; if (save.visited.includes(sc.id)) c.fillText(String(sc.id + 1), sc.gx * s + 4, sc.gz * s + 12); });
  c.fillStyle = '#c8102e'; c.beginPath(); c.arc(pos.x / WORLD_SIZE * 520, pos.z / WORLD_SIZE * 520, 7, 0, 7); c.fill();
}

// movement + camera
const tmp = new THREE.Vector3(); let t0 = performance.now(), clock = 0, saveTimer = 0;
function frame(now: number) {
  requestAnimationFrame(frame); const dt = Math.min(0.05, (now - t0) / 1000); t0 = now; if (!started) { camera.position.set(70 + Math.sin(now / 6000) * 60, 40, 40); camera.lookAt(70, 18, 120); world.update(70, 70, collected); composer.render(); return; }
  if (!paused && !inMG) {
    clock += dt; save.playSeconds += dt; saveTimer += dt; if (!inDialog) {
      const f = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - touch.y, r = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0) + touch.x;
      const speed = keys.has('shift') ? 17 : 9; if (f || r) { tmp.set(r, 0, -f).normalize(); const ang = Math.atan2(tmp.x, -tmp.z) + camYaw; // camera-relative
        const dx = Math.sin(ang), dz = -Math.cos(ang); pos.x += dx * speed * dt; pos.z += dz * speed * dt; yaw = Math.atan2(dx, dz); }
      if (keys.has(' ')) { if (grounded) { vy = 13; grounded = false; jumps = 1; audio.sfx('jump'); } else if (vy < 0) vy = Math.max(vy, -3.2); /* glide with umbrella */ }
    }
    pos.x = Math.max(2, Math.min(WORLD_SIZE - 2, pos.x)); pos.z = Math.max(2, Math.min(WORLD_SIZE - 2, pos.z));
    vy -= 32 * dt; pos.y += vy * dt; const gh = heightAt(pos.x, pos.z); if (pos.y <= gh) { pos.y = gh; vy = 0; grounded = true; } else if (pos.y > gh + 0.3) grounded = false; void jumps;
    player.position.copy(pos); player.rotation.y = yaw; player.rotation.z = Math.sin(clock * 12) * (grounded && (keys.has('w') || keys.has('a') || keys.has('s') || keys.has('d')) ? 0.08 : 0);
    const dx = pos.x - pickle.position.x, dz = pos.z - pickle.position.z, d = Math.hypot(dx, dz); if (d > 3.2) { pickle.position.x += dx / d * Math.min(d - 3, 11 * dt); pickle.position.z += dz / d * Math.min(d - 3, 11 * dt); } pickle.position.y = heightAt(pickle.position.x, pickle.position.z) + Math.abs(Math.sin(clock * 9)) * (d > 3.5 ? 0.4 : 0); pickle.rotation.y = Math.atan2(dx, dz);
    const sc = sceneAt(pos.x, pos.z); if (sc && sc.id !== lastScene) { lastScene = sc.id; audio.setBiome(sc.biome); if (!save.visited.includes(sc.id)) { save.visited.push(sc.id); toast(`${sc.regionName}: ${sc.name}`); persist(); } scene.fog = scene.fog as THREE.FogExp2; (scene.fog as THREE.FogExp2).density = { clear: 0.004, snow: 0.0065, blizzard: 0.014, fog: 0.018 }[sc.weather]; }
    world.update(pos.x, pos.z, collected); world.animate(clock); if (saveTimer > 15) { saveTimer = 0; persist(); }
    const near = world.nearest(pos, 7); if (near && !inDialog) $('help').textContent = `[E] ${near.kind === 'star' ? 'Grab star' : near.kind === 'minigame' ? 'Play minigame' : 'Talk / story'}`; else $('help').textContent = 'WASD move · Shift run · Space jump/glide · E interact · M map · P photo · N music · Esc pause';
  }
  // camera follow
  const dist = 12; const target = tmp.set(pos.x, pos.y + 3, pos.z); const cx = target.x + Math.sin(camYaw) * Math.cos(camPitch) * dist, cz = target.z + Math.cos(camYaw) * Math.cos(camPitch) * dist; const cy = Math.max(target.y + Math.sin(camPitch) * dist, heightAt(cx, cz) + 2);
  camera.position.lerp(new THREE.Vector3(cx, cy, cz), 1 - Math.pow(0.0005, dt)); camera.lookAt(target);
  if (keys.has('q')) camYaw += 1.8 * dt; if (keys.has('z')) camYaw -= 1.8 * dt;
  sun.position.set(pos.x - 80, 120, pos.z + 60); sun.target.position.copy(pos);
  const sp = snowGeo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < SN; i++) { let y = sp.getY(i) - dt * 7; if (y < -2) y = 60; sp.setY(i, y); } sp.needsUpdate = true; snow.position.set(pos.x, pos.y, pos.z);
  hud(); composer.render();
}
requestAnimationFrame(frame);

function begin(cont: boolean) { if (!cont) { save = emptySave(); collected.clear(); } else pos.set(...save.pos); pos.set(save.pos[0], heightAt(save.pos[0], save.pos[2]) + 1, save.pos[2]); started = true; $('title').style.display = 'none'; audio.start(); if (!cont) { afterDialog = () => { save.beats.push('wake'); persist(); }; say('Narrator', BEATS[0].lines); } (window as any).__game = { save, pos, SCENES }; }
$('start').onclick = () => begin(false); if (loadSave() && loadSave()!.beats.length + loadSave()!.visited.length > 0) { ($('cont') as HTMLElement).style.display = ''; $('cont').onclick = () => begin(true); }
void CELL;
