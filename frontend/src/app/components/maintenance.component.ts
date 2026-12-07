import { Component, OnInit , ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-maintenance',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <h1>Maintenance Requests</h1>
      <p>Track repair tickets, assign priority levels, and log resolution notes.</p>
    </div>
    <div class="card">
      <h2>{{editId ? 'Update Maintenance Ticket' : 'Log New Maintenance Request'}}</h2>
      <div *ngIf="error" class="alert-error">{{error}}</div>
      <div *ngIf="success" class="alert-success">{{success}}</div>
      <form (ngSubmit)="save()">
        <div class="form-grid">
          <div class="field"><label>Rental Unit *</label>
            <select [(ngModel)]="selectedUnitId" name="unitId" required [disabled]="!!editId">
              <option [ngValue]="null">-- Select Rental Unit --</option>
              <option *ngFor="let u of units" [ngValue]="u.unitId">{{u.property?.propertyName}} - Unit {{u.unitNumber}}</option>
            </select>
          </div>
          <div class="field"><label>Reported By (Optional)</label>
            <select [(ngModel)]="selectedTenantId" name="tenantId" [disabled]="!!editId">
              <option [ngValue]="null">-- Select Tenant --</option>
              <option *ngFor="let t of tenants" [ngValue]="t.tenantId">{{t.fullName}}</option>
            </select>
          </div>
          <div class="field"><label>Issue Category</label>
            <select [(ngModel)]="form.issueCategory" name="cat">
              <option value="Plumbing">Plumbing</option>
              <option value="Electrical">Electrical</option>
              <option value="HVAC / AC">HVAC / AC</option>
              <option value="Carpentry">Carpentry</option>
              <option value="General">General</option>
            </select>
          </div>
          <div class="field"><label>Priority</label>
            <select [(ngModel)]="form.priority" name="priority">
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
          <div class="field"><label>Ticket Status</label>
            <select [(ngModel)]="form.status" name="status">
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
          <div class="field"><label>Issue Description *</label><input [(ngModel)]="form.description" name="desc" placeholder="Describe the issue..." required /></div>
          <div class="field"><label>Resolution Notes</label><input [(ngModel)]="form.resolutionNotes" name="notes" placeholder="Technician remarks..." /></div>
        </div>
        <button type="submit" class="btn btn-primary">{{editId ? 'Update Ticket' : 'Submit Request'}}</button>
        <button *ngIf="editId" type="button" class="btn btn-secondary" (click)="reset()">Cancel</button>
      </form>
    </div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
        <h2 style="margin:0;">Maintenance Tickets ({{filteredList.length}})</h2>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <input [(ngModel)]="searchTerm" name="search" placeholder="Search unit, category, issue..." style="width:230px;" />
          <select [(ngModel)]="statusFilter" name="statusFilter" style="width:160px;">
            <option value="">All Statuses</option>
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Unit</th><th>Category</th><th>Description</th><th>Priority</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            <tr *ngFor="let r of filteredList">
              <td>{{r.requestDate}}</td><td>{{r.rentalUnit?.property?.propertyName}} - {{r.rentalUnit?.unitNumber}}</td>
              <td><b>{{r.issueCategory}}</b></td><td>{{r.description}}</td>
              <td><span class="badge" [ngClass]="r.priority==='High'?'badge-red':(r.priority==='Medium'?'badge-yellow':'badge-blue')">{{r.priority}}</span></td>
              <td><span class="badge" [ngClass]="r.status==='Resolved'?'badge-green':'badge-yellow'">{{r.status}}</span></td>
              <td><button class="btn btn-edit" (click)="edit(r)">Update</button><button class="btn btn-danger" (click)="remove(r.requestId)">Delete</button></td>
            </tr>
            <tr *ngIf="filteredList.length===0"><td colspan="7" style="text-align:center;color:#64748b;padding:20px;">No matching maintenance tickets found.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class MaintenanceComponent implements OnInit {
  list: any[] = []; units: any[] = []; tenants: any[] = []; editId: number | null = null; selectedUnitId: number | null = null; selectedTenantId: number | null = null; error = ''; success = '';
  searchTerm = ''; statusFilter = '';
  form: any = { issueCategory: 'Plumbing', description: '', priority: 'Medium', status: 'Open', resolutionNotes: '' };
  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit() { this.load(); this.api.getAll('units').subscribe(d  => { this.units = d; this.cdr.detectChanges(); }); this.api.getAll('tenants').subscribe(d  => { this.tenants = d; this.cdr.detectChanges(); }); }
  load() { this.api.getAll('maintenance-requests').subscribe(d  => { this.list = d; this.cdr.detectChanges(); }); }
  get filteredList() {
    const q = this.searchTerm.toLowerCase();
    return this.list.filter(r => {
      const matchText = !q || (r.issueCategory || '').toLowerCase().includes(q) || (r.description || '').toLowerCase().includes(q) || (r.rentalUnit?.unitNumber || '').toLowerCase().includes(q);
      const matchStatus = !this.statusFilter || r.status === this.statusFilter;
      return matchText && matchStatus;
    });
  }
  save() {
    this.error = ''; this.success = '';
    if (!this.selectedUnitId) { this.error = 'Please select a Rental Unit.'; return; }
    const payload: any = { ...this.form, rentalUnit: { unitId: this.selectedUnitId } };
    if (this.selectedTenantId) payload.tenant = { tenantId: this.selectedTenantId };
    const req = this.editId ? this.api.update('maintenance-requests', this.editId, payload) : this.api.create('maintenance-requests', payload);
    req.subscribe({ next: () => { this.success = this.editId ? 'Ticket updated!' : 'Maintenance request logged!'; this.reset(); this.load(); }, error: e => this.error = e.error?.message || 'Error saving ticket' });
  }
  edit(r: any) { this.editId = r.requestId; this.selectedUnitId = r.rentalUnit?.unitId; this.selectedTenantId = r.tenant?.tenantId || null; this.form = { ...r }; this.success = ''; }
  remove(id: number) { this.api.delete('maintenance-requests', id).subscribe(() => {
      setTimeout(() => this.cdr.detectChanges()); this.success = 'Ticket deleted.'; this.load(); }); }
  reset() { this.editId = null; this.selectedUnitId = null; this.selectedTenantId = null; this.form = { issueCategory: 'Plumbing', description: '', priority: 'Medium', status: 'Open', resolutionNotes: '' }; }
}