package com.turfpro.turf.controller;

import com.turfpro.turf.model.*;
import com.turfpro.turf.repository.*;
import com.turfpro.turf.service.AcademyService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/academy")
public class AcademyController {

    private final CoachRepository coachRepository;
    private final AcademyBatchRepository batchRepository;
    private final StudentRepository studentRepository;
    private final AttendanceRecordRepository attendanceRepository;
    private final AcademyFeeInvoiceRepository invoiceRepository;
    private final ReminderLogRepository reminderLogRepository;
    private final AcademyService academyService;

    public AcademyController(
            CoachRepository coachRepository,
            AcademyBatchRepository batchRepository,
            StudentRepository studentRepository,
            AttendanceRecordRepository attendanceRepository,
            AcademyFeeInvoiceRepository invoiceRepository,
            ReminderLogRepository reminderLogRepository,
            AcademyService academyService
    ) {
        this.coachRepository = coachRepository;
        this.batchRepository = batchRepository;
        this.studentRepository = studentRepository;
        this.attendanceRepository = attendanceRepository;
        this.invoiceRepository = invoiceRepository;
        this.reminderLogRepository = reminderLogRepository;
        this.academyService = academyService;
    }

    // --- Coaches ---
    @GetMapping("/coaches")
    public List<Coach> getCoaches() {
        return coachRepository.findAll();
    }

    @PostMapping("/coaches")
    public Coach createCoach(@Valid @RequestBody Coach coach) {
        return coachRepository.save(coach);
    }

    @PutMapping("/coaches/{id}")
    public Coach updateCoach(@PathVariable Long id, @Valid @RequestBody Coach updated) {
        Coach c = coachRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Coach not found"));
        c.setName(updated.getName());
        c.setPhone(updated.getPhone());
        c.setEmail(updated.getEmail());
        c.setSport(updated.getSport());
        c.setSpecialization(updated.getSpecialization());
        c.setMonthlySalary(updated.getMonthlySalary());
        c.setActive(updated.isActive());
        return coachRepository.save(c);
    }

    // --- Batches ---
    @GetMapping("/batches")
    public List<AcademyBatch> getBatches() {
        return batchRepository.findAll();
    }

    @PostMapping("/batches")
    public AcademyBatch createBatch(@RequestBody Map<String, Object> req) {
        AcademyBatch b = new AcademyBatch();
        applyBatchFields(b, req);
        return batchRepository.save(b);
    }

    @PutMapping("/batches/{id}")
    public AcademyBatch updateBatch(@PathVariable Long id, @RequestBody Map<String, Object> req) {
        AcademyBatch b = batchRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Batch not found"));
        applyBatchFields(b, req);
        return batchRepository.save(b);
    }

    private void applyBatchFields(AcademyBatch b, Map<String, Object> req) {
        b.setName(String.valueOf(req.get("name")));
        b.setSport(String.valueOf(req.getOrDefault("sport", "CRICKET")));
        b.setScheduleDays(String.valueOf(req.getOrDefault("scheduleDays", "Mon, Wed, Fri")));
        b.setTimeSlot(String.valueOf(req.getOrDefault("timeSlot", "06:30 AM - 08:00 AM")));
        b.setMonthlyFee(Double.parseDouble(String.valueOf(req.getOrDefault("monthlyFee", 2000))));
        b.setQuarterlyFee(Double.parseDouble(String.valueOf(req.getOrDefault("quarterlyFee", 5400))));
        b.setMaxStudents(Integer.parseInt(String.valueOf(req.getOrDefault("maxStudents", 20))));
        if (req.get("coachId") != null && !String.valueOf(req.get("coachId")).isBlank()) {
            Long coachId = Long.parseLong(String.valueOf(req.get("coachId")));
            b.setCoach(coachRepository.findById(coachId).orElse(null));
        }
    }

    // --- Students ---
    @GetMapping("/students")
    public List<Student> getStudents(@RequestParam(required = false) Long batchId) {
        if (batchId != null) {
            return studentRepository.findByBatchId(batchId);
        }
        return studentRepository.findAll();
    }

    @PostMapping("/students")
    public Student createStudent(@RequestBody Map<String, Object> req) {
        Student s = new Student();
        applyStudentFields(s, req);
        return studentRepository.save(s);
    }

    @PutMapping("/students/{id}")
    public Student updateStudent(@PathVariable Long id, @RequestBody Map<String, Object> req) {
        Student s = studentRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Student not found"));
        applyStudentFields(s, req);
        return studentRepository.save(s);
    }

    private void applyStudentFields(Student s, Map<String, Object> req) {
        s.setName(String.valueOf(req.get("name")));
        s.setAge(Integer.parseInt(String.valueOf(req.getOrDefault("age", 12))));
        s.setPhone(String.valueOf(req.get("phone")));
        s.setParentName(req.get("parentName") != null ? String.valueOf(req.get("parentName")) : "");
        s.setParentPhone(req.get("parentPhone") != null ? String.valueOf(req.get("parentPhone")) : "");
        s.setSport(String.valueOf(req.getOrDefault("sport", "CRICKET")));
        s.setSkillLevel(String.valueOf(req.getOrDefault("skillLevel", "BEGINNER")));
        if (req.get("active") != null) {
            s.setActive(Boolean.parseBoolean(String.valueOf(req.get("active"))));
        }
        if (req.get("batchId") != null && !String.valueOf(req.get("batchId")).isBlank()) {
            Long batchId = Long.parseLong(String.valueOf(req.get("batchId")));
            s.setBatch(batchRepository.findById(batchId).orElse(null));
        }
    }

    // --- Attendance ---
    @GetMapping("/attendance")
    public List<AttendanceRecord> getAttendance(
            @RequestParam String date,
            @RequestParam(defaultValue = "STUDENT") String personType,
            @RequestParam(required = false) Long batchId
    ) {
        LocalDate d = LocalDate.parse(date);
        if ("STUDENT".equalsIgnoreCase(personType) && batchId != null) {
            return attendanceRepository.findByAttendanceDateAndBatchId(d, batchId);
        }
        return attendanceRepository.findByAttendanceDateAndPersonType(d, personType.toUpperCase());
    }

    @PostMapping("/attendance/students")
    @SuppressWarnings("unchecked")
    public Map<String, String> markStudentAttendance(@RequestBody Map<String, Object> req) {
        LocalDate date = LocalDate.parse(String.valueOf(req.get("date")));
        Long batchId = req.get("batchId") != null ? Long.parseLong(String.valueOf(req.get("batchId"))) : null;
        List<Map<String, Object>> entries = (List<Map<String, Object>>) req.get("entries");
        academyService.markStudentAttendance(date, batchId, entries);
        return Map.of("status", "Attendance saved");
    }

    @PostMapping("/attendance/coaches")
    @SuppressWarnings("unchecked")
    public Map<String, String> markCoachAttendance(@RequestBody Map<String, Object> req) {
        LocalDate date = LocalDate.parse(String.valueOf(req.get("date")));
        List<Map<String, Object>> entries = (List<Map<String, Object>>) req.get("entries");
        academyService.markCoachAttendance(date, entries);
        return Map.of("status", "Coach attendance saved");
    }

    @GetMapping("/attendance/report")
    public Map<String, Object> getAttendanceReport() {
        return academyService.getAttendanceReport();
    }

    // --- Fees & Automated Reminders ---
    @GetMapping("/invoices")
    public List<AcademyFeeInvoice> getInvoices() {
        return invoiceRepository.findAllByOrderByDueDateDescIdDesc();
    }

    @PostMapping("/invoices")
    public AcademyFeeInvoice createInvoice(@RequestBody Map<String, Object> req) {
        return academyService.createInvoice(req);
    }

    @PostMapping("/invoices/{id}/pay")
    public AcademyFeeInvoice payInvoice(@PathVariable Long id, @RequestBody Map<String, Object> req) {
        double amount = Double.parseDouble(String.valueOf(req.get("amount")));
        String mode = String.valueOf(req.getOrDefault("paymentMode", "CASH"));
        return academyService.recordFeePayment(id, amount, mode);
    }

    @PostMapping("/invoices/reminders/send")
    public List<ReminderLog> sendReminders(@RequestBody(required = false) Map<String, Object> req) {
        String channel = req != null && req.get("channel") != null ? String.valueOf(req.get("channel")) : "WHATSAPP";
        Long invoiceId = (req != null && req.get("invoiceId") != null)
                ? Long.parseLong(String.valueOf(req.get("invoiceId"))) : null;
        return academyService.sendAutomatedFeeReminders(channel, invoiceId);
    }

    @GetMapping("/reminders")
    public List<ReminderLog> getReminderLogs() {
        return reminderLogRepository.findAllByOrderBySentAtDesc();
    }
}
