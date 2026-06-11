import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import process from "node:process";

const root = process.cwd();

const requiredFiles = [
  ".github/workflows/deploy-pages.yml",
  "index.html",
  "package.json",
  "README.md",
  "LICENSE",
  "CHANGELOG.md",
  "AGENTS.md",
  "docs/COMMUNITY_POST.md",
  "docs/DEPLOYMENT_EVIDENCE.md",
  "public/screenshots/voxel-frontier-runtime.png",
  "public/screenshots/voxel-frontier-live.png",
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

const protectedNames = /\b(minecraft|mojang|microsoft)\b/i;
const disclaimerAllowlist = [
  /not affiliated|endorsed by|sponsored by|connected to/i,
  /legal note/i,
  /提携|後援|承認|関係がありません|法的メモ/
];
const scanTargets = [
  "index.html",
  "src",
  "public",
  "README.md",
  "docs/COMMUNITY_POST.md"
];

for (const file of collectTextFiles(scanTargets)) {
  const lines = readFileSync(path.join(root, file), "utf8").split(/\r?\n/);

  lines.forEach((line, index) => {
    if (!protectedNames.test(line)) {
      return;
    }

    if (disclaimerAllowlist.some((allowed) => allowed.test(line))) {
      return;
    }

    throw new Error(`Protected name appears outside an allowed disclaimer: ${file}:${index + 1}`);
  });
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

function collectTextFiles(targets) {
  const files = [];

  for (const target of targets) {
    const absolute = path.join(root, target);

    if (!existsSync(absolute)) {
      continue;
    }

    const stats = statSync(absolute);

    if (stats.isDirectory()) {
      for (const child of readdirSync(absolute)) {
        const childTarget = path.join(target, child);
        const childAbsolute = path.join(root, childTarget);
        const childStats = statSync(childAbsolute);

        if (childStats.isDirectory()) {
          files.push(...collectTextFiles([childTarget]));
        } else if (/\.(html|css|js|mjs|ts|tsx|json|md|svg)$/i.test(childTarget)) {
          files.push(childTarget);
        }
      }
    } else {
      files.push(target);
    }
  }

  return files;
}
