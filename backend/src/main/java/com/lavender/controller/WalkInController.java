package com.lavender.controller;

import com.lavender.dto.WalkInDto;
import com.lavender.dto.WalkInRequest;
import com.lavender.entity.WalkIn;
import com.lavender.security.AuthHelper;
import com.lavender.service.ServiceService;
import com.lavender.service.UserService;
import com.lavender.service.WalkInService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/cashier/walk-ins")
public class WalkInController {

    private final WalkInService walkInService;
    private final AuthHelper authHelper;

    public WalkInController(WalkInService walkInService, AuthHelper authHelper) {
        this.walkInService = walkInService;
        this.authHelper = authHelper;
    }

    @PostMapping
    public ResponseEntity<WalkInDto> register(@Valid @RequestBody WalkInRequest request) {
        WalkIn w = walkInService.register(request, authHelper.getCurrentUserId());
        return ResponseEntity.ok(toDto(w));
    }

    @GetMapping
    public ResponseEntity<List<WalkInDto>> getByDate(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(walkInService.getByDate(date).stream().map(this::toDto).collect(Collectors.toList()));
    }

    @GetMapping("/range")
    public ResponseEntity<List<WalkInDto>> getByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ResponseEntity.ok(walkInService.getByDateRange(from, to).stream().map(this::toDto).collect(Collectors.toList()));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<WalkInDto> updateStatus(@PathVariable Long id, @RequestParam String status) {
        WalkIn w = walkInService.updateStatus(id, status);
        return ResponseEntity.ok(toDto(w));
    }

    private WalkInDto toDto(WalkIn w) {
        WalkInDto dto = new WalkInDto();
        dto.setId(w.getId());
        dto.setCustomerName(w.getCustomerName());
        dto.setCustomerPhone(w.getCustomerPhone());
        dto.setCustomerEmail(w.getCustomerEmail());
        dto.setService(w.getService() != null ? ServiceService.mapToDto(w.getService()) : null);
        dto.setStylist(w.getStylist() != null ? UserService.mapToDto(w.getStylist()) : null);
        dto.setDate(w.getDate());
        dto.setTimeSlot(w.getTimeSlot());
        dto.setStatus(w.getStatus() != null ? w.getStatus().name().toLowerCase().replace("_", "-") : null);
        return dto;
    }
}
