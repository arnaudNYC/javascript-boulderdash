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

Deployment
==========

Every push to `master` deploys the game to GitHub Pages (`.github/workflows/deploy.yml`), at
`https://<owner>.github.io/<repo>/`. One-time setup: in the repository's Settings > Pages, set
Source to "GitHub Actions". The workflow can also be run by hand from the Actions tab.

### Hosting elsewhere

The app uses clean URLs (`/help`), so the web server must answer any unknown path with `index.html`
and let the app route it. `pnpm dev` and `pnpm preview` already do this. On a static host, configure
a fallback to `index.html` (Netlify `_redirects`, Vercel `rewrites`, nginx `try_files`; on GitHub
Pages, copy `dist/index.html` to `dist/404.html`).

The build assumes it is served from the site root. To serve it from a sub-folder, build with
`BASE_PATH=/folder/ pnpm build`.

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

On touch screens (phones and tablets) on-screen controls appear instead: a pad to hold and slide on,
a **Grab** button, and a **Restart** button.

License
=======

[MIT](http://en.wikipedia.org/wiki/MIT_License) license.
