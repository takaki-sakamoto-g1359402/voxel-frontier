import * as THREE from "three";
import { BLOCK_IDS, isSolidBlock } from "../blocks";
import { WORLD_CONFIG } from "../config";
import { blockKey, floorDiv, positiveModulo } from "../math";
import { createBlockAtlas } from "../render/textures";
import type { BlockId, PlayerAabb, Vec3i, VoxelHit } from "../types";
import { Chunk } from "./chunk";
import { TerrainGenerator } from "./generator";
import { buildChunkGeometry } from "./mesher";
import { WorldSave } from "./save";

const COLLISION_EPSILON = 0.0001;
const RAY_EPSILON = 0.000001;

export class VoxelWorld {
  readonly save = new WorldSave();
  private readonly generator = new TerrainGenerator();
  private readonly chunks = new Map<string, Chunk>();
  private readonly material: THREE.MeshStandardMaterial;
  private lastSaveStatus = "New world";

  constructor(private readonly scene: THREE.Scene) {
    this.material = new THREE.MeshStandardMaterial({
      map: createBlockAtlas(),
      roughness: 0.92,
      metalness: 0.02,
      fog: true
    });
    this.lastSaveStatus = this.save.load();
  }

  updateStreaming(center: THREE.Vector3): void {
    const centerChunkX = floorDiv(Math.floor(center.x), WORLD_CONFIG.chunkSize);
    const centerChunkZ = floorDiv(Math.floor(center.z), WORLD_CONFIG.chunkSize);

    for (let z = -WORLD_CONFIG.loadRadius; z <= WORLD_CONFIG.loadRadius; z += 1) {
      for (let x = -WORLD_CONFIG.loadRadius; x <= WORLD_CONFIG.loadRadius; x += 1) {
        this.ensureChunk(centerChunkX + x, centerChunkZ + z);
      }
    }

    for (const chunk of Array.from(this.chunks.values())) {
      if (
        Math.abs(chunk.cx - centerChunkX) > WORLD_CONFIG.unloadRadius ||
        Math.abs(chunk.cz - centerChunkZ) > WORLD_CONFIG.unloadRadius
      ) {
        this.disposeChunk(chunk);
      }
    }

    const dirty = Array.from(this.chunks.values())
      .filter((chunk) => chunk.dirty)
      .sort((a, b) => {
        const da = Math.abs(a.cx - centerChunkX) + Math.abs(a.cz - centerChunkZ);
        const db = Math.abs(b.cx - centerChunkX) + Math.abs(b.cz - centerChunkZ);
        return da - db;
      });

    for (const chunk of dirty.slice(0, WORLD_CONFIG.rebuildsPerFrame)) {
      this.rebuildChunk(chunk);
    }
  }

  getSpawnPosition(): THREE.Vector3 {
    const x = 8;
    const z = 8;
    return new THREE.Vector3(x + 0.5, this.generator.getHeight(x, z) + 1.1, z + 0.5);
  }

  getBlock(worldX: number, worldY: number, worldZ: number): BlockId {
    const x = Math.floor(worldX);
    const y = Math.floor(worldY);
    const z = Math.floor(worldZ);

    if (y < 0 || y >= WORLD_CONFIG.height) {
      return BLOCK_IDS.Air;
    }

    const edited = this.save.edits.get(blockKey(x, y, z));

    if (edited !== undefined) {
      return edited;
    }

    const chunk = this.chunks.get(Chunk.makeKey(floorDiv(x, WORLD_CONFIG.chunkSize), floorDiv(z, WORLD_CONFIG.chunkSize)));

    if (!chunk) {
      return this.generator.getNaturalBlock(x, y, z);
    }

    const localX = positiveModulo(x, WORLD_CONFIG.chunkSize);
    const localZ = positiveModulo(z, WORLD_CONFIG.chunkSize);
    return chunk.blocks[chunk.getIndex(localX, y, localZ)] ?? BLOCK_IDS.Air;
  }

  setBlock(position: Vec3i, blockId: BlockId): boolean {
    if (position.y < 0 || position.y >= WORLD_CONFIG.height) {
      return false;
    }

    const current = this.getBlock(position.x, position.y, position.z);

    if (current === blockId) {
      return false;
    }

    const chunkX = floorDiv(position.x, WORLD_CONFIG.chunkSize);
    const chunkZ = floorDiv(position.z, WORLD_CONFIG.chunkSize);
    const chunk = this.ensureChunk(chunkX, chunkZ);
    const localX = positiveModulo(position.x, WORLD_CONFIG.chunkSize);
    const localZ = positiveModulo(position.z, WORLD_CONFIG.chunkSize);
    chunk.blocks[chunk.getIndex(localX, position.y, localZ)] = blockId;

    const natural = this.generator.getNaturalBlock(position.x, position.y, position.z);
    this.save.set(position, blockId, natural);
    this.lastSaveStatus = `${this.save.edits.size} edits queued`;
    this.markDirtyAround(position);
    return true;
  }

  flushSave(): string {
    this.lastSaveStatus = this.save.flush();
    return this.lastSaveStatus;
  }

  getSaveStatus(): string {
    return this.save.getLastError() ?? this.lastSaveStatus;
  }

  getLoadedChunkCount(): number {
    return this.chunks.size;
  }

  aabbCollides(aabb: PlayerAabb): boolean {
    const minX = Math.floor(aabb.minX);
    const maxX = Math.floor(aabb.maxX - COLLISION_EPSILON);
    const minY = Math.floor(aabb.minY);
    const maxY = Math.floor(aabb.maxY - COLLISION_EPSILON);
    const minZ = Math.floor(aabb.minZ);
    const maxZ = Math.floor(aabb.maxZ - COLLISION_EPSILON);

    for (let x = minX; x <= maxX; x += 1) {
      for (let y = minY; y <= maxY; y += 1) {
        for (let z = minZ; z <= maxZ; z += 1) {
          if (isSolidBlock(this.getBlock(x, y, z))) {
            return true;
          }
        }
      }
    }

    return false;
  }

  canPlaceBlock(position: Vec3i, playerAabb: PlayerAabb): boolean {
    if (this.getBlock(position.x, position.y, position.z) !== BLOCK_IDS.Air) {
      return false;
    }

    return !aabbIntersectsBlock(playerAabb, position);
  }

  raycast(origin: THREE.Vector3, direction: THREE.Vector3, maxDistance = WORLD_CONFIG.maxRayDistance): VoxelHit | null {
    const dir = direction.clone().normalize();
    let x = Math.floor(origin.x);
    let y = Math.floor(origin.y);
    let z = Math.floor(origin.z);
    const stepX = Math.sign(dir.x);
    const stepY = Math.sign(dir.y);
    const stepZ = Math.sign(dir.z);
    const invX = stepX !== 0 ? Math.abs(1 / dir.x) : Number.POSITIVE_INFINITY;
    const invY = stepY !== 0 ? Math.abs(1 / dir.y) : Number.POSITIVE_INFINITY;
    const invZ = stepZ !== 0 ? Math.abs(1 / dir.z) : Number.POSITIVE_INFINITY;
    let tMaxX = stepX === 0 ? Number.POSITIVE_INFINITY : (stepX > 0 ? x + 1 - origin.x : origin.x - x) * invX;
    let tMaxY = stepY === 0 ? Number.POSITIVE_INFINITY : (stepY > 0 ? y + 1 - origin.y : origin.y - y) * invY;
    let tMaxZ = stepZ === 0 ? Number.POSITIVE_INFINITY : (stepZ > 0 ? z + 1 - origin.z : origin.z - z) * invZ;
    let distance = 0;
    const normal: Vec3i = { x: 0, y: 0, z: 0 };

    while (distance <= maxDistance) {
      const blockId = this.getBlock(x, y, z);

      if (isSolidBlock(blockId)) {
        return {
          position: { x, y, z },
          normal: { ...normal },
          blockId,
          distance
        };
      }

      if (tMaxX <= tMaxY + RAY_EPSILON && tMaxX <= tMaxZ + RAY_EPSILON) {
        x += stepX;
        distance = Math.max(0, tMaxX);
        tMaxX += invX;
        normal.x = -stepX;
        normal.y = 0;
        normal.z = 0;
      } else if (tMaxY <= tMaxZ + RAY_EPSILON) {
        y += stepY;
        distance = Math.max(0, tMaxY);
        tMaxY += invY;
        normal.x = 0;
        normal.y = -stepY;
        normal.z = 0;
      } else {
        z += stepZ;
        distance = Math.max(0, tMaxZ);
        tMaxZ += invZ;
        normal.x = 0;
        normal.y = 0;
        normal.z = -stepZ;
      }
    }

    return null;
  }

  private ensureChunk(cx: number, cz: number): Chunk {
    const key = Chunk.makeKey(cx, cz);
    const existing = this.chunks.get(key);

    if (existing) {
      return existing;
    }

    const chunk = new Chunk(cx, cz, this.generator.generateChunk(cx, cz));
    this.applySavedEditsToChunk(chunk);
    this.chunks.set(key, chunk);
    return chunk;
  }

  private applySavedEditsToChunk(chunk: Chunk): void {
    const { chunkSize } = WORLD_CONFIG;
    const minX = chunk.cx * chunkSize;
    const minZ = chunk.cz * chunkSize;
    const maxX = minX + chunkSize - 1;
    const maxZ = minZ + chunkSize - 1;

    for (const [key, blockId] of this.save.edits) {
      const [x, y, z] = key.split(",").map(Number);

      if (x < minX || x > maxX || z < minZ || z > maxZ || y < 0 || y >= WORLD_CONFIG.height) {
        continue;
      }

      chunk.blocks[chunk.getIndex(positiveModulo(x, chunkSize), y, positiveModulo(z, chunkSize))] = blockId;
    }
  }

  private rebuildChunk(chunk: Chunk): void {
    if (chunk.mesh) {
      this.scene.remove(chunk.mesh);
      chunk.mesh.geometry.dispose();
    }

    const geometry = buildChunkGeometry(chunk, (x, y, z) => this.getBlock(x, y, z));
    const mesh = new THREE.Mesh(geometry, this.material);
    mesh.position.set(chunk.cx * WORLD_CONFIG.chunkSize, 0, chunk.cz * WORLD_CONFIG.chunkSize);
    mesh.frustumCulled = true;
    this.scene.add(mesh);
    chunk.mesh = mesh;
    chunk.dirty = false;
  }

  private disposeChunk(chunk: Chunk): void {
    if (chunk.mesh) {
      this.scene.remove(chunk.mesh);
      chunk.mesh.geometry.dispose();
      chunk.mesh = null;
    }

    this.chunks.delete(chunk.key);
  }

  private markDirtyAround(position: Vec3i): void {
    const chunkX = floorDiv(position.x, WORLD_CONFIG.chunkSize);
    const chunkZ = floorDiv(position.z, WORLD_CONFIG.chunkSize);
    const localX = positiveModulo(position.x, WORLD_CONFIG.chunkSize);
    const localZ = positiveModulo(position.z, WORLD_CONFIG.chunkSize);

    this.markChunkDirty(chunkX, chunkZ);

    if (localX === 0) {
      this.markChunkDirty(chunkX - 1, chunkZ);
    }
    if (localX === WORLD_CONFIG.chunkSize - 1) {
      this.markChunkDirty(chunkX + 1, chunkZ);
    }
    if (localZ === 0) {
      this.markChunkDirty(chunkX, chunkZ - 1);
    }
    if (localZ === WORLD_CONFIG.chunkSize - 1) {
      this.markChunkDirty(chunkX, chunkZ + 1);
    }
  }

  private markChunkDirty(cx: number, cz: number): void {
    const chunk = this.chunks.get(Chunk.makeKey(cx, cz));

    if (chunk) {
      chunk.dirty = true;
    }
  }
}

function aabbIntersectsBlock(aabb: PlayerAabb, block: Vec3i): boolean {
  return (
    aabb.minX < block.x + 1 &&
    aabb.maxX > block.x &&
    aabb.minY < block.y + 1 &&
    aabb.maxY > block.y &&
    aabb.minZ < block.z + 1 &&
    aabb.maxZ > block.z
  );
}
