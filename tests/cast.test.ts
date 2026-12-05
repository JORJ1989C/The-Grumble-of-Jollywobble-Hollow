import { describe, it, expect } from 'vitest';
import { CAST } from '../src/game/cast';
describe('guest cast', () => {
  it('has unique ids and names', () => { expect(new Set(CAST.map(c => c.id)).size).toBe(CAST.length); expect(new Set(CAST.map(c => c.name)).size).toBe(CAST.length); });
  it('covers all five specials', () => { for (const k of ['Rudolph', 'Christmas Toy', 'Emmet', 'Carol', 'Christmas Story']) expect(CAST.some(c => c.show.includes(k))).toBe(true); });
  it('every character has a line', () => { for (const c of CAST) expect(c.line.length).toBeGreaterThan(10); });
});
