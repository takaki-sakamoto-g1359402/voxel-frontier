import { BLOCK_IDS } from "../blocks";
import { WORLD_CONFIG } from "../config";
import type { BlockId } from "../types";
import { ValueNoise2D } from "./noise";

export class TerrainGenerator {
  private readonly noise = new ValueNoise2D(WORLD_CONFIG.seed);

  getHeight(worldX: number, worldZ: number): number {
    const broad = this.noise.fractal(worldX, worldZ, 0.028, 4);
    const detail = this.noise.fractal(worldX + 311, worldZ - 149, 0.095, 3);
    const ridge = 1 - Math.abs(this.noise.sample(worldX, worldZ, 0.018, WORLD_CONFIG.seed + 71) * 2 - 1);
    const height = 10 + broad * 12 + detail * 3 + ridge * 5;
    return Math.max(4, Math.min(WORLD_CONFIG.height - 7, Math.floor(height)));
  }

  getNaturalBlock(worldX: number, worldY: number, worldZ: number): BlockId {
    if (worldY < 0 || worldY >= WORLD_CONFIG.height) {
      return BLOCK_IDS.Air;
    }

    const terrainHeight = this.getHeight(worldX, worldZ);

    if (worldY > terrainHeight) {
      return BLOCK_IDS.Air;
    }

    if (worldY === terrainHeight) {
      return BLOCK_IDS.Meadow;
    }

    if (worldY >= terrainHeight - 2) {
      return BLOCK_IDS.Loam;
    }

    const sunstonePocket = this.noise.hash2(worldX, worldZ + worldY * 13, WORLD_CONFIG.seed + 503);

    if (worldY > 6 && worldY < terrainHeight - 3 && sunstonePocket > 0.986) {
      return BLOCK_IDS.Sunstone;
    }

    return BLOCK_IDS.Slate;
  }

  generateChunk(cx: number, cz: number): Uint8Array {
    const { chunkSize, height } = WORLD_CONFIG;
    const blocks = new Uint8Array(chunkSize * height * chunkSize);

    for (let x = 0; x < chunkSize; x += 1) {
      for (let z = 0; z < chunkSize; z += 1) {
        const worldX = cx * chunkSize + x;
        const worldZ = cz * chunkSize + z;
        const terrainHeight = this.getHeight(worldX, worldZ);

        for (let y = 0; y <= terrainHeight; y += 1) {
          blocks[this.getIndex(x, y, z)] = this.getNaturalBlock(worldX, y, worldZ);
        }

        this.placeFrontierAccent(blocks, x, terrainHeight, z, worldX, worldZ);
      }
    }

    return blocks;
  }

  private placeFrontierAccent(
    blocks: Uint8Array,
    localX: number,
    terrainHeight: number,
    localZ: number,
    worldX: number,
    worldZ: number
  ): void {
    if (terrainHeight + 2 >= WORLD_CONFIG.height) {
      return;
    }

    const accentChance = this.noise.hash2(worldX, worldZ, WORLD_CONFIG.seed + 907);

    if (accentChance > 0.988) {
      blocks[this.getIndex(localX, terrainHeight + 1, localZ)] = BLOCK_IDS.Frostlite;
      return;
    }

    if (accentChance < 0.012) {
      blocks[this.getIndex(localX, terrainHeight + 1, localZ)] = BLOCK_IDS.Duskwood;
      blocks[this.getIndex(localX, terrainHeight + 2, localZ)] = BLOCK_IDS.Duskwood;
    }
  }

  getIndex(x: number, y: number, z: number): number {
    return y * WORLD_CONFIG.chunkSize * WORLD_CONFIG.chunkSize + z * WORLD_CONFIG.chunkSize + x;
  }
}
