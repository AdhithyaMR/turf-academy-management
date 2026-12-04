package com.turfpro.turf.service;

import com.turfpro.turf.model.Customer;
import com.turfpro.turf.model.PromoOffer;
import com.turfpro.turf.model.Turf;
import com.turfpro.turf.repository.PromoOfferRepository;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;

@Service
public class PricingService {

    private final PromoOfferRepository promoOfferRepository;

    public PricingService(PromoOfferRepository promoOfferRepository) {
        this.promoOfferRepository = promoOfferRepository;
    }

    public double getHourRate(Turf turf, LocalDate date, int hour) {
        DayOfWeek day = date.getDayOfWeek();
        boolean isWeekend = (day == DayOfWeek.SATURDAY || day == DayOfWeek.SUNDAY);
        if (isWeekend) {
            return turf.getWeekendHourlyRate();
        }
        if (hour >= turf.getPeakStartHour() && hour < turf.getPeakEndHour()) {
            return turf.getPeakHourlyRate();
        }
        return turf.getWeekdayHourlyRate();
    }

    public double calculateGrossAmount(Turf turf, LocalDate date, int startHour, int durationHours) {
        double total = 0.0;
        for (int i = 0; i < durationHours; i++) {
            total += getHourRate(turf, date, startHour + i);
        }
        return Math.round(total * 100.0) / 100.0;
    }

    public double calculateDiscount(double grossAmount, int durationHours, Customer customer, String promoCode) {
        double discount = 0.0;

        if (customer != null && customer.getVipDiscountPercent() > 0) {
            discount += grossAmount * (customer.getVipDiscountPercent() / 100.0);
        }

        if (promoCode != null && !promoCode.isBlank()) {
            PromoOffer offer = promoOfferRepository.findByCodeIgnoreCase(promoCode.trim())
                    .orElseThrow(() -> new IllegalArgumentException("Invalid promo code: " + promoCode));
            if (!offer.isActive()) {
                throw new IllegalArgumentException("Promo code is no longer active: " + promoCode);
            }
            if (offer.getValidUntil() != null && offer.getValidUntil().isBefore(LocalDate.now())) {
                throw new IllegalArgumentException("Promo code has expired: " + promoCode);
            }
            if (durationHours < offer.getMinHours()) {
                throw new IllegalArgumentException("Promo requires at least " + offer.getMinHours() + " hour(s)");
            }
            if (offer.isVipOnly() && (customer == null || customer.getVipDiscountPercent() <= 0)) {
                throw new IllegalArgumentException("Promo code is restricted to VIP customers");
            }
            if (offer.getDiscountPercent() > 0) {
                discount += grossAmount * (offer.getDiscountPercent() / 100.0);
            }
            if (offer.getFlatDiscount() > 0) {
                discount += offer.getFlatDiscount();
            }
        }

        return Math.min(grossAmount, Math.round(discount * 100.0) / 100.0);
    }
}
