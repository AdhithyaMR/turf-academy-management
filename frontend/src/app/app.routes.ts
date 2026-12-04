import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { BookingsComponent } from './components/bookings/bookings.component';
import { PublicPortalComponent } from './components/public-portal/public-portal.component';
import { SettlementsComponent } from './components/settlements/settlements.component';
import { AcademyComponent } from './components/academy/academy.component';
import { AccountingComponent } from './components/accounting/accounting.component';
import { SettingsComponent } from './components/settings/settings.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'bookings', component: BookingsComponent },
  { path: 'book-online', component: PublicPortalComponent },
  { path: 'settlements', component: SettlementsComponent },
  { path: 'academy', component: AcademyComponent },
  { path: 'accounting', component: AccountingComponent },
  { path: 'settings', component: SettingsComponent },
  { path: '**', redirectTo: 'dashboard' }
];
