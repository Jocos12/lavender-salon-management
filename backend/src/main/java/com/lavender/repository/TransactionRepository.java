package com.lavender.repository;

import com.lavender.entity.Transaction;
import com.lavender.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findByCashier(User cashier);

    List<Transaction> findByCashierAndCreatedAtBetween(User cashier, LocalDateTime start, LocalDateTime end);

    List<Transaction> findByBooking_Id(Long bookingId);
}
