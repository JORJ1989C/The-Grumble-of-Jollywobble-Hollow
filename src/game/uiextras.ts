/** Keyboard, focus and haptic behaviour shared by every menu. */
const openPanel = () => [...document.querySelectorAll<HTMLElement>('.panel')].find(p => p.style.display === 'block') ?? null;
const focusables = (p: HTMLElement) => [...p.querySelectorAll<HTMLElement>('button, select, input, [tabindex]')].filter(e => !(e as HTMLButtonElement).disabled && e.offsetParent !== null);
export function installUiExtras(buzz: (ms?: number) => void) {
  // tap feedback on every button
  document.addEventListener('click', e => { if ((e.target as HTMLElement).closest('button')) buzz(8); }, true);
  // arrow keys move through the open menu instead of walking the player; Enter activates
  addEventListener('keydown', e => {
    const p = openPanel(); if (!p) return; const f = focusables(p); if (!f.length) return;
    const i = f.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopImmediatePropagation(); const n = (i + (e.key === 'ArrowDown' ? 1 : -1) + f.length) % f.length; f[n].focus(); }
    else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && document.activeElement?.tagName === 'INPUT' && (document.activeElement as HTMLInputElement).type === 'range') e.stopImmediatePropagation();
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.stopImmediatePropagation(); }
  }, true);
  // move focus into a menu when it opens, and restore it to the page when it closes
  let last: HTMLElement | null = null;
  new MutationObserver(() => { const p = openPanel(); if (p && !p.contains(document.activeElement)) { last = (document.activeElement as HTMLElement) ?? null; const f = focusables(p); (f.find(x => x.tagName === 'BUTTON') ?? f[0])?.focus(); } else if (!p && last) { (last as HTMLElement).blur?.(); last = null; } }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['style'] });
}
