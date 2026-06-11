import "./styles.css";
import { VoxelFrontierGame } from "./game";

function requireCanvas(): HTMLCanvasElement {
  const canvas = document.getElementById("game-canvas");

  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error("Missing #game-canvas.");
  }

  return canvas;
}

function showFatalError(error: unknown): void {
  const panel = document.getElementById("error-panel");
  const message = document.getElementById("error-message");
  const text = error instanceof Error ? `${error.message}\n\n${error.stack ?? ""}` : String(error);

  if (message) {
    message.textContent = text;
  }

  if (panel) {
    panel.classList.add("is-visible");
  }

  console.error(error);
}

window.addEventListener("error", (event) => {
  showFatalError(event.error ?? event.message);
});

window.addEventListener("unhandledrejection", (event) => {
  showFatalError(event.reason);
});

try {
  const game = new VoxelFrontierGame(requireCanvas());
  game.start();
} catch (error) {
  showFatalError(error);
}
