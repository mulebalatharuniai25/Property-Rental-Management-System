import { Component, OnInit , ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-leases',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <h1>Lease Agreements</h1>
      <p>Activate contracts, track 30-day expiry alerts, and renew leases in one click.</p>
    </div>

    <div class="card">
      <h2>{{editId ? 'Edit Lease Agreement' : 'Create Lease Agreement'}}</h2>
      <div *ngIf="error" class="alert-error">{{error}}</div>
      <div *ngIf="success" class="alert-success">{{success}}</div>
      <form (ngSubmit)="save()">
        <div class="form-grid">
          <div class="field"><label>Lease Number *</label><input [(ngModel)]="form.leaseNumber" name="num" placeholder="e.g. LSE-01" required /></div>
          <div class="field"><label>Rental Unit *</label>
            <select [(ngModel)]="selectedUnitId" (ngModelChange)="onUnitChange($event)" name="unitId" required [disabled]="!!editId">
              <option [ngValue]="null">-- Select Rental Unit --</option>
              <option *ngFor="let u of units" [ngValue]="u.unitId">{{u.property?.propertyName}} - Unit {{u.unitNumber}} ({{u.occupancyStatus}})</option>
            </select>
          </div>
          <div class="field"><label>Tenant *</label>
            <select [(ngModel)]="selectedTenantId" name="tenantId" required [disabled]="!!editId">
              <option [ngValue]="null">-- Select Tenant --</option>
              <option *ngFor="let t of tenants" [ngValue]="t.tenantId">{{t.fullName}} ({{t.tenantCode}})</option>
            </select>
          </div>
          <div class="field"><label>Start Date *</label><input [(ngModel)]="form.startDate" name="start" type="date" required /></div>
          <div class="field"><label>End Date *</label><input [(ngModel)]="form.endDate" name="end" type="date" required /></div>
          <div class="field"><label>Monthly Rent (Rs.) *</label><input [(ngModel)]="form.monthlyRent" name="rent" type="number" required /></div>
          <div class="field"><label>Security Deposit (Rs.)</label><input [(ngModel)]="form.securityDeposit" name="dep" type="number" /></div>
          <div class="field"><label>Lease Status</label>
            <select [(ngModel)]="form.leaseStatus" name="status">
              <option value="Active">Active</option>
              <option value="Expired">Expired</option>
              <option value="Terminated">Terminated</option>
            </select>
          </div>
        </div>
        <button type="submit" class="btn btn-primary">{{editId ? 'Update Lease' : 'Activate Lease'}}</button>
        <button *ngIf="editId" type="button" class="btn btn-secondary" (click)="reset()">Cancel</button>
      </form>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
        <h2 style="margin:0;">Lease Agreements ({{filteredList.length}}) <span *ngIf="expiringCount > 0" class="badge badge-yellow" style="margin-left:8px;">{{expiringCount}} Expiring Within 30 Days</span></h2>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <input [(ngModel)]="searchTerm" name="search" placeholder="Search lease #, unit, tenant..." style="width:220px;" />
          <select [(ngModel)]="statusFilter" name="statusFilter" style="width:165px;">
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="EXPIRING">Expiring Soon (&le;30d)</option>
            <option value="Expired">Expired</option>
            <option value="Terminated">Terminated</option>
          </select>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Lease #</th><th>Property & Unit</th><th>Tenant</th><th>Duration</th><th>Rent</th><th>Status & Alerts</th><th>Actions</th></tr></thead>
          <tbody>
            <tr *ngFor="let l of filteredList">
              <td><b>{{l.leaseNumber}}</b></td>
              <td>{{l.rentalUnit?.property?.propertyName}} - {{l.rentalUnit?.unitNumber}}</td>
              <td>{{l.tenant?.fullName}}</td>
              <td>{{l.startDate}} to {{l.endDate}}</td>
              <td>Rs. {{l.monthlyRent}}</td>
              <td>
                <span class="badge" [ngClass]="l.leaseStatus==='Active'?'badge-green':'badge-red'">{{l.leaseStatus}}</span>
                <span *ngIf="daysLeft(l) >= 0 && daysLeft(l) <= 30 && l.leaseStatus==='Active'" class="badge badge-yellow" style="margin-left:6px;">Expiring in {{daysLeft(l)}}d</span>
                <span *ngIf="daysLeft(l) < 0 && l.leaseStatus==='Active'" class="badge badge-red" style="margin-left:6px;">Past Due</span>
              </td>
              <td>
                <button class="btn btn-edit" style="background:#ecfdf5;color:#059669;" (click)="renew(l)">Renew (+1 Yr)</button>
                <button class="btn btn-edit" (click)="edit(l)">Edit</button>
                <button class="btn btn-danger" (click)="remove(l.leaseId)">Delete</button>
              </td>
            </tr>
            <tr *ngIf="filteredList.length===0"><td colspan="7" style="text-align:center;color:#64748b;padding:20px;">No matching leases found.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class LeasesComponent implements OnInit {
  list: any[] = []; units: any[] = []; tenants: any[] = []; editId: number | null = null; selectedUnitId: number | null = null; selectedTenantId: number | null = null; error = ''; success = '';
  searchTerm = ''; statusFilter = '';
  form: any = { leaseNumber: '', startDate: '', endDate: '', monthlyRent: 15000, securityDeposit: 30000, leaseStatus: 'Active' };

  constructor(private api: ApiService, private http: HttpClient, private cdr: ChangeDetectorRef) {}
  ngOnInit() { this.load(); this.api.getAll('units').subscribe(d  => { this.units = d; this.cdr.detectChanges(); }); this.api.getAll('tenants').subscribe(d  => { this.tenants = d; this.cdr.detectChanges(); }); }
  load() { this.api.getAll('leases').subscribe(d  => { this.list = d; this.cdr.detectChanges(); }); }

  daysLeft(l: any): number {
    if (!l?.endDate) return 999;
    const end = new Date(l.endDate + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }

  get expiringCount(): number {
    return this.list.filter(l => l.leaseStatus === 'Active' && this.daysLeft(l) >= 0 && this.daysLeft(l) <= 30).length;
  }

  onUnitChange(unitId: number | null) {
    if (!unitId || this.editId) return;
    const u = this.units.find(item => item.unitId === unitId);
    if (u && u.monthlyRent) { this.form.monthlyRent = u.monthlyRent; this.form.securityDeposit = u.monthlyRent * 2; }
  }

  get filteredList() {
    const q = this.searchTerm.toLowerCase();
    return this.list.filter(l => {
      const matchText = !q || (l.leaseNumber || '').toLowerCase().includes(q) || (l.rentalUnit?.unitNumber || '').toLowerCase().includes(q) || (l.tenant?.fullName || '').toLowerCase().includes(q);
      const matchStatus = !this.statusFilter
        || (this.statusFilter === 'EXPIRING' ? (l.leaseStatus === 'Active' && this.daysLeft(l) >= 0 && this.daysLeft(l) <= 30) : l.leaseStatus === this.statusFilter);
      return matchText && matchStatus;
    });
  }

  renew(l: any) {
    this.error = ''; this.success = '';
    this.http.put(`http://localhost:8080/api/leases/${l.leaseId}/renew?months=12`, {}).subscribe({
      next: (updated: any) => { this.success = `Lease ${l.leaseNumber} renewed until ${updated.endDate}!`; this.load(); },
      error: e => this.error = e.error?.message || 'Error renewing lease'
    });
  }

  save() {
    this.error = ''; this.success = '';
    if (!this.selectedUnitId || !this.selectedTenantId) { this.error = 'Please select both a Rental Unit and a Tenant.'; return; }
    const payload = { ...this.form, rentalUnit: { unitId: this.selectedUnitId }, tenant: { tenantId: this.selectedTenantId } };
    const req = this.editId ? this.api.update('leases', this.editId, payload) : this.api.create('leases', payload);
    req.subscribe({ next: () => { this.success = this.editId ? 'Lease updated!' : 'Lease activated!'; this.reset(); this.load(); }, error: e => this.error = e.error?.message || 'Error saving lease' });
  }

  edit(l: any) { this.editId = l.leaseId; this.selectedUnitId = l.rentalUnit?.unitId; this.selectedTenantId = l.tenant?.tenantId; this.form = { ...l }; this.success = ''; }
  remove(id: number) { this.api.delete('leases', id).subscribe(() => {
      setTimeout(() => this.cdr.detectChanges()); this.success = 'Lease deleted.'; this.load(); }); }
  reset() { this.editId = null; this.selectedUnitId = null; this.selectedTenantId = null; this.form = { leaseNumber: '', startDate: '', endDate: '', monthlyRent: 15000, securityDeposit: 30000, leaseStatus: 'Active' }; }
}