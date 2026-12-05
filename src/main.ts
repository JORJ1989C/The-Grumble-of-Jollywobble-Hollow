import * as THREE from 'three';
import './ios.css';
import './ui-plus.css';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { SCENES, CELL, sceneAt, MG_TITLES, hasChallenge, type SceneDef } from './data/scenes';
import { ACTS, BEATS, endingFor } from './data/story';
import { World, heightAt, WORLD_SIZE } from './game/world';
import { audio } from './game/audio';
import { getGfx, GFX_ORDER, PRESETS, DEFAULT_GFX } from './game/graphics';
import { emptySave, loadSave, writeSave, medalFor, type SaveData } from './game/save';
import type { MiniGame } from './minigames/types';
import { installErrorLog, DebugOverlay } from './game/debug';
import { Atmosphere } from './game/atmosphere';
import { spawnNpcs, updateNpcs, type Npc } from './game/npcs';
import { newAchievements, ACHIEVEMENTS, SIDE_QUESTS, questProgress } from './game/progress';
import * as UI from './game/ui';
import * as UI2 from './game/ui2';
import { ACTIONS, keyOf } from './game/keys';
import { Particles } from './game/particles';
import { setLang } from './game/i18n';
import { CAST } from './game/cast';
import { createStylePass, swayTime, updateWindows, Puffs } from './game/cozy';
import { plant } from './game/ground';
import { installUiExtras } from './game/uiextras';
import { Challenges, checkPhoto, cardName } from './game/challenges';
import { SHOP, todayKey, dailyChallenge } from './game/progress';
import { initMobile, isTouchEnabled } from './game/mobile';
import { createGrumble, createJax, type Pose } from './game/characters';

const $ = (id: string) => document.getElementById(id)!;
const canvas = $('game') as HTMLCanvasElement;
installErrorLog();
if (!canvas.getContext('webgl2')) { $('title').innerHTML = '<h1>WebGL 2 is needed</h1><p>This game draws in 3D with WebGL 2, which this browser or device has switched off or does not support. Try updating your browser, turning on hardware acceleration, or opening the page in Safari (iOS 15+), Chrome, Edge or Firefox.</p>'; throw new Error('WebGL2 unavailable'); }
const coarse = matchMedia('(pointer:coarse)').matches;
const gfx = getGfx(loadSave()?.settings.graphics); const low = !gfx.shadows; void coarse;
{ const sel = $('gfx') as HTMLSelectElement; sel.innerHTML = GFX_ORDER.map(id => `<option value="${id}" ${id === gfx.id ? 'selected' : ''}>${PRESETS[id].label}${id === DEFAULT_GFX ? ' (default)' : ''}</option>`).join(''); sel.onchange = () => { const sv = loadSave() ?? emptySave(); sv.settings.graphics = sel.value; writeSave(sv); location.reload(); }; }
UI.injectCss(); const hudEls = UI.mountHud();

const renderer = new THREE.WebGLRenderer({ canvas, antialias: gfx.aa, powerPreference: 'high-performance' });
let pr = Math.min(devicePixelRatio, gfx.pr); renderer.setPixelRatio(pr); renderer.shadowMap.enabled = gfx.shadows; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ctxLost = true; }); canvas.addEventListener('webglcontextrestored', () => { ctxLost = false; world.rebuild(); toast('Graphics restored'); });
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x14204f); scene.fog = new THREE.FogExp2(0x2a3c7a, 0.003);
const camera = new THREE.PerspectiveCamera(60, 1, 0.5, gfx.far);
const hemi = new THREE.HemisphereLight(0xd8e6ff, 0x9a7a78, 1.55); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe2b0, 2.1); sun.position.set(-80, 120, 60); sun.castShadow = gfx.shadows; sun.shadow.radius = 4; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.6; sun.shadow.mapSize.set(gfx.shadowSize, gfx.shadowSize); Object.assign(sun.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 1, far: 400 }); sun.shadow.bias = -0.0004; scene.add(sun, sun.target);
const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), gfx.bloom, 0.6, 0.85); if (gfx.bloom > 0) composer.addPass(bloom); const stylePass = createStylePass(gfx.outline ? 0.16 : 0.0); if (gfx.bloom > 0) composer.addPass(stylePass); composer.addPass(new OutputPass());
function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); composer.setSize(w, h); stylePass.uniforms.res.value.set(w * pr, h * pr); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250)); window.visualViewport?.addEventListener('resize', resize); resize();
const atmo = new Atmosphere(scene, hemi, sun, gfx.particles);
// twinkling stars
{ const g = new THREE.BufferGeometry(); const p: number[] = []; for (let i = 0; i < 700; i++) { const a = Math.random() * 6.28, b = Math.random() * 1.2; p.push(Math.cos(a) * Math.cos(b) * 700, Math.sin(b) * 700 + 40, Math.sin(a) * Math.cos(b) * 700); } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); (window as any).__stars = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2, fog: false, transparent: true })); scene.add((window as any).__stars); }
const SN = gfx.snow; const snowPos = new Float32Array(SN * 3); for (let i = 0; i < SN; i++) { snowPos[i * 3] = (Math.random() - 0.5) * (gfx.id === 'super' ? 170 : 120); snowPos[i * 3 + 1] = Math.random() * 60; snowPos[i * 3 + 2] = (Math.random() - 0.5) * 120; }
const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3)); const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0.85, depthWrite: false })); scene.add(snow);
const trail: { m: THREE.Mesh; life: number }[] = []; const trailGeo = new THREE.SphereGeometry(0.25, 6, 5), trailMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
const world = new World(scene); world.gfx = gfx; const dbg = new DebugOverlay(renderer, () => ({ chunks: world.chunks.size, pending: world.pending.length, pr: pr.toFixed(2), gfx: gfx.id, errors: 0 }));

const grumble = createGrumble(gfx.sprite), jaxRig = createJax(gfx.sprite); const player = grumble.group; const pickle = jaxRig.group; scene.add(player, pickle);
function setHat(id: string) { grumble.setHat?.(null); const red = new THREE.MeshStandardMaterial({ color: 0xc8102e }), gold = new THREE.MeshStandardMaterial({ color: 0xffd35a, emissive: 0xffd35a, emissiveIntensity: 0.5 }); const g = new THREE.Group();
  if (id === 'cap') { const c = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.2, 10), red); c.position.set(0, 3.2, 0); c.rotation.z = 0.25; const p = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff })); p.position.set(-0.25, 3.75, 0); g.add(c, p); }
  else if (id === 'topper') { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.8, 12), new THREE.MeshStandardMaterial({ color: 0x111122 })); a.position.y = 3.2; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 14), a.material); b.position.y = 2.8; g.add(a, b); }
  else if (id === 'antlers') { const m = new THREE.MeshStandardMaterial({ color: 0x8a5a2b }); for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.9, 6), m); a.position.set(0.4 * s, 3.1, 0); a.rotation.z = -0.5 * s; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.5, 6), m); b.position.set(0.65 * s, 3.35, 0); b.rotation.z = -1.1 * s; g.add(a, b); } }
  else if (id === 'crown') { const c = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.09, 6, 14), gold); c.position.y = 3; c.rotation.x = Math.PI / 2; g.add(c); for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 5), gold); const a = i / 5 * 6.28; t.position.set(Math.cos(a) * 0.5, 3.2, Math.sin(a) * 0.5); g.add(t); } }
  else if (id === 'halo') { const h = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 6, 20), gold); h.position.y = 3.5; h.rotation.x = Math.PI / 2; h.name = 'halo'; g.add(h); }
  else return; g.children.forEach(c => { c.position.y -= 2.9; }); grumble.setHat?.(g); }

// state
let save: SaveData = loadSave() ?? emptySave(); let started = false, paused = false, inMG = false, inDialog = false, photo = false, mapOn = false;
const collected = new Set<string>();
const starId = (n: number) => `star-${Math.floor(n / 3)}-${n % 3}`; const rebuildCollected = () => { collected.clear(); save.stars.forEach(n => collected.add(starId(n))); save.secrets.forEach(id => collected.add(id)); };
rebuildCollected();
let ctxLost = false; const keys = new Set<string>(); const pos = new THREE.Vector3(...save.pos); const vel = new THREE.Vector3(); let vy = 0, grounded = false, yaw = 0, camYaw = 0, camPitch = 0.35, camDist = 12, lastScene = -1, coyote = 0, jumpBuf = 0, jumpsLeft = 2, dash = 0, dashCd = 0, glide = 1, shake = 0, stepT = 0, bobT = 0, squash = 1, clock = 0, saveTimer = 0, achT = 0, fpsAcc = 0, fpsN = 0, wave = 0, throwCd = 0, secretCode = '';
const balls: { m: THREE.Mesh; v: THREE.Vector3; life: number }[] = []; let npcs: Npc[] = []; const npcGroup = new THREE.Group(); scene.add(npcGroup); let npcScene = -1; const toastQ: string[] = []; let toastBusy = false; let sniff: THREE.Vector3 | null = null; let sniffT = 0;
const FILTERS = ['none', 'sepia(.7) contrast(1.1)', 'grayscale(1) contrast(1.2)', 'saturate(1.7) contrast(1.05)', 'blur(0.6px) brightness(1.15) saturate(1.2)']; let filt = 0;

function disposeTree(o: THREE.Object3D) { o.traverse(c => { const m = c as THREE.Mesh; if (m.geometry) m.geometry.dispose(); const mt = m.material as THREE.Material | THREE.Material[] | undefined; if (mt) (Array.isArray(mt) ? mt : [mt]).forEach(x => x.dispose()); }); }
let ewma = 16.7, baseMs = 0, playMs = 0;
/** Continuous dynamic resolution plus a thermal guard: slow frames lower the pixel ratio a step at a time, fast frames raise it back. */
function adaptQuality() {
  const target = save.settings.batterySaver ? 33.3 : 16.7; playMs += 1000; if (started && playMs > 60000 && !baseMs) baseMs = ewma;
  if (ewma > target * 1.3 && pr > 0.5) { pr = Math.max(0.5, pr - 0.1); resize(); } else if (ewma < target * 0.85 && pr < gfx.pr) { pr = Math.min(gfx.pr, pr + 0.05); resize(); }
  if (baseMs && playMs > 240000 && ewma > baseMs * 1.45 && pr <= 0.7 && !save.settings.batterySaver) { save.settings.batterySaver = true; toast('Your device is running hot: Battery saver (30 fps) is on'); persist(); } // thermal throttling heuristic
}
function applySettings() { const s = save.settings; setLang(s.lang); syncTouch(); camera.fov = s.fov; camera.updateProjectionMatrix(); audio.setVolume(s.volume); $('dialog').style.fontSize = s.subtitle + 'px'; document.body.classList.toggle('reduced', s.reducedMotion); const bc = document.body.classList; bc.toggle('hc', s.highContrast); bc.toggle('lefty', s.leftHanded); for (const m of ['protan', 'deutan', 'tritan']) bc.toggle('cb-' + m, s.colorblind === m); document.body.style.setProperty('--ts', String(s.touchScale)); document.body.style.setProperty('--to', String(s.touchOpacity)); }
const buzz = (ms = 15) => { try { navigator.vibrate?.(ms); } catch { /* unsupported */ } };
installUiExtras(buzz);
function toast(t: string) { buzz(10); toastQ.push(t); if (!toastBusy) pump(); }
function pump() { const t = toastQ.shift(); if (!t) { toastBusy = false; $('toast').style.opacity = '0'; return; } toastBusy = true; const el = $('toast'); el.textContent = t; el.style.opacity = '1'; setTimeout(pump, 2000); }
function persist() { save.pos = [pos.x, pos.y, pos.z]; writeSave(save); }
addEventListener('pagehide', () => { if (started) persist(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && started) { persist(); } });

const kb = (id: string) => keyOf(save.settings, id);
const openPanel = (name: string) => {
  const back = () => openPause();
  if (name === 'options') UI2.showOptions(save, applySettings, d => { save = d; rebuildCollected(); persist(); sessionStorage.setItem('autocont', '1'); location.reload(); }, back);
  else if (name === 'arcade') { UI2.showArcade(Object.entries(MG_TITLES), id => { const sc = SCENES.find(x => x.minigame === id); if (sc) { UI.hidePanels(); paused = false; void startMG(sc, { id: 'arcade-' + id }); } }, back); }
  else if (name === 'shop') UI2.showShop(save, buy, back);
  else if (name === 'keys') UI2.showKeybinds(save, () => { persist(); }, back);
  else if (name === 'journal') UI2.showJournal(save, Object.keys(MG_TITLES), back);
  else if (name === 'jukebox') UI2.showJukebox(['square','forest','peak','lake','village','cave','market','meadow'].map(id => ({ id, name: id[0].toUpperCase() + id.slice(1) + ' theme', unlocked: true })), id => audio.setBiome(id), () => audio.setBiome(lastBiome), back);
  else if (name === 'diag') { UI.hidePanels(); paused = false; dbg.toggle(); }
};
function nextSteps(): string[] {
  const out: string[] = []; const nb = BEATS.find(b => !save.beats.includes(b.id)); if (nb) out.push(`Story: go to ${SCENES[nb.scene].name} (${SCENES[nb.scene].regionName}). Follow the gold beam.`); else out.push('Story complete! Collect every Glimmer Star.');
  const sc = sceneAt(pos.x, pos.z); if (sc) { const here = save.stars.filter(i => Math.floor(i / 3) === sc.id).length; if (here < 3) out.push(`Here: find ${3 - here} more Glimmer Star${3 - here > 1 ? 's' : ''} (press B and Jax sniffs one out).`); else if (hasChallenge(sc) && !save.challenges.includes('ch-' + sc.id)) out.push('Here: try the blue challenge beacon for coins and a card.'); else if (sc.minigame !== 'none' && (save.medals['mg-' + sc.id] ?? 0) < 3) out.push(`Here: beat the ${MG_TITLES[sc.minigame]} for a better medal.`); else out.push('This scene is done. Try the next one!'); }
  if (dailyOpen()) { const g = dailyChallenge(todayKey(), Object.keys(MG_TITLES)).game; const where = SCENES.find(x => x.minigame === g); out.splice(1, 0, `Daily: play ${MG_TITLES[g]}${where ? ' at ' + where.name : ''} for +10 coins.`); }
  out.push(`You have ${save.coins} coins. Esc → Shop for hats and scarves.`); return out.slice(0, 3);
}
function openPause() { UI.hidePanels(); UI2.showPause(save, { onChange: applySettings, onGfx: (id: string) => { save.settings.graphics = id; persist(); sessionStorage.setItem('autocont', '1'); location.reload(); }, onReset: () => { save = emptySave(); rebuildCollected(); persist(); location.reload(); }, onHat: id => { save.hat = id; setHat(id); persist(); }, onResume: () => { UI.hidePanels(); paused = false; }, next: nextSteps, open: openPanel }); }
function buy(id: string): string {
  const it = SHOP.find(x => x.id === id); if (!it) return 'Unknown item';
  if (!save.settings.unlockAll && !save.owned.includes(id)) { if (save.coins < it.price) return `Need ${it.price - save.coins} more coins`; save.coins -= it.price; save.owned.push(id); }
  if (it.kind === 'hat') { save.hat = it.value; setHat(it.value); } else if (it.kind === 'scarf') { save.outfit.scarf = it.value; grumble.setColor?.('scarf', it.value); } else { save.outfit.collar = it.value; jaxRig.setColor?.('collar', it.value); }
  audio.sfx('win'); persist(); return `Equipped ${it.name}`;
}
function reward(coins0: number, card?: string) { const coins = Math.round(coins0 * mech().coin); save.coins += coins; toast(`+${coins} coins${card ? ` · new card: ${card}` : ''}`); if (card && !save.cards.includes(card)) save.cards.push(card); persist(); }
interface Mech { speed: number; jump: number; gravity: number; glide: number; dashCd: number; wind: number; coin: number; reveal: number; sled: number; desc: string }
const M0: Mech = { speed: 1, jump: 1, gravity: 1, glide: 1, dashCd: 1, wind: 0, coin: 1, reveal: 1, sled: 1, desc: '' };
const MECH: Mech[] = [
  { ...M0, wind: 1, sled: 1.2, desc: 'Gusting winds shove you around. Sleds fly here.' }, { ...M0, glide: 1.8, desc: 'Tall trees: you glide much longer.' },
  { ...M0, speed: 0.88, jump: 1.22, desc: 'Sticky sugar: slower, but extra bouncy.' }, { ...M0, coin: 1.25, desc: 'Festival crowds tip well: +25% coins.' },
  { ...M0, dashCd: 0.45, desc: 'Gear-powered: your dash recharges twice as fast.' }, { ...M0, sled: 1.5, desc: 'Slippery ice and the fastest sleds in the Hollow.' },
  { ...M0, glide: 2.4, desc: 'Warm updrafts: glide almost forever.' }, { ...M0, gravity: 0.62, desc: 'Cloud Docks: low gravity. Jump far!' },
  { ...M0, reveal: 1.9, desc: 'Dark caves: Jax sniffs out secrets from much farther away.' }, { ...M0, speed: 1.12, desc: 'Thin air: you run faster.' },
];
let curRegion = 0; const mech = () => MECH[curRegion] ?? M0;
let beamFlash = 0; let smA = 0, smB = 0; let boostT = 0; let lastBiome = 'square', sledOn = false, climbCd = 0;
const particles = new Particles(scene);
const chCtx = { scene, pos, save: () => save, toast, persist, sfx: (k: Parameters<typeof audio.sfx>[0]) => audio.sfx(k), world, camera, particles, jaxPos: () => pickle.position, npcPositions: () => npcs.map(n => n.mesh.position), night: () => atmo.night, reward };
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 160, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd35a, transparent: true, opacity: 0.38, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); beam.visible = false; beam.renderOrder = 5; scene.add(beam);
const beamRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.18, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffd35a, transparent: true, opacity: 0.7, depthWrite: false, fog: false })); beamRing.rotation.x = Math.PI / 2; beamRing.visible = false; scene.add(beamRing);
function objectiveTarget(): THREE.Vector3 | null {
  if (!save.tutorial.includes('talk') && !save.tutorial.includes('all') && npcs.length) { let b: Npc | null = null, bd = 1e9; for (const n of npcs) { const d = n.mesh.position.distanceTo(pos); if (d < bd) { bd = d; b = n; } } if (b) return b.mesh.position; }
  const nb = BEATS.find(x => !save.beats.includes(x.id)); if (!nb) return null; const sc2 = SCENES[nb.scene];
  for (const c of world.chunks.values()) for (const i of c.items) if (i.kind === 'story' && i.scene.id === sc2.id) return i.pos;
  return new THREE.Vector3(sc2.gx * CELL + CELL / 2, heightAt(sc2.gx * CELL + CELL / 2, sc2.gz * CELL + CELL / 2), sc2.gz * CELL + CELL / 2);
}
const chal = new Challenges(chCtx);
const smoke = new Puffs(scene, 90, 0xd8d8e0, 2.4, 3.6, 0.32), breath = new Puffs(scene, 30, 0xffffff, 0.55, 1.1, 0.4);
const fireLight = new THREE.PointLight(0xff8a2a, 0, 38, 1.6); scene.add(fireLight); let smokeT = 0, breathT = 0;
function cozyUpdate(dt: number, sc: SceneDef | undefined, sp: number) {
  swayTime.value = Math.floor(clock * 12) / 12; updateWindows(atmo.night); stylePass.uniforms.time.value = clock % 100;
  smokeT -= dt; if (smokeT <= 0) { smokeT = 0.28; for (const c of world.chunks.values()) if (c.chimney && Math.abs(c.scene.gx - Math.floor(pos.x / CELL)) <= 1 && Math.abs(c.scene.gz - Math.floor(pos.z / CELL)) <= 1) smoke.emit(c.chimney.x, c.chimney.y, c.chimney.z, 0.5, 0.2); }
  breathT -= dt; if (breathT <= 0 && sc && sp < 6 && sc.weather !== 'clear') { breathT = 2.4; const f = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)); breath.emit(pos.x + f.x * 0.9, pos.y + 2.7, pos.z + f.z * 0.9, f.x * 0.9, f.z * 0.9); }
  smoke.update(dt); breath.update(dt);
  const h = sc ? world.chunks.get(sc.id)?.hearth : undefined; const hd = h ? Math.hypot(h.x - pos.x, h.z - pos.z) : 1e9;
  if (h && hd < 42) { fireLight.position.set(h.x, h.y + 3, h.z); fireLight.intensity = (1 - hd / 42) * (28 + Math.sin(clock * 11) * 5 + Math.sin(clock * 23) * 3); audio.crackle(dt, 1 - hd / 42); } else fireLight.intensity = 0;
}
function restAtHearth(it: { scene: SceneDef }) {
  const key = 'rest:' + it.scene.id; const first = !save.npcStage[key]; save.npcStage[key] = 1; atmo.setTime(0.52); vel.set(0, 0, 0); wave = 2.4; particles.confetti(pos);
  if (first) { save.merry += 1; save.coins += 2; }
  say('Cozy fire', ['You sit by the crackling fire. Jax curls up against your boots.', 'Hot cocoa, warm light, falling snow. The whole sky turns to golden hour.', first ? 'Rested and happy: +1 Merry, +2 coins.' : 'It is just as cozy the second time.']); persist();
}
let idleT = 0, hintT = 0;
const TUT: { id: string; text: (t: boolean) => string; done: () => boolean }[] = [
  { id: 'move', text: t => t ? 'Drag the left stick to walk around' : 'Walk with W A S D or the arrow keys', done: () => vel.length() > 2 },
  { id: 'look', text: t => t ? 'Drag on the right side of the screen to look around' : 'Hold the mouse button and drag to look around', done: () => Math.abs(camYaw - tutYaw0) > 0.6 },
  { id: 'jump', text: t => t ? 'Tap JUMP, and tap again in the air for a double jump' : 'Press Space to jump. Press again in the air to double jump', done: () => !grounded },
  { id: 'talk', text: t => t ? 'Walk up to the glowing Wobbler and tap E to chat' : 'Follow the gold beam to a character and press E to chat', done: () => save.talked > 0 },
  { id: 'star', text: t => t ? 'Grab a Glimmer Star (they float and sparkle). Walk into one' : 'Find a floating Glimmer Star and walk into it. Press B to have Jax sniff one out', done: () => save.stars.length > 0 },
  { id: 'game', text: t => t ? 'Walk to a glowing minigame pad and tap E to play' : 'Walk to a glowing minigame pad and press E to play', done: () => Object.keys(save.bestMG).length > 0 },
  { id: 'map', text: t => t ? 'Tap MAP to see where you are' : 'Press M to open the map, Tab for your journal', done: () => mapOn },
];
let tutYaw0 = 0, coachEl: HTMLElement | null = null;
function tutorialStep() {
  const tu = save.tutorial; if (tu.includes('all')) { coachEl?.remove(); coachEl = null; return; }
  if (!coachEl) { coachEl = document.createElement('div'); coachEl.id = 'coach'; document.body.appendChild(coachEl); tutYaw0 = camYaw; }
  const touchOn = isTouchEnabled(save.settings.touchControls);
  for (const st of TUT) if (!tu.includes(st.id) && st.done()) { tu.push(st.id); audio.sfx('star'); persist(); }
  const cur = TUT.find(x => !tu.includes(x.id)); const doneN = TUT.filter(x => tu.includes(x.id)).length;
  if (!cur) { tu.push('all'); reward(5); toast('Tutorial complete! You know the basics.'); coachEl.remove(); coachEl = null; return; }
  coachEl.style.display = inMG || inDialog || paused || photo ? 'none' : 'block';
  coachEl.innerHTML = `<small>Getting started ${doneN + 1}/${TUT.length}</small><b>${cur.text(touchOn)}</b><span class="skip">[Y] skip tutorial</span><div class="bar"><i style="width:${doneN / TUT.length * 100}%"></i></div>`;
}
const tutShown = new Set<string>(); void tutShown;
function objectiveHint() { const b = BEATS.find(x => !save.beats.includes(x.id)); if (!b) return; const sc = SCENES.find(x => x.id === b.scene); if (!sc) return; const tx = sc.gx * CELL + CELL / 2, tz = sc.gz * CELL + CELL / 2; const dx = tx - pos.x, dz = tz - pos.z; const ang = Math.atan2(dx, -dz) - (-camYaw); const dirs = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west']; void ang; const compass = dirs[(Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) + 8) % 8]; toast(`Hint: the story continues at ${sc.name}, about ${Math.round(Math.hypot(dx, dz))}m ${compass}`); }
/** Pacing: a small surprise every few minutes so something new always arrives. */
interface Milestone { id: string; who: string; when: () => boolean; item?: string; coins?: number; lines: string[] }
const MILESTONES: Milestone[] = [
  { id: 'm-3v', who: 'kermit', when: () => save.visited.length >= 3, item: 'scarf:blue', lines: ['Hi-ho! Three scenes already? Take this blue scarf, a gift from the Hollow.', 'Wear it from the shop menu (Esc, then Shop).'] },
  { id: 'm-10s', who: 'rudolph', when: () => save.stars.length >= 10, item: 'hat:beanie', lines: ['Ten Glimmer Stars! That calls for a hat. A striped beanie, warm and a bit ridiculous.'] },
  { id: 'm-10v', who: 'rugby', when: () => save.visited.length >= 10, item: 'collar:red', lines: ['Ten scenes! Jax deserves a collar. Red suits dogs who bark at weather.'] },
  { id: 'm-30s', who: 'sam', when: () => save.stars.length >= 30, coins: 20, lines: ['Thirty stars. Somebody is sparkling. Here are 20 coins for the shop.'] },
  { id: 'm-5c', who: 'emmet', when: () => save.challenges.length >= 5, coins: 15, lines: ['Five challenges won! A washtub bass and 15 coins for you.'] },
  { id: 'm-25v', who: 'hermey', when: () => save.visited.length >= 25, item: 'scarf:gold', lines: ['A quarter of the Hollow explored. A gold scarf, because you deserve a little shine.'] },
  { id: 'm-3x', who: 'bleep', when: () => save.secrets.length >= 3, item: 'scarf:green', lines: ['BLEEP. Three secrets found. Reward: green scarf. BLEEP.'] },
  { id: 'm-50v', who: 'scrooge', when: () => save.visited.length >= 50, item: 'hat:chef', lines: ['Fifty scenes... humbug. Fine. Impressive. Have a chef hat. Do not tell anyone I said so.'] },
  { id: 'm-100s', who: 'ralphie', when: () => save.stars.length >= 100, item: 'hat:flower', lines: ['A hundred stars! A flower crown is not a BB gun, but it is close.'] },
  { id: 'm-75v', who: 'yukon', when: () => save.visited.length >= 75, coins: 50, lines: ['Seventy-five scenes! Found gold at last: 50 coins. Bumbles bounce, friend!'] },
];
let msT = 0, nextVisit = save.playSeconds + 240, lastCelebrate = save.playSeconds - 999;
function pacingTick(dt: number) {
  msT += dt; if (msT < 1 || inDialog || inMG || paused || photo || !started) return; msT = 0; if (save.playSeconds - lastCelebrate < 20) return;
  const ms = MILESTONES.find(m => !save.npcStage[m.id] && m.when());
  if (ms) { save.npcStage[ms.id] = 1; lastCelebrate = save.playSeconds; const sp = CAST.find(c => c.id === ms.who); const extra: string[] = [];
    if (ms.item && !save.owned.includes(ms.item)) { save.owned.push(ms.item); const it = SHOP.find(x => x.id === ms.item); extra.push(`New item unlocked: ${it?.name ?? ms.item}.`); }
    if (ms.coins) { save.coins += ms.coins; extra.push(`+${ms.coins} coins.`); }
    particles.confetti(pos); audio.sfx('achieve'); say(sp?.name ?? 'A friend', [...ms.lines, ...extra]); persist(); return; }
  if (save.playSeconds > nextVisit) { const unmet = CAST.filter(c => !save.npcStage['met:' + c.id]); const sp = unmet[Math.floor(Math.random() * unmet.length)]; nextVisit = save.playSeconds + 240; lastCelebrate = save.playSeconds;
    if (sp) { save.npcStage['met:' + sp.id] = 1; save.coins += 2; particles.confetti(pos); audio.sfx('win'); say(sp.name, [sp.line, `(${sp.name} pops by from ${sp.show} and leaves 2 coins. ${CAST.length - unmet.length + 1}/${CAST.length} guests met.)`]); persist(); } }
}
let padPrev = [false, false, false, false];
function pollPad() { const o = { x: 0, y: 0, jump: false, act: false, dash: false, throw: false }; const g = navigator.getGamepads?.().find(x => x); if (!g) return o; const dz = (v: number) => (Math.abs(v) < 0.18 ? 0 : v); o.x = dz(g.axes[0] ?? 0); o.y = -dz(g.axes[1] ?? 0); const b = [0, 2, 1, 3].map(i => !!g.buttons[i]?.pressed); o.jump = b[0] && !padPrev[0]; o.act = b[1] && !padPrev[1]; o.dash = b[2] && !padPrev[2]; o.throw = b[3] && !padPrev[3]; padPrev = b; camYaw += dz(g.axes[2] ?? 0) * 0.04; camPitch = Math.max(0.05, Math.min(1.2, camPitch + dz(g.axes[3] ?? 0) * 0.03)); return o; }
function interactOnce() { if (inDialog) nextLine(); else if (!inMG) interact(); }
function takePhoto() { const sc = sceneAt(pos.x, pos.z); if (!sc) return; audio.sfx('click'); shake = 0; const got = checkPhoto(chCtx, sc.id); if (chal.shoot()) toast('Perfect shot!'); else if (got.length) toast(`Photographed: ${got.join(', ')}`); else toast('Click! (nothing special in frame)'); persist(); }
function toggleSled() { const sc = sceneAt(pos.x, pos.z); if (!sledOn && !(sc && ['lake', 'peak', 'forest', 'meadow'].includes(sc.biome))) return toast('Sleds need snowy slopes'); sledOn = !sledOn; toast(sledOn ? 'Sled on! Slide downhill.' : 'Sled off'); }
function doSecret(it: { id: string; mesh: THREE.Object3D; taken?: boolean }) { it.taken = true; it.mesh.visible = false; if (!save.secrets.includes(it.id)) { save.secrets.push(it.id); reward(10); particles.confetti(pos); audio.sfx('achieve'); toast('You found a hidden secret!'); checkProgress(); } collected.add(it.id); }
addEventListener('keydown', e => {
  const k = e.key.toLowerCase(); keys.add(k); if (k === 'f3') { e.preventDefault(); dbg.toggle(); return; } if (!started) return;
  if (document.getElementById('keys')?.style.display === 'block') return;
  if (k.length === 1) { secretCode = (secretCode + k).slice(-6); if (secretCode.endsWith('jax')) { toast('Jax does a happy spin! (secret: +2 Merry)'); save.merry += 2; wave = 2; audio.sfx('bark'); secretCode = ''; } }
  if (inDialog && (k === 'e' || k === ' ' || k === 'enter' || k === kb('interact'))) { nextLine(); return; }
  if (k === 'escape') { if (inMG) { quitMG(); return; } if (UI.isPanelOpen()) { UI.hidePanels(); paused = false; return; } paused = !paused; if (paused) openPause(); else UI.hidePanels(); return; }
  if (k === 'y' && !save.tutorial.includes('all') && !inDialog) { save.tutorial.push('all'); toast('Tutorial skipped'); persist(); }
  if (inMG) return;
  if (photo && (k === 'enter')) { takePhoto(); return; }
  const a = ACTIONS.find(x => keyOf(save.settings, x.id) === k)?.id;
  if (a === 'interact') interact();
  if (a === 'photo') { photo = !photo; $('hud').style.display = photo ? 'none' : 'block'; ['compass', 'minimap', 'fps'].forEach(i => $(i).style.display = photo ? 'none' : 'block'); if (!photo) { /* leaving photo mode */ } }
  if (a === 'filter') { filt = (filt + 1) % FILTERS.length; canvas.style.filter = FILTERS[filt]; toast(['Filter: none', 'Filter: storybook sepia', 'Filter: noir', 'Filter: vivid', 'Filter: dreamy'][filt]); }
  if (a === 'map') toggleMap(); if (a === 'music') { audio.toggle(); toast('Music toggled'); } if (a === 'time') { atmo.setTime(atmo.night > 0.5 ? 0.3 : 0.75); toast('Time skipped'); }
  if (a === 'journal') { e.preventDefault(); if (document.getElementById('questlog')?.style.display === 'block') UI.hidePanels(); else UI2.showJournal(save, Object.keys(MG_TITLES), () => UI.hidePanels()); }
  if (a === 'stats') { if (document.getElementById('stats-panel')?.style.display === 'block') UI.hidePanels(); else UI2.showStatsPanel(save); }
  if (a === 'help') { if (document.getElementById('controls')?.style.display === 'block') UI.hidePanels(); else UI.showControls(); }
  if (a === 'dash' && dashCd <= 0 && !inDialog) { dash = 0.22; dashCd = 1.1 * mech().dashCd; audio.sfx('dash'); } if (a === 'throw' && throwCd <= 0 && !inDialog) throwBall(); if (a === 'bark') bark(); if (a === 'wave') { wave = 1.4; toast('Grumble waves. Grudgingly.'); }
  if (a === 'sled') toggleSled();
  if (a === 'hint') { objectiveHint(); beamFlash = 6; }
  if (a === 'jump') { e.preventDefault(); jumpBuf = 0.15; }
  if (k === ' ' && a !== 'jump') e.preventDefault();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
let dragging = false, camPtr = -1, lastPX = 0, lastPY = 0;
canvas.addEventListener('pointerdown', e => { dragging = true; camPtr = e.pointerId; lastPX = e.clientX; lastPY = e.clientY; try { canvas.setPointerCapture(e.pointerId); } catch { /* ignore */ } });
const endDrag = (e: PointerEvent) => { if (e.pointerId === camPtr) { dragging = false; camPtr = -1; } }; canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
canvas.addEventListener('pointermove', e => { if (!dragging || e.pointerId !== camPtr) return; const dx = e.clientX - lastPX, dy = e.clientY - lastPY; lastPX = e.clientX; lastPY = e.clientY; const st = save.settings; const k = e.pointerType === 'touch' ? 1.5 : 1; camYaw -= dx * 0.005 * st.sensitivity * k; camPitch = Math.max(-0.1, Math.min(1.25, camPitch + dy * 0.004 * st.sensitivity * k * (st.invertY ? -1 : 1))); });
canvas.addEventListener('wheel', e => { camDist = Math.max(5, Math.min(26, camDist + Math.sign(e.deltaY) * 1.5)); }, { passive: true });
const touch = { x: 0, y: 0, mag: 0 };
const mob = initMobile({ touch,
  interact: () => { if (inDialog) nextLine(); else if (!inMG) interact(); },
  jump: () => { jumpBuf = 0.15; keys.add(' '); }, jumpRelease: () => { keys.delete(' '); },
  dash: () => { if (dashCd <= 0 && !inDialog && !inMG) { dash = 0.22; dashCd = 1.1 * mech().dashCd; audio.sfx('dash'); } },
  throwBall: () => { if (throwCd <= 0 && !inDialog && !inMG) throwBall(); }, bark: () => { if (!inMG) bark(); },
  menu: () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })), map: () => { if (!inMG) toggleMap(); },
  quests: () => { if (document.getElementById('questlog')?.style.display === 'block') UI.hidePanels(); else UI.showQuestLog(save); },
  photo: () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p' })) });
const syncTouch = () => { const on = isTouchEnabled(save.settings.touchControls); mob.setEnabled(on); if (on) camDist = Math.max(camDist, 13); }; syncTouch();
{ const fs = document.createElement('button'); fs.textContent = '⛶'; fs.title = 'Fullscreen'; fs.style.cssText = 'position:fixed;top:56px;right:152px;z-index:3;font-size:16px;padding:2px 10px;opacity:.7'; fs.onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); if (!document.documentElement.requestFullscreen) fs.style.display = 'none'; document.body.appendChild(fs); }

function hud() {
  const stars = save.stars.length; const sc = sceneAt(pos.x, pos.z); const total = SCENES.length; const m = Math.floor(save.playSeconds / 60), s = Math.floor(save.playSeconds % 60);
  $('stats').textContent = `★ ${stars}/${total * 3}   ● ${save.coins}   Scenes ${save.visited.length}/${total}   ⏱ ${m}:${String(s).padStart(2, '0')}`;
  { const here = sc ? save.stars.filter(i => Math.floor(i / 3) === sc.id).length : 0; $('region').textContent = sc ? `${sc.regionName} — ${sc.name}  ·  ★ ${here}/3 ${hasChallenge(sc) && save.challenges.includes('ch-' + sc.id) ? '· ✔ challenge' : ''}` : 'Beyond the Hollow'; }
  const next = BEATS.find(b => !save.beats.includes(b.id)); $('quest').textContent = next ? `${ACTS[next.act - 1]} → head to ${SCENES[next.scene].name} (${SCENES[next.scene].regionName})` : 'Story complete! Collect every Glimmer Star.';
  $('meter').textContent = `Merry ${save.merry} · Mischief ${save.mischief}`;
  const tgt = sniffT > 0 && sniff ? sniff : next ? new THREE.Vector3(SCENES[next.scene].gx * CELL + CELL / 2, 0, SCENES[next.scene].gz * CELL + CELL / 2) : null;
  if (tgt) { const dx = tgt.x - pos.x, dz = tgt.z - pos.z; const ang = Math.atan2(dx, -dz) - camYaw + Math.PI; const arrows = ['⬆', '↗', '➡', '↘', '⬇', '↙', '⬅', '↖']; const idx = ((Math.round(((ang % 6.283) + 6.283) % 6.283 / (Math.PI / 4)) + 4) % 8); hudEls.compass.textContent = `${arrows[idx]} ${Math.round(Math.hypot(dx, dz))} m ${sniffT > 0 ? '(Jax sniffs a star)' : ''}`; { let na = document.getElementById('navarrow'); if (!na) { na = document.createElement('div'); na.id = 'navarrow'; na.innerHTML = '<i>▲</i><small></small>'; document.body.appendChild(na); } na.style.display = (inMG || photo || paused) ? 'none' : 'block'; (na.firstElementChild as HTMLElement).style.transform = `rotate(${((ang - Math.PI) * 180 / Math.PI).toFixed(0)}deg)`; (na.lastElementChild as HTMLElement).textContent = `${Math.round(Math.hypot(dx, dz))} m`; } } else hudEls.compass.textContent = '✔ No objective';
  UI.drawMinimap(hudEls.minimap, pos.x, pos.z, -yaw + Math.PI, save, tgt ? { x: tgt.x, z: tgt.z } : null);
}

let lines: string[] = [], li = 0, speaker = '', typed = 0, typeFull = ''; let afterDialog: (() => void) | null = null; const EMOJI: Record<string, string> = { Narrator: '📖', Grumble: '😠', Jax: '🐕', Result: '🏅', 'Mayor Wobblesworth': '🎩', Gull: '🐦', 'The Trees': '🌲', 'Fox Fiddler': '🦊', Choir: '🎶' };
$('dialog').addEventListener('pointerdown', e => { e.preventDefault(); if (inDialog) nextLine(); });
function say(sp: string, l: string[]) { speaker = sp; lines = l; li = 0; inDialog = true; showLine(); }
function showLine() { $('dialog').style.display = 'block'; typeFull = lines[li]; typed = 0; audio.sfx('talk'); renderDialog(); }
function renderDialog() { const t = save.settings.reducedMotion ? typeFull : typeFull.slice(0, Math.floor(typed)); $('dialog').innerHTML = `<b>${EMOJI[speaker] ?? (speaker.startsWith('Wobbler') ? '🧢' : '💬')} ${speaker}</b><br>${t.replace(/\n/g, '<br>')}<small>[E] ${li + 1 < lines.length ? 'continue' : 'close'}</small>`; }
function nextLine() { if (typed < typeFull.length && !save.settings.reducedMotion) { typed = typeFull.length; renderDialog(); return; } li++; audio.sfx('click'); if (li >= lines.length) { inDialog = false; $('dialog').style.display = 'none'; const f = afterDialog; afterDialog = null; f?.(); } else showLine(); }

function checkProgress() {
  let changed = false; for (const a of newAchievements(save, save.achievements)) { save.achievements.push(a.id); toast(`🏆 ${a.title}: ${a.desc}`); audio.sfx('achieve'); changed = true; }
  for (const q of SIDE_QUESTS) if (!save.quests.includes(q.id) && questProgress(q, save) >= q.need) { save.quests.push(q.id); save.merry += q.reward; toast(`Quest done: ${q.title} (+${q.reward} Merry)`); audio.sfx('win'); changed = true; }
  if (changed) persist(); void ACHIEVEMENTS;
}
function collectStar(it: { id: string; mesh: THREE.Object3D; taken?: boolean; scene: SceneDef }) { it.taken = true; it.mesh.visible = false; const [, sid, n] = it.id.split('-'); save.stars.push(parseInt(sid) * 3 + parseInt(n)); collected.add(it.id); audio.sfx('star'); particles.burst(it.mesh.position, 0xffd35a, 22); buzz(25); const got = save.stars.filter(i => Math.floor(i / 3) === it.scene.id).length; toast(got === 3 ? `All 3 stars in ${it.scene.name}!` : `Glimmer Star ${got}/3 here`); checkProgress(); persist(); }
function grantCard(sid: number) { const cn = cardName(sid); if (!save.cards.includes(cn)) { save.cards.push(cn); toast(`New card: ${cn}`); } }
function interact() {
  if (chal.active?.type === 'hotcold' && chal.dig()) return;
  const n = nearestNpc(5); const it = world.nearest(pos, 7);
  if (n && (!it || n.mesh.position.distanceTo(pos) < it.pos.distanceTo(pos))) { save.talked++; say(n.name, n.line.split('\n\n')); checkProgress(); return; }
  if (!it) { const nb = BEATS.find(x => !save.beats.includes(x.id)); return toast(nb ? `Nothing to use here. Follow the gold beam to ${SCENES[nb.scene].name}, or look for glowing pads and stars.` : 'Nothing to use here. Look for glowing pads, stars and blue challenge beacons.'); }
  if (it.kind === 'star') { collectStar(it); return; }
  if (it.kind === 'secret') { doSecret(it); return; }
  if (it.kind === 'hearth') { restAtHearth(it); return; }
  if (it.kind === 'challenge') { if (chal.active) chal.cancel('Challenge cancelled'); else chal.start(it.scene); return; }
  if (it.kind === 'story') {
    if (it.scene.focus === 'story') grantCard(it.scene.id);
    const beat = BEATS.find(b => b.scene === it.scene.id && !save.beats.includes(b.id));
    if (beat) { const prereq = BEATS.filter(b => b.scene < beat.scene && !save.beats.includes(b.id)); if (prereq.length > 2) { say('Narrator', [`Not yet, Grumble. The story still has ${prereq.length} earlier chapters to visit.`, ACTS[prereq[0].act - 1] + ' awaits.']); return; }
      afterDialog = () => { save.beats.push(beat.id); save.mischief += beat.mischief ?? 0; save.merry += beat.merry ?? 0; if (beat.id === 'feast') finale(); checkProgress(); persist(); }; say(beat.speaker, beat.lines); }
    else say('Narrator', [it.scene.rhyme, `${it.scene.name}: ${it.scene.hook}`]);
    return;
  }
  startMG(it.scene, it);
}
function finale() { save.finished = true; let e = endingFor(save.mischief, save.merry); if (save.secrets.length >= 8 && save.challenges.length >= 20) e = { title: 'The Secret Keeper', text: 'Grumble has found every hidden corner of the Hollow, and the Wobblers have named a lantern after him. He pretends not to cry.' }; else if (save.mischief >= 20) e = { title: 'The Mischief Maker', text: 'Grumble pranked the feast so thoroughly that it became tradition. The Wobblers cheer. Jax hides.' }; save.ngPlus++; toast('New Game+ unlocked: replay the story from the pause menu journal!'); setTimeout(() => say(`ENDING: ${e.title}`, [e.text, `Merry ${save.merry}, Mischief ${save.mischief}. Keep exploring: stars and minigames remain!`]), 400); afterDialog = () => { UI.showCredits(save); setTimeout(() => { if (confirm('Start New Game+? You keep coins, cards, outfits and secrets; the story restarts with more Merry needed.')) { save.beats = []; save.mischief = 0; save.merry = 0; save.finished = false; save.tutorial = ['move', 'jump', 'interact', 'map']; persist(); toast('New Game+ ' + save.ngPlus + ' begins!'); } }, 1500); }; }
function nearestNpc(r: number) { let b: Npc | null = null, bd = r; for (const n of npcs) { const d = n.mesh.position.distanceTo(pos); if (d < bd) { bd = d; b = n; } } return b; }
function bark() { audio.sfx('bark'); if (world.revealSecrets(pos, 55 * mech().reveal)) toast('Jax sniffs... something is hidden nearby!'); wave = 0; let best: THREE.Vector3 | null = null, bd = 1e9; for (const c of (world as any).chunks.values()) for (const i of c.items) if (i.kind === 'star' && !i.taken) { const d = i.pos.distanceTo(pos); if (d < bd) { bd = d; best = i.pos; } } if (best) { sniff = best.clone(); sniffT = 8; toast('Jax sniffs out a Glimmer Star!'); } else toast('Jax finds no stars nearby.'); }
function throwBall() { throwCd = 0.35; audio.sfx('throw'); const m = new THREE.Mesh(trailGeo, new THREE.MeshStandardMaterial({ color: 0xffffff })); m.scale.setScalar(1.6); m.position.copy(pos).add(new THREE.Vector3(0, 2.2, 0)); scene.add(m); const d = new THREE.Vector3(Math.sin(yaw), 0.35, Math.cos(yaw)).normalize(); balls.push({ m, v: d.multiplyScalar(26), life: 2 }); }

function quitMG() { clearMgPrompt(); mob.hideMgPad(); cancelAnimationFrame(mgRaf); mgHandle?.stop(); mgHandle = null; $('mg').style.display = 'none'; inMG = false; keys.clear(); toast('Left the minigame'); }
let mgHandle: ReturnType<MiniGame['run']> | null = null; let mgRaf = 0;
const MG_CONTROLS: Record<string, [string, string]> = {};
for (const id of ['lanterns', 'snowball', 'whack', 'pop', 'lights', 'slide', 'chimes', 'match', 'ttt', 'rhyme']) MG_CONTROLS[id] = ['Mouse click', 'Tap the screen'];
for (const id of ['cookie', 'stacker', 'fishing', 'cocoa', 'reaction']) MG_CONTROLS[id] = ['Space bar', 'TAP / HOLD button'];
for (const id of ['stardash', 'slalom', 'catcher', 'balance', 'sort', 'rope']) MG_CONTROLS[id] = ['← → or A D', '◀ ▶ buttons'];
MG_CONTROLS.dodge = ['↑ ↓ or W S', '▲ ▼ buttons']; MG_CONTROLS.carol = MG_CONTROLS.maze = ['Arrow keys or WASD', 'Arrow buttons']; MG_CONTROLS.wrap = ['R G Y B keys', 'Colour buttons'];
let mgHardNow = false; const dailyOpen = () => { const d = todayKey(); if (save.daily.date !== d) save.daily = { date: d, done: false }; return !save.daily.done; };
let lastMG: { sc: SceneDef; it: { id: string } } | null = null; let mgCard: HTMLElement | null = null; let mgStartKey: ((e: KeyboardEvent) => void) | null = null; let mgTimer = 0;
function clearMgPrompt() { mgCard?.remove(); mgCard = null; document.getElementById('mgcount')?.remove(); clearTimeout(mgTimer); if (mgStartKey) { removeEventListener('keydown', mgStartKey); mgStartKey = null; } }
async function startMG(sc: SceneDef, it: { id: string }, retry = false) {
  const { MINIGAMES } = await import('./minigames/games'); const g = MINIGAMES[sc.minigame]; if (!g) return; lastMG = { sc, it };
  inMG = true; mob.showMgPad(sc.minigame); $('mg').style.display = 'flex'; $('mgtext').textContent = g.title; clearMgPrompt();
  const c = ($('mgc') as HTMLCanvasElement); const ctx = c.getContext('2d')!; ctx.fillStyle = '#16224f'; ctx.fillRect(0, 0, c.width, c.height);
  const touchOn = isTouchEnabled(save.settings.touchControls); const ctl = MG_CONTROLS[sc.minigame] ?? ['Keyboard', 'On-screen buttons']; const pb = save.bestMG[it.id] ?? 0; const have = save.medals[it.id] ?? 0; const th = g.thresholds;
  const mgIds = Object.keys(MG_TITLES); const isDaily = dailyOpen() && dailyChallenge(todayKey(), mgIds).game === sc.minigame; let hard = false; mgHardNow = false;
  const card = document.createElement('div'); card.id = 'mgcard'; mgCard = card;
  card.innerHTML = `<h2>${g.title}</h2><p class="goal">${g.intro}</p><div class="row"><span>Controls</span><b>${touchOn ? ctl[1] : ctl[0]}</b></div><div class="row"><span>Medals</span><b>🥉 ${th[0]} · 🥈 ${th[1]} · 🥇 ${th[2]}</b></div>${isDaily ? '<div class="row daily"><span>⭐ Daily challenge</span><b>+10 coins for any medal</b></div>' : ''}<div class="row"><span>Mode</span><button id="mg-mode" class="tinted">Normal</button></div><div class="row"><span>Your best</span><b>${pb ? pb + ' ' + ['', '🥉', '🥈', '🥇'][have] : 'not played yet'}</b></div><button id="mg-go">${retry ? 'Play again' : 'Start'} ${touchOn ? '' : '(Enter)'}</button><button id="mg-leave" class="plain">Leave (Esc)</button>`;
  $('mg').appendChild(card);
  const run = () => {
    clearMgPrompt(); const cd = document.createElement('div'); cd.id = 'mgcount'; $('mg').appendChild(cd); let n = 3;
    const tick = () => { if (!inMG) return; if (n > 0) { cd.textContent = String(n); audio.sfx('click'); n--; mgTimer = window.setTimeout(tick, 650); } else { cd.textContent = 'GO!'; audio.sfx('star'); mgTimer = window.setTimeout(() => cd.remove(), 450); begin(); } };
    tick();
  };
  const begin = () => {
    keys.clear(); mgHandle = g.run(ctx, c.width, c.height, sc.difficulty + (hard ? 2 : 0), keys, score => endMG(g.id, g.thresholds, score, it.id)); let last = performance.now();
    const loop = (t: number) => { if (!mgHandle) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; mgHandle.update(dt); mgHandle?.draw(); mgRaf = requestAnimationFrame(loop); }; mgRaf = requestAnimationFrame(loop);
  };
  mgStartKey = (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run(); } };
  addEventListener('keydown', mgStartKey);
  $('mg-mode').onclick = () => { hard = !hard; mgHardNow = hard; $('mg-mode').textContent = hard ? 'Hard · tougher, 2× coins' : 'Normal'; $('mg-mode').className = hard ? 'destructive' : 'tinted'; };
  $('mg-go').onclick = run; $('mg-leave').onclick = () => quitMG();
  c.onclick = e => { const r = c.getBoundingClientRect(); mgHandle?.click?.((e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height); };
}
(window as any).__mg = (id: string) => { const sc = SCENES.find(s => s.minigame === id); if (sc) void startMG(sc, { id: 'dbg-' + id }); };
function endMG(id: string, th: [number, number, number], score: number, itemId: string) {
  clearMgPrompt();
  mob.hideMgPad(); cancelAnimationFrame(mgRaf); mgHandle?.stop(); mgHandle = null; $('mg').style.display = 'none'; inMG = false; keys.clear();
  const m = medalFor(score, th); const store = mgHardNow ? save.hard : save.medals; const best = store[itemId] ?? 0; let earned = 0; if (m > best) { store[itemId] = m; save.merry += (m - best) * 2; earned = Math.round((m - best) * (mgHardNow ? 6 : 3) * mech().coin); save.coins += earned; particles.confetti(pos); } let dailyMsg = ''; { const sid0 = parseInt(itemId.split('-')[1]); const sc0 = SCENES[sid0]; if (sc0 && m >= 1 && dailyOpen() && dailyChallenge(todayKey(), Object.keys(MG_TITLES)).game === sc0.minigame) { save.daily.done = true; save.coins += 10; earned += 10; dailyMsg = ' Daily challenge complete! +10 coins.'; } } if (m === 3 && !mgHardNow) { const sid = parseInt(itemId.split('-')[1]); if (!Number.isNaN(sid)) { const cn = cardName(sid); if (!save.cards.includes(cn)) { save.cards.push(cn); toast(`New card: ${cn}`); } } } const pbk = mgHardNow ? 'hard:' + itemId : itemId; const pb = save.bestMG[pbk] ?? 0; const isBest = score > pb; if (isBest) save.bestMG[pbk] = score; audio.sfx(m ? 'win' : 'miss');
  const nxt = m >= 3 ? 'You have the top medal here!' : `Need ${th[Math.min(2, m)]} for the ${['bronze', 'silver', 'gold'][m]} medal.`;
  say('Result', [`Score ${score}${isBest ? ' (new personal best!)' : ` (best ${pb})`}. ${['No medal. Try again!', 'Bronze medal!', 'Silver medal!', 'GOLD medal!'][m]} ${nxt}`, earned ? `+${earned} coins (total ${save.coins}).${dailyMsg} Spend them in the shop (Esc → Shop).` : 'Medals pay coins the first time you earn them.']); void id; const again = lastMG; afterDialog = () => { if (again) void startMG(again.sc, again.it, true); }; checkProgress(); persist();
}
function toggleMap() {
  let el = document.getElementById('map') as HTMLCanvasElement | null; if (!el) { el = document.createElement('canvas'); el.id = 'map'; el.width = 1024; el.height = 1024; el.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);border:4px solid #ffd35a;border-radius:12px;z-index:4;display:none;cursor:pointer;width:min(92vmin,880px);height:min(92vmin,880px)'; document.body.appendChild(el);
    el.onclick = e => { const r = el!.getBoundingClientRect(); const gx = Math.floor((e.clientX - r.left) / r.width * 10), gz = Math.floor((e.clientY - r.top) / r.height * 10); const s = SCENES.find(s => s.gx === gx && s.gz === gz); if (s && (save.settings.unlockAll || save.visited.includes(s.id))) { { const tx = gx * CELL + CELL / 2, tz = gz * CELL + CELL / 2 - 4; pos.set(tx, heightAt(tx, tz) + 1, tz); vy = 0; vel.set(0, 0, 0); pickle.position.set(tx - 2, pos.y, tz - 2); audio.sfx('win'); particles.confetti(pos); canvas.animate([{ filter: 'brightness(3)' }, { filter: 'brightness(1)' }], { duration: 450 }); toast(`Chimney-pipe to ${s.name}`); toggleMap(); } } else toast(s ? 'Visit this scene on foot first to unlock fast travel. Follow the gold rings for a speed boost!' : 'Nothing there'); }; }
  mapOn = !mapOn; el.style.display = mapOn ? 'block' : 'none'; let mc = document.getElementById('mapclose'); if (!mc) { mc = document.createElement('button'); mc.id = 'mapclose'; mc.textContent = 'Close map  ·  tap a visited scene to travel there'; mc.style.cssText = 'position:fixed;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:5;display:none'; mc.onclick = () => toggleMap(); document.body.appendChild(mc); } mc.style.display = mapOn ? 'block' : 'none'; if (mapOn) { const nb = BEATS.find(b => !save.beats.includes(b.id)); const tg = nb ? { x: SCENES[nb.scene].gx * CELL + CELL / 2, z: SCENES[nb.scene].gz * CELL + CELL / 2 } : null; const redraw = () => { if (!mapOn) return; UI.drawBigMap(el!, pos.x, pos.z, save, yaw, tg); requestAnimationFrame(redraw); }; redraw(); }
}

let hudT = 0; const camGoal = new THREE.Vector3(); const tmp = new THREE.Vector3(); let t0 = performance.now(); let wasGrounded = false; let nextShake = 0;
function frame(now: number) {
  requestAnimationFrame(frame); if (document.hidden || ctxLost) { t0 = now; return; } if (save.settings.batterySaver && now - t0 < 30) return; const rawDt = (now - t0) / 1000; const dt = Math.min(0.05, rawDt); t0 = now; dbg.frame(rawDt * 1000); ewma = ewma * 0.96 + rawDt * 1000 * 0.04;
  if (!started) { camera.position.set(70 + Math.sin(now / 6000) * 60, 40, 40); camera.lookAt(70, 18, 120); world.update(70, 70, collected); atmo.update(dt, camera.position, 'peak', 0, false); (gfx.bloom > 0 ? composer.render() : renderer.render(scene, camera)); return; }
  fpsAcc += rawDt; fpsN++; if (fpsAcc > 1) { const fps = fpsN / fpsAcc; hudEls.fps.textContent = `${fps.toFixed(0)} fps`; fpsAcc = 0; fpsN = 0; adaptQuality(); }
  const set = save.settings; const reduced = set.reducedMotion;
  if (inDialog && typed < typeFull.length && !reduced) { typed += dt * 55; renderDialog(); }
  if (!paused && !inMG) {
    clock += dt; save.playSeconds += dt; saveTimer += dt; achT += dt; dashCd -= dt; throwCd -= dt; jumpBuf -= dt; wave = Math.max(0, wave - dt); sniffT -= dt;
    const sc = sceneAt(pos.x, pos.z); const biome = sc?.biome ?? 'peak';
    if (!inDialog) {
      const gpd = pollPad(); if (gpd.jump) jumpBuf = 0.15; if (gpd.act) interactOnce(); if (gpd.dash && dashCd <= 0) { dash = 0.22; dashCd = 1.1 * mech().dashCd; audio.sfx('dash'); } if (gpd.throw && throwCd <= 0) throwBall();
      const f = gpd.y + (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - touch.y, r = gpd.x + (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0) + touch.x;
      const run = keys.has('shift'); let target = (run ? 17 : 9) * (boostT > 0 ? 1.6 : 1) * mech().speed; if (touch.mag > 0) target *= touch.mag > 0.9 ? 1.45 : Math.max(0.4, touch.mag); const slope = (heightAt(pos.x + 1, pos.z) - heightAt(pos.x - 1, pos.z)) / 2 + (heightAt(pos.x, pos.z + 1) - heightAt(pos.x, pos.z - 1)) / 2;
      const ice = biome === 'lake' || sledOn; const accel = ice ? 5 : 22;
      if (f || r) { tmp.set(r, 0, -f).normalize(); const ang = Math.atan2(tmp.x, -tmp.z) + camYaw; const dx = Math.sin(ang), dz = -Math.cos(ang); const uphill = -(dx * (heightAt(pos.x + 1, pos.z) - heightAt(pos.x - 1, pos.z)) / 2 + dz * (heightAt(pos.x, pos.z + 1) - heightAt(pos.x, pos.z - 1)) / 2); target *= Math.max(0.55, Math.min(1.25, 1 + uphill * 0.18)); vel.x += (dx * target - vel.x) * Math.min(1, accel * dt); vel.z += (dz * target - vel.z) * Math.min(1, accel * dt); yaw = Math.atan2(vel.x, vel.z); }
      else { const fr = grounded ? (ice ? 0.6 : 12) : 1.5; vel.x -= vel.x * Math.min(1, fr * dt); vel.z -= vel.z * Math.min(1, fr * dt); }
      if (Math.abs(slope) > 1.1 && grounded) { const gx = (heightAt(pos.x + 1, pos.z) - heightAt(pos.x - 1, pos.z)) / 2, gz = (heightAt(pos.x, pos.z + 1) - heightAt(pos.x, pos.z - 1)) / 2; vel.x -= gx * 6 * dt; vel.z -= gz * 6 * dt; } // steep slopes slide
      if (dash > 0) { dash -= dt; vel.x += Math.sin(yaw) * 60 * dt * 10; vel.z += Math.cos(yaw) * 60 * dt * 10; vy = Math.max(vy, 0); }
      if (grounded) { coyote = 0.12; glide = Math.min(1, glide + dt * 0.8); jumpsLeft = 2; } else coyote -= dt;
      if (jumpBuf > 0 && (coyote > 0 || jumpsLeft > 0)) { if (coyote > 0) { vy = 13 * mech().jump; coyote = 0; jumpsLeft = 1; } else { vy = 12 * mech().jump; jumpsLeft--; for (let i = 0; i < 6; i++) spawnTrail(pos); } jumpBuf = 0; grounded = false; squash = 1.35; audio.sfx('jump'); }
      if (keys.has(' ') && !grounded && vy < 0 && glide > 0) { vy = Math.max(vy, -3.2); glide = Math.max(0, glide - dt * 0.35 / mech().glide); }
    } else { vel.x *= 0.85; vel.z *= 0.85; }
    if (sledOn) { const gx = (heightAt(pos.x + 1, pos.z) - heightAt(pos.x - 1, pos.z)) / 2, gz = (heightAt(pos.x, pos.z + 1) - heightAt(pos.x, pos.z - 1)) / 2; vel.x -= gx * 14 * mech().sled * dt; vel.z -= gz * 14 * mech().sled * dt; }
    pos.x += vel.x * dt; pos.z += vel.z * dt; { const hitc = world.resolve(pos, 0.9); if (hitc) { const into = vel.x * hitc.nx + vel.z * hitc.nz; if (into < 0) { vel.x -= hitc.nx * into; vel.z -= hitc.nz * into; } climbCd -= dt; if (!grounded && vy < 2 && jumpBuf > 0 && climbCd <= 0) { vy = 12; vel.x += hitc.nx * 8; vel.z += hitc.nz * 8; jumpBuf = 0; climbCd = 0.25; audio.sfx('jump'); toast('Wall jump!'); } } } pos.x = Math.max(2, Math.min(WORLD_SIZE - 2, pos.x)); pos.z = Math.max(2, Math.min(WORLD_SIZE - 2, pos.z));
    vy -= 32 * mech().gravity * dt; pos.y += vy * dt; const gh = heightAt(pos.x, pos.z); wasGrounded = grounded; if (pos.y <= gh) { if (!wasGrounded && vy < -12) { shake = Math.min(0.5, -vy * 0.015); audio.sfx('land'); squash = 0.7; } pos.y = gh; vy = 0; grounded = true; } else if (pos.y > gh + 0.3) grounded = false;
    const sp = Math.hypot(vel.x, vel.z); if (grounded && sp > 3) { stepT -= dt * sp; if (stepT <= 0) { stepT = 5; audio.footstep(sp, biome); if (sp > 12) spawnTrail(pos); } bobT += dt * sp * 0.8; }
    squash += (1 - squash) * Math.min(1, dt * 9); player.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    player.position.copy(pos); { const gy = plant(player, pos.x, pos.z, yaw, dt, grounded ? (sledOn ? 1 : 0.8) : 0); if (grounded) player.position.y = Math.max(pos.y, gy); } player.rotation.y = yaw + (wave > 1.5 ? clock * 10 : 0); const gp: Pose = { speed: sp, grounded, vy, wave, glide: keys.has(' ') && !grounded && vy < 0 && glide > 0, merry: save.merry, dash: dash > 0, talking: inDialog, t: clock, dt }; smA += dt; if (smA >= 1 / 12) { gp.dt = smA; smA = 0; grumble.update(gp); }
    { const dx = pos.x - pickle.position.x, dz = pos.z - pickle.position.z, d = Math.hypot(dx, dz); const ox = pickle.position.x, oz = pickle.position.z; const want = d > 4 ? Math.min(d - 3.5, (d > 14 ? 20 : 12) * dt) : 0; if (want > 0) { pickle.position.x += dx / d * want; pickle.position.z += dz / d * want; } if (d > 45) { pickle.position.x = pos.x - 3; pickle.position.z = pos.z - 3; } pickle.position.y = plant(pickle, pickle.position.x, pickle.position.z, pickle.rotation.y, dt, 1, 0.6, 0.45); const js = Math.hypot(pickle.position.x - ox, pickle.position.z - oz) / Math.max(dt, 0.001); const tgt = js > 1 ? Math.atan2(pickle.position.x - ox, pickle.position.z - oz) : Math.atan2(dx, dz); let da = tgt - pickle.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); pickle.rotation.y += da * Math.min(1, dt * 8); smB += dt; if (smB >= 1 / 12) { jaxRig.update({ speed: js, grounded: true, vy: 0, wave: sniffT > 0 ? 1 : 0, glide: false, merry: save.merry, dash: false, talking: false, t: clock, dt: smB }); smB = 0; }; }
    if (sc && sc.region !== curRegion) { curRegion = sc.region; atmo.setRegion(sc.region); toast(`${sc.regionName}: ${mech().desc}`); }
    if (sc && sc.id !== lastScene) { lastScene = sc.id; audio.setBiome(sc.biome); if (!save.visited.includes(sc.id)) { save.visited.push(sc.id); toast(`${sc.regionName}: ${sc.name}`); checkProgress(); persist(); } (scene.fog as THREE.FogExp2).density = { clear: 0.0018, snow: 0.003, blizzard: 0.009, fog: 0.012 }[sc.weather]; audio.setWind(sc.weather === 'blizzard' ? 1 : sc.weather === 'snow' ? 0.4 : 0.15); }
    if (sc && npcScene !== sc.id) { npcScene = sc.id; disposeTree(npcGroup); npcGroup.clear(); npcs = spawnNpcs(npcGroup, sc, Math.max(0, Math.round((sc.biome === 'square' ? 8 : 4) * gfx.npcs)), gfx.sprite); }
    updateNpcs(npcs, dt, pos, reduced);
    { const tg = objectiveTarget(); const far = tg ? Math.hypot(tg.x - pos.x, tg.z - pos.z) : 0; const on = !!tg && far > 6 && !inMG && !save.settings.reducedMotion; beam.visible = beamRing.visible = on; if (tg && on) { beam.position.set(tg.x, tg.y + 80, tg.z); beamFlash = Math.max(0, beamFlash - dt); const bs = (1 + Math.sin(clock * 3) * 0.12) * (1 + Math.min(1, far / 200) * 1.6 + (beamFlash > 0 ? 1.5 : 0)); beam.scale.set(bs, 1, bs); beamRing.position.set(tg.x, tg.y + 0.6 + Math.sin(clock * 2) * 0.3, tg.z); beamRing.scale.setScalar(1 + (clock % 1.5) * 0.25); (beamRing.material as THREE.MeshBasicMaterial).opacity = 0.7 - (clock % 1.5) * 0.4; } }
    if (mech().wind && !inDialog) { const w = Math.sin(clock * 0.45) * Math.sin(clock * 0.17 + 1); vel.x += w * 3.2 * dt * (grounded ? 1 : 1.6); }
    boostT = Math.max(0, boostT - dt); if (sc) { const ch = world.chunks.get(sc.id); if (ch) for (const b of ch.boosts) if (Math.abs(b.y - (pos.y + 1.5)) < 5 && Math.hypot(b.x - pos.x, b.z - pos.z) < 3.4 && boostT < 1.2) { boostT = 2.2; particles.burst(b, 0xffd35a, 18); audio.sfx('dash'); buzz(20); } }
    cozyUpdate(dt, sc, Math.hypot(vel.x, vel.z));
    chal.update(dt, sc?.id ?? -1, clock); idleT = (vel.length() > 0.5 || inDialog || keys.size) ? 0 : idleT + dt; if (idleT > 45 && !paused) { idleT = 0; objectiveHint(); } pacingTick(dt); hintT += dt; if (hintT > 0.3) { hintT = 0; tutorialStep(); } particles.update(dt); if (sc) lastBiome = sc.biome; if (sledOn && !(sc && ['lake', 'peak', 'forest', 'meadow'].includes(sc.biome))) sledOn = false;
    world.update(pos.x, pos.z, collected, gfx.id === 'super' || gfx.id === 'ultra' ? 1 : 2); world.animate(clock, dt); if (saveTimer > 15) { saveTimer = 0; persist(); } if (achT > 2) { achT = 0; checkProgress(); }
    // magnet: stars nearby fly to you
    const near = world.nearest(pos, 7); for (const c of (world as any).chunks.values()) for (const i of c.items) if (i.kind === 'star' && !i.taken && i.pos.distanceTo(pos) < 2.6) collectStar(i);
    const nn = nearestNpc(5); if (!inDialog) $('help').textContent = chal.hud() ?? (nn ? `[E] Chat with ${nn.name}` : near ? `[E] ${near.kind === 'star' ? 'Grab star' : near.kind === 'minigame' ? 'Play ' + MG_TITLES[near.scene.minigame] : near.kind === 'challenge' ? 'Start / stop challenge' : near.kind === 'secret' ? 'Open secret' : near.kind === 'hearth' ? 'Sit by the fire'  : 'Talk / story'}` : (sledOn ? 'Sledding! X to stop · ' : '') + 'WASD move · Shift run · Space jump (x2) / glide · F dash · R snowball · B bark · H controls · Esc pause');
    // snowballs
    for (let i = balls.length - 1; i >= 0; i--) { const b = balls[i]; b.life -= dt; b.v.y -= 20 * dt; b.m.position.addScaledVector(b.v, dt); const hit = b.m.position.y <= heightAt(b.m.position.x, b.m.position.z) || b.life <= 0; const npcHit = npcs.find(n => n.mesh.position.distanceTo(b.m.position) < 2.2); if (chal.onSnowball(b.m.position)) { audio.sfx('hit'); }
 if (hit || npcHit) { if (npcHit) { toast(`${npcHit.name} laughs: "Ha! A direct hit!"`); audio.sfx('splat'); } for (let k = 0; k < 4; k++) spawnTrail(b.m.position); scene.remove(b.m); (b.m.material as THREE.Material).dispose(); balls.splice(i, 1); } }
    for (let i = trail.length - 1; i >= 0; i--) { const t = trail[i]; t.life -= dt; (t.m.material as THREE.MeshBasicMaterial).opacity = Math.max(0, t.life); t.m.scale.setScalar(Math.max(0.01, t.life)); if (t.life <= 0) { scene.remove(t.m); (t.m.material as THREE.Material).dispose(); trail.splice(i, 1); } }
    if (shake > 0) shake = Math.max(0, shake - dt * 1.4);
  }
  // camera follow with sprint FOV, head-bob and landing shake
  const sp2 = Math.hypot(vel.x, vel.z); camera.fov += ((set.fov + (sp2 > 12 && !reduced ? 10 : 0) + (dash > 0 ? 8 : 0)) - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix();
  const target = tmp.set(pos.x, pos.y + 3, pos.z); const cx = target.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist, cz = target.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist; const cy = Math.max(target.y + Math.sin(camPitch) * camDist, heightAt(cx, cz) + 2);
  camGoal.set(cx, cy, cz); for (let i = 1; i <= 6 && world.blocked(camGoal.x, camGoal.y, camGoal.z); i++) camGoal.lerp(pos, 0.25); camera.position.lerp(camGoal, 1 - Math.pow(0.0005, dt)); if (!reduced && shake > 0) { nextShake += dt; camera.position.x += Math.sin(nextShake * 90) * shake; camera.position.y += Math.cos(nextShake * 70) * shake; } if (!reduced && grounded && sp2 > 3) camera.position.y += Math.sin(bobT) * 0.05; camera.lookAt(target);
  if (!inDialog) { if (keys.has('q')) camYaw += 1.8 * dt; if (keys.has('z')) camYaw -= 1.8 * dt; }
  sun.position.set(pos.x - 80, 120, pos.z + 60); sun.target.position.copy(pos);
  const sc3 = sceneAt(pos.x, pos.z); const wind = sc3?.weather === 'blizzard' ? 14 : 3; atmo.update(dt, pos, sc3?.biome ?? 'peak', wind, reduced); audio.setNight(atmo.night > 0.5 ? 1 : 0); ((window as any).__stars.material as THREE.PointsMaterial).opacity = 0.35 + Math.max(0, atmo.night - 0.2) + Math.sin(clock * 3) * 0.1;
  const spd = sc3?.weather === 'blizzard' ? 14 : 7; const spn = snowGeo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < SN; i++) { let y = spn.getY(i) - dt * spd; if (y < -2) y = 60; spn.setY(i, y); spn.setX(i, spn.getX(i) + (reduced ? 0 : dt * wind * 0.3)); if (spn.getX(i) > 60) spn.setX(i, -60); } spn.needsUpdate = true; snow.position.set(pos.x, pos.y, pos.z);
  hudT += rawDt; if (hudT > 0.1) { hudT = 0; hud(); }
  if (gfx.bloom > 0) composer.render(); else renderer.render(scene, camera);
}
function spawnTrail(p: THREE.Vector3) { if (trail.length > 60) return; const m = new THREE.Mesh(trailGeo, trailMat.clone()); m.position.set(p.x + (Math.random() - 0.5) * 0.8, p.y + 0.2, p.z + (Math.random() - 0.5) * 0.8); scene.add(m); trail.push({ m, life: 0.8 }); }
requestAnimationFrame(frame);

async function begin(cont: boolean) {
  if (!cont) { save = emptySave(); rebuildCollected(); } pos.set(save.pos[0], heightAt(save.pos[0], save.pos[2]) + 1, save.pos[2]); $('title').style.display = 'none'; audio.start(); audio.startWind(); applySettings(); setHat(save.hat);
  const ld = $('loading'); ld.style.display = 'flex'; const bar = $('loadbar'); let total = 0, left = 1; do { left = world.update(pos.x, pos.z, collected, 1); total = Math.max(total, left + 1); bar.style.width = `${Math.round((1 - left / total) * 100)}%`; await new Promise(r => requestAnimationFrame(() => r(0))); } while (left > 0); ld.style.display = 'none'; started = true; void import('./minigames/games');
  if (!cont) { afterDialog = () => { save.beats.push('wake'); persist(); toast('Press H any time for controls'); }; say('Narrator', BEATS[0].lines); } (window as any).__game = { save, pos, SCENES, renderer, world, atmo, setYaw: (y: number, p = 0.25, d = 14) => { camYaw = y; camPitch = p; camDist = d; } };
}
$('start').onclick = () => { void begin(false); }; { const s = loadSave(); if (s && s.beats.length + s.visited.length > 0) { ($('cont') as HTMLElement).style.display = ''; $('cont').onclick = () => { void begin(true); }; } }
void WORLD_SIZE; void low;
if (sessionStorage.getItem('autocont') && loadSave()) { sessionStorage.removeItem('autocont'); void begin(true); }

if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* offline mode optional */ }); });
