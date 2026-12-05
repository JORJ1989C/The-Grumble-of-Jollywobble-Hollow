// 100 authored scene definitions: 10 regions x 10 scenes. Each scene has its own hook, props and activity.
export type Biome = 'peak' | 'woods' | 'marsh' | 'square' | 'workshop' | 'lake' | 'hills' | 'docks' | 'caves' | 'heights';
export type MiniGameId = 'snowball' | 'stardash' | 'carol' | 'cookie' | 'chimes' | 'stacker' | 'fishing' | 'slalom' | 'lanterns' | 'wrap' | 'whack' | 'match' | 'catcher' | 'balance' | 'maze' | 'pop' | 'lights' | 'dodge' | 'ttt' | 'slide' | 'rhyme' | 'cocoa' | 'rope' | 'reaction' | 'sort' | 'none';
export interface SceneDef {
  id: number; region: number; regionName: string; biome: Biome; name: string;
  gx: number; gz: number; seed: number; hook: string; minigame: MiniGameId;
  difficulty: number; props: number; weather: 'clear' | 'snow' | 'blizzard' | 'fog';
  act: number; stars: number; rhyme: string;
  /** The scene's headline activity. Scenes do not offer everything, so each one feels different. */
  focus: 'story' | 'minigame' | 'challenge' | 'both';
}
export const hasChallenge = (s: SceneDef) => s.focus === 'challenge' || s.focus === 'both';
const FOCUS: SceneDef['focus'][] = ['minigame', 'challenge', 'minigame', 'both', 'challenge', 'minigame', 'challenge', 'both'];
export const MG_TITLES: Record<string, string> = { snowball: 'Snowball Alley', stardash: 'Star Dash', carol: 'Carol Duel', cookie: 'Cookie Rush', chimes: 'Chime Memory', stacker: 'Snowman Stacker', fishing: 'Tassel-Trout Fishing', slalom: 'Sled Slalom', lanterns: 'Lantern Lighting', wrap: 'Gift Wrap Rush', whack: 'Snow-Gopher Whack', match: 'Memory Match', catcher: 'Cookie Catch', balance: 'Plank Balance', maze: 'Snow Maze', pop: 'Ornament Pop', lights: 'String Lights', dodge: 'Reindeer Dodge', ttt: 'Tic-Tac-Toe', slide: 'Sliding Gifts', rhyme: 'Rhyme Words', cocoa: 'Hot Cocoa Pour', rope: 'Rope Climb', reaction: 'Reaction Lights', sort: 'Present Sort' };
export const CELL = 140;
export const GRID = 10;

import regionsJson from './regions.json';
export const REGIONS = regionsJson as unknown as { name: string; biome: Biome; scenes: [string, string][]; rhyme: string }[];

const MG_CYCLE: MiniGameId[] = ['snowball', 'stardash', 'carol', 'cookie', 'chimes', 'stacker', 'fishing', 'slalom', 'lanterns', 'wrap', 'whack', 'match', 'catcher', 'balance', 'maze', 'pop', 'lights', 'dodge', 'ttt', 'slide', 'rhyme', 'cocoa', 'rope', 'reaction', 'sort'];
const WEATHER: SceneDef['weather'][] = ['snow', 'clear', 'snow', 'blizzard', 'fog'];

/** Deterministic PRNG */
export function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function buildScenes(): SceneDef[] {
  const out: SceneDef[] = []; let mgIdx = 0;
  REGIONS.forEach((r, ri) => {
    r.scenes.forEach(([name, hook], si) => {
      const id = ri * 10 + si;
      // region = column, scene = row: all 100 cells are unique and adjacent
      const gx = ri;
      const gz = si;
      const rnd = mulberry32(id * 7919 + 13);
      const focus: SceneDef['focus'] = si === 0 || si === 9 ? 'story' : FOCUS[(si - 1 + ri) % FOCUS.length];
      out.push({
        id, region: ri, regionName: r.name, biome: r.biome, name, gx, gz, seed: Math.floor(rnd() * 1e9), hook,
        minigame: focus === 'minigame' || focus === 'both' ? MG_CYCLE[mgIdx++ % MG_CYCLE.length] : 'none', focus,
        difficulty: 1 + Math.floor(ri / 3) + (si > 6 ? 1 : 0), props: 18 + Math.floor(rnd() * 22),
        weather: WEATHER[(id + ri) % WEATHER.length], act: Math.min(8, 1 + Math.floor(ri * 0.8) + (si > 6 ? 1 : 0)),
        stars: 3, rhyme: r.rhyme,
      });
    });
  });
  return out;
}
export const SCENES = buildScenes();
export function sceneAt(x: number, z: number): SceneDef | undefined {
  const gx = Math.floor(x / CELL), gz = Math.floor(z / CELL);
  return SCENES.find(s => s.gx === gx && s.gz === gz);
}
