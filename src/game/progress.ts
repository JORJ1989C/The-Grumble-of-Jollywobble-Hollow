import { REGIONS, SCENES } from '../data/scenes';
import type { SaveData } from './save';

export interface Achievement { id: string; title: string; desc: string; test: (s: SaveData) => boolean }
export const HATS: { id: string; name: string; need: number }[] = [
  { id: 'none', name: 'No hat', need: 0 }, { id: 'cap', name: 'Santa cap', need: 10 }, { id: 'topper', name: 'Top hat', need: 30 }, { id: 'antlers', name: 'Antlers', need: 60 },
  { id: 'crown', name: 'Tinsel crown', need: 100 }, { id: 'halo', name: 'Star halo', need: 200 },
  { id: 'beanie', name: 'Striped beanie', need: 9999 }, { id: 'wizard', name: 'Wizard hat', need: 9999 }, { id: 'pirate', name: 'Pirate hat', need: 9999 }, { id: 'flower', name: 'Flower crown', need: 9999 }, { id: 'chef', name: 'Chef hat', need: 9999 }, { id: 'tiara', name: 'Gem tiara', need: 9999 },
];
export interface ShopItem { id: string; kind: 'hat' | 'scarf' | 'collar'; name: string; price: number; value: string }
export const SHOP: ShopItem[] = [
  { id: 'hat:beanie', kind: 'hat', name: 'Striped beanie', price: 12, value: 'beanie' }, { id: 'hat:flower', kind: 'hat', name: 'Flower crown', price: 18, value: 'flower' }, { id: 'hat:chef', kind: 'hat', name: 'Chef hat', price: 20, value: 'chef' }, { id: 'hat:pirate', kind: 'hat', name: 'Pirate hat', price: 28, value: 'pirate' }, { id: 'hat:wizard', kind: 'hat', name: 'Wizard hat', price: 35, value: 'wizard' }, { id: 'hat:tiara', kind: 'hat', name: 'Gem tiara', price: 50, value: 'tiara' },
  { id: 'scarf:blue', kind: 'scarf', name: 'Blue scarf', price: 6, value: 'blue' }, { id: 'scarf:gold', kind: 'scarf', name: 'Gold scarf', price: 10, value: 'gold' }, { id: 'scarf:green', kind: 'scarf', name: 'Green scarf', price: 6, value: 'green' }, { id: 'scarf:pink', kind: 'scarf', name: 'Pink scarf', price: 8, value: 'pink' }, { id: 'scarf:purple', kind: 'scarf', name: 'Purple scarf', price: 8, value: 'purple' }, { id: 'scarf:black', kind: 'scarf', name: 'Midnight scarf', price: 10, value: 'black' }, { id: 'scarf:rainbow', kind: 'scarf', name: 'Rainbow scarf', price: 40, value: 'rainbow' },
  { id: 'collar:red', kind: 'collar', name: 'Red collar for Jax', price: 5, value: 'red' }, { id: 'collar:blue', kind: 'collar', name: 'Blue collar for Jax', price: 5, value: 'blue' }, { id: 'collar:gold', kind: 'collar', name: 'Gold collar for Jax', price: 12, value: 'gold' }, { id: 'collar:purple', kind: 'collar', name: 'Purple collar for Jax', price: 8, value: 'purple' }, { id: 'collar:rainbow', kind: 'collar', name: 'Rainbow collar for Jax', price: 30, value: 'rainbow' },
];
export function canWear(hatId: string, stars: number, owned: string[]) { const h = HATS.find(x => x.id === hatId); return !!h && (stars >= h.need || owned.includes('hat:' + hatId)); }
export const todayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
/** The daily challenge is seeded by the calendar date, so everyone gets the same one. */
export function dailyChallenge(date: string, ids: string[]) { let h = 0; for (const ch of date) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return { game: ids[h % ids.length], rewardCoins: 10 }; }
const goldCount = (s: SaveData) => Object.values(s.medals).filter(m => m === 3).length;
export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-star', title: 'Twinkle', desc: 'Grab your first Glimmer Star.', test: s => s.stars.length >= 1 },
  { id: 'ten-stars', title: 'Constellation', desc: 'Collect 10 stars.', test: s => s.stars.length >= 10 },
  { id: 'fifty-stars', title: 'Starry Night', desc: 'Collect 50 stars.', test: s => s.stars.length >= 50 },
  { id: 'hundred-stars', title: 'Galaxy Brain', desc: 'Collect 100 stars.', test: s => s.stars.length >= 100 },
  { id: 'all-stars', title: 'Sky Thief', desc: 'Collect all 300 stars.', test: s => s.stars.length >= 300 },
  { id: 'explorer-10', title: 'Wanderer', desc: 'Visit 10 scenes.', test: s => s.visited.length >= 10 },
  { id: 'explorer-50', title: 'Trailblazer', desc: 'Visit 50 scenes.', test: s => s.visited.length >= 50 },
  { id: 'explorer-100', title: 'Cartographer', desc: 'Visit all 100 scenes.', test: s => s.visited.length >= 100 },
  { id: 'first-gold', title: 'Gold Grump', desc: 'Win a gold medal.', test: s => goldCount(s) >= 1 },
  { id: 'five-gold', title: 'Medal Hoarder', desc: 'Win 5 gold medals.', test: s => goldCount(s) >= 5 },
  { id: 'story-half', title: 'Thawing', desc: 'Complete half the story beats.', test: s => s.beats.length >= 11 },
  { id: 'story-done', title: 'Grown Three Sizes', desc: 'Finish the story.', test: s => s.beats.includes('feast') },
  { id: 'merry-20', title: 'Warming Up', desc: 'Reach 20 Merry.', test: s => s.merry >= 20 },
  { id: 'merry-50', title: 'Positively Jolly', desc: 'Reach 50 Merry.', test: s => s.merry >= 50 },
  { id: 'hour', title: 'Settled In', desc: 'Play for an hour.', test: s => s.playSeconds >= 3600 },
];
export interface Quest { id: string; title: string; region: number; need: number; reward: number }
export const SIDE_QUESTS: Quest[] = REGIONS.map((r, i) => ({ id: `sq-${i}`, title: `Gather ${r.name}'s stars`, region: i, need: 24, reward: 8 }));
export function questProgress(q: Quest, s: SaveData) { const ids = new Set(SCENES.filter(sc => sc.region === q.region).map(sc => sc.id)); return s.stars.filter(i => ids.has(Math.floor(i / 3))).length; }
export function newAchievements(s: SaveData, have: string[]) { return ACHIEVEMENTS.filter(a => !have.includes(a.id) && a.test(s)); }
export function unlockedHats(stars: number, owned: string[] = []) { return HATS.filter(h => canWear(h.id, stars, owned)); }
export function completion(s: SaveData) {
  const parts = [s.stars.length / 300, s.visited.length / 100, s.beats.length / 22, Math.min(1, Object.keys(s.medals).length / 80)]; return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100);
}
