import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:20px;">
      <div>
        <h2 style="font-size:22px; font-weight:800;">ArenaPro Owner Command Center</h2>
        <p style="margin:4px 0 0; color:var(--text-muted); font-size:13.5px;">
          Live snapshot of Turf Bookings, Sports Academy, Bank Settlements & Combined P&L
        </p>
      </div>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <a routerLink="/bookings" class="btn btn-primary">+ New Turf Booking</a>
        <a routerLink="/book-online" class="btn btn-secondary">Open Customer Portal</a>
        <a routerLink="/settlements" class="btn btn-dark">Reconcile Payouts</a>
      </div>
    </div>

    <div class="kpi-grid" *ngIf="accounting && settlements">
      <div class="kpi-card">
        <span class="kpi-label">Month Total Revenue (Turf + Academy)</span>
        <span class="kpi-value" style="color:var(--primary-dark);">₹{{ accounting.totalIncome | number:'1.0-0' }}</span>
        <span class="kpi-meta">Online: ₹{{ accounting.onlineIncomeTotal | number:'1.0-0' }} · Offline: ₹{{ accounting.offlineIncomeTotal | number:'1.0-0' }}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Pending Bank Settlements</span>
        <span class="kpi-value" style="color:var(--accent-amber);">₹{{ settlements.pendingSettlementAmount | number:'1.0-0' }}</span>
        <span class="kpi-meta">{{ settlements.pendingSettlementCount }} online txns awaiting T+1 credit</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Pending Academy Fees</span>
        <span class="kpi-value" style="color:var(--danger);">₹{{ accounting.pendingAcademyFees | number:'1.0-0' }}</span>
        <span class="kpi-meta">Cricket: ₹{{ accounting.cricketFeesCollected | number:'1.0-0' }} · Football: ₹{{ accounting.footballFeesCollected | number:'1.0-0' }}</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Net Profit (After Expenses & Fees)</span>
        <span class="kpi-value" [style.color]="accounting.netProfit >= 0 ? '#059669' : '#dc2626'">
          ₹{{ accounting.netProfit | number:'1.0-0' }}
        </span>
        <span class="kpi-meta">Expenses: ₹{{ accounting.totalExpenses | number:'1.0-0' }} · PG Fees: ₹{{ accounting.gatewayFeesDeducted | number:'1.0-0' }}</span>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom:22px;">
      <!-- Daily Cashflow Visual Bar Chart -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 style="font-size:16px;">Daily Income vs Expenses (This Month)</h3>
            <span style="font-size:12px; color:var(--text-muted);">Combined Turf Bookings & Academy Collections</span>
          </div>
          <a routerLink="/accounting" class="btn btn-secondary btn-sm">Full Ledger</a>
        </div>
        <div *ngIf="recentTrend.length" style="display:flex; align-items:flex-end; gap:8px; height:190px; padding-top:16px; border-bottom:1px solid var(--border); overflow-x:auto;">
          <div *ngFor="let item of recentTrend" style="flex:1; min-width:34px; display:flex; flex-direction:column; align-items:center; gap:6px;">
            <div style="display:flex; align-items:flex-end; gap:3px; height:140px;">
              <div [style.height.%]="barHeight(item.income)"
                   style="width:12px; background:var(--primary); border-radius:4px 4px 0 0;"
                   [title]="'Income: ₹' + item.income"></div>
              <div [style.height.%]="barHeight(item.expense)"
                   style="width:12px; background:#f87171; border-radius:4px 4px 0 0;"
                   [title]="'Expense: ₹' + item.expense"></div>
            </div>
            <span style="font-size:10.5px; color:var(--text-muted);">{{ item.date.slice(5) }}</span>
          </div>
        </div>
        <div style="display:flex; gap:18px; margin-top:12px; font-size:12px; color:var(--text-muted);">
          <span><span style="display:inline-block;width:10px;height:10px;background:var(--primary);border-radius:2px;margin-right:5px;"></span>Income</span>
          <span><span style="display:inline-block;width:10px;height:10px;background:#f87171;border-radius:2px;margin-right:5px;"></span>Expenses</span>
        </div>
      </div>

      <!-- Today's Bookings & Settlements Quick View -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 style="font-size:16px;">Today's Turf Schedule</h3>
            <span style="font-size:12px; color:var(--text-muted);">{{ todayStr }} · {{ todayBookings.length }} active booking(s)</span>
          </div>
          <a routerLink="/bookings" class="btn btn-secondary btn-sm">Live Slot Grid</a>
        </div>
        <div *ngIf="todayBookings.length === 0" style="padding:30px; text-align:center; color:var(--text-muted);">
          No bookings scheduled for today yet.
        </div>
        <div class="table-wrap" *ngIf="todayBookings.length > 0">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Turf</th>
                <th>Customer</th>
                <th>Channel</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let b of todayBookings">
                <td><strong>{{ formatHour(b.startHour) }}</strong> ({{ b.durationHours }}h)</td>
                <td>{{ b.turf?.name }}</td>
                <td>{{ b.customer?.name }}</td>
                <td>
                  <span class="badge" [ngClass]="channelBadge(b.bookingChannel)">{{ b.bookingChannel }}</span>
                </td>
                <td><strong>₹{{ b.paidAmount }}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <!-- Upcoming Community Games -->
      <div class="card">
        <div class="card-header">
          <h3 style="font-size:16px;">Open Community Games</h3>
          <a routerLink="/bookings" class="btn btn-secondary btn-sm">Manage</a>
        </div>
        <div *ngIf="communityGames.length === 0" style="color:var(--text-muted); font-size:13.5px;">No upcoming community games.</div>
        <div *ngFor="let g of communityGames" style="display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid var(--border);">
          <div>
            <div style="font-weight:700; font-size:14px;">{{ g.communityTitle || g.turf?.name }}</div>
            <div style="font-size:12px; color:var(--text-muted);">{{ g.bookingDate }} · {{ formatHour(g.startHour) }} · ₹{{ g.perPlayerFee }}/player</div>
          </div>
          <span class="badge badge-purple">{{ g.joinedPlayers }} / {{ g.maxPlayers }} Joined</span>
        </div>
      </div>

      <!-- Pending Academy Invoices -->
      <div class="card">
        <div class="card-header">
          <h3 style="font-size:16px;">Academy Pending & Overdue Fees</h3>
          <a routerLink="/academy" class="btn btn-secondary btn-sm">Send Reminders</a>
        </div>
        <div *ngIf="pendingInvoices.length === 0" style="color:var(--text-muted); font-size:13.5px;">All academy fees are paid!</div>
        <div *ngFor="let inv of pendingInvoices" style="display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid var(--border);">
          <div>
            <div style="font-weight:700; font-size:14px;">{{ inv.student?.name }} ({{ inv.student?.sport }})</div>
            <div style="font-size:12px; color:var(--text-muted);">Due: {{ inv.dueDate }} · {{ inv.billingPeriod }}</div>
          </div>
          <div style="text-align:right;">
            <div style="font-weight:700; color:var(--danger);">₹{{ inv.amount - inv.paidAmount }}</div>
            <span class="badge" [ngClass]="inv.status === 'OVERDUE' ? 'badge-red' : 'badge-amber'">{{ inv.status }}</span>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  accounting: any = null;
  settlements: any = null;
  todayBookings: any[] = [];
  communityGames: any[] = [];
  pendingInvoices: any[] = [];
  recentTrend: any[] = [];
  maxTrendValue = 1000;
  todayStr = new Date().toISOString().slice(0, 10);

  ngOnInit() {
    this.loadAll();
  }

  loadAll() {
    this.api.getAccountingSummary().subscribe({
      next: res => {
        this.accounting = res;
        const trend = res.dailyTrend || [];
        this.recentTrend = trend.slice(-10);
        const max = Math.max(1000, ...this.recentTrend.map((x: any) => Math.max(x.income, x.expense)));
        this.maxTrendValue = max;
      },
      error: err => this.toast.error(err)
    });
    this.api.getSettlementSummary().subscribe({
      next: res => this.settlements = res,
      error: err => this.toast.error(err)
    });
    this.api.getBookings(this.todayStr).subscribe({
      next: res => this.todayBookings = res.filter(b => b.status !== 'CANCELLED'),
      error: err => this.toast.error(err)
    });
    this.api.getCommunityGames().subscribe({
      next: res => this.communityGames = res.slice(0, 4),
      error: err => this.toast.error(err)
    });
    this.api.getInvoices().subscribe({
      next: res => this.pendingInvoices = res.filter(i => i.status !== 'PAID').slice(0, 5),
      error: err => this.toast.error(err)
    });
  }

  barHeight(val: number): number {
    if (!val || val <= 0) return 4;
    return Math.max(8, Math.round((val / this.maxTrendValue) * 100));
  }

  formatHour(h: number): string {
    const suf = h >= 12 ? 'PM' : 'AM';
    const d = h % 12 === 0 ? 12 : h % 12;
    return `${d}:00 ${suf}`;
  }

  channelBadge(ch: string): string {
    if (ch === 'TURF_TOWN') return 'badge-amber';
    if (ch === 'ONLINE_PORTAL') return 'badge-blue';
    return 'badge-slate';
  }
}
