// Procedural music + SFX, no audio files.
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16]; // major pentatonic-ish
const BASE: Record<string, number> = { peak: 220, woods: 196, marsh: 261.6, square: 261.6, workshop: 246.9, lake: 174.6, hills: 233, docks: 220, caves: 164.8, heights: 293.7 };
export class Audio {
  ctx: AudioContext | null = null; master!: GainNode; biome = 'peak'; timer = 0; step = 0; muted = false; intensity = 0;
  start() {
    if (this.ctx) return; this.ctx = new AudioContext(); this.master = this.ctx.createGain(); this.master.gain.value = 0.25; this.master.connect(this.ctx.destination);
    this.timer = window.setInterval(() => this.tick(), 420);
  }
  setBiome(b: string) { this.biome = b; }
  toggle() { this.muted = !this.muted; if (this.master) this.master.gain.value = this.muted ? 0 : 0.25; }
  note(freq: number, dur = 0.35, type: OscillatorType = 'triangle', vol = 0.3, when = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime + when; const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  tick() {
    if (!this.ctx) return; const base = BASE[this.biome] ?? 220; this.step++;
    const pat = [0, 2, 4, 2, 3, 5, 4, 1];
    this.note(base * Math.pow(2, SCALE[pat[this.step % 8]] / 12), 0.5, 'triangle', 0.22);
    if (this.step % 4 === 0) this.note(base / 2, 1.6, 'sine', 0.2);
    if (this.step % 2 === 1) this.note(base * 4 * Math.pow(2, SCALE[(this.step * 3) % 5] / 12), 0.12, 'sine', 0.05 + this.intensity * 0.05); // sleigh-bell sparkle
  }
  sfx(kind: 'star' | 'hit' | 'miss' | 'win' | 'jump' | 'talk') {
    const m = { star: [880, 1320], hit: [440, 660], miss: [180, 140], win: [523, 659, 784, 1047], jump: [330, 440], talk: [300 + Math.random() * 200] }[kind];
    m.forEach((f, i) => this.note(f, 0.18, kind === 'miss' ? 'sawtooth' : 'square', 0.12, i * 0.08));
  }
}
export const audio = new Audio();
