import { Component, OnInit , ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page-header">
      <h1>Portfolio Overview</h1>
      <p>Real-time occupancy, revenue collections, lease expiries, and maintenance status.</p>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-bottom:24px;">
      <div class="card" style="margin:0;border-left:4px solid #2563eb;">
        <div style="font-size:0.8rem;color:#64748b;font-weight:600;">Total Properties</div>
        <div style="font-size:1.75rem;font-weight:700;margin-top:6px;">{{properties.length}}</div>
      </div>
      <div class="card" style="margin:0;border-left:4px solid #16a34a;">
        <div style="font-size:0.8rem;color:#64748b;font-weight:600;">Vacant / Total Units</div>
        <div style="font-size:1.75rem;font-weight:700;margin-top:6px;">{{vacantUnits}} / {{units.length}}</div>
      </div>
      <div class="card" style="margin:0;border-left:4px solid #7c3aed;">
        <div style="font-size:0.8rem;color:#64748b;font-weight:600;">Active Leases</div>
        <div style="font-size:1.75rem;font-weight:700;margin-top:6px;">{{activeLeases}}</div>
      </div>
      <div class="card" style="margin:0;border-left:4px solid #059669;">
        <div style="font-size:0.8rem;color:#64748b;font-weight:600;">Revenue Collected</div>
        <div style="font-size:1.75rem;font-weight:700;margin-top:6px;color:#059669;">Rs. {{totalRevenue}}</div>
      </div>
      <div class="card" style="margin:0;border-left:4px solid #d97706;">
        <div style="font-size:0.8rem;color:#64748b;font-weight:600;">Expiring (&le;30 Days)</div>
        <div style="font-size:1.75rem;font-weight:700;margin-top:6px;color:#d97706;">{{expiringLeases}}</div>
      </div>
      <div class="card" style="margin:0;border-left:4px solid #dc2626;">
        <div style="font-size:0.8rem;color:#64748b;font-weight:600;">Open Maintenance</div>
        <div style="font-size:1.75rem;font-weight:700;margin-top:6px;">{{openTickets}}</div>
      </div>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <h2 style="margin:0;">Recent Leases & Expiry Status</h2>
        <a routerLink="/leases" class="btn btn-edit" style="text-decoration:none;">Manage Leases &rarr;</a>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Lease #</th><th>Property & Unit</th><th>Tenant</th><th>Duration</th><th>Rent</th><th>Status & Alerts</th></tr></thead>
          <tbody>
            <tr *ngFor="let l of leases">
              <td><b>{{l.leaseNumber}}</b></td>
              <td>{{l.rentalUnit?.property?.propertyName}} - {{l.rentalUnit?.unitNumber}}</td>
              <td>{{l.tenant?.fullName}}</td>
              <td>{{l.startDate}} to {{l.endDate}}</td>
              <td>Rs. {{l.monthlyRent}}</td>
              <td>
                <span class="badge" [ngClass]="l.leaseStatus==='Active'?'badge-green':'badge-red'">{{l.leaseStatus}}</span>
                <span *ngIf="daysLeft(l) >= 0 && daysLeft(l) <= 30 && l.leaseStatus==='Active'" class="badge badge-yellow" style="margin-left:6px;">Expiring in {{daysLeft(l)}}d</span>
              </td>
            </tr>
            <tr *ngIf="leases.length===0"><td colspan="6" style="text-align:center;color:#64748b;padding:20px;">No leases yet. Add Properties, Units, and Tenants first!</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  properties: any[] = []; units: any[] = []; leases: any[] = []; payments: any[] = []; tickets: any[] = [];
  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit() {
    this.api.getAll('properties').subscribe(d  => { this.properties = d; this.cdr.detectChanges(); });
    this.api.getAll('units').subscribe(d  => { this.units = d; this.cdr.detectChanges(); });
    this.api.getAll('leases').subscribe(d  => { this.leases = d; this.cdr.detectChanges(); });
    this.api.getAll('payments').subscribe(d  => { this.payments = d; this.cdr.detectChanges(); });
    this.api.getAll('maintenance').subscribe(d  => { this.tickets = d; this.cdr.detectChanges(); });
  }
  daysLeft(l: any): number {
    if (!l?.endDate) return 999;
    const end = new Date(l.endDate + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }
  get vacantUnits() { return this.units.filter(u => u.occupancyStatus === 'Vacant').length; }
  get activeLeases() { return this.leases.filter(l => l.leaseStatus === 'Active').length; }
  get expiringLeases() { return this.leases.filter(l => l.leaseStatus === 'Active' && this.daysLeft(l) >= 0 && this.daysLeft(l) <= 30).length; }
  get totalRevenue() { return this.payments.filter(p => p.paymentStatus === 'Paid').reduce((s, p) => s + (Number(p.amountPaid) || 0), 0); }
  get openTickets() { return this.tickets.filter(t => t.ticketStatus !== 'Resolved' && t.ticketStatus !== 'Closed').length; }
}