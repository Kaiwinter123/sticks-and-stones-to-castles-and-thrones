# Sticks and stones to castles and thrones

Created by Kai Winterbottom.

A 3D medieval English town-building tycoon game that runs in the browser. Start with a stick shelter and a roadside stall, sell to the people who walk past, and grow through eight ranks from Camp to Royal seat, ending with a royal castle.

## Play

Open `index.html` in a recent browser with WebGL 2. You need to be online, because three.js and the fonts load from a CDN. Your town saves in the browser as you play.

- Drag to move, right-drag or Q and E to turn, scroll to zoom
- Click trees and rocks to gather, people to talk, buildings to manage them
- R turns a building, Shift places several, Esc cancels
- B opens the building shelf, H hides the whole interface
- F walks the town on foot: WASD to move, Shift to run, E to interact
- On a phone, drag with one finger, pinch and twist with two

## What is in it

- About 70 buildings: homes, farms, workshops, shops, defences, town works and decoration, plus a five-stage castle
- Villagers and travellers who walk the roads and buy from your shops
- Ten valley folk with small stories of their own, who come to trust you slowly ([character book](docs/characters.md))
- 13 characters of note, 36 quests, dice and jousting
- An army of ten kinds of soldier, from militia to knights banneret. Recruits and horses arrive slowly, and knights are promoted, not hired
- Robbers to catch and attacks to beat back, fought out in the streets
- Fires, trading caravans, weather, day and night
- Roughly 11 to 13 hours to the royal castle, measured with an automated player

## Change it

The game is plain JavaScript in `src/`, joined in number order into one file. The look of the interface is set by the tokens at the top of `src/index.template.html`. Edit files in `src/`, not `index.html`, then rebuild:

```bash
npm install
npm run build
```

| File | Holds |
| --- | --- |
| `00-siege.js` | The burning city on the opening screen |
| `01-data.js` | Goods, buildings, ranks, quests, characters |
| `01-folk.js` | The valley folk: who they are and what they say |
| `01-news.js` | Patch notes and the facts that pop up. Add new notes at the top |
| `02-sim.js` | Economy |
| `03-bake.js` | High-poly meshes baked to PBR textures |
| `04-models.js` | Building models |
| `05-world.js` | Terrain, trees, grass, sky |
| `06-render.js` | Lighting, volumetrics, day-for-night, colour grade |
| `07-a-figure.js` | The human figure: skeleton, heads, hair, hands and cloth, sculpted when the game loads |
| `07-b-wardrobe.js` | Every garment, hat and tool, each at four levels of detail |
| `07-c-cast.js` | Skin, cloth, metal and hair materials, and the drawing of a crowd |
| `07-d-persona.js` | Who looks like what: faces, trades, dyes, dirt and wear |
| `07-e-motion.js` | How people move: walking, work, idling, talking, riding |
| `07-f-crowd.js` | Who is drawn, how finely, and who notices whom |
| `07-g-beasts.js` | Horses, farm animals, the dog and the deer |
| `07-people.js` | Who is about, daily routines, path finding |
| `08-fx.js` | Fire, smoke, rain, cloth |
| `09-audio.js` | Sound |
| `10-folk.js` | Trust, wishes and small talk |
| `10-battle.js` | Formations, targets, flanking and torches |
| `10-war.js` | Army, robbers, attacks |
| `10-breach.js` | Rams, powder and broken walls |
| `10-game.js` | Camera, building, events, saving |
| `11-ui.js` | Interface |
| `11-army.js` | The Army page |
| `11-help.js` | The Ai Helper: finds answers in the game's own data and the town being played. On claude.ai, Claude writes them from the same guide |
| `11-charter.js` | What each title needs, how to get it, and what it unlocks |
| `12-main.js` | Start-up, input, main loop |

`npm run pace` plays the economy with a bot and reports how long each rank takes. `tools/play.cjs` and `tools/gallery.cjs` drive the game in a browser and need Playwright. `tools/people.cjs` draws people and animals alone on a bare stage, which is the quickest way to judge a change to them.

## Security

- Save codes are treated as untrusted. `cleanSave` in `src/10-game.js` rebuilds each one from known fields and checks every type and range. If you add a field to the save, add it there too, or it will not load.
- `index.html` carries a Content Security Policy: only its own scripts and three.js may run, and it cannot send data anywhere.
- three.js is pinned to one version and checked against a fingerprint.
- `NODE_PATH=$(npm root -g) node tools/play.cjs . tools/security.cjs` tries hostile save codes against the game.
- `src/01-a-guard.js` makes casual cheating awkward: saves are scrambled and checksummed, and the game keeps its own copies of the browser functions it trusts. Never read a price or an amount back from the page. All of this runs on the player's machine, so it is a fence and not a wall. A leaderboard or anything sold would need a server.
- `tools/fairplay.cjs`, run the same way, tries the easy cheats.
