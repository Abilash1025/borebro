import { Component, OnDestroy } from '@angular/core';

interface Pad {
  id: number;
  label: string;
  freq: number;
  type: OscillatorType;
}

@Component({
  selector: 'app-sound-pad-toy',
  standalone: true,
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="toy-hud">
        <div class="scores">
          <div class="toy-stat">
            <span>Mode</span>
            <strong>{{ recording ? 'Recording' : playing ? 'Playing loop' : 'Live' }}</strong>
          </div>
          <div class="toy-stat">
            <span>Steps</span>
            <strong>{{ sequence.length }}</strong>
          </div>
        </div>
        <div class="toy-actions">
          <button type="button" class="bb-btn" (click)="toggleRecord()">{{ recording ? 'Stop rec' : 'Record' }}</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="togglePlay()" [disabled]="!sequence.length">
            {{ playing ? 'Stop loop' : 'Play loop' }}
          </button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="clear()">Clear</button>
        </div>
      </div>

      <div class="grid">
        @for (pad of pads; track pad.id) {
          <button
            type="button"
            class="pad"
            [class.active]="activeId === pad.id"
            (pointerdown)="hit(pad)"
          >
            <span>{{ pad.label }}</span>
            <small>{{ pad.freq }}Hz</small>
          </button>
        }
      </div>
      <p class="toy-hint">Build a tiny cream-and-ink beat. Record taps, then loop them.</p>
    </div>
  `,
  styles: [
    `
      .scores {
        display: flex;
        gap: 1.1rem;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.75rem;
        padding: 0.85rem;
        border-radius: 20px;
        background: var(--bb-bg-deep);
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow-soft);
      }
      .pad {
        aspect-ratio: 1.15;
        border: 1px solid var(--bb-line);
        border-radius: 18px;
        background: var(--bb-white);
        color: var(--bb-navy);
        display: grid;
        place-content: center;
        gap: 0.25rem;
        cursor: pointer;
        transition: transform 120ms var(--bb-ease), background 120ms var(--bb-ease), color 120ms var(--bb-ease);
        touch-action: manipulation;
      }
      .pad span {
        font-family: var(--bb-font-display);
        font-size: 1.4rem;
      }
      .pad small {
        color: var(--bb-muted);
      }
      .pad:hover {
        background: var(--bb-navy-soft);
      }
      .pad:focus-visible {
        outline: none;
        box-shadow: var(--bb-focus);
      }
      .pad.active,
      .pad:active {
        background: var(--bb-navy);
        color: var(--bb-white);
        transform: scale(0.97);
      }
      .pad.active small,
      .pad:active small {
        color: rgba(255, 252, 246, 0.7);
      }
      @media (max-width: 640px) {
        .grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .toy-hud {
          flex-direction: column;
          align-items: stretch;
        }
      }
    `,
  ],
})
export class SoundPadToy implements OnDestroy {
  private ctx?: AudioContext;
  private playTimer?: ReturnType<typeof setInterval>;
  private recStarted = 0;
  activeId: number | null = null;
  recording = false;
  playing = false;
  sequence: Array<{ padId: number; at: number }> = [];

  readonly pads: Pad[] = [
    { id: 1, label: 'Boop', freq: 440, type: 'square' },
    { id: 2, label: 'Bleep', freq: 554, type: 'triangle' },
    { id: 3, label: 'Bonk', freq: 180, type: 'sine' },
    { id: 4, label: 'Zap', freq: 880, type: 'sawtooth' },
    { id: 5, label: 'Thud', freq: 90, type: 'sine' },
    { id: 6, label: 'Ping', freq: 660, type: 'triangle' },
  ];

  hit(pad: Pad): void {
    this.playTone(pad);
    this.activeId = pad.id;
    window.setTimeout(() => {
      if (this.activeId === pad.id) this.activeId = null;
    }, 120);
    if (this.recording) {
      this.sequence = [...this.sequence, { padId: pad.id, at: Date.now() - this.recStarted }];
    }
  }

  toggleRecord(): void {
    this.recording = !this.recording;
    if (this.recording) {
      this.playing = false;
      this.clearTimer();
      this.sequence = [];
      this.recStarted = Date.now();
    }
  }

  togglePlay(): void {
    if (this.playing) {
      this.playing = false;
      this.clearTimer();
      return;
    }
    if (!this.sequence.length) return;
    this.recording = false;
    this.playing = true;
    const loopMs = Math.max(1200, (this.sequence.at(-1)?.at ?? 0) + 400);
    const start = Date.now();
    this.playTimer = setInterval(() => {
      const t = (Date.now() - start) % loopMs;
      for (const step of this.sequence) {
        if (Math.abs(step.at - t) < 35) {
          const pad = this.pads.find((item) => item.id === step.padId);
          if (pad) this.hit(pad);
        }
      }
    }, 30);
  }

  clear(): void {
    this.sequence = [];
    this.recording = false;
    this.playing = false;
    this.clearTimer();
  }

  ngOnDestroy(): void {
    this.clearTimer();
    void this.ctx?.close();
  }

  private playTone(pad: Pad): void {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx ??= new AudioCtx();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = pad.type;
    osc.frequency.value = pad.freq;
    gain.gain.value = 0.045;
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.28);
    osc.stop(this.ctx.currentTime + 0.3);
  }

  private clearTimer(): void {
    if (this.playTimer) {
      clearInterval(this.playTimer);
      this.playTimer = undefined;
    }
  }
}
