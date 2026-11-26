import { Component, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SoundService } from '../../core/sound.service';

interface SoundChannel {
  id: 'rain' | 'brown' | 'wind' | 'cafe' | 'fire';
  label: string;
  desc: string;
  level: number;
}

@Component({
  selector: 'app-ambient-mixer-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="toy-hud">
        <div class="toy-modes" role="group" aria-label="Sound presets">
          <button type="button" class="bb-chip" (click)="applyPreset('study')">Rainy study</button>
          <button type="button" class="bb-chip" (click)="applyPreset('focus')">Deep focus</button>
          <button type="button" class="bb-chip" (click)="applyPreset('cozy')">Cozy hearth</button>
        </div>
        <button type="button" class="bb-btn" (click)="togglePlay()">{{ playing ? 'Pause audio' : 'Start audio' }}</button>
      </div>

      <div class="channels">
        @for (ch of channels; track ch.id) {
          <label class="channel">
            <div class="channel__head">
              <div>
                <strong>{{ ch.label }}</strong>
                <small>{{ ch.desc }}</small>
              </div>
              <span class="bb-mono">{{ ch.level }}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              [(ngModel)]="ch.level"
              (ngModelChange)="syncGains()"
            />
          </label>
        }
      </div>

      <p class="toy-hint">
        100% synthetic Web Audio soundscape — zero audio files downloaded.
        @if (sound.muted()) {
          <span>Global mute is on in the header bar.</span>
        }
      </p>
    </div>
  `,
  styles: [
    `
      .channels {
        display: grid;
        gap: 0.65rem;
      }
      .channel {
        padding: 0.9rem 1rem;
        border-radius: 18px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        box-shadow: var(--bb-shadow-soft);
        display: grid;
        gap: 0.5rem;
      }
      .channel__head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.5rem;
      }
      .channel__head strong {
        display: block;
        color: var(--bb-navy);
      }
      .channel__head small {
        color: var(--bb-muted);
        font-size: 0.8rem;
      }
      input[type='range'] {
        width: 100%;
        accent-color: var(--bb-navy);
      }
    `,
  ],
})
export class AmbientMixerToy implements OnDestroy {
  readonly sound = inject(SoundService);

  playing = false;
  channels: SoundChannel[] = [
    { id: 'rain', label: 'Soft rain', desc: 'Steady filtered rainfall', level: 55 },
    { id: 'brown', label: 'Brown noise', desc: 'Warm low rumble for focus', level: 30 },
    { id: 'wind', label: 'Night breeze', desc: 'Slow shifting air', level: 15 },
    { id: 'cafe', label: 'Desk hum', desc: 'Quiet room murmur', level: 0 },
    { id: 'fire', label: 'Fireplace', desc: 'Gentle ember crackle', level: 25 },
  ];

  private ctx?: AudioContext;
  private gains = new Map<SoundChannel['id'], GainNode>();

  ngOnDestroy(): void {
    this.stopAudio();
  }

  togglePlay(): void {
    if (this.playing) {
      this.stopAudio();
      this.playing = false;
      return;
    }
    this.startAudio();
    this.playing = true;
  }

  applyPreset(kind: 'study' | 'focus' | 'cozy'): void {
    const map: Record<typeof kind, Record<SoundChannel['id'], number>> = {
      study: { rain: 65, brown: 25, wind: 15, cafe: 20, fire: 0 },
      focus: { rain: 20, brown: 75, wind: 10, cafe: 0, fire: 0 },
      cozy: { rain: 45, brown: 15, wind: 0, cafe: 0, fire: 65 },
    };
    const preset = map[kind];
    for (const ch of this.channels) {
      ch.level = preset[ch.id];
    }
    if (!this.playing) {
      this.startAudio();
      this.playing = true;
    } else {
      this.syncGains();
    }
  }

  syncGains(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const muteFactor = this.sound.muted() ? 0 : 1;
    for (const ch of this.channels) {
      const gain = this.gains.get(ch.id);
      if (gain) {
        gain.gain.setTargetAtTime((ch.level / 100) * 0.28 * muteFactor, now, 0.08);
      }
    }
  }

  private startAudio(): void {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      this.stopAudio();
      const ctx = new Ctx();
      this.ctx = ctx;

      const noiseBuffer = this.createNoiseBuffer(ctx);
      const brownBuffer = this.createBrownBuffer(ctx);

      this.wireChannel(ctx, 'rain', noiseBuffer, 'bandpass', 1400, 0.6);
      this.wireChannel(ctx, 'brown', brownBuffer, 'lowpass', 320, 0.7);
      this.wireChannel(ctx, 'wind', noiseBuffer, 'bandpass', 480, 1.8);
      this.wireChannel(ctx, 'cafe', brownBuffer, 'bandpass', 620, 0.9);
      this.wireChannel(ctx, 'fire', this.createCrackleBuffer(ctx), 'highpass', 700, 0.7);

      this.syncGains();
    } catch (error) {
      console.warn('[BoreBro] Ambient mixer AudioContext failed.', error);
    }
  }

  private wireChannel(
    ctx: AudioContext,
    id: SoundChannel['id'],
    buffer: AudioBuffer,
    filterType: BiquadFilterType,
    freq: number,
    q: number,
  ): void {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q;

    const gain = ctx.createGain();
    gain.gain.value = 0;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();
    this.gains.set(id, gain);
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  private createBrownBuffer(ctx: AudioContext): AudioBuffer {
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    return buf;
  }

  private createCrackleBuffer(ctx: AudioContext): AudioBuffer {
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() < 0.004 ? (Math.random() * 2 - 1) * 0.9 : (Math.random() * 2 - 1) * 0.03;
    }
    return buf;
  }

  private stopAudio(): void {
    this.gains.clear();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = undefined;
    }
  }
}
