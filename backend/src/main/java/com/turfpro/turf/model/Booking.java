package com.turfpro.turf.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "turf_id")
    private Turf turf;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "customer_id")
    private Customer customer;

    @Column(nullable = false)
    private LocalDate bookingDate;

    private int startHour;
    private int durationHours = 1;

    private String bookingType = "STANDARD"; // STANDARD, GROUP, PACKAGE, COMMUNITY_GAME
    private String bookingChannel = "OFFLINE_DESK"; // ONLINE_PORTAL, OFFLINE_DESK, TURF_TOWN
    private String paymentMode = "CASH"; // ONLINE_UPI, ONLINE_CARD, CASH, OFFLINE_UPI, CARD
    private String status = "CONFIRMED"; // CONFIRMED, COMPLETED, CANCELLED

    private double grossAmount;
    private double discountAmount;
    private double netAmount;
    private double paidAmount;

    private String promoCode;
    private Integer maxPlayers;
    private Integer joinedPlayers;
    private Double perPlayerFee;
    private String communityTitle;
    private String notes;

    private LocalDateTime createdAt = LocalDateTime.now();

    public Booking() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Turf getTurf() { return turf; }
    public void setTurf(Turf turf) { this.turf = turf; }

    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }

    public LocalDate getBookingDate() { return bookingDate; }
    public void setBookingDate(LocalDate bookingDate) { this.bookingDate = bookingDate; }

    public int getStartHour() { return startHour; }
    public void setStartHour(int startHour) { this.startHour = startHour; }

    public int getDurationHours() { return durationHours; }
    public void setDurationHours(int durationHours) { this.durationHours = durationHours; }

    public String getBookingType() { return bookingType; }
    public void setBookingType(String bookingType) { this.bookingType = bookingType; }

    public String getBookingChannel() { return bookingChannel; }
    public void setBookingChannel(String bookingChannel) { this.bookingChannel = bookingChannel; }

    public String getPaymentMode() { return paymentMode; }
    public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public double getGrossAmount() { return grossAmount; }
    public void setGrossAmount(double grossAmount) { this.grossAmount = grossAmount; }

    public double getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(double discountAmount) { this.discountAmount = discountAmount; }

    public double getNetAmount() { return netAmount; }
    public void setNetAmount(double netAmount) { this.netAmount = netAmount; }

    public double getPaidAmount() { return paidAmount; }
    public void setPaidAmount(double paidAmount) { this.paidAmount = paidAmount; }

    public String getPromoCode() { return promoCode; }
    public void setPromoCode(String promoCode) { this.promoCode = promoCode; }

    public Integer getMaxPlayers() { return maxPlayers; }
    public void setMaxPlayers(Integer maxPlayers) { this.maxPlayers = maxPlayers; }

    public Integer getJoinedPlayers() { return joinedPlayers; }
    public void setJoinedPlayers(Integer joinedPlayers) { this.joinedPlayers = joinedPlayers; }

    public Double getPerPlayerFee() { return perPlayerFee; }
    public void setPerPlayerFee(Double perPlayerFee) { this.perPlayerFee = perPlayerFee; }

    public String getCommunityTitle() { return communityTitle; }
    public void setCommunityTitle(String communityTitle) { this.communityTitle = communityTitle; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
