package com.turfpro.turf.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

@Entity
@Table(name = "academy_batches")
public class AcademyBatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String name;

    @NotBlank
    private String sport = "CRICKET"; // CRICKET, FOOTBALL

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "coach_id")
    private Coach coach;

    private String scheduleDays; // e.g. "Mon, Wed, Fri"
    private String timeSlot; // e.g. "06:30 AM - 08:00 AM"
    private double monthlyFee;
    private double quarterlyFee;
    private int maxStudents = 20;
    private boolean active = true;

    public AcademyBatch() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSport() { return sport; }
    public void setSport(String sport) { this.sport = sport; }

    public Coach getCoach() { return coach; }
    public void setCoach(Coach coach) { this.coach = coach; }

    public String getScheduleDays() { return scheduleDays; }
    public void setScheduleDays(String scheduleDays) { this.scheduleDays = scheduleDays; }

    public String getTimeSlot() { return timeSlot; }
    public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }

    public double getMonthlyFee() { return monthlyFee; }
    public void setMonthlyFee(double monthlyFee) { this.monthlyFee = monthlyFee; }

    public double getQuarterlyFee() { return quarterlyFee; }
    public void setQuarterlyFee(double quarterlyFee) { this.quarterlyFee = quarterlyFee; }

    public int getMaxStudents() { return maxStudents; }
    public void setMaxStudents(int maxStudents) { this.maxStudents = maxStudents; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
