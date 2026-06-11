import { lerp, smoothstep } from "../math";

export class ValueNoise2D {
  constructor(private readonly seed: number) {}

  fractal(x: number, z: number, scale: number, octaves: number): number {
    let amplitude = 1;
    let frequency = 1;
    let total = 0;
    let normalization = 0;

    for (let octave = 0; octave < octaves; octave += 1) {
      total += this.sample(x, z, scale * frequency, this.seed + octave * 97) * amplitude;
      normalization += amplitude;
      amplitude *= 0.5;
      frequency *= 2;
    }

    return total / normalization;
  }

  sample(x: number, z: number, scale: number, localSeed = this.seed): number {
    const sx = x * scale;
    const sz = z * scale;
    const x0 = Math.floor(sx);
    const z0 = Math.floor(sz);
    const x1 = x0 + 1;
    const z1 = z0 + 1;
    const tx = smoothstep(sx - x0);
    const tz = smoothstep(sz - z0);

    const a = this.hash2(x0, z0, localSeed);
    const b = this.hash2(x1, z0, localSeed);
    const c = this.hash2(x0, z1, localSeed);
    const d = this.hash2(x1, z1, localSeed);

    return lerp(lerp(a, b, tx), lerp(c, d, tx), tz);
  }

  hash2(x: number, z: number, localSeed = this.seed): number {
    let value = (x * 374761393 + z * 668265263 + localSeed * 2246822519) >>> 0;
    value = Math.imul(value ^ (value >>> 13), 1274126177);
    value = (value ^ (value >>> 16)) >>> 0;
    return value / 0xffffffff;
  }
}
