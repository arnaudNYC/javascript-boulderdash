Javascript BoulderDash
======================

An HTML5 Boulderdash game, built with React, TypeScript and Vite.

 * original game by Jake Gordon: [source](https://github.com/jakesgordon/javascript-boulderdash), [how it works](https://jakesgordon.com/writing/javascript-boulderdash/)

Development
===========

Requires Node.js 26 LTS (see `.nvmrc`; `nvm use` picks it up) and pnpm 12
(pinned in `package.json`; install with `npm install -g pnpm@12`).

```sh
pnpm install
pnpm dev           # start the dev server with hot reload
pnpm build         # type-check and build to dist/
pnpm preview       # serve the production build
pnpm test          # run the unit tests
pnpm lint          # lint with oxlint
pnpm check         # lint, type-check and test
```

The build uses relative asset paths, so `dist/` can be served from any folder (GitHub Pages included).

Layout
======

 * `src/game/` - the game itself, independent of React: cave decoder, game logic, canvas renderer, input and main loop
 * `src/components/` - the React screens: the game and the instructions, routed with React Router (`src/App.tsx`)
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
