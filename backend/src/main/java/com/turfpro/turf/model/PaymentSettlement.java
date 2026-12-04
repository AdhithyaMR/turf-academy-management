package com.turfpro.turf.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "payment_settlements")
public class PaymentSettlement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long bookingId;
    private Long academyFeeId;

    private String source; // DIRECT_ONLINE, TURF_TOWN, OFFLINE_CASH, OFFLINE_UPI, OFFLINE_CARD
    private String paymentType; // TURF_BOOKING, ACADEMY_FEE, COMMUNITY_JOIN
    private String referenceTitle;

    private LocalDate collectionDate;
    private LocalDateTime collectionTimestamp = LocalDateTime.now();

    private double grossAmount;
    private double feePercent;
    private double feeAmount;
    private double netReceivable;

    private LocalDate expectedCreditDate;
    private LocalDate actualCreditDate;

    private String settlementStatus; // PENDING, EXPECTED_TODAY, SETTLED, OFFLINE_COLLECTED
    private String bankUtr;
    private String gatewayPaymentId;
    private String notes;

    public PaymentSettlement() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }

    public Long getAcademyFeeId() { return academyFeeId; }
    public void setAcademyFeeId(Long academyFeeId) { this.academyFeeId = academyFeeId; }

    public String getSource() { return source; }
    public void setSource(String source) { this.source = source; }

    public String getPaymentType() { return paymentType; }
    public void setPaymentType(String paymentType) { this.paymentType = paymentType; }

    public String getReferenceTitle() { return referenceTitle; }
    public void setReferenceTitle(String referenceTitle) { this.referenceTitle = referenceTitle; }

    public LocalDate getCollectionDate() { return collectionDate; }
    public void setCollectionDate(LocalDate collectionDate) { this.collectionDate = collectionDate; }

    public LocalDateTime getCollectionTimestamp() { return collectionTimestamp; }
    public void setCollectionTimestamp(LocalDateTime collectionTimestamp) { this.collectionTimestamp = collectionTimestamp; }

    public double getGrossAmount() { return grossAmount; }
    public void setGrossAmount(double grossAmount) { this.grossAmount = grossAmount; }

    public double getFeePercent() { return feePercent; }
    public void setFeePercent(double feePercent) { this.feePercent = feePercent; }

    public double getFeeAmount() { return feeAmount; }
    public void setFeeAmount(double feeAmount) { this.feeAmount = feeAmount; }

    public double getNetReceivable() { return netReceivable; }
    public void setNetReceivable(double netReceivable) { this.netReceivable = netReceivable; }

    public LocalDate getExpectedCreditDate() { return expectedCreditDate; }
    public void setExpectedCreditDate(LocalDate expectedCreditDate) { this.expectedCreditDate = expectedCreditDate; }

    public LocalDate getActualCreditDate() { return actualCreditDate; }
    public void setActualCreditDate(LocalDate actualCreditDate) { this.actualCreditDate = actualCreditDate; }

    public String getSettlementStatus() { return settlementStatus; }
    public void setSettlementStatus(String settlementStatus) { this.settlementStatus = settlementStatus; }

    public String getBankUtr() { return bankUtr; }
    public void setBankUtr(String bankUtr) { this.bankUtr = bankUtr; }

    public String getGatewayPaymentId() { return gatewayPaymentId; }
    public void setGatewayPaymentId(String gatewayPaymentId) { this.gatewayPaymentId = gatewayPaymentId; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
