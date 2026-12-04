import { HttpInterceptorFn, HttpResponse, HttpErrorResponse } from '@angular/common/http';
import { of, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

const STORAGE_KEY = 'arenapro_demo_db_v1';

function todayOffset(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function createInitialDb() {
  const today = todayOffset(0);
  const yesterday = todayOffset(-1);
  const twoDaysAgo = todayOffset(-2);
  const tomorrow = todayOffset(1);

  const turfs = [
    {
      id: 1,
      name: 'Arena A - 7v7 Football / Box Cricket',
      sportTypes: 'Football & Box Cricket',
      surfaceType: 'FIFA Pro 50mm Artificial Turf',
      openHour: 6,
      closeHour: 23,
      weekdayHourlyRate: 1200,
      peakHourlyRate: 1600,
      peakStartHour: 17,
      peakEndHour: 22,
      weekendHourlyRate: 1800,
      active: true
    },
    {
      id: 2,
      name: 'Arena B - 5v5 Futsal Court',
      sportTypes: 'Futsal & 5v5 Football',
      surfaceType: 'Shock-Pad Pro Grass',
      openHour: 6,
      closeHour: 23,
      weekdayHourlyRate: 900,
      peakHourlyRate: 1300,
      peakStartHour: 17,
      peakEndHour: 22,
      weekendHourlyRate: 1500,
      active: true
    },
    {
      id: 3,
      name: 'Cricket Nets - Dual Bowling Lanes',
      sportTypes: 'Cricket Practice Nets',
      surfaceType: 'AstroTurf Pitch Matting',
      openHour: 6,
      closeHour: 22,
      weekdayHourlyRate: 600,
      peakHourlyRate: 850,
      peakStartHour: 17,
      peakEndHour: 21,
      weekendHourlyRate: 950,
      active: true
    }
  ];

  const customers = [
    { id: 1, name: 'Arjun Mehta', phone: '9876543210', email: 'arjun@example.com', vipDiscountPercent: 10, specialNotes: 'Weekend regular captain - 10% VIP rate' },
    { id: 2, name: 'Rahul Sharma', phone: '9845012345', email: 'rahul.fc@example.com', vipDiscountPercent: 0, specialNotes: 'Corporate Friday team' },
    { id: 3, name: 'Karthik Nair', phone: '9900112233', email: 'karthik@example.com', vipDiscountPercent: 5, specialNotes: 'Community match organizer' }
  ];

  const promos = [
    { id: 1, code: 'TURF10', title: '10% Off Morning & Weekday Slots', discountPercent: 10, flatDiscount: 0, minHours: 1, validUntil: todayOffset(90), active: true },
    { id: 2, code: 'GROUP200', title: '₹200 Off on 2+ Hour Group Bookings', discountPercent: 0, flatDiscount: 200, minHours: 2, validUntil: todayOffset(90), active: true }
  ];

  const bookings = [
    {
      id: 1, turf: turfs[0], customer: customers[0], bookingDate: twoDaysAgo, startHour: 19, durationHours: 2,
      bookingType: 'GROUP', bookingChannel: 'TURF_TOWN', paymentMode: 'ONLINE_UPI', status: 'COMPLETED',
      grossAmount: 3200, discountAmount: 320, netAmount: 2880, paidAmount: 2880, notes: 'Turf Town booking'
    },
    {
      id: 2, turf: turfs[0], customer: customers[1], bookingDate: today, startHour: 18, durationHours: 1,
      bookingType: 'STANDARD', bookingChannel: 'ONLINE_PORTAL', paymentMode: 'ONLINE_CARD', status: 'CONFIRMED',
      grossAmount: 1600, discountAmount: 0, netAmount: 1600, paidAmount: 1600, notes: 'Direct Portal Booking'
    },
    {
      id: 3, turf: turfs[1], customer: customers[0], bookingDate: today, startHour: 20, durationHours: 1,
      bookingType: 'STANDARD', bookingChannel: 'OFFLINE_DESK', paymentMode: 'CASH', status: 'CONFIRMED',
      grossAmount: 1300, discountAmount: 130, netAmount: 1170, paidAmount: 1170, notes: 'Walk-in Cash'
    },
    {
      id: 4, turf: turfs[1], customer: customers[2], bookingDate: yesterday, startHour: 18, durationHours: 2,
      bookingType: 'PACKAGE', bookingChannel: 'TURF_TOWN', paymentMode: 'ONLINE_UPI', status: 'COMPLETED',
      grossAmount: 2600, discountAmount: 200, netAmount: 2400, paidAmount: 2400, notes: '24h payout due today'
    },
    {
      id: 5, turf: turfs[0], customer: customers[2], bookingDate: tomorrow, startHour: 19, durationHours: 1,
      bookingType: 'COMMUNITY_GAME', bookingChannel: 'ONLINE_PORTAL', paymentMode: 'ONLINE_UPI', status: 'CONFIRMED',
      grossAmount: 1600, discountAmount: 0, netAmount: 1600, paidAmount: 600, maxPlayers: 14, joinedPlayers: 3,
      perPlayerFee: 200, communityTitle: 'Friday Night 7v7 Open Pickup'
    }
  ];

  const participants: Record<number, any[]> = {
    5: [
      { id: 1, bookingId: 5, playerName: 'Karthik Nair (Host)', playerPhone: '9900112233', paidAmount: 200, paymentMode: 'ONLINE_UPI' },
      { id: 2, bookingId: 5, playerName: 'Vikram Rao', playerPhone: '9811223344', paidAmount: 200, paymentMode: 'ONLINE_UPI' },
      { id: 3, bookingId: 5, playerName: 'Siddharth Verma', playerPhone: '9822334455', paidAmount: 200, paymentMode: 'ONLINE_UPI' }
    ]
  };

  const settlements = [
    {
      id: 1, bookingId: 1, source: 'TURF_TOWN', paymentType: 'TURF_BOOKING', referenceTitle: 'Arena A - Arjun Mehta',
      collectionDate: twoDaysAgo, grossAmount: 2880, feePercent: 1.0, feeAmount: 28.8, netReceivable: 2851.2,
      expectedCreditDate: yesterday, actualCreditDate: yesterday, settlementStatus: 'SETTLED',
      bankUtr: 'UTR40928174', gatewayPaymentId: 'TT-8A91C201'
    },
    {
      id: 2, bookingId: 4, source: 'TURF_TOWN', paymentType: 'TURF_BOOKING', referenceTitle: 'Arena B - Karthik Nair',
      collectionDate: yesterday, grossAmount: 2400, feePercent: 1.0, feeAmount: 24.0, netReceivable: 2376.0,
      expectedCreditDate: today, actualCreditDate: null, settlementStatus: 'EXPECTED_TODAY',
      bankUtr: null, gatewayPaymentId: 'TT-5B20D118'
    },
    {
      id: 3, bookingId: 2, source: 'DIRECT_ONLINE', paymentType: 'TURF_BOOKING', referenceTitle: 'Arena A - Rahul Sharma',
      collectionDate: today, grossAmount: 1600, feePercent: 2.0, feeAmount: 32.0, netReceivable: 1568.0,
      expectedCreditDate: tomorrow, actualCreditDate: null, settlementStatus: 'PENDING',
      bankUtr: null, gatewayPaymentId: 'PAY-9C11E422'
    },
    {
      id: 4, bookingId: 3, source: 'OFFLINE_CASH', paymentType: 'TURF_BOOKING', referenceTitle: 'Arena B - Arjun Mehta',
      collectionDate: today, grossAmount: 1170, feePercent: 0, feeAmount: 0, netReceivable: 1170,
      expectedCreditDate: today, actualCreditDate: today, settlementStatus: 'OFFLINE_COLLECTED',
      bankUtr: null, gatewayPaymentId: null
    },
    {
      id: 5, academyFeeId: 1, source: 'DIRECT_ONLINE', paymentType: 'ACADEMY_FEE', referenceTitle: 'Cricket Fee - Aarav Kulkarni',
      collectionDate: twoDaysAgo, grossAmount: 2500, feePercent: 2.0, feeAmount: 50.0, netReceivable: 2450.0,
      expectedCreditDate: yesterday, actualCreditDate: null, settlementStatus: 'EXPECTED_TODAY',
      bankUtr: null, gatewayPaymentId: 'PAY-3D44F901'
    },
    {
      id: 6, academyFeeId: 3, source: 'OFFLINE_UPI', paymentType: 'ACADEMY_FEE', referenceTitle: 'Football Fee - Kabir Khan',
      collectionDate: today, grossAmount: 2200, feePercent: 0, feeAmount: 0, netReceivable: 2200,
      expectedCreditDate: today, actualCreditDate: today, settlementStatus: 'OFFLINE_COLLECTED',
      bankUtr: null, gatewayPaymentId: null
    }
  ];

  const coaches = [
    { id: 1, name: 'Coach Suresh Deshmukh', phone: '9880011223', email: 'suresh@arenapro.in', sport: 'CRICKET', specialization: 'Batting & Pace Bowling (BCCI Level-1)', monthlySalary: 28000, active: true },
    { id: 2, name: 'Coach Marcus D\'Souza', phone: '9880044556', email: 'marcus@arenapro.in', sport: 'FOOTBALL', specialization: 'AIFF D-License Youth Tactical', monthlySalary: 25000, active: true }
  ];

  const batches = [
    { id: 1, name: 'U-14 Cricket Morning Stars', sport: 'CRICKET', coach: coaches[0], scheduleDays: 'Mon, Wed, Fri, Sat', timeSlot: '06:30 AM - 08:00 AM', monthlyFee: 2500, quarterlyFee: 6900, maxStudents: 20, active: true },
    { id: 2, name: 'U-16 Football Evening Elite', sport: 'FOOTBALL', coach: coaches[1], scheduleDays: 'Tue, Thu, Sat, Sun', timeSlot: '04:30 PM - 06:00 PM', monthlyFee: 2200, quarterlyFee: 6000, maxStudents: 22, active: true }
  ];

  const students = [
    { id: 1, name: 'Aarav Kulkarni', age: 13, phone: '9740011122', parentName: 'Prakash Kulkarni', parentPhone: '9740011100', sport: 'CRICKET', batch: batches[0], skillLevel: 'INTERMEDIATE', active: true },
    { id: 2, name: 'Rohan Iyer', age: 12, phone: '9740022233', parentName: 'Meera Iyer', parentPhone: '9740022200', sport: 'CRICKET', batch: batches[0], skillLevel: 'BEGINNER', active: true },
    { id: 3, name: 'Kabir Khan', age: 15, phone: '9740033344', parentName: 'Imran Khan', parentPhone: '9740033300', sport: 'FOOTBALL', batch: batches[1], skillLevel: 'ADVANCED', active: true },
    { id: 4, name: 'Devansh Patel', age: 14, phone: '9740044455', parentName: 'Neha Patel', parentPhone: '9740044400', sport: 'FOOTBALL', batch: batches[1], skillLevel: 'INTERMEDIATE', active: true }
  ];

  const attendance = [
    { id: 1, attendanceDate: yesterday, personType: 'STUDENT', studentId: 1, batchId: 1, status: 'PRESENT' },
    { id: 2, attendanceDate: yesterday, personType: 'STUDENT', studentId: 2, batchId: 1, status: 'ABSENT' },
    { id: 3, attendanceDate: yesterday, personType: 'STUDENT', studentId: 3, batchId: 2, status: 'PRESENT' },
    { id: 4, attendanceDate: yesterday, personType: 'STUDENT', studentId: 4, batchId: 2, status: 'PRESENT' },
    { id: 5, attendanceDate: yesterday, personType: 'COACH', coachId: 1, status: 'PRESENT' },
    { id: 6, attendanceDate: yesterday, personType: 'COACH', coachId: 2, status: 'PRESENT' }
  ];

  const invoices = [
    { id: 1, receiptNumber: 'REC-1041', student: students[0], batch: batches[0], planType: 'MONTHLY', billingPeriod: 'Current Month', dueDate: twoDaysAgo, amount: 2500, paidAmount: 2500, status: 'PAID', paymentMode: 'ONLINE_UPI', paidDate: twoDaysAgo, reminderCount: 0 },
    { id: 2, receiptNumber: 'REC-1042', student: students[1], batch: batches[0], planType: 'QUARTERLY', billingPeriod: 'Quarter Q4', dueDate: todayOffset(-3), amount: 6900, paidAmount: 0, status: 'OVERDUE', paymentMode: null, paidDate: null, reminderCount: 0 },
    { id: 3, receiptNumber: 'REC-1043', student: students[2], batch: batches[1], planType: 'MONTHLY', billingPeriod: 'Current Month', dueDate: today, amount: 2200, paidAmount: 2200, status: 'PAID', paymentMode: 'OFFLINE_UPI', paidDate: today, reminderCount: 0 },
    { id: 4, receiptNumber: 'REC-1044', student: students[3], batch: batches[1], planType: 'MONTHLY', billingPeriod: 'Current Month', dueDate: todayOffset(4), amount: 2200, paidAmount: 0, status: 'PENDING', paymentMode: null, paidDate: null, reminderCount: 0 }
  ];

  const expenses = [
    { id: 1, expenseDate: twoDaysAgo, category: 'ELECTRICITY', title: 'Floodlights & Turf Power Bill', amount: 4200, paymentMode: 'OFFLINE_UPI', vendorOrPerson: 'Electricity Board' },
    { id: 2, expenseDate: yesterday, category: 'MAINTENANCE', title: 'Rubber Crumb Infill & Net Repair', amount: 1850, paymentMode: 'CASH', vendorOrPerson: 'GreenPitch Services' }
  ];

  return {
    nextId: 100,
    turfs,
    customers,
    promos,
    bookings,
    participants,
    settlements,
    coaches,
    batches,
    students,
    attendance,
    invoices,
    reminders: [] as any[],
    expenses
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const init = createInitialDb();
  saveDb(init);
  return init;
}

function saveDb(db: any) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {}
}

function formatHour(h: number): string {
  const suf = h >= 12 ? 'PM' : 'AM';
  const d = h % 12 === 0 ? 12 : h % 12;
  return `${String(d).padStart(2, '0')}:00 ${suf}`;
}

function getHourRate(turf: any, dateStr: string, hour: number): number {
  const day = new Date(dateStr + 'T00:00:00').getDay();
  if (day === 0 || day === 6) return Number(turf.weekendHourlyRate);
  if (hour >= Number(turf.peakStartHour) && hour < Number(turf.peakEndHour)) return Number(turf.peakHourlyRate);
  return Number(turf.weekdayHourlyRate);
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function addSettlement(db: any, opts: { bookingId?: number; academyFeeId?: number; channel: string; paymentMode: string; paymentType: string; title: string; date: string; amount: number }) {
  if (opts.amount <= 0) return null;
  const isTurfTown = opts.channel === 'TURF_TOWN';
  const isOnline = isTurfTown || opts.channel === 'ONLINE_PORTAL' || (opts.paymentMode || '').startsWith('ONLINE');
  const today = todayOffset(0);
  const colDate = opts.date > today ? today : opts.date;
  const nextDay = new Date(colDate + 'T00:00:00');
  nextDay.setDate(nextDay.getDate() + 1);
  const expectedCreditDate = nextDay.toISOString().slice(0, 10);

  let rec: any;
  if (isTurfTown) {
    const fee = round2(opts.amount * 0.01);
    rec = {
      id: ++db.nextId, bookingId: opts.bookingId || null, academyFeeId: opts.academyFeeId || null,
      source: 'TURF_TOWN', paymentType: opts.paymentType, referenceTitle: opts.title,
      collectionDate: colDate, grossAmount: opts.amount, feePercent: 1.0, feeAmount: fee,
      netReceivable: round2(opts.amount - fee), expectedCreditDate,
      actualCreditDate: null, settlementStatus: expectedCreditDate > today ? 'PENDING' : 'EXPECTED_TODAY',
      bankUtr: null, gatewayPaymentId: 'TT-' + Math.random().toString(36).slice(2, 10).toUpperCase()
    };
  } else if (isOnline) {
    const fee = round2(opts.amount * 0.02);
    rec = {
      id: ++db.nextId, bookingId: opts.bookingId || null, academyFeeId: opts.academyFeeId || null,
      source: 'DIRECT_ONLINE', paymentType: opts.paymentType, referenceTitle: opts.title,
      collectionDate: colDate, grossAmount: opts.amount, feePercent: 2.0, feeAmount: fee,
      netReceivable: round2(opts.amount - fee), expectedCreditDate,
      actualCreditDate: null, settlementStatus: expectedCreditDate > today ? 'PENDING' : 'EXPECTED_TODAY',
      bankUtr: null, gatewayPaymentId: 'PAY-' + Math.random().toString(36).slice(2, 10).toUpperCase()
    };
  } else {
    const offlineSrc = opts.paymentMode === 'OFFLINE_UPI' ? 'OFFLINE_UPI' : (opts.paymentMode === 'CARD' ? 'OFFLINE_CARD' : 'OFFLINE_CASH');
    rec = {
      id: ++db.nextId, bookingId: opts.bookingId || null, academyFeeId: opts.academyFeeId || null,
      source: offlineSrc, paymentType: opts.paymentType, referenceTitle: opts.title,
      collectionDate: colDate, grossAmount: opts.amount, feePercent: 0, feeAmount: 0,
      netReceivable: opts.amount, expectedCreditDate: colDate,
      actualCreditDate: colDate, settlementStatus: 'OFFLINE_COLLECTED',
      bankUtr: null, gatewayPaymentId: null
    };
  }
  db.settlements.unshift(rec);
  return rec;
}

function handleDemoRequest(method: string, fullUrl: string, body: any): any {
  const db = loadDb();
  const urlObj = new URL(fullUrl, 'http://localhost');
  const path = urlObj.pathname.replace(/^\/api/, '');
  const params = urlObj.searchParams;

  // --- TURFS ---
  if (path === '/turfs' && method === 'GET') return db.turfs;
  if (path === '/turfs' && method === 'POST') {
    const t = { ...body, id: ++db.nextId, active: true };
    db.turfs.push(t);
    saveDb(db);
    return t;
  }
  const turfMatch = path.match(/^\/turfs\/(\d+)$/);
  if (turfMatch && method === 'PUT') {
    const id = Number(turfMatch[1]);
    const idx = db.turfs.findIndex((t: any) => t.id === id);
    if (idx === -1) throw new Error('Turf not found');
    db.turfs[idx] = { ...db.turfs[idx], ...body, id };
    saveDb(db);
    return db.turfs[idx];
  }

  // --- AVAILABILITY ---
  if (path === '/bookings/availability' && method === 'GET') {
    const turfId = Number(params.get('turfId'));
    const date = params.get('date') || todayOffset(0);
    const turf = db.turfs.find((t: any) => t.id === turfId) || db.turfs[0];
    const dayBookings = db.bookings.filter((b: any) => b.turf.id === turf.id && b.bookingDate === date && b.status !== 'CANCELLED');
    const slots = [];
    for (let h = turf.openHour; h < turf.closeHour; h++) {
      const matched = dayBookings.find((b: any) => h >= b.startHour && h < b.startHour + b.durationHours);
      if (!matched) {
        slots.push({ hour: h, label: `${formatHour(h)} - ${formatHour(h + 1)}`, rate: getHourRate(turf, date, h), available: true, slotStatus: 'AVAILABLE' });
      } else {
        slots.push({
          hour: h, label: `${formatHour(h)} - ${formatHour(h + 1)}`, rate: getHourRate(turf, date, h),
          available: false, slotStatus: matched.bookingType === 'COMMUNITY_GAME' ? 'COMMUNITY_GAME' : 'BOOKED',
          bookingId: matched.id, customerName: matched.customer.name, customerPhone: matched.customer.phone,
          bookingChannel: matched.bookingChannel, bookingType: matched.bookingType, paymentMode: matched.paymentMode,
          netAmount: matched.netAmount, paidAmount: matched.paidAmount, communityTitle: matched.communityTitle,
          joinedPlayers: matched.joinedPlayers, maxPlayers: matched.maxPlayers
        });
      }
    }
    return slots;
  }

  // --- BOOKING REPORTS ---
  if (path === '/bookings/reports' && method === 'GET') {
    const period = (params.get('period') || 'MONTH').toUpperCase();
    const end = todayOffset(0);
    const start = period === 'DAY' ? end : (period === 'WEEK' ? todayOffset(-6) : end.slice(0, 8) + '01');
    const list = db.bookings.filter((b: any) => b.bookingDate >= start && b.bookingDate <= end);
    const confirmed = list.filter((b: any) => b.status !== 'CANCELLED');
    const totalRevenue = confirmed.reduce((s: number, b: any) => s + Number(b.paidAmount || 0), 0);
    const onlineRevenue = confirmed
      .filter((b: any) => b.bookingChannel === 'ONLINE_PORTAL' || b.bookingChannel === 'TURF_TOWN' || (b.paymentMode || '').startsWith('ONLINE'))
      .reduce((s: number, b: any) => s + Number(b.paidAmount || 0), 0);
    return {
      period, startDate: start, endDate: end,
      totalBookings: confirmed.length,
      cancelledBookings: list.filter((b: any) => b.status === 'CANCELLED').length,
      totalHoursBooked: confirmed.reduce((s: number, b: any) => s + Number(b.durationHours || 1), 0),
      totalRevenue: round2(totalRevenue),
      onlineRevenue: round2(onlineRevenue),
      offlineRevenue: round2(totalRevenue - onlineRevenue),
      bookings: list
    };
  }

  // --- COMMUNITY GAMES ---
  if (path === '/bookings/community' && method === 'GET') {
    return db.bookings.filter((b: any) => b.bookingType === 'COMMUNITY_GAME' && b.status !== 'CANCELLED');
  }
  const partMatch = path.match(/^\/bookings\/(\d+)\/participants$/);
  if (partMatch && method === 'GET') {
    return db.participants[Number(partMatch[1])] || [];
  }
  const joinMatch = path.match(/^\/bookings\/(\d+)\/join$/);
  if (joinMatch && method === 'POST') {
    const id = Number(joinMatch[1]);
    const b = db.bookings.find((x: any) => x.id === id);
    if (!b) throw new Error('Community game not found');
    if ((b.joinedPlayers || 0) >= (b.maxPlayers || 14)) throw new Error('Community game is already full');
    if (!body.playerPhone || !String(body.playerPhone).trim()) throw new Error('Player phone is required');
    const fee = b.perPlayerFee || 200;
    const p = { id: ++db.nextId, bookingId: id, playerName: body.playerName || 'Player', playerPhone: body.playerPhone, paidAmount: fee, paymentMode: body.paymentMode || 'ONLINE_UPI' };
    db.participants[id] = [...(db.participants[id] || []), p];
    b.joinedPlayers = (b.joinedPlayers || 0) + 1;
    b.paidAmount = round2((b.paidAmount || 0) + fee);
    addSettlement(db, {
      bookingId: id, channel: p.paymentMode.startsWith('ONLINE') ? 'ONLINE_PORTAL' : 'OFFLINE_DESK',
      paymentMode: p.paymentMode, paymentType: 'COMMUNITY_JOIN',
      title: `${b.communityTitle || 'Community Game'} - ${p.playerName}`, date: todayOffset(0), amount: fee
    });
    saveDb(db);
    return { booking: b, participant: p };
  }

  // --- BOOKINGS CRUD ---
  if (path === '/bookings' && method === 'GET') {
    const date = params.get('date');
    const res = date ? db.bookings.filter((b: any) => b.bookingDate === date) : db.bookings;
    return [...res].sort((a: any, b: any) => (b.bookingDate + b.startHour).localeCompare(a.bookingDate + a.startHour));
  }
  if (path === '/bookings' && method === 'POST') {
    const turf = db.turfs.find((t: any) => t.id === Number(body.turfId)) || db.turfs[0];
    const date = body.bookingDate;
    const startHour = Number(body.startHour);
    const duration = Math.max(1, Number(body.durationHours || 1));
    if (startHour < turf.openHour || startHour + duration > turf.closeHour) {
      throw new Error('Requested hours are outside turf operating hours');
    }
    const conflict = db.bookings.find((b: any) =>
      b.turf.id === turf.id && b.bookingDate === date && b.status !== 'CANCELLED' &&
      startHour < (b.startHour + b.durationHours) && (startHour + duration) > b.startHour
    );
    if (conflict) {
      throw new Error(`Slot conflict: ${turf.name} is already booked at ${formatHour(conflict.startHour)} on ${date}`);
    }
    const phone = String(body.customerPhone || '').trim();
    if (!phone) throw new Error('Customer phone is required');
    let customer = db.customers.find((c: any) => c.phone === phone);
    if (!customer) {
      customer = { id: ++db.nextId, name: body.customerName || `Customer ${phone}`, phone, vipDiscountPercent: 0, specialNotes: '' };
      db.customers.push(customer);
    } else if (body.customerName) {
      customer.name = body.customerName;
    }

    let gross = 0;
    for (let i = 0; i < duration; i++) gross += getHourRate(turf, date, startHour + i);
    let discount = customer.vipDiscountPercent > 0 ? gross * (customer.vipDiscountPercent / 100) : 0;
    const promoCode = (body.promoCode || '').trim().toUpperCase();
    if (promoCode) {
      const offer = db.promos.find((p: any) => p.code.toUpperCase() === promoCode && p.active);
      if (!offer) throw new Error(`Invalid or inactive promo code: ${promoCode}`);
      if (duration < offer.minHours) throw new Error(`Promo requires at least ${offer.minHours} hour(s)`);
      if (offer.discountPercent > 0) discount += gross * (offer.discountPercent / 100);
      if (offer.flatDiscount > 0) discount += offer.flatDiscount;
    }
    discount = Math.min(gross, round2(discount));
    const net = round2(gross - discount);
    const bookingType = body.bookingType || 'STANDARD';
    const booking: any = {
      id: ++db.nextId, turf, customer, bookingDate: date, startHour, durationHours: duration,
      bookingType, bookingChannel: body.bookingChannel || 'OFFLINE_DESK', paymentMode: body.paymentMode || 'CASH',
      status: 'CONFIRMED', grossAmount: gross, discountAmount: discount, netAmount: net, paidAmount: net,
      promoCode: promoCode || null, notes: body.notes || ''
    };
    if (bookingType === 'COMMUNITY_GAME') {
      booking.maxPlayers = Number(body.maxPlayers || 14);
      booking.joinedPlayers = 1;
      booking.perPlayerFee = round2(net / booking.maxPlayers);
      booking.communityTitle = body.communityTitle || `${turf.name} Community Match`;
      db.participants[booking.id] = [{ id: ++db.nextId, bookingId: booking.id, playerName: `${customer.name} (Host)`, playerPhone: phone, paidAmount: booking.perPlayerFee, paymentMode: booking.paymentMode }];
    }
    db.bookings.unshift(booking);
    addSettlement(db, {
      bookingId: booking.id, channel: booking.bookingChannel, paymentMode: booking.paymentMode,
      paymentType: 'TURF_BOOKING', title: `${turf.name} (${date} ${formatHour(startHour)}) - ${customer.name}`,
      date, amount: booking.paidAmount
    });
    saveDb(db);
    return booking;
  }

  const reschMatch = path.match(/^\/bookings\/(\d+)\/reschedule$/);
  if (reschMatch && method === 'PUT') {
    const id = Number(reschMatch[1]);
    const b = db.bookings.find((x: any) => x.id === id);
    if (!b) throw new Error('Booking not found');
    const newDate = body.bookingDate || b.bookingDate;
    const newStart = Number(body.startHour ?? b.startHour);
    const newDur = Number(body.durationHours ?? b.durationHours);
    const conflict = db.bookings.find((x: any) =>
      x.id !== id && x.turf.id === b.turf.id && x.bookingDate === newDate && x.status !== 'CANCELLED' &&
      newStart < (x.startHour + x.durationHours) && (newStart + newDur) > x.startHour
    );
    if (conflict) throw new Error('New slot conflicts with an existing booking');
    b.bookingDate = newDate;
    b.startHour = newStart;
    b.durationHours = newDur;
    saveDb(db);
    return b;
  }

  const statusMatch = path.match(/^\/bookings\/(\d+)\/status$/);
  if (statusMatch && method === 'PATCH') {
    const b = db.bookings.find((x: any) => x.id === Number(statusMatch[1]));
    if (!b) throw new Error('Booking not found');
    b.status = String(body.status || 'CONFIRMED').toUpperCase();
    saveDb(db);
    return b;
  }

  // --- CUSTOMERS & PROMOS ---
  if (path === '/customers' && method === 'GET') {
    const q = (params.get('q') || '').toLowerCase();
    return q ? db.customers.filter((c: any) => c.name.toLowerCase().includes(q) || c.phone.includes(q)) : db.customers;
  }
  const custMatch = path.match(/^\/customers\/(\d+)$/);
  if (custMatch && method === 'PUT') {
    const id = Number(custMatch[1]);
    const idx = db.customers.findIndex((c: any) => c.id === id);
    if (idx !== -1) {
      db.customers[idx] = { ...db.customers[idx], ...body, id };
      saveDb(db);
      return db.customers[idx];
    }
  }
  const custHistMatch = path.match(/^\/customers\/(\d+)\/history$/);
  if (custHistMatch && method === 'GET') {
    const cid = Number(custHistMatch[1]);
    return db.bookings.filter((b: any) => b.customer.id === cid);
  }
  if (path === '/promos' && method === 'GET') return db.promos;
  if (path === '/promos' && method === 'POST') {
    const p = { ...body, id: ++db.nextId, code: String(body.code || '').toUpperCase(), active: true };
    db.promos.push(p);
    saveDb(db);
    return p;
  }
  const promoToggle = path.match(/^\/promos\/(\d+)\/toggle$/);
  if (promoToggle && method === 'PATCH') {
    const p = db.promos.find((x: any) => x.id === Number(promoToggle[1]));
    if (p) { p.active = !p.active; saveDb(db); }
    return p;
  }

  // --- SETTLEMENTS ---
  if (path === '/settlements' && method === 'GET') return db.settlements;
  if (path === '/settlements/summary' && method === 'GET') {
    let totalOnlineGross = 0, totalFeesDeducted = 0, totalNetReceivable = 0, pendingSettlementAmount = 0, actualBankCredited = 0, totalOfflineCollected = 0, turfTownGross = 0, directOnlineGross = 0, pendingSettlementCount = 0;
    for (const s of db.settlements) {
      if (s.settlementStatus === 'OFFLINE_COLLECTED') {
        totalOfflineCollected += s.grossAmount;
      } else {
        totalOnlineGross += s.grossAmount;
        totalFeesDeducted += s.feeAmount;
        totalNetReceivable += s.netReceivable;
        if (s.source === 'TURF_TOWN') turfTownGross += s.grossAmount; else directOnlineGross += s.grossAmount;
        if (s.settlementStatus === 'SETTLED') actualBankCredited += s.netReceivable;
        else { pendingSettlementAmount += s.netReceivable; pendingSettlementCount++; }
      }
    }
    return {
      totalOnlineGross: round2(totalOnlineGross), totalFeesDeducted: round2(totalFeesDeducted),
      totalNetReceivable: round2(totalNetReceivable), pendingSettlementAmount: round2(pendingSettlementAmount),
      pendingSettlementCount, actualBankCredited: round2(actualBankCredited),
      totalOfflineCollected: round2(totalOfflineCollected), turfTownGross: round2(turfTownGross), directOnlineGross: round2(directOnlineGross)
    };
  }
  const recMatch = path.match(/^\/settlements\/(\d+)\/reconcile$/);
  if (recMatch && method === 'POST') {
    const s = db.settlements.find((x: any) => x.id === Number(recMatch[1]));
    if (s) {
      s.settlementStatus = 'SETTLED';
      s.actualCreditDate = body?.actualCreditDate || todayOffset(0);
      s.bankUtr = body?.bankUtr || 'UTR' + String(Date.now()).slice(-8);
      saveDb(db);
    }
    return s;
  }
  if (path === '/settlements/simulate-payout' && method === 'POST') {
    const today = todayOffset(0);
    const batchUtr = 'UTR' + Math.floor(10000000 + Math.random() * 89999999);
    let settledCount = 0, settledAmount = 0;
    for (const s of db.settlements) {
      if ((s.settlementStatus === 'PENDING' || s.settlementStatus === 'EXPECTED_TODAY') && s.expectedCreditDate <= today) {
        s.settlementStatus = 'SETTLED';
        s.actualCreditDate = today;
        s.bankUtr = batchUtr;
        settledCount++;
        settledAmount += s.netReceivable;
      }
    }
    saveDb(db);
    return { settledCount, settledAmount: round2(settledAmount), batchUtr, creditDate: today };
  }
  if (path === '/settlements/webhook/simulate' && method === 'POST') {
    const rec = addSettlement(db, {
      channel: body?.source || 'TURF_TOWN', paymentMode: 'ONLINE_UPI', paymentType: 'TURF_BOOKING',
      title: body?.referenceTitle || 'Simulated Webhook Booking', date: todayOffset(0), amount: Number(body?.amount || 1400)
    });
    saveDb(db);
    return rec;
  }

  // --- ACADEMY ---
  if (path === '/academy/coaches' && method === 'GET') return db.coaches;
  if (path === '/academy/coaches' && method === 'POST') {
    const c = { ...body, id: ++db.nextId, active: true };
    db.coaches.push(c); saveDb(db); return c;
  }
  if (path === '/academy/batches' && method === 'GET') return db.batches;
  if (path === '/academy/batches' && method === 'POST') {
    const coach = db.coaches.find((c: any) => c.id === Number(body.coachId)) || db.coaches[0];
    const b = { ...body, id: ++db.nextId, coach, active: true };
    db.batches.push(b); saveDb(db); return b;
  }
  if (path === '/academy/students' && method === 'GET') {
    const bid = params.get('batchId');
    return bid ? db.students.filter((s: any) => s.batch?.id === Number(bid)) : db.students;
  }
  if (path === '/academy/students' && method === 'POST') {
    const batch = db.batches.find((b: any) => b.id === Number(body.batchId)) || db.batches[0];
    const s = { ...body, id: ++db.nextId, batch, active: true };
    db.students.push(s); saveDb(db); return s;
  }
  if (path === '/academy/attendance' && method === 'GET') {
    const date = params.get('date');
    const personType = (params.get('personType') || 'STUDENT').toUpperCase();
    const bid = params.get('batchId');
    return db.attendance.filter((a: any) => a.attendanceDate === date && a.personType === personType && (!bid || a.batchId === Number(bid)));
  }
  if (path === '/academy/attendance/students' && method === 'POST') {
    for (const e of body.entries || []) {
      const existing = db.attendance.find((a: any) => a.attendanceDate === body.date && a.personType === 'STUDENT' && a.studentId === e.studentId);
      if (existing) existing.status = e.status;
      else db.attendance.push({ id: ++db.nextId, attendanceDate: body.date, personType: 'STUDENT', studentId: e.studentId, batchId: body.batchId, status: e.status });
    }
    saveDb(db); return { status: 'Attendance saved' };
  }
  if (path === '/academy/attendance/coaches' && method === 'POST') {
    for (const e of body.entries || []) {
      const existing = db.attendance.find((a: any) => a.attendanceDate === body.date && a.personType === 'COACH' && a.coachId === e.coachId);
      if (existing) existing.status = e.status;
      else db.attendance.push({ id: ++db.nextId, attendanceDate: body.date, personType: 'COACH', coachId: e.coachId, status: e.status });
    }
    saveDb(db); return { status: 'Coach attendance saved' };
  }
  if (path === '/academy/attendance/report' && method === 'GET') {
    const studentReport = db.students.map((s: any) => {
      const recs = db.attendance.filter((a: any) => a.personType === 'STUDENT' && a.studentId === s.id);
      const present = recs.filter((r: any) => r.status === 'PRESENT' || r.status === 'LATE').length;
      const absent = recs.filter((r: any) => r.status === 'ABSENT').length;
      return { studentId: s.id, name: s.name, sport: s.sport, batchName: s.batch?.name || 'Unassigned', present, absent, attendancePercent: recs.length ? round2((present * 100) / recs.length) : 0 };
    });
    const coachReport = db.coaches.map((c: any) => {
      const recs = db.attendance.filter((a: any) => a.personType === 'COACH' && a.coachId === c.id);
      const present = recs.filter((r: any) => r.status === 'PRESENT' || r.status === 'LATE').length;
      const absent = recs.filter((r: any) => r.status === 'ABSENT').length;
      return { coachId: c.id, name: c.name, sport: c.sport, present, absent, attendancePercent: recs.length ? round2((present * 100) / recs.length) : 0 };
    });
    return { studentReport, coachReport };
  }
  if (path === '/academy/invoices' && method === 'GET') return db.invoices;
  if (path === '/academy/invoices' && method === 'POST') {
    const student = db.students.find((s: any) => s.id === Number(body.studentId)) || db.students[0];
    const batch = student.batch;
    const planType = (body.planType || 'MONTHLY').toUpperCase();
    const amount = planType === 'QUARTERLY' ? (batch?.quarterlyFee || 6000) : (batch?.monthlyFee || 2200);
    const inv = {
      id: ++db.nextId, receiptNumber: 'REC-' + Math.floor(2000 + Math.random() * 7999),
      student, batch, planType, billingPeriod: body.billingPeriod || 'Current Month',
      dueDate: body.dueDate || todayOffset(5), amount, paidAmount: 0,
      status: 'PENDING', paymentMode: null, paidDate: null, reminderCount: 0
    };
    db.invoices.unshift(inv); saveDb(db); return inv;
  }
  const payInvMatch = path.match(/^\/academy\/invoices\/(\d+)\/pay$/);
  if (payInvMatch && method === 'POST') {
    const inv = db.invoices.find((i: any) => i.id === Number(payInvMatch[1]));
    if (!inv) throw new Error('Invoice not found');
    const amt = Number(body.amount || 0);
    const mode = body.paymentMode || 'OFFLINE_UPI';
    inv.paidAmount = Math.min(inv.amount, inv.paidAmount + amt);
    inv.paymentMode = mode;
    inv.paidDate = todayOffset(0);
    inv.status = inv.paidAmount >= inv.amount ? 'PAID' : 'PARTIAL';
    addSettlement(db, {
      academyFeeId: inv.id, channel: mode.startsWith('ONLINE') ? 'ONLINE_PORTAL' : 'OFFLINE_DESK',
      paymentMode: mode, paymentType: 'ACADEMY_FEE',
      title: `${inv.student.sport} Fee (${inv.billingPeriod}) - ${inv.student.name}`, date: todayOffset(0), amount: amt
    });
    saveDb(db); return inv;
  }
  if (path === '/academy/invoices/reminders/send' && method === 'POST') {
    const targets = body?.invoiceId
      ? db.invoices.filter((i: any) => i.id === Number(body.invoiceId))
      : db.invoices.filter((i: any) => i.status !== 'PAID');
    const dispatched = [];
    for (const inv of targets) {
      const bal = Math.max(0, inv.amount - inv.paidAmount);
      if (bal <= 0) continue;
      const log = {
        id: ++db.nextId, invoiceId: inv.id, studentName: inv.student.name,
        phone: inv.student.parentPhone || inv.student.phone, channel: body?.channel || 'WHATSAPP',
        mode: 'SIMULATED',
        message: `Hi ${inv.student.parentName || inv.student.name}, reminder from ArenaPro Academy: ${inv.student.sport} fee (${inv.billingPeriod}) of ₹${bal} is pending (Due: ${inv.dueDate}). Ref: ${inv.receiptNumber}.`,
        status: 'SENT_SIMULATED', sentAt: new Date().toISOString()
      };
      db.reminders.unshift(log);
      inv.reminderCount = (inv.reminderCount || 0) + 1;
      dispatched.push(log);
    }
    saveDb(db);
    return dispatched;
  }
  if (path === '/academy/reminders' && method === 'GET') return db.reminders;

  // --- ACCOUNTING & EXPENSES ---
  if (path === '/accounting/summary' && method === 'GET') {
    const start = params.get('startDate') || (todayOffset(0).slice(0, 8) + '01');
    const end = params.get('endDate') || todayOffset(0);
    const activeBookings = db.bookings.filter((b: any) => b.status !== 'CANCELLED' && b.bookingDate >= start && b.bookingDate <= end);
    let turfOnline = 0, turfOffline = 0;
    for (const b of activeBookings) {
      const isOn = b.bookingChannel === 'ONLINE_PORTAL' || b.bookingChannel === 'TURF_TOWN' || (b.paymentMode || '').startsWith('ONLINE');
      if (isOn) turfOnline += b.paidAmount; else turfOffline += b.paidAmount;
    }
    let cricketFees = 0, footballFees = 0, acOnline = 0, acOffline = 0, pendingAcademyFees = 0;
    for (const inv of db.invoices) {
      if (inv.status !== 'PAID') pendingAcademyFees += Math.max(0, inv.amount - inv.paidAmount);
      if (inv.paidDate && inv.paidDate >= start && inv.paidDate <= end) {
        if (inv.student.sport === 'FOOTBALL') footballFees += inv.paidAmount; else cricketFees += inv.paidAmount;
        if ((inv.paymentMode || '').startsWith('ONLINE')) acOnline += inv.paidAmount; else acOffline += inv.paidAmount;
      }
    }
    const expList = db.expenses.filter((e: any) => e.expenseDate >= start && e.expenseDate <= end);
    const expensesByCategory: Record<string, number> = {};
    let totalExpenses = 0;
    for (const e of expList) {
      totalExpenses += e.amount;
      expensesByCategory[e.category] = (expensesByCategory[e.category] || 0) + e.amount;
    }
    const pendingBankSettlements = db.settlements
      .filter((s: any) => s.settlementStatus === 'PENDING' || s.settlementStatus === 'EXPECTED_TODAY')
      .reduce((s: number, x: any) => s + x.netReceivable, 0);
    const gatewayFeesDeducted = db.settlements
      .filter((s: any) => s.collectionDate >= start && s.collectionDate <= end)
      .reduce((s: number, x: any) => s + x.feeAmount, 0);

    const dailyMap: Record<string, { income: number; expense: number }> = {};
    for (let i = -6; i <= 0; i++) dailyMap[todayOffset(i)] = { income: 0, expense: 0 };
    for (const b of activeBookings) {
      dailyMap[b.bookingDate] = dailyMap[b.bookingDate] || { income: 0, expense: 0 };
      dailyMap[b.bookingDate].income += b.paidAmount;
    }
    for (const inv of db.invoices) {
      if (inv.paidDate) {
        dailyMap[inv.paidDate] = dailyMap[inv.paidDate] || { income: 0, expense: 0 };
        dailyMap[inv.paidDate].income += inv.paidAmount;
      }
    }
    for (const e of expList) {
      dailyMap[e.expenseDate] = dailyMap[e.expenseDate] || { income: 0, expense: 0 };
      dailyMap[e.expenseDate].expense += e.amount;
    }
    const dailyTrend = Object.keys(dailyMap).sort().map(d => ({ date: d, income: round2(dailyMap[d].income), expense: round2(dailyMap[d].expense) }));
    const totalIncome = turfOnline + turfOffline + cricketFees + footballFees;
    return {
      startDate: start, endDate: end, totalIncome: round2(totalIncome), totalExpenses: round2(totalExpenses),
      gatewayFeesDeducted: round2(gatewayFeesDeducted), netProfit: round2(totalIncome - totalExpenses - gatewayFeesDeducted),
      turfRevenue: round2(turfOnline + turfOffline), turfOnline: round2(turfOnline), turfOffline: round2(turfOffline),
      academyRevenue: round2(cricketFees + footballFees), cricketFeesCollected: round2(cricketFees), footballFeesCollected: round2(footballFees),
      onlineIncomeTotal: round2(turfOnline + acOnline), offlineIncomeTotal: round2(turfOffline + acOffline),
      pendingAcademyFees: round2(pendingAcademyFees), pendingBankSettlements: round2(pendingBankSettlements),
      expensesByCategory, dailyTrend,
      monthlyCoachPayrollEstimate: db.coaches.filter((c: any) => c.active).reduce((s: number, c: any) => s + Number(c.monthlySalary || 0), 0)
    };
  }
  if (path === '/expenses' && method === 'GET') return db.expenses;
  if (path === '/expenses' && method === 'POST') {
    const e = { ...body, id: ++db.nextId };
    db.expenses.unshift(e); saveDb(db); return e;
  }
  const expDel = path.match(/^\/expenses\/(\d+)$/);
  if (expDel && method === 'DELETE') {
    db.expenses = db.expenses.filter((e: any) => e.id !== Number(expDel[1]));
    saveDb(db); return { status: 'Deleted' };
  }
  if (path === '/expenses/payroll/coaches' && method === 'POST') {
    const saved = [];
    const today = todayOffset(0);
    for (const c of db.coaches) {
      if (c.active && c.monthlySalary > 0) {
        const e = { id: ++db.nextId, expenseDate: today, category: 'COACH_SALARY', title: `Coach Salary - ${c.name}`, amount: c.monthlySalary, paymentMode: 'BANK_TRANSFER', vendorOrPerson: c.name };
        db.expenses.unshift(e);
        saved.push(e);
      }
    }
    saveDb(db); return saved;
  }

  return {};
}

export const demoBackendInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.includes('/api/')) {
    return next(req);
  }

  const host = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  const isRemoteHost = host !== 'localhost' && host !== '127.0.0.1';

  const serveDemo = () => {
    try {
      const data = handleDemoRequest(req.method, req.url, req.body);
      return of(new HttpResponse({ status: 200, body: data }));
    } catch (err: any) {
      return throwError(() => new HttpErrorResponse({
        status: 400,
        error: { message: err?.message || 'Demo validation error' }
      }));
    }
  };

  // On Vercel (or any deployed host), serve directly from browser demo DB with zero network errors
  if (isRemoteHost) {
    return serveDemo();
  }

  // On localhost, try the real Spring Boot server first; if offline, fall back seamlessly to Demo DB
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 0) {
        return serveDemo();
      }
      return throwError(() => err);
    })
  );
};
