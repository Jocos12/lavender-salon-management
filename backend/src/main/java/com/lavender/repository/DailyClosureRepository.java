package com.lavender.repository;

import com.lavender.entity.DailyClosure;
import com.lavender.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface DailyClosureRepository extends JpaRepository<DailyClosure, Long> {

    List<DailyClosure> findByCashier(User cashier);

    List<DailyClosure> findByDateBetween(LocalDate start, LocalDate end);

    List<DailyClosure> findByDate(LocalDate date);
}
