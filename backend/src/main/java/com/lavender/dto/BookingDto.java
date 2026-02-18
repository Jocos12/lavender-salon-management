package com.lavender.dto;

import java.time.LocalDate;

public class BookingDto {

    private Long id;
    private ServiceDto service;
    private UserDto stylist;
    private LocalDate date;
    private String timeSlot;
    private Integer duration;
    private String status;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private String notes;
    private String createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public ServiceDto getService() { return service; }
    public void setService(ServiceDto service) { this.service = service; }
    public UserDto getStylist() { return stylist; }
    public void setStylist(UserDto stylist) { this.stylist = stylist; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public String getTimeSlot() { return timeSlot; }
    public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }
    public Integer getDuration() { return duration; }
    public void setDuration(Integer duration) { this.duration = duration; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}
