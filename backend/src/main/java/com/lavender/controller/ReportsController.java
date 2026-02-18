package com.lavender.controller;

import com.lavender.dto.*;
import com.lavender.service.ReportsService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportsController {

    private final ReportsService reportsService;

    public ReportsController(ReportsService reportsService) {
        this.reportsService = reportsService;
    }

    @GetMapping("/revenue")
    public ResponseEntity<List<RevenueChartDto>> getRevenueChart(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ResponseEntity.ok(reportsService.getRevenueChartData(from, to));
    }

    @GetMapping("/service-performance")
    public ResponseEntity<List<ServicePerformanceDto>> getServicePerformance() {
        return ResponseEntity.ok(reportsService.getServicePerformance());
    }

    @GetMapping("/stylist-performance")
    public ResponseEntity<List<StylistPerformanceDto>> getStylistPerformance() {
        return ResponseEntity.ok(reportsService.getStylistPerformance());
    }

    @GetMapping("/booking-analytics")
    public ResponseEntity<BookingAnalyticsDto> getBookingAnalytics() {
        return ResponseEntity.ok(reportsService.getBookingAnalytics());
    }

    @GetMapping("/customer-insights")
    public ResponseEntity<CustomerInsightDto> getCustomerInsights() {
        return ResponseEntity.ok(reportsService.getCustomerInsights());
    }

    @GetMapping("/cashier-activities")
    public ResponseEntity<List<CashierActivityDto>> getCashierActivities() {
        return ResponseEntity.ok(reportsService.getCashierActivities());
    }

    @GetMapping("/daily-closures")
    public ResponseEntity<List<DailyClosureDto>> getDailyClosures(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ResponseEntity.ok(reportsService.getDailyClosures(from, to));
    }

    @GetMapping("/dashboard-stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        return ResponseEntity.ok(reportsService.getDashboardStats());
    }
}
