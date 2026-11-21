import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DockComponent } from './layout/dock/dock.component';
import { FooterComponent } from './layout/footer/footer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, DockComponent, FooterComponent],
  template: `
    <div class="shell">
      <app-dock />
      <div class="shell__stage">
        <div class="shell__panel">
          <main class="shell__main">
            <router-outlet />
          </main>
          <app-footer />
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .shell {
        min-height: 100vh;
      }

      .shell__stage {
        min-height: 100vh;
        padding: 1.1rem 1.1rem 1.1rem calc(var(--bb-dock) + 1.1rem);
      }

      .shell__panel {
        min-height: calc(100vh - 2.2rem);
        border: 1px solid rgba(11, 31, 58, 0.1);
        border-radius: 32px;
        background: var(--bb-panel);
        box-shadow: var(--bb-shadow);
        overflow: clip;
        display: grid;
        grid-template-rows: 1fr auto;
      }

      .shell__main {
        min-width: 0;
      }

      @media (max-width: 820px) {
        .shell__stage {
          padding: 0.75rem 0.75rem 88px;
        }

        .shell__panel {
          min-height: calc(100vh - 96px);
          border-radius: 24px;
        }
      }
    `,
  ],
})
export class AppComponent {}
