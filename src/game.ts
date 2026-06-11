import * as THREE from "three";
import { BLOCK_IDS, HOTBAR_BLOCKS } from "./blocks";
import { GAME_TITLE, WORLD_CONFIG } from "./config";
import { clamp } from "./math";
import { InputController } from "./player/input";
import { PlayerController } from "./player/player";
import { HudController } from "./ui/hud";
import type { BlockId, Vec3i, VoxelHit } from "./types";
import { VoxelWorld } from "./world/world";

export class VoxelFrontierGame {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(72, 1, 0.05, 650);
  private readonly input: InputController;
  private readonly hud: HudController;
  private readonly world: VoxelWorld;
  private readonly player: PlayerController;
  private readonly selectionBox: THREE.LineSegments;
  private selectedIndex = 0;
  private lastFrameTime = performance.now();
  private fps = 60;
  private frameCounter = 0;
  private fpsTimer = performance.now();
  private helpPinned = false;
  private lastHit: VoxelHit | null = null;
  private running = true;

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    this.renderer.setClearColor(0x8fc6df, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene.background = new THREE.Color(0x8fc6df);
    this.scene.fog = new THREE.Fog(0x8fc6df, 28, 145);

    this.setupLighting();
    this.world = new VoxelWorld(this.scene);
    this.player = new PlayerController(this.world.getSpawnPosition());
    this.input = new InputController(canvas);
    this.hud = new HudController(() => this.input.requestPointerLock());
    this.selectionBox = this.createSelectionBox();
    this.scene.add(this.selectionBox);

    this.bindEvents();
    this.resize();
    this.hud.renderHotbar(this.getSelectedBlock());
    this.player.applyToCamera(this.camera);
  }

  start(): void {
    document.title = GAME_TITLE;
    this.world.updateStreaming(this.player.position);
    requestAnimationFrame((now) => this.frame(now));
  }

  private frame(now: number): void {
    if (!this.running) {
      return;
    }

    const dt = clamp((now - this.lastFrameTime) / 1000, 0, 0.05);
    this.lastFrameTime = now;

    try {
      if (this.isGameplayActive()) {
        this.player.update(dt, this.input, this.world);
      } else {
        this.input.consumeLookDelta();
      }

      this.world.updateStreaming(this.player.position);
      this.player.applyToCamera(this.camera);
      this.updateSelection();
      this.renderer.render(this.scene, this.camera);
      this.updateHud(now);
    } catch (error) {
      this.running = false;
      this.hud.showFatalError(error);
      console.error(error);
      return;
    }

    requestAnimationFrame((nextNow) => this.frame(nextNow));
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xd7f2ff, 0x4f6047, 1.45);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff3d1, 1.85);
    sun.position.set(38, 72, 24);
    this.scene.add(sun);
  }

  private bindEvents(): void {
    window.addEventListener("resize", () => this.resize());
    window.addEventListener("beforeunload", () => {
      this.world.flushSave();
    });

    document.addEventListener("pointerlockchange", () => {
      this.hud.setPaused(!this.input.pointerLocked || this.helpPinned);
    });

    this.canvas.addEventListener("contextmenu", (event) => event.preventDefault());

    this.canvas.addEventListener("mousedown", (event) => {
      event.preventDefault();

      if (!this.input.pointerLocked) {
        this.input.requestPointerLock();
        return;
      }

      if (event.button === 0) {
        this.removeTargetBlock();
      } else if (event.button === 2) {
        this.placeTargetBlock();
      }
    });

    window.addEventListener("wheel", (event) => {
      if (!this.input.pointerLocked) {
        return;
      }

      this.selectedIndex = positiveSelection(this.selectedIndex + Math.sign(event.deltaY), HOTBAR_BLOCKS.length);
      this.hud.renderHotbar(this.getSelectedBlock());
    }, { passive: true });

    window.addEventListener("keydown", (event) => {
      if (event.code.startsWith("Digit")) {
        const slot = Number(event.code.replace("Digit", "")) - 1;

        if (slot >= 0 && slot < HOTBAR_BLOCKS.length) {
          this.selectedIndex = slot;
          this.hud.renderHotbar(this.getSelectedBlock());
        }
      }

      if (event.code === "KeyH") {
        this.helpPinned = !this.helpPinned;
        this.hud.setPaused(this.helpPinned || !this.input.pointerLocked);
      }

      if ((event.metaKey || event.ctrlKey) && event.code === "KeyS") {
        event.preventDefault();
        this.world.flushSave();
      }
    });
  }

  private resize(): void {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  private updateSelection(): void {
    const origin = this.player.getEyePosition();
    const direction = this.player.getViewDirection();
    this.lastHit = this.world.raycast(origin, direction, WORLD_CONFIG.maxRayDistance);

    if (!this.lastHit) {
      this.selectionBox.visible = false;
      return;
    }

    this.selectionBox.visible = true;
    this.selectionBox.position.set(
      this.lastHit.position.x + 0.5,
      this.lastHit.position.y + 0.5,
      this.lastHit.position.z + 0.5
    );
  }

  private removeTargetBlock(): void {
    if (!this.lastHit || this.lastHit.position.y <= 0) {
      return;
    }

    this.world.setBlock(this.lastHit.position, BLOCK_IDS.Air);
  }

  private placeTargetBlock(): void {
    if (!this.lastHit) {
      return;
    }

    const position: Vec3i = {
      x: this.lastHit.position.x + this.lastHit.normal.x,
      y: this.lastHit.position.y + this.lastHit.normal.y,
      z: this.lastHit.position.z + this.lastHit.normal.z
    };

    if (!this.world.canPlaceBlock(position, this.player.getAabbAt())) {
      return;
    }

    this.world.setBlock(position, this.getSelectedBlock());
  }

  private getSelectedBlock(): BlockId {
    return HOTBAR_BLOCKS[this.selectedIndex];
  }

  private updateHud(now: number): void {
    this.frameCounter += 1;

    if (now - this.fpsTimer >= 500) {
      this.fps = (this.frameCounter * 1000) / (now - this.fpsTimer);
      this.frameCounter = 0;
      this.fpsTimer = now;
    }

    this.hud.updateStatus(
      this.world.getSaveStatus(),
      this.fps,
      this.world.getLoadedChunkCount(),
      this.player.position,
      this.lastHit
    );
  }

  private createSelectionBox(): THREE.LineSegments {
    const geometry = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.01, 1.01, 1.01));
    const material = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.92
    });
    const box = new THREE.LineSegments(geometry, material);
    box.visible = false;
    return box;
  }

  private isGameplayActive(): boolean {
    return this.input.pointerLocked && !this.helpPinned;
  }
}

function positiveSelection(value: number, length: number): number {
  return ((value % length) + length) % length;
}
