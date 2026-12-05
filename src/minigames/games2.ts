import type { MiniGame } from './types';
import { audio } from '../game/audio';
import { fx } from './fx';
const R = Math.random;

export const chimes: MiniGame = {
  id: 'chimes', title: 'Chime Memory', intro: 'Watch the chimes ring, then click them in the same order. Grow the tune.', thresholds: [4, 7, 10],
  run(c, w, h, d, _k, done) {
    const seq: number[] = []; let phase: 'show' | 'input' = 'show', idx = 0, timer = 0.6, showI = 0, score = 0, lit = -1, litT = 0; const cols = ['#c8102e', '#2b7a3b', '#ffd35a', '#6cc4f2']; const add = () => { seq.push(Math.floor(R() * 4)); showI = 0; phase = 'show'; timer = 0.6; idx = 0; }; add(); void d;
    const pos = (i: number) => ({ x: w / 2 - 190 + i * 130 + 60, y: h / 2 });
    return {
      update(dt) { litT -= dt; if (litT <= 0) lit = -1; if (phase === 'show') { timer -= dt; if (timer <= 0) { if (showI < seq.length) { lit = seq[showI]; litT = 0.35; audio.note(330 * Math.pow(2, [0, 3, 7, 10][lit] / 12), 0.3); showI++; timer = 0.6; } else phase = 'input'; } } },
      draw() { fx.bg(c, w, h); for (let i = 0; i < 4; i++) { const p = pos(i); if (lit === i) fx.glow(c, p.x, p.y, 90, cols[i] + 'aa'); c.fillStyle = cols[i]; c.globalAlpha = lit === i ? 1 : 0.45; c.beginPath(); c.arc(p.x, p.y, 54, 0, 7); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); fx.emoji(c, '🔔', p.x, p.y, 44, false); } c.globalAlpha = 1; fx.hud(c, w, `Round ${seq.length}   ${phase === 'show' ? 'Watch…' : 'Your turn!'}`); },
      click(x, y) { if (phase !== 'input') return; const i = [0, 1, 2, 3].find(i => Math.hypot(pos(i).x - x, pos(i).y - y) < 54); if (i === undefined) return; lit = i; litT = 0.2; fx.burst(pos(i).x, pos(i).y, cols[i], 12); audio.note(330 * Math.pow(2, [0, 3, 7, 10][i] / 12), 0.3); if (seq[idx] === i) { idx++; if (idx >= seq.length) { score = seq.length; if (score >= 12) done(score); else add(); } } else done(score); },
      stop() {},
    };
  },
};

export const stacker: MiniGame = {
  id: 'stacker', title: 'Snowman Stacker', intro: 'Press SPACE to drop the swinging snowball onto the stack. Build it tall.', thresholds: [4, 7, 10],
  run(c, w, h, d, _k, done) {
    let x = 0, dir = 1, width = 140, stackX = w / 2, level = 0, speed = 200 + d * 40; const stack: { x: number; w: number }[] = []; stack.push({ x: stackX, w: 160 }); let cx = 0;
    const onKey = (e: KeyboardEvent) => { if (e.code !== 'Space') return; const top = stack[stack.length - 1]; const overlap = Math.min(x + width / 2, top.x + top.w / 2) - Math.max(x - width / 2, top.x - top.w / 2); if (overlap <= 8) { done(level); return; } const nx = (Math.max(x - width / 2, top.x - top.w / 2) + Math.min(x + width / 2, top.x + top.w / 2)) / 2; stack.push({ x: nx, w: overlap }); width = overlap; level++; audio.sfx('hit'); fx.burst(nx, h - 30 - level * 30, '#ffffff', 12); fx.popup(overlap > top.w - 6 ? 'Perfect!' : '+1', nx - 30, h - 50 - level * 30, '#8fe36b'); speed += 12; if (level >= 12) done(level); };
    window.addEventListener('keydown', onKey);
    return { update(dt) { x += dir * speed * dt; if (x > w - 80) dir = -1; if (x < 80) dir = 1; cx = x; }, draw() { fx.bg(c, w, h); stack.forEach((s, i) => { const g = c.createRadialGradient(s.x - s.w / 6, h - 36 - i * 30, 4, s.x, h - 30 - i * 30, s.w / 2.2); g.addColorStop(0, '#fff'); g.addColorStop(1, '#bcd4f5'); c.fillStyle = g; c.beginPath(); c.arc(s.x, h - 30 - i * 30, s.w / 2.2, 0, 7); c.fill(); }); const y = Math.max(60, h - 30 - stack.length * 30 - 60); fx.glow(c, cx, y, width / 1.5, 'rgba(160,230,255,.5)'); fx.emoji(c, '⚪', cx, y, width * 0.8, false); fx.hud(c, w, `Height ${level}`); }, stop() { window.removeEventListener('keydown', onKey); } };
  },
};

export const fishing: MiniGame = {
  id: 'fishing', title: 'Tassel-Trout Fishing', intro: 'Hold SPACE to raise the net, release to lower it. Keep it on the fish!', thresholds: [8, 15, 22],
  run(c, w, h, d, _k, done) {
    let t = 30, net = 0.5, vel = 0, fish = 0.5, ft = 0, score = 0; let held = false; const dn = (e: KeyboardEvent) => { if (e.code === 'Space') held = true; }, up = (e: KeyboardEvent) => { if (e.code === 'Space') held = false; };
    window.addEventListener('keydown', dn); window.addEventListener('keyup', up);
    return { update(dt) { t -= dt; vel += (held ? 1.6 : -1.4) * dt; vel *= 0.98; net = Math.max(0, Math.min(1, net + vel * dt)); if (net === 0 || net === 1) vel = 0; ft += dt * (1 + d * 0.2); fish = 0.5 + Math.sin(ft * 1.7) * 0.28 + Math.sin(ft * 3.1) * 0.12; if (Math.abs(net - fish) < 0.12) score += dt * 1.0; if (t <= 0) done(Math.floor(score)); },
      draw() { fx.bg(c, w, h); const bx = w / 2 - 30, by = 40, bh = h - 80; const wg = c.createLinearGradient(0, by, 0, by + bh); wg.addColorStop(0, '#2a5fb0'); wg.addColorStop(1, '#0d2a66'); c.fillStyle = wg; c.beginPath(); c.roundRect(bx, by, 60, bh, 12); c.fill(); c.strokeStyle = '#9fe8ff'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(143,227,107,.5)'; c.fillRect(bx, by + bh * (1 - net - 0.12), 60, bh * 0.24); fx.emoji(c, '🐟', bx + 30, by + bh * (1 - fish), 38, false); if (Math.abs(net - fish) < 0.12 && Math.random() < 0.2) fx.burst(bx + 30, by + bh * (1 - fish), '#9fe8ff', 3); fx.hud(c, w, `Time ${t.toFixed(0)}   Catch ${Math.floor(score)}`); }, stop() { window.removeEventListener('keydown', dn); window.removeEventListener('keyup', up); } };
  },
};

export const slalom: MiniGame = {
  id: 'slalom', title: 'Sled Slalom', intro: 'Switch lanes with ←/→ (or A/D). Dodge the trees, grab the gift boxes.', thresholds: [8, 16, 25],
  run(c, w, h, d, _k, done) {
    let lane = 1, t = 30, score = 0, sp = 0, hurt = 0; const obs: { lane: number; y: number; gift: boolean }[] = []; const onKey = (e: KeyboardEvent) => { const k = e.key.toLowerCase(); if (k === 'arrowleft' || k === 'a') lane = Math.max(0, lane - 1); if (k === 'arrowright' || k === 'd') lane = Math.min(2, lane + 1); };
    window.addEventListener('keydown', onKey); const lx = (l: number) => w / 2 - 160 + l * 160;
    return { update(dt) { t -= dt; hurt -= dt; sp -= dt; if (sp <= 0) { sp = 0.55 - d * 0.04; obs.push({ lane: Math.floor(R() * 3), y: -30, gift: R() < 0.4 }); } for (let i = obs.length - 1; i >= 0; i--) { const o = obs[i]; o.y += (260 + d * 30) * dt; if (o.lane === lane && Math.abs(o.y - (h - 70)) < 34) { if (o.gift) { score += 2; fx.burst(lx(lane), h - 70, '#ffd35a'); fx.popup('+2', lx(lane), h - 100, '#ffd35a'); audio.sfx('star'); } else { score = Math.max(0, score - 2); hurt = 0.4; fx.shake(); audio.sfx('miss'); } obs.splice(i, 1); } else if (o.y > h + 30) obs.splice(i, 1); } if (t <= 0) done(score); },
      draw() { fx.bg(c, w, h); if (hurt > 0) { c.fillStyle = 'rgba(200,16,46,.25)'; c.fillRect(0, 0, w, h); } const tr = c.createLinearGradient(0, 0, 0, h); tr.addColorStop(0, '#dfe9ff'); tr.addColorStop(1, '#ffffff'); c.fillStyle = tr; c.fillRect(w / 2 - 240, 0, 480, h); c.strokeStyle = '#aac'; c.setLineDash([14, 14]); for (const x of [w / 2 - 80, w / 2 + 80]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.setLineDash([]); obs.forEach(o => fx.emoji(c, o.gift ? '🎁' : '🌲', lx(o.lane), o.y, 44)); fx.emoji(c, hurt > 0 ? '😵' : '🛷', lx(lane), h - 60, 50); fx.hud(c, w, `Time ${t.toFixed(0)}   Score ${score}`); }, stop() { window.removeEventListener('keydown', onKey); } };
  },
};

export const lanterns: MiniGame = {
  id: 'lanterns', title: 'Lantern Lighting', intro: 'Click the dark lanterns to light them before the wind blows them out. Skip the red decoys!', thresholds: [10, 18, 28],
  run(c, w, h, d, _k, done) {
    let t = 30, score = 0, sp = 0; const ls: { x: number; y: number; life: number; bad: boolean }[] = [];
    return { update(dt) { t -= dt; sp -= dt; if (sp <= 0) { sp = 0.7 - d * 0.06; ls.push({ x: 50 + R() * (w - 100), y: 60 + R() * (h - 120), life: 1.8, bad: R() < 0.2 }); } ls.forEach(l => l.life -= dt); for (let i = ls.length - 1; i >= 0; i--) if (ls[i].life <= 0) ls.splice(i, 1); if (t <= 0) done(score); },
      draw() { fx.bg(c, w, h); ls.forEach(l => { c.globalAlpha = Math.min(1, l.life); fx.glow(c, l.x, l.y, 46, l.bad ? 'rgba(255,60,80,.5)' : 'rgba(255,228,138,.6)'); c.strokeStyle = '#ccc'; c.lineWidth = 2; c.beginPath(); c.moveTo(l.x, l.y - 40); c.lineTo(l.x, l.y - 24); c.stroke(); fx.emoji(c, l.bad ? '🏮' : '🪔', l.x, l.y, 40, false); }); c.globalAlpha = 1; fx.hud(c, w, `Time ${t.toFixed(0)}   Lit ${score}`); },
      click(x, y) { const i = ls.findIndex(l => Math.hypot(l.x - x, l.y - y) < 28); if (i < 0) return; if (ls[i].bad) { score = Math.max(0, score - 2); fx.shake(); fx.burst(x, y, '#c8102e'); audio.sfx('miss'); } else { score++; fx.burst(x, y, '#ffe48a', 18); fx.popup('+1', x, y - 10, '#ffe48a'); audio.sfx('star'); } ls.splice(i, 1); }, stop() {} };
  },
};

export const wrap: MiniGame = {
  id: 'wrap', title: 'Gift Wrap Rush', intro: 'Press the key matching the ribbon colour: R red, G green, Y yellow, B blue.', thresholds: [10, 18, 26],
  run(c, w, h, d, _k, done) {
    let t = 30, score = 0, cur = Math.floor(R() * 4), shown = 0; const keysC = ['r', 'g', 'y', 'b'], cols = ['#c8102e', '#2b7a3b', '#ffd35a', '#3a6fe0']; void d;
    const onKey = (e: KeyboardEvent) => { const i = keysC.indexOf(e.key.toLowerCase()); if (i < 0) return; if (i === cur) { score++; fx.burst(w / 2, h / 2, cols[i], 20); fx.popup('+1', w / 2, h / 2 - 90, cols[i]); audio.sfx('hit'); } else { score = Math.max(0, score - 1); fx.shake(); audio.sfx('miss'); } cur = Math.floor(R() * 4); shown = 0; };
    window.addEventListener('keydown', onKey);
    return { update(dt) { t -= dt; shown += dt; if (shown > 1.8 - d * 0.1) { cur = Math.floor(R() * 4); shown = 0; score = Math.max(0, score - 1); } if (t <= 0) done(score); },
      draw() { fx.bg(c, w, h); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(w / 2 - 84, h / 2 - 50, 180, 120); c.fillStyle = '#f4f4ff'; c.fillRect(w / 2 - 90, h / 2 - 60, 180, 120); c.fillStyle = cols[cur]; c.fillRect(w / 2 - 12, h / 2 - 60, 24, 120); c.fillRect(w / 2 - 90, h / 2 - 12, 180, 24); c.beginPath(); c.arc(w / 2 - 22, h / 2 - 72, 18, 0, 7); c.arc(w / 2 + 22, h / 2 - 72, 18, 0, 7); c.fill(); keysC.forEach((k, i) => { c.fillStyle = cols[i]; c.fillRect(w / 2 - 190 + i * 100, h - 70, 80, 44); c.fillStyle = '#fff'; c.font = '24px Georgia'; c.fillText(k.toUpperCase(), w / 2 - 160 + i * 100, h - 40); }); fx.hud(c, w, `Time ${t.toFixed(0)}   Wrapped ${score}`); }, stop() { window.removeEventListener('keydown', onKey); } };
  },
};
