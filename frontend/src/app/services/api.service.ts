import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Turfs & Pricing
  getTurfs(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/turfs`);
  }
  createTurf(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/turfs`, payload);
  }
  updateTurf(id: number, payload: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/turfs/${id}`, payload);
  }

  // Availability & Bookings
  getAvailability(turfId: number, date: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/bookings/availability?turfId=${turfId}&date=${date}`);
  }
  getBookings(date?: string): Observable<any[]> {
    const q = date ? `?date=${date}` : '';
    return this.http.get<any[]>(`${this.baseUrl}/bookings${q}`);
  }
  createBooking(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/bookings`, payload);
  }
  rescheduleBooking(id: number, payload: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/bookings/${id}/reschedule`, payload);
  }
  updateBookingStatus(id: number, status: string): Observable<any> {
    return this.http.patch<any>(`${this.baseUrl}/bookings/${id}/status`, { status });
  }
  getBookingReports(period: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/bookings/reports?period=${period}`);
  }

  // Community Games
  getCommunityGames(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/bookings/community`);
  }
  getCommunityParticipants(bookingId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/bookings/${bookingId}/participants`);
  }
  joinCommunityGame(bookingId: number, payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/bookings/${bookingId}/join`, payload);
  }

  // Customers & Promos
  getCustomers(q?: string): Observable<any[]> {
    const query = q ? `?q=${encodeURIComponent(q)}` : '';
    return this.http.get<any[]>(`${this.baseUrl}/customers${query}`);
  }
  updateCustomer(id: number, payload: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/customers/${id}`, payload);
  }
  getCustomerHistory(id: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/customers/${id}/history`);
  }
  getPromos(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/promos`);
  }
  createPromo(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/promos`, payload);
  }
  togglePromo(id: number): Observable<any> {
    return this.http.patch<any>(`${this.baseUrl}/promos/${id}/toggle`, {});
  }

  // Online Settlements
  getSettlements(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/settlements`);
  }
  getSettlementSummary(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/settlements/summary`);
  }
  reconcileSettlement(id: number, bankUtr: string, actualCreditDate: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/settlements/${id}/reconcile`, { bankUtr, actualCreditDate });
  }
  simulatePayout(): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/settlements/simulate-payout`, {});
  }
  simulateWebhook(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/settlements/webhook/simulate`, payload);
  }

  // Academy
  getCoaches(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/academy/coaches`);
  }
  createCoach(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/academy/coaches`, payload);
  }
  getBatches(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/academy/batches`);
  }
  createBatch(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/academy/batches`, payload);
  }
  getStudents(batchId?: number): Observable<any[]> {
    const q = batchId ? `?batchId=${batchId}` : '';
    return this.http.get<any[]>(`${this.baseUrl}/academy/students${q}`);
  }
  createStudent(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/academy/students`, payload);
  }
  getAttendance(date: string, personType: string, batchId?: number): Observable<any[]> {
    const bq = batchId ? `&batchId=${batchId}` : '';
    return this.http.get<any[]>(`${this.baseUrl}/academy/attendance?date=${date}&personType=${personType}${bq}`);
  }
  markStudentAttendance(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/academy/attendance/students`, payload);
  }
  markCoachAttendance(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/academy/attendance/coaches`, payload);
  }
  getAttendanceReport(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/academy/attendance/report`);
  }
  getInvoices(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/academy/invoices`);
  }
  createInvoice(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/academy/invoices`, payload);
  }
  payInvoice(id: number, amount: number, paymentMode: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/academy/invoices/${id}/pay`, { amount, paymentMode });
  }
  sendReminders(channel: string, invoiceId?: number): Observable<any[]> {
    return this.http.post<any[]>(`${this.baseUrl}/academy/invoices/reminders/send`, { channel, invoiceId });
  }
  getReminderLogs(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/academy/reminders`);
  }

  // Accounting & Expenses
  getAccountingSummary(startDate?: string, endDate?: string): Observable<any> {
    const params: string[] = [];
    if (startDate) params.push(`startDate=${startDate}`);
    if (endDate) params.push(`endDate=${endDate}`);
    const q = params.length ? `?${params.join('&')}` : '';
    return this.http.get<any>(`${this.baseUrl}/accounting/summary${q}`);
  }
  getExpenses(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/expenses`);
  }
  createExpense(payload: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/expenses`, payload);
  }
  deleteExpense(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/expenses/${id}`);
  }
  recordMonthlyCoachPayroll(): Observable<any[]> {
    return this.http.post<any[]>(`${this.baseUrl}/expenses/payroll/coaches`, {});
  }
}
