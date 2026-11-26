import { Injectable, signal } from '@angular/core';

const MUTE_KEY = 'bb-muted';

function readMute(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch (error) {
    console.warn('[BoreBro] Could not read mute preference.', error);
    return false;
  }
}

/** Lightweight, dependency-free Web Audio micro-FX synthesizer for BoreBro toys. */
@Injectable({ providedIn: 'root' })
export class SoundService {
  private ctx?: AudioContext;
  readonly muted = signal<boolean>(readMute());

  toggleMute(): boolean {
    const next = !this.muted();
    this.muted.set(next);
    try {
      localStorage.setItem(MUTE_KEY, next ? '1' : '0');
    } catch (error) {
      console.warn('[BoreBro] Could not save mute preference.', error);
    }
    return next;
  }

  setMuted(value: boolean): void {
    this.muted.set(value);
    try {
      localStorage.setItem(MUTE_KEY, value ? '1' : '0');
    } catch (error) {
      console.warn('[BoreBro] Could not save mute preference.', error);
    }
  }

  note(freq: number, type: OscillatorType = 'sine', duration = 0.09, volume = 0.045, delay = 0): void {
    if (this.muted()) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const startAt = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, startAt);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0005, volume), startAt + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startAt);
      osc.stop(startAt + duration + 0.02);
    } catch (error) {
      console.warn('[BoreBro] Web Audio playback failed.', error);
    }
  }

  pop(pitch = 520): void {
    if (this.muted()) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch * 0.72, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.45, now + 0.055);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } catch (error) {
      console.warn('[BoreBro] Pop sound failed.', error);
    }
  }

  click(): void {
    this.note(720, 'triangle', 0.035, 0.025);
  }

  good(): void {
    this.note(523.25, 'triangle', 0.09, 0.04, 0);
    this.note(659.25, 'triangle', 0.14, 0.045, 0.06);
  }

  bad(): void {
    this.note(196, 'sawtooth', 0.12, 0.03, 0);
    this.note(155.56, 'sawtooth', 0.18, 0.03, 0.08);
  }

  chime(): void {
    this.note(523.25, 'sine', 0.25, 0.04, 0);
    this.note(659.25, 'sine', 0.28, 0.04, 0.11);
    this.note(783.99, 'sine', 0.42, 0.045, 0.22);
  }

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      this.ctx ??= new AudioCtx();
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => undefined);
      }
      return this.ctx;
    } catch {
      return null;
    }
  }
}
