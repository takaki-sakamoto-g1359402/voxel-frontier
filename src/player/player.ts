import * as THREE from "three";
import { PLAYER_CONFIG } from "../config";
import { clamp } from "../math";
import type { PlayerAabb } from "../types";
import type { VoxelWorld } from "../world/world";
import type { InputController } from "./input";

const LOOK_SENSITIVITY = 0.0022;

export class PlayerController {
  readonly position: THREE.Vector3;
  readonly velocity = new THREE.Vector3();
  yaw = Math.PI * 0.25;
  pitch = -0.18;
  onGround = false;

  constructor(spawnPosition: THREE.Vector3) {
    this.position = spawnPosition.clone();
  }

  update(dt: number, input: InputController, world: VoxelWorld): void {
    const look = input.consumeLookDelta();
    this.yaw -= look.x * LOOK_SENSITIVITY;
    this.pitch = clamp(this.pitch - look.y * LOOK_SENSITIVITY, -1.48, 1.48);

    const forward = this.getViewDirection();
    forward.y = 0;

    if (forward.lengthSq() < 0.0001) {
      forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    }

    forward.normalize();

    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
    const move = new THREE.Vector3();

    if (input.isPressed("KeyW")) {
      move.add(forward);
    }
    if (input.isPressed("KeyS")) {
      move.sub(forward);
    }
    if (input.isPressed("KeyD")) {
      move.add(right);
    }
    if (input.isPressed("KeyA")) {
      move.sub(right);
    }

    if (move.lengthSq() > 0) {
      move.normalize();
    }

    const speed = input.isPressed("ShiftLeft") || input.isPressed("ShiftRight")
      ? PLAYER_CONFIG.sprintSpeed
      : PLAYER_CONFIG.walkSpeed;
    const desiredX = move.x * speed;
    const desiredZ = move.z * speed;
    const accel = this.onGround ? PLAYER_CONFIG.groundAcceleration : PLAYER_CONFIG.airAcceleration;
    const blend = 1 - Math.exp(-accel * dt);

    this.velocity.x += (desiredX - this.velocity.x) * blend;
    this.velocity.z += (desiredZ - this.velocity.z) * blend;

    if (this.onGround && input.isPressed("Space")) {
      this.velocity.y = PLAYER_CONFIG.jumpSpeed;
      this.onGround = false;
    }

    this.velocity.y = Math.max(this.velocity.y - PLAYER_CONFIG.gravity * dt, -PLAYER_CONFIG.maxFallSpeed);

    this.moveAxis("x", this.velocity.x * dt, world);
    this.moveAxis("z", this.velocity.z * dt, world);
    this.moveAxis("y", this.velocity.y * dt, world);
  }

  applyToCamera(camera: THREE.PerspectiveCamera): void {
    camera.position.copy(this.getEyePosition());
    camera.rotation.order = "YXZ";
    camera.rotation.y = this.yaw;
    camera.rotation.x = this.pitch;
    camera.rotation.z = 0;
  }

  getEyePosition(): THREE.Vector3 {
    return new THREE.Vector3(this.position.x, this.position.y + PLAYER_CONFIG.eyeHeight, this.position.z);
  }

  getViewDirection(): THREE.Vector3 {
    return new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(this.pitch, this.yaw, 0, "YXZ"));
  }

  getAabbAt(position = this.position): PlayerAabb {
    return {
      minX: position.x - PLAYER_CONFIG.radius,
      minY: position.y,
      minZ: position.z - PLAYER_CONFIG.radius,
      maxX: position.x + PLAYER_CONFIG.radius,
      maxY: position.y + PLAYER_CONFIG.height,
      maxZ: position.z + PLAYER_CONFIG.radius
    };
  }

  private moveAxis(axis: "x" | "y" | "z", delta: number, world: VoxelWorld): void {
    if (Math.abs(delta) < 0.00001) {
      return;
    }

    const next = this.position.clone();
    next[axis] += delta;

    if (!world.aabbCollides(this.getAabbAt(next))) {
      this.position.copy(next);

      if (axis === "y") {
        this.onGround = false;
      }

      return;
    }

    const direction = Math.sign(delta);
    let remaining = Math.abs(delta);

    while (remaining > 0.001) {
      const step = Math.min(0.03, remaining) * direction;
      const candidate = this.position.clone();
      candidate[axis] += step;

      if (world.aabbCollides(this.getAabbAt(candidate))) {
        break;
      }

      this.position.copy(candidate);
      remaining -= Math.abs(step);
    }

    if (axis === "y") {
      this.onGround = direction < 0;
    }

    this.velocity[axis] = 0;
  }
}
