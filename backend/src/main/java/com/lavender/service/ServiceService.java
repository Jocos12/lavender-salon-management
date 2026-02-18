package com.lavender.service;

import com.lavender.dto.ServiceDto;
import com.lavender.entity.SalonService;
import com.lavender.repository.ServiceRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ServiceService {

    private final ServiceRepository serviceRepository;

    public ServiceService(ServiceRepository serviceRepository) {
        this.serviceRepository = serviceRepository;
    }

    public List<ServiceDto> getAllServices() {
        return serviceRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<ServiceDto> getServicesByCategory(String category) {
        return serviceRepository.findByCategory(category).stream().map(this::toDto).collect(Collectors.toList());
    }

    public ServiceDto getById(Long id) {
        return serviceRepository.findById(id).map(this::toDto).orElseThrow(() -> new RuntimeException("Service not found"));
    }

    public ServiceDto create(ServiceDto dto) {
        SalonService s = toEntity(dto);
        return toDto(serviceRepository.save(s));
    }

    public ServiceDto update(Long id, ServiceDto dto) {
        SalonService existing = serviceRepository.findById(id).orElseThrow(() -> new RuntimeException("Service not found"));
        existing.setName(dto.getName());
        existing.setDescription(dto.getDescription());
        existing.setPrice(dto.getPrice());
        existing.setDuration(dto.getDuration());
        existing.setImage(dto.getImage());
        existing.setCategory(dto.getCategory());
        return toDto(serviceRepository.save(existing));
    }

    public void delete(Long id) {
        serviceRepository.deleteById(id);
    }

    private ServiceDto toDto(SalonService s) {
        return new ServiceDto(s.getId(), s.getName(), s.getDescription(), s.getPrice(), s.getDuration(), s.getImage(), s.getCategory());
    }

    private SalonService toEntity(ServiceDto dto) {
        SalonService s = new SalonService();
        s.setName(dto.getName());
        s.setDescription(dto.getDescription());
        s.setPrice(dto.getPrice());
        s.setDuration(dto.getDuration());
        s.setImage(dto.getImage());
        s.setCategory(dto.getCategory());
        return s;
    }

    public static ServiceDto mapToDto(SalonService s) {
        if (s == null) return null;
        return new ServiceDto(s.getId(), s.getName(), s.getDescription(), s.getPrice(), s.getDuration(), s.getImage(), s.getCategory());
    }
}
