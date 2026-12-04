package com.turfpro.turf.service;

import com.turfpro.turf.model.PaymentSettlement;
import com.turfpro.turf.repository.PaymentSettlementRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class SettlementService {

    private final PaymentSettlementRepository settlementRepository;

    @Value("${turfpro.payments.direct-fee-percent:2.0}")
    private double directFeePercent;

    @Value("${turfpro.payments.turftown-fee-percent:1.0}")
    private double turfTownFeePercent;

    public SettlementService(PaymentSettlementRepository settlementRepository) {
        this.settlementRepository = settlementRepository;
    }

    public PaymentSettlement recordCollection(
            Long bookingId,
            Long academyFeeId,
            String channel,
            String paymentMode,
            String paymentType,
            String referenceTitle,
            LocalDate collectionDate,
            double grossAmount,
            String notes
    ) {
        if (grossAmount <= 0) {
            return null;
        }
        PaymentSettlement ps = new PaymentSettlement();
        ps.setBookingId(bookingId);
        ps.setAcademyFeeId(academyFeeId);
        ps.setPaymentType(paymentType);
        ps.setReferenceTitle(referenceTitle);
        LocalDate colDate = collectionDate != null ? collectionDate : LocalDate.now();
        ps.setCollectionDate(colDate);
        ps.setCollectionTimestamp(LocalDateTime.now());
        ps.setGrossAmount(round2(grossAmount));
        ps.setNotes(notes);

        boolean isTurfTown = "TURF_TOWN".equalsIgnoreCase(channel);
        boolean isOnline = isTurfTown || "ONLINE_PORTAL".equalsIgnoreCase(channel)
                || "ONLINE_UPI".equalsIgnoreCase(paymentMode)
                || "ONLINE_CARD".equalsIgnoreCase(paymentMode);

        if (isTurfTown) {
            ps.setSource("TURF_TOWN");
            ps.setFeePercent(turfTownFeePercent);
            double fee = round2(grossAmount * (turfTownFeePercent / 100.0));
            ps.setFeeAmount(fee);
            ps.setNetReceivable(round2(grossAmount - fee));
            LocalDate expected = colDate.plusDays(1);
            ps.setExpectedCreditDate(expected);
            ps.setSettlementStatus(expected.isAfter(LocalDate.now()) ? "PENDING" : "EXPECTED_TODAY");
            ps.setGatewayPaymentId("TT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        } else if (isOnline) {
            ps.setSource("DIRECT_ONLINE");
            ps.setFeePercent(directFeePercent);
            double fee = round2(grossAmount * (directFeePercent / 100.0));
            ps.setFeeAmount(fee);
            ps.setNetReceivable(round2(grossAmount - fee));
            LocalDate expected = colDate.plusDays(1);
            ps.setExpectedCreditDate(expected);
            ps.setSettlementStatus(expected.isAfter(LocalDate.now()) ? "PENDING" : "EXPECTED_TODAY");
            ps.setGatewayPaymentId("PAY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        } else {
            String offlineSource = switch (paymentMode != null ? paymentMode.toUpperCase() : "CASH") {
                case "OFFLINE_UPI", "UPI" -> "OFFLINE_UPI";
                case "CARD", "OFFLINE_CARD" -> "OFFLINE_CARD";
                default -> "OFFLINE_CASH";
            };
            ps.setSource(offlineSource);
            ps.setFeePercent(0.0);
            ps.setFeeAmount(0.0);
            ps.setNetReceivable(round2(grossAmount));
            ps.setExpectedCreditDate(colDate);
            ps.setActualCreditDate(colDate);
            ps.setSettlementStatus("OFFLINE_COLLECTED");
        }

        return settlementRepository.save(ps);
    }

    public List<PaymentSettlement> findAll() {
        return settlementRepository.findAllByOrderByCollectionDateDescIdDesc();
    }

    public PaymentSettlement markSettled(Long id, String bankUtr, LocalDate actualDate) {
        PaymentSettlement ps = settlementRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Settlement record not found: " + id));
        if ("OFFLINE_COLLECTED".equals(ps.getSettlementStatus())) {
            throw new IllegalArgumentException("Offline collections do not require bank settlement");
        }
        ps.setSettlementStatus("SETTLED");
        ps.setActualCreditDate(actualDate != null ? actualDate : LocalDate.now());
        ps.setBankUtr((bankUtr != null && !bankUtr.isBlank()) ? bankUtr.trim()
                : "UTR" + System.currentTimeMillis() % 100000000L);
        return settlementRepository.save(ps);
    }

    public Map<String, Object> simulateDuePayouts() {
        LocalDate today = LocalDate.now();
        List<PaymentSettlement> all = settlementRepository.findAllByOrderByCollectionDateDescIdDesc();
        int settledCount = 0;
        double settledAmount = 0.0;
        String batchUtr = "UTR" + (10000000 + new Random().nextInt(89999999));

        for (PaymentSettlement ps : all) {
            if (("PENDING".equals(ps.getSettlementStatus()) || "EXPECTED_TODAY".equals(ps.getSettlementStatus()))
                    && ps.getExpectedCreditDate() != null
                    && !ps.getExpectedCreditDate().isAfter(today)) {
                ps.setSettlementStatus("SETTLED");
                ps.setActualCreditDate(today);
                ps.setBankUtr(batchUtr);
                settlementRepository.save(ps);
                settledCount++;
                settledAmount += ps.getNetReceivable();
            }
        }
        return Map.of(
                "settledCount", settledCount,
                "settledAmount", round2(settledAmount),
                "batchUtr", batchUtr,
                "creditDate", today.toString()
        );
    }

    public Map<String, Object> getSummary() {
        List<PaymentSettlement> all = settlementRepository.findAllByOrderByCollectionDateDescIdDesc();
        double totalOnlineGross = 0;
        double totalFeesDeducted = 0;
        double totalNetReceivable = 0;
        double pendingSettlementAmount = 0;
        double actualBankCredited = 0;
        double totalOfflineCollected = 0;
        double turfTownGross = 0;
        double directOnlineGross = 0;
        int pendingCount = 0;

        for (PaymentSettlement ps : all) {
            if ("OFFLINE_COLLECTED".equals(ps.getSettlementStatus())) {
                totalOfflineCollected += ps.getGrossAmount();
            } else {
                totalOnlineGross += ps.getGrossAmount();
                totalFeesDeducted += ps.getFeeAmount();
                totalNetReceivable += ps.getNetReceivable();
                if ("TURF_TOWN".equals(ps.getSource())) {
                    turfTownGross += ps.getGrossAmount();
                } else {
                    directOnlineGross += ps.getGrossAmount();
                }
                if ("SETTLED".equals(ps.getSettlementStatus())) {
                    actualBankCredited += ps.getNetReceivable();
                } else {
                    pendingSettlementAmount += ps.getNetReceivable();
                    pendingCount++;
                }
            }
        }

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalOnlineGross", round2(totalOnlineGross));
        summary.put("totalFeesDeducted", round2(totalFeesDeducted));
        summary.put("totalNetReceivable", round2(totalNetReceivable));
        summary.put("pendingSettlementAmount", round2(pendingSettlementAmount));
        summary.put("pendingSettlementCount", pendingCount);
        summary.put("actualBankCredited", round2(actualBankCredited));
        summary.put("totalOfflineCollected", round2(totalOfflineCollected));
        summary.put("turfTownGross", round2(turfTownGross));
        summary.put("directOnlineGross", round2(directOnlineGross));
        return summary;
    }

    private double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}
