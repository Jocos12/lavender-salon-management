package com.lavender.controller;

import com.lavender.entity.StylistCommission;
import com.lavender.entity.User;
import com.lavender.repository.StylistCommissionRepository;
import com.lavender.repository.UserRepository;
import com.lavender.security.AuthHelper;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/stylist/commissions")
public class StylistCommissionController {

    private final StylistCommissionRepository commissionRepository;
    private final UserRepository userRepository;
    private final AuthHelper authHelper;

    public StylistCommissionController(StylistCommissionRepository commissionRepository,
                                       UserRepository userRepository,
                                       AuthHelper authHelper) {
        this.commissionRepository = commissionRepository;
        this.userRepository = userRepository;
        this.authHelper = authHelper;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> getMyCommissions(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {
        Long userId = authHelper.getCurrentUserId();
        if (userId == null) return ResponseEntity.badRequest().build();

        User stylist = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        if (stylist.getRole() != User.Role.STYLIST) return ResponseEntity.badRequest().build();

        List<StylistCommission> commissions = from != null && to != null
                ? commissionRepository.findByStylistAndCreatedAtBetween(stylist, from, to)
                : commissionRepository.findByStylist(stylist);

        double total = commissions.stream().mapToDouble(StylistCommission::getCommissionAmount).sum();
        double serviceTotal = commissions.stream().mapToDouble(StylistCommission::getServiceAmount).sum();

        Map<String, Object> result = new HashMap<>();
        result.put("commissions", commissions.stream().map(this::toMap).collect(Collectors.toList()));
        result.put("totalCommission", total);
        result.put("totalServiceAmount", serviceTotal);
        result.put("commissionRate", stylist.getCommissionRate() != null ? stylist.getCommissionRate() : 15.0);
        return ResponseEntity.ok(result);
    }

    private Map<String, Object> toMap(StylistCommission sc) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", sc.getId());
        m.put("serviceAmount", sc.getServiceAmount());
        m.put("commissionRate", sc.getCommissionRate());
        m.put("commissionAmount", sc.getCommissionAmount());
        m.put("createdAt", sc.getCreatedAt());
        return m;
    }
}
