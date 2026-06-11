import * as THREE from "three";
import { BLOCK_IDS, BLOCKS } from "../blocks";

const TILE_SIZE = 48;
const TILE_COUNT = 6;

export function createBlockAtlas(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = TILE_SIZE * TILE_COUNT;
  canvas.height = TILE_SIZE;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Could not create procedural block texture atlas.");
  }

  drawTile(context, 0, BLOCKS[BLOCK_IDS.Meadow].baseColor, "meadow");
  drawTile(context, 1, BLOCKS[BLOCK_IDS.Loam].baseColor, "loam");
  drawTile(context, 2, BLOCKS[BLOCK_IDS.Slate].baseColor, "slate");
  drawTile(context, 3, BLOCKS[BLOCK_IDS.Sunstone].baseColor, "sunstone");
  drawTile(context, 4, BLOCKS[BLOCK_IDS.Duskwood].baseColor, "duskwood");
  drawTile(context, 5, BLOCKS[BLOCK_IDS.Frostlite].baseColor, "frostlite");

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestMipmapNearestFilter;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function drawTile(
  context: CanvasRenderingContext2D,
  tileIndex: number,
  baseColor: string,
  pattern: "meadow" | "loam" | "slate" | "sunstone" | "duskwood" | "frostlite"
): void {
  const x = tileIndex * TILE_SIZE;
  context.fillStyle = baseColor;
  context.fillRect(x, 0, TILE_SIZE, TILE_SIZE);

  const rng = seeded(tileIndex * 193 + 17);

  for (let i = 0; i < 95; i += 1) {
    const px = x + Math.floor(rng() * TILE_SIZE);
    const py = Math.floor(rng() * TILE_SIZE);
    const size = 1 + Math.floor(rng() * 3);
    context.fillStyle = rng() > 0.5 ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.14)";
    context.fillRect(px, py, size, size);
  }

  if (pattern === "meadow") {
    context.fillStyle = "rgba(220,255,182,0.34)";
    for (let i = 0; i < 18; i += 1) {
      const px = x + Math.floor(rng() * TILE_SIZE);
      const py = Math.floor(rng() * TILE_SIZE);
      context.fillRect(px, py, 1, 5);
    }
  }

  if (pattern === "slate") {
    context.strokeStyle = "rgba(20,31,42,0.32)";
    context.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      context.beginPath();
      context.moveTo(x + rng() * TILE_SIZE, rng() * TILE_SIZE);
      context.lineTo(x + rng() * TILE_SIZE, rng() * TILE_SIZE);
      context.stroke();
    }
  }

  if (pattern === "sunstone") {
    const gradient = context.createRadialGradient(
      x + TILE_SIZE * 0.5,
      TILE_SIZE * 0.45,
      2,
      x + TILE_SIZE * 0.5,
      TILE_SIZE * 0.5,
      TILE_SIZE * 0.66
    );
    gradient.addColorStop(0, "rgba(255,241,148,0.82)");
    gradient.addColorStop(1, "rgba(120,64,18,0)");
    context.fillStyle = gradient;
    context.fillRect(x, 0, TILE_SIZE, TILE_SIZE);
  }

  if (pattern === "duskwood") {
    context.strokeStyle = "rgba(52,30,23,0.45)";
    context.lineWidth = 2;
    for (let py = 8; py < TILE_SIZE; py += 10) {
      context.beginPath();
      context.moveTo(x, py);
      context.lineTo(x + TILE_SIZE, py + Math.sin(py) * 2);
      context.stroke();
    }
  }

  if (pattern === "frostlite") {
    context.strokeStyle = "rgba(241,255,255,0.58)";
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(x + 8, 8);
    context.lineTo(x + 40, 40);
    context.moveTo(x + 40, 8);
    context.lineTo(x + 8, 40);
    context.stroke();
  }

  context.strokeStyle = "rgba(0,0,0,0.28)";
  context.lineWidth = 2;
  context.strokeRect(x + 1, 1, TILE_SIZE - 2, TILE_SIZE - 2);
}

function seeded(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = Math.imul(value + 0x6d2b79f5, 1);
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
