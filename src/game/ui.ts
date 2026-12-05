import { SCENES, REGIONS, CELL } from '../data/scenes';
import { ACTS, BEATS } from '../data/story';
import { ACHIEVEMENTS, HATS, SIDE_QUESTS, questProgress, completion, unlockedHats } from './progress';
import type { SaveData } from './save';
import { WORLD_SIZE } from './world';

const css = `
.panel{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(680px,94vw);max-height:84vh;overflow:auto;background:rgba(10,14,40,.95);border:3px solid #ffd35a;border-radius:20px;padding:18px 24px;z-index:6;display:none;font-size:17px;line-height:1.45}
.panel h2{margin:0 0 10px;color:#8fe36b}.panel h3{margin:14px 0 4px;color:#ffd35a}.panel .row{display:flex;justify-content:space-between;gap:12px;align-items:center;margin:6px 0}
.panel .done{color:#8fe36b}.panel .todo{opacity:.6}.panel button{font-size:16px;padding:6px 16px}.bar{height:8px;background:#26305f;border-radius:6px;overflow:hidden;flex:1}.bar i{display:block;height:100%;background:#8fe36b}
#compass{position:fixed;top:56px;left:50%;transform:translateX(-50%);font-size:15px;background:rgba(10,14,40,.65);border:2px solid #ffd35a;border-radius:16px;padding:4px 12px;pointer-events:none}
#minimap{position:fixed;right:12px;top:56px;width:130px;height:130px;border:3px solid #ffd35a;border-radius:50%;background:#0b1030;pointer-events:none}
#fps{position:fixed;left:12px;top:56px;font-size:12px;opacity:.6;pointer-events:none}
.reduced *{transition:none!important}
`;
export function injectCss() { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); }
function panel(id: string) { let el = document.getElementById(id); if (!el) { el = document.createElement('div'); el.id = id; el.className = 'panel'; document.body.appendChild(el); } return el; }
export function hidePanels() { document.querySelectorAll('.panel').forEach(p => (p as HTMLElement).style.display = 'none'); }
export function isPanelOpen() { return [...document.querySelectorAll('.panel')].some(p => (p as HTMLElement).style.display === 'block'); }
const bar = (v: number, t: number) => `<div class="bar"><i style="width:${Math.min(100, v / t * 100)}%"></i></div>`;

export function showQuestLog(s: SaveData) {
  const el = panel('questlog'); const next = BEATS.find(b => !s.beats.includes(b.id));
  el.innerHTML = `<h2>Quest Log</h2><div><b>Main story:</b> ${next ? `${ACTS[next.act - 1]}. Next: ${SCENES[next.scene].name} (${SCENES[next.scene].regionName}).` : 'Complete! Roam free.'}</div>${bar(s.beats.length, BEATS.length)}<small>${s.beats.length}/${BEATS.length} beats</small><h3>Region star hunts</h3>` +
    SIDE_QUESTS.map(q => { const p = questProgress(q, s); const d = s.quests.includes(q.id); return `<div class="row ${d ? 'done' : ''}"><span>${d ? '✓ ' : ''}${q.title}</span>${bar(p, q.need)}<small>${p}/${q.need}</small></div>`; }).join('') + `<p><small>Tab or Esc to close</small></p>`; el.style.display = 'block';
}
export function showStats(s: SaveData) {
  const el = panel('stats-panel'); const gold = Object.values(s.medals).filter(m => m === 3).length, silver = Object.values(s.medals).filter(m => m === 2).length, bronze = Object.values(s.medals).filter(m => m === 1).length;
  el.innerHTML = `<h2>Stats and Achievements</h2><div class="row"><span>Completion</span>${bar(completion(s), 100)}<b>${completion(s)}%</b></div>
  <div class="row"><span>Play time</span><b>${Math.floor(s.playSeconds / 3600)}h ${Math.floor(s.playSeconds / 60) % 60}m</b></div><div class="row"><span>Stars</span><b>${s.stars.length}/300</b></div><div class="row"><span>Scenes visited</span><b>${s.visited.length}/100</b></div>
  <div class="row"><span>Medals</span><b>🥇${gold} 🥈${silver} 🥉${bronze}</b></div><div class="row"><span>Wobblers chatted with</span><b>${s.talked}</b></div><div class="row"><span>Merry / Mischief</span><b>${s.merry} / ${s.mischief}</b></div>
  <h3>Achievements (${s.achievements.length}/${ACHIEVEMENTS.length})</h3>` + ACHIEVEMENTS.map(a => `<div class="row ${s.achievements.includes(a.id) ? 'done' : 'todo'}"><span>${s.achievements.includes(a.id) ? '🏆' : '🔒'} <b>${a.title}</b> — ${a.desc}</span></div>`).join('') + `<p><small>Press I to close</small></p>`; el.style.display = 'block';
}
export function showPause(s: SaveData, onChange: () => void, onReset: () => void, onHat: (id: string) => void, onResume: () => void) {
  const el = panel('pause'); const st = s.settings; const hats = unlockedHats(s.stars.length);
  el.innerHTML = `<h2>Paused</h2><div class="row"><label>Volume</label><input id="s-vol" type="range" min="0" max="1" step="0.05" value="${st.volume}"></div>
  <div class="row"><label>Subtitle size</label><input id="s-sub" type="range" min="14" max="34" step="1" value="${st.subtitle}"></div>
  <div class="row"><label>Field of view</label><input id="s-fov" type="range" min="45" max="95" step="1" value="${st.fov}"></div>
  <div class="row"><label>Camera sensitivity</label><input id="s-sens" type="range" min="0.3" max="2.5" step="0.1" value="${st.sensitivity}"></div>
  <div class="row"><label>Invert camera Y</label><input id="s-inv" type="checkbox" ${st.invertY ? 'checked' : ''}></div>
  <div class="row"><label>Reduced motion</label><input id="s-red" type="checkbox" ${st.reducedMotion ? 'checked' : ''}></div>
  <div class="row"><label>Hat (unlocked with stars)</label><select id="s-hat">${HATS.map(h => `<option value="${h.id}" ${s.hat === h.id ? 'selected' : ''} ${hats.includes(h) ? '' : 'disabled'}>${h.name}${hats.includes(h) ? '' : ` (${h.need} stars)`}</option>`).join('')}</select></div>
  <div class="row"><button id="s-resume">Resume</button><button id="s-reset" style="background:#444">Reset save</button></div><p><small>Esc to resume · H controls · I stats · Tab quests · M map · V photo filters</small></p>`; el.style.display = 'block';
  const q = (id: string) => document.getElementById(id) as HTMLInputElement;
  const apply = () => { st.volume = +q('s-vol').value; st.subtitle = +q('s-sub').value; st.fov = +q('s-fov').value; st.sensitivity = +q('s-sens').value; st.invertY = q('s-inv').checked; st.reducedMotion = q('s-red').checked; onChange(); };
  ['s-vol', 's-sub', 's-fov', 's-sens', 's-inv', 's-red'].forEach(id => q(id).addEventListener('input', apply)); (document.getElementById('s-hat') as HTMLSelectElement).onchange = e => onHat((e.target as HTMLSelectElement).value);
  q('s-resume').onclick = onResume; q('s-reset').onclick = () => { if (confirm('Erase all progress?')) onReset(); };
}
export function showControls() {
  const el = panel('controls'); el.innerHTML = `<h2>Controls</h2><div class="row"><span>Move</span><b>WASD / arrows</b></div><div class="row"><span>Run</span><b>Shift</b></div><div class="row"><span>Jump / double jump / glide</span><b>Space (hold to glide)</b></div><div class="row"><span>Dash</span><b>F</b></div>
  <div class="row"><span>Throw snowball</span><b>R</b></div><div class="row"><span>Interact / talk / grab</span><b>E</b></div><div class="row"><span>Bark with Pickle (find nearest star)</span><b>B</b></div><div class="row"><span>Emote wave</span><b>G</b></div><div class="row"><span>Camera</span><b>Drag, Q/Z, wheel zoom</b></div>
  <div class="row"><span>Map (click a visited scene to fast travel)</span><b>M</b></div><div class="row"><span>Quest log / stats</span><b>Tab / I</b></div><div class="row"><span>Photo mode / filters</span><b>P / V</b></div><div class="row"><span>Music mute / night skip</span><b>N / T</b></div><div class="row"><span>Pause</span><b>Esc</b></div><p><small>H to close</small></p>`; el.style.display = 'block';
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
  const c = cv.getContext('2d')!; c.clearRect(0, 0, 130, 130); c.save(); c.beginPath(); c.arc(65, 65, 62, 0, 7); c.clip(); c.fillStyle = '#0b1030'; c.fillRect(0, 0, 130, 130); const k = 130 / (CELL * 3); c.translate(65, 65);
  for (const s of SCENES) { const cx = (s.gx * CELL + CELL / 2 - px) * k, cz = (s.gz * CELL + CELL / 2 - pz) * k; if (Math.abs(cx) > 120 || Math.abs(cz) > 120) continue; c.fillStyle = save.visited.includes(s.id) ? REGION_COL[s.region] : '#1c2550'; c.globalAlpha = 0.8; c.fillRect(cx - CELL * k / 2 + 1, cz - CELL * k / 2 + 1, CELL * k - 2, CELL * k - 2); }
  c.globalAlpha = 1; if (target) { const tx = Math.max(-58, Math.min(58, (target.x - px) * k)), tz = Math.max(-58, Math.min(58, (target.z - pz) * k)); c.fillStyle = '#ffd35a'; c.beginPath(); c.arc(tx, tz, 4, 0, 7); c.fill(); }
  c.rotate(yaw); c.fillStyle = '#c8102e'; c.beginPath(); c.moveTo(0, -8); c.lineTo(6, 6); c.lineTo(-6, 6); c.fill(); c.restore();
}
export function drawBigMap(cv: HTMLCanvasElement, px: number, pz: number, save: SaveData) {
  const c = cv.getContext('2d')!; const S = cv.width / 10; c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = '#0b1030'; c.fillRect(0, 0, cv.width, cv.height);
  for (const s of SCENES) { const seen = save.visited.includes(s.id); c.fillStyle = seen ? REGION_COL[s.region] : '#1c2550'; c.fillRect(s.gx * S + 1, s.gz * S + 1, S - 2, S - 2); if (seen) { const got = save.stars.filter(i => Math.floor(i / 3) === s.id).length; c.fillStyle = '#000'; c.font = '10px sans-serif'; c.fillText(String(s.id + 1), s.gx * S + 4, s.gz * S + 12); c.fillText('★'.repeat(got) + '☆'.repeat(3 - got), s.gx * S + 4, s.gz * S + S - 6); } }
  c.fillStyle = '#fff'; c.font = 'bold 11px sans-serif'; REGIONS.forEach((r, i) => c.fillText(r.name, i * S + 3, cv.height - 3)); c.fillStyle = '#c8102e'; c.beginPath(); c.arc(px / WORLD_SIZE * cv.width, pz / WORLD_SIZE * cv.height, 7, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
}
