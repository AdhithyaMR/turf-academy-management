package com.turfpro.turf.repository;

import com.turfpro.turf.model.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Long> {
    List<AttendanceRecord> findByAttendanceDateAndPersonType(LocalDate date, String personType);
    List<AttendanceRecord> findByAttendanceDateAndBatchId(LocalDate date, Long batchId);
    Optional<AttendanceRecord> findByAttendanceDateAndPersonTypeAndStudentId(LocalDate date, String personType, Long studentId);
    Optional<AttendanceRecord> findByAttendanceDateAndPersonTypeAndCoachId(LocalDate date, String personType, Long coachId);
    List<AttendanceRecord> findByPersonTypeOrderByAttendanceDateDesc(String personType);
}
