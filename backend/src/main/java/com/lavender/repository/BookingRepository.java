package com.lavender.repository;

import com.lavender.entity.Booking;
import com.lavender.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByStylistAndDate(User stylist, LocalDate date);

    List<Booking> findByCustomer(User customer);

    List<Booking> findByStatus(Booking.BookingStatus status);

    List<Booking> findByDateBetween(LocalDate start, LocalDate end);

    @Query("SELECT b FROM Booking b WHERE b.date = :date AND b.timeSlot = :timeSlot")
    List<Booking> findByDateAndTimeSlot(LocalDate date, String timeSlot);
}
