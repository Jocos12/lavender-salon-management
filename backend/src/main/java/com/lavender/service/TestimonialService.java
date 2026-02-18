package com.lavender.service;

import com.lavender.dto.TestimonialDto;
import com.lavender.entity.Testimonial;
import com.lavender.repository.TestimonialRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class TestimonialService {

    private final TestimonialRepository testimonialRepository;

    public TestimonialService(TestimonialRepository testimonialRepository) {
        this.testimonialRepository = testimonialRepository;
    }

    public List<TestimonialDto> getAll() {
        return testimonialRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    public TestimonialDto create(TestimonialDto dto) {
        Testimonial t = new Testimonial();
        t.setCustomerName(dto.getCustomerName());
        t.setAvatarUrl(dto.getAvatarUrl());
        t.setTimeText(dto.getTimeText());
        t.setText(dto.getText());
        return toDto(testimonialRepository.save(t));
    }

    public void delete(Long id) {
        testimonialRepository.deleteById(id);
    }

    private TestimonialDto toDto(Testimonial t) {
        TestimonialDto dto = new TestimonialDto();
        dto.setId(t.getId());
        dto.setCustomerName(t.getCustomerName());
        dto.setAvatarUrl(t.getAvatarUrl());
        dto.setTimeText(t.getTimeText());
        dto.setText(t.getText());
        return dto;
    }
}
