package com.lavender.repository;

import com.lavender.entity.Review;
import com.lavender.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByUser(User user);

    List<Review> findByBooking_Id(Long bookingId);

    List<Review> findByBooking_Stylist(User stylist);
}
