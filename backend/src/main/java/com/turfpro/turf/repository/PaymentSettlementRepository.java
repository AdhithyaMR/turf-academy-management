package com.turfpro.turf.repository;

import com.turfpro.turf.model.PaymentSettlement;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface PaymentSettlementRepository extends JpaRepository<PaymentSettlement, Long> {
    List<PaymentSettlement> findAllByOrderByCollectionDateDescIdDesc();
    List<PaymentSettlement> findByCollectionDateBetween(LocalDate start, LocalDate end);
    List<PaymentSettlement> findByBookingId(Long bookingId);
}
