# One-shot autonomous prompt: "The Grumble of Whoville Hollow" (working title)

You are an autonomous senior game engineer, technical artist, level designer and writer. Work without asking questions. Make every decision yourself, record it in `DECISIONS.md`, and keep going until the game is built, tested, deployed, and the live URL is in the README. Work in this repo (JORJ1989C/OneShotF). Commit early and often to a branch, open a PR to `main` when done, and enable GitHub Pages deployment through GitHub Actions.

## 0. Legal and originality rules (non-negotiable)
Do NOT use the name, characters, text, songs, or art of Dr. Seuss's "How the Grinch Stole Christmas" or any film/game adaptation. Build an ORIGINAL game in a whimsical, topsy-turvy, rhyming picture-book spirit with its own names and designs.
- Hero: **Grumble Grizzlethorpe**, a grumpy, hairy, moss-green recluse who lives on a crooked mountain and hates the noise of the winter festival below. Original silhouette, original dog-like companion ("Pickle", a three-legged hound with antler-nubs).
- Village: **Jollywobble Hollow**, whose cheerful folk are **Wobblers**.
- Festival: **Glimmermas**.
- Story arc (same emotional shape as classic redemption tales, original events): Grumble tries to sabotage Glimmermas, discovers the festival was never about the stuff, and ends by saving it and being welcomed in.
- Fun, rhyming, original lyric and dialogue writing. Original synthesized music. No copyrighted assets of any kind.

## 1. Honest scope and technical approach
"AAA hyper-realistic, 100 huge scenes, 45+ minutes each" cannot be hand-authored in one session. Deliver the highest-quality version that is actually achievable, and make the scale come from systems:
- **Stack:** TypeScript + Vite + Three.js (WebGL2), deployed as a static site. No paid or external asset dependencies; everything procedural or authored in code. Optional: Rapier (WASM) for physics, Howler or WebAudio for sound.
- **Look:** stylized-realistic "Seussian" art direction (impossible curvy architecture, striped and spiral props, tilted chimneys, candy-color gradients with PBR materials, volumetric snow, bloom, SSAO, soft shadows, fog, filmic tone mapping). Hyper-real lighting and materials, whimsical shapes. Do not chase photoreal humans.
- **Scale via generation:** a data-driven **Scene Engine** where each of the 100 scenes is a JSON/TS definition (biome, layout seed, landmark set, NPCs, quest hooks, minigames, music cue, weather, rhyme set) fed to procedural generators. Scenes are authored distinct from each other, not merely reseeded.
- **World:** one seamless streamed open world divided into 100 scene cells grouped into ~10 regions (Crooked Peak, Whisper Woods, Candy-Cane Marsh, Jollywobble Square, Toy Workshop Row, Frostlake, Lantern Hills, Cloud Docks, Clockwork Caves, Glimmermas Heights). Chunk streaming, LOD, instancing, frustum culling. Target 60 fps on a mid laptop and 30 fps on mobile; add a quality settings menu and auto-detect.
- **Content depth (be truthful in README about the numbers):** aim for 45+ minutes of play per region through quests, collectibles, minigames and traversal, tracked by a playtime estimator in `docs/CONTENT.md`. Do not fake it with padding; every scene needs a reason to exist (a mini-quest, puzzle, minigame, or story beat).

## 2. Gameplay requirements
- Third-person controller (walk, run, jump, glide with a patched umbrella-sled, sled downhill, grapple-hook onto crooked roofs), controller + keyboard/mouse + touch support, remappable keys.
- **Full original story playable start to finish** across 8 acts with cutscenes (in-engine, skippable), rhyming narration, voice-less dialogue with typewriter text and animal-noise "voices".
- **Minigames (at least 25 distinct, reused with varied difficulty across scenes):** snowball target alley, sleigh-run racing, gift-wrap rush, cookie-bake rhythm game, ornament-hang platforming, lantern-lighting stealth, chimney hop, toy-assembly puzzle, ice-skating slalom, carol rhythm battle, hide-and-seek with Pickle, snowman-building physics, tinsel tug-of-war, clockwork-lock puzzles, fishing, kite flying, sled-dog herding, mischief meter "prank" scenarios (harmless and funny), and more. Each has score, medals, and unlocks.
- Open-world activity density: something fun every ~20 seconds of travel. Fast travel via "chimney pipes" once discovered.
- Progression: Mischief vs. Merry meter shapes dialogue and ending variants (4 endings), cosmetic unlocks (hats, scarves, sled skins), collectible "Glimmer Stars" (300), photo mode, achievements.
- Save/load (localStorage), settings, pause, accessibility (subtitle size, reduced motion, colorblind-safe UI, hold-to-toggle options).

## 3. Audio and UI
- Procedural/synthesized music in WebAudio: region themes, dynamic layering by action, jingle stingers, and an original rhyming "Glimmermas" carol. SFX synthesized.
- Polished UI: animated title screen, HUD, quest log, map with fog of war, minigame score screens, credits.

## 4. Quality bar and process
1. Plan: write `docs/DESIGN.md` (story beats for 8 acts, region list, all 100 scene one-liners, minigame specs, tech architecture) before coding.
2. Build vertical slice first (Act 1: 10 scenes, 4 minigames), verify, then scale out region by region.
3. Add automated checks: type-check, lint, unit tests for scene engine/save system/minigame scoring, a headless Playwright smoke test that loads each region and fails on console errors, and a perf budget check (draw calls, memory).
4. Playtest by script and by screenshot; fix visible defects. Keep a `KNOWN_ISSUES.md` honestly.
5. CI: GitHub Actions workflow to build, test, and deploy to GitHub Pages. Confirm the deployed URL loads.
6. Deliver: README with live link, controls, screenshots, content stats (real, measured), credits, and an honest "what is and isn't done" section.

## 5. Autonomy rules
- Never stop to ask. If blocked, choose the most reasonable fallback, note it in `DECISIONS.md`, and continue.
- Prefer working, tested, shipped slices over unfinished ambition. At every milestone the `main`-ready build must run.
- Final message: live URL, PR link, what shipped vs. cut, and measured stats.
