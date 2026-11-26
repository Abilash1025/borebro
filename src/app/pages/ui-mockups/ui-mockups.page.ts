import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArcadeMockup } from './directions/arcade.mockup';
import { BentoMockup } from './directions/bento.mockup';
import { ConsoleMockup } from './directions/console.mockup';
import { DeskOsMockup } from './directions/desk-os.mockup';
import { QuietStudioMockup } from './directions/quiet-studio.mockup';
import { MOCK_DIRECTIONS, MockDirectionKey, MockupDevice, MockupView } from './mockup-data';

const FONT_LINK_ID = 'bb-ui-mockup-fonts';
/** Design widths the mockups are drawn at; the frame is scaled down to fit narrower windows. */
const DESIGN_WIDTH: Record<MockupDevice, number> = { desktop: 1280, mobile: 390 };
const FONT_HREF =
  'https://fonts.googleapis.com/css2?' +
  [
    'family=Geist:wght@400;500;600;700',
    'family=Geist+Mono:wght@400;500;600',
    'family=Fraunces:ital,opsz,wght@0,9..144,300..600;1,9..144,400',
    'family=Manrope:wght@400;500;600;700',
    'family=Plus+Jakarta+Sans:wght@400;500;600;700;800',
    'family=Bricolage+Grotesque:opsz,wght@12..96,400..800',
    'family=Sora:wght@400;600;700',
    'family=JetBrains+Mono:wght@400;500;600;700',
  ].join('&') +
  '&display=swap';

@Component({
  selector: 'app-ui-mockups-page',
  standalone: true,
  imports: [RouterLink, DeskOsMockup, QuietStudioMockup, BentoMockup, ArcadeMockup, ConsoleMockup],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ui-mockups.page.html',
  styleUrl: './ui-mockups.page.scss',
})
export class UiMockupsPage implements OnDestroy {
  private readonly document = inject(DOCUMENT);

  readonly directions = MOCK_DIRECTIONS;
  readonly views: readonly { key: MockupView; label: string }[] = [
    { key: 'home', label: 'Home' },
    { key: 'tool', label: 'Inside a tool' },
    { key: 'game', label: 'Inside a game' },
  ];
  readonly devices: readonly { key: MockupDevice; label: string }[] = [
    { key: 'desktop', label: 'Desktop' },
    { key: 'mobile', label: 'Mobile' },
  ];

  readonly directionKey = signal<MockDirectionKey>('desk-os');
  readonly view = signal<MockupView>('home');
  readonly device = signal<MockupDevice>('desktop');

  readonly direction = computed(() => {
    const found = this.directions.find((d) => d.key === this.directionKey());
    if (!found) {
      throw new Error(`Unknown mockup direction: ${this.directionKey()}`);
    }
    return found;
  });

  readonly frameUrl = computed(() => {
    const view = this.view();
    switch (view) {
      case 'home':
        return 'borebro.app';
      case 'tool':
        return 'borebro.app/play/focus-timer';
      case 'game':
        return 'borebro.app/play/2048';
      default: {
        const unhandled: never = view;
        throw new Error(`Unhandled mockup view: ${String(unhandled)}`);
      }
    }
  });

  private readonly viewportRef = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly frameRef = viewChild.required<ElementRef<HTMLElement>>('frame');
  private readonly availableWidth = signal(DESIGN_WIDTH.desktop);
  private readonly frameHeight = signal(0);
  private resizeObserver?: ResizeObserver;

  readonly frameWidth = computed(() => DESIGN_WIDTH[this.device()]);
  readonly scale = computed(() => Math.min(1, this.availableWidth() / this.frameWidth()));
  readonly scalePercent = computed(() => Math.round(this.scale() * 100));
  readonly scaledHeight = computed(() => Math.ceil(this.frameHeight() * this.scale()));

  constructor() {
    this.loadFonts();
    afterNextRender(() => this.observeSizes());
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
    this.document.getElementById(FONT_LINK_ID)?.remove();
  }

  private observeSizes(): void {
    const viewport = this.viewportRef().nativeElement;
    const frame = this.frameRef().nativeElement;
    this.resizeObserver = new ResizeObserver(() => {
      this.availableWidth.set(viewport.clientWidth);
      // offsetHeight ignores the scale transform, so this is the unscaled design height.
      this.frameHeight.set(frame.offsetHeight);
    });
    this.resizeObserver.observe(viewport);
    this.resizeObserver.observe(frame);
  }

  private loadFonts(): void {
    if (this.document.getElementById(FONT_LINK_ID)) {
      return;
    }
    const link = this.document.createElement('link');
    link.id = FONT_LINK_ID;
    link.rel = 'stylesheet';
    link.href = FONT_HREF;
    link.onerror = () => console.error(`[ui-mockups] Failed to load mockup fonts from ${FONT_HREF}`);
    this.document.head.appendChild(link);
  }
}
