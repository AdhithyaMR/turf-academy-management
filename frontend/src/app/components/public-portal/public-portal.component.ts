import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-public-portal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="background:linear-gradient(135deg, #0f172a 0%, #064e3b 100%); color:#fff; border-radius:18px; padding:28px; margin-bottom:22px;">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:14px;">
        <div>
          <span class="badge badge-green" style="margin-bottom:10px;">ONLINE DIRECT BOOKING · ZERO TURF TOWN FEES</span>
          <h1 style="font-size:28px; font-weight:800; letter-spacing:-0.02em;">Book Your Turf Slot Online</h1>
          <p style="margin:6px 0 0; color:#cbd5e1; font-size:14px;">
            Instant live availability · Promo codes (try <strong>TURF10</strong> or <strong>GROUP200</strong>) · Simulated UPI/Card Checkout
          </p>
        </div>
        <div style="background:rgba(255,255,255,0.1); padding:14px 18px; border-radius:12px; font-size:13px;">
          <div><strong>Open Hours:</strong> 06:00 AM – 11:00 PM</div>
          <div><strong>Instant Confirmation</strong> via Simulated PG</div>
        </div>
      </div>
    </div>

    <div class="grid-2" style="align-items:start;">
      <!-- LEFT: SLOT PICKER -->
      <div class="card">
        <h3 style="font-size:17px; margin-bottom:14px;">1. Choose Arena & Time Slot</h3>
        <div class="form-grid" style="margin-bottom:16px;">
          <div class="field">
            <label>Arena / Turf</label>
            <select [(ngModel)]="selectedTurfId" (change)="loadSlots()">
              <option *ngFor="let t of turfs" [ngValue]="t.id">{{ t.name }} — {{ t.sportTypes }}</option>
            </select>
          </div>
          <div class="field">
            <label>Match Date</label>
            <input type="date" [(ngModel)]="selectedDate" (change)="loadSlots()">
          </div>
        </div>

        <div class="slot-grid">
          <div *ngFor="let s of slots"
               class="slot-tile"
               [ngClass]="{
                 'slot-available': s.available && selectedHour !== s.hour,
                 'slot-selected': s.available && selectedHour === s.hour,
                 'slot-booked': !s.available && s.slotStatus !== 'COMMUNITY_GAME',
                 'slot-community': s.slotStatus === 'COMMUNITY_GAME'
               }"
               (click)="selectSlot(s)">
            <div style="display:flex; justify-content:space-between;">
              <strong style="font-size:13px;">{{ s.label }}</strong>
              <span class="badge" [ngClass]="s.available ? 'badge-green' : 'badge-slate'">
                {{ s.available ? '₹' + s.rate : (s.slotStatus === 'COMMUNITY_GAME' ? 'Open Match' : 'Taken') }}
              </span>
            </div>
            <div style="font-size:12px; color:var(--text-muted);">
              {{ s.available ? (selectedHour === s.hour ? 'Selected!' : 'Tap to select') : (s.slotStatus === 'COMMUNITY_GAME' ? (s.joinedPlayers + '/' + s.maxPlayers + ' joined') : 'Reserved') }}
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT: CHECKOUT & COMMUNITY JOIN -->
      <div style="display:flex; flex-direction:column; gap:18px;">
        <div class="card">
          <h3 style="font-size:17px; margin-bottom:14px;">2. Player Details & Online Checkout</h3>
          <div *ngIf="selectedHour === null" style="padding:18px; background:#f8fafc; border-radius:10px; color:var(--text-muted); font-size:13.5px; margin-bottom:14px;">
            Tap any green available time slot on the left to start your booking.
          </div>
          <div *ngIf="selectedHour !== null" style="padding:14px; background:#ecfdf5; border:1px solid #a7f3d0; border-radius:10px; margin-bottom:14px;">
            <strong>Selected:</strong> {{ selectedTurfName() }} · {{ selectedDate }} · {{ formatHour(selectedHour) }} ({{ durationHours }} hr)
          </div>

          <div class="form-grid">
            <div class="field">
              <label>Your Name *</label>
              <input type="text" [(ngModel)]="form.customerName" placeholder="Full name">
            </div>
            <div class="field">
              <label>Mobile Number *</label>
              <input type="text" [(ngModel)]="form.customerPhone" placeholder="10-digit phone">
            </div>
            <div class="field">
              <label>Duration (Hours)</label>
              <select [(ngModel)]="durationHours">
                <option [ngValue]="1">1 Hour</option>
                <option [ngValue]="2">2 Hours</option>
                <option [ngValue]="3">3 Hours</option>
              </select>
            </div>
            <div class="field">
              <label>Promo Code</label>
              <input type="text" [(ngModel)]="form.promoCode" placeholder="TURF10 / GROUP200">
            </div>
            <div class="field">
              <label>Online Payment Method (Test Mode)</label>
              <select [(ngModel)]="form.paymentMode">
                <option value="ONLINE_UPI">UPI (GPay / PhonePe / Paytm)</option>
                <option value="ONLINE_CARD">Debit / Credit Card</option>
              </select>
            </div>
          </div>

          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:18px; padding-top:14px; border-top:1px solid var(--border);">
            <div>
              <div style="font-size:12px; color:var(--text-muted);">Estimated Total (before promo)</div>
              <div style="font-size:22px; font-weight:800; color:var(--primary-dark);">₹{{ estimatedTotal() }}</div>
            </div>
            <button class="btn btn-primary" [disabled]="selectedHour === null" (click)="checkout()">
              Pay & Confirm Slot
            </button>
          </div>
        </div>

        <div class="card" *ngIf="lastConfirmed">
          <span class="badge badge-green">CONFIRMED · TEST MODE PAYMENT</span>
          <h4 style="margin:8px 0 4px;">Booking #{{ lastConfirmed.id }} Confirmed!</h4>
          <p style="margin:0; font-size:13px; color:var(--text-muted);">
            {{ lastConfirmed.turf?.name }} on {{ lastConfirmed.bookingDate }} at {{ formatHour(lastConfirmed.startHour) }}.
            Net Paid: <strong>₹{{ lastConfirmed.paidAmount }}</strong> (Discount: ₹{{ lastConfirmed.discountAmount }}).
          </p>
        </div>

        <div class="card">
          <h3 style="font-size:16px; margin-bottom:10px;">Open Community Games to Join</h3>
          <div *ngIf="communityGames.length === 0" style="color:var(--text-muted); font-size:13px;">No open matches right now.</div>
          <div *ngFor="let g of communityGames" style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid var(--border);">
            <div>
              <strong>{{ g.communityTitle }}</strong>
              <div style="font-size:12px; color:var(--text-muted);">{{ g.bookingDate }} · {{ formatHour(g.startHour) }} · ₹{{ g.perPlayerFee }}/spot</div>
            </div>
            <button class="btn btn-dark btn-sm" (click)="quickJoin(g)" [disabled]="g.joinedPlayers >= g.maxPlayers">
              Join ({{ g.joinedPlayers }}/{{ g.maxPlayers }})
            </button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PublicPortalComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  turfs: any[] = [];
  selectedTurfId = 1;
  selectedDate = new Date().toISOString().slice(0, 10);
  slots: any[] = [];
  selectedHour: number | null = null;
  selectedRate = 0;
  durationHours = 1;

  form = {
    customerName: '',
    customerPhone: '',
    promoCode: '',
    paymentMode: 'ONLINE_UPI'
  };

  lastConfirmed: any = null;
  communityGames: any[] = [];

  ngOnInit() {
    this.api.getTurfs().subscribe({
      next: res => {
        this.turfs = res;
        if (res.length) {
          this.selectedTurfId = res[0].id;
          this.loadSlots();
        }
      },
      error: err => this.toast.error(err)
    });
    this.loadCommunity();
  }

  loadSlots() {
    this.selectedHour = null;
    this.api.getAvailability(this.selectedTurfId, this.selectedDate).subscribe({
      next: res => this.slots = res,
      error: err => this.toast.error(err)
    });
  }

  loadCommunity() {
    this.api.getCommunityGames().subscribe({
      next: res => this.communityGames = res,
      error: err => this.toast.error(err)
    });
  }

  selectSlot(s: any) {
    if (!s.available) {
      this.toast.show('That slot is already reserved.', 'info');
      return;
    }
    this.selectedHour = s.hour;
    this.selectedRate = s.rate;
  }

  selectedTurfName(): string {
    return this.turfs.find(t => t.id === this.selectedTurfId)?.name || '';
  }

  estimatedTotal(): number {
    return this.selectedHour === null ? 0 : this.selectedRate * this.durationHours;
  }

  checkout() {
    if (this.selectedHour === null) return;
    this.api.createBooking({
      turfId: this.selectedTurfId,
      bookingDate: this.selectedDate,
      startHour: this.selectedHour,
      durationHours: this.durationHours,
      customerName: this.form.customerName,
      customerPhone: this.form.customerPhone,
      promoCode: this.form.promoCode,
      paymentMode: this.form.paymentMode,
      bookingChannel: 'ONLINE_PORTAL',
      bookingType: this.durationHours >= 2 ? 'GROUP' : 'STANDARD'
    }).subscribe({
      next: res => {
        this.lastConfirmed = res;
        this.toast.success('Online booking & test payment succeeded!');
        this.loadSlots();
      },
      error: err => this.toast.error(err)
    });
  }

  quickJoin(g: any) {
    const name = this.form.customerName || prompt('Enter your name to join:') || '';
    const phone = this.form.customerPhone || prompt('Enter your 10-digit mobile number:') || '';
    if (!phone.trim()) return;
    this.api.joinCommunityGame(g.id, {
      playerName: name || 'Player',
      playerPhone: phone,
      paymentMode: 'ONLINE_UPI'
    }).subscribe({
      next: () => {
        this.toast.success('Joined community match!');
        this.loadCommunity();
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
