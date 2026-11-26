import { Component, OnDestroy, inject } from '@angular/core';
import { SoundService } from '../../core/sound.service';

interface BreathPhase {
  label: string;
  seconds: number;
  scaleFrom: number;
  scaleTo: number;
}

interface BreathPattern {
  id: 'box' | 'relax' | 'coherent';
  label: string;
  phases: BreathPhase[];
}

const PATTERNS: BreathPattern[] = [
  {
    id: 'box',
    label: 'Box 4-4-4-4',
    phases: [
      { label: 'Breathe in', seconds: 4, scaleFrom: 0.62, scaleTo: 1.0 },
      { label: 'Hold', seconds: 4, scaleFrom: 1.0, scaleTo: 1.0 },
      { label: 'Breathe out', seconds: 4, scaleFrom: 1.0, scaleTo: 0.62 },
      { label: 'Rest', seconds: 4, scaleFrom: 0.62, scaleTo: 0.62 },
    ],
  },
  {
    id: 'relax',
    label: 'Relax 4-7-8',
    phases: [
      { label: 'Breathe in', seconds: 4, scaleFrom: 0.62, scaleTo: 1.0 },
      { label: 'Hold', seconds: 7, scaleFrom: 1.0, scaleTo: 1.0 },
      { label: 'Breathe out', seconds: 8, scaleFrom: 1.0, scaleTo: 0.62 },
    ],
  },
  {
    id: 'coherent',
    label: 'Calm 5-5',
    phases: [
      { label: 'Breathe in', seconds: 5, scaleFrom: 0.62, scaleTo: 1.0 },
      { label: 'Breathe out', seconds: 5, scaleFrom: 1.0, scaleTo: 0.62 },
    ],
  },
];

@Component({
  selector: 'app-box-breathe-toy',
  standalone: true,
  template: `
    <div class="toy-shell toy-shell--narrow">
      <div class="toy-hud">
        <div class="toy-stat"><span>Cycles</span><strong>{{ cycles }}</strong></div>
        <div class="toy-modes" role="group" aria-label="Breathing rhythm">
          @for (p of patterns; track p.id) {
            <button type="button" class="bb-chip" [attr.aria-pressed]="patternId === p.id" (click)="setPattern(p.id)">
              {{ p.label }}
            </button>
          }
        </div>
      </div>

      <div class="stage">
        <div class="ring ring--outer"></div>
        <div class="orb" [style.transform]="'scale(' + scale.toFixed(3) + ')'"></div>
        <div class="readout">
          <strong class="phase">{{ phaseLabel }}</strong>
          <span class="sec bb-mono">{{ running ? secondsLeft + 's' : 'Ready' }}</span>
        </div>
      </div>

      <div class="toy-actions">
        <button type="button" class="bb-btn" (click)="toggle()">{{ running ? 'Pause' : 'Start breathing' }}</button>
        <button type="button" class="bb-btn bb-btn--ghost" (click)="reset()">Reset</button>
      </div>
    </div>
  `,
  styles: [
    `
      .stage {
        position: relative;
        height: 290px;
        border-radius: 24px;
        border: 1px solid var(--bb-line);
        background: radial-gradient(circle at center, #eef4fc 0%, #ffffff 70%);
        display: grid;
        place-items: center;
        overflow: hidden;
      }
      .ring--outer {
        position: absolute;
        width: 210px;
        height: 210px;
        border-radius: 50%;
        border: 1px dashed var(--bb-line);
      }
      .orb {
        width: 200px;
        height: 200px;
        border-radius: 50%;
        background: radial-gradient(circle at 35% 30%, #93c5fd, #2563eb 78%);
        opacity: 0.24;
        will-change: transform;
      }
      .readout {
        position: relative;
        z-index: 2;
        display: grid;
        place-items: center;
        gap: 0.2rem;
        text-align: center;
      }
      .phase {
        font-size: 1.35rem;
        color: var(--bb-navy);
      }
      .sec {
        font-size: 0.95rem;
        color: var(--bb-muted);
      }
    `,
  ],
})
export class BoxBreatheToy implements OnDestroy {
  private readonly sound = inject(SoundService);

  readonly patterns = PATTERNS;
  patternId: BreathPattern['id'] = 'box';
  running = false;
  cycles = 0;
  phaseIndex = 0;
  phaseElapsed = 0;
  scale = 0.72;
  private raf = 0;
  private lastTs = 0;

  get currentPattern(): BreathPattern {
    return PATTERNS.find((p) => p.id === this.patternId) ?? PATTERNS[0]!;
  }

  get currentPhase(): BreathPhase {
    return this.currentPattern.phases[this.phaseIndex % this.currentPattern.phases.length]!;
  }

  get phaseLabel(): string {
    return this.running ? this.currentPhase.label : 'Take a slow breath';
  }

  get secondsLeft(): number {
    return Math.max(1, Math.ceil(this.currentPhase.seconds - this.phaseElapsed));
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.raf);
  }

  setPattern(id: BreathPattern['id']): void {
    this.patternId = id;
    this.reset();
  }

  toggle(): void {
    this.running = !this.running;
    if (this.running) {
      this.sound.note(392, 'sine', 0.14);
      this.lastTs = performance.now();
      this.raf = requestAnimationFrame(this.step);
    } else {
      cancelAnimationFrame(this.raf);
    }
  }

  reset(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.phaseIndex = 0;
    this.phaseElapsed = 0;
    this.scale = 0.72;
    this.cycles = 0;
  }

  private step = (ts: number): void => {
    if (!this.running) return;
    const dt = Math.min(0.08, (ts - this.lastTs) / 1000);
    this.lastTs = ts;
    this.phaseElapsed += dt;

    let phase = this.currentPhase;
    if (this.phaseElapsed >= phase.seconds) {
      this.phaseElapsed -= phase.seconds;
      this.phaseIndex = (this.phaseIndex + 1) % this.currentPattern.phases.length;
      if (this.phaseIndex === 0) {
        this.cycles += 1;
        this.sound.note(523.25, 'sine', 0.16);
      } else {
        this.sound.note(392, 'sine', 0.1);
      }
      phase = this.currentPhase;
    }

    const t = Math.min(1, this.phaseElapsed / phase.seconds);
    const eased = 0.5 - 0.5 * Math.cos(Math.PI * t);
    this.scale = phase.scaleFrom + (phase.scaleTo - phase.scaleFrom) * eased;
    this.raf = requestAnimationFrame(this.step);
  };
}
