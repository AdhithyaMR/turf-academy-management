import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px; font-weight:800;">Turf Bookings, Community Games & Customers</h2>
        <p style="margin:4px 0 0; color:var(--text-muted); font-size:13.5px;">
          Live slot grid, online/offline/Turf-Town booking desk, rescheduling, promo offers & reports
        </p>
      </div>
      <button class="btn btn-primary" (click)="openNewBookingModal()">+ Create Booking</button>
    </div>

    <div class="tabs">
      <button class="tab-btn" [class.active]="activeTab === 'SLOTS'" (click)="activeTab = 'SLOTS'">Live Slot Grid</button>
      <button class="tab-btn" [class.active]="activeTab === 'LIST'" (click)="activeTab = 'LIST'; loadBookings()">All Bookings & Reports</button>
      <button class="tab-btn" [class.active]="activeTab === 'COMMUNITY'" (click)="activeTab = 'COMMUNITY'; loadCommunity()">Community Games</button>
      <button class="tab-btn" [class.active]="activeTab === 'CUSTOMERS'" (click)="activeTab = 'CUSTOMERS'; loadCustomers()">Customers & VIP Offers</button>
    </div>

    <!-- TAB 1: LIVE SLOT AVAILABILITY -->
    <div *ngIf="activeTab === 'SLOTS'" class="card">
      <div style="display:flex; gap:14px; flex-wrap:wrap; align-items:flex-end; margin-bottom:18px;">
        <div class="field" style="min-width:260px;">
          <label>Select Turf</label>
          <select [(ngModel)]="selectedTurfId" (change)="loadAvailability()">
            <option *ngFor="let t of turfs" [ngValue]="t.id">{{ t.name }} (₹{{ t.weekdayHourlyRate }}/hr+)</option>
          </select>
        </div>
        <div class="field">
          <label>Date</label>
          <input type="date" [(ngModel)]="selectedDate" (change)="loadAvailability()">
        </div>
        <div style="display:flex; gap:10px; margin-left:auto; align-items:center; font-size:12px;">
          <span class="badge badge-green">Available</span>
          <span class="badge badge-blue">Booked</span>
          <span class="badge badge-purple">Community Game</span>
        </div>
      </div>

      <div class="slot-grid">
        <div *ngFor="let s of slots"
             class="slot-tile"
             [ngClass]="{
               'slot-available': s.slotStatus === 'AVAILABLE',
               'slot-booked': s.slotStatus === 'BOOKED',
               'slot-community': s.slotStatus === 'COMMUNITY_GAME'
             }"
             (click)="onSlotClick(s)">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:13.5px;">{{ s.label }}</strong>
            <span class="badge"
                  [ngClass]="s.available ? 'badge-green' : (s.slotStatus === 'COMMUNITY_GAME' ? 'badge-purple' : 'badge-blue')">
              {{ s.available ? 'Free' : (s.slotStatus === 'COMMUNITY_GAME' ? 'Open Match' : 'Booked') }}
            </span>
          </div>
          <div *ngIf="s.available" style="font-size:13px; color:#15803d; font-weight:600;">
            ₹{{ s.rate }} / hr · Click to book
          </div>
          <div *ngIf="!s.available" style="font-size:12.5px; color:#1e293b;">
            <div style="font-weight:700;">{{ s.customerName }}</div>
            <div style="color:var(--text-muted);">{{ s.bookingChannel }} · ₹{{ s.paidAmount }}</div>
            <div *ngIf="s.slotStatus === 'COMMUNITY_GAME'" style="color:#6d28d9; font-weight:600;">
              {{ s.joinedPlayers }}/{{ s.maxPlayers }} Players
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: ALL BOOKINGS & REPORTS -->
    <div *ngIf="activeTab === 'LIST'">
      <div class="card" style="margin-bottom:18px;">
        <div class="card-header">
          <h3 style="font-size:16px;">Booking Reports</h3>
          <div style="display:flex; gap:8px;">
            <button class="btn btn-sm" [ngClass]="reportPeriod === 'DAY' ? 'btn-dark' : 'btn-secondary'" (click)="loadReport('DAY')">Daily</button>
            <button class="btn btn-sm" [ngClass]="reportPeriod === 'WEEK' ? 'btn-dark' : 'btn-secondary'" (click)="loadReport('WEEK')">Weekly</button>
            <button class="btn btn-sm" [ngClass]="reportPeriod === 'MONTH' ? 'btn-dark' : 'btn-secondary'" (click)="loadReport('MONTH')">Monthly</button>
          </div>
        </div>
        <div class="kpi-grid" *ngIf="report" style="margin-bottom:0;">
          <div class="kpi-card">
            <span class="kpi-label">Confirmed Bookings ({{ reportPeriod }})</span>
            <span class="kpi-value">{{ report.totalBookings }}</span>
            <span class="kpi-meta">{{ report.totalHoursBooked }} turf hours · {{ report.cancelledBookings }} cancelled</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Total Booking Revenue</span>
            <span class="kpi-value" style="color:var(--primary-dark);">₹{{ report.totalRevenue | number:'1.0-0' }}</span>
            <span class="kpi-meta">{{ report.startDate }} to {{ report.endDate }}</span>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">Online vs Offline</span>
            <span class="kpi-value" style="font-size:20px;">₹{{ report.onlineRevenue | number:'1.0-0' }} / ₹{{ report.offlineRevenue | number:'1.0-0' }}</span>
            <span class="kpi-meta">Online / Offline split</span>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 style="font-size:16px;">All Bookings</h3>
          <div style="display:flex; gap:8px;">
            <input type="text" [(ngModel)]="bookingSearch" placeholder="Filter by customer or phone..." style="padding:7px 12px; border:1px solid var(--border); border-radius:8px;">
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Date & Slot</th>
                <th>Turf</th>
                <th>Customer</th>
                <th>Type / Channel</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let b of filteredBookings()">
                <td>#{{ b.id }}</td>
                <td><strong>{{ b.bookingDate }}</strong><br><span style="font-size:12px; color:var(--text-muted);">{{ formatHour(b.startHour) }} ({{ b.durationHours }}h)</span></td>
                <td>{{ b.turf?.name }}</td>
                <td>{{ b.customer?.name }}<br><span style="font-size:12px; color:var(--text-muted);">{{ b.customer?.phone }}</span></td>
                <td>
                  <span class="badge badge-slate">{{ b.bookingType }}</span>
                  <span class="badge" [ngClass]="b.bookingChannel === 'TURF_TOWN' ? 'badge-amber' : (b.bookingChannel === 'ONLINE_PORTAL' ? 'badge-blue' : 'badge-slate')" style="margin-left:4px;">
                    {{ b.bookingChannel }}
                  </span>
                </td>
                <td>
                  <strong>₹{{ b.netAmount }}</strong>
                  <div style="font-size:11.5px; color:var(--text-muted);">Paid: ₹{{ b.paidAmount }} ({{ b.paymentMode }})</div>
                </td>
                <td>
                  <span class="badge" [ngClass]="b.status === 'CONFIRMED' ? 'badge-green' : (b.status === 'CANCELLED' ? 'badge-red' : 'badge-blue')">
                    {{ b.status }}
                  </span>
                </td>
                <td>
                  <div style="display:flex; gap:6px; flex-wrap:wrap;" *ngIf="b.status !== 'CANCELLED'">
                    <button class="btn btn-secondary btn-sm" (click)="openReschedule(b)">Reschedule</button>
                    <button class="btn btn-primary btn-sm" *ngIf="b.status === 'CONFIRMED'" (click)="changeStatus(b.id, 'COMPLETED')">Complete</button>
                    <button class="btn btn-danger btn-sm" (click)="changeStatus(b.id, 'CANCELLED')">Cancel</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- TAB 3: COMMUNITY GAMES -->
    <div *ngIf="activeTab === 'COMMUNITY'" class="card">
      <div class="card-header">
        <div>
          <h3 style="font-size:16px;">Community Games & Open Pickup Matches</h3>
          <span style="font-size:12px; color:var(--text-muted);">Players join per-slot & split turf fees automatically</span>
        </div>
        <button class="btn btn-primary btn-sm" (click)="openNewBookingModal('COMMUNITY_GAME')">+ Host Community Game</button>
      </div>
      <div class="grid-3">
        <div *ngFor="let g of communityGames" class="card" style="border:1.5px solid #ddd6fe; background:#faf5ff;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <h4 style="font-size:15px;">{{ g.communityTitle || 'Community Match' }}</h4>
            <span class="badge badge-purple">{{ g.joinedPlayers }}/{{ g.maxPlayers }}</span>
          </div>
          <p style="font-size:12.5px; color:var(--text-muted); margin:8px 0;">
            {{ g.turf?.name }}<br>
            {{ g.bookingDate }} · {{ formatHour(g.startHour) }} ({{ g.durationHours }}h)<br>
            Fee: <strong>₹{{ g.perPlayerFee }} / player</strong>
          </p>
          <div style="display:flex; gap:8px; margin-top:10px;">
            <button class="btn btn-primary btn-sm" (click)="openJoinModal(g)" [disabled]="g.joinedPlayers >= g.maxPlayers">+ Add Player</button>
            <button class="btn btn-secondary btn-sm" (click)="viewParticipants(g)">Roster</button>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 4: CUSTOMERS & SPECIAL OFFERS -->
    <div *ngIf="activeTab === 'CUSTOMERS'" class="grid-2">
      <div class="card">
        <div class="card-header">
          <h3 style="font-size:16px;">Customer Directory & VIP Discounts</h3>
          <input type="text" [(ngModel)]="customerSearch" (input)="loadCustomers()" placeholder="Search name/phone..." style="padding:7px 11px; border:1px solid var(--border); border-radius:8px;">
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>VIP Discount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let c of customers">
                <td>
                  <strong>{{ c.name }}</strong><br>
                  <span style="font-size:12px; color:var(--text-muted);">{{ c.phone }} · {{ c.specialNotes || 'Regular' }}</span>
                </td>
                <td>
                  <span class="badge" [ngClass]="c.vipDiscountPercent > 0 ? 'badge-amber' : 'badge-slate'">
                    {{ c.vipDiscountPercent }}% OFF
                  </span>
                </td>
                <td>
                  <div style="display:flex; gap:6px;">
                    <button class="btn btn-secondary btn-sm" (click)="viewCustomerHistory(c)">History</button>
                    <button class="btn btn-primary btn-sm" (click)="editCustomerVip(c)">Set VIP %</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 style="font-size:16px;">Customer Booking History</h3>
          <span *ngIf="selectedCustomer" class="badge badge-blue">{{ selectedCustomer.name }}</span>
        </div>
        <div *ngIf="!selectedCustomer" style="color:var(--text-muted); padding:24px; text-align:center;">
          Click "History" on any customer to inspect their bookings and spend.
        </div>
        <div *ngIf="selectedCustomer">
          <div style="margin-bottom:12px; font-size:13px; color:var(--text-muted);">
            Total Bookings: <strong>{{ customerHistory.length }}</strong>
          </div>
          <div *ngFor="let h of customerHistory" style="padding:10px 0; border-bottom:1px solid var(--border); display:flex; justify-content:space-between;">
            <div>
              <strong>{{ h.bookingDate }} · {{ formatHour(h.startHour) }}</strong>
              <div style="font-size:12px; color:var(--text-muted);">{{ h.turf?.name }} ({{ h.bookingChannel }})</div>
            </div>
            <div style="text-align:right;">
              <strong>₹{{ h.netAmount }}</strong>
              <div><span class="badge badge-slate">{{ h.status }}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- NEW BOOKING MODAL -->
    <div class="modal-backdrop" *ngIf="showBookingModal">
      <div class="modal-box">
        <div class="card-header">
          <h3>Create Turf Booking</h3>
          <button class="btn btn-secondary btn-sm" (click)="showBookingModal = false">Close</button>
        </div>
        <div class="form-grid">
          <div class="field">
            <label>Turf</label>
            <select [(ngModel)]="bookingForm.turfId">
              <option *ngFor="let t of turfs" [ngValue]="t.id">{{ t.name }}</option>
            </select>
          </div>
          <div class="field">
            <label>Date</label>
            <input type="date" [(ngModel)]="bookingForm.bookingDate">
          </div>
          <div class="field">
            <label>Start Hour (6 - 22)</label>
            <input type="number" min="6" max="22" [(ngModel)]="bookingForm.startHour">
          </div>
          <div class="field">
            <label>Duration (Hours)</label>
            <input type="number" min="1" max="8" [(ngModel)]="bookingForm.durationHours">
          </div>
          <div class="field">
            <label>Customer Name</label>
            <input type="text" [(ngModel)]="bookingForm.customerName" placeholder="e.g. Rohan Kumar">
          </div>
          <div class="field">
            <label>Customer Phone *</label>
            <input type="text" [(ngModel)]="bookingForm.customerPhone" placeholder="10-digit mobile">
          </div>
          <div class="field">
            <label>Booking Type</label>
            <select [(ngModel)]="bookingForm.bookingType">
              <option value="STANDARD">Standard</option>
              <option value="GROUP">Group Booking</option>
              <option value="PACKAGE">Promotional Package</option>
              <option value="COMMUNITY_GAME">Community Game</option>
            </select>
          </div>
          <div class="field">
            <label>Channel</label>
            <select [(ngModel)]="bookingForm.bookingChannel">
              <option value="OFFLINE_DESK">Offline / Walk-in Desk</option>
              <option value="ONLINE_PORTAL">Direct Online Portal</option>
              <option value="TURF_TOWN">Turf Town App</option>
            </select>
          </div>
          <div class="field">
            <label>Payment Mode</label>
            <select [(ngModel)]="bookingForm.paymentMode">
              <option value="CASH">Cash</option>
              <option value="OFFLINE_UPI">Offline UPI (QR)</option>
              <option value="ONLINE_UPI">Online UPI</option>
              <option value="ONLINE_CARD">Online Card</option>
            </select>
          </div>
          <div class="field">
            <label>Promo Code (Optional)</label>
            <input type="text" [(ngModel)]="bookingForm.promoCode" placeholder="e.g. TURF10">
          </div>
          <div class="field" *ngIf="bookingForm.bookingType === 'COMMUNITY_GAME'">
            <label>Match Title</label>
            <input type="text" [(ngModel)]="bookingForm.communityTitle" placeholder="Friday 7v7 Pickup">
          </div>
          <div class="field" *ngIf="bookingForm.bookingType === 'COMMUNITY_GAME'">
            <label>Max Players</label>
            <input type="number" min="2" max="30" [(ngModel)]="bookingForm.maxPlayers">
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:20px;">
          <button class="btn btn-secondary" (click)="showBookingModal = false">Cancel</button>
          <button class="btn btn-primary" (click)="submitBooking()">Confirm Booking</button>
        </div>
      </div>
    </div>

    <!-- RESCHEDULE MODAL -->
    <div class="modal-backdrop" *ngIf="rescheduleTarget">
      <div class="modal-box" style="max-width:460px;">
        <div class="card-header">
          <h3>Reschedule Booking #{{ rescheduleTarget.id }}</h3>
          <button class="btn btn-secondary btn-sm" (click)="rescheduleTarget = null">Close</button>
        </div>
        <div class="form-grid">
          <div class="field">
            <label>New Date</label>
            <input type="date" [(ngModel)]="rescheduleForm.bookingDate">
          </div>
          <div class="field">
            <label>New Start Hour</label>
            <input type="number" min="6" max="22" [(ngModel)]="rescheduleForm.startHour">
          </div>
          <div class="field">
            <label>Duration (Hours)</label>
            <input type="number" min="1" max="6" [(ngModel)]="rescheduleForm.durationHours">
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:18px;">
          <button class="btn btn-primary" (click)="submitReschedule()">Save New Slot</button>
        </div>
      </div>
    </div>

    <!-- JOIN COMMUNITY GAME MODAL -->
    <div class="modal-backdrop" *ngIf="joinTarget">
      <div class="modal-box" style="max-width:440px;">
        <div class="card-header">
          <h3>Join {{ joinTarget.communityTitle }}</h3>
          <button class="btn btn-secondary btn-sm" (click)="joinTarget = null">Close</button>
        </div>
        <div class="form-grid">
          <div class="field">
            <label>Player Name</label>
            <input type="text" [(ngModel)]="joinForm.playerName">
          </div>
          <div class="field">
            <label>Phone *</label>
            <input type="text" [(ngModel)]="joinForm.playerPhone">
          </div>
          <div class="field">
            <label>Payment Mode (Fee: ₹{{ joinTarget.perPlayerFee }})</label>
            <select [(ngModel)]="joinForm.paymentMode">
              <option value="ONLINE_UPI">Online UPI</option>
              <option value="OFFLINE_UPI">Offline UPI</option>
              <option value="CASH">Cash</option>
            </select>
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end; margin-top:18px;">
          <button class="btn btn-primary" (click)="submitJoin()">Confirm Player</button>
        </div>
      </div>
    </div>

    <!-- PARTICIPANTS ROSTER MODAL -->
    <div class="modal-backdrop" *ngIf="rosterModalGame">
      <div class="modal-box" style="max-width:460px;">
        <div class="card-header">
          <h3>Players — {{ rosterModalGame.communityTitle }}</h3>
          <button class="btn btn-secondary btn-sm" (click)="rosterModalGame = null">Close</button>
        </div>
        <div *ngFor="let p of participants" style="padding:10px 0; border-bottom:1px solid var(--border); display:flex; justify-content:space-between;">
          <div>
            <strong>{{ p.playerName }}</strong>
            <div style="font-size:12px; color:var(--text-muted);">{{ p.playerPhone }}</div>
          </div>
          <span class="badge badge-green">₹{{ p.paidAmount }} ({{ p.paymentMode }})</span>
        </div>
      </div>
    </div>
  `
})
export class BookingsComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  activeTab: 'SLOTS' | 'LIST' | 'COMMUNITY' | 'CUSTOMERS' = 'SLOTS';
  turfs: any[] = [];
  selectedTurfId = 1;
  selectedDate = new Date().toISOString().slice(0, 10);
  slots: any[] = [];

  bookings: any[] = [];
  bookingSearch = '';
  reportPeriod = 'MONTH';
  report: any = null;

  communityGames: any[] = [];
  participants: any[] = [];
  rosterModalGame: any = null;

  customers: any[] = [];
  customerSearch = '';
  selectedCustomer: any = null;
  customerHistory: any[] = [];

  showBookingModal = false;
  bookingForm: any = {};

  rescheduleTarget: any = null;
  rescheduleForm: any = {};

  joinTarget: any = null;
  joinForm: any = { playerName: '', playerPhone: '', paymentMode: 'ONLINE_UPI' };

  ngOnInit() {
    this.api.getTurfs().subscribe({
      next: res => {
        this.turfs = res;
        if (res.length) {
          this.selectedTurfId = res[0].id;
          this.loadAvailability();
        }
      },
      error: err => this.toast.error(err)
    });
  }

  loadAvailability() {
    if (!this.selectedTurfId || !this.selectedDate) return;
    this.api.getAvailability(this.selectedTurfId, this.selectedDate).subscribe({
      next: res => this.slots = res,
      error: err => this.toast.error(err)
    });
  }

  onSlotClick(s: any) {
    if (s.available) {
      this.openNewBookingModal('STANDARD', s.hour);
    } else {
      this.activeTab = 'LIST';
      this.loadBookings();
      this.toast.show(`Slot booked by ${s.customerName} (#${s.bookingId})`, 'info');
    }
  }

  openNewBookingModal(type = 'STANDARD', startHour = 18) {
    this.bookingForm = {
      turfId: this.selectedTurfId,
      bookingDate: this.selectedDate,
      startHour,
      durationHours: 1,
      customerName: '',
      customerPhone: '',
      bookingType: type,
      bookingChannel: 'OFFLINE_DESK',
      paymentMode: 'CASH',
      promoCode: '',
      communityTitle: 'Evening 7v7 Pickup',
      maxPlayers: 14
    };
    this.showBookingModal = true;
  }

  submitBooking() {
    this.api.createBooking(this.bookingForm).subscribe({
      next: () => {
        this.toast.success('Booking confirmed & synced with settlements!');
        this.showBookingModal = false;
        this.loadAvailability();
        if (this.activeTab === 'LIST') this.loadBookings();
        if (this.activeTab === 'COMMUNITY') this.loadCommunity();
      },
      error: err => this.toast.error(err)
    });
  }

  loadBookings() {
    this.api.getBookings().subscribe({
      next: res => this.bookings = res,
      error: err => this.toast.error(err)
    });
    this.loadReport(this.reportPeriod);
  }

  loadReport(period: string) {
    this.reportPeriod = period;
    this.api.getBookingReports(period).subscribe({
      next: res => this.report = res,
      error: err => this.toast.error(err)
    });
  }

  filteredBookings() {
    const q = this.bookingSearch.trim().toLowerCase();
    if (!q) return this.bookings;
    return this.bookings.filter(b =>
      (b.customer?.name || '').toLowerCase().includes(q) ||
      (b.customer?.phone || '').includes(q) ||
      (b.turf?.name || '').toLowerCase().includes(q)
    );
  }

  openReschedule(b: any) {
    this.rescheduleTarget = b;
    this.rescheduleForm = {
      turfId: b.turf?.id,
      bookingDate: b.bookingDate,
      startHour: b.startHour,
      durationHours: b.durationHours
    };
  }

  submitReschedule() {
    this.api.rescheduleBooking(this.rescheduleTarget.id, this.rescheduleForm).subscribe({
      next: () => {
        this.toast.success('Booking rescheduled cleanly');
        this.rescheduleTarget = null;
        this.loadBookings();
        this.loadAvailability();
      },
      error: err => this.toast.error(err)
    });
  }

  changeStatus(id: number, status: string) {
    this.api.updateBookingStatus(id, status).subscribe({
      next: () => {
        this.toast.success(`Booking marked ${status}`);
        this.loadBookings();
        this.loadAvailability();
      },
      error: err => this.toast.error(err)
    });
  }

  loadCommunity() {
    this.api.getCommunityGames().subscribe({
      next: res => this.communityGames = res,
      error: err => this.toast.error(err)
    });
  }

  openJoinModal(g: any) {
    this.joinTarget = g;
    this.joinForm = { playerName: '', playerPhone: '', paymentMode: 'ONLINE_UPI' };
  }

  submitJoin() {
    this.api.joinCommunityGame(this.joinTarget.id, this.joinForm).subscribe({
      next: () => {
        this.toast.success('Player joined & fee recorded!');
        this.joinTarget = null;
        this.loadCommunity();
      },
      error: err => this.toast.error(err)
    });
  }

  viewParticipants(g: any) {
    this.rosterModalGame = g;
    this.api.getCommunityParticipants(g.id).subscribe({
      next: res => this.participants = res,
      error: err => this.toast.error(err)
    });
  }

  loadCustomers() {
    this.api.getCustomers(this.customerSearch).subscribe({
      next: res => this.customers = res,
      error: err => this.toast.error(err)
    });
  }

  viewCustomerHistory(c: any) {
    this.selectedCustomer = c;
    this.api.getCustomerHistory(c.id).subscribe({
      next: res => this.customerHistory = res,
      error: err => this.toast.error(err)
    });
  }

  editCustomerVip(c: any) {
    const pctStr = prompt(`Set VIP discount % for ${c.name} (0 - 50):`, String(c.vipDiscountPercent || 0));
    if (pctStr === null) return;
    const pct = Number(pctStr);
    if (isNaN(pct) || pct < 0 || pct > 50) {
      this.toast.error('Please enter a valid percentage between 0 and 50');
      return;
    }
    this.api.updateCustomer(c.id, { ...c, vipDiscountPercent: pct }).subscribe({
      next: () => {
        this.toast.success(`Updated VIP discount for ${c.name}`);
        this.loadCustomers();
      },
      error: err => this.toast.error(err)
    });
  }

  formatHour(h: number): string {
    const suf = h >= 12 ? 'PM' : 'AM';
    const d = h % 12 === 0 ? 12 : h % 12;
    return `${d}:00 ${suf}`;
  }
}
