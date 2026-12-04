package com.turfpro.turf.controller;

import com.turfpro.turf.model.*;
import com.turfpro.turf.repository.*;
import com.turfpro.turf.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class TurfBookingController {

    private final TurfRepository turfRepository;
    private final BookingRepository bookingRepository;
    private final CustomerRepository customerRepository;
    private final PromoOfferRepository promoOfferRepository;
    private final CommunityParticipantRepository participantRepository;
    private final BookingService bookingService;

    public TurfBookingController(
            TurfRepository turfRepository,
            BookingRepository bookingRepository,
            CustomerRepository customerRepository,
            PromoOfferRepository promoOfferRepository,
            CommunityParticipantRepository participantRepository,
            BookingService bookingService
    ) {
        this.turfRepository = turfRepository;
        this.bookingRepository = bookingRepository;
        this.customerRepository = customerRepository;
        this.promoOfferRepository = promoOfferRepository;
        this.participantRepository = participantRepository;
        this.bookingService = bookingService;
    }

    // --- Turfs & Dynamic Pricing ---
    @GetMapping("/turfs")
    public List<Turf> getTurfs() {
        return turfRepository.findAll();
    }

    @PostMapping("/turfs")
    public Turf createTurf(@Valid @RequestBody Turf turf) {
        return turfRepository.save(turf);
    }

    @PutMapping("/turfs/{id}")
    public Turf updateTurf(@PathVariable Long id, @Valid @RequestBody Turf updated) {
        Turf turf = turfRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Turf not found"));
        turf.setName(updated.getName());
        turf.setSportTypes(updated.getSportTypes());
        turf.setSurfaceType(updated.getSurfaceType());
        turf.setOpenHour(updated.getOpenHour());
        turf.setCloseHour(updated.getCloseHour());
        turf.setWeekdayHourlyRate(updated.getWeekdayHourlyRate());
        turf.setPeakHourlyRate(updated.getPeakHourlyRate());
        turf.setPeakStartHour(updated.getPeakStartHour());
        turf.setPeakEndHour(updated.getPeakEndHour());
        turf.setWeekendHourlyRate(updated.getWeekendHourlyRate());
        turf.setActive(updated.isActive());
        return turfRepository.save(turf);
    }

    // --- Slot Availability & Bookings ---
    @GetMapping("/bookings/availability")
    public List<Map<String, Object>> getAvailability(
            @RequestParam Long turfId,
            @RequestParam String date
    ) {
        return bookingService.getSlotGrid(turfId, LocalDate.parse(date));
    }

    @GetMapping("/bookings")
    public List<Booking> getBookings(@RequestParam(required = false) String date) {
        if (date != null && !date.isBlank()) {
            return bookingRepository.findByBookingDateOrderByStartHourAsc(LocalDate.parse(date));
        }
        return bookingRepository.findAllByOrderByBookingDateDescStartHourDesc();
    }

    @PostMapping("/bookings")
    public Booking createBooking(@RequestBody Map<String, Object> req) {
        return bookingService.createBooking(req);
    }

    @PutMapping("/bookings/{id}/reschedule")
    public Booking rescheduleBooking(@PathVariable Long id, @RequestBody Map<String, Object> req) {
        return bookingService.rescheduleBooking(id, req);
    }

    @PatchMapping("/bookings/{id}/status")
    public Booking updateBookingStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return bookingService.updateBookingStatus(id, body.getOrDefault("status", "CONFIRMED"));
    }

    @GetMapping("/bookings/reports")
    public Map<String, Object> getBookingReports(@RequestParam(defaultValue = "MONTH") String period) {
        return bookingService.getBookingReports(period);
    }

    // --- Community Games ---
    @GetMapping("/bookings/community")
    public List<Booking> getCommunityGames() {
        return bookingRepository.findByBookingTypeAndStatusNotOrderByBookingDateAscStartHourAsc(
                "COMMUNITY_GAME", "CANCELLED");
    }

    @GetMapping("/bookings/{id}/participants")
    public List<CommunityParticipant> getCommunityParticipants(@PathVariable Long id) {
        return participantRepository.findByBookingIdOrderByJoinedAtAsc(id);
    }

    @PostMapping("/bookings/{id}/join")
    public Map<String, Object> joinCommunityGame(@PathVariable Long id, @RequestBody Map<String, Object> req) {
        return bookingService.joinCommunityGame(id, req);
    }

    // --- Customers & Special Offers ---
    @GetMapping("/customers")
    public List<Customer> getCustomers(@RequestParam(required = false) String q) {
        if (q != null && !q.isBlank()) {
            return customerRepository.findByNameContainingIgnoreCaseOrPhoneContaining(q.trim(), q.trim());
        }
        return customerRepository.findAll();
    }

    @PutMapping("/customers/{id}")
    public Customer updateCustomer(@PathVariable Long id, @RequestBody Customer updated) {
        Customer c = customerRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found"));
        c.setName(updated.getName());
        c.setEmail(updated.getEmail());
        c.setVipDiscountPercent(updated.getVipDiscountPercent());
        c.setSpecialNotes(updated.getSpecialNotes());
        return customerRepository.save(c);
    }

    @GetMapping("/customers/{id}/history")
    public List<Booking> getCustomerHistory(@PathVariable Long id) {
        return bookingRepository.findByCustomerIdOrderByBookingDateDescStartHourDesc(id);
    }

    @GetMapping("/promos")
    public List<PromoOffer> getPromos() {
        return promoOfferRepository.findAll();
    }

    @PostMapping("/promos")
    public PromoOffer createPromo(@Valid @RequestBody PromoOffer offer) {
        offer.setCode(offer.getCode().trim().toUpperCase());
        return promoOfferRepository.save(offer);
    }

    @PatchMapping("/promos/{id}/toggle")
    public PromoOffer togglePromo(@PathVariable Long id) {
        PromoOffer offer = promoOfferRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Promo not found"));
        offer.setActive(!offer.isActive());
        return promoOfferRepository.save(offer);
    }
}
