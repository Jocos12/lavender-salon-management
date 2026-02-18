package com.lavender.repository;

import com.lavender.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    List<User> findByRole(User.Role role);

    List<User> findByStatus(User.UserStatus status);

    List<User> findByRoleAndStatus(User.Role role, User.UserStatus status);
}
