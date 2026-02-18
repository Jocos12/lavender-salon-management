package com.lavender.dto;

public class PaymentRequest {

    private Long bookingId;
    private Long orderId;
    private Double amount;
    private String paymentMethod;
    private Long cashierId;
    private Boolean generateInvoice;

    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
    public Long getOrderId() { return orderId; }
    public void setOrderId(Long orderId) { this.orderId = orderId; }
    public Double getAmount() { return amount; }
    public void setAmount(Double amount) { this.amount = amount; }
    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
    public Long getCashierId() { return cashierId; }
    public void setCashierId(Long cashierId) { this.cashierId = cashierId; }
    public Boolean getGenerateInvoice() { return generateInvoice; }
    public void setGenerateInvoice(Boolean generateInvoice) { this.generateInvoice = generateInvoice; }
}
