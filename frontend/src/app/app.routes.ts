import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard.component';
import { PropertiesComponent } from './components/properties.component';
import { UnitsComponent } from './components/units.component';
import { TenantsComponent } from './components/tenants.component';
import { LeasesComponent } from './components/leases.component';
import { PaymentsComponent } from './components/payments.component';
import { MaintenanceComponent } from './components/maintenance.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'properties', component: PropertiesComponent },
  { path: 'units', component: UnitsComponent },
  { path: 'tenants', component: TenantsComponent },
  { path: 'leases', component: LeasesComponent },
  { path: 'payments', component: PaymentsComponent },
  { path: 'maintenance', component: MaintenanceComponent }
];