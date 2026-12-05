import { describe, it, expect } from 'vitest';
import { SCENES, MG_TITLES } from '../src/data/scenes';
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
  it('no scene is a dead end: each has a story beat, a minigame or a challenge', () => { for (const s of SCENES) expect(s.minigame !== 'none' || BEATS.some(b => b.scene === s.id) || !!challengeFor(s), s.name).toBe(true); });
});
