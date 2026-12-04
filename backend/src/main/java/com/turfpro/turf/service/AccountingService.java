package com.turfpro.turf.service;

import com.turfpro.turf.model.*;
import com.turfpro.turf.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
public class AccountingService {

    private final BookingRepository bookingRepository;
    private final AcademyFeeInvoiceRepository invoiceRepository;
    private final ExpenseRepository expenseRepository;
    private final PaymentSettlementRepository settlementRepository;
    private final CoachRepository coachRepository;

    public AccountingService(
            BookingRepository bookingRepository,
            AcademyFeeInvoiceRepository invoiceRepository,
            ExpenseRepository expenseRepository,
            PaymentSettlementRepository settlementRepository,
            CoachRepository coachRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.invoiceRepository = invoiceRepository;
        this.expenseRepository = expenseRepository;
        this.settlementRepository = settlementRepository;
        this.coachRepository = coachRepository;
    }

    public Map<String, Object> getFinancialSummary(LocalDate start, LocalDate end) {
        LocalDate from = start != null ? start : LocalDate.now().withDayOfMonth(1);
        LocalDate to = end != null ? end : LocalDate.now();

        List<Booking> bookings = bookingRepository.findByBookingDateBetweenOrderByBookingDateDescStartHourAsc(from, to)
                .stream().filter(b -> !"CANCELLED".equals(b.getStatus())).toList();

        double turfOnline = 0;
        double turfOffline = 0;
        for (Booking b : bookings) {
            boolean isOnline = "ONLINE_PORTAL".equals(b.getBookingChannel())
                    || "TURF_TOWN".equals(b.getBookingChannel())
                    || (b.getPaymentMode() != null && b.getPaymentMode().startsWith("ONLINE"));
            if (isOnline) {
                turfOnline += b.getPaidAmount();
            } else {
                turfOffline += b.getPaidAmount();
            }
        }

        List<AcademyFeeInvoice> invoices = invoiceRepository.findAllByOrderByDueDateDescIdDesc();
        double cricketFeesCollected = 0;
        double footballFeesCollected = 0;
        double academyOnline = 0;
        double academyOffline = 0;
        double pendingAcademyFees = 0;

        for (AcademyFeeInvoice inv : invoices) {
            double balance = Math.max(0, inv.getAmount() - inv.getPaidAmount());
            if (!"PAID".equals(inv.getStatus())) {
                pendingAcademyFees += balance;
            }
            if (inv.getPaidDate() != null && !inv.getPaidDate().isBefore(from) && !inv.getPaidDate().isAfter(to)) {
                if ("FOOTBALL".equalsIgnoreCase(inv.getStudent().getSport())) {
                    footballFeesCollected += inv.getPaidAmount();
                } else {
                    cricketFeesCollected += inv.getPaidAmount();
                }
                if (inv.getPaymentMode() != null && inv.getPaymentMode().startsWith("ONLINE")) {
                    academyOnline += inv.getPaidAmount();
                } else {
                    academyOffline += inv.getPaidAmount();
                }
            }
        }

        List<Expense> expenses = expenseRepository.findByExpenseDateBetweenOrderByExpenseDateDesc(from, to);
        double totalExpenses = 0;
        Map<String, Double> expensesByCategory = new LinkedHashMap<>();
        for (Expense e : expenses) {
            totalExpenses += e.getAmount();
            expensesByCategory.merge(e.getCategory(), e.getAmount(), Double::sum);
        }

        List<PaymentSettlement> allSettlements = settlementRepository.findAllByOrderByCollectionDateDescIdDesc();
        double pendingBankSettlements = allSettlements.stream()
                .filter(s -> "PENDING".equals(s.getSettlementStatus()) || "EXPECTED_TODAY".equals(s.getSettlementStatus()))
                .mapToDouble(PaymentSettlement::getNetReceivable).sum();
        double gatewayFeesDeducted = allSettlements.stream()
                .filter(s -> s.getCollectionDate() != null && !s.getCollectionDate().isBefore(from) && !s.getCollectionDate().isAfter(to))
                .mapToDouble(PaymentSettlement::getFeeAmount).sum();

        double totalTurfRevenue = turfOnline + turfOffline;
        double totalAcademyRevenue = cricketFeesCollected + footballFeesCollected;
        double totalIncome = totalTurfRevenue + totalAcademyRevenue;
        double netProfit = totalIncome - totalExpenses - gatewayFeesDeducted;

        // Build daily cashflow series for charts
        Map<LocalDate, double[]> dailyMap = new TreeMap<>();
        for (LocalDate d = from; !d.isAfter(to); d = d.plusDays(1)) {
            dailyMap.put(d, new double[]{0.0, 0.0});
        }
        for (Booking b : bookings) {
            dailyMap.computeIfAbsent(b.getBookingDate(), k -> new double[]{0.0, 0.0})[0] += b.getPaidAmount();
        }
        for (AcademyFeeInvoice inv : invoices) {
            if (inv.getPaidDate() != null && !inv.getPaidDate().isBefore(from) && !inv.getPaidDate().isAfter(to)) {
                dailyMap.computeIfAbsent(inv.getPaidDate(), k -> new double[]{0.0, 0.0})[0] += inv.getPaidAmount();
            }
        }
        for (Expense e : expenses) {
            dailyMap.computeIfAbsent(e.getExpenseDate(), k -> new double[]{0.0, 0.0})[1] += e.getAmount();
        }

        List<Map<String, Object>> dailyTrend = new ArrayList<>();
        for (Map.Entry<LocalDate, double[]> entry : dailyMap.entrySet()) {
            dailyTrend.add(Map.of(
                    "date", entry.getKey().toString(),
                    "income", round2(entry.getValue()[0]),
                    "expense", round2(entry.getValue()[1])
            ));
        }

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("startDate", from);
        summary.put("endDate", to);
        summary.put("totalIncome", round2(totalIncome));
        summary.put("totalExpenses", round2(totalExpenses));
        summary.put("gatewayFeesDeducted", round2(gatewayFeesDeducted));
        summary.put("netProfit", round2(netProfit));
        summary.put("turfRevenue", round2(totalTurfRevenue));
        summary.put("turfOnline", round2(turfOnline));
        summary.put("turfOffline", round2(turfOffline));
        summary.put("academyRevenue", round2(totalAcademyRevenue));
        summary.put("cricketFeesCollected", round2(cricketFeesCollected));
        summary.put("footballFeesCollected", round2(footballFeesCollected));
        summary.put("onlineIncomeTotal", round2(turfOnline + academyOnline));
        summary.put("offlineIncomeTotal", round2(turfOffline + academyOffline));
        summary.put("pendingAcademyFees", round2(pendingAcademyFees));
        summary.put("pendingBankSettlements", round2(pendingBankSettlements));
        summary.put("expensesByCategory", expensesByCategory);
        summary.put("dailyTrend", dailyTrend);
        summary.put("monthlyCoachPayrollEstimate", coachRepository.findAll().stream()
                .filter(Coach::isActive).mapToDouble(Coach::getMonthlySalary).sum());
        return summary;
    }

    private double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}
