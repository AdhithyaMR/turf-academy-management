package com.turfpro.turf.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

@Entity
@Table(name = "turfs")
public class Turf {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String name;

    @NotBlank
    private String sportTypes; // e.g. "Football / Box Cricket"

    private String surfaceType; // e.g. "FIFA Grade Artificial Grass"

    private int openHour = 6;
    private int closeHour = 23;

    @Positive
    private double weekdayHourlyRate;

    @Positive
    private double peakHourlyRate;

    private int peakStartHour = 17;
    private int peakEndHour = 22;

    @Positive
    private double weekendHourlyRate;

    private boolean active = true;

    public Turf() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getSportTypes() { return sportTypes; }
    public void setSportTypes(String sportTypes) { this.sportTypes = sportTypes; }

    public String getSurfaceType() { return surfaceType; }
    public void setSurfaceType(String surfaceType) { this.surfaceType = surfaceType; }

    public int getOpenHour() { return openHour; }
    public void setOpenHour(int openHour) { this.openHour = openHour; }

    public int getCloseHour() { return closeHour; }
    public void setCloseHour(int closeHour) { this.closeHour = closeHour; }

    public double getWeekdayHourlyRate() { return weekdayHourlyRate; }
    public void setWeekdayHourlyRate(double weekdayHourlyRate) { this.weekdayHourlyRate = weekdayHourlyRate; }

    public double getPeakHourlyRate() { return peakHourlyRate; }
    public void setPeakHourlyRate(double peakHourlyRate) { this.peakHourlyRate = peakHourlyRate; }

    public int getPeakStartHour() { return peakStartHour; }
    public void setPeakStartHour(int peakStartHour) { this.peakStartHour = peakStartHour; }

    public int getPeakEndHour() { return peakEndHour; }
    public void setPeakEndHour(int peakEndHour) { this.peakEndHour = peakEndHour; }

    public double getWeekendHourlyRate() { return weekendHourlyRate; }
    public void setWeekendHourlyRate(double weekendHourlyRate) { this.weekendHourlyRate = weekendHourlyRate; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
