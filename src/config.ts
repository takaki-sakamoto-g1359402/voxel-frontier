export const GAME_TITLE = "Voxel Frontier";

export const WORLD_CONFIG = {
  seed: 421337,
  chunkSize: 16,
  height: 48,
  loadRadius: 3,
  unloadRadius: 5,
  rebuildsPerFrame: 2,
  maxRayDistance: 6.25
} as const;

export const PLAYER_CONFIG = {
  radius: 0.34,
  height: 1.76,
  eyeHeight: 1.58,
  walkSpeed: 5.2,
  sprintSpeed: 7.2,
  groundAcceleration: 18,
  airAcceleration: 7,
  jumpSpeed: 7.6,
  gravity: 23,
  maxFallSpeed: 32
} as const;

export const SAVE_CONFIG = {
  storageKey: "voxel-frontier:v1:world-edits",
  throttleMs: 700
} as const;
