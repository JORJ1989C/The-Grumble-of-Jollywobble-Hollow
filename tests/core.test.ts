import { describe, it, expect } from 'vitest';
import { SCENES, REGIONS, sceneAt, CELL, mulberry32 } from '../src/data/scenes';
import { BEATS, ACTS, endingFor } from '../src/data/story';
import { medalFor, emptySave, loadSave, writeSave } from '../src/game/save';
import { heightAt } from '../src/game/world';
import { MINIGAMES } from '../src/minigames/games';

describe('scene engine', () => {
  it('defines exactly 100 unique scenes across 10 regions', () => {
    expect(SCENES).toHaveLength(100); expect(REGIONS).toHaveLength(10);
    expect(new Set(SCENES.map(s => s.name)).size).toBe(100);
    expect(new Set(SCENES.map(s => `${s.gx},${s.gz}`)).size).toBe(100);
    expect(new Set(SCENES.map(s => s.seed)).size).toBe(100);
  });
  it('maps world positions to scenes', () => { expect(sceneAt(CELL * 0.5, CELL * 0.5)?.id).toBe(0); expect(sceneAt(CELL * 9.5, CELL * 9.5)?.id).toBe(99); expect(sceneAt(-5, 5)).toBeUndefined(); });
  it('is deterministic', () => { const a = mulberry32(5), b = mulberry32(5); expect([a(), a()]).toEqual([b(), b()]); });
  it('every scene has a hook and valid act', () => SCENES.forEach(s => { expect(s.hook.length).toBeGreaterThan(5); expect(s.act).toBeGreaterThanOrEqual(1); expect(s.act).toBeLessThanOrEqual(8); }));
  it('terrain height is finite', () => { for (let i = 0; i < 50; i++) expect(Number.isFinite(heightAt(i * 27, i * 13))).toBe(true); });
});
describe('story', () => {
  it('has 8 acts and beats pointing at real scenes in order', () => { expect(ACTS).toHaveLength(8); BEATS.forEach(b => { expect(SCENES[b.scene]).toBeDefined(); expect(b.lines.length).toBeGreaterThan(0); }); for (let i = 1; i < BEATS.length; i++) expect(BEATS[i].scene).toBeGreaterThanOrEqual(BEATS[i - 1].scene); });
  it('has 4 distinct endings', () => { expect(new Set([endingFor(0, 50).title, endingFor(20, 50).title, endingFor(0, 25).title, endingFor(0, 0).title]).size).toBe(4); });
});
describe('save + scoring', () => {
  it('awards medals by threshold', () => { expect(medalFor(0, [5, 10, 15])).toBe(0); expect(medalFor(5, [5, 10, 15])).toBe(1); expect(medalFor(10, [5, 10, 15])).toBe(2); expect(medalFor(99, [5, 10, 15])).toBe(3); });
  it('round-trips a save', () => { const store: Record<string, string> = {}; const s = emptySave(); s.merry = 7; writeSave(s, { setItem: (k, v) => { store[k] = v; } }); expect(loadSave({ getItem: k => store[k] ?? null })?.merry).toBe(7); });
  it('survives a corrupt save', () => expect(loadSave({ getItem: () => '{nope' })).toBeNull());
});
describe('minigames', () => { it('registers the playable set', () => { expect(Object.keys(MINIGAMES).sort()).toEqual(['carol', 'chimes', 'cookie', 'fishing', 'lanterns', 'slalom', 'snowball', 'stacker', 'stardash', 'wrap']); Object.values(MINIGAMES).forEach(g => expect(g.thresholds[0]).toBeLessThan(g.thresholds[2])); }); });

describe('coverage', () => { it('every scene minigame is registered', () => SCENES.filter(s => s.minigame !== 'none').forEach(s => expect(MINIGAMES[s.minigame]).toBeDefined())); it('uses all 10 minigames', () => expect(new Set(SCENES.map(s => s.minigame).filter(m => m !== 'none')).size).toBe(10)); });
