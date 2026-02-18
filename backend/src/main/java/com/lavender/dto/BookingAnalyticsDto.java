package com.lavender.dto;

public class BookingAnalyticsDto {
    private Integer total;
    private Integer completed;
    private Integer pending;
    private Integer cancelled;
    private Integer noShows;
    private Double completedPercentage;
    private Double pendingPercentage;
    private Double cancelledPercentage;
    private Double noShowPercentage;
    public Integer getTotal() { return total; }
    public void setTotal(Integer total) { this.total = total; }
    public Integer getCompleted() { return completed; }
    public void setCompleted(Integer completed) { this.completed = completed; }
    public Integer getPending() { return pending; }
    public void setPending(Integer pending) { this.pending = pending; }
    public Integer getCancelled() { return cancelled; }
    public void setCancelled(Integer cancelled) { this.cancelled = cancelled; }
    public Integer getNoShows() { return noShows; }
    public void setNoShows(Integer noShows) { this.noShows = noShows; }
    public Double getCompletedPercentage() { return completedPercentage; }
    public void setCompletedPercentage(Double completedPercentage) { this.completedPercentage = completedPercentage; }
    public Double getPendingPercentage() { return pendingPercentage; }
    public void setPendingPercentage(Double pendingPercentage) { this.pendingPercentage = pendingPercentage; }
    public Double getCancelledPercentage() { return cancelledPercentage; }
    public void setCancelledPercentage(Double cancelledPercentage) { this.cancelledPercentage = cancelledPercentage; }
    public Double getNoShowPercentage() { return noShowPercentage; }
    public void setNoShowPercentage(Double noShowPercentage) { this.noShowPercentage = noShowPercentage; }
}
