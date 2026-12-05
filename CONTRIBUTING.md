# Contributing

## Setup
`npm ci --legacy-peer-deps` (typescript-eslint needs the flag while TypeScript 7 is the latest release), then `npm run dev`.

## Checks (CI runs all of these)
- `npm run typecheck` · `npm run lint` · `npm test` (unit) · `npm run build`
- `npm run e2e` (Playwright in a real browser, desktop and iPhone-landscape emulation). Set `CHROME_PATH` to use an installed Chrome.
- `npm run format` runs Prettier. It is not enforced in CI yet.

## Where things live
- `src/data/regions.json`, `src/data/story.json`: all scene names, hooks and story beats. Edit these to change content, no code needed.
- `src/data/scenes.ts`: builds the 100 scene definitions from the JSON.
- `src/minigames/`: one object per minigame, registered in `games.ts`.
- `src/game/`: world streaming, characters, audio, UI, save, mobile controls.
- See `docs/ADDING_CONTENT.md` for step-by-step recipes.

## Pull requests
Keep them focused, run the checks above, and describe what you tested (and on which device).
