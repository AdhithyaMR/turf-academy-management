package com.turfpro.turf.service;

import com.turfpro.turf.model.*;
import com.turfpro.turf.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AcademyService {

    private final CoachRepository coachRepository;
    private final AcademyBatchRepository batchRepository;
    private final StudentRepository studentRepository;
    private final AttendanceRecordRepository attendanceRepository;
    private final AcademyFeeInvoiceRepository invoiceRepository;
    private final ReminderLogRepository reminderLogRepository;
    private final SettlementService settlementService;

    @Value("${turfpro.reminders.mode:SIMULATION}")
    private String reminderMode;

    public AcademyService(
            CoachRepository coachRepository,
            AcademyBatchRepository batchRepository,
            StudentRepository studentRepository,
            AttendanceRecordRepository attendanceRepository,
            AcademyFeeInvoiceRepository invoiceRepository,
            ReminderLogRepository reminderLogRepository,
            SettlementService settlementService
    ) {
        this.coachRepository = coachRepository;
        this.batchRepository = batchRepository;
        this.studentRepository = studentRepository;
        this.attendanceRepository = attendanceRepository;
        this.invoiceRepository = invoiceRepository;
        this.reminderLogRepository = reminderLogRepository;
        this.settlementService = settlementService;
    }

    @Transactional
    public void markStudentAttendance(LocalDate date, Long batchId, List<Map<String, Object>> entries) {
        for (Map<String, Object> entry : entries) {
            Long studentId = Long.parseLong(String.valueOf(entry.get("studentId")));
            String status = String.valueOf(entry.get("status")).toUpperCase();
            String remarks = entry.get("remarks") != null ? String.valueOf(entry.get("remarks")) : null;

            AttendanceRecord rec = attendanceRepository
                    .findByAttendanceDateAndPersonTypeAndStudentId(date, "STUDENT", studentId)
                    .orElseGet(AttendanceRecord::new);
            rec.setAttendanceDate(date);
            rec.setPersonType("STUDENT");
            rec.setStudentId(studentId);
            rec.setBatchId(batchId);
            rec.setStatus(status);
            rec.setRemarks(remarks);
            attendanceRepository.save(rec);
        }
    }

    @Transactional
    public void markCoachAttendance(LocalDate date, List<Map<String, Object>> entries) {
        for (Map<String, Object> entry : entries) {
            Long coachId = Long.parseLong(String.valueOf(entry.get("coachId")));
            String status = String.valueOf(entry.get("status")).toUpperCase();
            String remarks = entry.get("remarks") != null ? String.valueOf(entry.get("remarks")) : null;

            AttendanceRecord rec = attendanceRepository
                    .findByAttendanceDateAndPersonTypeAndCoachId(date, "COACH", coachId)
                    .orElseGet(AttendanceRecord::new);
            rec.setAttendanceDate(date);
            rec.setPersonType("COACH");
            rec.setCoachId(coachId);
            rec.setStatus(status);
            rec.setRemarks(remarks);
            attendanceRepository.save(rec);
        }
    }

    public Map<String, Object> getAttendanceReport() {
        List<Student> students = studentRepository.findAll();
        List<Coach> coaches = coachRepository.findAll();
        List<AttendanceRecord> studentRecords = attendanceRepository.findByPersonTypeOrderByAttendanceDateDesc("STUDENT");
        List<AttendanceRecord> coachRecords = attendanceRepository.findByPersonTypeOrderByAttendanceDateDesc("COACH");

        List<Map<String, Object>> studentStats = new ArrayList<>();
        for (Student s : students) {
            List<AttendanceRecord> recs = studentRecords.stream()
                    .filter(r -> s.getId().equals(r.getStudentId()))
                    .toList();
            long present = recs.stream().filter(r -> "PRESENT".equals(r.getStatus()) || "LATE".equals(r.getStatus())).count();
            long absent = recs.stream().filter(r -> "ABSENT".equals(r.getStatus())).count();
            long total = recs.size();
            double pct = total > 0 ? Math.round((present * 1000.0 / total)) / 10.0 : 0.0;

            Map<String, Object> m = new LinkedHashMap<>();
            m.put("studentId", s.getId());
            m.put("name", s.getName());
            m.put("sport", s.getSport());
            m.put("batchName", s.getBatch() != null ? s.getBatch().getName() : "Unassigned");
            m.put("present", present);
            m.put("absent", absent);
            m.put("totalSessions", total);
            m.put("attendancePercent", pct);
            studentStats.add(m);
        }

        List<Map<String, Object>> coachStats = new ArrayList<>();
        for (Coach c : coaches) {
            List<AttendanceRecord> recs = coachRecords.stream()
                    .filter(r -> c.getId().equals(r.getCoachId()))
                    .toList();
            long present = recs.stream().filter(r -> "PRESENT".equals(r.getStatus()) || "LATE".equals(r.getStatus())).count();
            long absent = recs.stream().filter(r -> "ABSENT".equals(r.getStatus())).count();
            long total = recs.size();
            double pct = total > 0 ? Math.round((present * 1000.0 / total)) / 10.0 : 0.0;

            Map<String, Object> m = new LinkedHashMap<>();
            m.put("coachId", c.getId());
            m.put("name", c.getName());
            m.put("sport", c.getSport());
            m.put("present", present);
            m.put("absent", absent);
            m.put("totalDays", total);
            m.put("attendancePercent", pct);
            coachStats.add(m);
        }

        return Map.of(
                "studentReport", studentStats,
                "coachReport", coachStats
        );
    }

    @Transactional
    public AcademyFeeInvoice createInvoice(Map<String, Object> req) {
        Long studentId = Long.parseLong(String.valueOf(req.get("studentId")));
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));
        AcademyBatch batch = student.getBatch();
        String planType = req.get("planType") != null ? String.valueOf(req.get("planType")).toUpperCase() : "MONTHLY";
        String period = req.get("billingPeriod") != null ? String.valueOf(req.get("billingPeriod")) : LocalDate.now().getMonth().name() + " " + LocalDate.now().getYear();
        LocalDate dueDate = req.get("dueDate") != null ? LocalDate.parse(String.valueOf(req.get("dueDate"))) : LocalDate.now().plusDays(5);

        double defaultAmount = batch != null
                ? ("QUARTERLY".equals(planType) ? batch.getQuarterlyFee() : batch.getMonthlyFee())
                : 2000.0;
        double amount = req.get("amount") != null ? Double.parseDouble(String.valueOf(req.get("amount"))) : defaultAmount;

        AcademyFeeInvoice inv = new AcademyFeeInvoice();
        inv.setStudent(student);
        inv.setBatch(batch);
        inv.setPlanType(planType);
        inv.setBillingPeriod(period);
        inv.setDueDate(dueDate);
        inv.setAmount(amount);
        inv.setPaidAmount(0.0);
        inv.setStatus(dueDate.isBefore(LocalDate.now()) ? "OVERDUE" : "PENDING");
        inv.setReceiptNumber("REC-" + System.currentTimeMillis() % 1000000L);
        return invoiceRepository.save(inv);
    }

    @Transactional
    public AcademyFeeInvoice recordFeePayment(Long invoiceId, double amountPaid, String paymentMode) {
        AcademyFeeInvoice inv = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found"));
        if (amountPaid <= 0) {
            throw new IllegalArgumentException("Payment amount must be greater than zero");
        }

        double updatedPaid = inv.getPaidAmount() + amountPaid;
        inv.setPaidAmount(Math.min(inv.getAmount(), updatedPaid));
        inv.setPaymentMode(paymentMode);
        inv.setPaidDate(LocalDate.now());
        inv.setStatus(inv.getPaidAmount() >= inv.getAmount() ? "PAID" : "PARTIAL");
        AcademyFeeInvoice saved = invoiceRepository.save(inv);

        String channel = (paymentMode != null && paymentMode.startsWith("ONLINE")) ? "ONLINE_PORTAL" : "OFFLINE_DESK";
        settlementService.recordCollection(
                null,
                saved.getId(),
                channel,
                paymentMode,
                "ACADEMY_FEE",
                saved.getStudent().getSport() + " Fee (" + saved.getBillingPeriod() + ") - " + saved.getStudent().getName(),
                LocalDate.now(),
                amountPaid,
                "Receipt " + saved.getReceiptNumber()
        );

        return saved;
    }

    @Transactional
    public List<ReminderLog> sendAutomatedFeeReminders(String channel, Long singleInvoiceId) {
        String chosenChannel = (channel != null && !channel.isBlank()) ? channel.toUpperCase() : "WHATSAPP";
        List<AcademyFeeInvoice> targets;
        if (singleInvoiceId != null) {
            AcademyFeeInvoice one = invoiceRepository.findById(singleInvoiceId)
                    .orElseThrow(() -> new IllegalArgumentException("Invoice not found"));
            targets = List.of(one);
        } else {
            targets = invoiceRepository.findAllByOrderByDueDateDescIdDesc().stream()
                    .filter(inv -> !"PAID".equals(inv.getStatus()))
                    .toList();
        }

        List<ReminderLog> logs = new ArrayList<>();
        for (AcademyFeeInvoice inv : targets) {
            double balance = Math.max(0, inv.getAmount() - inv.getPaidAmount());
            if (balance <= 0) continue;

            String targetPhone = (inv.getStudent().getParentPhone() != null && !inv.getStudent().getParentPhone().isBlank())
                    ? inv.getStudent().getParentPhone()
                    : inv.getStudent().getPhone();
            String msg = String.format(
                    "Hi %s, friendly reminder from ArenaPro Academy: %s coaching fee (%s) of ₹%.0f is pending (Due: %s). Receipt Ref: %s.",
                    inv.getStudent().getParentName() != null && !inv.getStudent().getParentName().isBlank()
                            ? inv.getStudent().getParentName() : inv.getStudent().getName(),
                    inv.getStudent().getSport(),
                    inv.getBillingPeriod(),
                    balance,
                    inv.getDueDate(),
                    inv.getReceiptNumber()
            );

            ReminderLog log = new ReminderLog();
            log.setInvoiceId(inv.getId());
            log.setStudentName(inv.getStudent().getName());
            log.setPhone(targetPhone);
            log.setChannel(chosenChannel);
            log.setMode("SIMULATION".equalsIgnoreCase(reminderMode) ? "SIMULATED" : "LIVE_HOOK");
            log.setMessage(msg);
            log.setStatus("SENT_SIMULATED");
            log.setSentAt(LocalDateTime.now());
            logs.add(reminderLogRepository.save(log));

            inv.setReminderCount(inv.getReminderCount() + 1);
            inv.setLastRemindedAt(LocalDateTime.now());
            invoiceRepository.save(inv);
        }
        return logs;
    }
}
