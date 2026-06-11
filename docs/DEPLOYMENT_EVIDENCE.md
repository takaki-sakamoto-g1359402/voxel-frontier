# Deployment Evidence

## 2026-06-12

- Repository: https://github.com/takaki-sakamoto-g1359402/voxel-frontier
- Live playable URL: https://takaki-sakamoto-g1359402.github.io/voxel-frontier/
- GitHub Actions run: https://github.com/takaki-sakamoto-g1359402/voxel-frontier/actions/runs/27363259519
- Verified commit: `1736b9a93b10af2262482c52e52d507769d3982f`

Verification performed:

- GitHub Pages returned HTTP 200 for the live playable URL.
- The deployed HTML includes the `Voxel Frontier` title, `game-canvas`, stylesheet, and bundled JavaScript asset.
- Browser runtime check confirmed:
  - `document.title` is `Voxel Frontier`.
  - The WebGL canvas exists.
  - The fatal error panel is not visible.
  - HUD showed `FPS 60`, `Chunks 49`, and a player position.
  - Hotbar showed six block types: Meadow Turf, Umber Loam, Blue Slate, Sunstone, Duskwood Plank, and Frostlite.

Live verification screenshot:

![Voxel Frontier live deployment screenshot](../public/screenshots/voxel-frontier-live.png)
