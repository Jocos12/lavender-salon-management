package com.lavender.service;

import com.lavender.dto.CreateUserRequest;
import com.lavender.dto.UserDto;
import com.lavender.entity.PasswordResetToken;
import com.lavender.entity.User;
import com.lavender.repository.PasswordResetTokenRepository;
import com.lavender.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class AdminUserService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    public AdminUserService(UserRepository userRepository,
                            PasswordResetTokenRepository tokenRepository,
                            PasswordEncoder passwordEncoder,
                            EmailService emailService) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    @Transactional
    public UserDto createUser(CreateUserRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setPassword(passwordEncoder.encode(request.getTemporaryPassword()));
        user.setRole(User.Role.valueOf(request.getRole().toUpperCase()));
        user.setStatus(User.UserStatus.ACTIVE);
        if (request.getPhoto() != null && !request.getPhoto().isBlank()) {
            user.setPhoto(request.getPhoto());
        }

        if (request.getShift() != null && !request.getShift().isBlank()) {
            try {
                user.setShift(User.Shift.valueOf(request.getShift().toUpperCase()));
            } catch (IllegalArgumentException ignored) {}
        }
        if (user.getRole() == User.Role.STYLIST) {
            if (request.getSpecialties() != null && request.getSpecialties().length > 0) {
                user.setSpecialties(new HashSet<>(Arrays.asList(request.getSpecialties())));
            }
            if (request.getCommissionRate() != null) {
                user.setCommissionRate(request.getCommissionRate());
            }
        }

        user = userRepository.save(user);

        // Create token for set-password link (24h expiry)
        String tokenValue = UUID.randomUUID().toString().replace("-", "");
        PasswordResetToken token = new PasswordResetToken();
        token.setUser(user);
        token.setToken(tokenValue);
        token.setExpiresAt(LocalDateTime.now().plusHours(24));
        tokenRepository.save(token);

        emailService.sendWelcomeEmail(user, tokenValue);

        return UserService.mapToDto(user);
    }

    @Transactional
    public UserDto updateUser(Long id, Map<String, Object> payload) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));

        if (payload.containsKey("firstName")) user.setFirstName((String) payload.get("firstName"));
        if (payload.containsKey("lastName")) user.setLastName((String) payload.get("lastName"));
        if (payload.containsKey("phone")) user.setPhone((String) payload.get("phone"));
        if (payload.containsKey("status")) {
            String s = (String) payload.get("status");
            user.setStatus("active".equalsIgnoreCase(s) ? User.UserStatus.ACTIVE : User.UserStatus.INACTIVE);
        }
        if (payload.containsKey("role")) {
            user.setRole(User.Role.valueOf(((String) payload.get("role")).toUpperCase()));
        }
        if (payload.containsKey("photo")) {
            user.setPhoto((String) payload.get("photo"));
        }

        user = userRepository.save(user);
        return UserService.mapToDto(user);
    }

    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
        tokenRepository.deleteByUser(user);
        userRepository.delete(user);
    }
}
