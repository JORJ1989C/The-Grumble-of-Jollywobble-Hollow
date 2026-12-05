# Changelog

## Unreleased - unlock all
- Options: "Unlock all" toggle opens fast travel to every scene, all hats, scarves and collars, and adds a Minigame arcade to the pause menu

## Unreleased - claymation pass
- Claymation look: lumpy clay bump on everything, clearcoat sheen, 12 fps stop-motion poses and a boil/ink/grain style pass
- Skinnier Grumble; default graphics now High (mobile keeps its own preset, slightly fewer props)
- Objective arrow on screen and a Q "Where do I go?" key that flashes the gold beam

## Unreleased - attention pass
- Every scene now has one headline activity (story, minigame, challenge or both), so scenes differ and each minigame appears about twice
- Gold boost rings along the path to the next scene; fast travel from the map lands beside the story pad
- Minigame Hard mode (2x coins, separate bests) and a daily challenge worth 10 coins
- Region identity: colour tint, music style, a signature mechanic (wind, low gravity, bouncy sugar and more) and a recurring guest per region
- Pacing: milestone gifts (outfits, coins) from guest characters and a surprise guest visit every four minutes

## Unreleased - "all 100" pass
- 25 minigames, a challenge on every scene (6 types), 100 collectable cards, hidden secrets revealed by Jax's bark
- Prop and building collision, wall jump, sled on snowy slopes, camera pulled in by solid props, gamepad support
- Rebindable keys, shop with coins, journal, stats, jukebox panel, options with save-code export/import
- Accessibility: high contrast, three colourblind filters, left-handed layout, touch size and opacity, haptics
- Tutorial tips, idle hints pointing at the next story scene, extra endings, New Game+
- Per-surface footsteps, English/Spanish/French/German strings for the menus
- More unit tests (34) and e2e coverage

## Unreleased
- Reliability: streaming chunk loading with a loading screen, WebGL context-loss recovery, WebGL2 check, local error log, F3 diagnostics overlay.
- Performance: continuous dynamic resolution, thermal guard, battery saver (30 fps), distance LOD, lazy-loaded minigames.
- Offline: PWA manifest, service worker and icons.
- Tooling: ESLint, Prettier, Playwright end-to-end tests (desktop and iPhone), CI gates, JSON-driven content, save versioning with migrations and export codes.

## 0.1.0
- First playable build: 100 scenes, 22 story beats, 10 minigames, mobile mode, graphics presets, Jax the dog.
