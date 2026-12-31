# Sticks and stones to castles and thrones

A 3D medieval English town-building tycoon game that runs in the browser. Start with a stick shelter and a roadside stall, sell to the people who walk past, and grow through eight ranks from Camp to Royal seat, ending with a royal castle.

## Play

Open `index.html` in a recent browser with WebGL 2. You need to be online, because three.js and the fonts load from a CDN. Your town saves in the browser as you play.

- Drag to move, right-drag or Q and E to turn, scroll to zoom
- Click trees and rocks to gather, people to talk, buildings to manage them
- R turns a building, Shift places several, Esc cancels
- F walks the town on foot: WASD to move, Shift to run, E to interact
- On a phone, drag with one finger, pinch and twist with two

## What is in it

- About 50 buildings: homes, farms, workshops, shops, town works and decoration, plus a five-stage castle
- Villagers and travellers who walk the roads and buy from your shops
- 12 named characters, 32 quests, dice and jousting
- Fires, raids, trading caravans, weather, day and night
- Roughly 12 to 15 hours to the royal castle, measured with an automated player

## Change it

The game is plain JavaScript in `src/`, joined in number order into one file. Edit files there, not `index.html`, then rebuild:

```bash
npm install
npm run build
```

| File | Holds |
| --- | --- |
| `01-data.js` | Goods, buildings, ranks, quests, characters |
| `02-sim.js` | Economy |
| `03-bake.js` | High-poly meshes baked to PBR textures |
| `04-models.js` | Building models |
| `05-world.js` | Terrain, trees, grass, sky |
| `06-render.js` | Lighting, volumetrics, day-for-night, colour grade |
| `07-people.js` | Villagers, animals, path finding |
| `08-fx.js` | Fire, smoke, rain, cloth |
| `09-audio.js` | Sound |
| `10-game.js` | Camera, building, events, saving |
| `11-ui.js` | Interface |
| `12-main.js` | Start-up, input, main loop |

`npm run pace` plays the economy with a bot and reports how long each rank takes. `tools/play.cjs` and `tools/gallery.cjs` drive the game in a browser and need Playwright.

## Security

- Save codes are treated as untrusted. `cleanSave` in `src/10-game.js` rebuilds each one from known fields and checks every type and range. If you add a field to the save, add it there too, or it will not load.
- `index.html` carries a Content Security Policy: only its own script and three.js may run, and it cannot send data anywhere.
- three.js is pinned to one version and checked against a fingerprint.
- `NODE_PATH=$(npm root -g) node tools/play.cjs . tools/security.cjs` tries hostile save codes against the game.
