Javascript BoulderDash
======================

An HTML5 Boulderdash game, built with React, TypeScript and Vite.

 * original game by Jake Gordon: [source](https://github.com/jakesgordon/javascript-boulderdash), [how it works](https://jakesgordon.com/writing/javascript-boulderdash/)

Development
===========

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev        # start the dev server with hot reload
npm run build      # type-check and build to dist/
npm run preview    # serve the production build
npm test           # run the unit tests
npm run lint       # lint with oxlint
npm run check      # lint, type-check and test
```

The build uses relative asset paths, so `dist/` can be served from any folder (GitHub Pages included).

Layout
======

 * `src/game/` - the game itself, independent of React: cave decoder, game logic, canvas renderer, input and main loop
 * `src/components/` - the React screens: the game and the instructions
 * `src/assets/` - sprite sheet and instruction icons

Controls
========

 * **Arrow keys** move Rockford
 * **Space** + arrow digs or grabs without moving
 * **PageUp** / **PageDown** change level
 * **Escape** restarts the level

License
=======

[MIT](http://en.wikipedia.org/wiki/MIT_License) license.
