import { describe, it, expect } from 'vitest';
import { migrate, emptySave, exportSave, importSave, SAVE_VERSION } from '../src/game/save';
import { SCENES, MG_TITLES, REGIONS } from '../src/data/scenes';
import { BEATS, ACTS } from '../src/data/story';
import { MINIGAMES } from '../src/minigames/games';
import { newAchievements, questProgress, SIDE_QUESTS, completion, unlockedHats, HATS } from '../src/game/progress';

describe('save migration', () => {
  it('upgrades a v1 save and renames the old dog beat', () => { const s = migrate({ beats: ['pickle', 'wake'], stars: [1, 1, 2, -5, 999], merry: 4 }); expect(s.version).toBe(SAVE_VERSION); expect(s.beats).toEqual(['jax', 'wake']); expect(s.stars).toEqual([1, 2]); expect(s.merry).toBe(4); expect(s.settings.voiceVol).toBe(1); });
  it('returns a fresh save for garbage', () => { expect(migrate(null).version).toBe(SAVE_VERSION); expect(migrate('x').stars).toEqual([]); expect(migrate({ pos: [1, NaN, 3] }).pos).toEqual([70, 12, 70]); });
  it('round-trips through an export code', () => { const s = emptySave(); s.merry = 12; s.coins = 7; s.hat = 'crown'; const back = importSave(exportSave(s)); expect(back?.merry).toBe(12); expect(back?.coins).toBe(7); expect(back?.hat).toBe('crown'); });
  it('rejects a broken export code', () => expect(importSave('not-a-code!!')).toBeNull());
});
describe('data integrity', () => {
  it('has 10 regions of 10 scenes', () => { expect(REGIONS.every(r => r.scenes.length === 10)).toBe(true); expect(SCENES).toHaveLength(100); });
  it('story beats reference real scenes and acts', () => { BEATS.forEach(b => { expect(SCENES[b.scene]).toBeDefined(); expect(b.act).toBeGreaterThanOrEqual(1); expect(b.act).toBeLessThanOrEqual(ACTS.length); }); expect(new Set(BEATS.map(b => b.id)).size).toBe(BEATS.length); });
  it('every minigame has a title and every title has a minigame', () => { expect(Object.keys(MG_TITLES).sort()).toEqual(Object.keys(MINIGAMES).sort()); Object.entries(MINIGAMES).forEach(([id, g]) => expect(g.title).toBe(MG_TITLES[id])); });
});
describe('progression', () => {
  it('unlocks achievements once and only when earned', () => { const s = emptySave(); expect(newAchievements(s, [])).toHaveLength(0); s.stars = [0]; const a = newAchievements(s, []); expect(a.map(x => x.id)).toContain('first-star'); expect(newAchievements(s, a.map(x => x.id))).toHaveLength(0); });
  it('tracks region star quests', () => { const s = emptySave(); s.stars = [0, 1, 2, 3]; expect(questProgress(SIDE_QUESTS[0], s)).toBe(4); expect(questProgress(SIDE_QUESTS[1], s)).toBe(0); });
  it('unlocks hats by star count', () => { expect(unlockedHats(0).map(h => h.id)).toEqual(['none']); expect(unlockedHats(10_000)).toHaveLength(HATS.length); });
  it('completion is 0 for a new game and capped at 100', () => { expect(completion(emptySave())).toBe(0); const s = emptySave(); s.stars = Array.from({ length: 300 }, (_, i) => i); s.visited = SCENES.map(x => x.id); s.beats = BEATS.map(b => b.id); expect(completion(s)).toBeLessThanOrEqual(100); });
});
