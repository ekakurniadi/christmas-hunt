# Christmas Hunt

It is Christmas Eve, and the village tree needs 20 decorations. Walk through the snow, talk to the villagers, and search the shops and houses. Some decorations are upstairs. Others are a sleigh ride away.

Christmas Hunt is a first-person 3D game for desktop and mobile browsers. The menus and conversations are in Indonesian.

## How to play

1. Enter a nickname and choose **Masuk desa** to start. Choose **Lewati** to play as **K**.
2. Look for the first star near Resto Luna. When you get close, choose **Ambil** to pick it up.
3. Turn on **Show Hint** for directions to the nearest decoration. If it is inside a building, follow the guide to the door and look for the stairs on the right.
4. Open the ornament counter to see what you have found. Choose a missing item to travel to its search area.
5. Once you have all 20, return to the big tree in the square and choose **Hias pohon** to decorate it.

Your progress stays in the current browser tab. Reload the page to continue. To start over, open the pause menu, choose **Keluar dari permainan**, and confirm.

## Controls

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move | W, A, S, D | Drag the left joystick |
| Look around | Drag with the mouse | Swipe across the scene |
| Use a nearby action | E or Q | Tap the action button |
| Jump or wave | Space or F | Tap the jump or hand icon |
| Open the map | M | Tap the map icon |
| View your collection | I | Tap the ornament counter |
| Toggle hints | H | Tap Show Hint |
| Pause or go back | Esc | Tap pause or close |

Hold the left Shift key to run outdoors. You can also select a place on the map to travel there.

## Run the game

Use a recent version of Node.js with npm and a browser that supports WebGL 2. Run these commands in the project folder.

```sh
npm ci
npm run portable
```

Open **Christmas-Hunt.html** in your browser. This file includes the game, textures, fonts, and sound. You can play it offline.

## Host it on a website

Run `npm run build` and serve the contents of `dist/` from a static web server. Keep the `assets/` folder next to `index.html`. The game uses relative paths, so it can run in a subfolder.

The source files are in `src/`. The game uses Three.js for the 3D world and the Web Audio API for music and voices. You can pick a song from your device for the ending. The song stays on your device.

## Run the tests

After building the game, install the test browser and run the checks.

```sh
npx playwright install chromium
npm test
```

Use `npm run flow` to test the full hunt, `npm run touch` for touch controls, `npm run session` for saved progress and nicknames, and `npm run guidance` for hints and sound.

## License

See the [MIT license](LICENSE). The build includes the Three.js and font licenses in `dist/licenses.txt`.
