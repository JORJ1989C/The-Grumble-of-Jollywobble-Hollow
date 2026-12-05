import { describe, it, expect } from 'vitest';
import { emptySave, exportSave, importSave, migrate } from '../src/game/save';
import { canWear, dailyChallenge } from '../src/game/progress';
import { cardName, challengeFor } from '../src/game/challenges';
import { ACTIONS, keyOf } from '../src/game/keys';
import { SCENES } from '../src/data/scenes';
import { t, setLang } from '../src/game/i18n';

describe('save codes', () => {
  it('round-trips', () => { const s = emptySave(); s.coins = 42; s.cards.push('x'); expect(importSave(exportSave(s))?.coins).toBe(42); });
  it('rejects garbage', () => { expect(importSave('not a code!!')).toBeNull(); });
  it('migrates old saves', () => { const m = migrate({ stars: [1, 2] }); expect(m.stars).toEqual([1, 2]); expect(m.owned).toContain('none'); expect(m.settings.keys).toEqual({}); });
});
describe('shop and daily', () => {
  it('paid hats need ownership', () => { expect(canWear('beanie', 0, [])).toBe(false); expect(canWear('beanie', 0, ['hat:beanie'])).toBe(true); });
  it('daily challenge is stable per date', () => { const ids = ['a', 'b', 'c']; expect(dailyChallenge('2026-12-25', ids)).toEqual(dailyChallenge('2026-12-25', ids)); });
});
describe('challenges', () => {
  it('every scene has a deterministic challenge', () => { for (const s of SCENES) { const c = challengeFor(s); expect(c).toEqual(challengeFor(s)); expect(c.time).toBeGreaterThan(0); } });
  it('has 100 distinct card names', () => { expect(new Set(SCENES.map(s => cardName(s.id))).size).toBe(100); });
});
describe('keys and i18n', () => {
  it('defaults and overrides', () => { const s = emptySave(); expect(keyOf(s.settings, 'jump')).toBe(' '); s.settings.keys.jump = 'z'; expect(keyOf(s.settings, 'jump')).toBe('z'); });
  it('no duplicate default keys', () => { const ks = ACTIONS.map(a => a.key); expect(new Set(ks).size).toBe(ks.length); });
  it('translates', () => { setLang('es'); const es = t('paused'); setLang('en'); expect(es).not.toBe(t('paused')); });
});
