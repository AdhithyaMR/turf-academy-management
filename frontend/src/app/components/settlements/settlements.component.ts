import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-settlements',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:20px;">
      <div>
        <h2 style="font-size:22px; font-weight:800;">Online Payments & Bank Settlement Reconciliation</h2>
        <p style="margin:4px 0 0; color:var(--text-muted); font-size:13.5px;">
          Track Turf Town (~1% fee) & Direct Gateway collections, T+1 expected payouts, actual bank UTR credits & offline cash/UPI
        </p>
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button class="btn btn-secondary" (click)="simulateWebhook('TURF_TOWN')">+ Simulate Turf Town Webhook</button>
        <button class="btn btn-dark" (click)="simulatePayout()">Simulate T+1 Bank Payout Batch</button>
      </div>
    </div>

    <div class="kpi-grid" *ngIf="summary">
      <div class="kpi-card">
        <span class="kpi-label">Total Online Collections (Gross)</span>
        <span class="kpi-value">₹{{ summary.totalOnlineGross | number:'1.0-0' }}</span>
        <span class="kpi-meta">Turf Town: ₹{{ summary.turfTownGross | number:'1.0-0' }} · Direct: ₹{{ summary.directOnlineGross | number:'1.0-0' }}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Transaction Charges Deducted</span>
        <span class="kpi-value" style="color:var(--danger);">-₹{{ summary.totalFeesDeducted | number:'1.2-2' }}</span>
        <span class="kpi-meta">Turf Town 1% · Direct PG 2%</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Net Amount Receivable</span>
        <span class="kpi-value" style="color:var(--accent-blue);">₹{{ summary.totalNetReceivable | number:'1.2-2' }}</span>
        <span class="kpi-meta">Credited to Bank: ₹{{ summary.actualBankCredited | number:'1.2-2' }}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Pending Bank Settlements</span>
        <span class="kpi-value" style="color:var(--accent-amber);">₹{{ summary.pendingSettlementAmount | number:'1.2-2' }}</span>
        <span class="kpi-meta">{{ summary.pendingSettlementCount }} pending · Offline Total: ₹{{ summary.totalOfflineCollected | number:'1.0-0' }}</span>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3 style="font-size:16px;">Collection & Settlement Ledger</h3>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-sm" [ngClass]="filter === 'ALL' ? 'btn-dark' : 'btn-secondary'" (click)="filter = 'ALL'">All</button>
          <button class="btn btn-sm" [ngClass]="filter === 'ONLINE_PENDING' ? 'btn-dark' : 'btn-secondary'" (click)="filter = 'ONLINE_PENDING'">Pending Bank Credit</button>
          <button class="btn btn-sm" [ngClass]="filter === 'TURF_TOWN' ? 'btn-dark' : 'btn-secondary'" (click)="filter = 'TURF_TOWN'">Turf Town Only</button>
          <button class="btn btn-sm" [ngClass]="filter === 'OFFLINE' ? 'btn-dark' : 'btn-secondary'" (click)="filter = 'OFFLINE'">Offline Cash/UPI</button>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Collected</th>
              <th>Source / Reference</th>
              <th>Gross</th>
              <th>PG Fee</th>
              <th>Net Receivable</th>
              <th>Expected Credit</th>
              <th>Bank UTR / Actual</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let s of filteredRows()">
              <td>{{ s.collectionDate }}</td>
              <td>
                <strong>{{ s.referenceTitle }}</strong><br>
                <span class="badge" [ngClass]="sourceBadge(s.source)">{{ s.source }}</span>
                <span style="font-size:11.5px; color:var(--text-muted); margin-left:6px;">{{ s.gatewayPaymentId || 'Counter' }}</span>
              </td>
              <td>₹{{ s.grossAmount | number:'1.2-2' }}</td>
              <td style="color:var(--danger);">-₹{{ s.feeAmount | number:'1.2-2' }} ({{ s.feePercent }}%)</td>
              <td><strong>₹{{ s.netReceivable | number:'1.2-2' }}</strong></td>
              <td>{{ s.expectedCreditDate }}</td>
              <td>
                <span *ngIf="s.bankUtr">{{ s.bankUtr }}<br><small style="color:var(--text-muted);">{{ s.actualCreditDate }}</small></span>
                <span *ngIf="!s.bankUtr" style="color:var(--text-muted);">—</span>
              </td>
              <td>
                <span class="badge" [ngClass]="statusBadge(s.settlementStatus)">{{ s.settlementStatus }}</span>
              </td>
              <td>
                <button class="btn btn-primary btn-sm"
                        *ngIf="s.settlementStatus === 'PENDING' || s.settlementStatus === 'EXPECTED_TODAY'"
                        (click)="markSettled(s)">
                  Mark Bank Credit
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class SettlementsComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  summary: any = null;
  rows: any[] = [];
  filter: 'ALL' | 'ONLINE_PENDING' | 'TURF_TOWN' | 'OFFLINE' = 'ALL';

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.getSettlementSummary().subscribe({
      next: res => this.summary = res,
      error: err => this.toast.error(err)
    });
    this.api.getSettlements().subscribe({
      next: res => this.rows = res,
      error: err => this.toast.error(err)
    });
  }

  filteredRows() {
    if (this.filter === 'ONLINE_PENDING') {
      return this.rows.filter(r => r.settlementStatus === 'PENDING' || r.settlementStatus === 'EXPECTED_TODAY');
    }
    if (this.filter === 'TURF_TOWN') {
      return this.rows.filter(r => r.source === 'TURF_TOWN');
    }
    if (this.filter === 'OFFLINE') {
      return this.rows.filter(r => r.settlementStatus === 'OFFLINE_COLLECTED');
    }
    return this.rows;
  }

  markSettled(s: any) {
    const utr = prompt(`Enter Bank UTR / Settlement Reference for ₹${s.netReceivable}:`, `UTR${Date.now().toString().slice(-8)}`);
    if (utr === null) return;
    const today = new Date().toISOString().slice(0, 10);
    this.api.reconcileSettlement(s.id, utr, today).subscribe({
      next: () => {
        this.toast.success('Bank credit reconciled!');
        this.load();
      },
      error: err => this.toast.error(err)
    });
  }

  simulatePayout() {
    this.api.simulatePayout().subscribe({
      next: res => {
        this.toast.success(`Batch payout settled ${res.settledCount} item(s) totaling ₹${res.settledAmount} (${res.batchUtr})`);
        this.load();
      },
      error: err => this.toast.error(err)
    });
  }

  simulateWebhook(source: string) {
    this.api.simulateWebhook({
      source,
      amount: 1400,
      referenceTitle: 'Simulated Turf Town Booking #TT-' + Math.floor(100 + Math.random() * 900)
    }).subscribe({
      next: () => {
        this.toast.success('Simulated Turf Town payment webhook received!');
        this.load();
      },
      error: err => this.toast.error(err)
    });
  }

  sourceBadge(src: string): string {
    if (src === 'TURF_TOWN') return 'badge-amber';
    if (src === 'DIRECT_ONLINE') return 'badge-blue';
    return 'badge-slate';
  }

  statusBadge(st: string): string {
    if (st === 'SETTLED') return 'badge-green';
    if (st === 'EXPECTED_TODAY') return 'badge-amber';
    if (st === 'PENDING') return 'badge-red';
    return 'badge-slate';
  }
}
