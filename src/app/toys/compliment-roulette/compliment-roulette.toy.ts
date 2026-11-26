import { Component, OnDestroy, inject } from '@angular/core';
import { SoundService } from '../../core/sound.service';

type SpinMode = 'mix' | 'compliment' | 'roast';

const COMPLIMENTS = [
  'You have main-character posture today.',
  'Your snack timing is genuinely elite.',
  'People wish they had your pause button.',
  'You make taking a break look curated.',
  'Your calm energy fixes half the room before you speak.',
  'You actually read instructions — rare and powerful.',
  'Your taste in tabs is far sharper than average.',
  'Whatever you shipped today took real focus. Respect.',
  'You look like someone who knows all the keyboard shortcuts.',
  'Even your messy drafts have suspiciously good bones.',
  'Your hydration habits deserve a small trophy.',
  'Nobody pulls off a 5-minute reset quite like you.',
  'You carry quiet Swiss-watch reliability.',
  'Your curiosity keeps the afternoon interesting.',
  'You just saved future-you an hour of cleanup.',
  '10 out of 10 desk presence. Zero notes.',
];

const ROASTS = [
  'Your to-do list just filed a formal complaint.',
  'Even your 47 open browser tabs look exhausted.',
  'That bold plan? Memorable. Questionable. Entertaining.',
  'You refresh your inbox like it counts as cardio.',
  'Your posture currently resembles a curious shrimp.',
  'Calling a snack "lunch" again is brave.',
  'You started organizing folders instead of doing the thing, didn’t you?',
  'Three timers running and somehow none of them are for bed.',
  'Your mug contains mostly nostalgia and cold espresso.',
  'Marking emails unread does not technically erase Tuesday.',
  'Your brain has 19 tabs open and three are playing faint static.',
  'Opening a productivity app to procrastinate is a classic move.',
  'That "quick five-minute fix" sends its regards from hour two.',
  'Even the rubber duck is asking for a coffee break.',
  'Bold of you to trust your memory without writing it down.',
  'You promised yourself "just one episode" yesterday too.',
];

@Component({
  selector: 'app-compliment-roulette-toy',
  standalone: true,
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="modes" role="group" aria-label="Roulette filter">
        <button type="button" class="bb-chip" [class.bb-chip--active]="mode === 'mix'" (click)="mode = 'mix'">50/50 Mix</button>
        <button type="button" class="bb-chip" [class.bb-chip--active]="mode === 'compliment'" (click)="mode = 'compliment'">Only nice</button>
        <button type="button" class="bb-chip" [class.bb-chip--active]="mode === 'roast'" (click)="mode = 'roast'">Spicy roasts</button>
      </div>

      <p class="eyebrow">{{ isRoast ? 'Roast chamber' : 'Compliment vault' }}</p>
      <div class="reel toy-panel toy-panel--flat" [class.spinning]="spinning">
        <h2>{{ line }}</h2>
      </div>
      <div class="luck">
        <span>Vibe meter ({{ luck }}%)</span>
        <div class="toy-meter"><i [style.width.%]="luck"></i></div>
      </div>
      <div class="toy-actions" style="justify-content: center">
        <button type="button" class="bb-btn" (click)="spin()" [disabled]="spinning">Spin the social fate</button>
      </div>
      <p class="toy-hint history">{{ history.join(' · ') }}</p>
    </div>
  `,
  styles: [
    `
      .modes {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        justify-content: center;
      }
      .eyebrow {
        margin: 0;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        font-size: 0.72rem;
        font-weight: 650;
        color: var(--bb-muted);
        text-align: center;
      }
      .reel {
        min-height: 124px;
        display: grid;
        place-items: center;
        text-align: center;
        transition: opacity 160ms var(--bb-ease);
      }
      .reel.spinning h2 {
        filter: blur(2px);
        opacity: 0.55;
      }
      h2 {
        margin: 0;
        max-width: 26ch;
        font-size: clamp(1.25rem, 2.8vw, 1.8rem);
        color: var(--bb-navy);
      }
      .luck {
        display: grid;
        gap: 0.35rem;
      }
      .luck span {
        font-size: 0.72rem;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        color: var(--bb-muted);
        font-weight: 650;
      }
      .history {
        min-height: 1.2em;
        overflow-wrap: anywhere;
        text-align: center;
      }
      @media (max-width: 640px) {
        .toy-actions .bb-btn {
          width: 100%;
        }
        .reel {
          min-height: 104px;
        }
      }
    `,
  ],
})
export class ComplimentRouletteToy implements OnDestroy {
  private readonly sound = inject(SoundService);

  mode: SpinMode = 'mix';
  line = COMPLIMENTS[0]!;
  isRoast = false;
  spinning = false;
  luck = 50;
  history: string[] = [];
  private timer?: ReturnType<typeof setInterval>;

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  spin(): void {
    if (this.spinning) return;
    if (this.timer) clearInterval(this.timer);
    this.spinning = true;
    let ticks = 0;
    this.timer = setInterval(() => {
      this.isRoast = this.mode === 'roast' ? true : this.mode === 'compliment' ? false : Math.random() > 0.5;
      const pool = this.isRoast ? ROASTS : COMPLIMENTS;
      this.line = pool[Math.floor(Math.random() * pool.length)]!;
      this.sound.click();
      ticks += 1;
      if (ticks > 10) {
        if (this.timer) clearInterval(this.timer);
        this.timer = undefined;
        this.spinning = false;
        this.luck = this.isRoast ? Math.max(5, this.luck - 8) : Math.min(100, this.luck + 10);
        this.history = [this.isRoast ? 'Roast' : 'Compliment', ...this.history].slice(0, 8);
        if (this.isRoast) this.sound.bad();
        else this.sound.good();
      }
    }, 65);
  }
}
