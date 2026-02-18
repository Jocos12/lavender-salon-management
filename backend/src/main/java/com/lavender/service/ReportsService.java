package com.lavender.service;

import com.lavender.dto.*;
import com.lavender.entity.Booking;
import com.lavender.entity.User;
import com.lavender.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportsService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final ServiceRepository serviceRepository;
    private final DailyClosureRepository dailyClosureRepository;

    public ReportsService(BookingRepository bookingRepository, UserRepository userRepository,
                          ServiceRepository serviceRepository, DailyClosureRepository dailyClosureRepository) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.serviceRepository = serviceRepository;
        this.dailyClosureRepository = dailyClosureRepository;
    }

    public List<RevenueChartDto> getRevenueChartData(LocalDate from, LocalDate to) {
        if (from == null) from = LocalDate.now().minusDays(30);
        if (to == null) to = LocalDate.now();
        List<RevenueChartDto> result = new ArrayList<>();
        for (LocalDate d = from; !d.isAfter(to); d = d.plusDays(1)) {
            RevenueChartDto r = new RevenueChartDto();
            r.setDate(d.toString());
            r.setRevenue(0.0);
            r.setBookings(0);
            result.add(r);
        }
        return result;
    }

    public List<ServicePerformanceDto> getServicePerformance() {
        List<ServicePerformanceDto> result = new ArrayList<>();
        for (var s : serviceRepository.findAll()) {
            ServicePerformanceDto d = new ServicePerformanceDto();
            d.setId(s.getId());
            d.setServiceName(s.getName());
            d.setCategory(s.getCategory());
            d.setRevenue(0.0);
            d.setBookingCount(0);
            d.setAvgDuration(s.getDuration());
            d.setProfitMargin(65.0);
            d.setRank(1);
            result.add(d);
        }
        return result;
    }

    public List<StylistPerformanceDto> getStylistPerformance() {
        List<User> stylists = userRepository.findByRole(User.Role.STYLIST);
        List<StylistPerformanceDto> result = new ArrayList<>();
        int rank = 1;
        for (User u : stylists) {
            StylistPerformanceDto d = new StylistPerformanceDto();
            d.setId(u.getId());
            d.setName(u.getFirstName() + " " + u.getLastName());
            d.setAvatar(u.getPhoto());
            d.setTotalRevenue(0.0);
            d.setAvgRating(u.getRating() != null ? u.getRating() : 0);
            d.setBookingCount(0);
            d.setCancelledCount(0);
            d.setCompletedCount(0);
            d.setSpecialties(u.getSpecialties() != null ? new ArrayList<>(u.getSpecialties()) : List.of());
            d.setRank(rank++);
            result.add(d);
        }
        return result;
    }

    public BookingAnalyticsDto getBookingAnalytics() {
        long total = bookingRepository.count();
        long completed = bookingRepository.findByStatus(Booking.BookingStatus.COMPLETED).size();
        long pending = bookingRepository.findByStatus(Booking.BookingStatus.PENDING).size()
                + bookingRepository.findByStatus(Booking.BookingStatus.CONFIRMED).size();
        long cancelled = bookingRepository.findByStatus(Booking.BookingStatus.CANCELLED).size();
        long noShows = bookingRepository.findByStatus(Booking.BookingStatus.NO_SHOW).size();

        BookingAnalyticsDto d = new BookingAnalyticsDto();
        d.setTotal((int) total);
        d.setCompleted((int) completed);
        d.setPending((int) pending);
        d.setCancelled((int) cancelled);
        d.setNoShows((int) noShows);
        d.setCompletedPercentage(total > 0 ? (completed * 100.0 / total) : 0);
        d.setPendingPercentage(total > 0 ? (pending * 100.0 / total) : 0);
        d.setCancelledPercentage(total > 0 ? (cancelled * 100.0 / total) : 0);
        d.setNoShowPercentage(total > 0 ? (noShows * 100.0 / total) : 0);
        return d;
    }

    public CustomerInsightDto getCustomerInsights() {
        long total = userRepository.findByRole(User.Role.CUSTOMER).size();
        CustomerInsightDto d = new CustomerInsightDto();
        d.setTotalCustomers((int) total);
        d.setNewCustomers(0);
        d.setReturningCustomers((int) total);
        d.setVipCustomers(0);
        d.setSatisfactionScore(4.7);
        d.setChurnRate(8.5);
        d.setAvgLifetimeValue(285000.0);
        return d;
    }

    public List<CashierActivityDto> getCashierActivities() {
        List<User> cashiers = userRepository.findByRole(User.Role.CASHIER);
        List<CashierActivityDto> result = new ArrayList<>();
        for (User c : cashiers) {
            CashierActivityDto d = new CashierActivityDto();
            d.setCashierId(c.getId());
            d.setCashierName(c.getFirstName() + " " + c.getLastName());
            d.setTotalCashIn(0.0);
            d.setManualPayments(0.0);
            d.setCardPayments(0.0);
            d.setMobilePayments(0.0);
            d.setTotalCollected(0.0);
            d.setExpectedAmount(0.0);
            d.setVariance(0.0);
            d.setTransactionCount(0);
            result.add(d);
        }
        return result;
    }

    public List<DailyClosureDto> getDailyClosures(LocalDate from, LocalDate to) {
        if (from == null && to == null) {
            return dailyClosureRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
        }
        if (from == null) from = LocalDate.now().minusMonths(1);
        if (to == null) to = LocalDate.now();
        return dailyClosureRepository.findByDateBetween(from, to).stream().map(this::toDto).collect(Collectors.toList());
    }

    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalBookings", bookingRepository.count());
        stats.put("totalServices", serviceRepository.count());
        stats.put("stylistCount", userRepository.findByRole(User.Role.STYLIST).size());
        return stats;
    }

    private DailyClosureDto toDto(com.lavender.entity.DailyClosure dc) {
        DailyClosureDto d = new DailyClosureDto();
        d.setId(dc.getId());
        d.setDate(dc.getDate());
        d.setCashierId(dc.getCashier().getId());
        d.setCashierName(dc.getCashier().getFirstName() + " " + dc.getCashier().getLastName());
        d.setOpeningBalance(dc.getOpeningBalance());
        d.setClosingBalance(dc.getClosingBalance());
        d.setTotalSales(dc.getTotalSales());
        d.setTotalExpenses(dc.getTotalExpenses());
        d.setVariance(dc.getVariance());
        d.setStatus(dc.getStatus().name().toLowerCase());
        return d;
    }
}
