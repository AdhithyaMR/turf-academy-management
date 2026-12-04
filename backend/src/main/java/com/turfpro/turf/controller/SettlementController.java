package com.turfpro.turf.controller;

import com.turfpro.turf.model.PaymentSettlement;
import com.turfpro.turf.service.SettlementService;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/settlements")
public class SettlementController {

    private final SettlementService settlementService;

    public SettlementController(SettlementService settlementService) {
        this.settlementService = settlementService;
    }

    @GetMapping
    public List<PaymentSettlement> getAll() {
        return settlementService.findAll();
    }

    @GetMapping("/summary")
    public Map<String, Object> getSummary() {
        return settlementService.getSummary();
    }

    @PostMapping("/{id}/reconcile")
    public PaymentSettlement reconcile(@PathVariable Long id, @RequestBody(required = false) Map<String, String> body) {
        String utr = body != null ? body.get("bankUtr") : null;
        LocalDate date = (body != null && body.get("actualCreditDate") != null && !body.get("actualCreditDate").isBlank())
                ? LocalDate.parse(body.get("actualCreditDate"))
                : LocalDate.now();
        return settlementService.markSettled(id, utr, date);
    }

    @PostMapping("/simulate-payout")
    public Map<String, Object> simulatePayout() {
        return settlementService.simulateDuePayouts();
    }

    @PostMapping("/webhook/simulate")
    public PaymentSettlement simulateGatewayWebhook(@RequestBody Map<String, Object> payload) {
        String source = String.valueOf(payload.getOrDefault("source", "TURF_TOWN"));
        double amount = Double.parseDouble(String.valueOf(payload.getOrDefault("amount", 1200)));
        String title = String.valueOf(payload.getOrDefault("referenceTitle", "Webhook Simulated Collection"));
        String paymentMode = "TURF_TOWN".equalsIgnoreCase(source) ? "ONLINE_UPI" : "ONLINE_CARD";
        return settlementService.recordCollection(
                null,
                null,
                source,
                paymentMode,
                "TURF_BOOKING",
                title,
                LocalDate.now(),
                amount,
                "Simulated Webhook Event"
        );
    }
}
