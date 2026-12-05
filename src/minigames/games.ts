import type { MiniGame } from './types';
import { audio } from '../game/audio';
import { fx } from './fx';
import { chimes, stacker, fishing, slalom, lanterns, wrap } from './games2';
import { whack, match, catcher, balance, maze, pop, lights, dodge, ttt, slide, rhyme, cocoa, rope, reaction, sort } from './games3';
const R = Math.random;

export const snowball: MiniGame = {
  id: 'snowball', title: 'Snowball Alley', intro: 'Click targets to throw snowballs. 30 seconds. Gold ones are worth more.', thresholds: [8, 16, 26],
  run(c, w, h, d, _k, done) {
    let t = 30, score = 0, spawn = 0; const targets: { x: number; y: number; r: number; life: number; gold: boolean }[] = []; const splats: { x: number; y: number; t: number }[] = [];
    return {
      update(dt) { t -= dt; spawn -= dt; if (spawn <= 0) { spawn = Math.max(0.25, 0.9 - d * 0.1); targets.push({ x: 60 + R() * (w - 120), y: 60 + R() * (h - 140), r: 20 + R() * 20, life: 1.6 - d * 0.1, gold: R() < 0.15 }); }
        targets.forEach(x => x.life -= dt); for (let i = targets.length - 1; i >= 0; i--) if (targets[i].life <= 0) targets.splice(i, 1);
        splats.forEach(s => s.t -= dt); if (t <= 0) { done(score); } },
      draw() { fx.bg(c, w, h); targets.forEach(x => { fx.glow(c, x.x, x.y, x.r * 1.8, x.gold ? 'rgba(255,211,90,.55)' : 'rgba(255,80,100,.35)'); [1, 0.72, 0.44].forEach((k, i) => { c.fillStyle = x.gold ? (i % 2 ? '#fff4c2' : '#ffd35a') : (i % 2 ? '#fff' : '#c8102e'); c.beginPath(); c.arc(x.x, x.y, x.r * k, 0, 7); c.fill(); }); c.strokeStyle = '#0b1030'; c.lineWidth = 2; c.beginPath(); c.arc(x.x, x.y, x.r, 0, 7); c.stroke(); });
        splats.filter(s => s.t > 0).forEach(s => { c.fillStyle = 'rgba(255,255,255,.9)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(s.x + Math.cos(k * 1.05) * (0.3 - s.t) * 70, s.y + Math.sin(k * 1.05) * (0.3 - s.t) * 70, 6 * s.t * 3, 0, 7); c.fill(); } }); fx.hud(c, w, `Time ${t.toFixed(0)}   Score ${score}`); },
      click(px, py) { splats.push({ x: px, y: py, t: 0.3 }); const i = targets.findIndex(x => Math.hypot(x.x - px, x.y - py) < x.r); if (i >= 0) { const g = targets[i].gold; score += g ? 3 : 1; fx.burst(px, py, g ? '#ffd35a' : '#ffffff', g ? 24 : 14); fx.popup(g ? '+3' : '+1', px, py - 10, g ? '#ffd35a' : '#fff'); if (g) fx.flash('#ffd35a'); targets.splice(i, 1); audio.sfx('hit'); } else { fx.shake(); audio.sfx('miss'); } },
      stop() {},
    };
  },
};

export const stardash: MiniGame = {
  id: 'stardash', title: 'Star Dash', intro: 'Steer with A/D or arrows. Collect stars, dodge icicles. 30 seconds.', thresholds: [10, 20, 32],
  run(c, w, h, d, keys, done) {
    let t = 30, score = 0, px = w / 2, sp = 0, hurt = 0; const items: { x: number; y: number; star: boolean }[] = [];
    return {
      update(dt) { t -= dt; hurt -= dt; sp -= dt; const dir = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0); px = Math.max(20, Math.min(w - 20, px + dir * 360 * dt));
        if (sp <= 0) { sp = 0.35 - d * 0.03; items.push({ x: 20 + R() * (w - 40), y: -10, star: R() < 0.6 }); }
        for (let i = items.length - 1; i >= 0; i--) { const it = items[i]; it.y += (200 + d * 30) * dt; if (Math.abs(it.x - px) < 26 && Math.abs(it.y - (h - 50)) < 26) { if (it.star) { score++; fx.burst(px, h - 50, '#ffd35a'); fx.popup('+1', px, h - 70, '#ffd35a'); audio.sfx('star'); } else { score = Math.max(0, score - 2); hurt = 0.5; fx.shake(); fx.burst(px, h - 50, '#9fe8ff'); audio.sfx('miss'); } items.splice(i, 1); } else if (it.y > h + 20) items.splice(i, 1); }
        if (t <= 0) done(score); },
      draw() { fx.bg(c, w, h); items.forEach(i => { if (i.star) fx.glow(c, i.x, i.y, 26, 'rgba(255,225,120,.6)'); fx.emoji(c, i.star ? '⭐' : '🧊', i.x, i.y, 32, false); }); fx.emoji(c, hurt > 0 ? '😵' : '🛷', px, h - 40, 44); fx.hud(c, w, `Time ${t.toFixed(0)}   Stars ${score}`); },
      stop() {},
    };
  },
};

export const carol: MiniGame = {
  id: 'carol', title: 'Carol Duel', intro: 'Press the arrow keys (or A S W D) as notes cross the line. Rhythm!', thresholds: [12, 24, 36],
  run(c, w, h, d, keys, done) {
    let t = 0, score = 0, combo = 0; const lanes = ['arrowleft', 'arrowdown', 'arrowup', 'arrowright']; const alt = ['a', 's', 'w', 'd']; const notes: { lane: number; time: number; hit: boolean }[] = [];
    for (let i = 0; i < 40; i++) notes.push({ lane: Math.floor(R() * 4), time: 2 + i * (0.8 - d * 0.05), hit: false });
    const onKey = (e: KeyboardEvent) => { const k = e.key.toLowerCase(); let l = lanes.indexOf(k); if (l < 0) l = alt.indexOf(k); if (l < 0) return; const n = notes.find(n => !n.hit && n.lane === l && Math.abs(n.time - t) < 0.22); if (n) { n.hit = true; score++; combo++; fx.burst(w / 2 - 155 + l * 100, h - 80, ['#c8102e', '#8fe36b', '#ffd35a', '#9fe8ff'][l], 16); fx.popup(combo > 4 ? `${combo}x!` : 'Nice', w / 2 - 175 + l * 100, h - 110); audio.note(392 * Math.pow(2, [0, 2, 4, 7][l] / 12), 0.2, 'triangle', 0.25); } else { combo = 0; fx.shake(); audio.sfx('miss'); } };
    window.addEventListener('keydown', onKey); void keys;
    return {
      update(dt) { t += dt; if (t > notes[notes.length - 1].time + 1) done(score); },
      draw() { fx.bg(c, w, h); const ly = h - 80; c.strokeStyle = '#ffd35a'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, ly); c.lineTo(w, ly); c.stroke(); lanes.forEach((_, i) => { c.fillStyle = 'rgba(255,255,255,.07)'; c.fillRect(w / 2 - 200 + i * 100, 0, 90, h); });
        notes.forEach(n => { if (n.hit) return; const y = ly - (n.time - t) * 260; if (y < -20 || y > h + 20) return; const col = ['#c8102e', '#8fe36b', '#ffd35a', '#9fe8ff'][n.lane]; fx.glow(c, w / 2 - 155 + n.lane * 100, y, 38, col + '88'); c.fillStyle = col; c.beginPath(); c.arc(w / 2 - 155 + n.lane * 100, y, 22, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); fx.emoji(c, ['◀', '▼', '▲', '▶'][n.lane], w / 2 - 155 + n.lane * 100, y, 18, false); });
        fx.hud(c, w, `Hits ${score}   Combo ${combo}`); },
      stop() { window.removeEventListener('keydown', onKey); },
    };
  },
};

export const cookie: MiniGame = {
  id: 'cookie', title: 'Cookie Rush', intro: 'Press SPACE when the rolling pin is inside the green zone. Bake 12 cookies.', thresholds: [5, 8, 11],
  run(c, w, h, d, _k, done) {
    let phase = 0, score = 0, made = 0, fb = ''; const zone = () => 0.12 - d * 0.01;
    const onKey = (e: KeyboardEvent) => { if (e.code !== 'Space') return; const p = (Math.sin(phase) + 1) / 2; if (Math.abs(p - 0.5) < zone()) { score++; fb = 'Perfect!'; fx.burst(w / 2, h / 2, '#ffd35a', 24); fx.popup('Perfect!', w / 2 - 50, h / 2 - 40, '#8fe36b'); audio.sfx('star'); } else { fb = 'Burnt!'; fx.shake(); fx.burst(w / 2, h / 2, '#552200', 14); audio.sfx('miss'); } made++; if (made >= 12) done(score); };
    window.addEventListener('keydown', onKey);
    return {
      update(dt) { phase += dt * (3 + d * 0.8); },
      draw() { fx.bg(c, w, h); const bx = 80, bw = w - 160, by = h / 2 - 20; c.fillStyle = '#444'; c.fillRect(bx, by, bw, 40); c.fillStyle = '#2b7a3b'; c.fillRect(bx + bw * (0.5 - zone()), by, bw * zone() * 2, 40); const p = (Math.sin(phase) + 1) / 2; fx.emoji(c, '🥖', bx + bw * p, by + 20, 46); fx.emoji(c, '🍪', w / 2, h / 2 + 110, 56 + Math.min(made, 12) * 2);
        fx.hud(c, w, `Cookie ${Math.min(made + 1, 12)}/12   Good ${score}   ${fb}`); },
      stop() { window.removeEventListener('keydown', onKey); },
    };
  },
};
function withFx(g: MiniGame): MiniGame { return { ...g, run(c, w, h, d, keys, done) { const r = g.run(c, w, h, d, keys, done); let last = performance.now(); return { ...r, draw() { const now = performance.now(); const dt = Math.min(0.05, (now - last) / 1000); last = now; fx.begin(c); r.draw(); fx.end(c, w, h, dt); } }; } }; }
const RAW: Record<string, MiniGame> = { snowball, stardash, carol, cookie, chimes, stacker, fishing, slalom, lanterns, wrap, whack, match, catcher, balance, maze, pop, lights, dodge, ttt, slide, rhyme, cocoa, rope, reaction, sort };
export const MINIGAMES: Record<string, MiniGame> = Object.fromEntries(Object.entries(RAW).map(([k, g]) => [k, withFx(g)]));
