# 毛孩日記

A mobile-first merge game about 毛毛, who opens pet cafés around the world for cats and dogs. The interface is Traditional Chinese. Art, names, and story are original.

Drag two matching pet goods together to make the next tier. Generators spend stamina to produce tier-1 items, and identical generators can be merged to a higher level. Cat and dog customers at the top of the screen order specific supplies; delivering an order pays coins and experience. Coins unlock new cities. Stamina returns on its own, one point every two minutes, even while the tab is closed. Gems found on the journey can refill stamina. Nothing in the game costs real money.

Progress is stored in `localStorage` on this device.

## Play

```bash
npm install
npm run dev
```

Open the URL Vite prints. Locally that is `http://127.0.0.1:47321/sweet-journey/`. On iPhone Safari you can use Share → Add to Home Screen.

The Pages build is published at https://yucheng3.github.io/sweet-journey/. Vite's `base` is `/sweet-journey/`, and the manifest, icons, and service worker use that subpath.

```bash
npm test
npm run build
npm run preview
```

`npm run build` writes a static site to `dist/`. Pushing `main` runs `.github/workflows/deploy.yml`, which builds with `npm ci && npm run build` and deploys that folder with GitHub Pages.

## How long it lasts

The curve is computed in `src/game/balance.ts` (`simulateCasual`). A casual day means about 20 minutes: 160 stamina spent and at most 16 orders, then the player buys the next city and any decoration they can afford. Generator quality rises slowly with level. The numbers are that model, not a stopwatch.

| After | What a casual player has |
| --- | --- |
| 1 week | About 5 cities, level 13, and the first decorations |
| 4 weeks | About 9 cities and level 29 |
| Day 30 | Level 30 |
| Day 54 | All 12 cities |
| Day 58 | Every decoration restored |

Orders never ask above tier 8, so a sitting can finish them. Tiers 9–12 are collection goals. One max-tier item still takes hundreds of taps even with an upgraded generator, which is the long tail of the album.

## What is in the trip

- 12 story chapters, from 椰風灣 (free) to 雲上茶亭 (9600 coins). 鐘樓舊城 still opens at 100 coins.
- 11 dessert chains, 12 tiers each, plus scissors, wildcard frosting, and energy/gem chests.
- Locked cells across the top of the board, storage that grows to 12 slots, and four restorations per city.
- Daily tasks, a 7-day login streak, and a 5-day petal fair with its own orders and milestones.
- An album that pays gems when a chain is complete.

Sound effects and a quiet procedural loop can each be turned off. The site is a PWA: on iPhone Safari, Share → Add to Home Screen.
