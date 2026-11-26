import { Component, HostListener, OnDestroy } from '@angular/core';
import { isTypingTarget } from '../../shared/swipe.directive';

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
            <strong>{{ recording ? 'Recording' : playing ? 'Looping' : 'Live' }}</strong>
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
          <button type="button" class="bb-btn bb-btn--ghost" (click)="loadDemo()">Demo beat</button>
          <button type="button" class="bb-btn bb-btn--ghost" (click)="clear()" [disabled]="!sequence.length && !recording">Clear</button>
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
            <em class="key-hint">{{ pad.id }}</em>
            <span>{{ pad.label }}</span>
            <small>{{ pad.freq }}Hz</small>
          </button>
        }
      </div>
      <p class="toy-hint">Build a crisp desk beat. Tap pads or press keys 1–9, record a pattern, then loop it.</p>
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
        gap: 0.7rem;
        padding: 0.85rem;
        border-radius: 20px;
        background: var(--bb-bg-deep);
        border: 1px solid var(--bb-line);
        box-shadow: var(--bb-shadow-soft);
      }
      .pad {
        position: relative;
        aspect-ratio: 1.25;
        border: 1px solid var(--bb-line);
        border-radius: 18px;
        background: var(--bb-white);
        color: var(--bb-navy);
        display: grid;
        place-content: center;
        gap: 0.2rem;
        cursor: pointer;
        transition: transform 110ms var(--bb-ease), background 110ms var(--bb-ease), color 110ms var(--bb-ease);
        touch-action: manipulation;
      }
      .key-hint {
        position: absolute;
        top: 0.45rem;
        right: 0.6rem;
        font-style: normal;
        font-size: 0.68rem;
        font-weight: 700;
        color: var(--bb-muted);
      }
      .pad span {
        font-family: var(--bb-font-display);
        font-size: 1.3rem;
        font-weight: 600;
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
      .pad:active small,
      .pad.active .key-hint,
      .pad:active .key-hint {
        color: rgba(255, 255, 255, 0.72);
      }
      @media (max-width: 640px) {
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
  private flashTimer?: ReturnType<typeof setTimeout>;
  private recStarted = 0;
  private loopPos = 0;
  private loopLen = 1600;
  private lastTickAt = 0;

  activeId: number | null = null;
  recording = false;
  playing = false;
  sequence: Array<{ padId: number; at: number }> = [];

  readonly pads: Pad[] = [
    { id: 1, label: 'Thud', freq: 95, type: 'sine' },
    { id: 2, label: 'Snare', freq: 185, type: 'triangle' },
    { id: 3, label: 'Hat', freq: 920, type: 'square' },
    { id: 4, label: 'C4', freq: 262, type: 'triangle' },
    { id: 5, label: 'E4', freq: 330, type: 'triangle' },
    { id: 6, label: 'G4', freq: 392, type: 'triangle' },
    { id: 7, label: 'Boop', freq: 440, type: 'square' },
    { id: 8, label: 'Ping', freq: 659, type: 'sine' },
    { id: 9, label: 'Zap', freq: 880, type: 'sawtooth' },
  ];

  @HostListener('window:keydown', ['$event'])
  onKey(event: KeyboardEvent): void {
    if (isTypingTarget(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    const idx = Number(event.key);
    if (idx >= 1 && idx <= 9) {
      event.preventDefault();
      const pad = this.pads[idx - 1];
      if (pad) this.hit(pad);
    }
  }

  hit(pad: Pad, fromPlayback = false): void {
    this.playTone(pad);
    this.activeId = pad.id;
    if (this.flashTimer) clearTimeout(this.flashTimer);
    this.flashTimer = setTimeout(() => {
      if (this.activeId === pad.id) this.activeId = null;
    }, 110);
    if (this.recording && !fromPlayback) {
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

  loadDemo(): void {
    this.recording = false;
    this.sequence = [
      { padId: 1, at: 0 },
      { padId: 3, at: 200 },
      { padId: 2, at: 400 },
      { padId: 5, at: 400 },
      { padId: 3, at: 600 },
      { padId: 1, at: 800 },
      { padId: 6, at: 900 },
      { padId: 2, at: 1200 },
      { padId: 8, at: 1400 },
    ];
    if (this.playing) {
      this.togglePlay();
    }
    this.togglePlay();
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
    this.loopLen = Math.max(1200, (this.sequence.at(-1)?.at ?? 0) + 320);
    this.loopPos = 0;
    this.lastTickAt = performance.now();

    // Fire step 0 immediately if present.
    for (const step of this.sequence) {
      if (step.at === 0) {
        const pad = this.pads.find((p) => p.id === step.padId);
        if (pad) this.hit(pad, true);
      }
    }

    this.playTimer = setInterval(() => {
      const now = performance.now();
      const dt = Math.max(1, now - this.lastTickAt);
      this.lastTickAt = now;
      const prev = this.loopPos;
      const next = (prev + dt) % this.loopLen;
      this.loopPos = next;
      for (const step of this.sequence) {
        const wrapped = next < prev;
        const fired = wrapped ? step.at > prev || step.at <= next : step.at > prev && step.at <= next;
        if (fired) {
          const pad = this.pads.find((item) => item.id === step.padId);
          if (pad) this.hit(pad, true);
        }
      }
    }, 20);
  }

  clear(): void {
    this.sequence = [];
    this.recording = false;
    this.playing = false;
    this.clearTimer();
  }

  ngOnDestroy(): void {
    this.clearTimer();
    if (this.flashTimer) clearTimeout(this.flashTimer);
    void this.ctx?.close().catch(() => undefined);
  }

  private playTone(pad: Pad): void {
    try {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx ??= new AudioCtx();
      if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => undefined);
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = pad.type;
      osc.frequency.value = pad.freq;
      gain.gain.value = 0.05;
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.24);
      osc.stop(this.ctx.currentTime + 0.26);
    } catch (error) {
      console.warn('[BoreBro] Sound Pad audio error.', error);
    }
  }

  private clearTimer(): void {
    if (this.playTimer) {
      clearInterval(this.playTimer);
      this.playTimer = undefined;
    }
  }
}
