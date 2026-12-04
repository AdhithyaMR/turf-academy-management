import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="margin-bottom:18px;">
      <h2 style="font-size:22px; font-weight:800;">Turf Hourly Pricing & Promotional Offers</h2>
      <p style="margin:4px 0 0; color:var(--text-muted); font-size:13.5px;">
        Update weekday, peak-hour & weekend hourly rates directly from your desktop dashboard and manage promo codes
      </p>
    </div>

    <div class="grid-2" style="align-items:start;">
      <div class="card">
        <div class="card-header">
          <h3 style="font-size:16px;">Turf Pricing & Operating Hours</h3>
        </div>
        <div *ngFor="let t of turfs" style="padding:14px; border:1px solid var(--border); border-radius:12px; margin-bottom:14px; background:#f8fafc;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <strong style="font-size:15px;">{{ t.name }}</strong>
            <span class="badge badge-green">{{ t.sportTypes }}</span>
          </div>
          <div class="form-grid">
            <div class="field"><label>Weekday Rate (₹/hr)</label><input type="number" [(ngModel)]="t.weekdayHourlyRate"></div>
            <div class="field"><label>Peak Rate (₹/hr)</label><input type="number" [(ngModel)]="t.peakHourlyRate"></div>
            <div class="field"><label>Weekend Rate (₹/hr)</label><input type="number" [(ngModel)]="t.weekendHourlyRate"></div>
            <div class="field"><label>Peak Start Hour</label><input type="number" [(ngModel)]="t.peakStartHour"></div>
            <div class="field"><label>Peak End Hour</label><input type="number" [(ngModel)]="t.peakEndHour"></div>
          </div>
          <div style="display:flex; justify-content:flex-end; margin-top:12px;">
            <button class="btn btn-primary btn-sm" (click)="saveTurf(t)">Save Hourly Prices</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 style="font-size:16px;">Promotional Codes & Packages</h3>
        </div>
        <div class="form-grid" style="margin-bottom:16px; padding-bottom:14px; border-bottom:1px solid var(--border);">
          <div class="field"><label>Promo Code *</label><input [(ngModel)]="promoForm.code" placeholder="e.g. WEEKEND15"></div>
          <div class="field"><label>Title *</label><input [(ngModel)]="promoForm.title" placeholder="15% Weekend Discount"></div>
          <div class="field"><label>Discount %</label><input type="number" [(ngModel)]="promoForm.discountPercent"></div>
          <div class="field"><label>Flat Off (₹)</label><input type="number" [(ngModel)]="promoForm.flatDiscount"></div>
          <div class="field"><label>Min Hours</label><input type="number" [(ngModel)]="promoForm.minHours"></div>
          <div class="field" style="justify-content:flex-end;">
            <button class="btn btn-dark" (click)="addPromo()">+ Add Promo</button>
          </div>
        </div>

        <div *ngFor="let p of promos" style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid var(--border);">
          <div>
            <strong>{{ p.code }}</strong> — {{ p.title }}
            <div style="font-size:12px; color:var(--text-muted);">
              {{ p.discountPercent > 0 ? p.discountPercent + '% off' : '₹' + p.flatDiscount + ' flat off' }} · Min {{ p.minHours }} hr(s)
            </div>
          </div>
          <button class="btn btn-sm" [ngClass]="p.active ? 'badge-green' : 'badge-slate'" (click)="togglePromo(p.id)">
            {{ p.active ? 'Active' : 'Paused' }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class SettingsComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  turfs: any[] = [];
  promos: any[] = [];
  promoForm: any = { code: '', title: '', discountPercent: 10, flatDiscount: 0, minHours: 1 };

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.getTurfs().subscribe({ next: res => this.turfs = res, error: err => this.toast.error(err) });
    this.api.getPromos().subscribe({ next: res => this.promos = res, error: err => this.toast.error(err) });
  }

  saveTurf(t: any) {
    this.api.updateTurf(t.id, t).subscribe({
      next: () => this.toast.success(`Updated hourly rates for ${t.name}`),
      error: err => this.toast.error(err)
    });
  }

  addPromo() {
    this.api.createPromo(this.promoForm).subscribe({
      next: () => {
        this.toast.success('Promo offer created!');
        this.promoForm = { code: '', title: '', discountPercent: 10, flatDiscount: 0, minHours: 1 };
        this.load();
      },
      error: err => this.toast.error(err)
    });
  }

  togglePromo(id: number) {
    this.api.togglePromo(id).subscribe({
      next: () => this.load(),
      error: err => this.toast.error(err)
    });
  }
}
