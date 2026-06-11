import type { BlockDefinition, BlockId } from "./types";

export const BLOCK_IDS = {
  Air: 0,
  Meadow: 1,
  Loam: 2,
  Slate: 3,
  Sunstone: 4,
  Duskwood: 5,
  Frostlite: 6
} as const;

export const BLOCKS: Record<BlockId, BlockDefinition> = {
  [BLOCK_IDS.Air]: {
    id: BLOCK_IDS.Air,
    key: "air",
    name: "Air",
    solid: false,
    atlasIndex: 0,
    baseColor: "#000000"
  },
  [BLOCK_IDS.Meadow]: {
    id: BLOCK_IDS.Meadow,
    key: "meadow",
    name: "Meadow Turf",
    solid: true,
    atlasIndex: 0,
    baseColor: "#5aa35e"
  },
  [BLOCK_IDS.Loam]: {
    id: BLOCK_IDS.Loam,
    key: "loam",
    name: "Umber Loam",
    solid: true,
    atlasIndex: 1,
    baseColor: "#7a5638"
  },
  [BLOCK_IDS.Slate]: {
    id: BLOCK_IDS.Slate,
    key: "slate",
    name: "Blue Slate",
    solid: true,
    atlasIndex: 2,
    baseColor: "#657385"
  },
  [BLOCK_IDS.Sunstone]: {
    id: BLOCK_IDS.Sunstone,
    key: "sunstone",
    name: "Sunstone",
    solid: true,
    atlasIndex: 3,
    baseColor: "#d59b3a"
  },
  [BLOCK_IDS.Duskwood]: {
    id: BLOCK_IDS.Duskwood,
    key: "duskwood",
    name: "Duskwood Plank",
    solid: true,
    atlasIndex: 4,
    baseColor: "#8b5b49"
  },
  [BLOCK_IDS.Frostlite]: {
    id: BLOCK_IDS.Frostlite,
    key: "frostlite",
    name: "Frostlite",
    solid: true,
    atlasIndex: 5,
    baseColor: "#9bd7dd"
  }
};

export const HOTBAR_BLOCKS: BlockId[] = [
  BLOCK_IDS.Meadow,
  BLOCK_IDS.Loam,
  BLOCK_IDS.Slate,
  BLOCK_IDS.Sunstone,
  BLOCK_IDS.Duskwood,
  BLOCK_IDS.Frostlite
];

export function getBlockDefinition(blockId: BlockId): BlockDefinition {
  return BLOCKS[blockId] ?? BLOCKS[BLOCK_IDS.Air];
}

export function isSolidBlock(blockId: BlockId): boolean {
  return getBlockDefinition(blockId).solid;
}
