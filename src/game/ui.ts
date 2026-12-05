import { SCENES, REGIONS, CELL } from '../data/scenes';
import { ACTS, BEATS } from '../data/story';
import { ACHIEVEMENTS, HATS, SIDE_QUESTS, questProgress, completion, unlockedHats } from './progress';
import type { SaveData } from './save';
import { GFX_ORDER, PRESETS, getGfx } from './graphics';
import { WORLD_SIZE, heightAt } from './world';

const css = `
.panel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(680px,94vw);max-height:84vh;overflow:auto;background:rgba(10,14,40,.95);border:3px solid #ffd35a;border-radius:20px;padding:18px 24px;z-index:6;display:none;font-size:17px;line-height:1.45}
.panel h2{margin:0 0 10px;color:#8fe36b}.panel h3{margin:14px 0 4px;color:#ffd35a}.panel .row{display:flex;justify-content:space-between;gap:12px;align-items:center;margin:6px 0}
.panel .done{color:#8fe36b}.panel .todo{opacity:.6}.panel button{font-size:16px;padding:6px 16px}.bar{height:8px;background:#26305f;border-radius:6px;overflow:hidden;flex:1}.bar i{display:block;height:100%;background:#8fe36b}
#compass{position:fixed;top:56px;left:50%;transform:translateX(-50%);font-size:15px;background:rgba(10,14,40,.65);border:2px solid #ffd35a;border-radius:16px;padding:4px 12px;pointer-events:none}
#minimap{position:fixed;right:12px;top:56px;width:130px;height:130px;border:3px solid #ffd35a;background:#0b1030;pointer-events:none}
#fps{position:fixed;left:12px;top:56px;font-size:12px;opacity:.6;pointer-events:none}
.reduced *{transition:none!important}
`;
export function injectCss() { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
function panel(id: string) { let el = document.getElementById(id); if (!el) { el = document.createElement('div'); el.id = id; el.className = 'panel'; document.body.appendChild(el); } return el; }
const addClose = (el: HTMLElement) => { const b = document.createElement('button'); b.className = 'x-close'; b.textContent = 'Close'; b.onclick = () => { el.style.display = 'none'; }; el.appendChild(b); };
export function hidePanels() { document.querySelectorAll('.panel').forEach(p => (p as HTMLElement).style.display = 'none'); }
export function isPanelOpen() { return [...document.querySelectorAll('.panel')].some(p => (p as HTMLElement).style.display === 'block'); }
const bar = (v: number, t: number) => `<div class="bar"><i style="width:${Math.min(100, v / t * 100)}%"></i></div>`;

export function showQuestLog(s: SaveData) {
  const el = panel('questlog'); const next = BEATS.find(b => !s.beats.includes(b.id));
  el.innerHTML = `<h2>Quest Log</h2><div><b>Main story:</b> ${next ? `${ACTS[next.act - 1]}. Next: ${SCENES[next.scene].name} (${SCENES[next.scene].regionName}).` : 'Complete! Roam free.'}</div>${bar(s.beats.length, BEATS.length)}<small>${s.beats.length}/${BEATS.length} beats</small><h3>Region star hunts</h3>` +
    SIDE_QUESTS.map(q => { const p = questProgress(q, s); const d = s.quests.includes(q.id); return `<div class="row ${d ? 'done' : ''}"><span>${d ? '✓ ' : ''}${q.title}</span>${bar(p, q.need)}<small>${p}/${q.need}</small></div>`; }).join('') + `<p><small>Tab or Esc to close</small></p>`; addClose(el); el.style.display = 'block';
}
export function showStats(s: SaveData) {
  const el = panel('stats-panel'); const gold = Object.values(s.medals).filter(m => m === 3).length, silver = Object.values(s.medals).filter(m => m === 2).length, bronze = Object.values(s.medals).filter(m => m === 1).length;
  el.innerHTML = `<h2>Stats and Achievements</h2><div class="row"><span>Completion</span>${bar(completion(s), 100)}<b>${completion(s)}%</b></div>
  <div class="row"><span>Play time</span><b>${Math.floor(s.playSeconds / 3600)}h ${Math.floor(s.playSeconds / 60) % 60}m</b></div><div class="row"><span>Stars</span><b>${s.stars.length}/300</b></div><div class="row"><span>Scenes visited</span><b>${s.visited.length}/100</b></div>
  <div class="row"><span>Medals</span><b>🥇${gold} 🥈${silver} 🥉${bronze}</b></div><div class="row"><span>Wobblers chatted with</span><b>${s.talked}</b></div><div class="row"><span>Merry / Mischief</span><b>${s.merry} / ${s.mischief}</b></div>
  <h3>Achievements (${s.achievements.length}/${ACHIEVEMENTS.length})</h3>` + ACHIEVEMENTS.map(a => `<div class="row ${s.achievements.includes(a.id) ? 'done' : 'todo'}"><span>${s.achievements.includes(a.id) ? '🏆' : '🔒'} <b>${a.title}</b> — ${a.desc}</span></div>`).join('') + `<p><small>Press I to close</small></p>`; addClose(el); el.style.display = 'block';
}
export function showPause(s: SaveData, onChange: () => void, onGfx: (id: string) => void, onReset: () => void, onHat: (id: string) => void, onResume: () => void) {
  const el = panel('pause'); const st = s.settings; const hats = unlockedHats(s.stars.length);
  el.innerHTML = `<h2>Paused</h2><div class="row"><label>Graphics</label><select id="s-gfx">${GFX_ORDER.map(id => `<option value="${id}" ${getGfx(st.graphics).id === id ? 'selected' : ''}>${PRESETS[id].label}</option>`).join('')}</select></div>
  <div class="row"><label>Volume</label><input id="s-vol" type="range" min="0" max="1" step="0.05" value="${st.volume}"></div>
  <div class="row"><label>Subtitle size</label><input id="s-sub" type="range" min="14" max="34" step="1" value="${st.subtitle}"></div>
  <div class="row"><label>Field of view</label><input id="s-fov" type="range" min="45" max="95" step="1" value="${st.fov}"></div>
  <div class="row"><label>Camera sensitivity</label><input id="s-sens" type="range" min="0.3" max="2.5" step="0.1" value="${st.sensitivity}"></div>
  <div class="row"><label>Invert camera Y</label><input id="s-inv" type="checkbox" ${st.invertY ? 'checked' : ''}></div>
  <div class="row"><label>Reduced motion</label><input id="s-red" type="checkbox" ${st.reducedMotion ? 'checked' : ''}></div>
  <div class="row"><label>Touch controls (mobile mode)</label><input id="s-touch" type="checkbox" ${st.touchControls ? 'checked' : ''}></div>
  <div class="row"><label>Hat (unlocked with stars)</label><select id="s-hat">${HATS.map(h => `<option value="${h.id}" ${s.hat === h.id ? 'selected' : ''} ${hats.includes(h) ? '' : 'disabled'}>${h.name}${hats.includes(h) ? '' : ` (${h.need} stars)`}</option>`).join('')}</select></div>
  <div class="row"><button id="s-resume">Resume</button><button id="s-reset" style="background:#444">Reset save</button></div><p><small>Esc to resume · H controls · I stats · Tab quests · M map · V photo filters</small></p>`; el.style.display = 'block';
  const q = (id: string) => document.getElementById(id) as HTMLInputElement;
  const apply = () => { st.volume = +q('s-vol').value; st.subtitle = +q('s-sub').value; st.fov = +q('s-fov').value; st.sensitivity = +q('s-sens').value; st.invertY = q('s-inv').checked; st.reducedMotion = q('s-red').checked; st.touchControls = q('s-touch').checked; onChange(); };
  ['s-vol', 's-sub', 's-fov', 's-sens', 's-inv', 's-red', 's-touch'].forEach(id => q(id).addEventListener('input', apply)); (document.getElementById('s-gfx') as HTMLSelectElement).onchange = e => onGfx((e.target as HTMLSelectElement).value); (document.getElementById('s-hat') as HTMLSelectElement).onchange = e => onHat((e.target as HTMLSelectElement).value);
  q('s-resume').onclick = onResume; q('s-reset').onclick = () => { if (confirm('Erase all progress?')) onReset(); };
}
export function showControls() {
  const el = panel('controls'); el.innerHTML = `<h2>Controls</h2><div class="row"><span>Move</span><b>WASD / arrows</b></div><div class="row"><span>Run</span><b>Shift</b></div><div class="row"><span>Jump / double jump / glide</span><b>Space (hold to glide)</b></div><div class="row"><span>Dash</span><b>F</b></div>
  <div class="row"><span>Throw snowball</span><b>R</b></div><div class="row"><span>Interact / talk / grab</span><b>E</b></div><div class="row"><span>Bark with Jax (find nearest star)</span><b>B</b></div><div class="row"><span>Emote wave</span><b>G</b></div><div class="row"><span>Camera</span><b>Drag, Q/Z, wheel zoom</b></div>
  <div class="row"><span>Map (click a visited scene to fast travel)</span><b>M</b></div><div class="row"><span>Quest log / stats</span><b>Tab / I</b></div><div class="row"><span>Photo mode / filters</span><b>P / V</b></div><div class="row"><span>Music mute / night skip</span><b>N / T</b></div><div class="row"><span>Pause</span><b>Esc</b></div><p><small>H to close</small></p>`; addClose(el); el.style.display = 'block';
}
export function showCredits(s: SaveData) {
  const el = panel('credits'); el.innerHTML = `<h2>The Grumble of Jollywobble Hollow</h2><p>Grumble Grizzlethorpe grew three sizes and Glimmermas was saved.</p><p>Completion: <b>${completion(s)}%</b> · Stars ${s.stars.length}/300 · Scenes ${s.visited.length}/100 · ${Math.floor(s.playSeconds / 60)} minutes played</p><p>Built with TypeScript, Vite and Three.js. All art, music and sound are generated in code.</p><p>Original characters and story. Thank you for playing!</p><p><button id="cr-close">Keep exploring</button></p>`; el.style.display = 'block'; document.getElementById('cr-close')!.onclick = () => el.style.display = 'none';
}
export function mountHud() {
  const c = document.createElement('div'); c.id = 'compass'; document.body.appendChild(c); const m = document.createElement('canvas'); m.id = 'minimap'; m.width = m.height = 130; document.body.appendChild(m); const f = document.createElement('div'); f.id = 'fps'; document.body.appendChild(f);
  return { compass: c, minimap: m, fps: f };
}
const REGION_COL = ['#e8f1ff', '#2f7d4a', '#ff97b3', '#ffd35a', '#e08f2f', '#6cc4f2', '#ffb347', '#b8c8ee', '#6b5b95', '#ff3b5c'];
export function drawMinimap(cv: HTMLCanvasElement, px: number, pz: number, yaw: number, save: SaveData, target: { x: number; z: number } | null) {
  const c = cv.getContext('2d')!; c.clearRect(0, 0, 130, 130); c.save(); c.beginPath(); c.rect(2, 2, 126, 126); c.clip(); c.fillStyle = '#0b1030'; c.fillRect(0, 0, 130, 130); const k = 130 / (CELL * 3); c.translate(65, 65);
  for (const s of SCENES) { const cx = (s.gx * CELL + CELL / 2 - px) * k, cz = (s.gz * CELL + CELL / 2 - pz) * k; if (Math.abs(cx) > 120 || Math.abs(cz) > 120) continue; c.fillStyle = save.visited.includes(s.id) ? REGION_COL[s.region] : '#1c2550'; c.globalAlpha = 0.8; c.fillRect(cx - CELL * k / 2 + 1, cz - CELL * k / 2 + 1, CELL * k - 2, CELL * k - 2); }
  c.globalAlpha = 1; if (target) { const tx = Math.max(-58, Math.min(58, (target.x - px) * k)), tz = Math.max(-58, Math.min(58, (target.z - pz) * k)); c.fillStyle = '#ffd35a'; c.beginPath(); c.arc(tx, tz, 4, 0, 7); c.fill(); }
  c.rotate(yaw); c.fillStyle = '#c8102e'; c.beginPath(); c.moveTo(0, -8); c.lineTo(6, 6); c.lineTo(-6, 6); c.fill(); c.restore();
}
let terrainImg: ImageData | null = null; const MAP_PX = 1024;
const REGION_RGB = [[232, 241, 255], [70, 150, 100], [255, 140, 175], [255, 211, 90], [224, 143, 47], [108, 196, 242], [255, 179, 71], [184, 200, 238], [120, 100, 160], [255, 70, 100]];
function buildTerrain() {
  const n = MAP_PX; const hs = new Float32Array(n * n); const k = WORLD_SIZE / n; let lo = 1e9, hi = -1e9;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const h = heightAt(x * k, y * k); hs[y * n + x] = h; if (h < lo) lo = h; if (h > hi) hi = h; }
  const img = new ImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x; const h = hs[i]; const t = (h - lo) / (hi - lo); const rx = Math.max(0, Math.min(9, (x * k) / CELL - 0.5)); const r0 = Math.floor(rx), r1 = Math.min(9, r0 + 1), f = rx - r0;
    const base = [0, 1, 2].map(c => REGION_RGB[r0][c] * (1 - f) + REGION_RGB[r1][c] * f);
    const hx = hs[y * n + Math.min(n - 1, x + 1)] - hs[y * n + Math.max(0, x - 1)], hy = hs[Math.min(n - 1, y + 1) * n + x] - hs[Math.max(0, y - 1) * n + x];
    let shade = 0.78 + (-hx * 0.7 - hy * 0.7) * 0.16; shade = Math.max(0.45, Math.min(1.25, shade)); // hillshade lit from the north-west
    const contour = Math.abs(((h * 0.5) % 1 + 1) % 1 - 0.5) < 0.045 ? 0.82 : 1; // contour lines
    const lowland = 1 - t * 0.35; const o = i * 4;
    img.data[o] = Math.min(255, base[0] * shade * contour * lowland * 0.85 + 22); img.data[o + 1] = Math.min(255, base[1] * shade * contour * lowland * 0.85 + 26); img.data[o + 2] = Math.min(255, base[2] * shade * contour * lowland * 0.9 + 40); img.data[o + 3] = 255;
  }
  return img;
}
export function drawBigMap(cv: HTMLCanvasElement, px: number, pz: number, save: SaveData, yaw = 0, objective: { x: number; z: number } | null = null) {
  if (cv.width !== MAP_PX) { cv.width = MAP_PX; cv.height = MAP_PX; }
  const c = cv.getContext('2d')!; const S = MAP_PX / 10; if (!terrainImg) terrainImg = buildTerrain(); c.putImageData(terrainImg, 0, 0);
  const sx = (x: number) => x / WORLD_SIZE * MAP_PX;
  for (const sc of SCENES) { // fog of war: unexplored scenes are dark and desaturated
    const x = sc.gx * S, y = sc.gz * S; if (!save.visited.includes(sc.id)) { c.fillStyle = 'rgba(8,12,36,.72)'; c.fillRect(x, y, S, S); c.fillStyle = 'rgba(255,255,255,.22)'; c.font = 'bold 40px -apple-system, sans-serif'; c.textAlign = 'center'; c.fillText('?', x + S / 2, y + S / 2 + 14); c.textAlign = 'left'; }
  }
  c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 1; for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(i * S, 0); c.lineTo(i * S, MAP_PX); c.moveTo(0, i * S); c.lineTo(MAP_PX, i * S); c.stroke(); }
  c.font = '600 12px -apple-system, sans-serif'; c.textBaseline = 'top';
  for (const sc of SCENES) { const x = sc.gx * S, y = sc.gz * S; if (!save.visited.includes(sc.id)) continue; const got = save.stars.filter(i => Math.floor(i / 3) === sc.id).length; c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(x + 3, y + 3, S - 6, 34); c.fillStyle = '#fff'; c.fillText(`${sc.id + 1} ${sc.name}`.slice(0, 19), x + 7, y + 6); c.fillStyle = got === 3 ? '#ffd35a' : 'rgba(255,255,255,.7)'; c.fillText('★'.repeat(got) + '☆'.repeat(3 - got), x + 7, y + 21);
    const medal = Object.entries(save.medals).find(([k]) => k === `mg-${sc.id}`); if (sc.minigame !== 'none') { c.font = '18px serif'; c.fillText(medal ? ['🎮', '🥉', '🥈', '🥇'][medal[1]] : '🎮', x + S - 28, y + S - 26); c.font = '600 12px -apple-system, sans-serif'; }
    const beat = BEATS.find(b => b.scene === sc.id); if (beat) { c.font = '18px serif'; c.fillText(save.beats.includes(beat.id) ? '✅' : '📖', x + 6, y + S - 26); c.font = '600 12px -apple-system, sans-serif'; } }
  c.textBaseline = 'alphabetic'; c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(0, MAP_PX - 24, MAP_PX, 24); c.fillStyle = '#fff'; c.font = '700 10px -apple-system, sans-serif'; REGIONS.forEach((r, i) => c.fillText(r.name.toUpperCase().replace('JOLLYWOBBLE ', '').replace('GLIMMERMAS ', '').replace('CANDY-CANE ', 'CANDY '), i * S + 5, MAP_PX - 8));
  // objective ping
  if (objective) { const t = performance.now() / 400; const ox = sx(objective.x), oz = sx(objective.z); c.strokeStyle = '#ffd35a'; c.lineWidth = 3; c.beginPath(); c.arc(ox, oz, 12 + Math.sin(t) * 4, 0, 7); c.stroke(); c.fillStyle = '#ffd35a'; c.beginPath(); c.arc(ox, oz, 5, 0, 7); c.fill(); }
  // player arrow
  c.save(); c.translate(sx(px), sx(pz)); c.rotate(-yaw + Math.PI); c.fillStyle = '#ff453a'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -16); c.lineTo(11, 12); c.lineTo(0, 6); c.lineTo(-11, 12); c.closePath(); c.fill(); c.stroke(); c.restore();
  // compass rose + scale bar
  c.save(); c.translate(MAP_PX - 60, 64); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(-44, -44, 88, 88); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -34); c.lineTo(0, 34); c.moveTo(-34, 0); c.lineTo(34, 0); c.stroke(); c.fillStyle = '#ff453a'; c.beginPath(); c.moveTo(0, -34); c.lineTo(7, -8); c.lineTo(-7, -8); c.fill(); c.fillStyle = '#fff'; c.font = '700 14px -apple-system, sans-serif'; c.textAlign = 'center'; c.fillText('N', 0, -38 + 0); c.restore();
  c.fillStyle = '#fff'; c.fillRect(20, MAP_PX - 52, sx(100), 4); c.font = '600 12px -apple-system, sans-serif'; c.fillText('100 m', 24, MAP_PX - 58);
}
