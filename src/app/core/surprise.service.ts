import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { ToyCatalogService } from './toy-catalog.service';

@Injectable({ providedIn: 'root' })
export class SurpriseService {
  private readonly catalog = inject(ToyCatalogService);
  private readonly router = inject(Router);

  go(excludeId?: string): void {
    const toy = this.catalog.getRandom(excludeId);
    void this.router.navigate(['/play', toy.id]);
  }
}
