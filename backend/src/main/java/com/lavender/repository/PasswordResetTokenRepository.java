package com.lavender.repository;

import com.lavender.entity.PasswordResetToken;
import com.lavender.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.Optional;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findByTokenAndExpiresAtAfter(String token, LocalDateTime now);
    void deleteByUser(User user);
    void deleteByExpiresAtBefore(LocalDateTime now);
}
