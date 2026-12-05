export type GfxId = 'potato' | 'low' | 'medium' | 'high' | 'ultra' | 'super';
export interface Gfx { id: GfxId; label: string; pr: number; aa: boolean; shadows: boolean; shadowSize: number; bloom: number; seg: number; props: number; clutter: number; snow: number; radius: number; far: number; npcs: number; particles: number; outline: boolean }
export const PRESETS: Record<GfxId, Gfx> = {
  potato: { id: 'potato', label: 'Potato', pr: 0.6, aa: false, shadows: false, shadowSize: 512, bloom: 0, seg: 14, props: 0.25, clutter: 0, snow: 250, radius: 1, far: 320, npcs: 0.5, particles: 0.3, outline: false },
  low: { id: 'low', label: 'Low', pr: 0.8, aa: false, shadows: false, shadowSize: 1024, bloom: 0, seg: 24, props: 0.5, clutter: 0.3, snow: 700, radius: 1, far: 480, npcs: 0.75, particles: 0.5, outline: false },
  medium: { id: 'medium', label: 'Medium', pr: 1, aa: true, shadows: true, shadowSize: 1024, bloom: 0.25, seg: 40, props: 0.8, clutter: 1, snow: 1500, radius: 2, far: 700, npcs: 1, particles: 0.8, outline: true },
  high: { id: 'high', label: 'High', pr: 1.25, aa: true, shadows: true, shadowSize: 2048, bloom: 0.4, seg: 64, props: 1, clutter: 2, snow: 2600, radius: 2, far: 900, npcs: 1, particles: 1, outline: true },
  ultra: { id: 'ultra', label: 'Ultra', pr: 2, aa: true, shadows: true, shadowSize: 4096, bloom: 0.5, seg: 96, props: 1.3, clutter: 4, snow: 4500, radius: 2, far: 1200, npcs: 1.25, particles: 1.5, outline: true },
  super: { id: 'super', label: 'Super Computer', pr: 2.5, aa: true, shadows: true, shadowSize: 4096, bloom: 0.6, seg: 160, props: 2, clutter: 10, snow: 9000, radius: 3, far: 1600, npcs: 1.5, particles: 2.5, outline: true },
};
export const GFX_ORDER: GfxId[] = ['potato', 'low', 'medium', 'high', 'ultra', 'super'];
export const DEFAULT_GFX: GfxId = 'ultra';
export function getGfx(id: string | undefined): Gfx { return PRESETS[(id as GfxId) in PRESETS ? (id as GfxId) : DEFAULT_GFX]; }
