// 100 authored scene definitions: 10 regions x 10 scenes. Each scene has its own hook, props and activity.
export type Biome = 'peak' | 'woods' | 'marsh' | 'square' | 'workshop' | 'lake' | 'hills' | 'docks' | 'caves' | 'heights';
export type MiniGameId = 'snowball' | 'stardash' | 'carol' | 'cookie' | 'chimes' | 'stacker' | 'fishing' | 'slalom' | 'lanterns' | 'wrap' | 'none';
export interface SceneDef {
  id: number; region: number; regionName: string; biome: Biome; name: string;
  gx: number; gz: number; seed: number; hook: string; minigame: MiniGameId;
  difficulty: number; props: number; weather: 'clear' | 'snow' | 'blizzard' | 'fog';
  act: number; stars: number; rhyme: string;
}
export const CELL = 140;
export const GRID = 10;

export const REGIONS: { name: string; biome: Biome; scenes: [string, string][]; rhyme: string }[] = [
  { name: 'Crooked Peak', biome: 'peak', rhyme: 'Up on the crook where the cold winds croon.', scenes: [
    ['Grumble\'s Lopsided Lair', 'Wake up, grumble about the noise below.'], ['The Sneer Stairs', 'Count the 999 steps. Complain about each.'],
    ['Icicle Orchard', 'Dodge falling icicles while picking frost-apples.'], ['Pickle\'s Pantry', 'Find your hound\'s buried bones.'],
    ['The Echo Ledge', 'Shout at the valley and hear it shout back.'], ['Wobbly Wind Bridge', 'Cross the bridge that sways to a tune.'],
    ['Soot Chimney Peak', 'Practice your chimney hops.'], ['The Gripe Garden', 'Water the grumpy weeds.'],
    ['Binocular Bluff', 'Spy on the village festival plans.'], ['Sled Launch', 'Rocket down the mountain.'] ] },
  { name: 'Whisper Woods', biome: 'woods', rhyme: 'Where the trees lean in to gossip and sway.', scenes: [
    ['Gossip Grove', 'Eavesdrop on talkative trees.'], ['Candy-Cane Copse', 'Chop no canes. Just look.'], ['The Hush Clearing', 'A quiet minigame. Grumble loves it.'],
    ['Mossy Mushroom Ring', 'Bounce on mushrooms.'], ['Owl Post Oak', 'Collect owl-delivered letters.'], ['Fox Fiddle Glade', 'Rhythm duel with a fiddling fox.'],
    ['Tangle Thicket', 'Untangle fairy lights.'], ['Berry Bog Trail', 'Pick berries without squishing.'], ['The Whispering Well', 'Make a wish you won\'t admit.'], ['Lantern Moth Meadow', 'Follow glowing moths.'] ] },
  { name: 'Candy-Cane Marsh', biome: 'marsh', rhyme: 'Where the puddles are peppermint swirls.', scenes: [
    ['Peppermint Puddles', 'Hop across swirly stones.'], ['Gumdrop Gully', 'Roll gumdrops into holes.'], ['Taffy Pull Pond', 'Stretch the taffy bridge.'],
    ['Licorice Lane', 'Race along sticky rails.'], ['Marshmallow Mounds', 'Bounce and build snow-puffs.'], ['Sugar Crunch Crossing', 'Sneak past crunchy ground.'],
    ['Cocoa Spring', 'Fill mugs from a hot spring.'], ['Wafer Wobble Walk', 'Balance on cookie planks.'], ['Syrup Slide', 'Sled down a syrup slope.'], ['Candy Crane Camp', 'Operate a silly crane.'] ] },
  { name: 'Jollywobble Square', biome: 'square', rhyme: 'Where Wobblers wobble and wiggle with cheer.', scenes: [
    ['The Great Glimmertree Lot', 'Meet the Wobblers.'], ['Fountain of Fizz', 'Toss coins, win jokes.'], ['Bakery Bumble', 'Cookie rhythm challenge.'],
    ['Carol Corner', 'Sing with the choir.'], ['The Tilted Town Hall', 'Stop the mayor\'s speech.'], ['Snowball Alley', 'Classic target practice.'],
    ['Skate Pond Plaza', 'Slalom between Wobblers.'], ['Wreath Row', 'Hang wreaths on crooked doors.'], ['Hot Chestnut Cart', 'Dodge flying chestnuts.'], ['Clocktower Chimes', 'Climb and ring the bells.'] ] },
  { name: 'Toy Workshop Row', biome: 'workshop', rhyme: 'Where whirring and clacking make toys by the ton.', scenes: [
    ['Gear & Gadget Gate', 'Open the clockwork gate.'], ['Doll Dressing Hall', 'Dress a doll in a hurry.'], ['Rocking Horse Run', 'Race rocking horses.'],
    ['Train Set Tangle', 'Switch the tracks.'], ['Paint Pot Pandemonium', 'Splatter the right colors.'], ['Block Tower Trouble', 'Stack without toppling.'],
    ['Wind-Up Wonderland', 'Wind up and release the herd.'], ['The Squeak Foundry', 'Silence the squeakers.'], ['Jack-in-the-Box Jumble', 'Predict the pop.'], ['Gift Wrap Gauntlet', 'Wrap fast, wrap neat.'] ] },
  { name: 'Frostlake', biome: 'lake', rhyme: 'Where the ice sings low and the fishes wear scarves.', scenes: [
    ['Singing Ice Shore', 'Step on notes to play a tune.'], ['Fishing Hole Hollow', 'Fish for tasseled trout.'], ['Curling Cove', 'Slide stones to the bullseye.'],
    ['Snow Fort Skirmish', 'Defend the fort.'], ['Aurora Point', 'Take a photo of the lights.'], ['Frozen Waterfall', 'Climb the frozen falls.'],
    ['Penguin Parade Path', 'Lead the penguin parade.'], ['Crack-the-Ice Cavern', 'Cross before it cracks.'], ['The Skater\'s Ballad', 'Rhythm skating.'], ['Ice Lantern Isle', 'Light the ice lanterns.'] ] },
  { name: 'Lantern Hills', biome: 'hills', rhyme: 'Where lanterns hang low and the hilltops glow.', scenes: [
    ['First Light Field', 'Light the first lantern.'], ['Kite Crest', 'Fly a kite through hoops.'], ['Shepherd\'s Sled-Dogs', 'Herd the sled-dogs.'],
    ['Snowman Studio', 'Build and decorate snowmen.'], ['Wind Chime Wall', 'Match the chimes.'], ['Glow-Worm Glen', 'Collect glow-worms.'],
    ['Haystack Hop', 'Parkour on hay bales.'], ['Telescope Terrace', 'Find constellations.'], ['The Warm Cottage', 'A cozy rest stop.'], ['Beacon Hill', 'Light the beacon.'] ] },
  { name: 'Cloud Docks', biome: 'docks', rhyme: 'Where ships made of fluff sail to who-knows-where.', scenes: [
    ['Cumulus Pier', 'Board a cloud-ship.'], ['Rope & Rigging Rush', 'Climb the rigging.'], ['Parcel Port', 'Sort the floating parcels.'],
    ['Sky Whale Watch', 'Photograph the sky whale.'], ['Cannon of Confetti', 'Aim the confetti cannon.'], ['Gull Gossip Gantry', 'Bribe gulls with crumbs.'],
    ['Anchor Away', 'Dodge the anchor swing.'], ['The Weather Vane Wheel', 'Spin to change the wind.'], ['Cargo Crate Chaos', 'Chase runaway crates.'], ['Lighthouse Lullaby', 'Light the lighthouse.'] ] },
  { name: 'Clockwork Caves', biome: 'caves', rhyme: 'Where the ticking is thick and the tocking is deep.', scenes: [
    ['Tick-Tock Tunnel', 'Time your dashes.'], ['Cog Cavern', 'Ride the rotating cogs.'], ['Crystal Chime Chamber', 'Play the crystal keyboard.'],
    ['Bat Belfry', 'Avoid sleepy bats.'], ['Rust & Ruckus Rail', 'Mine-cart race.'], ['The Pendulum Pit', 'Swing across.'],
    ['Gear Garden', 'Grow tiny gears.'], ['Echo Escape', 'Follow the echo.'], ['The Great Mainspring', 'Wind the mainspring.'], ['Dark Doubts Den', 'Face Grumble\'s doubts.'] ] },
  { name: 'Glimmermas Heights', biome: 'heights', rhyme: 'Where the brightest of bright lights wait for the night.', scenes: [
    ['Star Stair Landing', 'Climb the star stairs.'], ['Garland Gorge', 'Zip along garlands.'], ['Bell Tower Balcony', 'Ring the bells.'],
    ['The Sleigh Hangar', 'Repair the great sleigh.'], ['Ribbon River', 'Surf the ribbon.'], ['Candle Cliff', 'Light candles in a gale.'],
    ['Reindeer-ish Ranch', 'Befriend the odd deer-things.'], ['The Last Gift Gate', 'Return a stolen gift.'], ['Heart Hill', 'Grumble\'s heart moment.'], ['Glimmermas Eve Feast', 'The finale feast.'] ] },
];

const MG_CYCLE: MiniGameId[] = ['snowball', 'stardash', 'carol', 'cookie', 'chimes', 'stacker', 'fishing', 'slalom', 'lanterns', 'wrap'];
const WEATHER: SceneDef['weather'][] = ['snow', 'clear', 'snow', 'blizzard', 'fog'];

/** Deterministic PRNG */
export function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function buildScenes(): SceneDef[] {
  const out: SceneDef[] = [];
  REGIONS.forEach((r, ri) => {
    r.scenes.forEach(([name, hook], si) => {
      const id = ri * 10 + si;
      // region = column, scene = row: all 100 cells are unique and adjacent
      const gx = ri;
      const gz = si;
      const rnd = mulberry32(id * 7919 + 13);
      out.push({
        id, region: ri, regionName: r.name, biome: r.biome, name, gx, gz, seed: Math.floor(rnd() * 1e9), hook,
        minigame: si === 0 || si === 9 ? 'none' : MG_CYCLE[(id + ri) % MG_CYCLE.length],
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
