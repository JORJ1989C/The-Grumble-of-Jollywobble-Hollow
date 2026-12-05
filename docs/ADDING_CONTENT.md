# Adding content

## A story beat
1. Open `src/data/story.json`. Add an object to `beats`: `{ "id": "unique-id", "act": 1-8, "scene": 0-99, "speaker": "Name", "lines": ["..."], "merry": 1, "mischief": 0 }`.
2. Keep beats sorted by `scene` (a unit test enforces order). Add choices with a `"choice"` block (see existing beats that use it).
3. `npm test` validates ids, scene references and acts.

## A scene
Scenes are `regions.json` -> `scenes: [name, hook]`. Each region has exactly 10. Position is derived: region = column, scene index = row.

## A minigame
1. Create `export const myGame: MiniGame = { id, title, intro, thresholds: [bronze, silver, gold], run(c, w, h, difficulty, keys, done) { ... return { update(dt), draw(), click?(x, y), stop() } } }` in `src/minigames/`.
2. Use `fx` from `fx.ts` for the backdrop, particles, popups and HUD so it matches the others.
3. Register it in `RAW` in `games.ts`, add its id to `MiniGameId` and `MG_TITLES` in `src/data/scenes.ts`, and add the touch layout in `showMgPad` in `src/game/mobile.ts`.
4. `npm test` checks that every title and registration match.

## A graphics preset
Add an entry to `PRESETS` in `src/game/graphics.ts`. Every field is documented by its use in `world.ts`, `main.ts` and `characters.ts`.
