package com.lavender.dto;

public class RevenueChartDto {
    private String date;
    private Double revenue;
    private Integer bookings;
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public Double getRevenue() { return revenue; }
    public void setRevenue(Double revenue) { this.revenue = revenue; }
    public Integer getBookings() { return bookings; }
    public void setBookings(Integer bookings) { this.bookings = bookings; }
}
