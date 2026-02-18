package com.lavender.repository;

import com.lavender.entity.WalkIn;
import com.lavender.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface WalkInRepository extends JpaRepository<WalkIn, Long> {

    List<WalkIn> findByDate(LocalDate date);

    List<WalkIn> findByDateBetween(LocalDate start, LocalDate end);

    List<WalkIn> findByStylistAndDate(User stylist, LocalDate date);

    List<WalkIn> findByRegisteredBy(User user);
}
