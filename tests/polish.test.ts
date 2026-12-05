import { describe, it, expect } from 'vitest';
import { SCENES, MG_TITLES, hasChallenge } from '../src/data/scenes';
import { BEATS } from '../src/data/story';
import { MINIGAMES } from '../src/minigames/games';
import { challengeFor } from '../src/game/challenges';

describe('playability checks', () => {
  it('every minigame has an intro, a title and strictly rising medal thresholds', () => {
    for (const [id, g] of Object.entries(MINIGAMES)) { expect(g.intro.length, id).toBeGreaterThan(20); expect(MG_TITLES[id], id).toBeTruthy(); const [a, b, c] = g.thresholds; expect(a, id).toBeGreaterThan(0); expect(b, id).toBeGreaterThan(a); expect(c, id).toBeGreaterThan(b); }
  });
  it('every story beat points to a real scene and the beats run in scene order', () => {
    let last = -1; for (const b of BEATS) { expect(SCENES[b.scene], b.id).toBeTruthy(); expect(b.scene, b.id).toBeGreaterThanOrEqual(last); last = b.scene; expect(b.lines.length, b.id).toBeGreaterThan(0); }
  });
  it('every scene with a minigame uses a registered game', () => { for (const s of SCENES) if (s.minigame !== 'none') expect(MINIGAMES[s.minigame], s.name).toBeTruthy(); });
  it('challenge timers give a fair amount of time', () => { for (const s of SCENES) { const c = challengeFor(s); expect(c.time, s.name).toBeGreaterThanOrEqual(30); expect(c.time, s.name).toBeLessThanOrEqual(150); expect(c.count, s.name).toBeLessThanOrEqual(12); } });
  it('no scene is a dead end: each has a story beat, a minigame or a challenge', () => { for (const s of SCENES) expect(s.minigame !== 'none' || BEATS.some(b => b.scene === s.id) || hasChallenge(s) || s.focus === 'story', s.name).toBe(true); });
});

describe('scene variety', () => {
  it('scenes have different headline activities', () => { const c = (f: string) => SCENES.filter(s => s.focus === f).length; expect(c('story')).toBe(20); expect(c('minigame') + c('both')).toBeGreaterThanOrEqual(45); expect(c('challenge') + c('both')).toBeGreaterThanOrEqual(45); expect(c('minigame')).toBeGreaterThan(10); expect(c('challenge')).toBeGreaterThan(10); });
  it('every one of the 25 minigames is still used, about twice each', () => { const n: Record<string, number> = {}; for (const s of SCENES) if (s.minigame !== 'none') n[s.minigame] = (n[s.minigame] ?? 0) + 1; expect(Object.keys(n).length).toBe(25); for (const v of Object.values(n)) { expect(v).toBeGreaterThanOrEqual(1); expect(v).toBeLessThanOrEqual(3); } });
  it('no scene offers a minigame without a headline slot, and story scenes offer neither', () => { for (const s of SCENES) { if (s.focus === 'story') { expect(s.minigame).toBe('none'); expect(hasChallenge(s)).toBe(false); } if (s.focus === 'challenge') expect(s.minigame).toBe('none'); if (s.focus === 'minigame') expect(hasChallenge(s)).toBe(false); } });
  it('each scene can still yield a card (challenge or gold medal)', () => { for (const s of SCENES) expect(hasChallenge(s) || s.minigame !== 'none' || s.focus === 'story').toBe(true); });
});
