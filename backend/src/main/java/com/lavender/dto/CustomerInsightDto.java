package com.lavender.dto;

public class CustomerInsightDto {
    private Integer totalCustomers;
    private Integer newCustomers;
    private Integer returningCustomers;
    private Integer vipCustomers;
    private Double satisfactionScore;
    private Double churnRate;
    private Double avgLifetimeValue;
    public Integer getTotalCustomers() { return totalCustomers; }
    public void setTotalCustomers(Integer totalCustomers) { this.totalCustomers = totalCustomers; }
    public Integer getNewCustomers() { return newCustomers; }
    public void setNewCustomers(Integer newCustomers) { this.newCustomers = newCustomers; }
    public Integer getReturningCustomers() { return returningCustomers; }
    public void setReturningCustomers(Integer returningCustomers) { this.returningCustomers = returningCustomers; }
    public Integer getVipCustomers() { return vipCustomers; }
    public void setVipCustomers(Integer vipCustomers) { this.vipCustomers = vipCustomers; }
    public Double getSatisfactionScore() { return satisfactionScore; }
    public void setSatisfactionScore(Double satisfactionScore) { this.satisfactionScore = satisfactionScore; }
    public Double getChurnRate() { return churnRate; }
    public void setChurnRate(Double churnRate) { this.churnRate = churnRate; }
    public Double getAvgLifetimeValue() { return avgLifetimeValue; }
    public void setAvgLifetimeValue(Double avgLifetimeValue) { this.avgLifetimeValue = avgLifetimeValue; }
}
