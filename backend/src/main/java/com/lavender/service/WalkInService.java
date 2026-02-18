package com.lavender.service;

import com.lavender.dto.WalkInRequest;
import com.lavender.entity.SalonService;
import com.lavender.entity.User;
import com.lavender.entity.WalkIn;
import com.lavender.repository.ServiceRepository;
import com.lavender.repository.UserRepository;
import com.lavender.repository.WalkInRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class WalkInService {

    private final WalkInRepository walkInRepository;
    private final ServiceRepository serviceRepository;
    private final UserRepository userRepository;

    public WalkInService(WalkInRepository walkInRepository, ServiceRepository serviceRepository, UserRepository userRepository) {
        this.walkInRepository = walkInRepository;
        this.serviceRepository = serviceRepository;
        this.userRepository = userRepository;
    }

    public WalkIn register(WalkInRequest request, Long registeredByUserId) {
        SalonService service = serviceRepository.findById(request.getServiceId())
                .orElseThrow(() -> new RuntimeException("Service not found"));
        User stylist = userRepository.findById(request.getStylistId())
                .orElseThrow(() -> new RuntimeException("Stylist not found"));
        User registrar = registeredByUserId != null ? userRepository.findById(registeredByUserId).orElse(null) : null;

        WalkIn w = new WalkIn();
        w.setCustomerName(request.getCustomerName());
        w.setCustomerPhone(request.getCustomerPhone());
        w.setCustomerEmail(request.getCustomerEmail());
        w.setService(service);
        w.setStylist(stylist);
        w.setDate(request.getDate());
        w.setTimeSlot(request.getTimeSlot());
        w.setRegisteredBy(registrar);
        w.setStatus(WalkIn.WalkInStatus.PENDING);
        return walkInRepository.save(w);
    }

    public List<WalkIn> getByDate(LocalDate date) {
        return walkInRepository.findByDate(date);
    }

    public List<WalkIn> getByDateRange(LocalDate from, LocalDate to) {
        return walkInRepository.findByDateBetween(from, to);
    }

    public WalkIn updateStatus(Long id, String status) {
        WalkIn w = walkInRepository.findById(id).orElseThrow(() -> new RuntimeException("Walk-in not found"));
        w.setStatus(WalkIn.WalkInStatus.valueOf(status.toUpperCase().replace("-", "_")));
        return walkInRepository.save(w);
    }
}
