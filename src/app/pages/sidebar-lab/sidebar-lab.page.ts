import { ChangeDetectionStrategy, Component } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SbFloatingComponent } from './variants/sb-floating.component';
import { SbGlassComponent } from './variants/sb-glass.component';
import { SbNavyComponent } from './variants/sb-navy.component';
import { SbRailComponent } from './variants/sb-rail.component';
import { SbStackComponent } from './variants/sb-stack.component';

interface SidebarDirection {
  id: string;
  code: string;
  name: string;
  idea: string;
  canvas: string;
}

/** Dev-only comparison of five elevated sidebar directions, each in a mini app window. */
@Component({
  selector: 'app-sidebar-lab-page',
  standalone: true,
  imports: [NgTemplateOutlet, RouterLink, SbFloatingComponent, SbStackComponent, SbNavyComponent, SbRailComponent, SbGlassComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sidebar-lab.page.html',
  styleUrl: './sidebar-lab.page.scss',
})
export class SidebarLabPage {
  readonly directions: SidebarDirection[] = [
    {
      id: 's1',
      code: 'S1',
      name: 'Floating card',
      idea: 'Today’s sidebar, lifted 12px off the edge: rounded white card, layered soft shadow, accent marker on the active item.',
      canvas: 'Page stays white',
    },
    {
      id: 's2',
      code: 'S2',
      name: 'Stacked cards',
      idea: 'Four small floating cards: brand with streak, sections, a 2×2 pin board, and a navy Surprise card.',
      canvas: 'Page gets a light grey canvas so cards float',
    },
    {
      id: 's3',
      code: 'S3',
      name: 'Navy console',
      idea: 'A deep navy floating panel. Contrast does the lifting; white active pill, weekly streak bar, accent Surprise button.',
      canvas: 'Page stays white',
    },
    {
      id: 's4',
      code: 'S4',
      name: 'Rail + drawer',
      idea: 'Slim labelled icon rail for sections, plus an elevated drawer that is all about your pins and streak.',
      canvas: 'Page stays white',
    },
    {
      id: 's5',
      code: 'S5',
      name: 'Frosted glass',
      idea: 'Translucent glass panel over a soft color wash, color-coded section chips, and a tile pin board.',
      canvas: 'Page gets a faint blue/green/amber wash',
    },
  ];

  readonly ghostCards = Array.from({ length: 6 });
}
