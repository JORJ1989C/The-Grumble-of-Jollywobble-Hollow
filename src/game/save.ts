export interface Settings {
  volume: number; subtitle: number; reducedMotion: boolean; fov: number; sensitivity: number; invertY: boolean; graphics: string; touchControls: boolean;
  musicVol: number; sfxVol: number; voiceVol: number; lang: string; highContrast: boolean; colorblind: string; leftHanded: boolean; touchScale: number; touchOpacity: number; batterySaver: boolean; unlockAll: boolean;
  keys: Record<string, string>;
}
export const defaultSettings = (): Settings => ({
  volume: 0.25, subtitle: 20, reducedMotion: false, fov: 60, sensitivity: 1, invertY: false, graphics: '', touchControls: false,
  musicVol: 1, sfxVol: 1, voiceVol: 1, lang: 'en', highContrast: false, colorblind: 'none', leftHanded: false, touchScale: 1, touchOpacity: 0.8, batterySaver: false, unlockAll: false, keys: {},
});
export interface SaveData {
  version: number; stars: number[]; visited: number[]; beats: string[]; mischief: number; merry: number; medals: Record<string, number>; playSeconds: number; pos: [number, number, number];
  achievements: string[]; hat: string; quests: string[]; finished: boolean; settings: Settings; talked: number; bestMG: Record<string, number>;
  coins: number; owned: string[]; outfit: { scarf: string; collar: string }; cards: string[]; secrets: string[]; challenges: string[]; trials: Record<string, number>; hard: Record<string, number>;
  daily: { date: string; done: boolean }; tutorial: string[]; ngPlus: number; pins: { x: number; z: number; label: string }[]; photos: string[]; choices: Record<string, number>; npcStage: Record<string, number>;
}
export const SAVE_VERSION = 3;
const KEY = 'grumble-save-v1';
export const emptySave = (): SaveData => ({
  version: SAVE_VERSION, stars: [], visited: [], beats: [], mischief: 0, merry: 0, medals: {}, playSeconds: 0, pos: [70, 12, 70], achievements: [], hat: 'none', quests: [], finished: false, settings: defaultSettings(), talked: 0, bestMG: {},
  coins: 0, owned: ['none'], outfit: { scarf: 'red', collar: 'green' }, cards: [], secrets: [], challenges: [], trials: {}, hard: {}, daily: { date: '', done: false }, tutorial: [], ngPlus: 0, pins: [], photos: [], choices: {}, npcStage: {},
});
/** Upgrade any older save to the current shape. Pure and total: unknown input yields a fresh save. */
export function migrate(raw: unknown): SaveData {
  if (!raw || typeof raw !== 'object') return emptySave(); const d = raw as Record<string, any>; const v = typeof d.version === 'number' ? d.version : 1;
  if (v < 2 && Array.isArray(d.beats)) d.beats = d.beats.map((b: string) => (b === 'pickle' ? 'jax' : b)); // Pickle was renamed Jax
  if (v < 3 && Array.isArray(d.stars)) d.stars = [...new Set(d.stars.filter((n: unknown) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < 300))]; // drop duplicates and junk ids
  const base = emptySave(); const out = { ...base, ...d, version: SAVE_VERSION, settings: { ...defaultSettings(), ...(d.settings ?? {}) } } as SaveData;
  if (!Array.isArray(out.pos) || out.pos.length !== 3 || out.pos.some(n => !Number.isFinite(n))) out.pos = base.pos;
  if (!out.owned.includes('none')) out.owned.push('none'); return out;
}
export function loadSave(storage: Pick<Storage, 'getItem'> = localStorage): SaveData | null {
  try { const raw = storage.getItem(KEY); if (!raw) return null; return migrate(JSON.parse(raw)); } catch { return null; }
}
export function writeSave(s: SaveData, storage: Pick<Storage, 'setItem'> = localStorage) { try { storage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore quota */ } }
export function medalFor(score: number, thresholds: [number, number, number]): 0 | 1 | 2 | 3 { return score >= thresholds[2] ? 3 : score >= thresholds[1] ? 2 : score >= thresholds[0] ? 1 : 0; }
/** A compact, copy-pasteable save code for moving progress between devices (stands in for cloud save). */
export function exportSave(s: SaveData): string { return btoa(unescape(encodeURIComponent(JSON.stringify(s)))); }
export function importSave(code: string): SaveData | null { try { return migrate(JSON.parse(decodeURIComponent(escape(atob(code.trim()))))); } catch { return null; } }
