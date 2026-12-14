# openGym for Voyra

This is a non-commercial, local-only web fork of [openGym v1.4.7](https://github.com/DuarteSantos8/openGym/tree/30ae44c570373143a8c774d5ed0b056cc6c71c7b), modified on 2026-12-14. Copyright © 2026 Duarte Santos and contributors. The modified program is distributed under GNU AGPL v3.0. It comes without warranty.

The Voyra changes use a real, initially empty local profile, Simplified Chinese defaults, a compact phone home screen, on-demand exercise details and a service worker confined to this app. The web app has no account service, cloud sync, AI coach or native watch connection. Use Settings → Data & backup before clearing browser data.

## Build from the source download

The archive contains the patched web sources, shared code, dependency lockfile, original notices and build instructions. Use Node 22.12+ or 24 and npm. From the extracted directory run

```sh
cd frontend
npm ci --ignore-scripts
npm run build
```

Serve the resulting `frontend/dist/` at `/opengym/` with a trailing slash. The media is separately licensed and excluded from the source download. For a non-commercial fork of openGym only, keep the original, unmodified `catalogue/media/` directory from the pinned upstream release, including its NOTICE.md, under `frontend/dist/exercise-media/`. Keep the source download at `source.tar.gz` and the notices at `NOTICE.txt` and `LICENSE.txt` in the served directory. See the included NOTICE.md for the Gym visual restrictions. A commercial deployment needs its own media licence.

## Build from the Voyra checkout

Run `npm run build:opengym` or the usual `npm run build`. The build checks the upstream archive before unpacking, applies `voyra.patch` and publishes the app, matching source archive and notices. The first build needs access to GitHub and npm as well as Git, curl and tar. Further builds reuse the verified archive in `output/opengym/`. Edit the patch or regenerate it against the pinned source. Never put personal records or environment files in the app directory.
