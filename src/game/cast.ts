import * as THREE from 'three';

/** Guest characters from classic Christmas specials, built as procedural models (felt, plush, wood, tin).
 *  Fan tribute only: no original artwork, models or dialogue are used. All lines below are original. */
export type Kind = 'animal' | 'human' | 'quad' | 'object';
export interface CastSpec {
  id: string; name: string; show: string; kind: Kind; line: string;
  body: number; accent?: number; skin?: number; hair?: number; pants?: number; scale?: number;
  ears?: 'round' | 'long' | 'point' | 'none'; snout?: boolean; tail?: 'puff' | 'long' | 'none'; fur?: boolean; big?: boolean;
  feat?: string[]; obj?: string;
}
const S = {
  RUDOLPH: 'Rudolph the Red-Nosed Reindeer', TOY: 'The Christmas Toy', EMMET: "Emmet Otter's Jug-Band Christmas", CAROL: 'The Muppet Christmas Carol', STORY: 'A Christmas Story',
};
export const CAST: CastSpec[] = [
  // Rudolph
  { id: 'rudolph', name: 'Rudolph', show: S.RUDOLPH, kind: 'quad', body: 0xb98a5e, accent: 0xffffff, scale: 1.05, tail: 'puff', feat: ['antlers', 'glownose', 'whitepatch', 'smallhooves'], line: 'My nose glows. I used to hide it. Now I mostly stand where the fog is thickest.' },
  { id: 'sam', name: 'Sam the Snowman', show: S.RUDOLPH, kind: 'object', obj: 'snowman', body: 0xffffff, accent: 0xc8102e, line: 'Pull up a snowdrift! I keep a banjo and a few stories, and the stories are better.' },
  { id: 'hermey', name: 'Hermey', show: S.RUDOLPH, kind: 'human', body: 0x2b7a3b, skin: 0xf3c9a3, hair: 0xe8c45a, pants: 0x6b4a2b, scale: 0.75, feat: ['elfears', 'elfhat', 'dentist'], line: 'Toys are fine, but have you ever looked at a molar? Truly beautiful engineering.' },
  { id: 'yukon', name: 'Yukon Cornelius', show: S.RUDOLPH, kind: 'human', body: 0xb22222, skin: 0xe8b08a, hair: 0x6b4a2b, pants: 0x3a3a3a, scale: 1.25, big: true, feat: ['beard', 'furhat', 'pickaxe', 'checks'], line: 'Bumbles bounce, friend, and gold is somewhere under all this snow. Probably.' },
  { id: 'clarice', name: 'Clarice', show: S.RUDOLPH, kind: 'quad', body: 0xc9a07a, accent: 0xffffff, scale: 0.9, tail: 'puff', feat: ['lashes', 'bow', 'smallhooves'], line: 'I think your nose is lovely. I would say so louder, but my father is listening.' },
  { id: 'santa', name: 'Santa Claus', show: S.RUDOLPH, kind: 'human', body: 0xc8102e, skin: 0xf3c9a3, hair: 0xffffff, pants: 0xc8102e, scale: 1.3, big: true, feat: ['beard', 'santahat', 'belt'], line: 'Foggy night, long list, tight sleigh. Do you know any bright-nosed reindeer?' },
  { id: 'mrsclaus', name: 'Mrs. Claus', show: S.RUDOLPH, kind: 'human', body: 0xa83232, skin: 0xf3c9a3, hair: 0xd8d8d8, pants: 0xa83232, scale: 1.05, feat: ['bun', 'apron', 'glasses'], line: 'Eat something. Nobody saves Christmas on an empty stomach.' },
  { id: 'donner', name: 'Donner', show: S.RUDOLPH, kind: 'quad', body: 0x8a5a38, accent: 0xffffff, scale: 1.25, big: true, tail: 'puff', feat: ['antlers', 'smallhooves'], line: 'A reindeer has his duties, and a father has his worries. I have both, in a harness.' },
  { id: 'mrsdonner', name: 'Mrs. Donner', show: S.RUDOLPH, kind: 'quad', body: 0xa0714a, accent: 0xffffff, scale: 1, tail: 'puff', feat: ['lashes', 'smallhooves'], line: 'You are welcome at our table, glow and all.' },
  { id: 'comet', name: 'Coach Comet', show: S.RUDOLPH, kind: 'quad', body: 0x7a4f30, accent: 0xffffff, scale: 1.2, tail: 'puff', feat: ['antlers', 'whistle', 'smallhooves'], line: 'Again! Higher! Knees up! A reindeer who stops is a reindeer who sits.' },
  { id: 'fireball', name: 'Fireball', show: S.RUDOLPH, kind: 'quad', body: 0xc59560, accent: 0xffffff, scale: 0.7, tail: 'puff', feat: ['antlernubs', 'smallhooves'], line: 'Race you to the next snowbank! Do not look at my hooves, they are cheating.' },
  { id: 'clarice_dad', name: "Clarice's Father", show: S.RUDOLPH, kind: 'quad', body: 0x9c6e48, accent: 0xffffff, scale: 1.15, tail: 'puff', feat: ['antlers', 'frown', 'smallhooves'], line: 'Hmph. A deer must think of the herd. Also of curfews.' },
  { id: 'headelf', name: 'Head Elf', show: S.RUDOLPH, kind: 'human', body: 0x2b7a3b, skin: 0xf3c9a3, hair: 0x3a2a1a, pants: 0xc8102e, scale: 0.8, feat: ['elfears', 'elfhat', 'clipboard'], line: 'Toys by Tuesday, sleigh by Friday, and nobody touches the glue pot.' },
  { id: 'bumble', name: 'The Bumble', show: S.RUDOLPH, kind: 'human', body: 0xf4f6f8, skin: 0xf4f6f8, hair: 0xf4f6f8, pants: 0xf4f6f8, scale: 2.4, big: true, fur: true, feat: ['bumble'], line: 'ROAAR! ...sorry. Do you happen to have a dentist? Asking for a Bumble.' },
  { id: 'moonracer', name: 'King Moonracer', show: S.RUDOLPH, kind: 'quad', body: 0xd9a640, accent: 0xfff0c0, scale: 1.4, tail: 'long', feat: ['wings', 'mane', 'crown'], line: 'Every toy on my island is wanted somewhere. We only need someone to come and say so.' },
  { id: 'charlie', name: 'Charlie-in-the-Box', show: S.RUDOLPH, kind: 'object', obj: 'jackbox', body: 0x3a6fe0, accent: 0xffd35a, line: 'Why a Charlie? Nobody can say. I wonder, but I do spring nicely.' },
  { id: 'dolly', name: 'Dolly', show: S.RUDOLPH, kind: 'human', body: 0xff7aa8, skin: 0xf6d3b8, hair: 0xf2c14e, pants: 0xff7aa8, scale: 0.7, feat: ['bow', 'dress', 'sadeyes'], line: 'I am not broken, I am just waiting. It is a long wait but the cocoa is good.' },
  { id: 'spotted', name: 'Spotted Elephant', show: S.RUDOLPH, kind: 'quad', body: 0x9aa8c8, accent: 0xe8506a, scale: 1.3, big: true, tail: 'long', feat: ['trunk', 'bigears', 'spots'], line: 'Spots are fashion. Anybody who says otherwise has not been spotted properly.' },
  { id: 'cowboy', name: 'Cowboy on an Ostrich', show: S.RUDOLPH, kind: 'object', obj: 'ostrich', body: 0xd8c8a0, accent: 0xb06b3a, line: 'Yee-haw... slowly. This bird has opinions about speed.' },
  { id: 'squaretrain', name: 'Train with Square Wheels', show: S.RUDOLPH, kind: 'object', obj: 'train', body: 0xc8102e, accent: 0x2b7a3b, line: 'Clack-a-clack-clunk! Square wheels. We call it character.' },
  { id: 'boat', name: 'Boat That Cannot Stay Afloat', show: S.RUDOLPH, kind: 'object', obj: 'boat', body: 0x3a6fe0, accent: 0xffffff, line: 'I would love a pond. A short one. With a floor not too far down.' },
  { id: 'birdfish', name: 'Bird-Fish', show: S.RUDOLPH, kind: 'object', obj: 'birdfish', body: 0x5aa8d8, accent: 0xffd35a, line: 'Half this, half that, entirely delighted about it.' },
  { id: 'plane', name: 'Plane That Cannot Fly', show: S.RUDOLPH, kind: 'object', obj: 'plane', body: 0xc8102e, accent: 0xffffff, line: 'I have wings and a propeller and a very firm attitude toward the ground.' },
  // Christmas Toy
  { id: 'rugby', name: 'Rugby the Tiger', show: S.TOY, kind: 'animal', body: 0xe8923a, accent: 0x1a1a1a, scale: 1, ears: 'round', snout: true, tail: 'long', fur: true, feat: ['stripes', 'stitches'], line: 'This year I am sure they will unwrap me again. Any minute now. Any... hour.' },
  { id: 'mew', name: 'Mew', show: S.TOY, kind: 'animal', body: 0xa0a0a8, accent: 0xff9ab0, scale: 0.45, ears: 'round', snout: true, tail: 'long', fur: true, feat: ['whiskers', 'squeak'], line: 'Squeak! That means hello, goodbye and please share the catnip.' },
  { id: 'apple', name: 'Apple', show: S.TOY, kind: 'human', body: 0xd8483a, skin: 0xf6d3b8, hair: 0xd8483a, pants: 0xf4e8c8, scale: 0.8, feat: ['pigtails', 'dress', 'stitches'], line: 'Rescues need a plan, a lantern, and someone sensible. I volunteered.' },
  { id: 'balthazar', name: 'Balthazar', show: S.TOY, kind: 'animal', body: 0x9a7048, accent: 0xe8d0a8, scale: 1.1, ears: 'round', snout: true, tail: 'puff', fur: true, feat: ['bowtie', 'stitches', 'patch'], line: 'In my long years as a bear I have learned one thing: ask the youngest toy first.' },
  { id: 'meteora', name: 'Meteora, Queen of the Asteroids', show: S.TOY, kind: 'human', body: 0x5a3ea0, skin: 0xb8c8d8, hair: 0xe8e8ff, pants: 0x5a3ea0, scale: 0.9, feat: ['cape', 'helmet', 'ray'], line: 'I come in peace. Possibly. Where am I, and why is everything so large and fluffy?' },
  { id: 'belmont', name: 'Belmont', show: S.TOY, kind: 'object', obj: 'rockinghorse', body: 0xb07848, accent: 0x6b3a1a, line: 'Oh dear. Oh dear oh dear. Is it a long way? It sounds like a long way.' },
  { id: 'ditz', name: 'Ditz', show: S.TOY, kind: 'human', body: 0xffd35a, skin: 0xffffff, hair: 0xff5a3a, pants: 0x3a6fe0, scale: 0.85, feat: ['clownnose', 'ruff', 'cone'], line: 'I was going to say something clever. Something about... hats? Hats!' },
  { id: 'cruiser', name: 'Cruiser', show: S.TOY, kind: 'object', obj: 'taxi', body: 0xffcc22, accent: 0x222222, line: 'Hop in! Meter is off, horn is on, and no, I do not know the way either.' },
  { id: 'bleep', name: 'Bleep', show: S.TOY, kind: 'object', obj: 'robot', body: 0x9aa8b8, accent: 0xc8102e, line: 'BLEEP. Translation: I am delighted. BLEEP. Translation: also nervous.' },
  { id: 'dingaling', name: 'Ding-a-ling', show: S.TOY, kind: 'object', obj: 'phone', body: 0xc8102e, accent: 0x111111, line: 'Ring-a-ding! Whoever is calling, I will pick up. Eventually. When I find my hand.' },
  { id: 'dragon', name: 'Dauntless Dragon', show: S.TOY, kind: 'quad', body: 0x3a9a5a, accent: 0xffd35a, scale: 1.2, tail: 'long', feat: ['wings', 'spikes', 'smallhooves'], line: 'I am Dauntless! Mostly. I have a small cough that is not smoke.' },
  { id: 'jackbox', name: 'Jack-in-the-Box', show: S.TOY, kind: 'object', obj: 'jackbox', body: 0x8a3ea0, accent: 0xffd35a, line: 'Boing! There is no surprise like me, and I am usually the one surprised.' },
  { id: 'leader', name: 'Leader of the Pack', show: S.TOY, kind: 'human', body: 0x222222, skin: 0xe8b08a, hair: 0x222222, pants: 0x3a3a3a, scale: 0.8, feat: ['bikehelmet', 'jacket', 'bike'], line: 'We ride in rhyme and we ride in a line, we ride on a carpet and say it is fine.' },
  { id: 'mandi', name: 'Best Dressed Mandi', show: S.TOY, kind: 'human', body: 0xff4f9a, skin: 0xf6d3b8, hair: 0xf2c14e, pants: 0xff4f9a, scale: 0.8, feat: ['dress', 'bow'], line: 'This outfit is last minute. The next one is even more last minute.' },
  { id: 'eggie', name: 'Eggie', show: S.TOY, kind: 'object', obj: 'egg', body: 0xfff2c8, accent: 0xff9a3a, line: 'Do not worry about my crack. It is a smile that went a little sideways.' },
  { id: 'ouija', name: 'Ouija', show: S.TOY, kind: 'object', obj: 'board', body: 0x6b4a2b, accent: 0xe8d0a8, line: 'The spirits say: M... E... R... R... Y. They also say hurry, they have plans.' },
  { id: 'sockmonkey', name: 'Sock Monkey', show: S.TOY, kind: 'animal', body: 0xb09a8a, accent: 0xc8102e, scale: 0.7, ears: 'round', snout: true, tail: 'long', fur: true, feat: ['stitches', 'redlips', 'bigears'], line: 'Heel, toe, heel, toe, monkey business. Do not ask where my other sock is.' },
  { id: 'magician', name: 'Toy Rabbit Magician', show: S.TOY, kind: 'animal', body: 0xf4f4f4, accent: 0x222222, scale: 0.9, ears: 'long', snout: true, tail: 'puff', fur: true, feat: ['tophat', 'cape', 'wand'], line: 'For my next trick I will pull a hat out of a... hat. Ta-da.' },
  { id: 'jamie', name: 'Jamie Jones', show: S.TOY, kind: 'human', body: 0x6a9ad8, skin: 0xf6d3b8, hair: 0x6b4a2b, pants: 0x3a3a6a, scale: 0.85, feat: ['pigtails'], line: 'Have you seen my tiger? He is orange and fuzzy and ever so slightly worried.' },
  { id: 'jesse', name: 'Jesse Jones', show: S.TOY, kind: 'human', body: 0x3a8a5a, skin: 0xf6d3b8, hair: 0x4a3a2a, pants: 0x3a3a3a, scale: 0.9, feat: [], line: 'I will share my toys. Mostly. The shiny ones are on loan.' },
  { id: 'mrjones', name: 'Mr. Jones', show: S.TOY, kind: 'human', body: 0x6a5a4a, skin: 0xe8b08a, hair: 0x3a2a1a, pants: 0x3a3a4a, scale: 1.2, feat: ['sweater'], line: 'Presents under the tree and the tree under the ceiling. I call it a good year.' },
  { id: 'mrsjones', name: 'Mrs. Jones', show: S.TOY, kind: 'human', body: 0x9a5a7a, skin: 0xf3c9a3, hair: 0x6b3a1a, pants: 0x4a3a5a, scale: 1.1, feat: ['apron'], line: 'Please wipe your paws. Whichever kind you have.' },
  // Emmet Otter
  { id: 'emmet', name: 'Emmet Otter', show: S.EMMET, kind: 'animal', body: 0x7a5230, accent: 0xd9b88a, scale: 0.8, ears: 'round', snout: true, tail: 'long', fur: true, feat: ['overalls', 'washtub'], line: 'A washtub, a string and a broom handle. Add friends and you have music.' },
  { id: 'maotter', name: 'Ma Otter', show: S.EMMET, kind: 'animal', body: 0x7a5230, accent: 0xd9b88a, scale: 0.95, ears: 'round', snout: true, tail: 'long', fur: true, feat: ['dress', 'apron', 'bonnet'], line: 'Clean laundry, warm kitchen, kind neighbours: what more does a body need?' },
  { id: 'paotter', name: 'Pa Otter (portrait)', show: S.EMMET, kind: 'animal', body: 0x6a4428, accent: 0xd9b88a, scale: 1, ears: 'round', snout: true, tail: 'long', fur: true, feat: ['hat', 'smile'], line: 'He is a portrait, so he only says: well, well. Quite proud of you both.' },
  { id: 'kermit', name: 'Kermit the Frog', show: 'Muppet specials (host)', kind: 'animal', body: 0x4aa83a, accent: 0xffffff, scale: 0.8, ears: 'none', snout: false, tail: 'none', feat: ['frogeyes', 'collar', 'widemouth'], line: 'Hi-ho! Welcome to the Hollow. Please do not feed the narrator.' },
  { id: 'wendell', name: 'Wendell Porcupine', show: S.EMMET, kind: 'animal', body: 0x6b5a4a, accent: 0xe8d0a8, scale: 0.85, ears: 'round', snout: true, tail: 'none', fur: true, feat: ['quills', 'jug'], line: 'I play the jug. Mind the quills if you sit close.' },
  { id: 'harvey', name: 'Harvey Beaver', show: S.EMMET, kind: 'animal', body: 0x8a5a30, accent: 0xf4f4f4, scale: 0.9, ears: 'round', snout: true, tail: 'long', fur: true, feat: ['buckteeth', 'washboard', 'flattail'], line: 'A band needs three things: noise, nerve and a washboard.' },
  { id: 'charlie_m', name: 'Charlie Muskrat', show: S.EMMET, kind: 'animal', body: 0x5a4a3a, accent: 0xd9b88a, scale: 0.75, ears: 'round', snout: true, tail: 'long', fur: true, feat: ['kazoo', 'cap'], line: 'Kazoo! It is a serious instrument and you may quote me.' },
  { id: 'chuck', name: 'Chuck Stoat', show: S.EMMET, kind: 'animal', body: 0xd8c8a0, accent: 0x3a1a5a, scale: 1.05, ears: 'point', snout: true, tail: 'long', fur: true, feat: ['sunglasses', 'jacket', 'keytar'], line: 'We are loud, we are late, and we are never sorry. That is rock and roll.' },
  { id: 'stanley', name: 'Stanley Weasel', show: S.EMMET, kind: 'animal', body: 0xb08a5a, accent: 0x3a1a5a, scale: 1, ears: 'point', snout: true, tail: 'long', fur: true, feat: ['guitar', 'sunglasses'], line: 'Six strings, two hands, zero apologies.' },
  { id: 'fred_l', name: 'Fred Lizard', show: S.EMMET, kind: 'animal', body: 0x5a9a3a, accent: 0x3a1a5a, scale: 0.95, ears: 'none', snout: true, tail: 'long', feat: ['drums', 'crest'], line: 'Bang bang bang. That was my whole opinion.' },
  { id: 'howard', name: 'Howard Snake', show: S.EMMET, kind: 'animal', body: 0x6a8a3a, accent: 0x3a1a5a, scale: 1.1, ears: 'none', snout: false, tail: 'long', feat: ['bass', 'coil'], line: 'Low notes, long scales, no feet to tap. Still counts.' },
  { id: 'catfish', name: 'Pop-Eyed Catfish', show: S.EMMET, kind: 'animal', body: 0x6a6a8a, accent: 0xffffff, scale: 0.9, ears: 'none', snout: false, tail: 'none', feat: ['popeyes', 'whiskers', 'widemouth'], line: '(Says nothing at all. Dances with enormous enthusiasm.)' },
  { id: 'docbullfrog', name: 'Doc Bullfrog', show: S.EMMET, kind: 'animal', body: 0x6a9a3a, accent: 0xffffff, scale: 1.15, ears: 'none', snout: false, tail: 'none', feat: ['frogeyes', 'apronchef', 'widemouth'], line: 'Order up! Best catfish chowder in Frogtown Hollow, and the only one.' },
  { id: 'mayorfox', name: 'Mayor Harrison Fox', show: S.EMMET, kind: 'animal', body: 0xd8782a, accent: 0xffffff, scale: 1.1, ears: 'point', snout: true, tail: 'puff', fur: true, feat: ['monocle', 'sash', 'tophat'], line: 'As mayor, I judge everything, including this conversation.' },
  { id: 'gretchen', name: 'Gretchen Fox', show: S.EMMET, kind: 'animal', body: 0xd8782a, accent: 0xffffff, scale: 1, ears: 'point', snout: true, tail: 'puff', fur: true, feat: ['fancyhat', 'pearls'], line: 'Do not mind me. I am simply sniffing at everything.' },
  { id: 'hetty', name: 'Hetty Muskrat', show: S.EMMET, kind: 'animal', body: 0x5a4a3a, accent: 0xd9b88a, scale: 0.9, ears: 'round', snout: true, tail: 'long', fur: true, feat: ['bonnet', 'basket'], line: 'Clean shirts and clean manners, that is what I ask. Laundry day is Monday.' },
  { id: 'willpossum', name: 'Will Possum', show: S.EMMET, kind: 'animal', body: 0xd8d8c8, accent: 0xe8b0b0, scale: 1, ears: 'round', snout: true, tail: 'long', fur: true, feat: ['apron', 'guitarshop'], line: 'Come and look at the guitars. Looking is free. The shine is expensive.' },
  { id: 'yancy', name: 'Yancy Woodchuck', show: S.EMMET, kind: 'animal', body: 0x8a6a3a, accent: 0xf4f4f4, scale: 1, ears: 'round', snout: true, tail: 'puff', fur: true, feat: ['overalls', 'cap', 'buckteeth'], line: 'One person junk is another person washtub. Take a look around.' },
  { id: 'squirrel', name: 'Madame Squirrel', show: S.EMMET, kind: 'animal', body: 0xb0653a, accent: 0xf4f4f4, scale: 0.8, ears: 'point', snout: true, tail: 'puff', fur: true, feat: ['fluffytail', 'bonnet'], line: 'Nuts, notes and neighbours! I collect all three.' },
  // Muppet Christmas Carol
  { id: 'scrooge', name: 'Ebenezer Scrooge', show: S.CAROL, kind: 'human', body: 0x2a2a3a, skin: 0xe8b08a, hair: 0xd0d0d0, pants: 0x222222, scale: 1.15, feat: ['nightcap', 'scarf', 'lantern'], line: 'Humbug! ...although that cocoa smells surprisingly honest. A small cup. Only a small one.' },
  { id: 'gonzo', name: 'Charles Dickens (Gonzo)', show: S.CAROL, kind: 'animal', body: 0x6a8ad8, accent: 0xffffff, scale: 0.9, ears: 'none', snout: true, tail: 'none', feat: ['hornnose', 'bowtie', 'quill', 'bigeyes'], line: 'Allow me to narrate your approach. You came. You stood. A pause, for drama.' },
  { id: 'rizzo', name: 'Rizzo the Rat', show: S.CAROL, kind: 'animal', body: 0x8a6a4a, accent: 0xf4e8c8, scale: 0.5, ears: 'round', snout: true, tail: 'long', fur: true, feat: ['scarf', 'whiskers'], line: 'Is there cheese? There had better be cheese. I came for the story.' },
  { id: 'fred', name: 'Fred', show: S.CAROL, kind: 'human', body: 0x8a3a3a, skin: 0xf3c9a3, hair: 0x6b4a2b, pants: 0x3a3a4a, scale: 1.1, feat: ['topcoat'], line: 'Come to dinner! There is room for one more. There is always room for one more.' },
  { id: 'bobcratchit', name: 'Bob Cratchit', show: S.CAROL, kind: 'animal', body: 0x4aa83a, accent: 0xffffff, scale: 0.8, ears: 'none', snout: false, tail: 'none', feat: ['frogeyes', 'collar', 'scarf', 'widemouth'], line: 'A small salary and a large family. I would not swap either.' },
  { id: 'emily', name: 'Emily Cratchit', show: S.CAROL, kind: 'animal', body: 0xf0a8b8, accent: 0xffffff, scale: 0.85, ears: 'point', snout: true, tail: 'none', feat: ['bonnet', 'lashes', 'apron'], line: 'Hi-YAH! ...I mean, good evening. Dinner is nearly ready and nobody is late.' },
  { id: 'tinytim', name: 'Tiny Tim', show: S.CAROL, kind: 'animal', body: 0x4aa83a, accent: 0xffffff, scale: 0.5, ears: 'none', snout: false, tail: 'none', feat: ['frogeyes', 'crutch', 'scarf', 'widemouth'], line: 'God bless us, every one. And everyone is a big word for such a small night.' },
  { id: 'fozziwig', name: 'Fozziwig', show: S.CAROL, kind: 'animal', body: 0xb07a3a, accent: 0xf4f4f4, scale: 1.1, ears: 'round', snout: true, tail: 'none', fur: true, feat: ['hat', 'bowtie', 'chicken'], line: 'Waka-waka! Party at the factory! Bring a rubber chicken, or two.' },
  { id: 'statler', name: 'Marley and Marley', show: S.CAROL, kind: 'human', body: 0xb8b8c8, skin: 0xd0d8e0, hair: 0xe8e8f0, pants: 0xb8b8c8, scale: 1.1, feat: ['chains', 'ghostly', 'glasses'], line: 'We were terrible in life. We are marginally better as ghosts. Nice chains, though.' },
  { id: 'ghostpast', name: 'Ghost of Christmas Past', show: S.CAROL, kind: 'human', body: 0xe8f0ff, skin: 0xf8f8ff, hair: 0xf8f8ff, pants: 0xe8f0ff, scale: 0.75, feat: ['glow', 'floaty'], line: 'Come back with me a moment. Do bring a mitten.' },
  { id: 'ghostpresent', name: 'Ghost of Christmas Present', show: S.CAROL, kind: 'human', body: 0xc8102e, skin: 0xe8b08a, hair: 0x6b4a2b, pants: 0xc8102e, scale: 1.9, big: true, feat: ['beard', 'holly', 'fur'], line: 'Look about you! Feasts, fiddles and one forgetful giant. Where was I?' },
  { id: 'ghostfuture', name: 'Ghost of Christmas Yet to Come', show: S.CAROL, kind: 'human', body: 0x1a1a22, skin: 0x0a0a0e, hair: 0x0a0a0e, pants: 0x1a1a22, scale: 1.8, big: true, feat: ['hood', 'floaty'], line: '(The tall figure points. Slowly. Toward a pie.)' },
  { id: 'beanbunny', name: 'Bean Bunny', show: S.CAROL, kind: 'animal', body: 0xf0e8d8, accent: 0xff9ab0, scale: 0.45, ears: 'long', snout: true, tail: 'puff', fur: true, feat: ['muffler', 'bigeyes'], line: 'Hi! Is that a wreath? Please do not throw it.' },
  { id: 'swedishchef', name: 'The Swedish Chef', show: S.CAROL, kind: 'human', body: 0xffffff, skin: 0xe8b08a, hair: 0xf2c14e, pants: 0x3a3a3a, scale: 1.05, feat: ['chefhat', 'moustache', 'bignose', 'apron'], line: 'Bork bork bork! Stirri-stirri, hurdy-gurdy, boom. Gooda soupy!' },
  { id: 'drteeth', name: 'Dr. Teeth', show: S.CAROL, kind: 'human', body: 0x8a3ea0, skin: 0xe8b08a, hair: 0x2a1a0a, pants: 0x8a3ea0, scale: 1.1, feat: ['bighat', 'grin', 'moustache'], line: 'Funky, merry and bright. The Mayhem plays all night.' },
  { id: 'animal', name: 'Animal', show: S.CAROL, kind: 'animal', body: 0xc8553a, accent: 0xffffff, scale: 0.95, ears: 'round', snout: true, tail: 'none', fur: true, feat: ['shaggy', 'wildeyes', 'drumsticks'], line: 'DRUMS! DRUMS! DRUMS! Also: cookie.' },
  { id: 'fraggle', name: 'Fraggle Friend', show: 'Fraggle-style cameo', kind: 'animal', body: 0xd8683a, accent: 0xf4f4f4, scale: 0.55, ears: 'none', snout: true, tail: 'puff', fur: true, feat: ['shaggy', 'bigeyes'], line: 'Dance your cares away! The Hollow has plenty of care to spare.' },
  { id: 'turkey', name: 'The Christmas Turkey', show: S.CAROL, kind: 'object', obj: 'turkey', body: 0x8a5a2a, accent: 0xc8102e, line: 'Gobble gobble. Please decide whether I am dinner or company.' },
  { id: 'richmond', name: 'Richmond the Horse', show: S.CAROL, kind: 'quad', body: 0x8a5a38, accent: 0x1a1a1a, scale: 1.4, big: true, tail: 'long', feat: ['mane', 'harness'], line: 'Neigh. Meaning: the carriage is waiting, and so am I.' },
  // A Christmas Story
  { id: 'ralphie', name: 'Ralphie Parker', show: S.STORY, kind: 'human', body: 0xf0a8c0, skin: 0xf6d3b8, hair: 0x6b4a2b, pants: 0xf0a8c0, scale: 0.8, feat: ['glasses', 'bunnypj', 'earflaps'], line: 'There is one thing I want: a Red Ryder BB gun. You will shoot your eye out, they say.' },
  { id: 'randy', name: 'Randy Parker', show: S.STORY, kind: 'human', body: 0xc85a3a, skin: 0xf6d3b8, hair: 0x6b4a2b, pants: 0xc85a3a, scale: 0.7, big: true, feat: ['snowsuit', 'earflaps'], line: 'I cannot put my arms down. Can anybody put my arms down?' },
  { id: 'oldman', name: 'The Old Man', show: S.STORY, kind: 'human', body: 0x6a5a3a, skin: 0xe8b08a, hair: 0x2a1a0a, pants: 0x3a3a4a, scale: 1.2, feat: ['robe', 'scowl', 'lamp'], line: 'Fra-GEE-leh. It must be Italian! (He holds a leg-shaped lamp, proudly.)' },
  { id: 'mother', name: 'Mother Parker', show: S.STORY, kind: 'human', body: 0x6a8aa0, skin: 0xf3c9a3, hair: 0x6b3a1a, pants: 0x4a5a6a, scale: 1.1, feat: ['apron', 'curls'], line: 'Eat your cabbage. Wear your hat. Do not hold that lamp near the curtains.' },
  { id: 'flick', name: 'Flick', show: S.STORY, kind: 'human', body: 0x4a6a8a, skin: 0xf6d3b8, hair: 0x4a3a2a, pants: 0x4a6a8a, scale: 0.75, feat: ['earflaps', 'snowsuit'], line: 'I am not going to lick the flagpole. ...Mine is not frozen. Yet.' },
  { id: 'schwartz', name: 'Schwartz', show: S.STORY, kind: 'human', body: 0x6a4a3a, skin: 0xf6d3b8, hair: 0x2a1a0a, pants: 0x6a4a3a, scale: 0.75, feat: ['earflaps', 'snowsuit'], line: 'Triple-dog-dare. It is a legal contract, in snow.' },
  { id: 'farkus', name: 'Scut Farkus', show: S.STORY, kind: 'human', body: 0x4a3a2a, skin: 0xe8b08a, hair: 0x4a3a2a, pants: 0x3a2a1a, scale: 1, feat: ['coonskin', 'yelloweyes', 'scowl'], line: 'Grr! Everyone in this town has one weakness, and it is snowballs.' },
  { id: 'grover', name: 'Grover Dill', show: S.STORY, kind: 'human', body: 0x6a6a3a, skin: 0xe8b08a, hair: 0x3a2a1a, pants: 0x3a3a2a, scale: 0.8, feat: ['earflaps', 'smirk'], line: 'Scut says it, I say it louder. That is my whole job.' },
  { id: 'missshields', name: 'Miss Shields', show: S.STORY, kind: 'human', body: 0x8a5a7a, skin: 0xf3c9a3, hair: 0x3a2a1a, pants: 0x5a3a5a, scale: 1.05, feat: ['glasses', 'bun', 'pointer'], line: 'Your theme is delightful. Grade: C plus. Mind your eyes.' },
  { id: 'santastore', name: 'Department Store Santa', show: S.STORY, kind: 'human', body: 0xb22222, skin: 0xe8b08a, hair: 0xffffff, pants: 0xb22222, scale: 1.2, feat: ['beard', 'santahat', 'tired'], line: 'Next! Quickly. My knee is sore and your line is long.' },
  { id: 'storeelf', name: 'Store Elf', show: S.STORY, kind: 'human', body: 0x2b7a3b, skin: 0xf3c9a3, hair: 0x3a2a1a, pants: 0x2b7a3b, scale: 0.85, feat: ['elfears', 'elfhat', 'scowl'], line: 'Single file! Eyes forward! No peeking at the slide.' },
  { id: 'treeman', name: 'Christmas Tree Man', show: S.STORY, kind: 'human', body: 0x6a3a2a, skin: 0xe8b08a, hair: 0x2a1a0a, pants: 0x3a3a3a, scale: 1.15, feat: ['flatcap', 'tree'], line: 'This one is the best tree we have. Also the only one left.' },
  { id: 'bumpus', name: 'Bumpus Hound', show: S.STORY, kind: 'quad', body: 0x6b4a2b, accent: 0xe8d0a8, scale: 0.9, tail: 'long', feat: ['floppyears', 'smallhooves'], line: 'Woof. Roughly: is that a turkey?' },
  { id: 'blackbart', name: 'Black Bart', show: S.STORY, kind: 'human', body: 0x1a1a1a, skin: 0xe8b08a, hair: 0x1a1a1a, pants: 0x1a1a1a, scale: 1.1, feat: ['cowboyhat', 'bandana', 'scowl'], line: 'Reach for the sky! Or the cocoa, I am flexible.' },
];


// ---------- second wave: every remaining named and background character ----------
const R = S.RUDOLPH, T = S.TOY, E = S.EMMET, C = S.CAROL, X = S.STORY;
const deer = (id: string, name: string, body: number, line: string, feat: string[] = ['antlers', 'smallhooves'], scale = 1): CastSpec => ({ id, name, show: R, kind: 'quad', body, accent: 0xffffff, scale, tail: 'puff', feat, line });
const critter = (id: string, name: string, show: string, body: number, line: string, ears: CastSpec['ears'], feat: string[], scale = 0.7, tail: CastSpec['tail'] = 'puff'): CastSpec => ({ id, name, show, kind: 'animal', body, accent: 0xf4f4f4, scale, ears, snout: true, tail, fur: true, feat, line });
const person = (id: string, name: string, show: string, body: number, line: string, o: Partial<CastSpec> = {}): CastSpec => ({ id, name, show, kind: 'human', body, skin: 0xf3c9a3, hair: 0x4a3a2a, pants: 0x3a3a4a, scale: 1, feat: [], line, ...o });
export const CAST2: CastSpec[] = [
  // Rudolph: the rest of the team, young bucks and does, critters, elves, misfit toys
  deer('dasher', 'Dasher', 0x8a5a38, 'First in line and first to say so. Dash dash dash!'), deer('dancer', 'Dancer', 0x9a6a44, 'Left, right, spin, bow. A reindeer must have rhythm.'),
  deer('prancer', 'Prancer', 0x7a4f30, 'Pick up your hooves. Pick them up! Prance is a verb.'), deer('vixen', 'Vixen', 0xa0714a, 'Nobody pulls straighter than I do. Do not check.', ['antlers', 'lashes', 'smallhooves']),
  deer('cupid', 'Cupid', 0x9c6e48, 'Love is in the air. So is snow. So is a reindeer, soon.'), deer('blitzen', 'Blitzen', 0x6a4428, 'Blitz, flash, boom: that is the whole plan.'),
  deer('youngbuck', 'Young Buck', 0xb98a5e, 'We are the future of the Games! Mostly the shouting part.', ['antlernubs', 'smallhooves'], 0.8), deer('younddoe', 'Young Doe', 0xc9a07a, 'Practice makes prancing. Prancing makes friends.', ['lashes', 'smallhooves'], 0.8),
  { ...deer('sleddog1', "Yukon's Sled Dog", 0x8a7a6a, 'Woof! Roughly: pulling is my favourite thing, second only to stopping.', ['floppyears', 'smallhooves'], 0.75), tail: 'long' },
  { ...deer('sleddog2', "Yukon's Other Sled Dog", 0xe8e0d0, 'Woof! Roughly: I am the one who actually knows where we are.', ['floppyears', 'smallhooves'], 0.75), tail: 'long' },
  critter('snowrabbit', 'Forest Rabbit', R, 0xf0e8e0, 'We gather round Sam the Snowman. His songs are warm and his stories are long.', 'long', ['bigeyes'], 0.5), critter('snowsquirrel', 'Forest Squirrel', R, 0xb0653a, 'Acorns, snow and one very good banjo song.', 'point', ['fluffytail'], 0.45),
  critter('snowchip', 'Forest Chipmunk', R, 0x9a6a3a, 'Chip chip! Chipmunks keep the best hiding places.', 'round', ['stripes', 'bigeyes'], 0.35),
  { id: 'owl', name: 'Forest Owl', show: R, kind: 'animal', body: 0x8a6a4a, accent: 0xe8d0a8, scale: 0.6, ears: 'point', snout: false, tail: 'none', fur: true, feat: ['beak', 'bigeyes'], line: 'Who, who, who gets to tell the story tonight? Sam does. Obviously.' },
  person('workshopelf', 'Workshop Elf', R, 0x2b7a3b, 'Hammer, hammer, tap, tap. Toys do not build themselves, and neither do jokes.', { scale: 0.75, hair: 0xd8a040, pants: 0xc8102e, feat: ['elfears', 'elfhat'] }),
  person('workshopelf2', 'Singing Elf', R, 0xc8102e, 'La la la! We harmonise by shouting at the same time.', { scale: 0.75, hair: 0x3a2a1a, pants: 0x2b7a3b, feat: ['elfears', 'elfhat'] }),
  { id: 'jellygun', name: 'Gun That Shoots Jelly', show: R, kind: 'object', obj: 'robot', body: 0xd8483a, accent: 0xa03ad8, line: 'Splat! It is not a weapon, it is breakfast with ambition.' },
  { id: 'windup', name: 'Wind-Up Toy', show: R, kind: 'object', obj: 'robot', body: 0xd8c850, accent: 0xc8102e, line: 'Click-click-click... could somebody turn my key? I get very philosophical when I slow down.' },
  { id: 'toyclown', name: 'Misfit Clown', show: R, kind: 'human', body: 0x3a6fe0, skin: 0xffffff, hair: 0xff5a3a, pants: 0xffd35a, scale: 0.8, feat: ['clownnose', 'ruff', 'cone'], line: 'I am not funny and I am not sad. I am a clown who is waiting for a good child.' },
  { id: 'toybear', name: 'Misfit Bear', show: R, kind: 'animal', body: 0xb08a5a, accent: 0xe8d0a8, scale: 0.7, ears: 'round', snout: true, tail: 'puff', fur: true, feat: ['stitches'], line: 'I roar like a mouse. The island is very understanding about it.' },
  { id: 'scooter', name: 'Toy Scooter', show: R, kind: 'object', obj: 'taxi', body: 0xc8102e, accent: 0x222222, line: 'Zoom! ...zoom? Somebody has to push me. Zoom. Thank you.' },
  { id: 'penguintoy', name: 'Penguin Toy', show: R, kind: 'animal', body: 0x222a3a, accent: 0xffffff, scale: 0.6, ears: 'none', snout: false, tail: 'none', feat: ['beak', 'bigeyes'], line: 'Waddle waddle! I am a bird. A little. Possibly.' },
  // Christmas Toy
  person('molly', 'Molly Jones', T, 0xf8c8d8, 'Goo! (She is a baby. She says "goo" with enormous authority.)', { scale: 0.45, hair: 0xf2c14e, feat: ['dress'] }),
  // Emmet Otter: remaining townsfolk
  critter('shirley', 'Shirley Muskrat', E, 0x6a5a4a, 'Frogtown Hollow gossip travels faster than the river.', 'round', ['bonnet', 'apron'], 0.85, 'long'), critter('nat', 'Nat Muskrat', E, 0x5a4a3a, 'I have lived here all my life, and I still get lost on the way to the store.', 'round', ['cap', 'overalls'], 0.85, 'long'),
  critter('lindsay', 'Lindsay Mole', E, 0x3a3a4a, 'I do not see so well, but I hear everything. Lovely band.', 'none', ['glasses', 'bigeyes'], 0.6, 'none'), critter('deirdre', 'Deirdre Mole', E, 0x4a4a5a, 'Please speak up! No, not that loud!', 'none', ['glasses', 'scarf'], 0.6, 'none'),
  critter('oldladypossum', 'Old Lady Possum', E, 0xd8d8c8, 'That fence has stood forty years. Emmet mended it in forty minutes.', 'round', ['bonnet', 'apron', 'glasses'], 0.9, 'long'), critter('mrsmink', 'Mrs. Mink', E, 0x4a3a2a, 'My dress is perfect. My dress will always be perfect. Do not splash me.', 'round', ['fancyhat', 'pearls'], 0.9, 'long'),
  { id: 'samturtle', name: 'Sam Turtle', show: E, kind: 'animal', body: 0x5a8a4a, accent: 0xc8b078, scale: 0.8, ears: 'none', snout: false, tail: 'none', feat: ['widemouth', 'bigeyes', 'hat'], line: 'Stairs are built to be climbed. Slowly. Very slowly. Thank you for fixing them.' },
  critter('georgerabbit', 'George Rabbit', E, 0xf0e8d8, 'One two, cha-cha-cha! A rabbit can always dance.', 'long', ['tophat', 'bowtie'], 0.8), critter('melissarabbit', 'Melissa Rabbit', E, 0xf4e8e0, 'We danced in a trunk once. It did not go well, but the cheering did.', 'long', ['bow', 'lashes'], 0.8),
  critter('jamesbadger', 'James Badger', E, 0x5a5a5a, 'I have a talent. It is not a loud talent, but it is a talent.', 'round', ['stripes', 'tophat'], 0.9, 'puff'),
  // Muppet Christmas Carol
  person('clara', 'Clara', C, 0xd8a0b8, 'Fred is a good husband and an even better cook. Please stay for dinner.', { scale: 1, hair: 0x6b3a1a, feat: ['dress', 'bun'] }),
  person('belle', 'Belle', C, 0x8a6a9a, 'We were young. He was warm. Then there was a lot of counting.', { scale: 1, hair: 0x6b4a2b, feat: ['dress', 'bun'] }),
  person('youngscrooge', 'Young Scrooge', C, 0x4a5a6a, 'One day I will have a shop of my own. Then I will have time to be happy. Later.', { scale: 0.8, hair: 0x6b4a2b, feat: ['scarf'] }),
  { id: 'peter', name: 'Peter Cratchit', show: C, kind: 'animal', body: 0x4aa83a, accent: 0xffffff, scale: 0.6, ears: 'none', snout: false, tail: 'none', feat: ['frogeyes', 'collar', 'widemouth'], line: 'I will have my first proper job soon. Father says collars are important.' },
  { id: 'belinda', name: 'Belinda Cratchit', show: C, kind: 'animal', body: 0xf0a8b8, accent: 0xffffff, scale: 0.5, ears: 'point', snout: true, tail: 'none', feat: ['bonnet', 'lashes'], line: 'Betina and I finish each other\'s sentences. Betina and I finish each other\'s—' },
  { id: 'betina', name: 'Betina Cratchit', show: C, kind: 'animal', body: 0xf0a8b8, accent: 0xffffff, scale: 0.5, ears: 'point', snout: true, tail: 'none', feat: ['bonnet', 'lashes'], line: '—dinners. Yes. Exactly that.' },
  critter('mafozziwig', 'Ma Fozziwig', C, 0xb07a3a, 'Waka waka! Come and dance. Feet first, then the rest of you.', 'round', ['bonnet', 'apron'], 0.9, 'none'),
  { id: 'headmaster', name: 'Headmaster Eagle', show: C, kind: 'animal', body: 0x2a3a6a, accent: 0xf4f4f4, scale: 1.1, ears: 'none', snout: false, tail: 'none', fur: true, feat: ['beak', 'bigeyes', 'bowtie', 'sash'], line: 'Education is serious business. So is patriotism. So is lunch. Sit up straight.' },
  person('bunsen', 'Dr. Bunsen Honeydew', C, 0xffffff, 'Our collection is for the poor. Its results are, so far, inconclusive.', { scale: 0.95, hair: 0xf2a03a, feat: ['glasses', 'bignose'] }),
  { id: 'beaker', name: 'Beaker', show: C, kind: 'animal', body: 0xe8a898, accent: 0xff6a3a, scale: 0.85, ears: 'none', snout: false, tail: 'none', feat: ['bigeyes', 'shaggy', 'widemouth'], line: 'Meep! Meep meep meep. (He means: please do not experiment on me.)' },
  critter('floyd', 'Floyd Pepper', C, 0x6a8a3a, 'Hey man, we play at the party. You are on the list.', 'none', ['hat', 'moustache', 'bass'], 0.9, 'none'),
  critter('janice', 'Janice', C, 0xf2c14e, 'Oh wow, far out. Everything is so, like, sparkly.', 'none', ['lashes', 'bigeyes', 'guitar'], 0.9, 'none'),
  critter('zoot', 'Zoot', C, 0x5a6a9a, 'Mmm. (He plays a saxophone note and nods.)', 'none', ['sunglasses', 'trumpet'], 0.9, 'none'),
  critter('lips', 'Lips', C, 0xe8b080, 'Toot toot! The trumpet is my voice and my voice is loud.', 'none', ['trumpet', 'bigeyes'], 0.9, 'none'),
  critter('lew', 'Lew Zealand', C, 0xd8a050, 'Watch this! Boomerang fish! It always comes back. Well, sometimes.', 'none', ['fish', 'moustache'], 0.85, 'none'),
  critter('pops', 'Pops', C, 0xc8c8c8, 'Back in my day, we had snow. Same as now, honestly.', 'none', ['glasses', 'moustache'], 0.85, 'none'),
  { id: 'rowlf', name: 'Rowlf the Dog', show: C, kind: 'animal', body: 0x8a6a4a, accent: 0x4a3a2a, scale: 1, ears: 'none', snout: true, tail: 'none', fur: true, feat: ['floppy', 'bignose', 'bowtie'], line: 'Pull up a stool. I play piano, I give advice, and I charge nothing for either.' },
  critter('hogthrob', 'Link Hogthrob', C, 0xf0b0b0, 'A dashing pig in a topcoat. You may kiss my hoof. Not that one.', 'point', ['hat', 'moustache', 'topcoat'], 0.95, 'none'),
  person('georgejanitor', 'George the Janitor', C, 0x5a6a8a, 'I sweep. I mop. Occasionally I am in the plot.', { scale: 1.1, hair: 0x888888, feat: ['moustache', 'cap'] }),
  critter('bookrat1', 'Bookkeeper Rat', C, 0x7a6a5a, 'Squeak. The ledger balances. Mostly in the favour of the cheese.', 'round', ['glasses', 'collar'], 0.4, 'long'), critter('bookrat2', 'Clerk Rat', C, 0x8a7a6a, 'Scritch. Scritch. Seven mice, three crumbs, one very long shift.', 'round', ['scarf', 'cap'], 0.4, 'long'),
  critter('mousefather', 'Father Mouse', C, 0xa0a0a0, 'Please, sir, a little cheese, a little warmth? We are small and cold.', 'round', ['hat', 'scarf'], 0.4, 'long'), critter('mousemother', 'Mother Mouse', C, 0xb0a8a8, 'We make do. Hold the baby, will you? Mind the tail.', 'round', ['bonnet', 'apron'], 0.4, 'long'), critter('mousedaughter', 'Daughter Mouse', C, 0xc0b8b8, 'Is that a Christmas pudding? Is it real? May I smell it?', 'round', ['bow', 'bigeyes'], 0.3, 'long'),
  person('oldjoe', 'Old Joe', C, 0x6a5a3a, 'Everything has a price. Even a bed curtain. Even a... you do not want to know.', { scale: 0.95, hair: 0x888888, feat: ['hat', 'moustache'] }),
  critter('mrsdilber', 'Mrs. Dilber', C, 0x8a6a8a, 'Waste not, want not. Pass the bundle.', 'round', ['bonnet', 'apron'], 0.9, 'none'),
  person('undertaker', 'The Undertaker', C, 0x1a1a1a, 'Business is slow. Humbug is good for business. ...Sorry.', { scale: 1.1, hair: 0x222222, feat: ['tophat', 'scowl'] }),
  person('laundress', 'The Laundress', C, 0x7a8aa0, 'Every sheet comes clean eventually. Even yours, Mr. Scrooge.', { scale: 1, hair: 0x6b3a1a, feat: ['apron', 'bun'] }),
  { id: 'inkspot', name: 'Inkspot', show: C, kind: 'object', obj: 'egg', body: 0x222233, accent: 0xff9a3a, line: 'I am a talking vegetable. Or an inkspot. Nobody asked, so I never specified.' },
  { id: 'carrotsing', name: 'Singing Carrot', show: C, kind: 'object', obj: 'egg', body: 0xff8a2a, accent: 0x2b7a3b, line: 'It feels like Christmas! Everything feels like Christmas if you sing it loudly enough.' },
  { id: 'wander', name: 'Wander McMooch', show: C, kind: 'animal', body: 0xd8683a, accent: 0xf4f4f4, scale: 0.55, ears: 'none', snout: true, tail: 'puff', fur: true, feat: ['shaggy', 'bigeyes', 'scarf'], line: 'Mooch, mooch, mooch. I go where the music goes, and the music goes everywhere.' },
  { id: 'brool', name: 'Brool', show: C, kind: 'animal', body: 0x8a5a9a, accent: 0xf4f4f4, scale: 0.9, ears: 'none', snout: true, tail: 'none', fur: true, feat: ['shaggy', 'bigeyes', 'widemouth'], line: 'Rooooar? No, no, just kidding. Hello. Nice scarf.' },
  { id: 'penguinlondon', name: 'London Penguin', show: C, kind: 'animal', body: 0x222a3a, accent: 0xffffff, scale: 0.6, ears: 'none', snout: false, tail: 'none', feat: ['beak', 'bigeyes', 'scarf'], line: 'Do not ask why there are penguins in London. It has been a strange year.' },
  { id: 'pig', name: 'London Pig', show: C, kind: 'animal', body: 0xf0b0b0, accent: 0xe89898, scale: 0.7, ears: 'point', snout: true, tail: 'puff', feat: ['scarf', 'bigeyes'], line: 'Oink! That is hello, goodbye, and pass the cake.' },
  // A Christmas Story
  person('auntclara', 'Aunt Clara', X, 0xf0a8c0, 'You never see me, but the pink bunny pajamas are from me, with love.', { scale: 1.05, hair: 0xd8d8d8, feat: ['dress', 'bun', 'glasses'] }),
  person('adultralphie', 'Adult Ralphie (the narrator)', X, 0x6a6a6a, 'I remember it like it was yesterday. Mostly I remember the snow, the lamp and the BB gun.', { scale: 1.1, hair: 0x6b4a2b, feat: ['glasses', 'robe'] }),
  person('kidgoggles', 'Kid with Goggles', X, 0x4a6a8a, 'I like The Wizard of Oz. Can I tell you about it? I will keep it short.', { scale: 0.7, hair: 0x4a3a2a, feat: ['glasses', 'earflaps'] }),
  person('headelfstore', 'Head Elf (Store)', X, 0x2b7a3b, 'No cutting! No shoving! Santa is a very busy man and you are a very small child.', { scale: 0.85, hair: 0x3a2a1a, pants: 0xc8102e, feat: ['elfears', 'elfhat', 'clipboard'] }),
  person('freightman', 'Freight Man', X, 0x6a5a4a, 'Signature here. Fragile. It says so on the crate. In very large letters.', { scale: 1.15, hair: 0x2a1a0a, feat: ['flatcap', 'moustache'] }),
  person('restaurantowner', 'Restaurant Owner', X, 0xc8102e, 'Welcome, welcome! We have a special tonight. It is the same special as every night.', { scale: 1, hair: 0x2a1a0a, skin: 0xe8c898, feat: ['apron'] }),
  person('waiter', 'Singing Waiter', X, 0xf4f4f4, 'Fa ra ra ra! We sing it our way, and our way is lovely.', { scale: 0.95, hair: 0x2a1a0a, skin: 0xe8c898, feat: ['apron'] }),
  person('wickedwitch', 'The Wicked Witch (daydream)', X, 0x1a1a1a, 'I\'ll get you, my pretty! ...and your theme paper, too. C-plus.', { scale: 1.1, skin: 0x7ab870, hair: 0x111111, feat: ['hood', 'bignose', 'scowl'] }),
  person('flashgordon', 'Flash Gordon (daydream)', X, 0x3a6fe0, 'Flash! Ah-ah! He saved every one of us. Mostly from boredom.', { scale: 1.2, hair: 0xf2c14e, feat: ['cape', 'belt'] }),
  person('ming', 'Ming the Merciless (daydream)', X, 0x8a1a1a, 'I am Ming! I rule the galaxy, or at least this snowbank.', { scale: 1.3, skin: 0xd8c898, hair: 0x111111, feat: ['moustache', 'cape', 'scowl'] }),
  { id: 'bumpus2', name: "Bumpus's Other Hound", show: X, kind: 'quad', body: 0x3a2a1a, accent: 0xe8d0a8, scale: 0.9, tail: 'long', feat: ['floppyears', 'smallhooves'], line: 'Woof. Roughly: someone has left a turkey unattended.' },
  { id: 'bumpus3', name: "Bumpus's Third Hound", show: X, kind: 'quad', body: 0xa08060, accent: 0xe8d0a8, scale: 0.8, tail: 'long', feat: ['floppyears', 'smallhooves'], line: 'Woof woof. Roughly: there are many of us and we are very organised.' },
  critter('plushbunny1', 'Plush Bunny', T, 0xf4e8e8, 'We are the background bunnies. We have no lines, but we have excellent ears.', 'long', ['bigeyes', 'bow'], 0.5),
  critter('plushbunny2', 'Plush Bunny (Blue)', T, 0xb8d0f0, 'Hop, hop. Somebody has to hold the shelf up.', 'long', ['bigeyes', 'bowtie'], 0.5),
  person('ragdoll', 'Rag Doll', T, 0xe8a0a0, 'Stitched with love and a little bit of string.', { scale: 0.65, hair: 0xd8483a, feat: ['pigtails', 'dress', 'stitches'] }),
  person('porcelaindoll', 'Porcelain Doll', T, 0xa8c8f0, 'Do be careful. I chip if you so much as look at me firmly.', { scale: 0.65, skin: 0xfff0e8, hair: 0x3a2a1a, feat: ['dress', 'bow'] }),
  person('jacobmarley', 'Jacob Marley', C, 0xb8b8c8, 'Mind the chains, mind the ledger, and mind my brother. He has the better jokes.', { scale: 1.1, skin: 0xd0d8e0, hair: 0xe8e8f0, feat: ['chains', 'ghostly', 'glasses'] }),
  person('robertmarley', 'Robert Marley', C, 0xa8a8b8, 'Jacob forgets that I was a partner too. Waldorf-ishly speaking.', { scale: 1.1, skin: 0xd0d8e0, hair: 0xe8e8f0, feat: ['chains', 'ghostly', 'moustache'] }),
  critter('squirrel2', 'Squirrel Chorus', E, 0xb0653a, 'We sing together, a little late, and extremely fluffy.', 'point', ['fluffytail', 'bigeyes'], 0.4),
  person('waiter2', 'Singing Waiter (Tall)', X, 0xf4f4f4, 'Fa ra ra ra! Carolling is better on a full stomach.', { scale: 1.05, hair: 0x2a1a0a, skin: 0xe8c898, feat: ['apron', 'moustache'] }),
  person('waiter3', 'Singing Waiter (Small)', X, 0xf4f4f4, 'Ra ra ra! I sing the high part. It is the only part I know.', { scale: 0.8, hair: 0x2a1a0a, skin: 0xe8c898, feat: ['apron'] }),
];
CAST.push(...CAST2);

// ---------- procedural model builders ----------
let DET = 3; let curLid = 0xf3c9a3; let curBlink: THREE.Object3D[] = [];
const KS = [0.6, 0.8, 1, 1.4, 1.8, 2.2, 2.6]; const K = () => KS[Math.max(0, Math.min(6, DET))];
let feltTex: THREE.CanvasTexture | null = null;
function felt() { if (feltTex || typeof document === 'undefined') return feltTex; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d')!; const im = x.createImageData(128, 128); for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (Math.random() - 0.5) * 120; const w = 128 + Math.sin(i * 0.013) * 30; const g = Math.max(0, Math.min(255, (v + w) / 2)); im.data[i] = im.data[i + 1] = im.data[i + 2] = g; im.data[i + 3] = 255; } x.putImageData(im, 0, 0); feltTex = new THREE.CanvasTexture(c); feltTex.wrapS = feltTex.wrapT = THREE.RepeatWrapping; feltTex.repeat.set(3, 3); return feltTex; }
const mat = (c: number, r = 0.95, m = 0) => { const mm = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }); if (DET >= 3 && r >= 0.7 && m === 0) { const t = felt(); if (t) { mm.bumpMap = t; mm.bumpScale = DET >= 5 ? 1.4 : 0.8; } } return mm; };
const glow = (c: number) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6, roughness: 0.3 });
function add(p: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, pos: [number, number, number] = [0, 0, 0], sc: [number, number, number] = [1, 1, 1], rot: [number, number, number] = [0, 0, 0]) { const o = new THREE.Mesh(geo, m); o.position.set(...pos); o.scale.set(...sc); o.rotation.set(...rot); o.castShadow = true; p.add(o); return o; }
const sph = (r: number, w = 14, h = 10) => new THREE.SphereGeometry(r, Math.round(w * K()), Math.round(h * K())), cap = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, Math.round(4 * K()), Math.round(10 * K())), cone = (r: number, h: number, s = 10) => new THREE.ConeGeometry(r, h, Math.max(3, Math.round(s * K()))), box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d), cyl = (a: number, b: number, h: number, s = 12) => new THREE.CylinderGeometry(a, b, h, Math.max(5, Math.round(s * K()))), tor = (r: number, t: number) => new THREE.TorusGeometry(r, t, Math.round(8 * K()), Math.round(18 * K()));
const white = mat(0xffffff, 0.3), black = mat(0x111111, 0.2);
function fuzz(p: THREE.Object3D, color: number, r: number, n: number, seed: number, cy = 0) { n = Math.round(n * (DET >= 5 ? 3 : DET >= 3 ? 1.8 : DET >= 2 ? 1 : 0.4)); const im = new THREE.InstancedMesh(cone(0.028, 0.085, 4), mat(color), n); const o = new THREE.Object3D(); let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < n; i++) { const a = rnd() * 6.283, b = Math.acos(2 * rnd() - 1); o.position.set(Math.sin(b) * Math.cos(a) * r * 0.97, Math.cos(b) * r * 1.19, Math.sin(b) * Math.sin(a) * r * 0.94); o.lookAt(o.position.clone().multiplyScalar(2)); o.position.y += cy; o.rotateX(Math.PI / 2); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } p.add(im); }
function eyes(head: THREE.Object3D, y: number, z: number, sp: number, r: number, color = 0xffffff, pupil = 0x111111) {
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(sp * s, y, z); head.add(g); curBlink.push(g);
    add(g, sph(r), mat(color, 0.2));
    if (DET >= 2 && color === 0xffffff) { add(g, sph(r * 0.74), mat(0x6a4a2a, 0.25), [0, 0, r * 0.3]); add(g, tor(r * 0.5, r * 0.04), mat(0x2a1a0a, 0.3), [0, 0, r * 0.95]); }
    add(g, sph(r * 0.45), mat(pupil, 0.2), [0, 0, r * (DET >= 2 ? 0.92 : 0.7)]);
    add(g, sph(r * 0.18), white, [-r * 0.15, r * 0.2, r * 1.1]);
    if (DET >= 3) { add(g, sph(r * 0.09), white, [r * 0.2, -r * 0.2, r * 1.05]); }
    if (DET >= 2) { add(g, new THREE.SphereGeometry(r * 1.07, Math.round(14 * K()), Math.round(8 * K()), 0, Math.PI * 2, 0, Math.PI / 2.3), mat(curLid, 0.8), [0, 0, 0], [1, 1, 1], [0.5, 0, 0]); if (DET >= 3) add(g, cap(r * 0.09, r * 1.5), mat(0x2a1a0a, 0.9), [0, r * 1.15, r * 0.35], [1, 1, 1], [0, 0, Math.PI / 2 - 0.1 * s]); }
  }
}
interface Legs { p: THREE.Object3D; s: number }
type Ud = { legs: Legs[]; arms: Legs[]; rig: THREE.Group; tail?: THREE.Object3D; nose?: THREE.Mesh };

function accessories(sp: CastSpec, head: THREE.Object3D, body: THREE.Object3D, hy: number, hr: number) {
  const f = new Set(sp.feat ?? []); const acc = sp.accent ?? 0xffffff;
  if (f.has('antlers') || f.has('antlernubs')) for (const s of [-1, 1]) { const m = mat(0xd9c49a, 0.8); const h = f.has('antlernubs') ? 0.2 : 0.55; add(head, cyl(0.05, 0.08, h, 6), m, [0.2 * s, hy + hr * 0.9 + h / 2, 0], [1, 1, 1], [0, 0, -0.35 * s]); if (!f.has('antlernubs')) for (let i = 0; i < 3; i++) add(head, cyl(0.03, 0.05, 0.28, 6), m, [(0.35 + i * 0.1) * s, hy + hr + 0.15 + i * 0.16, 0], [1, 1, 1], [0, 0, -0.9 * s]); }
  if (f.has('glownose')) { add(head, sph(0.15, 16, 12), glow(0xff2a2a), [0, hy - 0.06, hr + 0.3]); const l = new THREE.PointLight(0xff3030, 6, 9); l.position.set(0, hy - 0.06, hr + 0.5); head.add(l); }
  if (f.has('beard')) add(head, sph(hr * 0.75), mat(sp.hair ?? 0xffffff), [0, hy - hr * 0.75, hr * 0.35], [1.25, 1.5, 0.95]);
  if (f.has('santahat')) { add(head, cone(hr * 0.9, hr * 1.5), mat(0xc8102e), [0, hy + hr * 1.2, -0.05], [1, 1, 1], [-0.3, 0, 0]); add(head, tor(hr * 0.85, 0.12), mat(0xffffff), [0, hy + hr * 0.55, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); add(head, sph(0.14), white, [0, hy + hr * 1.9, -0.4]); }
  if (f.has('elfhat')) add(head, cone(hr * 0.9, hr * 1.4), mat(0xc8102e), [0, hy + hr * 1.3, -0.02]);
  if (f.has('elfears')) for (const s of [-1, 1]) add(head, cone(0.11, 0.5, 6), mat(sp.skin ?? 0xf3c9a3), [hr * 0.95 * s, hy, 0], [1, 1, 0.5], [0, 0, -Math.PI / 2 * s]);
  if (f.has('furhat')) add(head, cyl(hr * 0.9, hr * 1.05, hr * 0.9, 12), mat(0x6b4a2b), [0, hy + hr * 0.75, 0]);
  if (f.has('tophat')) { add(head, cyl(hr * 0.7, hr * 0.7, hr * 1.1, 14), black, [0, hy + hr * 1.4, 0]); add(head, cyl(hr * 1.1, hr * 1.1, 0.05, 16), black, [0, hy + hr * 0.9, 0]); }
  if (f.has('chefhat')) add(head, cyl(hr * 0.75, hr * 0.6, hr * 1.4, 14), white, [0, hy + hr * 1.2, 0]);
  if (f.has('glasses') || f.has('sunglasses')) for (const s of [-1, 1]) add(head, tor(hr * 0.28, 0.025), f.has('sunglasses') ? black : mat(0x222222, 0.3, 0.6), [hr * 0.38 * s, hy + hr * 0.1, hr * 0.92]);
  if (f.has('bowtie')) for (const s of [-1, 1]) add(body, cone(0.14, 0.3, 4), mat(acc === 0xffffff ? 0xc8102e : acc), [0.15 * s, hy - hr - 0.1, 0.35], [1, 1, 1], [0, 0, Math.PI / 2 * s]);
  if (f.has('scarf')) add(body, tor(0.42, 0.11), mat(0xc8102e), [0, hy - hr * 0.95, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  if (f.has('moustache')) for (const s of [-1, 1]) add(head, cap(0.06, 0.28), mat(sp.hair ?? 0x333333), [0.16 * s, hy - hr * 0.35, hr * 0.92], [1, 1, 1], [0, 0, Math.PI / 2 + 0.2 * s]);
  if (f.has('bignose')) add(head, sph(0.18), mat(0xe8908a), [0, hy - 0.05, hr + 0.05]);
  if (f.has('clownnose')) add(head, sph(0.16), mat(0xff2a2a), [0, hy - 0.05, hr + 0.05]);
  if (f.has('hornnose')) add(head, cone(0.15, 0.7, 8), mat(0x8aa8e8), [0, hy - 0.1, hr + 0.35], [1, 1, 1], [Math.PI / 2, 0, 0]);
  if (f.has('crown')) add(head, cone(0.25, 0.35, 5), mat(0xffd35a, 0.3, 0.8), [0, hy + hr + 0.15, 0]);
  if (f.has('wings')) for (const s of [-1, 1]) add(body, box(0.05, 0.9, 1.2), mat(sp.accent ?? 0xffffff, 0.7), [0.5 * s, 0.9, -0.2], [1, 1, 1], [0.3, 0, 0.8 * s]);
  if (f.has('mane')) add(head, sph(hr * 1.15, 12, 8), mat(sp.accent ?? 0x6b4a2b), [0, hy, -0.15], [1.1, 1.1, 0.9]);
  if (f.has('cape')) add(body, box(0.9, 1.2, 0.05), mat(sp.accent ?? 0xc8102e), [0, 0.1, -0.5], [1, 1, 1], [0.2, 0, 0]);
  if (f.has('coonskin')) { add(head, sph(hr * 0.95, 12, 8), mat(0x5a4a3a), [0, hy + hr * 0.45, -0.02], [1, 0.7, 1]); add(head, cap(0.1, 0.5), mat(0x5a4a3a), [0, hy + hr * 0.4, -hr * 1.1], [1, 1, 1], [0.6, 0, 0]); }
  if (f.has('earflaps')) { add(head, sph(hr * 0.95, 12, 8), mat(0x8a5a3a), [0, hy + hr * 0.4, 0], [1, 0.7, 1]); for (const s of [-1, 1]) add(head, box(0.2, 0.35, 0.15), mat(0x8a5a3a), [hr * 0.95 * s, hy - 0.05, 0]); }
  if (f.has('hood')) add(head, cone(hr * 1.3, hr * 2.6, 10), mat(sp.body, 0.9), [0, hy + 0.1, -0.1]);
  if (f.has('bun')) add(head, sph(0.22), mat(sp.hair ?? 0xd8d8d8), [0, hy + hr * 0.9, -hr * 0.6]);
  if (f.has('pigtails')) for (const s of [-1, 1]) add(head, sph(0.2), mat(sp.hair ?? 0x6b4a2b), [hr * 1.0 * s, hy - 0.1, 0]);
  if (f.has('bigears') || sp.ears === 'round') for (const s of [-1, 1]) add(head, sph(hr * (f.has('bigears') ? 0.6 : 0.32), 10, 8), mat(sp.body), [hr * 0.75 * s, hy + hr * 0.8, -0.05], [1, 1, 0.5]);
  if (sp.ears === 'long') for (const s of [-1, 1]) add(head, cap(0.12, 0.7), mat(sp.body), [0.2 * s, hy + hr + 0.4, 0], [1, 1, 0.5], [0, 0, -0.2 * s]);
  if (sp.ears === 'point') for (const s of [-1, 1]) add(head, cone(0.18, 0.4, 6), mat(sp.body), [0.3 * s, hy + hr * 0.9, 0]);
  if (f.has('hat') || f.has('flatcap') || f.has('cap')) { add(head, cyl(hr * 0.75, hr * 0.85, hr * 0.5, 12), mat(0x4a3a2a), [0, hy + hr * 0.85, 0]); add(head, cyl(hr * 1.1, hr * 1.1, 0.04, 14), mat(0x4a3a2a), [0, hy + hr * 0.62, 0.03]); }
  if (f.has('bonnet') || f.has('fancyhat')) { add(head, sph(hr * 0.9, 12, 8), mat(f.has('fancyhat') ? 0x8a3a6a : 0xe8d8c0), [0, hy + hr * 0.5, -0.04], [1.05, 0.7, 1.05]); add(head, sph(0.1), mat(0xc8102e), [0.25, hy + hr * 0.85, 0.1]); }
  if (f.has('sash')) add(body, box(0.15, 1.1, 0.04), mat(0xc8102e), [0, 1.0, 0.5], [1, 1, 1], [0, 0, 0.7]);
  if (f.has('pearls')) add(body, tor(0.4, 0.04), white, [0, hy - hr * 0.95, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  if (f.has('beak')) add(head, cone(0.16, 0.4, 6), mat(0xffa030), [0, hy - hr * 0.3, hr + 0.15], [1, 0.8, 1], [Math.PI / 2, 0, 0]);
  if (f.has('floppy')) for (const s of [-1, 1]) add(head, cap(0.12, 0.5), mat(sp.accent ?? 0x4a3a2a), [hr * 0.95 * s, hy - 0.1, 0], [1, 1, 0.5]);
  if (f.has('frogeyes')) for (const s of [-1, 1]) { add(head, sph(0.22), mat(sp.body), [0.22 * s, hy + hr * 0.85, hr * 0.5]); add(head, sph(0.14), white, [0.22 * s, hy + hr * 0.9, hr * 0.5 + 0.12]); add(head, sph(0.07), black, [0.22 * s, hy + hr * 0.9, hr * 0.5 + 0.23]); }
  if (f.has('widemouth')) add(head, tor(0.28, 0.025), black, [0, hy - 0.15, hr * 0.75], [1, 0.5, 1], [0, 0, Math.PI]);
  if (f.has('quills')) for (let i = 0; i < 24; i++) add(body, cone(0.03, 0.55, 4), mat(0x2a2218), [Math.sin(i * 1.7) * 0.4, 0.6 + (i % 5) * 0.12, -0.45 - (i % 3) * 0.05], [1, 1, 1], [-1.2, 0, Math.sin(i) * 0.5]);
  if (f.has('buckteeth')) add(head, box(0.12, 0.14, 0.04), white, [0, hy - hr * 0.55, hr * 0.9]);
  if (f.has('stitches')) add(body, tor(0.52, 0.015), mat(0x2a2a2a), [0, 0.98, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  if (f.has('stripes')) for (let i = -2; i <= 2; i++) { const rr = 0.57 * Math.sqrt(Math.max(0.1, 1 - Math.pow(i * 0.2 / 0.66, 2))) + 0.01; add(body, cyl(rr, rr, 0.06, 18), black, [0, 1.0 + i * 0.2, 0]); }
  if (f.has('shaggy') || sp.fur) fuzz(body, sp.body, 0.55, 90, sp.id.length * 977 + 13, sp.kind === 'animal' ? 0.95 : sp.kind === 'human' ? 1.2 : 1.1);
  if (f.has('yelloweyes')) for (const s of [-1, 1]) add(head, sph(0.1), mat(0xffd800, 0.3), [0.2 * s, hy + 0.05, hr * 0.85]);
}
function humanoid(sp: CastSpec, ud: Ud) {
  const root = ud.rig; const w = sp.big ? 1.3 : 1; const f = new Set(sp.feat ?? []);
  add(root, cap(0.42 * w, 0.55), mat(sp.body), [0, 1.2, 0]);
  if (f.has('dress') || f.has('apron') || f.has('robe') || f.has('ghostly') || f.has('floaty') || f.has('hood')) add(root, cone(0.65 * w, 1.1, 14), mat(sp.body), [0, 0.6, 0], [1, 1, 1]);
  const head = new THREE.Group(); head.position.set(0, 0, 0); root.add(head); const hr = 0.38;
  add(head, sph(hr, 18, 14), mat(sp.skin ?? 0xf6d3b8, 0.7), [0, 2.0, 0]); add(head, sph(0.07), mat(0xe39a8a), [0, 1.93, hr]);
  eyes(head, 2.05, hr * 0.8, 0.14, 0.07); if (!f.has('sadeyes')) add(head, tor(0.1, 0.012), black, [0, 1.84, hr * 0.85], [1, 0.5, 1], [0, 0, Math.PI]);
  if (sp.hair !== undefined && !f.has('hood')) add(head, sph(hr * 1.04, 14, 10), mat(sp.hair, 0.9), [0, 2.08, -0.05], [1, 0.85, 1]);
  const pm = mat(sp.pants ?? 0x333333);
  for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(0.2 * s * w, 0.85, 0); root.add(hip); add(hip, cap(0.15 * w, 0.5), pm, [0, -0.35, 0]); add(hip, box(0.22, 0.12, 0.34), mat(0x2a1a0a), [0, -0.78, 0.07]); ud.legs.push({ p: hip, s }); const sh = new THREE.Group(); sh.position.set(0.55 * s * w, 1.55, 0); root.add(sh); add(sh, cap(0.11 * w, 0.5), mat(sp.body), [0, -0.3, 0]); add(sh, sph(0.12), mat(sp.skin ?? 0xf6d3b8), [0, -0.68, 0]); ud.arms.push({ p: sh, s }); }
  if (f.has('belt')) add(root, tor(0.45 * w, 0.06), black, [0, 1.0, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  if (f.has('cone')) add(head, cone(0.25, 0.6, 8), mat(0xff5a3a), [0, 2.55, 0]);
  if (f.has('ruff')) add(root, tor(0.4, 0.14), white, [0, 1.65, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  if (f.has('pickaxe')) { const a = ud.arms[1].p; add(a, cyl(0.03, 0.03, 1.4, 6), mat(0x6b4a2b), [0.05, -0.4, 0.3]); add(a, box(0.8, 0.07, 0.07), mat(0x8a8a9a, 0.4, 0.8), [0.05, 0.3, 0.3]); }
  if (f.has('clipboard')) add(ud.arms[1].p, box(0.3, 0.4, 0.03), mat(0xd8c8a0), [0, -0.6, 0.15]);
  if (f.has('lamp')) { const a = ud.arms[1].p; add(a, cyl(0.05, 0.05, 0.9, 8), mat(0xffd35a), [0, -0.9, 0.2]); add(a, cyl(0.22, 0.32, 0.4, 10), mat(0xffd8a0, 0.5), [0, -0.3, 0.2]); }
  if (f.has('lantern')) add(ud.arms[1].p, cyl(0.1, 0.12, 0.3, 8), glow(0xffd35a), [0, -0.8, 0.1]);
  if (f.has('tree')) add(ud.arms[1].p, cone(0.5, 1.6, 8), mat(0x2b6a3b), [0, -0.2, 0.3]);
  if (f.has('chains')) add(root, tor(0.5, 0.05), mat(0x777777, 0.4, 0.9), [0, 1.0, 0], [1, 1, 1], [Math.PI / 2, 0.3, 0]);
  if (f.has('ghostly') || f.has('glow') || f.has('floaty')) { root.traverse(o => { const m = o as THREE.Mesh; if (m.material) { const mm = (m.material as THREE.MeshStandardMaterial).clone(); mm.transparent = true; mm.opacity = f.has('glow') ? 0.8 : 0.65; mm.emissive = new THREE.Color(f.has('glow') ? 0x99bbff : 0x445566); mm.emissiveIntensity = 0.5; m.material = mm; } }); ud.legs.length = 0; }
  accessories(sp, head, root, 2.0, hr);
}
function quadruped(sp: CastSpec, ud: Ud) {
  const root = ud.rig; const body = add(root, cap(0.45, 0.9), mat(sp.body), [0, 1.1, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  const neck = new THREE.Group(); neck.position.set(0, 1.35, 0.7); neck.rotation.x = -0.5; root.add(neck); add(neck, cap(0.22, 0.4), mat(sp.body), [0, 0.2, 0]);
  const head = new THREE.Group(); head.position.set(0, 0.45, 0.15); neck.add(head); const hr = 0.3; add(head, sph(hr), mat(sp.body), [0, 0, 0]); add(head, cap(0.16, 0.25), mat(sp.body), [0, -0.1, 0.3], [1, 1, 1], [Math.PI / 2, 0, 0]);
  eyes(head, 0.08, 0.22, 0.17, 0.07); add(head, sph(0.09), black, [0, -0.07, 0.55]);
  for (const s of [-1, 1]) add(head, cone(0.1, 0.32, 6), mat(sp.body), [0.2 * s, 0.25, -0.08], [1, 1, 0.5], [0, 0, -0.5 * s]);
  const f = new Set(sp.feat ?? []);
  if (f.has('whitepatch')) add(root, sph(0.3), white, [0, 1.1, -0.95], [1, 1, 0.6]);
  if (sp.tail === 'puff') add(root, sph(0.18), mat(sp.accent ?? 0xffffff), [0, 1.35, -1.05]); else if (sp.tail === 'long') add(root, cap(0.07, 0.9), mat(sp.body), [0, 1.0, -1.35], [1, 1, 1], [1.1, 0, 0]);
  const hoof = mat(0x2a2218);
  for (const [x, z, s] of [[-0.28, 0.55, 1], [0.28, 0.55, -1], [-0.28, -0.55, -1], [0.28, -0.55, 1]] as number[][]) { const hip = new THREE.Group(); hip.position.set(x, 0.85, z); root.add(hip); add(hip, cap(0.1, 0.55), mat(sp.body), [0, -0.4, 0]); add(hip, cyl(0.11, 0.12, 0.14, 8), hoof, [0, -0.85, 0]); ud.legs.push({ p: hip, s }); }
  if (f.has('trunk')) add(head, cap(0.1, 0.6), mat(sp.body), [0, -0.3, 0.45], [1, 1, 1], [0.9, 0, 0]);
  if (f.has('spots')) for (let i = 0; i < 12; i++) add(body, sph(0.12, 8, 6), mat(sp.accent ?? 0xe8506a), [Math.sin(i * 2.3) * 0.42, Math.cos(i * 1.9) * 0.6, Math.sin(i * 1.3) * 0.4], [1, 1, 0.3]);
  if (f.has('floppyears')) for (const s of [-1, 1]) add(head, cap(0.1, 0.4), mat(0x4a3a2a), [0.3 * s, -0.1, -0.05], [1, 1, 0.5]);
  if (f.has('harness')) add(root, tor(0.5, 0.05), mat(0x6a2a1a), [0, 1.1, 0.2], [1, 1, 1], [0, 0, 0]);
  if (f.has('bow')) add(head, cone(0.12, 0.22, 4), mat(0xff4f78), [0.1, 0.34, 0.1], [1, 1, 1], [0, 0, Math.PI / 2]);
  if (f.has('lashes')) for (const s of [-1, 1]) add(head, cyl(0.01, 0.01, 0.12, 4), black, [0.17 * s, 0.17, 0.27], [1, 1, 1], [0, 0, 0.6 * s]);
  if (f.has('whistle')) add(head, cyl(0.03, 0.03, 0.18, 6), mat(0xc0c0c0, 0.3, 0.8), [0, -0.25, 0.55], [1, 1, 1], [Math.PI / 2, 0, 0]);
  if (f.has('spikes')) for (let i = 0; i < 6; i++) add(root, cone(0.07, 0.2, 4), mat(sp.accent ?? 0xffd35a), [0, 1.6, 0.6 - i * 0.28]);
  accessories(sp, head, root, 0, hr);
}
function animalBiped(sp: CastSpec, ud: Ud) {
  const root = ud.rig; const f = new Set(sp.feat ?? []);
  add(root, sph(0.55, 16, 12), mat(sp.body), [0, 0.95, 0], [1, 1.2, 0.95]);
  const pale = new THREE.Color(sp.body).lerp(new THREE.Color(0xffffff), 0.5).getHex();
  if (!f.has('stripes')) add(root, sph(0.4, 12, 10), mat(pale, 0.95), [0, 0.9, 0.3], [1, 1.1, 0.6]);
  const head = new THREE.Group(); root.add(head); const hr = 0.42; add(head, sph(hr, 18, 14), mat(sp.body), [0, 1.9, 0]);
  if (sp.snout) { add(head, sph(0.22), mat(pale), [0, 1.78, 0.34], [1, 0.85, 1]); add(head, sph(0.07), black, [0, 1.84, 0.54]); }
  eyes(head, 1.98, 0.3, 0.17, f.has('bigeyes') ? 0.12 : 0.085);
  if (!f.has('widemouth') && !f.has('frogeyes')) add(head, tor(0.08, 0.012), black, [0, 1.7, 0.5], [1, 0.5, 1], [0, 0, Math.PI]);
  if (f.has('whiskers')) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add(head, cyl(0.005, 0.005, 0.4, 3), white, [0.28 * s, 1.78 + i * 0.04, 0.45], [1, 1, 1], [0, 0, Math.PI / 2 + (i - 1) * 0.18 * s]);
  for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(0.25 * s, 0.5, 0); root.add(hip); add(hip, cap(0.15, 0.3), mat(sp.body), [0, -0.2, 0]); add(hip, sph(0.18), mat(sp.body), [0, -0.5, 0.06], [1, 0.6, 1.4]); ud.legs.push({ p: hip, s }); const sh = new THREE.Group(); sh.position.set(0.55 * s, 1.35, 0); root.add(sh); add(sh, cap(0.12, 0.45), mat(sp.body), [0, -0.3, 0]); add(sh, sph(0.14), mat(sp.accent ?? sp.body), [0, -0.65, 0]); ud.arms.push({ p: sh, s }); }
  if (sp.tail === 'puff') add(root, sph(0.2), mat(sp.accent ?? sp.body), [0, 0.6, -0.6]); else if (sp.tail === 'long') { const t = new THREE.Group(); t.position.set(0, 0.6, -0.5); root.add(t); add(t, cap(0.08, 0.9), mat(sp.body), [0, 0.3, -0.3], [1, 1, 1], [-1.0, 0, 0]); ud.tail = t; }
  if (f.has('overalls')) { add(root, cyl(0.56, 0.5, 0.7, 14), mat(0x3a5a9a), [0, 0.7, 0]); for (const s of [-1, 1]) add(root, box(0.08, 0.7, 0.05), mat(0x3a5a9a), [0.22 * s, 1.35, 0.4]); }
  if (f.has('dress') || f.has('apron')) add(root, cone(0.68, 1.0, 14), mat(f.has('apron') ? 0xf4f4f4 : 0x9a5a7a), [0, 0.55, 0]);
  if (f.has('jacket')) add(root, cyl(0.58, 0.55, 0.85, 14), mat(0x1a0a2a), [0, 1.0, 0]);
  if (f.has('collar')) add(root, tor(0.42, 0.06), white, [0, 1.55, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  if (f.has('washtub')) { add(ud.arms[0].p, cyl(0.4, 0.3, 0.35, 14), mat(0x9a9aa8, 0.4, 0.8), [0, -0.8, 0.35]); add(ud.arms[0].p, cyl(0.02, 0.02, 1.3, 6), mat(0x6b4a2b), [0, -0.2, 0.35]); }
  const prop = (kind: string) => { const a = ud.arms[1].p; if (kind === 'jug') add(a, cyl(0.18, 0.2, 0.45, 10), mat(0x8a5a2a), [0, -0.7, 0.2]); if (kind === 'washboard') add(a, box(0.3, 0.5, 0.04), mat(0x9a9aa8, 0.4, 0.8), [0, -0.7, 0.2]); if (kind === 'kazoo') add(a, cyl(0.04, 0.05, 0.4, 8), mat(0xc0c0c8, 0.3, 0.9), [0, -0.7, 0.2], [1, 1, 1], [Math.PI / 2, 0, 0]); if (kind === 'guitar') { add(a, sph(0.3), mat(0xc8553a), [0, -0.6, 0.2], [1, 1.2, 0.3]); add(a, cyl(0.03, 0.03, 0.7, 6), mat(0x3a2a1a), [0, -0.1, 0.2]); } if (kind === 'keytar') add(a, box(0.8, 0.12, 0.2), mat(0xe8e8e8), [0, -0.6, 0.2]); if (kind === 'bass') add(a, cyl(0.03, 0.03, 1.1, 6), mat(0x3a2a1a), [0, -0.1, 0.2]); if (kind === 'drumsticks') { add(a, cyl(0.02, 0.02, 0.6, 6), mat(0xd8c8a0), [0, -0.9, 0.15]); } if (kind === 'wand') add(a, cyl(0.02, 0.02, 0.6, 6), black, [0, -0.9, 0.15]); if (kind === 'quill') add(a, cone(0.03, 0.5, 4), white, [0, -0.9, 0.15]); if (kind === 'crutch') add(a, cyl(0.025, 0.025, 1.1, 6), mat(0x6b4a2b), [0, -0.5, 0.15]); if (kind === 'basket') add(a, cyl(0.25, 0.2, 0.25, 10), mat(0xb08a4a), [0, -0.75, 0.2]); if (kind === 'fish') add(a, sph(0.2), mat(0x7ab8d8), [0, -0.75, 0.2], [1.5, 0.7, 0.4]); if (kind === 'trumpet') add(a, cone(0.12, 0.5, 8), mat(0xd8b040, 0.3, 0.9), [0, -0.75, 0.2], [1, 1, 1], [Math.PI / 2, 0, 0]); if (kind === 'chicken') add(a, sph(0.18), mat(0xffd35a), [0, -0.75, 0.2], [1, 1.3, 1]); };
  for (const k of ['jug', 'washboard', 'kazoo', 'guitar', 'keytar', 'bass', 'drumsticks', 'wand', 'quill', 'crutch', 'basket', 'chicken', 'fish', 'trumpet']) if (f.has(k)) prop(k);
  if (f.has('drums')) add(root, cyl(0.4, 0.4, 0.35, 14), mat(0xc8102e), [0, 0.35, 0.55]);
  if (f.has('coil')) for (let i = 0; i < 4; i++) add(root, tor(0.45 - i * 0.06, 0.12), mat(sp.body), [0, 0.12 + i * 0.2, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
  if (f.has('flattail')) add(root, box(0.5, 0.06, 0.8), mat(0x3a2a1a), [0, 0.5, -0.8]);
  if (f.has('fluffytail')) add(root, sph(0.5, 12, 10), mat(sp.body), [0, 1.1, -0.65], [0.6, 1.2, 0.6]);
  accessories(sp, head, root, 1.9, hr);
}
function objectToy(sp: CastSpec, ud: Ud) {
  const r = ud.rig; const o = sp.obj ?? ''; const acc = mat(sp.accent ?? 0xffffff); const m = mat(sp.body, 0.5);
  const wheel = (x: number, y: number, z: number, rad = 0.3, sq = false) => { const g = new THREE.Group(); g.position.set(x, y, z); r.add(g); add(g, sq ? box(rad * 1.6, rad * 1.6, 0.14) : cyl(rad, rad, 0.14, 14), black, [0, 0, 0], [1, 1, 1], sq ? [0, 0, 0] : [0, 0, Math.PI / 2]); ud.legs.push({ p: g, s: 1 }); };
  const face = (y: number, z: number, sz = 0.14) => { const g = new THREE.Group(); r.add(g); eyes(g, y, z, sz, sz * 0.55); add(g, tor(sz * 0.7, 0.015), black, [0, y - sz * 1.3, z], [1, 0.5, 1], [0, 0, Math.PI]); };
  if (o === 'snowman') { add(r, sph(0.8, 18, 14), m, [0, 0.8, 0]); add(r, sph(0.6, 16, 12), m, [0, 1.8, 0]); const h = new THREE.Group(); r.add(h); add(h, sph(0.42, 16, 12), m, [0, 2.65, 0]); eyes(h, 2.72, 0.32, 0.14, 0.06, 0x111111, 0x000000); add(h, cone(0.07, 0.42, 6), mat(0xff7a1a), [0, 2.6, 0.5], [1, 1, 1], [Math.PI / 2, 0, 0]); add(h, cyl(0.28, 0.28, 0.5, 14), black, [0, 3.2, 0]); add(h, cyl(0.45, 0.45, 0.05, 14), black, [0, 2.97, 0]); add(r, tor(0.45, 0.12), acc, [0, 2.25, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) { add(r, cyl(0.025, 0.025, 0.9, 5), mat(0x5a3a1a), [0.75 * s, 1.9, 0], [1, 1, 1], [0, 0, 1.0 * s]); } add(r, cyl(0.28, 0.28, 0.12, 14), mat(0xd8b88a), [0.5, 1.5, 0.6], [1, 1, 1], [Math.PI / 2, 0, 0]); add(r, cyl(0.025, 0.025, 1.0, 5), mat(0x5a3a1a), [0.5, 1.9, 0.6], [1, 1, 1], [0, 0, 0.5]); for (let i = 0; i < 3; i++) add(r, sph(0.07, 8, 6), black, [0, 1.6 + i * 0.25, 0.58]); }
  else if (o === 'jackbox') { add(r, box(1, 0.9, 1), m, [0, 0.45, 0]); add(r, box(1.08, 0.12, 1.08), acc, [0, 0.9, 0]); for (let i = 0; i < 6; i++) add(r, tor(0.14, 0.03), mat(0xaaaaaa, 0.3, 0.9), [0, 1.0 + i * 0.12, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); const h = new THREE.Group(); h.position.y = 0; r.add(h); ud.nose = undefined; add(h, sph(0.4, 16, 12), mat(0xf6d3b8), [0, 1.95, 0]); face(1.98, 0.3); add(h, cone(0.4, 0.6, 12), acc, [0, 2.55, 0]); add(h, sph(0.12), mat(0xff2a2a), [0, 1.9, 0.4]); ud.tail = h; }
  else if (o === 'taxi') { add(r, box(1.5, 0.6, 2.6), m, [0, 0.65, 0]); add(r, box(1.3, 0.55, 1.3), m, [0, 1.2, -0.1]); add(r, box(1.25, 0.4, 1.25), mat(0xaaddff, 0.1), [0, 1.22, -0.1]); add(r, box(0.5, 0.2, 0.25), acc, [0, 1.6, -0.1]); add(r, box(1.52, 0.12, 2.62), acc, [0, 0.65, 0]); for (const s of [-1, 1]) { add(r, sph(0.14), glow(0xffffcc), [0.5 * s, 0.7, 1.3]); wheel(0.78 * s, 0.32, 0.8, 0.32); wheel(0.78 * s, 0.32, -0.8, 0.32); } face(0.85, 1.31, 0.12); }
  else if (o === 'robot') { add(r, box(0.9, 1.0, 0.7), mat(sp.body, 0.3, 0.8), [0, 0.9, 0]); add(r, box(0.7, 0.55, 0.6), mat(sp.body, 0.3, 0.8), [0, 1.65, 0]); face(1.7, 0.31, 0.11); add(r, cyl(0.02, 0.02, 0.4, 5), mat(0x888888), [0, 2.1, 0]); add(r, sph(0.07), glow(0xff2a2a), [0, 2.32, 0]); for (let i = 0; i < 3; i++) add(r, sph(0.07, 8, 6), glow([0xff4f4f, 0x4fff4f, 0x4f4fff][i]), [-0.25 + i * 0.25, 1.0, 0.36]); for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(0.6 * s, 1.2, 0); r.add(sh); add(sh, cyl(0.06, 0.06, 0.6, 8), acc, [0, -0.3, 0]); add(sh, cone(0.1, 0.2, 3), acc, [0, -0.7, 0]); ud.arms.push({ p: sh, s }); const hip = new THREE.Group(); hip.position.set(0.25 * s, 0.4, 0); r.add(hip); add(hip, cyl(0.1, 0.1, 0.5, 8), mat(0x777777, 0.3, 0.8), [0, -0.1, 0]); add(hip, box(0.3, 0.1, 0.4), acc, [0, -0.38, 0.05]); ud.legs.push({ p: hip, s }); } }
  else if (o === 'phone') { add(r, box(1.2, 0.35, 1), m, [0, 0.2, 0]); add(r, cyl(0.38, 0.4, 0.08, 18), mat(0xf4f4e8), [0, 0.42, 0.1]); for (let i = 0; i < 10; i++) { const a = -0.4 + i * 0.4 + Math.PI; add(r, sph(0.04, 6, 5), black, [Math.sin(a) * 0.28, 0.48, 0.1 + Math.cos(a) * 0.28]); } add(r, cyl(0.07, 0.07, 1.0, 8), m, [0.35, 0.95, -0.2], [1, 1, 1], [0, 0, 0]); add(r, cap(0.12, 0.8), acc, [0, 0.75, -0.3], [1, 1, 1], [0, 0, Math.PI / 2]); for (const s of [-1, 1]) add(r, sph(0.19), acc, [0.55 * s, 0.75, -0.3]); const hh = new THREE.Group(); r.add(hh); eyes(hh, 0.4, 0.5, 0.2, 0.09); add(hh, tor(0.12, 0.02), black, [0, 0.18, 0.5], [1, 0.5, 1], [0, 0, Math.PI]); for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(0.4 * s, 0.1, 0); r.add(hip); add(hip, sph(0.14), black, [0, -0.02, 0.05], [1, 0.5, 1.3]); ud.legs.push({ p: hip, s }); } add(r, cyl(0.02, 0.02, 0.6, 6), black, [0, 0.3, -0.7], [1, 1, 1], [0.8, 0, 0]); }
  else if (o === 'rockinghorse') { for (const s of [-1, 1]) add(r, tor(1.1, 0.07), mat(0x5a3a1a), [0.5 * s, 0.55, 0], [1, 1, 1], [0, Math.PI / 2, 0]).scale.set(1, 0.4, 1); add(r, cap(0.35, 0.8), m, [0, 1.15, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); for (const [x, z] of [[-0.3, 0.4], [0.3, 0.4], [-0.3, -0.4], [0.3, -0.4]]) add(r, cyl(0.07, 0.05, 0.7, 6), m, [x, 0.6, z], [1, 1, 1], [0, 0, x * 0.4]); const h = new THREE.Group(); h.position.set(0, 1.45, 0.6); r.add(h); add(h, cap(0.2, 0.5), m, [0, 0.3, 0.1], [1, 1, 1], [-0.5, 0, 0]); add(h, sph(0.24), m, [0, 0.7, 0.3]); add(h, cap(0.14, 0.2), m, [0, 0.62, 0.5], [1, 1, 1], [Math.PI / 2, 0, 0]); eyes(h, 0.78, 0.4, 0.16, 0.06); for (const s of [-1, 1]) add(h, cone(0.07, 0.2, 5), m, [0.12 * s, 0.98, 0.25]); add(h, cap(0.08, 0.4), acc, [0, 0.5, -0.05], [1, 1, 1], [-0.4, 0, 0]); add(r, cap(0.07, 0.7), acc, [0, 1.1, -0.9], [1, 1, 1], [0.9, 0, 0]); ud.tail = r; }
  else if (o === 'ostrich') { add(r, sph(0.6, 14, 10), mat(0xe8dcc0), [0, 1.2, 0], [1, 1, 1.2]); add(r, cap(0.08, 1.1), mat(0xe8b090), [0, 2.0, 0.5], [1, 1, 1], [-0.2, 0, 0]); add(r, sph(0.18), mat(0xe8b090), [0, 2.7, 0.65], [1, 0.8, 1.3]); add(r, cone(0.07, 0.3, 5), mat(0xffa030), [0, 2.65, 0.95], [1, 1, 1], [Math.PI / 2, 0, 0]); eyes(r, 2.75, 0.75, 0.1, 0.05); for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(0.3 * s, 0.9, 0); r.add(hip); add(hip, cap(0.06, 0.8), mat(0xe8b090), [0, -0.4, 0]); ud.legs.push({ p: hip, s }); } for (const s of [-1, 1]) add(r, cap(0.2, 0.6), mat(0xe8dcc0), [0.5 * s, 1.2, -0.4], [1, 1, 0.4], [0.3, 0, 0.5 * s]); add(r, cap(0.2, 0.5), mat(sp.accent ?? 0xb06b3a), [0, 2.0, -0.1]); add(r, sph(0.22), mat(0xf6d3b8), [0, 2.55, -0.1]); add(r, cyl(0.3, 0.3, 0.05, 14), mat(0x6b4a1a), [0, 2.75, -0.1]); add(r, cyl(0.2, 0.25, 0.25, 12), mat(0x6b4a1a), [0, 2.88, -0.1]); }
  else if (o === 'train') { add(r, box(0.9, 0.7, 2.0), m, [0, 0.8, 0]); add(r, cyl(0.35, 0.35, 1.0, 14), acc, [0, 1.3, 0.6], [1, 1, 1], [Math.PI / 2, 0, 0]); add(r, cyl(0.15, 0.2, 0.5, 10), black, [0, 1.8, 0.9]); add(r, box(1.0, 0.1, 1.0), mat(0x3a3a3a), [0, 1.35, -0.5]); face(0.9, 1.01, 0.14); for (const s of [-1, 1]) { wheel(0.5 * s, 0.35, 0.7, 0.3); wheel(0.5 * s, 0.35, -0.6, 0.3, true); } }
  else if (o === 'boat') { add(r, box(1.2, 0.5, 2.2), m, [0, 0.7, 0], [1, 1, 1]); add(r, cone(0.7, 0.8, 4), m, [0, 0.7, 1.4], [1, 1, 1], [Math.PI / 2, Math.PI / 4, 0]); add(r, cyl(0.04, 0.04, 1.8, 6), mat(0x6b4a2b), [0, 1.8, 0]); add(r, box(0.05, 1.1, 0.9), acc, [0, 2.0, -0.4]); face(0.8, 1.12, 0.14); add(r, cyl(0.3, 0.4, 0.1, 14), mat(0x3a8ad8, 0.1), [0, 0.05, 0], [3, 1, 3]); ud.tail = r; }
  else if (o === 'birdfish') { add(r, sph(0.6, 14, 10), m, [0, 1.0, 0], [1.4, 1, 1]); add(r, cone(0.4, 0.8, 5), mat(sp.body), [-0.9, 1.0, 0], [1, 1, 0.2], [0, 0, Math.PI / 2]); add(r, cone(0.1, 0.4, 5), mat(0xffa030), [0.9, 1.0, 0], [1, 1, 1], [0, 0, -Math.PI / 2]); for (const s of [-1, 1]) add(r, cap(0.15, 0.5), acc, [0, 1.1, 0.5 * s], [1, 1, 0.3], [0.2, 0, 0]); face(1.1, 0.5, 0.15); for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(0.2 * s, 0.6, 0); r.add(hip); add(hip, cyl(0.04, 0.04, 0.5, 5), mat(0xffa030), [0, -0.25, 0]); ud.legs.push({ p: hip, s }); } }
  else if (o === 'plane') { add(r, cap(0.35, 1.4), m, [0, 1.0, 0], [1, 1, 1], [Math.PI / 2, 0, 0]); add(r, box(3, 0.08, 0.7), acc, [0, 1.05, 0.1]); add(r, box(1.1, 0.06, 0.4), acc, [0, 1.1, -0.9]); add(r, box(0.06, 0.6, 0.4), acc, [0, 1.35, -0.9]); add(r, box(0.08, 1.2, 0.06), mat(0x333333), [0, 1.0, 1.0]); face(1.1, 0.34, 0.13); for (const s of [-1, 1]) wheel(0.3 * s, 0.35, 0.3, 0.2); }
  else if (o === 'egg') { add(r, sph(0.55, 18, 14), m, [0, 0.8, 0], [1, 1.3, 1]); add(r, box(0.5, 0.03, 0.03), black, [0, 0.8, 0.52], [1, 1, 1], [0, 0, 0.5]); face(1.0, 0.5, 0.13); for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(0.2 * s, 0.25, 0); r.add(hip); add(hip, cap(0.07, 0.3), acc, [0, -0.1, 0]); ud.legs.push({ p: hip, s }); } }
  else if (o === 'board') { add(r, box(1.3, 0.1, 1.0), m, [0, 0.9, 0], [1, 1, 1], [-0.25, 0, 0]); add(r, cone(0.2, 0.3, 3), acc, [0, 1.0, 0.1], [1, 1, 1], [-1.3, 0, 0]); face(1.05, 0.15, 0.1); for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(0.4 * s, 0.6, -0.1); r.add(hip); add(hip, cap(0.07, 0.4), mat(0x3a2a1a), [0, -0.1, 0]); ud.legs.push({ p: hip, s }); } }
  else if (o === 'turkey') { add(r, sph(0.65, 14, 10), m, [0, 1.0, 0], [1, 1, 1.2]); for (let i = -3; i <= 3; i++) add(r, cap(0.1, 0.8), mat([0x8a5a2a, 0xc8553a, 0xd8a03a][Math.abs(i) % 3]), [i * 0.3, 1.5 + (3 - Math.abs(i)) * 0.1, -0.6], [1, 1, 0.3], [0.3, 0, -i * 0.2]); add(r, cap(0.1, 0.5), m, [0, 1.6, 0.6], [1, 1, 1], [-0.3, 0, 0]); add(r, sph(0.22), m, [0, 2.0, 0.75]); add(r, cone(0.06, 0.2, 5), mat(0xffa030), [0, 1.95, 1.0], [1, 1, 1], [Math.PI / 2, 0, 0]); add(r, sph(0.1), acc, [0, 1.8, 0.95], [0.5, 1.3, 0.5]); eyes(r, 2.05, 0.92, 0.12, 0.045); for (const s of [-1, 1]) { const hip = new THREE.Group(); hip.position.set(0.25 * s, 0.5, 0); r.add(hip); add(hip, cyl(0.04, 0.04, 0.5, 5), mat(0xffa030), [0, -0.1, 0]); ud.legs.push({ p: hip, s }); } }
  else add(r, sph(0.6), m, [0, 0.8, 0]);
}


/** Fine detail layer: fingers, toes, cheeks, nostrils, buttons, seams, stitching, rivets. Added at higher detail levels. */
function detail(sp: CastSpec, ud: Ud) {
  const skin = mat(sp.skin ?? sp.body, 0.8); const dark = mat(0x2a1a0a, 0.9); const pink = mat(0xe89a9a, 0.9); const accent = mat(sp.accent ?? 0x888888, 0.6);
  const finger = (hand: THREE.Object3D, y: number, m: THREE.Material, n = 3) => { for (let i = 0; i < n; i++) add(hand, cap(0.025, 0.07), m, [(i - (n - 1) / 2) * 0.05, y - 0.05, 0.06], [1, 1, 1], [0.5, 0, 0]); add(hand, cap(0.025, 0.06), m, [0.08, y + 0.02, 0.04], [1, 1, 1], [0, 0, -0.9]); };
  if (sp.kind === 'human') {
    ud.arms.forEach(a => finger(a.p, DET >= 4 ? -0.74 : -0.72, skin, 3));
    ud.legs.forEach(l => { add(l.p, box(0.24, 0.04, 0.38), dark, [0, -0.85, 0.07]); });
    const r = ud.rig; for (let i = 0; i < 3; i++) add(r, sph(0.035, 8, 6), accent, [0, 1.45 - i * 0.2, 0.42 * (sp.big ? 1.3 : 1) - 0.01]);
    if (DET >= 4) { add(r, box(0.2, 0.22, 0.03), mat(sp.body, 0.9), [0.22, 1.0, 0.4]); add(r, cyl(0.09, 0.09, 0.03, 8), skin, [0, 1.62, 0.05]); }
    if (DET >= 3) for (const s of [-1, 1]) add(r, sph(0.07, 8, 6), pink, [0.22 * s, 1.95, 0.32], [1, 0.6, 0.4]);
  } else if (sp.kind === 'animal') {
    ud.arms.forEach(a => finger(a.p, -0.7, mat(sp.accent ?? sp.body, 0.9), 3));
    ud.legs.forEach(l => { for (let i = -1; i <= 1; i++) add(l.p, sph(0.04, 8, 6), dark, [i * 0.07, -0.54, 0.2], [1, 0.7, 1]); });
    const r = ud.rig; for (const s of [-1, 1]) { add(r, sph(0.015, 6, 4), dark, [0.05 * s, 1.86, 0.54]); if (DET >= 3) add(r, sph(0.07, 8, 6), pink, [0.28 * s, 1.78, 0.38], [1, 0.6, 0.3]); }
    if (DET >= 4 && sp.fur) for (let i = 0; i < 3; i++) add(r, sph(0.03, 6, 5), accent, [0, 0.75 + i * 0.2, 0.52]);
  } else if (sp.kind === 'quad') {
    const r = ud.rig; ud.legs.forEach(l => { add(l.p, sph(0.13, 8, 6), mat(sp.body, 0.9), [0, -0.12, 0], [1, 1.3, 1]); add(l.p, cyl(0.12, 0.13, 0.03, 8), accent, [0, -0.78, 0]); });
    for (const x of [-1, 1]) add(r, sph(0.34, 10, 8), mat(sp.body, 0.9), [0.2 * x, 1.12, -0.5], [0.7, 1, 1.1]);
    if (DET >= 3) add(r, tor(0.46, 0.02), mat(sp.accent ?? 0xffffff, 0.9), [0, 1.1, 0.35], [1, 1, 1], [0, Math.PI / 2, 0]);
    if (DET >= 4) for (let i = 0; i < 14; i++) add(r, cone(0.05, 0.14, 4), mat(sp.body, 0.95), [Math.sin(i * 1.3) * 0.15, 1.52 - i * 0.012, 0.7 - i * 0.12]);
  } else {
    const r = ud.rig; if (DET >= 3) for (let i = 0; i < 6; i++) add(r, sph(0.035, 6, 5), mat(0xc8c8d0, 0.3, 0.9), [Math.sin(i * 1.05) * 0.4, 0.2 + (i % 3) * 0.28, 0.5], [1, 1, 0.5]);
    if (DET >= 2) add(r, sph(0.1, 8, 6), mat(0xffffff, 0.1), [-0.25, 1.2, 0.3], [1, 0.4, 0.2]);
  }
}

/** Builds a cast member. Animated by `animateCast`. */
export function createCast(sp: CastSpec, D = 3): THREE.Group {
  DET = D; curLid = sp.skin ?? sp.body; curBlink = [];
  const g = new THREE.Group(); const rig = new THREE.Group(); g.add(rig); const ud: Ud = { legs: [], arms: [], rig }; g.userData = { cast: sp, ud }; const blink = curBlink; (ud as Ud & { blink: THREE.Object3D[] }).blink = blink;
  if (sp.kind === 'human') humanoid(sp, ud); else if (sp.kind === 'quad') quadruped(sp, ud); else if (sp.kind === 'animal') animalBiped(sp, ud); else objectToy(sp, ud);
  if (DET >= 2) detail(sp, ud);
  const sc = (sp.scale ?? 1) * 1.35; g.scale.setScalar(sc);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.9, 18), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.25, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.03; g.add(blob);
  g.traverse(o => { o.castShadow = true; });
  return g;
}
export function animateCast(g: THREE.Group, t: number, moving: boolean, talking: boolean) {
  const ud = g.userData.ud as (Ud & { blink?: THREE.Object3D[] }) | undefined; if (!ud) return;
  const bp = (t * 0.4 + g.id * 0.37) % 1; const bl = bp > 0.94 ? 0.1 : 1; ud.blink?.forEach(e => { e.scale.y += (bl - e.scale.y) * 0.6; }); ud.rig.scale.y = 1 + Math.sin(t * 1.6 + g.id) * 0.012; const w = moving ? 1 : 0; const ph = t * 7;
  ud.legs.forEach(l => { l.p.rotation.x = Math.sin(ph + (l.s > 0 ? 0 : Math.PI)) * 0.7 * w; });
  ud.arms.forEach(a => { a.p.rotation.x = talking ? -0.8 + Math.sin(t * 8 + a.s) * 0.3 : -Math.sin(ph + (a.s > 0 ? 0 : Math.PI)) * 0.5 * w; });
  ud.rig.position.y = Math.abs(Math.sin(ph)) * 0.08 * w + Math.sin(t * 2) * 0.02; ud.rig.rotation.z = Math.sin(ph) * 0.04 * w;
  if (ud.tail) ud.tail.rotation.z = Math.sin(t * 5) * 0.2;
}
