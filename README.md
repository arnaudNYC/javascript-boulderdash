Javascript BoulderDash
======================

An HTML5 Boulderdash game, built with React, TypeScript and Vite.

**Play it: https://arnaudnyc.github.io/javascript-boulderdash/** (keyboard on desktop, touch controls on phones and tablets)

 * original game by Jake Gordon: [source](https://github.com/jakesgordon/javascript-boulderdash), [how it works](https://jakesgordon.com/writing/javascript-boulderdash/)

What's changed from the original
================================

This fork keeps the original game, its 20 caves and its rules, and modernises everything around it:

 * **React + TypeScript + Vite** ([#1](https://github.com/arnaudNYC/javascript-boulderdash/pull/1)): the
   game engine is ported to typed modules in `src/game/`, with React rendering the game and instructions
   screens. The caves decode identically to the original. Adds a Vite build, Vitest unit tests, oxlint and CI.
   Small behaviour changes: holding Up no longer plays Rockford's idle animation, held keys are released
   when the window loses focus, and the saved level uses a new storage key.
 * **Node 26 LTS and pnpm 12**: versions pinned in `.nvmrc` and `package.json`, and enforced on install.
 * **React Router with clean URLs** ([#2](https://github.com/arnaudNYC/javascript-boulderdash/pull/2)): the
   instructions live at `/help`; old `#/help` links still work.
 * **Automatic deployment** ([#3](https://github.com/arnaudNYC/javascript-boulderdash/pull/3)): every push
   to `master` is tested, built and published to GitHub Pages, and every pull request gets its own preview
   address.
 * **Faster drawing** ([#4](https://github.com/arnaudNYC/javascript-boulderdash/pull/4)): sprites are
   scaled once per level and screen size instead of on every draw (a TODO from the original), making
   full-cave redraws about a third faster in testing.
 * **Touch controls** ([#4](https://github.com/arnaudNYC/javascript-boulderdash/pull/4)): on phones and
   tablets, an on-screen pad plus Grab and Restart buttons, with the layout fitted to the screen in
   portrait and landscape.
 * **Scrolling camera**: on small screens the view zooms in and follows Rockford instead of shrinking the
   whole cave to fit; desktop still shows the whole cave.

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
https://arnaudnyc.github.io/javascript-boulderdash/ (in general `https://<owner>.github.io/<repo>/`).
The workflow can also be run by hand from the Actions tab.

Both workflows publish to the `gh-pages` branch: the live site at its root, PR previews under `pr-preview/`.
One-time setup: in the repository's Settings > Pages, set Source to "Deploy from a branch", branch `gh-pages`, folder `/ (root)`.

### Pull request previews

Every pull request is built and published to its own address, such as
`https://arnaudnyc.github.io/javascript-boulderdash/pr-preview/pr-6/` (`.github/workflows/preview.yml`).
A comment on the PR links to it, it updates on every push, and it is deleted when the PR is closed or merged.

Limitations:

 * Refreshing a page other than the start page inside a preview (e.g. `.../pr-6/help`) lands on the live
   site's start page, because GitHub Pages has a single "page not found" fallback. Navigating there from the
   game works.
 * Previews need write access to the repository, so they only run for PRs from branches of this repository,
   not from forks.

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
a **Grab** button, and a **Restart** button. When the whole cave would be too small to play, as on a
phone, the view zooms in to about 20 columns and scrolls to follow Rockford, as the original C64 game did.

License
=======

[MIT](http://en.wikipedia.org/wiki/MIT_License) license.
