package com.turfpro.turf.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import java.time.LocalDate;

@Entity
@Table(name = "expenses")
public class Expense {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate expenseDate = LocalDate.now();

    @NotBlank
    private String category; // COACH_SALARY, STAFF_SALARY, ELECTRICITY, MAINTENANCE, EQUIPMENT, OTHER

    @NotBlank
    private String title;

    @Positive
    private double amount;

    private String paymentMode = "OFFLINE_UPI"; // CASH, OFFLINE_UPI, BANK_TRANSFER
    private String vendorOrPerson;
    private String notes;

    public Expense() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LocalDate getExpenseDate() { return expenseDate; }
    public void setExpenseDate(LocalDate expenseDate) { this.expenseDate = expenseDate; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public double getAmount() { return amount; }
    public void setAmount(double amount) { this.amount = amount; }

    public String getPaymentMode() { return paymentMode; }
    public void setPaymentMode(String paymentMode) { this.paymentMode = paymentMode; }

    public String getVendorOrPerson() { return vendorOrPerson; }
    public void setVendorOrPerson(String vendorOrPerson) { this.vendorOrPerson = vendorOrPerson; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
