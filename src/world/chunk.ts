import * as THREE from "three";
import { WORLD_CONFIG } from "../config";

export class Chunk {
  readonly key: string;
  mesh: THREE.Mesh | null = null;
  dirty = true;

  constructor(
    readonly cx: number,
    readonly cz: number,
    readonly blocks: Uint8Array
  ) {
    this.key = Chunk.makeKey(cx, cz);
  }

  static makeKey(cx: number, cz: number): string {
    return `${cx},${cz}`;
  }

  getIndex(x: number, y: number, z: number): number {
    return y * WORLD_CONFIG.chunkSize * WORLD_CONFIG.chunkSize + z * WORLD_CONFIG.chunkSize + x;
  }
}
