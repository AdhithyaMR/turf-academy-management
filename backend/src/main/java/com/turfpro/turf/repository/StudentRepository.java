package com.turfpro.turf.repository;

import com.turfpro.turf.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {
    List<Student> findByBatchId(Long batchId);
    List<Student> findBySportIgnoreCase(String sport);
}
