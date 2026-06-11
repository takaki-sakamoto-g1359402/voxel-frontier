# Voxel Frontier

Voxel Frontier is an original browser-playable voxel sandbox MVP built with Vite, TypeScript, and Three.js. It focuses on a small, maintainable first playable: chunked terrain, first-person movement, block editing, a hotbar, and local save/load.

![Voxel Frontier runtime screenshot](public/screenshots/voxel-frontier-runtime.png)

Generated concept preview:

![Generated Voxel Frontier preview](public/screenshots/voxel-frontier-preview.svg)

## Live Build

- Playable URL: https://takaki-sakamoto-g1359402.github.io/voxel-frontier/
- Repository URL: https://github.com/takaki-sakamoto-g1359402/voxel-frontier

## Features

- First-person 3D voxel world with chunk-based procedural terrain.
- Original procedural block texture atlas generated at runtime.
- WASD movement, mouse look, jump, gravity, and terrain collision.
- Left click removes the targeted block.
- Right click places the selected hotbar block.
- Six block hotbar with number-key and mouse-wheel selection.
- Sky color, lighting, fog, crosshair, pause/help overlay, FPS/debug info.
- localStorage save/load for block edits.
- Responsive canvas and startup error panel.

## Controls

| Action | Input |
| --- | --- |
| Move | WASD |
| Look | Mouse |
| Jump | Space |
| Sprint | Shift |
| Remove block | Left click |
| Place block | Right click |
| Select block | 1-6 or mouse wheel |
| Help overlay | H |
| Save immediately | Ctrl/Cmd+S |
| Release mouse / pause | Escape |

## Local Setup

```bash
npm install
npm run dev
```

Then open the local URL printed by Vite.

## Build, Preview, And Validate

```bash
npm run build
npm run preview
npm test
```

`npm test` checks required release files, validates key package scripts, scans runtime source for protected names, and runs a production build.

## Screenshot Instructions

The repository includes `public/screenshots/voxel-frontier-runtime.png` as a browser-captured runtime screenshot and `public/screenshots/voxel-frontier-preview.svg` as a generated preview. To capture a fresh runtime screenshot, run `npm run dev`, open the Vite URL, enter the world, and capture the browser window after chunks finish loading.

## Deployment

The app is static after `npm run build`, and `dist/` can be deployed to GitHub Pages, Vercel, Netlify, or Cloudflare Pages. The Vite base path is `./` so the build can run from a project subpath such as GitHub Pages.

This repo includes `.github/workflows/deploy-pages.yml` for GitHub Pages. After the public repository exists, enable Pages with GitHub Actions as the source, then push `main`.

## Legal Note

Voxel Frontier is an original voxel sandbox prototype. It is not affiliated with, endorsed by, sponsored by, or connected to Minecraft, Mojang, or Microsoft. This project does not use protected names, logos, copied textures, sounds, UI, characters, or copyrighted assets from those entities.
