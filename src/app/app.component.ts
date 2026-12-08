import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './layout/footer/footer.component';
import { SidebarComponent } from './layout/sidebar/sidebar.component';
import { TabbarComponent } from './layout/tabbar/tabbar.component';
import { TopbarComponent } from './layout/topbar/topbar.component';
import { CommandPaletteComponent } from './shared/command-palette/command-palette.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, TopbarComponent, TabbarComponent, FooterComponent, CommandPaletteComponent],
  template: `
    <a class="skip" href="#main">Skip to content</a>
    <app-sidebar />
    <div class="shell">
      <app-topbar />
      <main id="main" class="shell__main" tabindex="-1">
        <router-outlet />
      </main>
      <app-footer />
    </div>
    <app-tabbar />
    <app-command-palette />
  `,
  styles: [
    `
      :host {
        display: block;
        max-width: 100%;
        overflow-x: clip;
      }

      .shell {
        display: grid;
        grid-template-rows: auto 1fr auto;
        min-width: 0;
        max-width: 100%;
        min-height: 100vh;
        min-height: 100dvh;
        margin-left: var(--bb-sidebar);
        padding-bottom: calc(var(--bb-tabbar) + env(safe-area-inset-bottom, 0px));
        overflow-x: clip;
      }

      .shell__main {
        min-width: 0;
        max-width: 100%;
        outline: none;
        overflow-x: clip;
      }

      .skip {
        position: fixed;
        top: 0.6rem;
        left: 0.6rem;
        z-index: 100;
        padding: 0.55rem 0.9rem;
        border-radius: 8px;
        background: var(--bb-navy);
        color: var(--bb-white);
        font-weight: 600;
        transform: translateY(-160%);
        transition: transform 160ms var(--bb-ease);

        &:focus {
          transform: none;
        }
      }
    `,
  ],
})
export class AppComponent {}
