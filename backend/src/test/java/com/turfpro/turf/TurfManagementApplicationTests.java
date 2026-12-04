package com.turfpro.turf;

import com.turfpro.turf.model.AcademyFeeInvoice;
import com.turfpro.turf.model.Booking;
import com.turfpro.turf.model.ReminderLog;
import com.turfpro.turf.repository.AcademyFeeInvoiceRepository;
import com.turfpro.turf.repository.TurfRepository;
import com.turfpro.turf.service.AcademyService;
import com.turfpro.turf.service.AccountingService;
import com.turfpro.turf.service.BookingService;
import com.turfpro.turf.service.SettlementService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:turftestdb;DB_CLOSE_DELAY=-1"
})
class TurfManagementApplicationTests {

    @Autowired private WebApplicationContext webApplicationContext;
    @Autowired private TurfRepository turfRepository;
    @Autowired private BookingService bookingService;
    @Autowired private SettlementService settlementService;
    @Autowired private AcademyService academyService;
    @Autowired private AcademyFeeInvoiceRepository invoiceRepository;
    @Autowired private AccountingService accountingService;

    @Test
    void contextLoadsAndSeededDataWorksEndToEnd() {
        assertTrue(turfRepository.count() >= 3, "Seeded turfs should exist");

        Long turfId = turfRepository.findAll().get(0).getId();
        LocalDate futureDate = LocalDate.now().plusDays(5);

        Booking created = bookingService.createBooking(Map.of(
                "turfId", turfId,
                "bookingDate", futureDate.toString(),
                "startHour", 10,
                "durationHours", 2,
                "customerName", "Test Captain",
                "customerPhone", "9000011111",
                "bookingChannel", "ONLINE_PORTAL",
                "paymentMode", "ONLINE_UPI",
                "promoCode", "TURF10"
        ));
        assertNotNull(created.getId());
        assertTrue(created.getDiscountAmount() > 0);

        assertThrows(IllegalStateException.class, () -> bookingService.createBooking(Map.of(
                "turfId", turfId,
                "bookingDate", futureDate.toString(),
                "startHour", 11,
                "durationHours", 1,
                "customerName", "Overlap Player",
                "customerPhone", "9000022222"
        )));

        Map<String, Object> summary = settlementService.getSummary();
        assertTrue((Double) summary.get("totalOnlineGross") > 0);
        Map<String, Object> payout = settlementService.simulateDuePayouts();
        assertNotNull(payout.get("batchUtr"));

        List<ReminderLog> logs = academyService.sendAutomatedFeeReminders("WHATSAPP", null);
        assertFalse(logs.isEmpty(), "Pending/overdue invoices should trigger simulated reminders");

        AcademyFeeInvoice pendingInv = invoiceRepository.findAll().stream()
                .filter(i -> !"PAID".equals(i.getStatus()))
                .findFirst()
                .orElseThrow();
        AcademyFeeInvoice paid = academyService.recordFeePayment(
                pendingInv.getId(), pendingInv.getAmount() - pendingInv.getPaidAmount(), "OFFLINE_UPI");
        assertEquals("PAID", paid.getStatus());

        Map<String, Object> acc = accountingService.getFinancialSummary(LocalDate.now().withDayOfMonth(1), LocalDate.now().plusDays(10));
        assertTrue((Double) acc.get("totalIncome") > 0);
        assertNotNull(acc.get("dailyTrend"));
    }

    @Test
    void restControllersRespondCleanly() throws Exception {
        MockMvc mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext).build();

        mockMvc.perform(get("/api/turfs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").exists());

        mockMvc.perform(get("/api/settlements/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalOnlineGross").isNumber());

        mockMvc.perform(get("/api/accounting/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalIncome").isNumber());

        mockMvc.perform(get("/api/academy/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").exists());

        mockMvc.perform(post("/api/settlements/webhook/simulate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"source\":\"TURF_TOWN\",\"amount\":1500,\"referenceTitle\":\"Test Webhook\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.source").value("TURF_TOWN"))
                .andExpect(jsonPath("$.feePercent").value(1.0));
    }
}
