export class InputController {
  readonly keys = new Set<string>();
  lookDeltaX = 0;
  lookDeltaY = 0;
  pointerLocked = false;

  constructor(private readonly canvas: HTMLCanvasElement) {
    window.addEventListener("keydown", (event) => {
      this.keys.add(event.code);

      if (["KeyW", "KeyA", "KeyS", "KeyD", "Space"].includes(event.code)) {
        event.preventDefault();
      }
    });

    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
      this.lookDeltaX = 0;
      this.lookDeltaY = 0;
    });

    document.addEventListener("pointerlockchange", () => {
      this.pointerLocked = document.pointerLockElement === this.canvas;
    });

    window.addEventListener("mousemove", (event) => {
      if (!this.pointerLocked) {
        return;
      }

      this.lookDeltaX += event.movementX;
      this.lookDeltaY += event.movementY;
    });
  }

  requestPointerLock(): void {
    const request = this.canvas.requestPointerLock();

    if (request && typeof request.catch === "function") {
      request.catch((error: unknown) => {
        console.warn("Pointer lock request failed:", error);
      });
    }
  }

  consumeLookDelta(): { x: number; y: number } {
    const delta = { x: this.lookDeltaX, y: this.lookDeltaY };
    this.lookDeltaX = 0;
    this.lookDeltaY = 0;
    return delta;
  }

  isPressed(code: string): boolean {
    return this.keys.has(code);
  }
}
