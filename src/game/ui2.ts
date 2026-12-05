import { PHOTO_SUBJECTS } from './challenges';
import { SCENES } from '../data/scenes';
import { ACTS, BEATS } from '../data/story';
import { GFX_ORDER, PRESETS, getGfx } from './graphics';
import { LANGS, t } from './i18n';
import { ACHIEVEMENTS, SIDE_QUESTS, SHOP, HATS, questProgress, unlockedHats, completion, dailyChallenge } from './progress';
import { ACTIONS, keyLabel, keyOf } from './keys';
import { exportSave, importSave, type SaveData } from './save';
import { MG_TITLES } from '../data/scenes';

function panel(id: string) { let el = document.getElementById(id); if (!el) { el = document.createElement('div'); el.id = id; el.className = 'panel'; el.setAttribute('role', 'dialog'); document.body.appendChild(el); } return el; }
const bar = (v: number, tt: number) => `<div class="bar"><i style="width:${Math.min(100, (v / tt) * 100)}%"></i></div>`;
const hide = (el: HTMLElement) => { el.style.display = 'none'; };
const closeBtn = (el: HTMLElement, label = t('close'), fn?: () => void) => { const b = document.createElement('button'); b.className = 'x-close'; b.textContent = label; b.onclick = () => { hide(el); fn?.(); }; el.appendChild(b); };
const q = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

export interface PauseHooks { onChange(): void; onGfx(id: string): void; onReset(): void; onHat(id: string): void; onResume(): void; next?(): string[]; open(name: 'options' | 'shop' | 'keys' | 'jukebox' | 'diag' | 'arcade' | 'journal'): void }
export function showPause(s: SaveData, h: PauseHooks) {
  const el = panel('pause'); const st = s.settings; const hats = s.settings.unlockAll ? HATS : unlockedHats(s.stars.length, s.owned);
  el.innerHTML = `<h2>${t('paused')}</h2>
  ${h.next ? `<h3>Next up</h3>${h.next().map(x => `<div class="row"><span>${x}</span></div>`).join('')}` : ''}
  <div class="row"><label>${t('graphics')}</label><select id="s-gfx">${GFX_ORDER.map(id => `<option value="${id}" ${getGfx(st.graphics).id === id ? 'selected' : ''}>${PRESETS[id].label}</option>`).join('')}</select></div>
  <div class="row"><label>${t('volume')}</label><input id="s-vol" type="range" min="0" max="1" step="0.05" value="${st.volume}" aria-label="${t('volume')}"></div>
  <div class="row"><label>${t('hat')}</label><select id="s-hat">${HATS.map(x => `<option value="${x.id}" ${s.hat === x.id ? 'selected' : ''} ${hats.includes(x) ? '' : 'disabled'}>${x.name}${hats.includes(x) ? '' : ' 🔒'}</option>`).join('')}</select></div>
  <div class="row grid"><button id="p-journal">${t('journal')}</button><button id="p-shop">${t('shop')}</button><button id="p-options">${t('options')}</button><button id="p-keys">${t('controls')}</button><button id="p-jukebox">${t('jukebox')}</button><button id="p-diag">${t('diagnostics')}</button>${st.unlockAll ? '<button id="p-arcade">🕹 Minigame arcade</button>' : ''}</div>
  <div class="row"><button id="s-resume">${t('resume')}</button><button id="s-reset" style="background:#444">${t('resetSave')}</button></div>`; el.style.display = 'block';
  q('s-vol').addEventListener('input', () => { st.volume = +(q<HTMLInputElement>('s-vol').value); h.onChange(); });
  q<HTMLSelectElement>('s-gfx').onchange = e => h.onGfx((e.target as HTMLSelectElement).value); q<HTMLSelectElement>('s-hat').onchange = e => h.onHat((e.target as HTMLSelectElement).value);
  q('s-resume').onclick = h.onResume; q('s-reset').onclick = () => { if (confirm('Erase all progress?')) h.onReset(); };
  (['journal', 'shop', 'options', 'keys', 'jukebox', 'diag', 'arcade'] as const).forEach(n => { const b = document.getElementById('p-' + n); if (b) b.onclick = () => h.open(n); });
}

export function showOptions(s: SaveData, onChange: () => void, onImport: (d: SaveData) => void, onBack: () => void) {
  const el = panel('options'); const st = s.settings;
  const slider = (id: string, label: string, v: number, min: number, max: number, step: number) => `<div class="row"><label for="${id}">${label}</label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"></div>`;
  const toggle = (id: string, label: string, on: boolean) => `<div class="row"><label for="${id}">${label}</label><input id="${id}" type="checkbox" ${on ? 'checked' : ''}></div>`;
  el.innerHTML = `<h2>${t('options')}</h2>` + `<div class="row"><label for="o-lang">${t('language')}</label><select id="o-lang">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${st.lang === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>` +
    slider('o-music', t('music'), st.musicVol, 0, 1, 0.05) + slider('o-sfx', t('sfx'), st.sfxVol, 0, 1, 0.05) + slider('o-voice', t('voice'), st.voiceVol, 0, 1, 0.05) + slider('o-sub', t('subtitle'), st.subtitle, 14, 34, 1) + slider('o-fov', t('fov'), st.fov, 45, 95, 1) + slider('o-sens', t('sens'), st.sensitivity, 0.3, 2.5, 0.1) +
    toggle('o-inv', t('invert'), st.invertY) + toggle('o-red', t('reduced'), st.reducedMotion) + toggle('o-con', t('contrast'), st.highContrast) +
    `<div class="row"><label for="o-cb">${t('colorblind')}</label><select id="o-cb">${['none', 'protanopia', 'deuteranopia', 'tritanopia'].map(v => `<option value="${v}" ${st.colorblind === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>` +
    toggle('o-touch', t('touch'), st.touchControls) + toggle('o-left', t('leftHanded'), st.leftHanded) + slider('o-tsize', t('touchSize'), st.touchScale, 0.7, 1.5, 0.05) + slider('o-top', t('touchOpacity'), st.touchOpacity, 0.3, 1, 0.05) + toggle('o-bat', t('battery'), st.batterySaver) + toggle('o-unlock', '🔓 Unlock all (every scene, minigame, hat, scarf and collar)', st.unlockAll) +
    `<h3>${t('saveCodes')}</h3><div class="row"><button id="o-exp">${t('exportSave')}</button></div><div class="row"><input id="o-code" placeholder="${t('pasteHere')}" style="flex:1;background:rgba(120,120,128,.3);color:#fff;border:none;padding:10px;font-size:15px"><button id="o-imp">${t('importSave')}</button></div><p id="o-msg"></p>`;
  closeBtn(el, t('back'), onBack); el.style.display = 'block';
  const apply = () => { st.unlockAll = q<HTMLInputElement>('o-unlock').checked; st.lang = q<HTMLSelectElement>('o-lang').value; st.musicVol = +q<HTMLInputElement>('o-music').value; st.sfxVol = +q<HTMLInputElement>('o-sfx').value; st.voiceVol = +q<HTMLInputElement>('o-voice').value; st.subtitle = +q<HTMLInputElement>('o-sub').value; st.fov = +q<HTMLInputElement>('o-fov').value; st.sensitivity = +q<HTMLInputElement>('o-sens').value; st.invertY = q<HTMLInputElement>('o-inv').checked; st.reducedMotion = q<HTMLInputElement>('o-red').checked; st.highContrast = q<HTMLInputElement>('o-con').checked; st.colorblind = q<HTMLSelectElement>('o-cb').value; st.touchControls = q<HTMLInputElement>('o-touch').checked; st.leftHanded = q<HTMLInputElement>('o-left').checked; st.touchScale = +q<HTMLInputElement>('o-tsize').value; st.touchOpacity = +q<HTMLInputElement>('o-top').value; st.batterySaver = q<HTMLInputElement>('o-bat').checked; onChange(); };
  ['o-lang', 'o-music', 'o-sfx', 'o-voice', 'o-sub', 'o-fov', 'o-sens', 'o-inv', 'o-red', 'o-con', 'o-cb', 'o-touch', 'o-left', 'o-tsize', 'o-top', 'o-bat', 'o-unlock'].forEach(id => q(id).addEventListener('input', apply));
  q('o-lang').addEventListener('change', () => { apply(); showOptions(s, onChange, onImport, onBack); });
  q('o-exp').onclick = async () => { const code = exportSave(s); q<HTMLInputElement>('o-code').value = code; try { await navigator.clipboard.writeText(code); q('o-msg').textContent = t('copied'); } catch { q('o-msg').textContent = code.slice(0, 40) + '…'; } };
  q('o-imp').onclick = () => { const d = importSave(q<HTMLInputElement>('o-code').value); if (!d) { q('o-msg').textContent = t('badCode'); return; } onImport(d); q('o-msg').textContent = t('imported'); };
}

export function showShop(s: SaveData, buy: (id: string) => string, onBack: () => void) {
  const el = panel('shop'); const row = (it: typeof SHOP[number]) => { const own = s.settings.unlockAll || s.owned.includes(it.id); const eq = it.kind === 'hat' ? s.hat === it.value : it.kind === 'scarf' ? s.outfit.scarf === it.value : s.outfit.collar === it.value; return `<div class="row"><span>${it.name}</span>${own ? `<button data-id="${it.id}" ${eq ? 'disabled' : ''}>${eq ? t('equipped') : t('equip')}</button>` : `<button data-id="${it.id}">${t('buy')} · ${it.price} 🪙</button>`}</div>`; };
  el.innerHTML = `<h2>${t('shop')}</h2><div class="row"><b>${t('coins')}</b><b>🪙 ${s.coins}</b></div><h3>Hats</h3>${SHOP.filter(i => i.kind === 'hat').map(row).join('')}<h3>Grumble's scarf</h3>${SHOP.filter(i => i.kind === 'scarf').map(row).join('')}<h3>Jax's collar</h3>${SHOP.filter(i => i.kind === 'collar').map(row).join('')}<p id="shop-msg"></p>`;
  closeBtn(el, t('back'), onBack); el.style.display = 'block'; el.querySelectorAll('button[data-id]').forEach(b => { (b as HTMLButtonElement).onclick = () => { const m = buy((b as HTMLElement).dataset.id!); showShop(s, buy, onBack); q('shop-msg').textContent = m; }; });
}

export function showKeybinds(s: SaveData, onChange: () => void, onBack: () => void) {
  const el = panel('keys'); el.innerHTML = `<h2>${t('bindings')}</h2>` + ACTIONS.map(a => `<div class="row"><span>${a.label}</span><button data-a="${a.id}">${keyLabel(keyOf(s.settings, a.id))}</button></div>`).join('') + `<div class="row"><button id="k-reset">${t('resetKeys')}</button></div><p><small>WASD / arrows move · Shift run · drag to look</small></p>`;
  closeBtn(el, t('back'), onBack); el.style.display = 'block';
  el.querySelectorAll('button[data-a]').forEach(b => { (b as HTMLButtonElement).onclick = () => { (b as HTMLElement).textContent = t('pressKey'); const h = (e: KeyboardEvent) => { e.preventDefault(); e.stopPropagation(); const k = e.key.toLowerCase(); if (k !== 'escape') { for (const a of ACTIONS) if (a.id !== (b as HTMLElement).dataset.a && keyOf(s.settings, a.id) === k) s.settings.keys[a.id] = ' '; s.settings.keys[(b as HTMLElement).dataset.a!] = k; } window.removeEventListener('keydown', h, true); onChange(); showKeybinds(s, onChange, onBack); }; window.addEventListener('keydown', h, true); }; });
  q('k-reset').onclick = () => { s.settings.keys = {}; onChange(); showKeybinds(s, onChange, onBack); };
}

export function showJournal(s: SaveData, mgIds: string[], onClose: () => void) {
  const el = panel('questlog'); const next = BEATS.find(b => !s.beats.includes(b.id)); const daily = dailyChallenge(s.daily.date, mgIds);
  const done = BEATS.filter(b => s.beats.includes(b.id));
  el.innerHTML = `<h2>${t('journal')}</h2><div><b>${t('mainStory')}:</b> ${next ? `${ACTS[next.act - 1]}. Next: ${SCENES[next.scene].name} (${SCENES[next.scene].regionName}).` : 'Complete! Roam free.'}</div>${bar(s.beats.length, BEATS.length)}<small>${s.beats.length}/${BEATS.length}</small>
  <h3>${t('daily')}</h3><div class="row ${s.daily.done ? 'done' : ''}"><span>${s.daily.done ? '✓ ' : ''}Score a silver medal in ${MG_TITLES[daily.game] ?? daily.game}</span><b>+${daily.rewardCoins} 🪙</b></div>
  <h3>${t('hunts')}</h3>` + SIDE_QUESTS.map(qq => { const p = questProgress(qq, s); const d = s.quests.includes(qq.id); return `<div class="row ${d ? 'done' : ''}"><span>${d ? '✓ ' : ''}${qq.title}</span>${bar(p, qq.need)}<small>${p}/${qq.need}</small></div>`; }).join('') +
  `<h3>${t('album')} (${s.photos.length}/${PHOTO_SUBJECTS.length})</h3>` + PHOTO_SUBJECTS.map(p => `<div class="row ${s.photos.includes(p.id) ? 'done' : 'todo'}"><span>${s.photos.includes(p.id) ? '📸' : '▫️'} ${p.title}</span></div>`).join('') +
  `<h3>${t('cards')} (${s.cards.length})</h3><div>${s.cards.length ? s.cards.map(c => `<span style="display:inline-block;margin:2px 6px 2px 0;padding:2px 8px;border:1px solid rgba(255,255,255,.3)">🃏 ${c}</span>`).join('') : '<small>Finish scene challenges (blue beacons) and find secrets to collect cards.</small>'}</div>` +
  (Object.keys(s.trials).length ? `<h3>${t('trials')}</h3>` + Object.entries(s.trials).map(([k, v]) => `<div class="row"><span>${SCENES[+k.replace('ch-', '')]?.name ?? k}</span><b>${v}s</b></div>`).join('') : '') +
  `<h3>${t('recap')}</h3>` + (done.length ? done.map(b => `<div style="margin:6px 0"><b>${b.speaker}:</b> <span style="opacity:.8">${b.lines[0]}</span></div>`).join('') : '<small>Nothing yet. Press E at a green beam.</small>');
  closeBtn(el, t('close'), onClose); el.style.display = 'block';
}

export function showStatsPanel(s: SaveData) {
  const el = panel('stats-panel'); const gold = Object.values(s.medals).filter(m => m === 3).length, silver = Object.values(s.medals).filter(m => m === 2).length, bronze = Object.values(s.medals).filter(m => m === 1).length;
  el.innerHTML = `<h2>${t('stats')}</h2><div class="row"><span>Completion</span>${bar(completion(s), 100)}<b>${completion(s)}%</b></div><div class="row"><span>Play time</span><b>${Math.floor(s.playSeconds / 3600)}h ${Math.floor(s.playSeconds / 60) % 60}m</b></div><div class="row"><span>${t('stars')}</span><b>${s.stars.length}/300</b></div><div class="row"><span>${t('scenes')}</span><b>${s.visited.length}/100</b></div>
  <div class="row"><span>Medals</span><b>🥇${gold} 🥈${silver} 🥉${bronze}</b></div><div class="row"><span>${t('coins')}</span><b>🪙 ${s.coins}</b></div><div class="row"><span>Challenges</span><b>${s.challenges.length}/100</b></div><div class="row"><span>Secrets</span><b>${s.secrets.length}/10</b></div><div class="row"><span>${t('merry')} / ${t('mischief')}</span><b>${s.merry} / ${s.mischief}</b></div>
  <h3>${t('achievements')} (${s.achievements.length}/${ACHIEVEMENTS.length})</h3>` + ACHIEVEMENTS.map(a => `<div class="row ${s.achievements.includes(a.id) ? 'done' : 'todo'}"><span>${s.achievements.includes(a.id) ? '🏆' : '🔒'} <b>${a.title}</b> — ${a.desc}</span></div>`).join(''); closeBtn(el); el.style.display = 'block';
}

export function showJukebox(themes: { id: string; name: string; unlocked: boolean }[], play: (id: string) => void, stop: () => void, onBack: () => void) {
  const el = panel('jukebox'); el.innerHTML = `<h2>${t('jukebox')}</h2>` + themes.map(x => `<div class="row ${x.unlocked ? '' : 'todo'}"><span>${x.unlocked ? '🎵' : '🔒'} ${x.name}</span>${x.unlocked ? `<button data-t="${x.id}">▶</button>` : ''}</div>`).join('') + `<div class="row"><button id="jb-stop">■ Stop and return to the world music</button></div>`;
  closeBtn(el, t('back'), onBack); el.style.display = 'block'; el.querySelectorAll('button[data-t]').forEach(b => { (b as HTMLButtonElement).onclick = () => play((b as HTMLElement).dataset.t!); }); q('jb-stop').onclick = stop;
}

export function showArcade(games: [string, string][], play: (id: string) => void, onBack: () => void) {
  const el = panel('arcade'); el.innerHTML = `<h2>🕹 Minigame arcade</h2>` + games.map(([id, name]) => `<div class="row"><span>${name}</span><button data-g="${id}">Play</button></div>`).join('');
  closeBtn(el, t('back'), onBack); el.style.display = 'block'; el.querySelectorAll('button[data-g]').forEach(b => { (b as HTMLButtonElement).onclick = () => play((b as HTMLElement).dataset.g!); });
}
