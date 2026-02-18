package com.lavender.service;

import com.lavender.dto.ReviewRequest;
import com.lavender.entity.Booking;
import com.lavender.entity.Review;
import com.lavender.entity.User;
import com.lavender.repository.BookingRepository;
import com.lavender.repository.ReviewRepository;
import com.lavender.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;

    public ReviewService(ReviewRepository reviewRepository, BookingRepository bookingRepository, UserRepository userRepository) {
        this.reviewRepository = reviewRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
    }

    public Review create(ReviewRequest request, Long userId) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found"));
        User user = userId != null ? userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found")) : null;
        if (user == null && booking.getCustomer() != null) {
            user = booking.getCustomer();
        }
        if (user == null) throw new RuntimeException("Cannot submit review without user");

        Review r = new Review();
        r.setBooking(booking);
        r.setUser(user);
        r.setRating(request.getRating());
        r.setComment(request.getComment());
        r = reviewRepository.save(r);

        updateStylistRating(booking.getStylist());
        return r;
    }

    private void updateStylistRating(User stylist) {
        if (stylist == null) return;
        List<Review> reviews = reviewRepository.findByBooking_Stylist(stylist);
        if (reviews.isEmpty()) return;
        double avg = reviews.stream().mapToInt(r -> r.getRating() != null ? r.getRating() : 0).average().orElse(0);
        stylist.setRating(avg);
        stylist.setTotalReviews(reviews.size());
        userRepository.save(stylist);
    }

    public List<Review> getByBooking(Long bookingId) {
        return reviewRepository.findByBooking_Id(bookingId);
    }

    public List<Review> getByStylist(Long stylistId) {
        User stylist = userRepository.findById(stylistId).orElseThrow();
        return reviewRepository.findAll().stream()
                .filter(r -> r.getBooking() != null && stylist.getId().equals(r.getBooking().getStylist().getId()))
                .toList();
    }
}
