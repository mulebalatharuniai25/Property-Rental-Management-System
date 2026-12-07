import { Component, OnInit , ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-payments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <h1>Rent Payments & Ledger</h1>
      <p>Record monthly rent collections, payment modes, and track overdue balances.</p>
    </div>

    <div class="card">
      <h2>{{editId ? 'Edit Payment Receipt' : 'Record Rent Payment'}}</h2>
      <div *ngIf="error" class="alert-error">{{error}}</div>
      <div *ngIf="success" class="alert-success">{{success}}</div>
      <form (ngSubmit)="save()">
        <div class="form-grid">
          <div class="field"><label>Receipt # *</label><input [(ngModel)]="form.receiptNumber" name="rec" placeholder="e.g. RCP-101" required /></div>
          <div class="field"><label>Active Lease *</label>
            <select [(ngModel)]="selectedLeaseId" (ngModelChange)="onLeaseChange($event)" name="leaseId" required [disabled]="!!editId">
              <option [ngValue]="null">-- Select Lease --</option>
              <option *ngFor="let l of leases" [ngValue]="l.leaseId">{{l.leaseNumber}} &mdash; {{l.tenant?.fullName}} ({{l.rentalUnit?.unitNumber}})</option>
            </select>
          </div>
          <div class="field"><label>Billing Month *</label><input [(ngModel)]="form.billingMonth" name="month" placeholder="e.g. Dec 2026" required /></div>
          <div class="field"><label>Amount Paid (Rs.) *</label><input [(ngModel)]="form.amountPaid" name="amt" type="number" required /></div>
          <div class="field"><label>Payment Date *</label><input [(ngModel)]="form.paymentDate" name="pdate" type="date" required /></div>
          <div class="field"><label>Payment Mode</label>
            <select [(ngModel)]="form.paymentMode" name="mode">
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Cash">Cash</option>
              <option value="Card">Card</option>
            </select>
          </div>
          <div class="field"><label>Transaction Ref</label><input [(ngModel)]="form.transactionRef" name="ref" placeholder="UTR / Ref ID" /></div>
          <div class="field"><label>Payment Status</label>
            <select [(ngModel)]="form.paymentStatus" name="status">
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Overdue">Overdue</option>
            </select>
          </div>
        </div>
        <button type="submit" class="btn btn-primary">{{editId ? 'Update Receipt' : 'Save Payment'}}</button>
        <button *ngIf="editId" type="button" class="btn btn-secondary" (click)="reset()">Cancel</button>
      </form>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:14px;">
        <h2 style="margin:0;">Payment Ledger ({{filteredList.length}}) &bull; Total Collected: Rs. {{totalCollected}}</h2>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <input [(ngModel)]="searchTerm" name="search" placeholder="Search receipt, tenant, month..." style="width:230px;" />
          <select [(ngModel)]="statusFilter" name="statusFilter" style="width:150px;">
            <option value="">All Statuses</option>
            <option value="Paid">Paid</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
          </select>
          <button type="button" class="btn btn-secondary" (click)="exportCsv()">Export CSV</button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Receipt #</th><th>Lease & Unit</th><th>Tenant</th><th>Month</th><th>Amount</th><th>Mode</th><th>Date</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            <tr *ngFor="let p of filteredList">
              <td><b>{{p.receiptNumber}}</b></td>
              <td>{{p.lease?.leaseNumber}} ({{p.lease?.rentalUnit?.unitNumber}})</td>
              <td>{{p.lease?.tenant?.fullName}}</td>
              <td>{{p.billingMonth}}</td>
              <td><b>Rs. {{p.amountPaid}}</b></td>
              <td>{{p.paymentMode}}</td>
              <td>{{p.paymentDate}}</td>
              <td><span class="badge" [ngClass]="p.paymentStatus==='Paid'?'badge-green':(p.paymentStatus==='Pending'?'badge-yellow':'badge-red')">{{p.paymentStatus}}</span></td>
              <td><button class="btn btn-edit" (click)="edit(p)">Edit</button><button class="btn btn-danger" (click)="remove(p.paymentId)">Delete</button></td>
            </tr>
            <tr *ngIf="filteredList.length===0"><td colspan="9" style="text-align:center;color:#64748b;padding:20px;">No payment records found.</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class PaymentsComponent implements OnInit {
  list: any[] = []; leases: any[] = []; editId: number | null = null; selectedLeaseId: number | null = null; error = ''; success = '';
  searchTerm = ''; statusFilter = '';
  form: any = { receiptNumber: '', billingMonth: 'Dec 2026', amountPaid: 0, paymentDate: new Date().toISOString().slice(0, 10), paymentMode: 'UPI', transactionRef: '', paymentStatus: 'Paid' };

  constructor(private api: ApiService, private cdr: ChangeDetectorRef) {}
  ngOnInit() { this.load(); this.api.getAll('leases').subscribe(d  => { this.leases = d; this.cdr.detectChanges(); }); }
  load() { this.api.getAll('payments').subscribe(d  => { this.list = d; this.cdr.detectChanges(); }); }

  onLeaseChange(leaseId: number | null) {
    if (!leaseId || this.editId) return;
    const l = this.leases.find(item => item.leaseId === leaseId);
    if (l && l.monthlyRent) this.form.amountPaid = l.monthlyRent;
  }

  get totalCollected() {
    return this.list.filter(p => p.paymentStatus === 'Paid').reduce((sum, p) => sum + (Number(p.amountPaid) || 0), 0);
  }

  get filteredList() {
    const q = this.searchTerm.toLowerCase();
    return this.list.filter(p => {
      const matchText = !q || (p.receiptNumber || '').toLowerCase().includes(q) || (p.billingMonth || '').toLowerCase().includes(q) || (p.lease?.tenant?.fullName || '').toLowerCase().includes(q);
      const matchStatus = !this.statusFilter || p.paymentStatus === this.statusFilter;
      return matchText && matchStatus;
    });
  }

  save() {
    this.error = ''; this.success = '';
    if (!this.selectedLeaseId) { this.error = 'Please select a Lease Agreement.'; return; }
    const payload = { ...this.form, lease: { leaseId: this.selectedLeaseId } };
    const req = this.editId ? this.api.update('payments', this.editId, payload) : this.api.create('payments', payload);
    req.subscribe({ next: () => { this.success = this.editId ? 'Receipt updated!' : 'Payment recorded!'; this.reset(); this.load(); }, error: e => this.error = e.error?.message || 'Error saving payment' });
  }

  edit(p: any) { this.editId = p.paymentId; this.selectedLeaseId = p.lease?.leaseId; this.form = { ...p }; this.success = ''; }
  remove(id: number) { this.api.delete('payments', id).subscribe(() => {
      setTimeout(() => this.cdr.detectChanges()); this.success = 'Payment record deleted.'; this.load(); }); }
  reset() { this.editId = null; this.selectedLeaseId = null; this.form = { receiptNumber: '', billingMonth: 'Dec 2026', amountPaid: 0, paymentDate: new Date().toISOString().slice(0, 10), paymentMode: 'UPI', transactionRef: '', paymentStatus: 'Paid' }; }

  exportCsv() {
    const headers = ['Receipt #', 'Lease #', 'Unit', 'Tenant', 'Billing Month', 'Amount Paid', 'Mode', 'Payment Date', 'Status'];
    const rows = this.filteredList.map(p => [
      p.receiptNumber, p.lease?.leaseNumber || '', p.lease?.rentalUnit?.unitNumber || '',
      p.lease?.tenant?.fullName || '', p.billingMonth, p.amountPaid, p.paymentMode, p.paymentDate, p.paymentStatus
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'rent-payments-ledger.csv'; a.click();
    URL.revokeObjectURL(url);
  }
}