import { Component, OnInit , ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-units',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <h1>Rental Units</h1>
      <p>Manage individual flats, suites, floor levels, monthly rent, and live occupancy status.</p>
    </div>
    <div class="card">
      <h2>{{editId ? 'Edit Rental Unit' : 'Add Rental Unit'}}</h2>
      <div *ngIf="error" class="alert-error">{{error}}</div>
      <div *ngIf="success" class="alert-success">{{success}}</div>
      <form (ngSubmit)="save()">
        <div class="form-grid">
          <div class="field"><label>Parent Property *</label>
            <select [(ngModel)]="selectedPropertyId" name="propId" required>
              <option [ngValue]="null">-- Select Property --</option>
              <option *ngFor="let p of properties" [ngValue]="p.propertyId">{{p.propertyName}} ({{p.propertyCode}})</option>
            </select>
          </div>
          <div class="field"><label>Unit Number *</label><input [(ngModel)]="form.unitNumber" name="unitNum" placeholder="e.g. A-101" required /></div>
          <div class="field"><label>Floor *</label><input [(ngModel)]="form.floor" name="floor" type="number" required /></div>
          <div class="field"><label>Bedrooms (BHK) *</label><input [(ngModel)]="form.bedrooms" name="bedrooms" type="number" required /></div>
          <div class="field"><label>Monthly Rent (Rs.) *</label><input [(ngModel)]="form.monthlyRent" name="rent" type="number" required /></div>
          <div class="field"><label>Availability Status</label>
            <select [(ngModel)]="form.unitStatus" name="status">
              <option value="Vacant">Vacant</option>
              <option value="Occupied">Occupied</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
        </div>
        <button type="submit" class="btn btn-primary">{{editId ? 'Update Unit' : 'Save Unit'}}</button>
        <button *ngIf="editId" type="button" class="btn btn-secondary" (click)="reset()">Cancel</button>
      </form>
    </div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
        <h2 style="margin:0;">Units Inventory ({{filteredList.length}})</h2>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <input [(ngModel)]="searchTerm" name="search" placeholder="Search unit or property..." style="width:220px;" />
          <select [(ngModel)]="statusFilter" name="statusFilter" style="width:160px;">
            <option value="">All Statuses</option>
            <option value="Vacant">Vacant</option>
            <option value="Occupied">Occupied</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Property</th><th>Unit #</th><th>Floor</th><th>BHK</th><th>Rent</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            <tr *ngFor="let u of filteredList">
              <td>{{u.property?.propertyName}}</td><td><b>{{u.unitNumber}}</b></td><td>{{u.floor}}</td><td>{{u.bedrooms}} BHK</td><td>Rs. {{u.monthlyRent}}</td>
              <td><span class="badge" [ngClass]="u.unitStatus==='Vacant'?'badge-green':(u.unitStatus==='Occupied'?'badge-yellow':'badge-red')">{{u.unitStatus}}</span></td>
              <td><button class="btn btn-edit" (click)="edit(u)">Edit</button><button class="btn btn-danger" (click)="remove(u.unitId)">Delete</button></td>
            </tr>
            <tr *ngIf="filteredList.length===0"><td colspan="7" style="text-align:center;color:#64748b;padding:20px;">No matching units found.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class UnitsComponent implements OnInit {
  list: any[] = []; properties: any[] = []; editId: number | null = null; selectedPropertyId: number | null = null; error = ''; success = '';
  searchTerm = ''; statusFilter = '';
  form: any = { unitNumber: '', floor: 1, bedrooms: 2, monthlyRent: 15000, unitStatus: 'Vacant' };
  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit() { this.load(); this.api.getAll('properties').subscribe(d  => { this.properties = d; this.cdr.detectChanges(); }); }
  load() { this.api.getAll('units').subscribe(d  => { this.list = d; this.cdr.detectChanges(); }); }
  get filteredList() {
    const q = this.searchTerm.toLowerCase();
    return this.list.filter(u => {
      const matchText = !q || (u.unitNumber || '').toLowerCase().includes(q) || (u.property?.propertyName || '').toLowerCase().includes(q);
      const matchStatus = !this.statusFilter || u.unitStatus === this.statusFilter;
      return matchText && matchStatus;
    });
  }
  save() {
    this.error = ''; this.success = '';
    if (!this.selectedPropertyId) { this.error = 'Please select a Property first.'; return; }
    const payload = { ...this.form, property: { propertyId: this.selectedPropertyId } };
    const req = this.editId ? this.api.update('units', this.editId, payload) : this.api.create('units', payload);
    req.subscribe({ next: () => { this.success = this.editId ? 'Unit updated!' : 'Rental unit saved!'; this.reset(); this.load(); }, error: e => this.error = e.error?.message || 'Error saving unit' });
  }
  edit(u: any) { this.editId = u.unitId; this.selectedPropertyId = u.property?.propertyId; this.form = { ...u }; this.success = ''; }
  remove(id: number) {
    this.error = ''; this.success = '';
    this.api.delete('units', id).subscribe({ next: () => { this.success = 'Unit deleted.'; this.load(); }, error: e => this.error = e.error?.message || 'Cannot delete unit' });
  }
  reset() { this.editId = null; this.selectedPropertyId = null; this.form = { unitNumber: '', floor: 1, bedrooms: 2, monthlyRent: 15000, unitStatus: 'Vacant' }; }
}