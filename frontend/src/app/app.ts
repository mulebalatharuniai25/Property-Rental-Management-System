import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterModule],
  template: `
    <div class="layout">
      <aside class="sidebar">
        <div class="brand"><span class="brand-dot"></span> PropLease Admin</div>
        <div class="nav-label">Overview</div>
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" class="nav-link">Dashboard</a>
        <div class="nav-label">Portfolio</div>
        <a routerLink="/properties" routerLinkActive="active" class="nav-link">Properties</a>
        <a routerLink="/units" routerLinkActive="active" class="nav-link">Rental Units</a>
        <a routerLink="/tenants" routerLinkActive="active" class="nav-link">Tenants</a>
        <div class="nav-label">Operations</div>
        <a routerLink="/leases" routerLinkActive="active" class="nav-link">Lease Agreements</a>
        <a routerLink="/payments" routerLinkActive="active" class="nav-link">Rent Payments</a>
        <a routerLink="/maintenance" routerLinkActive="active" class="nav-link">Maintenance</a>
      </aside>
      <main class="main-area">
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class App {}