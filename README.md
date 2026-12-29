# Last Delivery

A comic-book story game for the laptop, with a phone (or keyboard) as the controller.

## Try it here

    npm install
    npm run play

Then open http://localhost:3000.

## What is where

- `game/` is the game itself, exactly as it was made. The build never changes it.
- `web/` is the front page, plus `site.js`, which gives each laptop its pairing code.
- `build.js` puts the two together in `dist/`. It lists every small change made for the website.
- `server.js` serves `dist/` and passes messages between a laptop and its phone.
- `npm test -- https://your-address` checks a running site.

## Progress

Saved in each player's own browser, with two older copies beside it. Nothing about players is kept on the server.

## A new version of the game

Replace what is in `game/` with the new game folder, then run `npm run build`. If the new version changed
a place the website needs, the build stops and says which one.

## On Render

New > Blueprint, then pick this repository. The settings are in `render.yaml`. Every push redeploys.
