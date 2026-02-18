package com.lavender.dto;

public class CashierActivityDto {
    private Long cashierId;
    private String cashierName;
    private Double totalCashIn;
    private Double manualPayments;
    private Double cardPayments;
    private Double mobilePayments;
    private Double totalCollected;
    private Double expectedAmount;
    private Double variance;
    private Integer transactionCount;
    public Long getCashierId() { return cashierId; }
    public void setCashierId(Long cashierId) { this.cashierId = cashierId; }
    public String getCashierName() { return cashierName; }
    public void setCashierName(String cashierName) { this.cashierName = cashierName; }
    public Double getTotalCashIn() { return totalCashIn; }
    public void setTotalCashIn(Double totalCashIn) { this.totalCashIn = totalCashIn; }
    public Double getManualPayments() { return manualPayments; }
    public void setManualPayments(Double manualPayments) { this.manualPayments = manualPayments; }
    public Double getCardPayments() { return cardPayments; }
    public void setCardPayments(Double cardPayments) { this.cardPayments = cardPayments; }
    public Double getMobilePayments() { return mobilePayments; }
    public void setMobilePayments(Double mobilePayments) { this.mobilePayments = mobilePayments; }
    public Double getTotalCollected() { return totalCollected; }
    public void setTotalCollected(Double totalCollected) { this.totalCollected = totalCollected; }
    public Double getExpectedAmount() { return expectedAmount; }
    public void setExpectedAmount(Double expectedAmount) { this.expectedAmount = expectedAmount; }
    public Double getVariance() { return variance; }
    public void setVariance(Double variance) { this.variance = variance; }
    public Integer getTransactionCount() { return transactionCount; }
    public void setTransactionCount(Integer transactionCount) { this.transactionCount = transactionCount; }
}
