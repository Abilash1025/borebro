import { Routes } from '@angular/router';
import { HomePage } from './pages/home/home.page';
import { CategoryPage } from './pages/category/category.page';
import { PlayPage } from './pages/play/play.page';
import { CardMockupsPage } from './pages/card-mockups/card-mockups.page';

export const routes: Routes = [
  { path: '', component: HomePage },
  { path: 'card-mockups', component: CardMockupsPage },
  { path: 'category/:slug', component: CategoryPage },
  { path: 'play/:id', component: PlayPage },
  { path: '**', redirectTo: '' },
];
