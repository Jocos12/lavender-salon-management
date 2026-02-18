package com.lavender.controller;

import com.lavender.dto.ProductDto;
import com.lavender.dto.TestimonialDto;
import com.lavender.service.ProductService;
import com.lavender.service.TestimonialService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/content")
public class ContentController {

    private final ProductService productService;
    private final TestimonialService testimonialService;

    public ContentController(ProductService productService, TestimonialService testimonialService) {
        this.productService = productService;
        this.testimonialService = testimonialService;
    }

    @GetMapping("/shop")
    public ResponseEntity<List<ProductDto>> getShopProducts() {
        return ResponseEntity.ok(productService.getAll());
    }

    @PutMapping("/shop")
    public ResponseEntity<?> updateShopProducts(@RequestBody Map<String, List<ProductDto>> body) {
        List<ProductDto> products = body.get("products");
        if (products != null) {
            products.forEach(p -> {
                if (p.getId() != null) {
                    productService.update(p.getId(), p);
                } else {
                    productService.create(p);
                }
            });
        }
        return ResponseEntity.ok().build();
    }

    @GetMapping("/testimonials")
    public ResponseEntity<List<TestimonialDto>> getTestimonials() {
        return ResponseEntity.ok(testimonialService.getAll());
    }

    @PostMapping("/testimonials")
    public ResponseEntity<TestimonialDto> createTestimonial(@RequestBody TestimonialDto dto) {
        return ResponseEntity.ok(testimonialService.create(dto));
    }

    @DeleteMapping("/testimonials/{id}")
    public ResponseEntity<Void> deleteTestimonial(@PathVariable Long id) {
        testimonialService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
