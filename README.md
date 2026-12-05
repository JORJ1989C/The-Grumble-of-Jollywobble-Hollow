# The Grumble of Jollywobble Hollow

A Christmas-themed 3D open-world adventure in the browser (TypeScript, Vite, Three.js). You play Grumble Grizzlethorpe, a grumpy green recluse who sets out to ruin Glimmermas and ends up saving it. Original characters and story, in a rhyming picture-book spirit.

## Play
`npm install && npm run dev`, or the GitHub Pages build once deployed from `main`.

Controls: WASD move, Shift run, Space jump (hold in the air to glide), E interact, Q/Z or drag to turn the camera, M map, P photo mode, N music, Esc pause. Touch buttons appear on phones.

## What is in the game (measured, not promised)
- 100 distinct scenes in 10 regions, streamed as one open world, with 300 Glimmer Stars.
- 8-act story with 22 beats and 4 endings.
- 10 minigames (snowball, star dash, carol duel, cookie rush, chime memory, snowman stacker, fishing, sled slalom, lantern lighting, gift wrap) across 80 scenes.
- Procedural music and sound, save/load, map with fog of war, photo mode, quality auto-detect.
- Tests: `npm test` (scene engine, story order, saves, medals).

## Honest status
This is a first vertical build, not AAA. See `KNOWN_ISSUES.md`. The original one-shot prompt is in `docs/ONESHOT_PROMPT.md`.

## Graphics modes
Potato, Low, Medium, High, Ultra and Super Computer (Medium is the default on desktop). Pick one on the title screen or in the pause menu (the game reloads and continues from your save). They change render resolution, shadow quality, bloom, terrain mesh density (14 to 160 segments per scene), prop density, ground clutter (rocks, grass blades, snow drifts, berries, pebbles, flowers: none up to 10x), snow particles, view distance and load radius.

The M map is a shaded terrain map with contour lines, fog of war, per-scene star, minigame and story markers, an objective ping, a compass and a scale bar.

## Mobile mode (iPhone, iPad, Android)
Turns on automatically on touch devices, or with Pause -> Touch controls, or `?mobile` in the URL. It uses a landscape-first layout with a virtual joystick (analog speed), swipe-to-look on the right, JUMP / E / DASH / SNOW / BARK buttons, MENU / MAP / QUESTS / PHOTO chips, tap-to-advance dialogue and an on-screen pad for every minigame. It also adds a "Mobile (iPhone)" graphics preset (selected automatically on phones), safe-area insets for the notch, blocked pinch/double-tap zoom and rubber-banding, audio unlock for iOS, and an "Add to Home Screen" full-screen mode.

Graphics presets also scale character sprite detail (fur tufts, claws, whiskers, teeth, scarf fringe and more): 0.1x on Potato up to 10x on Super Computer.

## Guest cast (fan tribute)
Scenes feature visiting characters inspired by classic Christmas specials (Rudolph, The Christmas Toy, Emmet Otter's Jug-Band Christmas, The Muppet Christmas Carol, A Christmas Story). They are original procedural 3D models with original dialogue, built from public descriptions of the characters. This is an unofficial, non-commercial fan project, not affiliated with or endorsed by the rights holders.
