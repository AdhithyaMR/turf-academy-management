package com.turfpro.turf.repository;

import com.turfpro.turf.model.Turf;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TurfRepository extends JpaRepository<Turf, Long> {
}
