package com.turfpro.turf.repository;

import com.turfpro.turf.model.AcademyFeeInvoice;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AcademyFeeInvoiceRepository extends JpaRepository<AcademyFeeInvoice, Long> {
    List<AcademyFeeInvoice> findAllByOrderByDueDateDescIdDesc();
    List<AcademyFeeInvoice> findByStudentIdOrderByDueDateDesc(Long studentId);
}
