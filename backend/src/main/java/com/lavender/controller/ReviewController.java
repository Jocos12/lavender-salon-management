package com.lavender.controller;

import com.lavender.dto.ReviewRequest;
import com.lavender.entity.Review;
import com.lavender.security.AuthHelper;
import com.lavender.service.ReviewService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    private final ReviewService reviewService;
    private final AuthHelper authHelper;

    public ReviewController(ReviewService reviewService, AuthHelper authHelper) {
        this.reviewService = reviewService;
        this.authHelper = authHelper;
    }

    @PostMapping
    public ResponseEntity<Review> submit(@Valid @RequestBody ReviewRequest request) {
        return ResponseEntity.ok(reviewService.create(request, authHelper.getCurrentUserId()));
    }

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<List<Review>> getByBooking(@PathVariable Long bookingId) {
        return ResponseEntity.ok(reviewService.getByBooking(bookingId));
    }

    @GetMapping("/stylist/{stylistId}")
    public ResponseEntity<List<Review>> getByStylist(@PathVariable Long stylistId) {
        return ResponseEntity.ok(reviewService.getByStylist(stylistId));
    }
}
