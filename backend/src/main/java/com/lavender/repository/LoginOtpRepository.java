package com.lavender.repository;

import com.lavender.entity.LoginOtp;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Optional;

public interface LoginOtpRepository extends JpaRepository<LoginOtp, Long> {

    Optional<LoginOtp> findByEmailAndOtpAndExpiresAtAfter(String email, String otp, LocalDateTime now);
    void deleteByEmail(String email);
    void deleteByExpiresAtBefore(LocalDateTime now);
}
