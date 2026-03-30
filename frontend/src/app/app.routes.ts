import { Routes } from '@angular/router';
import { HomePageComponent } from './pages/home-page.component';
import { ClientPageComponent } from './pages/client-page.component';
import { AdminPageComponent } from './pages/admin-page.component';

export const routes: Routes = [
  { path: '', component: HomePageComponent },
  { path: 'cliente', component: ClientPageComponent },
  { path: 'admin', component: AdminPageComponent },
  { path: '**', redirectTo: '' }
];
