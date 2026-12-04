import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ToastService } from './services/toast.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-icon">A</div>
          <div>
            <div class="brand-title">ArenaPro</div>
            <div class="brand-sub">Turf · Academy · Finance</div>
          </div>
        </div>

        <div class="nav-section-label">Management</div>
        <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">Owner Overview</a>
        <a routerLink="/bookings" routerLinkActive="active" class="nav-item">Turf Slots & Bookings</a>
        <a routerLink="/settlements" routerLinkActive="active" class="nav-item">Online Settlements</a>
        <a routerLink="/academy" routerLinkActive="active" class="nav-item">Sports Academy</a>
        <a routerLink="/accounting" routerLinkActive="active" class="nav-item">Accounting & P&L</a>
        <a routerLink="/settings" routerLinkActive="active" class="nav-item">Pricing & Promos</a>

        <div class="nav-section-label">Player Facing</div>
        <a routerLink="/book-online" routerLinkActive="active" class="nav-item">Customer Booking Portal</a>

        <div style="margin-top:auto; padding:12px; background:rgba(255,255,255,0.05); border-radius:12px; font-size:12px; color:#94a3b8;">
          <div style="color:#34d399; font-weight:700; margin-bottom:3px;">Interactive Demo Mode</div>
          Razorpay / Turf Town webhooks & WhatsApp reminders ready.
          <button (click)="resetDemoData()" style="margin-top:8px; width:100%; padding:6px 8px; border-radius:8px; border:1px solid rgba(255,255,255,0.18); background:transparent; color:#e2e8f0; cursor:pointer; font-size:11.5px; font-weight:600;">
            Reset Demo Data
          </button>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="badge badge-green">Spring Boot + Angular</span>
            <span style="font-size:13px; color:var(--text-muted);">Turf & Sports Academy Suite</span>
          </div>
          <div style="display:flex; gap:10px; align-items:center;">
            <a routerLink="/book-online" class="btn btn-secondary btn-sm">Customer Booking View</a>
            <a routerLink="/bookings" class="btn btn-primary btn-sm">+ Quick Book</a>
          </div>
        </header>

        <main class="page-content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>

    <div class="toast-stack">
      <div *ngFor="let t of toastService.toasts()"
           class="toast"
           [ngClass]="{
             'toast-success': t.type === 'success',
             'toast-error': t.type === 'error',
             'toast-info': t.type === 'info'
           }">
        {{ t.text }}
      </div>
    </div>
  `
})
export class AppComponent {
  toastService = inject(ToastService);

  resetDemoData() {
    localStorage.removeItem('arenapro_demo_db_v1');
    this.toastService.success('Demo data reset! Reloading...');
    setTimeout(() => window.location.reload(), 500);
  }
}
