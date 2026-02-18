package com.lavender.dto;

public class TestimonialDto {

    private Long id;
    private String customerName;
    private String avatarUrl;
    private String timeText;
    private String text;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getAvatarUrl() { return avatarUrl; }
    public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
    public String getTimeText() { return timeText; }
    public void setTimeText(String timeText) { this.timeText = timeText; }
    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
}
