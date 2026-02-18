package com.lavender.repository;

import com.lavender.entity.StylistCommission;
import com.lavender.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface StylistCommissionRepository extends JpaRepository<StylistCommission, Long> {

    List<StylistCommission> findByStylist(User stylist);

    List<StylistCommission> findByStylistAndCreatedAtBetween(User stylist, LocalDateTime start, LocalDateTime end);
}
