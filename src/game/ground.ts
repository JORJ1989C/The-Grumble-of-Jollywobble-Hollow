import * as THREE from 'three';
import { heightAt } from './world';

/**
 * Plants a character on the terrain: samples the ground under the feet, lifts the group so no foot sinks in,
 * and leans it with the slope (pitch and roll) instead of letting it clip or look like it is rolling.
 * `lean` fades the tilt out, for example while airborne. Returns the ground height under the group.
 */
export function plant(g: THREE.Object3D, x: number, z: number, yaw: number, dt: number, lean = 1, reach = 0.7, maxTilt = 0.4): number {
  const sx = Math.sin(yaw) * reach, sz = Math.cos(yaw) * reach; // forward vector
  const hc = heightAt(x, z), hf = heightAt(x + sx, z + sz), hb = heightAt(x - sx, z - sz), hl = heightAt(x + sz, z - sx), hr = heightAt(x - sz, z + sx);
  const clamp = (v: number) => Math.max(-maxTilt, Math.min(maxTilt, v));
  const pitch = clamp(-Math.atan2(hf - hb, reach * 2)) * lean, roll = clamp(Math.atan2(hl - hr, reach * 2)) * lean;
  g.rotation.order = 'YXZ'; const k = Math.min(1, dt * 10);
  g.rotation.x += (pitch - g.rotation.x) * k; g.rotation.z += (roll - g.rotation.z) * k;
  return Math.max(hc, (hf + hb) / 2, (hl + hr) / 2);
}
