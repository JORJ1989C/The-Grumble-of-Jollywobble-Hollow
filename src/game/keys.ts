import type { Settings } from './save';
export const ACTIONS: { id: string; label: string; key: string }[] = [
  { id: 'jump', label: 'Jump / glide', key: ' ' }, { id: 'interact', label: 'Interact / talk', key: 'e' }, { id: 'dash', label: 'Dash', key: 'f' }, { id: 'throw', label: 'Throw snowball', key: 'r' }, { id: 'bark', label: 'Bark (Jax sniffs)', key: 'b' },
  { id: 'wave', label: 'Wave', key: 'g' }, { id: 'sled', label: 'Sled', key: 'x' }, { id: 'map', label: 'Map', key: 'm' }, { id: 'journal', label: 'Journal', key: 'tab' }, { id: 'stats', label: 'Stats', key: 'i' }, { id: 'controls', label: 'Controls', key: 'h' },
  { id: 'hint', label: 'Where do I go?', key: 'q' }, { id: 'photo', label: 'Photo mode', key: 'p' }, { id: 'filter', label: 'Photo filter', key: 'v' }, { id: 'music', label: 'Mute music', key: 'n' }, { id: 'time', label: 'Skip day/night', key: 't' }, { id: 'shop', label: 'Shop', key: 'o' },
];
export const keyOf = (s: Settings, id: string) => s.keys[id] ?? ACTIONS.find(a => a.id === id)!.key;
export const keyLabel = (k: string) => (k === ' ' ? 'Space' : k.length === 1 ? k.toUpperCase() : k[0].toUpperCase() + k.slice(1));
