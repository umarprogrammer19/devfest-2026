# MASCOT MAYHEM — The Ultimate Mascot Showdown

**Pick your mascot. Survive the chaos. Own the leaderboard.**

MASCOT MAYHEM is a fast-paced cyberpunk arcade survival game. Choose one of four original, tech-inspired mascots, move through a neon arena, collect energy orbs, and use your mascot's special ability and Power Blast to stay alive while enemies and arena threats close in. The objective is to survive the 60-second round and earn as many points as possible.

The project was built for **DevFest Karachi 2026 — Vibe Lounge**, in the GDG Kolachi event context.

**Live demo:** _Add the deployed Vercel URL here._

## Table of Contents

- [Gameplay Screenshots](#gameplay-screenshots)
- [Features](#features)
- [Mascot Guide](#mascot-guide)
- [Controls](#controls)
- [Scoring and Game Mechanics](#scoring-and-game-mechanics)
- [Tech Stack](#tech-stack)
- [Project Architecture](#project-architecture)
- [Installation and Local Development](#installation-and-local-development)
- [Production Build](#production-build)
- [Deployment](#deployment)
- [Configuration](#configuration)
- [Known Implementation Note](#known-implementation-note)
- [Contributing](#contributing)
- [License and Credits](#license-and-credits)

## Gameplay Screenshots

Screenshots are not included in the repository yet. Replace these placeholders with captures when available.

- **Main menu and mascot selection:** add a screenshot here.
- **In-game arena and HUD:** add a screenshot here.
- **Results or leaderboard:** add a screenshot here.

## Features

| Feature | Implementation |
| --- | --- |
| Four playable mascots | Four SVG mascot designs, each with a distinct color, stats, and special ability. |
| 60-second survival round | The arena timer starts at 60 seconds. Survive until it reaches zero. |
| Enemies and escalation | Basic, speed, and heavy enemies pursue the player; spawn intervals tighten as the timer runs down. |
| Energy orbs and scoring | Collect cyan orbs to score points. The orb reward increases with the current collection combo. |
| Three-heart health | The player starts with three health points and loses one on an unblocked hit. |
| Mascot special abilities | Each fighter has a unique ability activated with Space or the SPEC touch button. |
| Power Blast | A radial attack damages a nearby boss and removes enemies within its 200-unit radius. |
| MAYHEM MODE | Activates for the final 10 seconds, increasing enemy speed and spawn pressure and making hazards more frequent. |
| Boss encounter | A 100-health boss spawns when 30 seconds remain, follows the player, and uses one of three attacks. |
| Random power-ups | Double damage, temporary invulnerability, orb magnet, and faster Power Blast cooldown can be collected. |
| Dynamic arena hazards | Warning-led laser, explosion-zone, and energy-strike hazards can damage the player and remove enemies. |
| Kill-chain scoring | Power Blast kills can build a timed chain with score multipliers and combo callouts. |
| Results screens | Phaser displays victory and game-over overlays; React provides a results screen with score and replay actions. See [Known Implementation Note](#known-implementation-note). |
| Local Top 10 leaderboard | Submitted scores are sorted and the top ten are stored in browser LocalStorage. |
| Desktop and touch input | Keyboard movement and attacks are supported, along with touch movement and on-screen ability/attack controls. |
| Audio cues and animation | Web Audio API synthesizes gameplay cues; Phaser and Framer Motion animate gameplay and menus. |

## Mascot Guide

The artwork is stored as inline SVG in `src/data/mascotSvgs.ts`. The following inspiration labels describe the project's design references; the game implements its own names, art, stats, and effects.

| Mascot | Original Inspiration | Special Ability | Implemented effect |
| --- | --- | --- | --- |
| **NEON RAPTOR** | Chrome Dino | Speed Rush | Increases player movement speed by 80% for 3 seconds and leaves a short-lived neon trail. |
| **TITAN-07** | Android Bot | Energy Shield | Blocks enemy and hazard hits for 4 seconds. |
| **INFERNO** | Firebase Flame | Fire Burst | Instantly destroys enemies within a 180-unit radius and awards 25 points per enemy. |
| **COSMIX** | Gemini Star | Time Warp | Reduces enemy movement speed to 30% for 4 seconds. |

All special abilities share an 8-second cooldown. The cooldown begins when the ability is activated.

## Controls

### Desktop

| Input | Action |
| --- | --- |
| `W` `A` `S` `D` or Arrow Keys | Move |
| `SPACE` | Activate the selected mascot's special ability |
| `E` | Use Power Blast |
| `P` or `ESC` | Pause or resume |

Use the on-screen `ABORT.MATCH` button to leave the current round and return to mascot selection.

### Mobile and Tablet

- Touch and drag on the left half of the play area to move using the virtual joystick area.
- Tap **SPEC** to activate the special ability.
- Tap **ATK** to use Power Blast.

## Scoring and Game Mechanics

### Round and movement

- Each round begins with 60 seconds on the timer. The player moves at 350 world units per second before ability effects.
- The arena is a 2,000 × 2,000 world with camera follow and world-bound collision.
- Enemies spawn around the player. The spawn interval interpolates from 2,000 ms near the start of a round to 500 ms near the end; MAYHEM MODE halves the current interval.
- Basic enemies move at 150 units per second, speed enemies at 250, and heavy enemies at 80. MAYHEM MODE applies a further 1.4× enemy speed multiplier.
- Enemies pursue the player. Touching an enemy or taking a hazard/boss hit removes one health point unless protected by invulnerability, the shield ability, or the invincibility power-up. A hit also resets the orb combo and briefly grants hit invulnerability.
- The round ends when health reaches zero or the timer expires. The timer-expiry behavior is subject to the note below.

### Orbs and score

- An energy orb spawns every 2 seconds at a random arena position.
- Collecting an orb awards `10 × current combo` points, then increments the combo. Taking damage resets the combo to 1.
- INFERNO's Fire Burst awards 25 points per enemy it destroys.
- Power Blast awards 15 points per enemy, multiplied according to the current kill-chain tier. The kill chain resets after 3 seconds without a Power Blast kill.
- Boss defeat awards 100 points.
- The results screen displays the final score and the highest orb combo reached during the round.

### Power Blast and kill chains

- Power Blast has a 200-unit radius and a 5-second cooldown.
- It removes enemies inside the radius. If the boss is within 200 units, the attack deals 20 boss damage.
- Kill chains are built by Power Blast kills: the registered multiplier is 2× on kill 2, 3× on kill 3, 5× on kill 5, and 10× from kill 10 onward. Other kill counts currently register 1×. The tier applies to Power Blast enemy points.
- The **RAPID** power-up reduces Power Blast cooldown to 1.5 seconds. **DOUBLE** increases its boss damage to 40.

### Special abilities and power-ups

| Ability / power-up | Effect and duration |
| --- | --- |
| Speed Rush | Player speed becomes 1.8× for 3 seconds. |
| Energy Shield | Blocks eligible hits for 4 seconds. |
| Fire Burst | One-shot area attack with a 180-unit radius; 25 points per enemy hit. |
| Time Warp | Enemy speed becomes 0.3× for 4 seconds. |
| DOUBLE | Power Blast deals 40 damage to the boss instead of 20. |
| INVINCIBLE | Prevents damage from enemy contact and the shared hit handler for 5 seconds. |
| MAGNET | Pulls energy orbs within 300 units toward the player for 8 seconds. |
| RAPID | Power Blast cooldown becomes 1.5 seconds for 7 seconds. |

Special-ability cooldown is 8 seconds. Power-ups spawn at random 10–20 second intervals and disappear if not collected within 15 seconds. Each newly collected copy sets that effect's duration again.

### Boss, hazards, and MAYHEM MODE

- The boss spawns once when the timer enters the 30–29 second interval. It has 100 health and follows the player at 40 units per second (faster during MAYHEM MODE).
- Its attacks are a growing radial warning ring, three marked ground blasts, or an expanding shockwave. Power Blast is the implemented way to damage it.
- Arena hazards spawn at random intervals of 8–12 seconds, shortened to 4–8 seconds during MAYHEM MODE. Implemented types are a horizontal laser, a 150-unit explosion zone, and a 60-unit energy strike. Warnings appear before the attack resolves.
- MAYHEM MODE activates when 10 seconds remain. It changes the arena presentation, increases enemy speed to 1.4×, doubles the enemy spawn rate, and increases hazard frequency. The final seconds also show a countdown.

### Leaderboard persistence

The results screen lets the player submit a name of up to 10 characters. Names are stored in uppercase with the score, mascot ID, and date. `src/utils/storage.ts` sorts entries by score and retains the top ten in browser LocalStorage under `mascot_mayhem_leaderboard`. Scores are local to that browser profile; there is no server leaderboard.

## Tech Stack

| Technology | Use |
| --- | --- |
| React `19.3.1` | Menus, mascot selection, results, and leaderboard UI. |
| TypeScript `7.0.2` | Application and game source types. |
| Vite `8.4.2` | Development server and production build. |
| Phaser `4.3.0` | Arcade game scenes, input, physics, rendering, and game effects. |
| Framer Motion `15.0.2` | React screen transitions and UI animation. |
| Tailwind CSS `4.3.5` | Utility-based UI styling, integrated through `@tailwindcss/vite`. |
| Web Audio API | Synthesized sound effects in the game scene. |
| LocalStorage | Local leaderboard data and sound preference storage. |
| Vercel | Deployment configuration is provided in `vercel.json`. |

Orbitron, Chakra Petch, and JetBrains Mono are loaded via `@fontsource` packages. Mascot and game object art is generated from inline SVG source. **Lucide is not a project dependency.** The repository does not establish Google Antigravity as a runtime or development dependency, so it is not listed as a verified tool.

## Project Architecture

```text
.
├── index.html                    # Vite HTML entry point
├── package.json                  # Dependencies and npm scripts
├── vite.config.ts                # React/Tailwind plugins and bundle chunking
├── vercel.json                   # Vercel build/output settings and SPA rewrite
└── src/
    ├── main.tsx                  # React DOM entry point
    ├── App.tsx                   # Menu, selection, game, leaderboard, results flow
    ├── components/
    │   ├── MainMenu.tsx          # Start and leaderboard actions
    │   ├── CharacterSelection.tsx# Mascot roster, stats, and selection
    │   ├── MascotIllustration.tsx# Renders inline mascot SVG artwork
    │   ├── AnimatedLogo.tsx      # Animated title mark
    │   ├── ResultsScreen.tsx     # Round summary and score submission
    │   └── LeaderboardScreen.tsx # Local Top 10 display and clear action
    ├── data/
    │   ├── mascots.ts            # Mascot names, IDs, stats, colors, and abilities
    │   └── mascotSvgs.ts         # Inline artwork for the four mascots
    ├── game/
    │   ├── PhaserGame.tsx        # Creates/destroys Phaser and connects React events
    │   ├── systems.ts            # Boss, power-up, hazard, and combo systems
    │   ├── scenes/
    │   │   ├── PreloaderScene.ts # Generates/loads textures and starts the game
    │   │   ├── MainScene.ts      # Arena, player, enemies, scoring, abilities, timer
    │   │   └── UIScene.ts        # Phaser HUD, touch actions, pause, and overlays
    │   └── utils/
    │       └── generateAssets.ts # Inline SVG generators for game entities/effects
    ├── styles/
    │   └── globals.css           # Tailwind import, theme fonts, and global styles
    ├── types/
    │   └── index.ts              # Mascot IDs and shared mascot interfaces
    └── utils/
        └── storage.ts            # Leaderboard and sound preference LocalStorage
```

## Installation and Local Development

Clone the repository and install its npm dependencies:

```bash
git clone <YOUR_REPOSITORY_URL>
cd <PROJECT_DIRECTORY>
npm install
npm run dev
```

Replace the clone URL and directory placeholder with the repository's actual values. Vite usually serves the app at [http://localhost:5173/](http://localhost:5173/); the terminal reports the actual local URL if that port is unavailable.

## Production Build

```bash
npm run build
npm run preview
```

`npm run build` runs the TypeScript project build and then creates the optimized static site in `dist/`. `npm run preview` starts Vite's local server for reviewing that production build; run the build first.

## Deployment

### Vercel dashboard

1. Import the GitHub repository into Vercel.
2. Select **Vite** as the framework preset (also detected from `vercel.json`).
3. Set the build command to `npm run build`.
4. Set the output directory to `dist`.
5. Deploy. The included Vercel rewrite sends application routes to `index.html`.

### Vercel CLI

From the project directory, use:

```bash
npx vercel
npx vercel --prod
```

The first command creates a preview deployment and guides project linking if needed. The second deploys to production. Vercel CLI authentication and project linking may be requested on first use.

## Configuration

The application does not require environment variables. Vercel settings are in `vercel.json`; no API keys or backend service configuration are required for the implemented local gameplay and leaderboard.

## Known Implementation Note

When the 60-second timer expires, the Phaser HUD enters its `VICTORY` state and displays the victory overlay. The current timeout callback then emits a result with `status: 'gameover'` while MAYHEM MODE is active, so the React results screen displays **MAYHEM CLAIMED YOU** instead of its victory title. This README documents the implementation as it currently exists; the mismatch should be corrected in game code separately if a consistent victory result is desired.

## Contributing

1. Fork the repository and create a focused branch for your change.
2. Install dependencies with `npm install` and run the app with `npm run dev`.
3. Keep gameplay behavior, mascot data, and UI changes aligned with the existing TypeScript types and systems.
4. Before opening a pull request, run `npm run build` and describe the change and any manual gameplay checks performed.
5. For bugs, open a GitHub issue with steps to reproduce, expected and actual behavior, browser/device details, and screenshots or console output where useful. Do not include secrets or personal data.

## License and Credits

No license has been specified in this repository. Contact the project maintainers before redistributing or using the code where a license is required.

Built in the event context of **GDG Kolachi / DevFest Karachi 2026 — Vibe Lounge**. The tech-inspired mascots are original fan-inspired game designs. They are not official Google products, and their presence does not imply endorsement by Google or the referenced technology projects.
