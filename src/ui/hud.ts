import { getBlockDefinition, HOTBAR_BLOCKS } from "../blocks";
import type { BlockId, VoxelHit } from "../types";

export class HudController {
  private readonly hotbar = requireElement("hotbar");
  private readonly saveStatus = requireElement("save-status");
  private readonly fpsReadout = requireElement("fps-readout");
  private readonly chunkReadout = requireElement("chunk-readout");
  private readonly positionReadout = requireElement("position-readout");
  private readonly targetReadout = requireElement("target-readout");
  private readonly pauseOverlay = requireElement("pause-overlay");
  private readonly playButton = requireButton("play-button");
  private readonly errorPanel = requireElement("error-panel");
  private readonly errorMessage = requireElement("error-message");

  constructor(onPlay: () => void) {
    this.playButton.addEventListener("click", onPlay);
  }

  renderHotbar(selectedBlock: BlockId): void {
    this.hotbar.innerHTML = "";

    HOTBAR_BLOCKS.forEach((blockId, index) => {
      const block = getBlockDefinition(blockId);
      const item = document.createElement("div");
      item.className = blockId === selectedBlock ? "hotbar-item is-selected" : "hotbar-item";
      item.style.setProperty("--block-color", block.baseColor);
      item.innerHTML = `<span class="slot">${index + 1}</span><span class="swatch"></span><strong>${block.name}</strong>`;
      this.hotbar.append(item);
    });
  }

  setPaused(paused: boolean): void {
    this.pauseOverlay.classList.toggle("is-visible", paused);
  }

  updateStatus(saveStatus: string, fps: number, chunks: number, position: { x: number; y: number; z: number }, hit: VoxelHit | null): void {
    this.saveStatus.textContent = saveStatus;
    this.fpsReadout.textContent = `FPS ${Math.round(fps)}`;
    this.chunkReadout.textContent = `Chunks ${chunks}`;
    this.positionReadout.textContent = `Pos ${position.x.toFixed(1)}, ${position.y.toFixed(1)}, ${position.z.toFixed(1)}`;
    this.targetReadout.textContent = hit
      ? `Target ${getBlockDefinition(hit.blockId).name} ${hit.position.x},${hit.position.y},${hit.position.z}`
      : "Target none";
  }

  showFatalError(error: unknown): void {
    const message = error instanceof Error ? `${error.message}\n\n${error.stack ?? ""}` : String(error);
    this.errorMessage.textContent = message;
    this.errorPanel.classList.add("is-visible");
  }
}

function requireElement(id: string): HTMLElement {
  const element = document.getElementById(id);

  if (!(element instanceof HTMLElement)) {
    throw new Error(`Missing #${id} element.`);
  }

  return element;
}

function requireButton(id: string): HTMLButtonElement {
  const element = document.getElementById(id);

  if (!(element instanceof HTMLButtonElement)) {
    throw new Error(`Missing #${id} button.`);
  }

  return element;
}
