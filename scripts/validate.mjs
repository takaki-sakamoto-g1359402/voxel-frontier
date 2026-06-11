import { existsSync, readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import process from "node:process";

const root = process.cwd();

const requiredFiles = [
  "index.html",
  "package.json",
  "README.md",
  "LICENSE",
  "CHANGELOG.md",
  "AGENTS.md",
  "docs/COMMUNITY_POST.md",
  "public/screenshots/voxel-frontier-preview.svg",
  "src/game.ts",
  "src/world/world.ts",
  "src/player/player.ts"
];

for (const file of requiredFiles) {
  const absolute = path.join(root, file);

  if (!existsSync(absolute)) {
    throw new Error(`Missing required file: ${file}`);
  }
}

const packageJson = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));

for (const script of ["dev", "build", "preview", "test"]) {
  if (!packageJson.scripts?.[script]) {
    throw new Error(`Missing package script: ${script}`);
  }
}

if (!packageJson.dependencies?.three) {
  throw new Error("Three.js dependency is required.");
}

const sourceText = [
  "src/game.ts",
  "src/world/world.ts",
  "src/world/generator.ts",
  "src/render/textures.ts"
]
  .map((file) => readFileSync(path.join(root, file), "utf8"))
  .join("\n");

for (const forbidden of ["Minecraft", "Mojang", "Microsoft"]) {
  if (sourceText.includes(forbidden)) {
    throw new Error(`Protected name appears in runtime source: ${forbidden}`);
  }
}

const build = spawnSync("npm", ["run", "build"], {
  cwd: root,
  stdio: "inherit",
  shell: process.platform === "win32"
});

if (build.status !== 0) {
  throw new Error("Build failed.");
}

for (const output of ["dist/index.html"]) {
  if (!existsSync(path.join(root, output))) {
    throw new Error(`Build output missing: ${output}`);
  }
}

console.log("Validation passed: key files exist, runtime source avoids protected names, and build succeeds.");
