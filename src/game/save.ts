export interface SaveData { stars: number[]; visited: number[]; beats: string[]; mischief: number; merry: number; medals: Record<string, number>; playSeconds: number; pos: [number, number, number]; }
const KEY = 'grumble-save-v1';
export const emptySave = (): SaveData => ({ stars: [], visited: [], beats: [], mischief: 0, merry: 0, medals: {}, playSeconds: 0, pos: [70, 12, 70] });
export function loadSave(storage: Pick<Storage, 'getItem'> = localStorage): SaveData | null {
  try { const raw = storage.getItem(KEY); if (!raw) return null; return { ...emptySave(), ...JSON.parse(raw) }; } catch { return null; }
}
export function writeSave(s: SaveData, storage: Pick<Storage, 'setItem'> = localStorage) { try { storage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore quota */ } }
export function medalFor(score: number, thresholds: [number, number, number]): 0 | 1 | 2 | 3 {
  return score >= thresholds[2] ? 3 : score >= thresholds[1] ? 2 : score >= thresholds[0] ? 1 : 0;
}
