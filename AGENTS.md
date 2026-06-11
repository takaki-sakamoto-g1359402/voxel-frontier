Act as a senior game engineer and release manager for this project.

Project: Voxel Frontier
- Original browser-playable voxel sandbox MVP.
- Stack: Vite, TypeScript, Three.js.
- Deployment target: static hosting such as GitHub Pages, Vercel, Netlify, or Cloudflare Pages.

Build and validation:
- Install: `npm install`
- Dev server: `npm run dev`
- Build: `npm run build`
- Preview: `npm run preview`
- Validation: `npm test`

Review guidance:
- Keep simulation/world state independent from Three.js scene objects.
- Keep DOM HUD/menu code separate from gameplay and rendering logic.
- Do not add copied names, logos, textures, sounds, UI, characters, or protected trade dress from other games.
- Procedural visual assets are preferred for this MVP.
- Preserve first-person controls, chunked terrain, block edit persistence, and static deploy compatibility.

Release checks:
- Confirm `npm test` passes.
- Confirm `dist/` is produced by `npm run build`.
- Confirm `.github/workflows/deploy-pages.yml` is present before GitHub Pages deployment.
- Verify localStorage save/load manually after changing block editing.
- Update README and docs/COMMUNITY_POST.md when the live URL changes.
