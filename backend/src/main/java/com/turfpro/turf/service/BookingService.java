package com.turfpro.turf.service;

import com.turfpro.turf.model.*;
import com.turfpro.turf.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final TurfRepository turfRepository;
    private final CustomerRepository customerRepository;
    private final CommunityParticipantRepository participantRepository;
    private final PricingService pricingService;
    private final SettlementService settlementService;

    public BookingService(
            BookingRepository bookingRepository,
            TurfRepository turfRepository,
            CustomerRepository customerRepository,
            CommunityParticipantRepository participantRepository,
            PricingService pricingService,
            SettlementService settlementService
    ) {
        this.bookingRepository = bookingRepository;
        this.turfRepository = turfRepository;
        this.customerRepository = customerRepository;
        this.participantRepository = participantRepository;
        this.pricingService = pricingService;
        this.settlementService = settlementService;
    }

    public List<Map<String, Object>> getSlotGrid(Long turfId, LocalDate date) {
        Turf turf = turfRepository.findById(turfId)
                .orElseThrow(() -> new IllegalArgumentException("Turf not found: " + turfId));
        List<Booking> bookings = bookingRepository.findByTurfIdAndBookingDateAndStatusNot(turfId, date, "CANCELLED");

        List<Map<String, Object>> slots = new ArrayList<>();
        for (int hour = turf.getOpenHour(); hour < turf.getCloseHour(); hour++) {
            final int h = hour;
            Booking matched = bookings.stream()
                    .filter(b -> h >= b.getStartHour() && h < (b.getStartHour() + b.getDurationHours()))
                    .findFirst()
                    .orElse(null);

            Map<String, Object> slot = new LinkedHashMap<>();
            slot.put("hour", hour);
            slot.put("label", formatHour(hour) + " - " + formatHour(hour + 1));
            slot.put("rate", pricingService.getHourRate(turf, date, hour));
            if (matched == null) {
                slot.put("available", true);
                slot.put("slotStatus", "AVAILABLE");
            } else {
                slot.put("available", false);
                slot.put("slotStatus", "COMMUNITY_GAME".equals(matched.getBookingType()) ? "COMMUNITY_GAME" : "BOOKED");
                slot.put("bookingId", matched.getId());
                slot.put("customerName", matched.getCustomer().getName());
                slot.put("customerPhone", matched.getCustomer().getPhone());
                slot.put("bookingChannel", matched.getBookingChannel());
                slot.put("bookingType", matched.getBookingType());
                slot.put("paymentMode", matched.getPaymentMode());
                slot.put("netAmount", matched.getNetAmount());
                slot.put("paidAmount", matched.getPaidAmount());
                slot.put("communityTitle", matched.getCommunityTitle());
                slot.put("joinedPlayers", matched.getJoinedPlayers());
                slot.put("maxPlayers", matched.getMaxPlayers());
            }
            slots.add(slot);
        }
        return slots;
    }

    @Transactional
    public Booking createBooking(Map<String, Object> req) {
        Long turfId = toLong(req.get("turfId"));
        Turf turf = turfRepository.findById(turfId)
                .orElseThrow(() -> new IllegalArgumentException("Turf not found"));

        LocalDate date = LocalDate.parse(String.valueOf(req.get("bookingDate")));
        int startHour = toInt(req.get("startHour"), 6);
        int durationHours = Math.max(1, toInt(req.get("durationHours"), 1));

        validateSlotWindow(turf, date, startHour, durationHours, null);

        String phone = req.get("customerPhone") != null ? String.valueOf(req.get("customerPhone")).trim() : "";
        String name = req.get("customerName") != null ? String.valueOf(req.get("customerName")).trim() : "Walk-in Player";
        String email = req.get("customerEmail") != null ? String.valueOf(req.get("customerEmail")).trim() : null;

        if (phone.isBlank()) {
            throw new IllegalArgumentException("Customer phone is required");
        }

        Customer customer = customerRepository.findByPhone(phone).orElseGet(() -> {
            Customer c = new Customer();
            c.setPhone(phone);
            c.setName(name.isBlank() ? "Customer " + phone : name);
            c.setEmail(email);
            return customerRepository.save(c);
        });
        if (!name.isBlank() && !name.equals(customer.getName())) {
            customer.setName(name);
            customer = customerRepository.save(customer);
        }

        String bookingType = strOrDefault(req.get("bookingType"), "STANDARD");
        String bookingChannel = strOrDefault(req.get("bookingChannel"), "OFFLINE_DESK");
        String paymentMode = strOrDefault(req.get("paymentMode"), "CASH");
        String promoCode = req.get("promoCode") != null ? String.valueOf(req.get("promoCode")).trim() : null;

        double gross = pricingService.calculateGrossAmount(turf, date, startHour, durationHours);
        double discount = pricingService.calculateDiscount(gross, durationHours, customer, promoCode);
        if (req.get("manualDiscount") != null) {
            double manual = toDouble(req.get("manualDiscount"), 0.0);
            if (manual > 0) {
                discount = Math.min(gross, discount + manual);
            }
        }
        double net = Math.max(0.0, Math.round((gross - discount) * 100.0) / 100.0);
        double paid = req.get("paidAmount") != null ? toDouble(req.get("paidAmount"), net) : net;

        Booking booking = new Booking();
        booking.setTurf(turf);
        booking.setCustomer(customer);
        booking.setBookingDate(date);
        booking.setStartHour(startHour);
        booking.setDurationHours(durationHours);
        booking.setBookingType(bookingType);
        booking.setBookingChannel(bookingChannel);
        booking.setPaymentMode(paymentMode);
        booking.setStatus("CONFIRMED");
        booking.setGrossAmount(gross);
        booking.setDiscountAmount(discount);
        booking.setNetAmount(net);
        booking.setPaidAmount(paid);
        booking.setPromoCode(promoCode != null && !promoCode.isBlank() ? promoCode.toUpperCase() : null);
        booking.setNotes(req.get("notes") != null ? String.valueOf(req.get("notes")) : null);

        if ("COMMUNITY_GAME".equals(bookingType)) {
            int maxPlayers = Math.max(2, toInt(req.get("maxPlayers"), 14));
            double perPlayerFee = toDouble(req.get("perPlayerFee"), Math.round((net / maxPlayers) * 100.0) / 100.0);
            booking.setMaxPlayers(maxPlayers);
            booking.setJoinedPlayers(1);
            booking.setPerPlayerFee(perPlayerFee);
            booking.setCommunityTitle(strOrDefault(req.get("communityTitle"), turf.getName() + " Community Match"));
        }

        Booking saved = bookingRepository.save(booking);

        if ("COMMUNITY_GAME".equals(bookingType)) {
            CommunityParticipant host = new CommunityParticipant();
            host.setBookingId(saved.getId());
            host.setPlayerName(customer.getName() + " (Host)");
            host.setPlayerPhone(customer.getPhone());
            host.setPaidAmount(saved.getPerPlayerFee() != null ? saved.getPerPlayerFee() : paid);
            host.setPaymentMode(paymentMode);
            participantRepository.save(host);
        }

        if (paid > 0) {
            settlementService.recordCollection(
                    saved.getId(),
                    null,
                    bookingChannel,
                    paymentMode,
                    "TURF_BOOKING",
                    turf.getName() + " (" + date + " " + formatHour(startHour) + ") - " + customer.getName(),
                    date.isAfter(LocalDate.now()) ? LocalDate.now() : date,
                    paid,
                    "Booking #" + saved.getId()
            );
        }

        return saved;
    }

    @Transactional
    public Booking rescheduleBooking(Long id, Map<String, Object> req) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found: " + id));
        if ("CANCELLED".equals(booking.getStatus())) {
            throw new IllegalStateException("Cannot reschedule a cancelled booking");
        }

        Long newTurfId = req.get("turfId") != null ? toLong(req.get("turfId")) : booking.getTurf().getId();
        Turf turf = turfRepository.findById(newTurfId)
                .orElseThrow(() -> new IllegalArgumentException("Turf not found"));
        LocalDate newDate = req.get("bookingDate") != null
                ? LocalDate.parse(String.valueOf(req.get("bookingDate")))
                : booking.getBookingDate();
        int newStartHour = req.get("startHour") != null ? toInt(req.get("startHour"), booking.getStartHour()) : booking.getStartHour();
        int newDuration = req.get("durationHours") != null ? toInt(req.get("durationHours"), booking.getDurationHours()) : booking.getDurationHours();

        validateSlotWindow(turf, newDate, newStartHour, newDuration, booking.getId());

        double newGross = pricingService.calculateGrossAmount(turf, newDate, newStartHour, newDuration);
        double newNet = Math.max(0.0, newGross - booking.getDiscountAmount());

        booking.setTurf(turf);
        booking.setBookingDate(newDate);
        booking.setStartHour(newStartHour);
        booking.setDurationHours(newDuration);
        booking.setGrossAmount(newGross);
        booking.setNetAmount(newNet);
        if (req.get("notes") != null) {
            booking.setNotes(String.valueOf(req.get("notes")));
        }
        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking updateBookingStatus(Long id, String status) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found: " + id));
        booking.setStatus(status.toUpperCase());
        return bookingRepository.save(booking);
    }

    @Transactional
    public Map<String, Object> joinCommunityGame(Long bookingId, Map<String, Object> req) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Community game not found"));
        if (!"COMMUNITY_GAME".equals(booking.getBookingType())) {
            throw new IllegalArgumentException("This booking is not a community game");
        }
        if ("CANCELLED".equals(booking.getStatus())) {
            throw new IllegalStateException("This community game was cancelled");
        }
        int max = booking.getMaxPlayers() != null ? booking.getMaxPlayers() : 14;
        int current = booking.getJoinedPlayers() != null ? booking.getJoinedPlayers() : 0;
        if (current >= max) {
            throw new IllegalStateException("Community game is already full (" + max + "/" + max + ")");
        }

        String playerName = strOrDefault(req.get("playerName"), "Player");
        String playerPhone = strOrDefault(req.get("playerPhone"), "");
        if (playerPhone.isBlank()) {
            throw new IllegalArgumentException("Player phone is required");
        }
        String paymentMode = strOrDefault(req.get("paymentMode"), "ONLINE_UPI");
        double fee = booking.getPerPlayerFee() != null ? booking.getPerPlayerFee() : 200.0;

        CommunityParticipant participant = new CommunityParticipant();
        participant.setBookingId(bookingId);
        participant.setPlayerName(playerName);
        participant.setPlayerPhone(playerPhone);
        participant.setPaidAmount(fee);
        participant.setPaymentMode(paymentMode);
        participantRepository.save(participant);

        booking.setJoinedPlayers(current + 1);
        booking.setPaidAmount(booking.getPaidAmount() + fee);
        bookingRepository.save(booking);

        String channel = paymentMode.startsWith("ONLINE") ? "ONLINE_PORTAL" : "OFFLINE_DESK";
        settlementService.recordCollection(
                booking.getId(),
                null,
                channel,
                paymentMode,
                "COMMUNITY_JOIN",
                (booking.getCommunityTitle() != null ? booking.getCommunityTitle() : "Community Game") + " - " + playerName,
                LocalDate.now(),
                fee,
                "Community player join"
        );

        return Map.of(
                "booking", booking,
                "participant", participant
        );
    }

    public Map<String, Object> getBookingReports(String period) {
        LocalDate end = LocalDate.now();
        LocalDate start = switch (period != null ? period.toUpperCase() : "MONTH") {
            case "DAY", "DAILY" -> end;
            case "WEEK", "WEEKLY" -> end.minusDays(6);
            default -> end.withDayOfMonth(1);
        };
        List<Booking> list = bookingRepository.findByBookingDateBetweenOrderByBookingDateDescStartHourAsc(start, end);
        long totalConfirmed = list.stream().filter(b -> !"CANCELLED".equals(b.getStatus())).count();
        long cancelled = list.stream().filter(b -> "CANCELLED".equals(b.getStatus())).count();
        int totalHours = list.stream().filter(b -> !"CANCELLED".equals(b.getStatus())).mapToInt(Booking::getDurationHours).sum();
        double totalRevenue = list.stream().filter(b -> !"CANCELLED".equals(b.getStatus())).mapToDouble(Booking::getPaidAmount).sum();
        double onlineRevenue = list.stream()
                .filter(b -> !"CANCELLED".equals(b.getStatus()))
                .filter(b -> "ONLINE_PORTAL".equals(b.getBookingChannel()) || "TURF_TOWN".equals(b.getBookingChannel()) || b.getPaymentMode().startsWith("ONLINE"))
                .mapToDouble(Booking::getPaidAmount).sum();

        Map<String, Long> byChannel = new LinkedHashMap<>();
        for (Booking b : list) {
            if (!"CANCELLED".equals(b.getStatus())) {
                byChannel.merge(b.getBookingChannel(), 1L, Long::sum);
            }
        }

        Map<String, Object> report = new LinkedHashMap<>();
        report.put("period", period);
        report.put("startDate", start);
        report.put("endDate", end);
        report.put("totalBookings", totalConfirmed);
        report.put("cancelledBookings", cancelled);
        report.put("totalHoursBooked", totalHours);
        report.put("totalRevenue", Math.round(totalRevenue * 100.0) / 100.0);
        report.put("onlineRevenue", Math.round(onlineRevenue * 100.0) / 100.0);
        report.put("offlineRevenue", Math.round((totalRevenue - onlineRevenue) * 100.0) / 100.0);
        report.put("byChannel", byChannel);
        report.put("bookings", list);
        return report;
    }

    private void validateSlotWindow(Turf turf, LocalDate date, int startHour, int durationHours, Long excludeBookingId) {
        if (startHour < turf.getOpenHour() || (startHour + durationHours) > turf.getCloseHour()) {
            throw new IllegalArgumentException("Requested hours are outside turf operating hours (" +
                    formatHour(turf.getOpenHour()) + " - " + formatHour(turf.getCloseHour()) + ")");
        }
        List<Booking> existing = bookingRepository.findByTurfIdAndBookingDateAndStatusNot(turf.getId(), date, "CANCELLED");
        int reqEnd = startHour + durationHours;
        for (Booking b : existing) {
            if (excludeBookingId != null && b.getId().equals(excludeBookingId)) {
                continue;
            }
            int bEnd = b.getStartHour() + b.getDurationHours();
            if (startHour < bEnd && reqEnd > b.getStartHour()) {
                throw new IllegalStateException("Slot conflict: " + turf.getName() + " is already booked from "
                        + formatHour(b.getStartHour()) + " to " + formatHour(bEnd) + " on " + date);
            }
        }
    }

    private String formatHour(int hour) {
        int h = hour % 24;
        String suffix = h >= 12 ? "PM" : "AM";
        int display = h % 12;
        if (display == 0) display = 12;
        return String.format("%02d:00 %s", display, suffix);
    }

    private Long toLong(Object val) {
        if (val == null) throw new IllegalArgumentException("Missing required numeric ID");
        return Long.parseLong(String.valueOf(val));
    }

    private int toInt(Object val, int def) {
        if (val == null) return def;
        return Integer.parseInt(String.valueOf(val));
    }

    private double toDouble(Object val, double def) {
        if (val == null) return def;
        return Double.parseDouble(String.valueOf(val));
    }

    private String strOrDefault(Object val, String def) {
        if (val == null) return def;
        String s = String.valueOf(val).trim();
        return s.isEmpty() ? def : s;
    }
}
