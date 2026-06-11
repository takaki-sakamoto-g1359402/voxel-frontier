import * as THREE from "three";
import { getBlockDefinition, isSolidBlock } from "../blocks";
import { WORLD_CONFIG } from "../config";
import type { BlockId } from "../types";
import type { Chunk } from "./chunk";

const FACE_DEFS = [
  {
    normal: [1, 0, 0],
    corners: [
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
      [1, 0, 1]
    ]
  },
  {
    normal: [-1, 0, 0],
    corners: [
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
      [0, 0, 0]
    ]
  },
  {
    normal: [0, 1, 0],
    corners: [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0]
    ]
  },
  {
    normal: [0, -1, 0],
    corners: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1]
    ]
  },
  {
    normal: [0, 0, 1],
    corners: [
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
      [0, 0, 1]
    ]
  },
  {
    normal: [0, 0, -1],
    corners: [
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
      [1, 0, 0]
    ]
  }
] as const;

const TILE_COUNT = 6;
const TILE_PADDING = 0.002;

export function buildChunkGeometry(
  chunk: Chunk,
  getBlockAt: (x: number, y: number, z: number) => BlockId
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const { chunkSize, height } = WORLD_CONFIG;
  const worldOffsetX = chunk.cx * chunkSize;
  const worldOffsetZ = chunk.cz * chunkSize;

  for (let x = 0; x < chunkSize; x += 1) {
    for (let y = 0; y < height; y += 1) {
      for (let z = 0; z < chunkSize; z += 1) {
        const blockId = chunk.blocks[chunk.getIndex(x, y, z)];

        if (!isSolidBlock(blockId)) {
          continue;
        }

        const worldX = worldOffsetX + x;
        const worldZ = worldOffsetZ + z;

        for (const face of FACE_DEFS) {
          const neighbor = getBlockAt(
            worldX + face.normal[0],
            y + face.normal[1],
            worldZ + face.normal[2]
          );

          if (isSolidBlock(neighbor)) {
            continue;
          }

          const vertexBase = positions.length / 3;
          const tile = getBlockDefinition(blockId).atlasIndex;
          const minU = tile / TILE_COUNT + TILE_PADDING;
          const maxU = (tile + 1) / TILE_COUNT - TILE_PADDING;
          const minV = TILE_PADDING;
          const maxV = 1 - TILE_PADDING;
          const faceUvs = [
            [minU, minV],
            [minU, maxV],
            [maxU, maxV],
            [maxU, minV]
          ];

          face.corners.forEach((corner, index) => {
            positions.push(x + corner[0], y + corner[1], z + corner[2]);
            normals.push(face.normal[0], face.normal[1], face.normal[2]);
            uvs.push(faceUvs[index][0], faceUvs[index][1]);
          });

          indices.push(vertexBase, vertexBase + 1, vertexBase + 2, vertexBase, vertexBase + 2, vertexBase + 3);
        }
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();
  return geometry;
}
