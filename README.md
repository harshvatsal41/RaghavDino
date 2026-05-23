# Dino Nexus Runner

A pure JavaScript, Next.js App Router remake and evolution of the Chrome Dinosaur game. It is a playable canvas arcade runner with cinematic biomes, powerups, RPG progression, shop upgrades, achievements, PWA/offline support, and a Socket.IO multiplayer race server stub.

## Stack

- Node.js `22.0.2`
- Next.js App Router, React 19, JavaScript ES modules only
- Tailwind CSS, Framer Motion, lucide-react
- HTML5 Canvas game renderer
- Zustand save/UI state
- Howler.js audio manager
- Socket.IO multiplayer server
- Jest + React Testing Library setup

No `.ts` or `.tsx` source files are used.

## Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3002`.

For multiplayer ghost racing:

```bash
npm run server
```

Then run the web app with:

```bash
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000 npm run dev
```

## Controls

- Jump: `Space` or swipe up
- Slide: `ArrowDown` or swipe down
- Dash: `Left Shift` or swipe right
- Pause: `Escape`
- Gamepad buttons are sampled when available

## Architecture

- `app`: Next.js App Router pages, layout, global styles
- `components`: React UI shell, menus, HUD, PWA registration
- `game/engine`: orchestration, game loop, object pooling
- `game/entities`: dinosaur and entity factories
- `game/systems`: physics, render, collision, spawn, AI, boss, weather, particles, powerups, multiplayer sync
- `game/managers`: save and audio managers
- `store`: Zustand UI/profile state
- `constants`, `config`, `utils`: data and helpers
- `server`: Socket.IO multiplayer backend
- `tests`: Jest game logic coverage

The engine uses `requestAnimationFrame`, delta-time updates, object pools, collision helpers, event-driven particles/audio, adaptive spawn difficulty, and a canvas renderer sized against a stable virtual resolution.

## Implemented Features

- Auto-running dinosaur, jump, double/triple jump upgrade, slide, dash, energy, overheat pressure
- Procedural obstacles, enemies, coins, collectible powerups, adaptive difficulty
- Dynamic biomes: desert, jungle, snow, volcano, cyberpunk, space, underwater secret world
- Weather layers: rain, snow, sand, ash, glitch, meteors, bubbles
- Boss system with intro events, attacks, health and phase changes
- Combo multiplier, near-miss slow motion, rage mode, camera shake
- Persistent profile: high score, distance, coins, gems, XP, levels, upgrades, achievements
- Shop, settings, accessibility toggles, hitbox/debug overlay, FPS HUD
- PWA manifest and service worker for offline shell caching
- Socket.IO ghost sync server for multiplayer race mode

## Performance Notes

- Canvas rendering avoids React re-rendering of game entities.
- Spawned entities use object pools where practical.
- Game calculations use a capped delta time to reduce huge frame spikes.
- Visual effects scale through `settings.graphics` and reduced-motion settings.
- Multiplayer emits volatile player snapshots to avoid backpressure.
- Future asset-heavy versions should pack sprites into atlases and lazy-load biome bundles.

## Testing

```bash
npm test
```

Current tests cover collision math and save/progression reward application. Add tests around physics states, spawn pacing, boss phases, and multiplayer serialization as those areas expand.

## Docker

```bash
docker compose up --build
```

The compose file starts the web app on `3002` and the multiplayer server on `4000`.

## Deployment

Vercel:

```bash
npm run build
```

The included `vercel.json` uses `npm ci` and `npm run build`. For production multiplayer, deploy `server/index.js` separately on a Node host or a realtime-capable container platform and set `NEXT_PUBLIC_SOCKET_URL`.

## Roadmap

- Replace procedural placeholder art with sprite atlases and biome-specific audio stems.
- Add replay encoding and ghost import/export.
- Expand bosses with explicit weak points and phase-specific collision windows.
- Add loot crates, daily rewards, prestige balancing, and cosmetic inventory screens.
- Move heavy spawn planning to a Web Worker once content density grows.
- Add Playwright visual checks for desktop/mobile canvas framing.
