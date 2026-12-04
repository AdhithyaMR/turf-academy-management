import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-accounting',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px; font-weight:800;">Unified Turf & Academy Accounting</h2>
        <p style="margin:4px 0 0; color:var(--text-muted); font-size:13.5px;">
          Combined income & expenditure across Turf Bookings, Cricket & Football Coaching, Salaries, Utilities & Pending Dues
        </p>
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn btn-secondary" (click)="exportCsv()">Export CSV Report</button>
        <button class="btn btn-dark" (click)="runPayroll()">+ Log Monthly Coach Payroll</button>
        <button class="btn btn-primary" (click)="showExpenseModal = true">+ Add Expense</button>
      </div>
    </div>

    <div class="card" style="margin-bottom:18px;">
      <div style="display:flex; gap:14px; flex-wrap:wrap; align-items:flex-end;">
        <div class="field">
          <label>From Date</label>
          <input type="date" [(ngModel)]="startDate">
        </div>
        <div class="field">
          <label>To Date</label>
          <input type="date" [(ngModel)]="endDate">
        </div>
        <button class="btn btn-primary" (click)="load()">Apply Date Range</button>
      </div>
    </div>

    <div class="kpi-grid" *ngIf="summary">
      <div class="kpi-card">
        <span class="kpi-label">Turf Booking Revenue</span>
        <span class="kpi-value" style="color:var(--primary-dark);">₹{{ summary.turfRevenue | number:'1.0-0' }}</span>
        <span class="kpi-meta">Online: ₹{{ summary.turfOnline | number:'1.0-0' }} · Offline: ₹{{ summary.turfOffline | number:'1.0-0' }}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Academy Coaching Revenue</span>
        <span class="kpi-value" style="color:var(--accent-blue);">₹{{ summary.academyRevenue | number:'1.0-0' }}</span>
        <span class="kpi-meta">Cricket: ₹{{ summary.cricketFeesCollected | number:'1.0-0' }} · Football: ₹{{ summary.footballFeesCollected | number:'1.0-0' }}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Total Expenses + PG Fees</span>
        <span class="kpi-value" style="color:var(--danger);">₹{{ (summary.totalExpenses + summary.gatewayFeesDeducted) | number:'1.0-0' }}</span>
        <span class="kpi-meta">Ops Expenses: ₹{{ summary.totalExpenses | number:'1.0-0' }} · PG Fees: ₹{{ summary.gatewayFeesDeducted | number:'1.0-0' }}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Overall Net Profit / Loss</span>
        <span class="kpi-value" [style.color]="summary.netProfit >= 0 ? '#059669' : '#dc2626'">
          ₹{{ summary.netProfit | number:'1.0-0' }}
        </span>
        <span class="kpi-meta">Pending Academy: ₹{{ summary.pendingAcademyFees | number:'1.0-0' }} · Pending Bank: ₹{{ summary.pendingBankSettlements | number:'1.0-0' }}</span>
      </div>
    </div>

    <div class="grid-2" style="align-items:start;">
      <div class="card">
        <div class="card-header">
          <h3 style="font-size:16px;">Expenses Ledger</h3>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr><th>Date</th><th>Title & Category</th><th>Paid To / Mode</th><th>Amount</th><th></th></tr>
            </thead>
            <tbody>
              <tr *ngFor="let e of expenses">
                <td>{{ e.expenseDate }}</td>
                <td>
                  <strong>{{ e.title }}</strong><br>
                  <span class="badge badge-slate">{{ e.category }}</span>
                </td>
                <td>{{ e.vendorOrPerson || '—' }}<br><span style="font-size:12px; color:var(--text-muted);">{{ e.paymentMode }}</span></td>
                <td style="color:var(--danger); font-weight:700;">-₹{{ e.amount | number:'1.0-0' }}</td>
                <td><button class="btn btn-danger btn-sm" (click)="deleteExpense(e.id)">Delete</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card" *ngIf="summary">
        <h3 style="font-size:16px; margin-bottom:14px;">Expense Breakdown & Receivables</h3>
        <div *ngFor="let item of categoryEntries()" style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid var(--border);">
          <span>{{ item.key }}</span>
          <strong>₹{{ item.val | number:'1.0-0' }}</strong>
        </div>
        <div style="margin-top:18px; padding:14px; background:#f8fafc; border-radius:10px; font-size:13px;">
          <div><strong>Online Collections (Turf + Academy):</strong> ₹{{ summary.onlineIncomeTotal | number:'1.0-0' }}</div>
          <div style="margin-top:6px;"><strong>Offline Collections (Cash/Counter UPI):</strong> ₹{{ summary.offlineIncomeTotal | number:'1.0-0' }}</div>
          <div style="margin-top:6px;"><strong>Estimated Monthly Coach Payroll:</strong> ₹{{ summary.monthlyCoachPayrollEstimate | number:'1.0-0' }}</div>
        </div>
      </div>
    </div>

    <div class="modal-backdrop" *ngIf="showExpenseModal">
      <div class="modal-box" style="max-width:480px;">
        <div class="card-header">
          <h3>Record Turf / Academy Expense</h3>
          <button class="btn btn-secondary btn-sm" (click)="showExpenseModal = false">Close</button>
        </div>
        <div class="form-grid">
          <div class="field"><label>Date</label><input type="date" [(ngModel)]="expenseForm.expenseDate"></div>
          <div class="field">
            <label>Category</label>
            <select [(ngModel)]="expenseForm.category">
              <option value="COACH_SALARY">Coach Salary</option>
              <option value="STAFF_SALARY">Staff Salary</option>
              <option value="ELECTRICITY">Electricity / Floodlights</option>
              <option value="MAINTENANCE">Turf Maintenance</option>
              <option value="EQUIPMENT">Cricket/Football Equipment</option>
              <option value="OTHER">Other Expense</option>
            </select>
          </div>
          <div class="field"><label>Title *</label><input [(ngModel)]="expenseForm.title" placeholder="e.g. Monthly Power Bill"></div>
          <div class="field"><label>Amount (₹) *</label><input type="number" [(ngModel)]="expenseForm.amount"></div>
          <div class="field"><label>Vendor / Person</label><input [(ngModel)]="expenseForm.vendorOrPerson"></div>
          <div class="field">
            <label>Payment Mode</label>
            <select [(ngModel)]="expenseForm.paymentMode">
              <option value="OFFLINE_UPI">UPI</option>
              <option value="CASH">Cash</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
            </select>
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end; margin-top:18px;">
          <button class="btn btn-primary" (click)="submitExpense()">Save Expense</button>
        </div>
      </div>
    </div>
  `
})
export class AccountingComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  startDate = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
  endDate = new Date().toISOString().slice(0, 10);

  summary: any = null;
  expenses: any[] = [];
  showExpenseModal = false;
  expenseForm: any = {
    expenseDate: new Date().toISOString().slice(0, 10),
    category: 'MAINTENANCE',
    title: '',
    amount: 0,
    vendorOrPerson: '',
    paymentMode: 'OFFLINE_UPI'
  };

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.getAccountingSummary(this.startDate, this.endDate).subscribe({
      next: res => this.summary = res,
      error: err => this.toast.error(err)
    });
    this.api.getExpenses().subscribe({
      next: res => this.expenses = res,
      error: err => this.toast.error(err)
    });
  }

  categoryEntries() {
    if (!this.summary?.expensesByCategory) return [];
    return Object.entries(this.summary.expensesByCategory).map(([key, val]) => ({ key, val: Number(val) }));
  }

  submitExpense() {
    this.api.createExpense(this.expenseForm).subscribe({
      next: () => {
        this.toast.success('Expense recorded!');
        this.showExpenseModal = false;
        this.expenseForm.title = '';
        this.expenseForm.amount = 0;
        this.load();
      },
      error: err => this.toast.error(err)
    });
  }

  deleteExpense(id: number) {
    this.api.deleteExpense(id).subscribe({
      next: () => {
        this.toast.success('Expense removed');
        this.load();
      },
      error: err => this.toast.error(err)
    });
  }

  runPayroll() {
    this.api.recordMonthlyCoachPayroll().subscribe({
      next: res => {
        this.toast.success(`Logged monthly salary entries for ${res.length} active coach(es)!`);
        this.load();
      },
      error: err => this.toast.error(err)
    });
  }

  exportCsv() {
    if (!this.summary) return;
    const rows = [
      ['Metric', 'Amount (INR)'],
      ['Turf Booking Revenue', this.summary.turfRevenue],
      ['Cricket Academy Fees', this.summary.cricketFeesCollected],
      ['Football Academy Fees', this.summary.footballFeesCollected],
      ['Total Income', this.summary.totalIncome],
      ['Operational Expenses', this.summary.totalExpenses],
      ['Payment Gateway Fees', this.summary.gatewayFeesDeducted],
      ['Net Profit', this.summary.netProfit]
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ArenaPro-Financial-Report-${this.endDate}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
