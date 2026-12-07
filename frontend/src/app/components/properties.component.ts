import { Component, OnInit , ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-properties',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="card">
      <h2>{{editId ? 'Edit Property' : 'Add New Property'}}</h2>
      <div *ngIf="error" class="alert-error">{{error}}</div>
      <form (ngSubmit)="save()">
        <div class="form-grid">
          <input [(ngModel)]="form.propertyCode" name="code" placeholder="Property Code (PROP-101)" required />
          <input [(ngModel)]="form.propertyName" name="name" placeholder="Property Name" required />
          <select [(ngModel)]="form.propertyType" name="type">
            <option value="Apartment">Apartment</option>
            <option value="Villa">Villa</option>
            <option value="Commercial">Commercial</option>
          </select>
          <input [(ngModel)]="form.address" name="address" placeholder="Street Address" required />
          <input [(ngModel)]="form.city" name="city" placeholder="City" required />
          <input [(ngModel)]="form.managerName" name="manager" placeholder="Manager Name" required />
        </div>
        <button type="submit" class="btn btn-primary">{{editId ? 'Update' : 'Save Property'}}</button>
        <button *ngIf="editId" type="button" class="btn btn-secondary" (click)="reset()">Cancel</button>
      </form>
    </div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:10px;">
        <h2 style="margin:0;">Properties Directory</h2>
        <input [(ngModel)]="searchTerm" name="search" placeholder="Search code, name, city..." style="width:240px;" />
      </div>
      <table>
        <thead><tr><th>Code</th><th>Name</th><th>Type</th><th>City</th><th>Manager</th><th>Actions</th></tr></thead>
        <tbody>
          <tr *ngFor="let p of filteredList">
            <td><b>{{p.propertyCode}}</b></td><td>{{p.propertyName}}</td><td>{{p.propertyType}}</td><td>{{p.city}}</td><td>{{p.managerName}}</td>
            <td><button class="btn btn-edit" (click)="edit(p)">Edit</button><button class="btn btn-danger" (click)="remove(p.propertyId)">Delete</button></td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class PropertiesComponent implements OnInit {
  list: any[] = [];
  editId: number | null = null;
  error = '';
  searchTerm = '';
  form: any = { propertyCode: '', propertyName: '', propertyType: 'Apartment', address: '', city: '', managerName: '', active: true };
  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit() { this.load(); }
  load() { this.api.getAll('properties').subscribe(d  => { this.list = d; this.cdr.detectChanges(); }); }
  get filteredList() {
    const q = this.searchTerm.toLowerCase();
    return this.list.filter(p => !q || (p.propertyCode || '').toLowerCase().includes(q) || (p.propertyName || '').toLowerCase().includes(q) || (p.city || '').toLowerCase().includes(q));
  }
  save() {
    this.error = '';
    const req = this.editId ? this.api.update('properties', this.editId, this.form) : this.api.create('properties', this.form);
    req.subscribe({ next: () => { this.reset(); this.load(); }, error: e => this.error = e.error?.message || 'Error' });
  }
  edit(p: any) { this.editId = p.propertyId; this.form = { ...p }; }
  remove(id: number) {
    this.error = '';
    this.api.delete('properties', id).subscribe({ next: () => this.load(), error: e => this.error = e.error?.message || 'Cannot delete' });
  }
  reset() { this.editId = null; this.form = { propertyCode: '', propertyName: '', propertyType: 'Apartment', address: '', city: '', managerName: '', active: true }; }
}