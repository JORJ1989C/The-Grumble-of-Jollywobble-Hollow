// Original 8-act story: a grump who tries to ruin Glimmermas and learns what it is for.
export interface Beat { id: string; act: number; scene: number; speaker: string; lines: string[]; mischief?: number; merry?: number; }
import storyJson from './story.json';
export const ACTS: string[] = storyJson.acts;
export const BEATS: Beat[] = storyJson.beats as Beat[];
export function endingFor(mischief: number, merry: number): { title: string; text: string } {
  if (merry >= 40 && mischief <= 8) return { title: 'The Warmest Hearth', text: 'Grumble carves the roast, tells a terrible joke, and everybody laughs. Even Jax.' };
  if (merry >= 40) return { title: 'The Reformed Rascal', text: 'Grumble apologises for the sabotage. The Wobblers make him promise to keep pranking, but only on Tuesdays.' };
  if (merry >= 20) return { title: 'The Grumpy Guest', text: 'Grumble stays for exactly one cookie. He stays for six. He will deny it.' };
  return { title: 'The Crooked Compromise', text: 'Grumble waves from the hilltop, still grumbling, but a little less. Next year, maybe.' };
}
