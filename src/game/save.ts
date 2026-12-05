export interface SaveData { stars: number[]; visited: number[]; beats: string[]; mischief: number; merry: number; medals: Record<string, number>; playSeconds: number; pos: [number, number, number]; achievements: string[]; hat: string; quests: string[]; finished: boolean; settings: Settings; talked: number; bestMG: Record<string, number>; }
export interface Settings { volume: number; subtitle: number; reducedMotion: boolean; fov: number; sensitivity: number; invertY: boolean; graphics: string; touchControls: boolean; }
export const defaultSettings = (): Settings => ({ volume: 0.25, subtitle: 20, reducedMotion: false, fov: 60, sensitivity: 1, invertY: false, graphics: '', touchControls: false });
const KEY = 'grumble-save-v1';
export const emptySave = (): SaveData => ({ stars: [], visited: [], beats: [], mischief: 0, merry: 0, medals: {}, playSeconds: 0, pos: [70, 12, 70], achievements: [], hat: 'none', quests: [], finished: false, settings: defaultSettings(), talked: 0, bestMG: {} });
export function loadSave(storage: Pick<Storage, 'getItem'> = localStorage): SaveData | null {
  try { const raw = storage.getItem(KEY); if (!raw) return null; const d = JSON.parse(raw); if (Array.isArray(d.beats)) d.beats = d.beats.map((b: string) => b === 'pickle' ? 'jax' : b); return { ...emptySave(), ...d, settings: { ...defaultSettings(), ...(d.settings ?? {}) } }; } catch { return null; }
}
export function writeSave(s: SaveData, storage: Pick<Storage, 'setItem'> = localStorage) { try { storage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore quota */ } }
export function medalFor(score: number, thresholds: [number, number, number]): 0 | 1 | 2 | 3 {
  return score >= thresholds[2] ? 3 : score >= thresholds[1] ? 2 : score >= thresholds[0] ? 1 : 0;
}
