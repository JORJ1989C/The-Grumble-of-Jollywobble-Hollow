// Original 8-act story: a grump who tries to ruin Glimmermas and learns what it is for.
export interface Beat { id: string; act: number; scene: number; speaker: string; lines: string[]; mischief?: number; merry?: number; }
export const ACTS = [
  'Act 1: The Grumble Wakes', 'Act 2: Whispers in the Woods', 'Act 3: A Sticky Plan', 'Act 4: Down in the Square',
  'Act 5: The Workshop Heist', 'Act 6: Cold Water, Warm Lessons', 'Act 7: The Gears of the Heart', 'Act 8: Glimmermas Eve',
];
export const BEATS: Beat[] = [
  { id: 'wake', act: 1, scene: 0, speaker: 'Narrator', lines: [
    'High on the Crook, in a cave none could find, lived a Grumble of the grumpiest kind.',
    'He hated the bells, and the bows, and the cheer, and the jingle-jangle that rang every year.' ] },
  { id: 'pickle', act: 1, scene: 3, speaker: 'Grumble', lines: ['Pickle, old hound, you have three legs and one job: sit still and agree with me.', '(Pickle wags. This is not agreement. It is joy.)'], merry: 1 },
  { id: 'binoculars', act: 1, scene: 8, speaker: 'Grumble', lines: ['Look at them down there, hanging lights on a tree. The noise! The glitter! It is pestering me!', 'Time for a plan. A small one. A sneaky one. A GREEN one.'], mischief: 1 },
  { id: 'woods', act: 2, scene: 10, speaker: 'The Trees', lines: ['Psst, did you hear? The Grumble is near!', 'He plans to take Glimmermas. Oh dear, oh dear!', 'We would gossip more, but we are trees, you see. We mostly just lean and look knowingly.'] },
  { id: 'fox', act: 2, scene: 15, speaker: 'Fox Fiddler', lines: ['A duel, you say? With fiddle and bow? You lose, you big grump, but you lose with a glow.'], merry: 1 },
  { id: 'marsh', act: 3, scene: 20, speaker: 'Grumble', lines: ['To steal the lights, I need sugar and stealth. A peppermint plan for my grumpiest wealth.'], mischief: 1 },
  { id: 'taffy', act: 3, scene: 22, speaker: 'Wobbler Pip', lines: ['Oh! You are stuck in the taffy? Hold on, let me help!', '...Why are you glaring? I only wanted to help.'], merry: 2 },
  { id: 'square', act: 4, scene: 30, speaker: 'Mayor Wobblesworth', lines: ['Welcome, dear stranger, to Jollywobble Hollow! Glimmermas starts in three nights, so do follow!', 'Do you like cookies? Everyone does.'] },
  { id: 'choir', act: 4, scene: 33, speaker: 'Choir', lines: ['La la la lumpy, the carol goes round, the worst singer here makes the best sound!'], merry: 2 },
  { id: 'heist', act: 5, scene: 40, speaker: 'Grumble', lines: ['The workshop is full of the toys and the cheer. If I take it all, the Glimmermas disappears.'], mischief: 2 },
  { id: 'wrap', act: 5, scene: 49, speaker: 'Narrator', lines: ['He wrapped every gift with a scowl and a sigh, but the ribbons were neat and he could not say why.'], merry: 1 },
  { id: 'lake', act: 6, scene: 50, speaker: 'Narrator', lines: ['On Frostlake he slipped, and he slid, and he fell, and a penguin helped up the Grumble as well.'], merry: 2 },
  { id: 'aurora', act: 6, scene: 54, speaker: 'Grumble', lines: ['...It is rather pretty. The lights. In the sky. I suppose I might look at it. Just once. Just I.'], merry: 3 },
  { id: 'lantern', act: 6, scene: 60, speaker: 'Pickle', lines: ['(Pickle drops a lantern at your feet. Glow, glow. Hound knows.)'], merry: 1 },
  { id: 'docks', act: 7, scene: 70, speaker: 'Gull', lines: ['Squawk! The Grumble stole nothing! The Grumble helps carry!', 'Squawk! The Grumble has feelings!'], merry: 1 },
  { id: 'caves', act: 7, scene: 80, speaker: 'Grumble', lines: ['What if they hate me? What if I stay up here, ticking and tocking, alone?'] },
  { id: 'doubts', act: 7, scene: 89, speaker: 'Narrator', lines: ['The doubts in the dark were no bigger than him, and he faced them, and found them quite small, and quite dim.'], merry: 3 },
  { id: 'heights', act: 8, scene: 90, speaker: 'Grumble', lines: ['The sleigh is broken, the bells have gone quiet. I could fix it. I could. I might even try it.'] },
  { id: 'gate', act: 8, scene: 97, speaker: 'Grumble', lines: ['Here is your gift back, with a bow that is crooked. I made it myself, and I did not much look it.'], merry: 3 },
  { id: 'heart', act: 8, scene: 98, speaker: 'Narrator', lines: ['And the Grumble found out that Glimmermas, somehow, was not about stuff, but about right here, right now.', 'His heart, which was two sizes too small for a coat, grew three sizes, and gave him a lump in his throat.'], merry: 5 },
  { id: 'feast', act: 8, scene: 99, speaker: 'Mayor Wobblesworth', lines: ['Sit, dear Grumble! The seat by the tree is for you, for a feast is not a feast without you.'], merry: 5 },
];
export function endingFor(mischief: number, merry: number): { title: string; text: string } {
  if (merry >= 40 && mischief <= 8) return { title: 'The Warmest Hearth', text: 'Grumble carves the roast, tells a terrible joke, and everybody laughs. Even Pickle.' };
  if (merry >= 40) return { title: 'The Reformed Rascal', text: 'Grumble apologises for the sabotage. The Wobblers make him promise to keep pranking, but only on Tuesdays.' };
  if (merry >= 20) return { title: 'The Grumpy Guest', text: 'Grumble stays for exactly one cookie. He stays for six. He will deny it.' };
  return { title: 'The Crooked Compromise', text: 'Grumble waves from the hilltop, still grumbling, but a little less. Next year, maybe.' };
}
