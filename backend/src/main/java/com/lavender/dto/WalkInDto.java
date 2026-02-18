package com.lavender.dto;

import java.time.LocalDate;

public class WalkInDto {

    private Long id;
    private String customerName;
    private String customerPhone;
    private String customerEmail;
    private ServiceDto service;
    private UserDto stylist;
    private LocalDate date;
    private String timeSlot;
    private String status;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }
    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
    public ServiceDto getService() { return service; }
    public void setService(ServiceDto service) { this.service = service; }
    public UserDto getStylist() { return stylist; }
    public void setStylist(UserDto stylist) { this.stylist = stylist; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public String getTimeSlot() { return timeSlot; }
    public void setTimeSlot(String timeSlot) { this.timeSlot = timeSlot; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
