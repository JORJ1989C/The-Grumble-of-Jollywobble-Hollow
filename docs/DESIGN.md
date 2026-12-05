# Design: The Grumble of Jollywobble Hollow

Original game (no Dr. Seuss characters, names or text). Grumble Grizzlethorpe, a grumpy moss-green recluse, tries to ruin Glimmermas in Jollywobble Hollow, and learns what it is for.

## Structure
- 10 regions x 10 scenes = 100 scene cells on a 10x10 open-world grid (140 units each), streamed in a 5x5 window around the player.
- Region = column (west to east), scene = row (north to south). Every scene has its own name, hook, seed, weather, props and landmark; see `src/data/scenes.ts`.
- 8 acts, 22 story beats (`src/data/story.ts`), 4 endings driven by Merry vs Mischief.
- Minigames: Snowball Alley, Star Dash, Carol Duel, Cookie Rush (`src/minigames/games.ts`), placed in 80 scenes with difficulty by region.
- 300 Glimmer Stars (3 per scene), medals, save/load, map, photo mode, procedural music.

## Regions
Crooked Peak, Whisper Woods, Candy-Cane Marsh, Jollywobble Square, Toy Workshop Row, Frostlake, Lantern Hills, Cloud Docks, Clockwork Caves, Glimmermas Heights.
