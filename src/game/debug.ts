import type * as THREE from 'three';

const LOG_KEY = 'grumble-errors-v1'; const MAX = 30;
export interface ErrEntry { t: string; msg: string; src?: string }
export function readErrors(): ErrEntry[] { try { return JSON.parse(localStorage.getItem(LOG_KEY) ?? '[]'); } catch { return []; } }
function pushError(e: ErrEntry) { try { const l = readErrors(); l.push(e); localStorage.setItem(LOG_KEY, JSON.stringify(l.slice(-MAX))); } catch { /* ignore */ } }
/** Local-only error log (no network). Shown in the F3 overlay and included in the copyable diagnostics. */
export function installErrorLog() {
  addEventListener('error', e => pushError({ t: new Date().toISOString(), msg: e.message, src: `${e.filename}:${e.lineno}` }));
  addEventListener('unhandledrejection', e => pushError({ t: new Date().toISOString(), msg: String((e.reason && e.reason.message) || e.reason) }));
}
export function clearErrors() { try { localStorage.removeItem(LOG_KEY); } catch { /* ignore */ } }

export class DebugOverlay {
  el: HTMLDivElement; cv: HTMLCanvasElement; txt: HTMLPreElement; on = false; hist = new Float32Array(120); idx = 0;
  constructor(private renderer: THREE.WebGLRenderer, private extra: () => Record<string, unknown>) {
    this.el = document.createElement('div'); this.el.id = 'debug'; this.el.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:30;display:none;background:rgba(0,0,0,.72);color:#9dffb0;font:11px/1.35 ui-monospace,Menlo,monospace;padding:6px;border:1px solid rgba(255,255,255,.2);max-width:92vw;pointer-events:auto';
    this.cv = document.createElement('canvas'); this.cv.width = 240; this.cv.height = 50; this.txt = document.createElement('pre'); this.txt.style.margin = '4px 0 0';
    const b = document.createElement('button'); b.textContent = 'Copy diagnostics'; b.style.cssText = 'font-size:11px!important;padding:3px 8px!important;margin-right:6px'; b.onclick = () => { void navigator.clipboard?.writeText(this.report()).catch(() => { /* ignore */ }); };
    const c = document.createElement('button'); c.textContent = 'Clear errors'; c.style.cssText = 'font-size:11px!important;padding:3px 8px!important'; c.onclick = () => { clearErrors(); };
    this.el.append(this.cv, this.txt, b, c); document.body.appendChild(this.el);
  }
  toggle() { this.on = !this.on; this.el.style.display = this.on ? 'block' : 'none'; }
  report(): string { const i = this.renderer.info; return JSON.stringify({ ua: navigator.userAgent, dpr: devicePixelRatio, size: [innerWidth, innerHeight], calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures, ...this.extra(), errors: readErrors() }, null, 1); }
  frame(dtMs: number) {
    if (!this.on) return; this.hist[this.idx++ % this.hist.length] = dtMs; if (this.idx % 6) return;
    const c = this.cv.getContext('2d')!; c.clearRect(0, 0, 240, 50); c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(0, 50 - 16.7 * 1.2, 240, 1); c.fillStyle = '#9dffb0';
    for (let k = 0; k < this.hist.length; k++) { const v = this.hist[(this.idx + k) % this.hist.length]; const h = Math.min(50, v * 1.2); c.fillStyle = v > 33 ? '#ff6b6b' : v > 20 ? '#ffd35a' : '#9dffb0'; c.fillRect(k * 2, 50 - h, 1.6, h); }
    const i = this.renderer.info; const avg = this.hist.reduce((a, b) => a + b, 0) / this.hist.length; const errs = readErrors();
    this.txt.textContent = `${(1000 / avg).toFixed(0)} fps  ${avg.toFixed(1)} ms\ncalls ${i.render.calls}  tris ${(i.render.triangles / 1000).toFixed(0)}k\ngeo ${i.memory.geometries}  tex ${i.memory.textures}\n` + Object.entries(this.extra()).map(([k, v]) => `${k} ${v}`).join('  ') + `\nerrors logged: ${errs.length}${errs.length ? '\nlast: ' + errs[errs.length - 1].msg.slice(0, 80) : ''}`;
  }
}
