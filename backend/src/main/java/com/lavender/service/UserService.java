package com.lavender.service;

import com.lavender.dto.UserDto;
import com.lavender.entity.User;
import com.lavender.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<UserDto> getAll() {
        return userRepository.findAll().stream().map(UserService::mapToDto).collect(Collectors.toList());
    }

    public List<UserDto> getByRole(String role) {
        User.Role r = User.Role.valueOf(role.toUpperCase());
        return userRepository.findByRole(r).stream().map(UserService::mapToDto).collect(Collectors.toList());
    }

    public List<UserDto> getStylists() {
        return getByRole("STYLIST");
    }

    public UserDto getById(Long id) {
        return userRepository.findById(id).map(UserService::mapToDto).orElseThrow(() -> new RuntimeException("User not found"));
    }

    public static UserDto mapToDto(User u) {
        if (u == null) return null;
        String name = ((u.getFirstName() != null ? u.getFirstName() : "") + " " + (u.getLastName() != null ? u.getLastName() : "")).trim();
        if (name.isBlank()) name = u.getEmail();
        UserDto dto = new UserDto();
        dto.setId(u.getId());
        dto.setName(name);
        dto.setEmail(u.getEmail());
        dto.setFirstName(u.getFirstName());
        dto.setLastName(u.getLastName());
        dto.setPhone(u.getPhone());
        dto.setRole(u.getRole().name().toLowerCase());
        dto.setStatus(u.getStatus().name().toLowerCase());
        dto.setJoinDate(u.getJoinDate() != null ? u.getJoinDate().toLocalDate().toString() : null);
        dto.setPhoto(u.getPhoto());
        dto.setRating(u.getRating());
        dto.setTotalClients(u.getTotalClients());
        dto.setTotalReviews(u.getTotalReviews());
        dto.setSpecialties(u.getSpecialties() != null ? List.copyOf(u.getSpecialties()) : List.of());
        dto.setShift(u.getShift() != null ? u.getShift().name().toLowerCase() : null);
        dto.setCommissionRate(u.getCommissionRate());
        return dto;
    }
}
