// Shared minigame visuals: animated winter backdrop, particles, score popups, vignette, HUD plate, shake.
interface P { x: number; y: number; vx: number; vy: number; life: number; max: number; c: string; s: number; txt?: string }
const parts: P[] = []; let shakeT = 0; let flashT = 0, flashC = '#fff';
const flakes = Array.from({ length: 70 }, (_, i) => ({ x: (i * 97) % 720, y: (i * 53) % 440, s: 1 + (i % 3), v: 14 + (i % 5) * 7 }));
const starsBg = Array.from({ length: 50 }, (_, i) => ({ x: (i * 131) % 720, y: (i * 37) % 200, p: i }));
export const fx = {
  bg(c: CanvasRenderingContext2D, w: number, h: number) {
    const t = performance.now() / 1000; const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0a1038'); g.addColorStop(0.55, '#2a3c8f'); g.addColorStop(1, '#6d6bc4'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    starsBg.forEach(s => { c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + s.p)); c.fillStyle = '#fff'; c.fillRect(s.x % w, s.y, 2, 2); }); c.globalAlpha = 1;
    c.fillStyle = '#ffeebb'; c.beginPath(); c.arc(w - 90, 70, 26, 0, 7); c.fill(); c.fillStyle = 'rgba(255,238,187,.12)'; c.beginPath(); c.arc(w - 90, 70, 48, 0, 7); c.fill();
    const ridge = (col: string, base: number, amp: number, f: number) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 12) c.lineTo(x, base + Math.sin(x * f) * amp + Math.sin(x * f * 2.3) * amp * 0.4); c.lineTo(w, h); c.fill(); };
    ridge('#3b4aa0', h * 0.72, 22, 0.012); ridge('#566ac4', h * 0.8, 16, 0.02); ridge('#e8f1ff', h * 0.9, 8, 0.03);
    flakes.forEach(f => { f.y = (f.y + f.v * 0.016) % h; f.x = (f.x + Math.sin(t + f.s) * 0.3) % w; c.fillStyle = 'rgba(255,255,255,.8)'; c.fillRect(f.x, f.y, f.s, f.s); });
  },
  burst(x: number, y: number, color = '#ffd35a', n = 14) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 180; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.7, max: 0.7, c: color, s: 2 + Math.random() * 3 }); } },
  popup(txt: string, x: number, y: number, color = '#fff') { parts.push({ x, y, vx: 0, vy: -50, life: 0.9, max: 0.9, c: color, s: 0, txt }); },
  shake() { shakeT = 0.3; }, flash(color = '#fff') { flashT = 0.18; flashC = color; },
  begin(c: CanvasRenderingContext2D) { c.save(); if (shakeT > 0) c.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8); },
  end(c: CanvasRenderingContext2D, w: number, h: number, dt: number) {
    for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; if (!p.txt) p.vy += 400 * dt; c.globalAlpha = p.life / p.max; if (p.txt) { c.fillStyle = p.c; c.font = 'bold 26px Georgia'; c.strokeStyle = '#000'; c.lineWidth = 4; c.strokeText(p.txt, p.x, p.y); c.fillText(p.txt, p.x, p.y); } else { c.fillStyle = p.c; c.fillRect(p.x, p.y, p.s, p.s); } }
    c.globalAlpha = 1; c.restore(); shakeT = Math.max(0, shakeT - dt);
    const v = c.createRadialGradient(w / 2, h / 2, h * 0.4, w / 2, h / 2, h * 0.85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,20,.55)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
    if (flashT > 0) { c.globalAlpha = flashT * 2.5; c.fillStyle = flashC; c.fillRect(0, 0, w, h); c.globalAlpha = 1; flashT -= dt; }
  },
  hud(c: CanvasRenderingContext2D, w: number, left: string, right = '', frac = -1) {
    c.fillStyle = 'rgba(28,28,30,.78)'; c.fillRect(0, 0, w, 52); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(0, 52, w, 1); c.fillStyle = '#fff'; c.font = '600 19px -apple-system, system-ui, sans-serif'; c.fillText(left, 24, 33); if (right) { c.textAlign = 'right'; c.fillText(right, w - 24, 33); c.textAlign = 'left'; }
    if (frac >= 0) { c.fillStyle = 'rgba(120,120,128,.4)'; c.fillRect(24, 44, w - 48, 3); c.fillStyle = '#30d158'; c.fillRect(24, 44, (w - 48) * Math.max(0, Math.min(1, frac)), 3); }
  },
  glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); },
  emoji(c: CanvasRenderingContext2D, e: string, x: number, y: number, size = 36, shadow = true) { c.font = `${size}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (shadow) { c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, y + size * 0.55, size * 0.4, size * 0.12, 0, 0, 7); c.fill(); } c.fillStyle = '#fff'; c.fillText(e, x, y); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; },
};
