# Projector Fun

Draw on a tablet. Watch it come alive on a 150-inch projector wall.

Projector Fun is one TypeScript app with three modes for a living-room setup: a Fire TV (or any browser) on the big wall, and one or more iPad or Android tablets for drawing and play. It is built for a 4-year-old and a 2-year-old — giant picture buttons, colouring-page stamps, and adventures where the drawing has to actually hold.

## Quick start

```bash
npm install
npm run dev
```

The server listens on `0.0.0.0:5173` and prints a LAN address.

## Public link

The current hosted copy is [https://pie-glider-u5ik3.ship.place/](https://pie-glider-u5ik3.ship.place/). ship.page cannot replace an existing anonymous link without a paid API key, so newer deploys get a new address. Older links such as lake-carol-2bjmy still serve the previous build.

| Who | Open |
| --- | --- |
| Fire TV / Silk | `https://pie-glider-u5ik3.ship.place/wall` |
| iPad or Android tablet | `https://pie-glider-u5ik3.ship.place/draw` |

Open `/wall` and `/draw` on different devices, then use the room code or QR on the wall. Sync goes through Supabase Realtime (project `projector-fun`), not the local WebSocket server, so it works across the internet. Drawings are compressed to stay under 200 KB. The local `npm run dev` server still uses its own WebSocket for same-LAN play.

That public link is an anonymous [ship.page](https://ship.page) drop. It stops working on 21 Dec 2026 unless it is claimed. Supabase keeps the room data either way. Adventures have a 1/2/3 star picture switch; each device remembers the last choice. `npm run build:pages` builds the same app for `https://ssbhardw.github.io/projector-fun/` (`/wall` and `/draw` included). A small “Hosted on ship.page” badge sits in the corner of the hosted pages. Once a tablet joins, the room card shrinks to a small badge at the bottom right. Press **Q** to hide it.

| Who | Open |
| --- | --- |
| Projector / Fire TV / Silk | `http://LAN-IP:5173/wall` |
| Each tablet | `http://LAN-IP:5173/draw` or scan the QR code on the wall |
| One-screen preview | `http://localhost:5173/demo` |

`/demo` shows the wall and a tablet side by side in room `DEMO`. Same-browser tabs also fall back to `BroadcastChannel` if the WebSocket cannot connect, so `/wall` and `/draw` can preview together without extra setup.

Pairing uses a 4-letter room code. The wall shows it with a QR code in the corner. Press **Q** (or the QR button) to hide it during play.

## Modes

Switch modes from a tablet, or with the Fire TV remote / keyboard on the wall.

1. **Living Worlds** — Ocean aquarium, outer space, or dinosaur jungle. Pick a template (fish, turtle, shark, rocket, UFO, planet, dino, critter, or free draw), color it, and tap **Send to Wall!** The drawing becomes a low-poly creature that swims, flies, or stomps across the wall. Up to 28 kid creatures stay in the scene; older ones shrink away to make room.
2. **Draw-to-Solve** — Six picture missions (bridge the river, umbrella for the bunny, rocket to the moon, a snack for the baby dino, a lily pad, a cozy bed). Whatever is drawn flies into the scene, then the wall throws confetti and a fanfare. Tap **Next Adventure!**
3. **Giant Marble Run** — Free Play plus four star-catching levels. From the tablet, place ramps, bumpers, and spinners on a mini layout, then **Drop Marbles!** or **Rainbow Burst!** Balls chime a pentatonic scale and fireworks go off in the treasure chest.

## Wall remote

| Key | Action |
| --- | --- |
| ← → | Switch mode (Worlds, Adventures, Marbles) |
| ↑ ↓ | Switch world (Ocean, Space, Jungle) |
| Enter | Next world, next adventure, or drop marbles |
| Shift+Enter | Rainbow marble burst |
| Q | Show or hide the room QR code |
| M | Mute |
| C | Clear creatures or marble pieces |
| F | Fullscreen |
| H | Show or hide this help |

Sounds are synthesized in the browser (splash, whoosh, marble chimes, fanfare). The first key or tap unlocks audio. Mute lives on the wall, which is the room speaker.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite + Express + WebSocket on port 5173 |
| `npm run build` | Typecheck and production build |
| `npm run typecheck` | TypeScript only |
| `npm start` | Serve the production build (`NODE_ENV=production`) |

`PORT=4173 npm run dev` changes the port.

## Tablets (PWA)

`index.html` includes a web app manifest plus `apple-mobile-web-app-capable` and `mobile-web-app-capable`.

- **iPad Safari:** Share → Add to Home Screen. Open Projector Fun from the icon for a fullscreen canvas.
- **Android Chrome:** menu → Install app / Add to Home screen.

The drawing pad uses large touch targets, chunky brushes, a rainbow brush, eye/star/heart stamps, undo, and clear.

## Fire TV

Two ways to run the wall:

### Amazon Silk (no APK)

1. On the computer, run `npm run dev` and note the LAN URL.
2. On the Fire TV, open Silk and go to `http://LAN-IP:5173/wall`.
3. Press the remote center button, then **F** for fullscreen if Silk does not fill the screen.
4. In Fire TV settings, set the screensaver to a long delay so the picture stays up.

The D-pad and select button are normal arrow keys and Enter.

### Capacitor shell (sideload)

`capacitor.config.json` is the Android WebView wrapper. `firetv/AndroidManifest.xml` is the leanback overlay: `LEANBACK_LAUNCHER`, and **touchscreen not required** (Capacitor’s default manifest hides the app on Fire TV if touchscreen is required).

Point the shell at the live server so tablets and the TV share one room. In `capacitor.config.json`:

```json
"server": {
  "url": "http://192.168.1.20:5173/wall",
  "cleartext": true,
  "androidScheme": "https"
}
```

Then:

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
```

Merge `firetv/AndroidManifest.xml` into `android/app/src/main/AndroidManifest.xml` (leanback feature, touchscreen `required="false"`, `LEANBACK_LAUNCHER`). Add a 320×180 `banner` drawable if you want a Fire TV home-screen banner.

Build and sideload:

```bash
cd android && ./gradlew assembleDebug
adb connect FIRE_TV_IP:5555
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

Enable ADB debugging on the Fire TV first (Settings → My Fire TV → Developer options).

**Downloader app:** host `app-debug.apk` on a URL the Fire TV can reach, install Downloader from the Amazon Appstore, and paste that URL. Unknown sources must be allowed for Downloader.

## Performance

Worlds are low-poly (cones, spheres, and sprites — a few thousand triangles), with painted 512×512 textures and `devicePixelRatio` capped at 1.5. Shadows and postprocessing are off so a Fire TV Stick can hold a smooth 30–60 fps. Marble physics runs in Matter.js on a 1600×900 board scaled up to the screen.

## Project layout

- `src/pages` — landing, `/wall`, `/draw`, `/demo`
- `src/wall` — Three.js worlds, draw-to-solve scenes, marble run
- `src/draw` — toddler drawing kit
- `src/sync` — WebSocket client with a same-browser fallback
- `src/shared` — room state shared by the browser and the server
- `server/index.ts` — Express, Vite middleware in dev, WebSocket rooms
- `firetv/` — leanback manifest snippet
