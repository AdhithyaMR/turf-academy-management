import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-academy',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px; margin-bottom:18px;">
      <div>
        <h2 style="font-size:22px; font-weight:800;">Cricket & Football Academy Management</h2>
        <p style="margin:4px 0 0; color:var(--text-muted); font-size:13.5px;">
          Students, batch allocations, coaches, daily attendance reports, monthly/quarterly fees & automated reminders
        </p>
      </div>
      <div style="display:flex; gap:10px;">
        <button class="btn btn-primary" (click)="showStudentModal = true">+ Register Student</button>
        <button class="btn btn-dark" (click)="showBatchModal = true">+ New Batch</button>
      </div>
    </div>

    <div class="tabs">
      <button class="tab-btn" [class.active]="tab === 'STUDENTS'" (click)="tab = 'STUDENTS'">Students & Batches</button>
      <button class="tab-btn" [class.active]="tab === 'ATTENDANCE'" (click)="tab = 'ATTENDANCE'; loadAttendanceContext()">Daily Attendance & Reports</button>
      <button class="tab-btn" [class.active]="tab === 'FEES'" (click)="tab = 'FEES'; loadFees()">Fees, Receipts & Reminders</button>
      <button class="tab-btn" [class.active]="tab === 'COACHES'" (click)="tab = 'COACHES'">Coaches</button>
    </div>

    <!-- TAB 1: STUDENTS & BATCHES -->
    <div *ngIf="tab === 'STUDENTS'" class="grid-2" style="align-items:start;">
      <div class="card">
        <div class="card-header">
          <h3 style="font-size:16px;">Academy Students ({{ students.length }})</h3>
          <select [(ngModel)]="studentSportFilter" style="padding:6px 10px; border:1px solid var(--border); border-radius:8px;">
            <option value="ALL">All Sports</option>
            <option value="CRICKET">Cricket</option>
            <option value="FOOTBALL">Football</option>
          </select>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Sport & Level</th>
                <th>Batch</th>
                <th>Parent / Contact</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let s of filteredStudents()">
                <td>
                  <strong>{{ s.name }}</strong> (Age {{ s.age }})<br>
                  <span style="font-size:12px; color:var(--text-muted);">{{ s.phone }}</span>
                </td>
                <td>
                  <span class="badge" [ngClass]="s.sport === 'CRICKET' ? 'badge-blue' : 'badge-green'">{{ s.sport }}</span>
                  <div style="font-size:11.5px; color:var(--text-muted); margin-top:3px;">{{ s.skillLevel }}</div>
                </td>
                <td>{{ s.batch?.name || 'Unassigned' }}</td>
                <td>{{ s.parentName }}<br><span style="font-size:12px; color:var(--text-muted);">{{ s.parentPhone || s.phone }}</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 style="font-size:16px;">Coaching Batches ({{ batches.length }})</h3>
        </div>
        <div *ngFor="let b of batches" style="padding:14px; border:1px solid var(--border); border-radius:12px; margin-bottom:12px; background:#f8fafc;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>{{ b.name }}</strong>
            <span class="badge" [ngClass]="b.sport === 'CRICKET' ? 'badge-blue' : 'badge-green'">{{ b.sport }}</span>
          </div>
          <div style="font-size:12.5px; color:var(--text-muted); margin-top:6px;">
            Coach: <strong>{{ b.coach?.name || 'TBA' }}</strong> · {{ b.scheduleDays }} · {{ b.timeSlot }}<br>
            Fees: <strong>₹{{ b.monthlyFee }}/mo</strong> · <strong>₹{{ b.quarterlyFee }}/quarter</strong>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 2: ATTENDANCE & REPORTS -->
    <div *ngIf="tab === 'ATTENDANCE'">
      <div class="grid-2" style="margin-bottom:20px; align-items:start;">
        <!-- Mark Student Attendance -->
        <div class="card">
          <div class="card-header">
            <h3 style="font-size:16px;">Mark Daily Student Attendance</h3>
            <button class="btn btn-primary btn-sm" (click)="saveStudentAttendance()">Save Attendance</button>
          </div>
          <div class="form-grid" style="margin-bottom:14px;">
            <div class="field">
              <label>Date</label>
              <input type="date" [(ngModel)]="attDate" (change)="loadAttendanceContext()">
            </div>
            <div class="field">
              <label>Batch</label>
              <select [(ngModel)]="attBatchId" (change)="loadAttendanceContext()">
                <option *ngFor="let b of batches" [ngValue]="b.id">{{ b.name }}</option>
              </select>
            </div>
          </div>
          <div *ngFor="let row of batchAttendanceRows" style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid var(--border);">
            <div>
              <strong>{{ row.name }}</strong>
              <div style="font-size:12px; color:var(--text-muted);">{{ row.sport }} · {{ row.skillLevel }}</div>
            </div>
            <div style="display:flex; gap:6px;">
              <button class="btn btn-sm" [ngClass]="row.status === 'PRESENT' ? 'btn-primary' : 'btn-secondary'" (click)="row.status = 'PRESENT'">Present</button>
              <button class="btn btn-sm" [ngClass]="row.status === 'ABSENT' ? 'btn-danger' : 'btn-secondary'" (click)="row.status = 'ABSENT'">Absent</button>
              <button class="btn btn-sm" [ngClass]="row.status === 'LATE' ? 'btn-dark' : 'btn-secondary'" (click)="row.status = 'LATE'">Late</button>
            </div>
          </div>
        </div>

        <!-- Mark Coach Attendance -->
        <div class="card">
          <div class="card-header">
            <h3 style="font-size:16px;">Mark Daily Coach Attendance</h3>
            <button class="btn btn-primary btn-sm" (click)="saveCoachAttendance()">Save Coach Attendance</button>
          </div>
          <div *ngFor="let c of coachAttendanceRows" style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid var(--border);">
            <div>
              <strong>{{ c.name }}</strong>
              <div style="font-size:12px; color:var(--text-muted);">{{ c.sport }}</div>
            </div>
            <div style="display:flex; gap:6px;">
              <button class="btn btn-sm" [ngClass]="c.status === 'PRESENT' ? 'btn-primary' : 'btn-secondary'" (click)="c.status = 'PRESENT'">Present</button>
              <button class="btn btn-sm" [ngClass]="c.status === 'ABSENT' ? 'btn-danger' : 'btn-secondary'" (click)="c.status = 'ABSENT'">Absent</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Attendance Reports -->
      <div class="grid-2" *ngIf="attendanceReport">
        <div class="card">
          <h3 style="font-size:16px; margin-bottom:12px;">Student Present / Absent Report</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Student</th><th>Batch</th><th>Present</th><th>Absent</th><th>%</th></tr>
              </thead>
              <tbody>
                <tr *ngFor="let r of attendanceReport.studentReport">
                  <td><strong>{{ r.name }}</strong></td>
                  <td>{{ r.batchName }}</td>
                  <td style="color:var(--primary-dark); font-weight:700;">{{ r.present }}</td>
                  <td style="color:var(--danger); font-weight:700;">{{ r.absent }}</td>
                  <td><span class="badge badge-blue">{{ r.attendancePercent }}%</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <h3 style="font-size:16px; margin-bottom:12px;">Coach Attendance Report</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr><th>Coach</th><th>Sport</th><th>Present</th><th>Absent</th><th>%</th></tr>
              </thead>
              <tbody>
                <tr *ngFor="let r of attendanceReport.coachReport">
                  <td><strong>{{ r.name }}</strong></td>
                  <td>{{ r.sport }}</td>
                  <td style="color:var(--primary-dark); font-weight:700;">{{ r.present }}</td>
                  <td style="color:var(--danger); font-weight:700;">{{ r.absent }}</td>
                  <td><span class="badge badge-green">{{ r.attendancePercent }}%</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- TAB 3: FEES, RECEIPTS & AUTOMATED REMINDERS -->
    <div *ngIf="tab === 'FEES'">
      <div class="card" style="margin-bottom:18px;">
        <div class="card-header">
          <div>
            <h3 style="font-size:16px;">Fee Invoices & Automated Reminders (Test Mode)</h3>
            <span style="font-size:12px; color:var(--text-muted);">Monthly & Quarterly fee tracking, printable receipts & WhatsApp/SMS reminder queue</span>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button class="btn btn-secondary" (click)="showInvoiceModal = true">+ Generate Fee Invoice</button>
            <button class="btn btn-primary" (click)="sendAllReminders()">Send Automated WhatsApp Reminders</button>
          </div>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Receipt #</th>
                <th>Student</th>
                <th>Plan / Period</th>
                <th>Due Date</th>
                <th>Amount / Paid</th>
                <th>Status</th>
                <th>Reminders</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let inv of invoices">
                <td><strong>{{ inv.receiptNumber }}</strong></td>
                <td>{{ inv.student?.name }}<br><span style="font-size:12px; color:var(--text-muted);">{{ inv.student?.sport }}</span></td>
                <td>{{ inv.planType }}<br><span style="font-size:12px; color:var(--text-muted);">{{ inv.billingPeriod }}</span></td>
                <td>{{ inv.dueDate }}</td>
                <td>
                  <strong>₹{{ inv.amount }}</strong>
                  <div style="font-size:12px; color:var(--primary-dark);">Paid: ₹{{ inv.paidAmount }}</div>
                </td>
                <td>
                  <span class="badge" [ngClass]="inv.status === 'PAID' ? 'badge-green' : (inv.status === 'OVERDUE' ? 'badge-red' : 'badge-amber')">
                    {{ inv.status }}
                  </span>
                </td>
                <td>{{ inv.reminderCount }} sent</td>
                <td>
                  <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button class="btn btn-primary btn-sm" *ngIf="inv.status !== 'PAID'" (click)="payInvoice(inv)">Collect Fee</button>
                    <button class="btn btn-secondary btn-sm" *ngIf="inv.status !== 'PAID'" (click)="sendSingleReminder(inv)">Remind</button>
                    <button class="btn btn-dark btn-sm" (click)="receiptInvoice = inv">Receipt</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h3 style="font-size:16px; margin-bottom:12px;">Automated Reminder Log (WhatsApp / SMS Webhook Queue)</h3>
        <div *ngIf="reminderLogs.length === 0" style="color:var(--text-muted); font-size:13.5px;">
          No reminders dispatched yet. Click "Send Automated WhatsApp Reminders" above to test.
        </div>
        <div *ngFor="let log of reminderLogs" style="padding:10px 0; border-bottom:1px solid var(--border);">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>{{ log.studentName }} ({{ log.phone }})</strong>
            <span class="badge badge-green">{{ log.channel }} · {{ log.mode }}</span>
          </div>
          <div style="font-size:13px; color:#334155; margin-top:4px;">{{ log.message }}</div>
        </div>
      </div>
    </div>

    <!-- TAB 4: COACHES -->
    <div *ngIf="tab === 'COACHES'" class="card">
      <div class="card-header">
        <h3 style="font-size:16px;">Coaching Staff</h3>
        <button class="btn btn-primary btn-sm" (click)="showCoachModal = true">+ Add Coach</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr><th>Coach</th><th>Sport</th><th>Specialization</th><th>Monthly Salary</th></tr>
          </thead>
          <tbody>
            <tr *ngFor="let c of coaches">
              <td><strong>{{ c.name }}</strong><br><span style="font-size:12px; color:var(--text-muted);">{{ c.phone }}</span></td>
              <td><span class="badge badge-blue">{{ c.sport }}</span></td>
              <td>{{ c.specialization }}</td>
              <td><strong>₹{{ c.monthlySalary | number:'1.0-0' }}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- STUDENT MODAL -->
    <div class="modal-backdrop" *ngIf="showStudentModal">
      <div class="modal-box">
        <div class="card-header">
          <h3>Register Academy Student</h3>
          <button class="btn btn-secondary btn-sm" (click)="showStudentModal = false">Close</button>
        </div>
        <div class="form-grid">
          <div class="field"><label>Student Name *</label><input [(ngModel)]="studentForm.name"></div>
          <div class="field"><label>Age</label><input type="number" [(ngModel)]="studentForm.age"></div>
          <div class="field"><label>Phone *</label><input [(ngModel)]="studentForm.phone"></div>
          <div class="field"><label>Parent Name</label><input [(ngModel)]="studentForm.parentName"></div>
          <div class="field"><label>Parent Phone</label><input [(ngModel)]="studentForm.parentPhone"></div>
          <div class="field">
            <label>Sport</label>
            <select [(ngModel)]="studentForm.sport">
              <option value="CRICKET">Cricket</option>
              <option value="FOOTBALL">Football</option>
            </select>
          </div>
          <div class="field">
            <label>Batch</label>
            <select [(ngModel)]="studentForm.batchId">
              <option *ngFor="let b of batches" [ngValue]="b.id">{{ b.name }}</option>
            </select>
          </div>
          <div class="field">
            <label>Skill Level</label>
            <select [(ngModel)]="studentForm.skillLevel">
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </select>
          </div>
        </div>
        <div style="display:flex; justify-content:flex-end; margin-top:18px;">
          <button class="btn btn-primary" (click)="submitStudent()">Register Student</button>
        </div>
      </div>
    </div>

    <!-- BATCH MODAL -->
    <div class="modal-backdrop" *ngIf="showBatchModal">
      <div class="modal-box">
        <div class="card-header">
          <h3>Create Coaching Batch</h3>
          <button class="btn btn-secondary btn-sm" (click)="showBatchModal = false">Close</button>
        </div>
        <div class="form-grid">
          <div class="field"><label>Batch Name *</label><input [(ngModel)]="batchForm.name"></div>
          <div class="field">
            <label>Sport</label>
            <select [(ngModel)]="batchForm.sport">
              <option value="CRICKET">Cricket</option>
              <option value="FOOTBALL">Football</option>
            </select>
          </div>
          <div class="field">
            <label>Coach</label>
            <select [(ngModel)]="batchForm.coachId">
              <option *ngFor="let c of coaches" [ngValue]="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div class="field"><label>Schedule Days</label><input [(ngModel)]="batchForm.scheduleDays"></div>
          <div class="field"><label>Time Slot</label><input [(ngModel)]="batchForm.timeSlot"></div>
          <div class="field"><label>Monthly Fee (₹)</label><input type="number" [(ngModel)]="batchForm.monthlyFee"></div>
          <div class="field"><label>Quarterly Fee (₹)</label><input type="number" [(ngModel)]="batchForm.quarterlyFee"></div>
        </div>
        <div style="display:flex; justify-content:flex-end; margin-top:18px;">
          <button class="btn btn-primary" (click)="submitBatch()">Create Batch</button>
        </div>
      </div>
    </div>

    <!-- COACH MODAL -->
    <div class="modal-backdrop" *ngIf="showCoachModal">
      <div class="modal-box" style="max-width:480px;">
        <div class="card-header">
          <h3>Add Coach</h3>
          <button class="btn btn-secondary btn-sm" (click)="showCoachModal = false">Close</button>
        </div>
        <div class="form-grid">
          <div class="field"><label>Coach Name *</label><input [(ngModel)]="coachForm.name"></div>
          <div class="field"><label>Phone *</label><input [(ngModel)]="coachForm.phone"></div>
          <div class="field">
            <label>Sport</label>
            <select [(ngModel)]="coachForm.sport">
              <option value="CRICKET">Cricket</option>
              <option value="FOOTBALL">Football</option>
              <option value="BOTH">Both</option>
            </select>
          </div>
          <div class="field"><label>Monthly Salary (₹)</label><input type="number" [(ngModel)]="coachForm.monthlySalary"></div>
          <div class="field"><label>Specialization</label><input [(ngModel)]="coachForm.specialization"></div>
        </div>
        <div style="display:flex; justify-content:flex-end; margin-top:18px;">
          <button class="btn btn-primary" (click)="submitCoach()">Save Coach</button>
        </div>
      </div>
    </div>

    <!-- GENERATE INVOICE MODAL -->
    <div class="modal-backdrop" *ngIf="showInvoiceModal">
      <div class="modal-box" style="max-width:460px;">
        <div class="card-header">
          <h3>Generate Fee Invoice</h3>
          <button class="btn btn-secondary btn-sm" (click)="showInvoiceModal = false">Close</button>
        </div>
        <div class="form-grid">
          <div class="field">
            <label>Student</label>
            <select [(ngModel)]="invoiceForm.studentId">
              <option *ngFor="let s of students" [ngValue]="s.id">{{ s.name }} ({{ s.sport }})</option>
            </select>
          </div>
          <div class="field">
            <label>Plan Type</label>
            <select [(ngModel)]="invoiceForm.planType">
              <option value="MONTHLY">Monthly</option>
              <option value="QUARTERLY">Quarterly</option>
            </select>
          </div>
          <div class="field"><label>Billing Period</label><input [(ngModel)]="invoiceForm.billingPeriod" placeholder="e.g. Dec 2026"></div>
          <div class="field"><label>Due Date</label><input type="date" [(ngModel)]="invoiceForm.dueDate"></div>
        </div>
        <div style="display:flex; justify-content:flex-end; margin-top:18px;">
          <button class="btn btn-primary" (click)="submitInvoice()">Create Invoice</button>
        </div>
      </div>
    </div>

    <!-- RECEIPT MODAL -->
    <div class="modal-backdrop" *ngIf="receiptInvoice">
      <div class="modal-box" style="max-width:480px;">
        <div class="card-header">
          <h3>Academy Payment Receipt</h3>
          <button class="btn btn-secondary btn-sm" (click)="receiptInvoice = null">Close</button>
        </div>
        <div style="border:1.5px dashed var(--border); border-radius:12px; padding:18px; background:#f8fafc;">
          <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
            <strong>ArenaPro Sports Academy</strong>
            <span>{{ receiptInvoice.receiptNumber }}</span>
          </div>
          <hr style="border:none; border-top:1px solid var(--border); margin:10px 0;">
          <p style="font-size:13.5px; line-height:1.7; margin:0;">
            <strong>Student:</strong> {{ receiptInvoice.student?.name }}<br>
            <strong>Sport / Batch:</strong> {{ receiptInvoice.student?.sport }} · {{ receiptInvoice.batch?.name }}<br>
            <strong>Plan / Period:</strong> {{ receiptInvoice.planType }} ({{ receiptInvoice.billingPeriod }})<br>
            <strong>Total Fee:</strong> ₹{{ receiptInvoice.amount }}<br>
            <strong>Amount Paid:</strong> ₹{{ receiptInvoice.paidAmount }}<br>
            <strong>Payment Mode:</strong> {{ receiptInvoice.paymentMode || 'Pending' }}<br>
            <strong>Status:</strong> {{ receiptInvoice.status }}
          </p>
        </div>
        <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
          <button class="btn btn-dark" (click)="printWindow()">Print Receipt</button>
        </div>
      </div>
    </div>
  `
})
export class AcademyComponent implements OnInit {
  private api = inject(ApiService);
  private toast = inject(ToastService);

  tab: 'STUDENTS' | 'ATTENDANCE' | 'FEES' | 'COACHES' = 'STUDENTS';
  students: any[] = [];
  batches: any[] = [];
  coaches: any[] = [];
  studentSportFilter = 'ALL';

  attDate = new Date().toISOString().slice(0, 10);
  attBatchId: number | null = null;
  batchAttendanceRows: any[] = [];
  coachAttendanceRows: any[] = [];
  attendanceReport: any = null;

  invoices: any[] = [];
  reminderLogs: any[] = [];
  receiptInvoice: any = null;

  showStudentModal = false;
  studentForm: any = { name: '', age: 13, phone: '', parentName: '', parentPhone: '', sport: 'CRICKET', skillLevel: 'BEGINNER', batchId: null };

  showBatchModal = false;
  batchForm: any = { name: '', sport: 'CRICKET', coachId: null, scheduleDays: 'Mon, Wed, Fri', timeSlot: '06:30 AM - 08:00 AM', monthlyFee: 2500, quarterlyFee: 6900 };

  showCoachModal = false;
  coachForm: any = { name: '', phone: '', sport: 'CRICKET', monthlySalary: 25000, specialization: '' };

  showInvoiceModal = false;
  invoiceForm: any = { studentId: null, planType: 'MONTHLY', billingPeriod: 'Dec 2026', dueDate: new Date().toISOString().slice(0, 10) };

  ngOnInit() {
    this.loadCore();
  }

  loadCore() {
    this.api.getCoaches().subscribe({ next: res => this.coaches = res, error: err => this.toast.error(err) });
    this.api.getBatches().subscribe({
      next: res => {
        this.batches = res;
        if (res.length && !this.attBatchId) this.attBatchId = res[0].id;
        if (res.length && !this.studentForm.batchId) this.studentForm.batchId = res[0].id;
      },
      error: err => this.toast.error(err)
    });
    this.api.getStudents().subscribe({
      next: res => {
        this.students = res;
        if (res.length && !this.invoiceForm.studentId) this.invoiceForm.studentId = res[0].id;
      },
      error: err => this.toast.error(err)
    });
  }

  filteredStudents() {
    if (this.studentSportFilter === 'ALL') return this.students;
    return this.students.filter(s => s.sport === this.studentSportFilter);
  }

  loadAttendanceContext() {
    if (this.attBatchId) {
      this.api.getStudents(this.attBatchId).subscribe({
        next: batchStudents => {
          this.api.getAttendance(this.attDate, 'STUDENT', this.attBatchId!).subscribe({
            next: recs => {
              this.batchAttendanceRows = batchStudents.map(st => {
                const found = recs.find((r: any) => r.studentId === st.id);
                return { ...st, status: found ? found.status : 'PRESENT' };
              });
            }
          });
        }
      });
    }
    this.api.getAttendance(this.attDate, 'COACH').subscribe({
      next: recs => {
        this.coachAttendanceRows = this.coaches.map(c => {
          const found = recs.find((r: any) => r.coachId === c.id);
          return { ...c, status: found ? found.status : 'PRESENT' };
        });
      }
    });
    this.api.getAttendanceReport().subscribe({
      next: res => this.attendanceReport = res
    });
  }

  saveStudentAttendance() {
    const entries = this.batchAttendanceRows.map(r => ({ studentId: r.id, status: r.status }));
    this.api.markStudentAttendance({ date: this.attDate, batchId: this.attBatchId, entries }).subscribe({
      next: () => {
        this.toast.success('Student attendance saved!');
        this.loadAttendanceContext();
      },
      error: err => this.toast.error(err)
    });
  }

  saveCoachAttendance() {
    const entries = this.coachAttendanceRows.map(c => ({ coachId: c.id, status: c.status }));
    this.api.markCoachAttendance({ date: this.attDate, entries }).subscribe({
      next: () => {
        this.toast.success('Coach attendance saved!');
        this.loadAttendanceContext();
      },
      error: err => this.toast.error(err)
    });
  }

  loadFees() {
    this.api.getInvoices().subscribe({ next: res => this.invoices = res, error: err => this.toast.error(err) });
    this.api.getReminderLogs().subscribe({ next: res => this.reminderLogs = res, error: err => this.toast.error(err) });
  }

  submitStudent() {
    this.api.createStudent(this.studentForm).subscribe({
      next: () => {
        this.toast.success('Student registered!');
        this.showStudentModal = false;
        this.loadCore();
      },
      error: err => this.toast.error(err)
    });
  }

  submitBatch() {
    this.api.createBatch(this.batchForm).subscribe({
      next: () => {
        this.toast.success('Batch created!');
        this.showBatchModal = false;
        this.loadCore();
      },
      error: err => this.toast.error(err)
    });
  }

  submitCoach() {
    this.api.createCoach(this.coachForm).subscribe({
      next: () => {
        this.toast.success('Coach added!');
        this.showCoachModal = false;
        this.loadCore();
      },
      error: err => this.toast.error(err)
    });
  }

  submitInvoice() {
    this.api.createInvoice(this.invoiceForm).subscribe({
      next: () => {
        this.toast.success('Invoice generated!');
        this.showInvoiceModal = false;
        this.loadFees();
      },
      error: err => this.toast.error(err)
    });
  }

  payInvoice(inv: any) {
    const balance = inv.amount - inv.paidAmount;
    const mode = prompt(`Collecting ₹${balance} for ${inv.student?.name}. Enter payment mode (CASH, OFFLINE_UPI, ONLINE_UPI):`, 'OFFLINE_UPI');
    if (!mode) return;
    this.api.payInvoice(inv.id, balance, mode.toUpperCase()).subscribe({
      next: () => {
        this.toast.success('Fee collected & synced with accounting/settlements!');
        this.loadFees();
      },
      error: err => this.toast.error(err)
    });
  }

  sendAllReminders() {
    this.api.sendReminders('WHATSAPP').subscribe({
      next: res => {
        this.toast.success(`Dispatched ${res.length} simulated WhatsApp fee reminder(s)!`);
        this.loadFees();
      },
      error: err => this.toast.error(err)
    });
  }

  sendSingleReminder(inv: any) {
    this.api.sendReminders('WHATSAPP', inv.id).subscribe({
      next: () => {
        this.toast.success(`Reminder sent for ${inv.student?.name}!`);
        this.loadFees();
      },
      error: err => this.toast.error(err)
    });
  }

  printWindow() {
    window.print();
  }
}
