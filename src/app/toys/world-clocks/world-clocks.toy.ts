import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface CityZone {
  name: string;
  zone: string;
}

const ALL_CITIES: CityZone[] = [
  { name: 'San Francisco', zone: 'America/Los_Angeles' },
  { name: 'New York', zone: 'America/New_York' },
  { name: 'London', zone: 'Europe/London' },
  { name: 'Berlin', zone: 'Europe/Berlin' },
  { name: 'Dubai', zone: 'Asia/Dubai' },
  { name: 'Mumbai', zone: 'Asia/Kolkata' },
  { name: 'Singapore', zone: 'Asia/Singapore' },
  { name: 'Tokyo', zone: 'Asia/Tokyo' },
  { name: 'Sydney', zone: 'Australia/Sydney' },
];

@Component({
  selector: 'app-world-clocks-toy',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="toy-shell toy-shell--tool">
      <div class="toy-panel slider-panel">
        <div class="slider-head">
          <strong>{{ offsetHours === 0 ? 'Live local clocks' : 'Meeting preview: ' + (offsetHours > 0 ? '+' : '') + offsetHours + 'h from now' }}</strong>
          @if (offsetHours !== 0) {
            <button type="button" class="bb-btn bb-btn--ghost" (click)="offsetHours = 0">Reset to now</button>
          }
        </div>
        <label class="toy-field">
          Slide hours to plan a meeting window
          <input type="range" min="-12" max="12" step="1" [(ngModel)]="offsetHours" />
        </label>
      </div>

      <div class="clocks">
        @for (city of cities; track city.zone) {
          <article class="clock" [class.work]="isWorkHour(city.zone)">
            <div class="clock__top">
              <strong>{{ city.name }}</strong>
              <span class="pill" [class.pill--work]="isWorkHour(city.zone)">
                {{ isWorkHour(city.zone) ? 'Work hours' : 'Off hours' }}
              </span>
            </div>
            <p class="time bb-mono">{{ formatTime(city.zone) }}</p>
            <p class="date">{{ formatDate(city.zone) }}</p>
          </article>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .slider-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        margin-bottom: 0.65rem;
        flex-wrap: wrap;
      }
      input[type='range'] {
        width: 100%;
        accent-color: var(--bb-navy);
      }
      .clocks {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 0.65rem;
      }
      .clock {
        padding: 0.9rem;
        border-radius: 18px;
        border: 1px solid var(--bb-line);
        background: var(--bb-white);
        box-shadow: var(--bb-shadow-soft);
        display: grid;
        gap: 0.2rem;
      }
      .clock.work {
        border-color: rgba(31, 77, 58, 0.35);
      }
      .clock__top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.4rem;
      }
      .clock__top strong {
        font-size: 0.9rem;
        color: var(--bb-navy);
      }
      .pill {
        font-size: 0.65rem;
        font-weight: 700;
        padding: 0.15rem 0.45rem;
        border-radius: 999px;
        background: var(--bb-bg-deep);
        color: var(--bb-muted);
      }
      .pill--work {
        background: #e5eee8;
        color: #1f4d3a;
      }
      .time {
        margin: 0.15rem 0 0;
        font-size: 1.45rem;
        font-weight: 700;
        color: var(--bb-navy);
      }
      .date {
        margin: 0;
        font-size: 0.78rem;
        color: var(--bb-muted);
      }
      @media (max-width: 720px) {
        .clocks {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }
      @media (max-width: 440px) {
        .clocks {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class WorldClocksToy implements OnInit, OnDestroy {
  readonly cities = ALL_CITIES;
  offsetHours = 0;
  nowMs = Date.now();
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.timer = setInterval(() => (this.nowMs = Date.now()), 15_000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  private targetDate(): Date {
    return new Date(this.nowMs + this.offsetHours * 3_600_000);
  }

  formatTime(zone: string): string {
    return this.targetDate().toLocaleTimeString([], {
      timeZone: zone,
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  formatDate(zone: string): string {
    return this.targetDate().toLocaleDateString([], {
      timeZone: zone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }

  isWorkHour(zone: string): boolean {
    const hourStr = new Intl.DateTimeFormat('en-US', {
      timeZone: zone,
      hour: 'numeric',
      hour12: false,
    }).format(this.targetDate());
    const hour = Number(hourStr) % 24;
    return hour >= 9 && hour < 18;
  }
}
