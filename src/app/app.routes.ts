import { Routes } from '@angular/router';
import { HomePage } from './pages/home/home.page';
import type { CollectionScope } from './pages/category/category.page';

const scope = (value: CollectionScope) => ({ scope: value });
const loadCategory = () => import('./pages/category/category.page').then((m) => m.CategoryPage);

export const routes: Routes = [
  { path: '', component: HomePage, title: 'BoreBro · Desk tools & short games' },
  { path: 'tools', loadComponent: loadCategory, data: scope('tool'), title: 'Desk tools · BoreBro' },
  { path: 'games', loadComponent: loadCategory, data: scope('game'), title: 'Short games · BoreBro' },
  { path: 'chill', loadComponent: loadCategory, data: scope('chill'), title: 'Chill & curious · BoreBro' },
  { path: 'browse', loadComponent: loadCategory, data: scope('all'), title: 'Browse · BoreBro' },
  { path: 'category/:slug', loadComponent: loadCategory, data: scope('category') },
  // Lazy: the play page pulls in every toy component.
  { path: 'play/:id', loadComponent: () => import('./pages/play/play.page').then((m) => m.PlayPage) },
  {
    path: 'card-mockups',
    loadComponent: () => import('./pages/card-mockups/card-mockups.page').then((m) => m.CardMockupsPage),
  },
  { path: 'card-lab', loadComponent: () => import('./pages/card-lab/card-lab.page').then((m) => m.CardLabPage) },
  {
    path: 'sidebar-lab',
    loadComponent: () => import('./pages/sidebar-lab/sidebar-lab.page').then((m) => m.SidebarLabPage),
  },
  { path: 'ui-mockups', loadComponent: () => import('./pages/ui-mockups/ui-mockups.page').then((m) => m.UiMockupsPage) },
  { path: '**', redirectTo: '' },
];
