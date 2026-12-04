package com.turfpro.turf.repository;

import com.turfpro.turf.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByBookingDateOrderByStartHourAsc(LocalDate bookingDate);
    List<Booking> findByTurfIdAndBookingDateAndStatusNot(Long turfId, LocalDate bookingDate, String status);
    List<Booking> findByBookingDateBetweenOrderByBookingDateDescStartHourAsc(LocalDate start, LocalDate end);
    List<Booking> findByCustomerIdOrderByBookingDateDescStartHourDesc(Long customerId);
    List<Booking> findByBookingTypeAndStatusNotOrderByBookingDateAscStartHourAsc(String bookingType, String status);
    List<Booking> findAllByOrderByBookingDateDescStartHourDesc();
}
