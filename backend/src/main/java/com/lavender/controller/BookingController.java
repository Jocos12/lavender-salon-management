package com.lavender.controller;

import com.lavender.dto.BookingDto;
import com.lavender.dto.BookingRequest;
import com.lavender.dto.UserDto;
import com.lavender.dto.TimeSlotDto;
import com.lavender.service.BookingService;
import com.lavender.service.UserService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/booking")
public class BookingController {

    private final BookingService bookingService;
    private final UserService userService;

    public BookingController(BookingService bookingService, UserService userService) {
        this.bookingService = bookingService;
        this.userService = userService;
    }

    @PostMapping
    public ResponseEntity<BookingDto> create(@Valid @RequestBody BookingRequest request) {
        return ResponseEntity.ok(bookingService.create(request));
    }

    @GetMapping("/time-slots")
    public ResponseEntity<List<TimeSlotDto>> getTimeSlots(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam Long serviceId) {
        return ResponseEntity.ok(bookingService.getAvailableTimeSlots(date, serviceId));
    }

    @GetMapping("/available-stylists")
    public ResponseEntity<List<UserDto>> getAvailableStylists(
            @RequestParam Long serviceId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam String timeSlot) {
        return ResponseEntity.ok(bookingService.getAvailableStylistsForSlot(serviceId, date, timeSlot));
    }

    @GetMapping("/stylist/{stylistId}")
    public ResponseEntity<List<BookingDto>> getByStylist(
            @PathVariable Long stylistId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(bookingService.getByStylistAndDate(stylistId, date));
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<BookingDto>> getByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(bookingService.getByCustomer(customerId));
    }
}
