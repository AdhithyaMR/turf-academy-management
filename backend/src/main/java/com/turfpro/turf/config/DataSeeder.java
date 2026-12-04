package com.turfpro.turf.config;

import com.turfpro.turf.model.*;
import com.turfpro.turf.repository.*;
import com.turfpro.turf.service.SettlementService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final TurfRepository turfRepository;
    private final CustomerRepository customerRepository;
    private final PromoOfferRepository promoOfferRepository;
    private final BookingRepository bookingRepository;
    private final CommunityParticipantRepository participantRepository;
    private final PaymentSettlementRepository settlementRepository;
    private final CoachRepository coachRepository;
    private final AcademyBatchRepository batchRepository;
    private final StudentRepository studentRepository;
    private final AttendanceRecordRepository attendanceRepository;
    private final AcademyFeeInvoiceRepository invoiceRepository;
    private final ExpenseRepository expenseRepository;
    private final SettlementService settlementService;

    public DataSeeder(
            TurfRepository turfRepository,
            CustomerRepository customerRepository,
            PromoOfferRepository promoOfferRepository,
            BookingRepository bookingRepository,
            CommunityParticipantRepository participantRepository,
            PaymentSettlementRepository settlementRepository,
            CoachRepository coachRepository,
            AcademyBatchRepository batchRepository,
            StudentRepository studentRepository,
            AttendanceRecordRepository attendanceRepository,
            AcademyFeeInvoiceRepository invoiceRepository,
            ExpenseRepository expenseRepository,
            SettlementService settlementService
    ) {
        this.turfRepository = turfRepository;
        this.customerRepository = customerRepository;
        this.promoOfferRepository = promoOfferRepository;
        this.bookingRepository = bookingRepository;
        this.participantRepository = participantRepository;
        this.settlementRepository = settlementRepository;
        this.coachRepository = coachRepository;
        this.batchRepository = batchRepository;
        this.studentRepository = studentRepository;
        this.attendanceRepository = attendanceRepository;
        this.invoiceRepository = invoiceRepository;
        this.expenseRepository = expenseRepository;
        this.settlementService = settlementService;
    }

    @Override
    public void run(String... args) {
        if (turfRepository.count() > 0) {
            return;
        }

        LocalDate today = LocalDate.now();

        // 1. Turfs
        Turf t1 = new Turf();
        t1.setName("Arena A - 7v7 Football / Box Cricket");
        t1.setSportTypes("Football & Box Cricket");
        t1.setSurfaceType("FIFA Pro 50mm Artificial Turf");
        t1.setOpenHour(6);
        t1.setCloseHour(23);
        t1.setWeekdayHourlyRate(1200);
        t1.setPeakHourlyRate(1600);
        t1.setPeakStartHour(17);
        t1.setPeakEndHour(22);
        t1.setWeekendHourlyRate(1800);
        t1 = turfRepository.save(t1);

        Turf t2 = new Turf();
        t2.setName("Arena B - 5v5 Futsal Court");
        t2.setSportTypes("Futsal & 5v5 Football");
        t2.setSurfaceType("Shock-Pad Pro Grass");
        t2.setOpenHour(6);
        t2.setCloseHour(23);
        t2.setWeekdayHourlyRate(900);
        t2.setPeakHourlyRate(1300);
        t2.setPeakStartHour(17);
        t2.setPeakEndHour(22);
        t2.setWeekendHourlyRate(1500);
        t2 = turfRepository.save(t2);

        Turf t3 = new Turf();
        t3.setName("Cricket Nets - Dual Bowling Lanes");
        t3.setSportTypes("Cricket Practice Nets");
        t3.setSurfaceType("AstroTurf Pitch Matting");
        t3.setOpenHour(6);
        t3.setCloseHour(22);
        t3.setWeekdayHourlyRate(600);
        t3.setPeakHourlyRate(850);
        t3.setPeakStartHour(17);
        t3.setPeakEndHour(21);
        t3.setWeekendHourlyRate(950);
        t3 = turfRepository.save(t3);

        // 2. Customers
        Customer c1 = new Customer();
        c1.setName("Arjun Mehta");
        c1.setPhone("9876543210");
        c1.setEmail("arjun@example.com");
        c1.setVipDiscountPercent(10);
        c1.setSpecialNotes("Weekend regular captain - 10% VIP rate");
        c1 = customerRepository.save(c1);

        Customer c2 = new Customer();
        c2.setName("Rahul Sharma");
        c2.setPhone("9845012345");
        c2.setEmail("rahul.fc@example.com");
        c2.setSpecialNotes("Corporate Friday team");
        c2 = customerRepository.save(c2);

        Customer c3 = new Customer();
        c3.setName("Karthik Nair");
        c3.setPhone("9900112233");
        c3.setVipDiscountPercent(5);
        c3.setSpecialNotes("Community match organizer");
        c3 = customerRepository.save(c3);

        // 3. Promos
        PromoOffer p1 = new PromoOffer();
        p1.setCode("TURF10");
        p1.setTitle("10% Off Morning & Weekday Slots");
        p1.setDiscountPercent(10);
        p1.setMinHours(1);
        p1.setValidUntil(today.plusMonths(3));
        promoOfferRepository.save(p1);

        PromoOffer p2 = new PromoOffer();
        p2.setCode("GROUP200");
        p2.setTitle("₹200 Off on 2+ Hour Group Bookings");
        p2.setFlatDiscount(200);
        p2.setMinHours(2);
        p2.setValidUntil(today.plusMonths(3));
        promoOfferRepository.save(p2);

        // 4. Bookings (Yesterday settled, Today pending, Community game)
        Booking b1 = new Booking();
        b1.setTurf(t1);
        b1.setCustomer(c1);
        b1.setBookingDate(today.minusDays(2));
        b1.setStartHour(19);
        b1.setDurationHours(2);
        b1.setBookingType("GROUP");
        b1.setBookingChannel("TURF_TOWN");
        b1.setPaymentMode("ONLINE_UPI");
        b1.setStatus("COMPLETED");
        b1.setGrossAmount(3200);
        b1.setDiscountAmount(320);
        b1.setNetAmount(2880);
        b1.setPaidAmount(2880);
        b1.setNotes("Turf Town booking - settled");
        b1 = bookingRepository.save(b1);

        PaymentSettlement ps1 = settlementService.recordCollection(
                b1.getId(), null, "TURF_TOWN", "ONLINE_UPI", "TURF_BOOKING",
                t1.getName() + " - " + c1.getName(), today.minusDays(2), 2880, "Turf Town Match"
        );
        if (ps1 != null) {
            ps1.setSettlementStatus("SETTLED");
            ps1.setActualCreditDate(today.minusDays(1));
            ps1.setBankUtr("UTR40928174");
            settlementRepository.save(ps1);
        }

        Booking b2 = new Booking();
        b2.setTurf(t1);
        b2.setCustomer(c2);
        b2.setBookingDate(today);
        b2.setStartHour(18);
        b2.setDurationHours(1);
        b2.setBookingType("STANDARD");
        b2.setBookingChannel("ONLINE_PORTAL");
        b2.setPaymentMode("ONLINE_CARD");
        b2.setStatus("CONFIRMED");
        b2.setGrossAmount(1600);
        b2.setDiscountAmount(0);
        b2.setNetAmount(1600);
        b2.setPaidAmount(1600);
        b2 = bookingRepository.save(b2);
        settlementService.recordCollection(
                b2.getId(), null, "ONLINE_PORTAL", "ONLINE_CARD", "TURF_BOOKING",
                t1.getName() + " - " + c2.getName(), today, 1600, "Direct Portal Booking"
        );

        Booking b3 = new Booking();
        b3.setTurf(t2);
        b3.setCustomer(c1);
        b3.setBookingDate(today);
        b3.setStartHour(20);
        b3.setDurationHours(1);
        b3.setBookingType("STANDARD");
        b3.setBookingChannel("OFFLINE_DESK");
        b3.setPaymentMode("CASH");
        b3.setStatus("CONFIRMED");
        b3.setGrossAmount(1300);
        b3.setDiscountAmount(130);
        b3.setNetAmount(1170);
        b3.setPaidAmount(1170);
        b3 = bookingRepository.save(b3);
        settlementService.recordCollection(
                b3.getId(), null, "OFFLINE_DESK", "CASH", "TURF_BOOKING",
                t2.getName() + " - " + c1.getName(), today, 1170, "Walk-in Cash"
        );

        // Yesterday Turf Town pending (expected today!)
        Booking b4 = new Booking();
        b4.setTurf(t2);
        b4.setCustomer(c3);
        b4.setBookingDate(today.minusDays(1));
        b4.setStartHour(18);
        b4.setDurationHours(2);
        b4.setBookingType("PACKAGE");
        b4.setBookingChannel("TURF_TOWN");
        b4.setPaymentMode("ONLINE_UPI");
        b4.setStatus("COMPLETED");
        b4.setGrossAmount(2600);
        b4.setDiscountAmount(200);
        b4.setNetAmount(2400);
        b4.setPaidAmount(2400);
        b4 = bookingRepository.save(b4);
        settlementService.recordCollection(
                b4.getId(), null, "TURF_TOWN", "ONLINE_UPI", "TURF_BOOKING",
                t2.getName() + " - " + c3.getName(), today.minusDays(1), 2400, "24h Payout Due Today"
        );

        // Community Game
        Booking cg = new Booking();
        cg.setTurf(t1);
        cg.setCustomer(c3);
        cg.setBookingDate(today.plusDays(1));
        cg.setStartHour(19);
        cg.setDurationHours(1);
        cg.setBookingType("COMMUNITY_GAME");
        cg.setBookingChannel("ONLINE_PORTAL");
        cg.setPaymentMode("ONLINE_UPI");
        cg.setStatus("CONFIRMED");
        cg.setGrossAmount(1600);
        cg.setDiscountAmount(0);
        cg.setNetAmount(1600);
        cg.setPaidAmount(600);
        cg.setMaxPlayers(14);
        cg.setJoinedPlayers(3);
        cg.setPerPlayerFee(200.0);
        cg.setCommunityTitle("Friday Night 7v7 Open Pickup");
        cg = bookingRepository.save(cg);

        for (String[] p : List.of(
                new String[]{"Karthik Nair (Host)", "9900112233"},
                new String[]{"Vikram Rao", "9811223344"},
                new String[]{"Siddharth Verma", "9822334455"}
        )) {
            CommunityParticipant cp = new CommunityParticipant();
            cp.setBookingId(cg.getId());
            cp.setPlayerName(p[0]);
            cp.setPlayerPhone(p[1]);
            cp.setPaidAmount(200);
            cp.setPaymentMode("ONLINE_UPI");
            participantRepository.save(cp);
        }

        // 5. Academy Coaches & Batches
        Coach coach1 = new Coach();
        coach1.setName("Coach Suresh Raina-Deshmukh");
        coach1.setPhone("9880011223");
        coach1.setEmail("suresh.cricket@arenapro.in");
        coach1.setSport("CRICKET");
        coach1.setSpecialization("Batting & Pace Bowling (BCCI Level-1)");
        coach1.setMonthlySalary(28000);
        coach1 = coachRepository.save(coach1);

        Coach coach2 = new Coach();
        coach2.setName("Coach Marcus D'Souza");
        coach2.setPhone("9880044556");
        coach2.setEmail("marcus.football@arenapro.in");
        coach2.setSport("FOOTBALL");
        coach2.setSpecialization("AIFF D-License Youth Tactical");
        coach2.setMonthlySalary(25000);
        coach2 = coachRepository.save(coach2);

        AcademyBatch batch1 = new AcademyBatch();
        batch1.setName("U-14 Cricket Morning Stars");
        batch1.setSport("CRICKET");
        batch1.setCoach(coach1);
        batch1.setScheduleDays("Mon, Wed, Fri, Sat");
        batch1.setTimeSlot("06:30 AM - 08:00 AM");
        batch1.setMonthlyFee(2500);
        batch1.setQuarterlyFee(6900);
        batch1.setMaxStudents(20);
        batch1 = batchRepository.save(batch1);

        AcademyBatch batch2 = new AcademyBatch();
        batch2.setName("U-16 Football Evening Elite");
        batch2.setSport("FOOTBALL");
        batch2.setCoach(coach2);
        batch2.setScheduleDays("Tue, Thu, Sat, Sun");
        batch2.setTimeSlot("04:30 PM - 06:00 PM");
        batch2.setMonthlyFee(2200);
        batch2.setQuarterlyFee(6000);
        batch2.setMaxStudents(22);
        batch2 = batchRepository.save(batch2);

        // 6. Students
        Student s1 = new Student();
        s1.setName("Aarav Kulkarni");
        s1.setAge(13);
        s1.setPhone("9740011122");
        s1.setParentName("Prakash Kulkarni");
        s1.setParentPhone("9740011100");
        s1.setSport("CRICKET");
        s1.setBatch(batch1);
        s1.setSkillLevel("INTERMEDIATE");
        s1 = studentRepository.save(s1);

        Student s2 = new Student();
        s2.setName("Rohan Iyer");
        s2.setAge(12);
        s2.setPhone("9740022233");
        s2.setParentName("Meera Iyer");
        s2.setParentPhone("9740022200");
        s2.setSport("CRICKET");
        s2.setBatch(batch1);
        s2.setSkillLevel("BEGINNER");
        s2 = studentRepository.save(s2);

        Student s3 = new Student();
        s3.setName("Kabir Khan");
        s3.setAge(15);
        s3.setPhone("9740033344");
        s3.setParentName("Imran Khan");
        s3.setParentPhone("9740033300");
        s3.setSport("FOOTBALL");
        s3.setBatch(batch2);
        s3.setSkillLevel("ADVANCED");
        s3 = studentRepository.save(s3);

        Student s4 = new Student();
        s4.setName("Devansh Patel");
        s4.setAge(14);
        s4.setPhone("9740044455");
        s4.setParentName("Neha Patel");
        s4.setParentPhone("9740044400");
        s4.setSport("FOOTBALL");
        s4.setBatch(batch2);
        s4.setSkillLevel("INTERMEDIATE");
        s4 = studentRepository.save(s4);

        // 7. Sample Attendance
        for (Student st : List.of(s1, s2, s3, s4)) {
            AttendanceRecord ar = new AttendanceRecord();
            ar.setAttendanceDate(today.minusDays(1));
            ar.setPersonType("STUDENT");
            ar.setStudentId(st.getId());
            ar.setBatchId(st.getBatch().getId());
            ar.setStatus(st.equals(s2) ? "ABSENT" : "PRESENT");
            attendanceRepository.save(ar);
        }
        for (Coach c : List.of(coach1, coach2)) {
            AttendanceRecord ar = new AttendanceRecord();
            ar.setAttendanceDate(today.minusDays(1));
            ar.setPersonType("COACH");
            ar.setCoachId(c.getId());
            ar.setStatus("PRESENT");
            attendanceRepository.save(ar);
        }

        // 8. Fee Invoices
        AcademyFeeInvoice inv1 = new AcademyFeeInvoice();
        inv1.setReceiptNumber("REC-1041");
        inv1.setStudent(s1);
        inv1.setBatch(batch1);
        inv1.setPlanType("MONTHLY");
        inv1.setBillingPeriod("Current Month");
        inv1.setDueDate(today.minusDays(2));
        inv1.setAmount(2500);
        inv1.setPaidAmount(2500);
        inv1.setStatus("PAID");
        inv1.setPaymentMode("ONLINE_UPI");
        inv1.setPaidDate(today.minusDays(2));
        inv1 = invoiceRepository.save(inv1);
        settlementService.recordCollection(
                null, inv1.getId(), "ONLINE_PORTAL", "ONLINE_UPI", "ACADEMY_FEE",
                "Cricket Fee - " + s1.getName(), today.minusDays(2), 2500, "Receipt REC-1041"
        );

        AcademyFeeInvoice inv2 = new AcademyFeeInvoice();
        inv2.setReceiptNumber("REC-1042");
        inv2.setStudent(s2);
        inv2.setBatch(batch1);
        inv2.setPlanType("QUARTERLY");
        inv2.setBillingPeriod("Quarter Q4");
        inv2.setDueDate(today.minusDays(3));
        inv2.setAmount(6900);
        inv2.setPaidAmount(0);
        inv2.setStatus("OVERDUE");
        invoiceRepository.save(inv2);

        AcademyFeeInvoice inv3 = new AcademyFeeInvoice();
        inv3.setReceiptNumber("REC-1043");
        inv3.setStudent(s3);
        inv3.setBatch(batch2);
        inv3.setPlanType("MONTHLY");
        inv3.setBillingPeriod("Current Month");
        inv3.setDueDate(today);
        inv3.setAmount(2200);
        inv3.setPaidAmount(2200);
        inv3.setStatus("PAID");
        inv3.setPaymentMode("OFFLINE_UPI");
        inv3.setPaidDate(today);
        inv3 = invoiceRepository.save(inv3);
        settlementService.recordCollection(
                null, inv3.getId(), "OFFLINE_DESK", "OFFLINE_UPI", "ACADEMY_FEE",
                "Football Fee - " + s3.getName(), today, 2200, "Receipt REC-1043"
        );

        AcademyFeeInvoice inv4 = new AcademyFeeInvoice();
        inv4.setReceiptNumber("REC-1044");
        inv4.setStudent(s4);
        inv4.setBatch(batch2);
        inv4.setPlanType("MONTHLY");
        inv4.setBillingPeriod("Current Month");
        inv4.setDueDate(today.plusDays(4));
        inv4.setAmount(2200);
        inv4.setPaidAmount(0);
        inv4.setStatus("PENDING");
        invoiceRepository.save(inv4);

        // 9. Expenses
        Expense e1 = new Expense();
        e1.setExpenseDate(today.minusDays(2));
        e1.setCategory("ELECTRICITY");
        e1.setTitle("Floodlights & Turf Power Bill");
        e1.setAmount(4200);
        e1.setPaymentMode("OFFLINE_UPI");
        e1.setVendorOrPerson("BESCOM / Electricity Board");
        expenseRepository.save(e1);

        Expense e2 = new Expense();
        e2.setExpenseDate(today.minusDays(1));
        e2.setCategory("MAINTENANCE");
        e2.setTitle("Rubber Crumb Infill & Net Repair");
        e2.setAmount(1850);
        e2.setPaymentMode("CASH");
        e2.setVendorOrPerson("GreenPitch Services");
        expenseRepository.save(e2);
    }
}
