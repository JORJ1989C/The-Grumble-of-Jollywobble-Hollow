import { isMobile } from './graphics';

export interface TouchState { x: number; y: number; mag: number }
export interface MobileHooks { touch: TouchState; interact(): void; jump(): void; jumpRelease(): void; dash(): void; throwBall(): void; bark(): void; menu(): void; map(): void; quests(): void; photo(): void }

const key = (type: 'keydown' | 'keyup', k: string, code?: string) => window.dispatchEvent(new KeyboardEvent(type, { key: k, code: code ?? (k.length === 1 ? 'Key' + k.toUpperCase() : k), bubbles: true }));
function btn(label: string, cls: string, down: () => void, up?: () => void, title = '') {
  const b = document.createElement('button'); b.className = 'tbtn ' + cls; b.textContent = label; if (title) b.setAttribute('aria-label', title);
  b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch { /* ignore */ } down(); });
  const rel = (e: Event) => { e.preventDefault(); b.classList.remove('on'); up?.(); }; b.addEventListener('pointerup', rel); b.addEventListener('pointercancel', rel); b.addEventListener('contextmenu', e => e.preventDefault());
  return b;
}
export function isTouchEnabled(setting: boolean) { return isMobile() || setting || new URLSearchParams(location.search).has('mobile'); }

export function initMobile(h: MobileHooks) {
  const root = document.createElement('div'); root.id = 'mobile-ui'; document.body.appendChild(root); let enabled = false;
  // ---- virtual joystick (square base and knob) ----
  const base = document.createElement('div'); base.className = 'joy'; const knob = document.createElement('div'); knob.className = 'joy-knob'; base.appendChild(knob); root.appendChild(base);
  let jid = -1; const R = 56;
  const setStick = (cx: number, cy: number, ex: number, ey: number) => { let dx = ex - cx, dy = ey - cy; const len = Math.hypot(dx, dy); if (len > R) { dx = dx / len * R; dy = dy / len * R; } knob.style.transform = `translate(${dx}px,${dy}px)`; const m = Math.min(1, len / R); const dead = m < 0.12; h.touch.x = dead ? 0 : dx / R; h.touch.y = dead ? 0 : dy / R; h.touch.mag = dead ? 0 : m; };
  base.addEventListener('pointerdown', e => { e.preventDefault(); jid = e.pointerId; base.setPointerCapture(e.pointerId); const r = base.getBoundingClientRect(); (base as any)._c = [r.left + r.width / 2, r.top + r.height / 2]; setStick(...((base as any)._c as [number, number]), e.clientX, e.clientY); });
  base.addEventListener('pointermove', e => { if (e.pointerId !== jid) return; setStick(...((base as any)._c as [number, number]), e.clientX, e.clientY); });
  const endStick = (e: PointerEvent) => { if (e.pointerId !== jid) return; jid = -1; knob.style.transform = 'translate(0,0)'; h.touch.x = h.touch.y = h.touch.mag = 0; };
  base.addEventListener('pointerup', endStick); base.addEventListener('pointercancel', endStick);
  // ---- action buttons ----
  const actions = document.createElement('div'); actions.className = 'actions';
  actions.append(btn('JUMP', 'big', h.jump, h.jumpRelease), btn('E', 'act', h.interact, undefined, 'Interact'), btn('DASH', 'sm', h.dash), btn('SNOW', 'sm', h.throwBall, undefined, 'Throw snowball'), btn('BARK', 'sm', h.bark)); root.appendChild(actions);
  const top = document.createElement('div'); top.className = 'topbar'; top.append(btn('MENU', 'chip', h.menu), btn('MAP', 'chip', h.map), btn('QUESTS', 'chip', h.quests), btn('PHOTO', 'chip', h.photo)); root.appendChild(top);
  // ---- minigame touch pad ----
  const pad = document.createElement('div'); pad.id = 'mgpad'; document.body.appendChild(pad);
  function showMgPad(id: string) {
    pad.innerHTML = ''; if (!enabled) return; const L = document.createElement('div'), Rr = document.createElement('div'); L.className = 'padL'; Rr.className = 'padR';
    const hold = (label: string, k: string, code?: string, cls = '') => btn(label, 'pad ' + cls, () => key('keydown', k, code), () => key('keyup', k, code));
    if (['stardash', 'slalom', 'catcher', 'balance', 'sort', 'rope'].includes(id)) L.append(hold('◀', 'ArrowLeft'), hold('▶', 'ArrowRight'));
    else if (id === 'dodge') L.append(hold('▲', 'ArrowUp'), hold('▼', 'ArrowDown'));
    else if (id === 'carol' || id === 'maze') { L.append(hold('◀', 'ArrowLeft'), hold('▼', 'ArrowDown')); Rr.append(hold('▲', 'ArrowUp'), hold('▶', 'ArrowRight')); }
    else if (['cookie', 'stacker', 'fishing', 'cocoa', 'reaction'].includes(id)) Rr.append(hold(id === 'fishing' || id === 'cocoa' ? 'HOLD' : 'TAP', ' ', 'Space', 'wide'));
    else if (id === 'wrap') { L.append(hold('R', 'r', 'KeyR', 'red'), hold('G', 'g', 'KeyG', 'grn')); Rr.append(hold('Y', 'y', 'KeyY', 'yel'), hold('B', 'b', 'KeyB', 'blu')); }
    const mid = document.createElement('div'); mid.className = 'padM'; mid.append(btn('START', 'chip', () => key('keydown', 'Enter', 'Enter')), btn('QUIT', 'chip red', () => key('keydown', 'Escape', 'Escape')));
    pad.append(L, mid, Rr); pad.style.display = 'flex'; root.style.display = 'none';
  }
  function hideMgPad() { pad.style.display = 'none'; pad.innerHTML = ''; if (enabled) root.style.display = 'block'; }
  // ---- orientation hint ----
  const rot = document.createElement('div'); rot.id = 'rotate'; rot.innerHTML = '<div><b>Rotate your phone</b><br>Landscape gives the best view.<br><button id="rot-go">Play anyway</button></div>'; document.body.appendChild(rot); rot.querySelector('button')!.addEventListener('click', () => rot.classList.add('dismissed'));
  // ---- iOS: stop pinch zoom, double-tap zoom and rubber-band scrolling ----
  for (const ev of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(ev, e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (enabled && !(e.target as Element).closest('.panel')) e.preventDefault(); }, { passive: false });
  let lastTap = 0; document.addEventListener('touchend', e => { const n = Date.now(); if (enabled && n - lastTap < 350 && !(e.target as Element).closest('input,select,.panel')) e.preventDefault(); lastTap = n; }, { passive: false });
  document.addEventListener('contextmenu', e => { if (enabled) e.preventDefault(); });
  function setEnabled(on: boolean) { enabled = on; document.body.classList.toggle('mobile', on); root.style.display = on ? 'block' : 'none'; if (!on) { h.touch.x = h.touch.y = h.touch.mag = 0; hideMgPad(); } }
  setEnabled(false);
  return { setEnabled, showMgPad, hideMgPad, get enabled() { return enabled; } };
}
