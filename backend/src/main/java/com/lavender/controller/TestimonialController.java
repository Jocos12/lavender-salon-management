package com.lavender.controller;

import com.lavender.dto.TestimonialDto;
import com.lavender.service.TestimonialService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/testimonials")
public class TestimonialController {

    private final TestimonialService testimonialService;

    public TestimonialController(TestimonialService testimonialService) {
        this.testimonialService = testimonialService;
    }

    @GetMapping
    public ResponseEntity<List<TestimonialDto>> getAll() {
        return ResponseEntity.ok(testimonialService.getAll());
    }
}
