import { SAVE_CONFIG } from "../config";
import { blockKey } from "../math";
import type { BlockId, Vec3i } from "../types";

type SerializedEdit = [number, number, number, BlockId];

export class WorldSave {
  readonly edits = new Map<string, BlockId>();
  private saveTimer: number | null = null;
  private lastError: string | null = null;

  load(): string {
    try {
      const raw = localStorage.getItem(SAVE_CONFIG.storageKey);

      if (!raw) {
        return "New world";
      }

      const entries = JSON.parse(raw) as SerializedEdit[];
      this.edits.clear();

      for (const [x, y, z, id] of entries) {
        this.edits.set(blockKey(x, y, z), id);
      }

      return `Loaded ${this.edits.size} saved edits`;
    } catch (error) {
      this.lastError = error instanceof Error ? error.message : "Unknown localStorage load error";
      console.warn("World save load failed:", error);
      return "Save load failed; using generated terrain";
    }
  }

  set(position: Vec3i, blockId: BlockId, naturalBlockId: BlockId): void {
    const key = blockKey(position.x, position.y, position.z);

    if (blockId === naturalBlockId) {
      this.edits.delete(key);
    } else {
      this.edits.set(key, blockId);
    }

    this.queueSave();
  }

  flush(): string {
    if (this.saveTimer !== null) {
      window.clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }

    try {
      const entries: SerializedEdit[] = [];

      for (const [key, blockId] of this.edits) {
        const [x, y, z] = key.split(",").map(Number);
        entries.push([x, y, z, blockId]);
      }

      localStorage.setItem(SAVE_CONFIG.storageKey, JSON.stringify(entries));
      this.lastError = null;
      return `Saved ${entries.length} edits`;
    } catch (error) {
      this.lastError = error instanceof Error ? error.message : "Unknown localStorage save error";
      console.warn("World save failed:", error);
      return "Save failed; localStorage may be unavailable";
    }
  }

  getLastError(): string | null {
    return this.lastError;
  }

  private queueSave(): void {
    if (this.saveTimer !== null) {
      return;
    }

    this.saveTimer = window.setTimeout(() => {
      this.flush();
    }, SAVE_CONFIG.throttleMs);
  }
}
