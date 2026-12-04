# ArenaPro — Turf Booking, Sports Academy & Accounting Software

Full-stack **Java 23 + Spring Boot 4 + Angular 19** management suite for sports turfs, cricket & football coaching academies, online settlement reconciliation, and unified accounting.

## Features Implemented
- **A. Turf Booking Management:** Live slot availability grid, online/offline/Turf Town booking desk, public customer booking portal, conflict prevention, edit/reschedule/cancel, daily/weekly/monthly booking reports, dynamic weekday/peak/weekend hourly pricing, promo codes, VIP customer discounts, customer history, and Community Games with per-player join & roster.
- **B. Online Payment & Settlement Tracking:** Gross online vs offline collections, configurable transaction fee deduction (1% Turf Town / 2% Direct PG), net receivable, T+1 expected credit dates, bank UTR reconciliation, T+1 batch payout simulator, and gateway/Turf Town webhook simulator.
- **C. Cricket & Football Academy:** Student registration, coaches, batch allocation, daily student & coach attendance with Present/Absent % reports, Monthly/Quarterly fee invoices, printable receipts, and automated WhatsApp/SMS fee reminder simulation + log.
- **D. Unified Accounting & P&L:** Combined Turf + Cricket + Football revenue (split Online vs Offline), operational expenses, one-click monthly coach payroll, daily income vs expense chart, pending dues, and CSV export.

## How to Run Locally

### Option 1: One-click script
```powershell
.\start-app.ps1
```

### Option 2: Manual start
1. **Backend** (`http://localhost:8080`):
   ```powershell
   cd backend
   $env:JAVA_HOME = "C:\Program Files\Java\jdk-23"
   .\mvnw.cmd spring-boot:run
   ```
2. **Frontend** (`http://localhost:4200`):
   ```powershell
   cd frontend
   npm start
   ```

Open `http://localhost:4200` in your browser. Data persists automatically in `backend/data/turfdb.mv.db`.
