import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './layout/header/header.component';
import { FooterComponent } from './layout/footer/footer.component';
import { FactTickerComponent } from './shared/fact-ticker/fact-ticker.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, FactTickerComponent],
  template: `
    <app-header />
    <app-fact-ticker />
    <main>
      <router-outlet />
    </main>
    <app-footer />
  `,
  styles: [
    `
      main {
        min-height: 60vh;
      }
    `,
  ],
})
export class AppComponent {}
