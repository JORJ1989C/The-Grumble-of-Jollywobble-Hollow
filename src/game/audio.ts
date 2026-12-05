// Procedural music + SFX, no audio files.
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16]; // major pentatonic-ish
type Style = { day: number[]; night: number[]; wave: OscillatorType; len: number; vol: number };
const STYLE: Record<string, Style> = {
  peak: { day: [0, 2, 4, 2, 3, 5, 4, 1], night: [0, 2, 1, 2, 0, 3, 2, 1], wave: 'triangle', len: 0.5, vol: 0.22 },
  woods: { day: [0, 1, 2, 4, 2, 1, 0, 3], night: [0, 0, 2, 1, 0, 0, 3, 1], wave: 'sine', len: 0.7, vol: 0.26 },
  marsh: { day: [4, 2, 4, 5, 4, 2, 0, 2], night: [0, 4, 2, 4, 0, 2, 1, 0], wave: 'square', len: 0.22, vol: 0.07 },
  square: { day: [0, 2, 4, 5, 4, 2, 4, 0], night: [0, 2, 4, 2, 0, 2, 1, 0], wave: 'triangle', len: 0.35, vol: 0.24 },
  workshop: { day: [0, 0, 4, 4, 2, 2, 5, 5], night: [0, 4, 0, 4, 2, 5, 2, 4], wave: 'sawtooth', len: 0.18, vol: 0.05 },
  lake: { day: [0, 3, 1, 4, 2, 5, 3, 1], night: [0, 1, 0, 3, 0, 1, 0, 2], wave: 'sine', len: 0.9, vol: 0.27 },
  hills: { day: [0, 2, 3, 5, 3, 2, 4, 2], night: [0, 2, 1, 2, 3, 2, 1, 0], wave: 'triangle', len: 0.6, vol: 0.22 },
  docks: { day: [5, 4, 2, 4, 5, 2, 0, 2], night: [0, 5, 4, 2, 0, 4, 2, 1], wave: 'sine', len: 0.8, vol: 0.25 },
  caves: { day: [0, 1, 0, 3, 0, 1, 0, 5], night: [0, 0, 1, 0, 0, 3, 0, 1], wave: 'square', len: 0.3, vol: 0.06 },
  heights: { day: [0, 4, 5, 4, 2, 4, 5, 2], night: [0, 2, 4, 2, 0, 5, 4, 2], wave: 'triangle', len: 0.4, vol: 0.24 },
};
const BASE: Record<string, number> = { peak: 220, woods: 196, marsh: 261.6, square: 261.6, workshop: 246.9, lake: 174.6, hills: 233, docks: 220, caves: 164.8, heights: 293.7 };
export class Audio {
  ctx: AudioContext | null = null; master!: GainNode; biome = 'peak'; timer = 0; step = 0; muted = false; intensity = 0;
  start() {
    if (this.ctx) return; const AC = window.AudioContext || (window as any).webkitAudioContext; this.ctx = new AC(); void this.ctx.resume(); const unlock = () => { if (this.ctx && this.ctx.state !== 'running') void this.ctx.resume(); }; ['touchend', 'pointerdown', 'keydown'].forEach(ev => window.addEventListener(ev, unlock, { passive: true })); this.master = this.ctx.createGain(); this.master.gain.value = this.vol; this.master.connect(this.ctx.destination);
    this.timer = window.setInterval(() => this.tick(), 420);
  }
  setBiome(b: string) { this.biome = b; }
  toggle() { this.muted = !this.muted; if (this.master) this.master.gain.value = this.muted ? 0 : this.vol; }
  note(freq: number, dur = 0.35, type: OscillatorType = 'triangle', vol = 0.3, when = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime + when; const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  }
  tick() {
    if (!this.ctx) return; const base = BASE[this.biome] ?? 220; this.step++;
    const st = STYLE[this.biome] ?? STYLE.peak; const pat = this.night > 0.5 ? st.night : st.day;
    this.note(base * Math.pow(2, SCALE[pat[this.step % 8]] / 12), st.len, st.wave, st.vol * 0.8);
    if (this.step % 4 === 0) this.note(base / 2, 1.6, 'sine', 0.2);
    if (this.step % 2 === 1) this.note(base * 4 * Math.pow(2, SCALE[(this.step * 3) % 5] / 12), 0.12, 'sine', 0.05 + this.intensity * 0.05); // sleigh-bell sparkle
  }
  setVolume(v: number) { if (this.master && !this.muted) this.master.gain.value = v; this.vol = v; }
  vol = 0.25; windGain: GainNode | null = null;
  startWind() { if (!this.ctx || this.windGain) return; const len = this.ctx.sampleRate * 2; const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate); const d = buf.getChannelData(0); let last = 0; for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; } const src = this.ctx.createBufferSource(); src.buffer = buf; src.loop = true; const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; this.windGain = this.ctx.createGain(); this.windGain.gain.value = 0.15; src.connect(f); f.connect(this.windGain); this.windGain.connect(this.master); src.start(); }
  setWind(strength: number) { if (this.windGain && this.ctx) this.windGain.gain.setTargetAtTime(0.05 + strength * 0.4, this.ctx.currentTime, 0.5); }
  setNight(n: number) { this.night = n; } night = 0;
  /** Fire crackle: tiny random pops, louder the closer you are. */
  crackle(dt: number, level: number) { if (!this.ctx || this.muted || Math.random() > dt * (6 + level * 14)) return; const o = this.ctx.createBufferSource(); const b = this.ctx.createBuffer(1, 600, this.ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (60 + Math.random() * 80)); o.buffer = b; const g = this.ctx.createGain(); g.gain.value = 0.05 + level * 0.22 * Math.random(); const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1500 + Math.random() * 2500; o.connect(f); f.connect(g); g.connect(this.master); o.start(); }
  footstep(speed: number, biome = this.biome) { if (!this.ctx) return; const o = this.ctx.createBufferSource(); const b = this.ctx.createBuffer(1, 2205, this.ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 500) * 0.5; o.buffer = b; const g = this.ctx.createGain(); const surf = biome === 'lake' ? { f: 3800, q: 0.12, ty: 'highpass' } : /cave|peak|market|square/.test(biome) ? { f: 1100, q: 0.2, ty: 'bandpass' } : /forest|meadow/.test(biome) ? { f: 700, q: 0.16, ty: 'lowpass' } : { f: 450, q: 0.09, ty: 'lowpass' }; g.gain.value = surf.q * Math.min(1.5, speed / 9); const f = this.ctx.createBiquadFilter(); f.type = surf.ty as BiquadFilterType; f.frequency.value = surf.f + Math.random() * 300; o.connect(f); f.connect(g); g.connect(this.master); o.start(); if (surf.ty === 'lowpass' && biome !== 'lake') { const o2 = this.ctx.createBufferSource(); o2.buffer = b; const g2 = this.ctx.createGain(); g2.gain.value = g.gain.value * 0.7; const f2 = this.ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 2600 + Math.random() * 900; o2.connect(f2); f2.connect(g2); g2.connect(this.master); o2.start(this.ctx.currentTime + 0.035); } }
  sfx(kind: 'star' | 'hit' | 'miss' | 'win' | 'jump' | 'talk' | 'bark' | 'click' | 'land' | 'dash' | 'achieve' | 'throw' | 'splat') {
    const m = { star: [880, 1320], hit: [440, 660], miss: [180, 140], win: [523, 659, 784, 1047], jump: [330, 440], talk: [300 + Math.random() * 200], bark: [220, 330, 200], click: [660], land: [110, 90], dash: [200, 400, 600], achieve: [523, 659, 784, 1047, 1319], throw: [500, 350], splat: [150, 100] }[kind];
    m.forEach((f, i) => this.note(f, 0.18, kind === 'miss' ? 'sawtooth' : 'square', 0.12, i * 0.08));
  }
}
export const audio = new Audio();
