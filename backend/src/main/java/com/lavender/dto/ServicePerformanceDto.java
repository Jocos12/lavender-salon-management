package com.lavender.dto;

public class ServicePerformanceDto {
    private Long id;
    private String serviceName;
    private String category;
    private Double revenue;
    private Integer bookingCount;
    private Integer avgDuration;
    private Double profitMargin;
    private Integer rank;
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getServiceName() { return serviceName; }
    public void setServiceName(String serviceName) { this.serviceName = serviceName; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public Double getRevenue() { return revenue; }
    public void setRevenue(Double revenue) { this.revenue = revenue; }
    public Integer getBookingCount() { return bookingCount; }
    public void setBookingCount(Integer bookingCount) { this.bookingCount = bookingCount; }
    public Integer getAvgDuration() { return avgDuration; }
    public void setAvgDuration(Integer avgDuration) { this.avgDuration = avgDuration; }
    public Double getProfitMargin() { return profitMargin; }
    public void setProfitMargin(Double profitMargin) { this.profitMargin = profitMargin; }
    public Integer getRank() { return rank; }
    public void setRank(Integer rank) { this.rank = rank; }
}
