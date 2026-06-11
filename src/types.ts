export interface Vec3i {
  x: number;
  y: number;
  z: number;
}

export type BlockId = number;

export interface BlockDefinition {
  id: BlockId;
  key: string;
  name: string;
  solid: boolean;
  atlasIndex: number;
  baseColor: string;
}

export interface VoxelHit {
  position: Vec3i;
  normal: Vec3i;
  blockId: BlockId;
  distance: number;
}

export interface PlayerAabb {
  minX: number;
  minY: number;
  minZ: number;
  maxX: number;
  maxY: number;
  maxZ: number;
}
