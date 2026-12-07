import { Component, OnInit , ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-tenants',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <h1>Tenants</h1>
      <p>Maintain verified tenant profiles, contact numbers, and permanent addresses.</p>
    </div>
    <div class="card">
      <h2>{{editId ? 'Edit Tenant Profile' : 'Register New Tenant'}}</h2>
      <div *ngIf="error" class="alert-error">{{error}}</div>
      <div *ngIf="success" class="alert-success">{{success}}</div>
      <form (ngSubmit)="save()">
        <div class="form-grid">
          <div class="field"><label>Tenant Code *</label><input [(ngModel)]="form.tenantCode" name="code" placeholder="e.g. TEN-01" required /></div>
          <div class="field"><label>Full Name *</label><input [(ngModel)]="form.fullName" name="name" placeholder="Tenant full name" required /></div>
          <div class="field"><label>Phone Number *</label><input [(ngModel)]="form.phone" name="phone" placeholder="10-digit mobile" required /></div>
          <div class="field"><label>Email Address *</label><input [(ngModel)]="form.email" name="email" type="email" placeholder="tenant@example.com" required /></div>
          <div class="field"><label>Current Address</label><input [(ngModel)]="form.currentAddress" name="addr" placeholder="City / Street" /></div>
        </div>
        <button type="submit" class="btn btn-primary">{{editId ? 'Update Tenant' : 'Save Tenant'}}</button>
        <button *ngIf="editId" type="button" class="btn btn-secondary" (click)="reset()">Cancel</button>
      </form>
    </div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
        <h2 style="margin:0;">Registered Tenants ({{filteredList.length}})</h2>
        <input [(ngModel)]="searchTerm" name="search" placeholder="Search code, name, phone..." style="width:250px;" />
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Code</th><th>Full Name</th><th>Phone</th><th>Email</th><th>Address</th><th>Actions</th></tr></thead>
          <tbody>
            <tr *ngFor="let t of filteredList">
              <td><b>{{t.tenantCode}}</b></td><td>{{t.fullName}}</td><td>{{t.phone}}</td><td>{{t.email}}</td><td>{{t.currentAddress}}</td>
              <td><button class="btn btn-edit" (click)="edit(t)">Edit</button><button class="btn btn-danger" (click)="remove(t.tenantId)">Delete</button></td>
            </tr>
            <tr *ngIf="filteredList.length===0"><td colspan="6" style="text-align:center;color:#64748b;padding:20px;">No matching tenants found.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class TenantsComponent implements OnInit {
  list: any[] = []; editId: number | null = null; error = ''; success = ''; searchTerm = '';
  form: any = { tenantCode: '', fullName: '', phone: '', email: '', currentAddress: '' };
  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit() { this.load(); }
  load() { this.api.getAll('tenants').subscribe(d  => { this.list = d; this.cdr.detectChanges(); }); }
  get filteredList() {
    const q = this.searchTerm.toLowerCase();
    return this.list.filter(t => !q || (t.tenantCode || '').toLowerCase().includes(q) || (t.fullName || '').toLowerCase().includes(q) || (t.phone || '').toLowerCase().includes(q));
  }
  save() {
    this.error = ''; this.success = '';
    const req = this.editId ? this.api.update('tenants', this.editId, this.form) : this.api.create('tenants', this.form);
    req.subscribe({ next: () => { this.success = this.editId ? 'Tenant updated!' : 'Tenant registered!'; this.reset(); this.load(); }, error: e => this.error = e.error?.message || 'Error saving tenant' });
  }
  edit(t: any) { this.editId = t.tenantId; this.form = { ...t }; this.success = ''; }
  remove(id: number) {
    this.error = ''; this.success = '';
    this.api.delete('tenants', id).subscribe({ next: () => { this.success = 'Tenant deleted.'; this.load(); }, error: e => this.error = e.error?.message || 'Cannot delete tenant' });
  }
  reset() { this.editId = null; this.form = { tenantCode: '', fullName: '', phone: '', email: '', currentAddress: '' }; }
}