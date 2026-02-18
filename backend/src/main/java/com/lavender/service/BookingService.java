package com.lavender.service;

import com.lavender.dto.BookingDto;
import com.lavender.dto.BookingRequest;
import com.lavender.entity.Booking;
import com.lavender.entity.SalonService;
import com.lavender.entity.User;
import com.lavender.repository.BookingRepository;
import com.lavender.repository.ServiceRepository;
import com.lavender.repository.UserRepository;
import org.springframework.stereotype.Service;

import com.lavender.dto.TimeSlotDto;
import com.lavender.dto.UserDto;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class BookingService {

    private static final String[] TIME_SLOTS = {"09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
            "12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM",
            "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM"};

    private final BookingRepository bookingRepository;
    private final ServiceRepository serviceRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public BookingService(BookingRepository bookingRepository, ServiceRepository serviceRepository,
                          UserRepository userRepository, EmailService emailService) {
        this.bookingRepository = bookingRepository;
        this.serviceRepository = serviceRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    public List<TimeSlotDto> getAvailableTimeSlots(LocalDate date, Long serviceId) {
        SalonService service = serviceRepository.findById(serviceId).orElse(null);
        List<User> stylists = userRepository.findByRoleAndStatus(User.Role.STYLIST, User.UserStatus.ACTIVE);
        if (stylists.isEmpty()) return new ArrayList<>();

        List<TimeSlotDto> slots = new ArrayList<>();
        for (String time : TIME_SLOTS) {
            List<Booking> occupied = bookingRepository.findByDateAndTimeSlot(date, time);
            Set<Long> busyStylistIds = occupied.stream()
                    .filter(b -> b.getStatus() != Booking.BookingStatus.CANCELLED && b.getStatus() != Booking.BookingStatus.NO_SHOW)
                    .map(b -> b.getStylist().getId())
                    .collect(Collectors.toSet());
            boolean available = busyStylistIds.size() < stylists.size();
            slots.add(new TimeSlotDto(time, available));
        }
        return slots;
    }

    public List<UserDto> getAvailableStylistsForSlot(Long serviceId, LocalDate date, String timeSlot) {
        List<Booking> occupied = bookingRepository.findByDateAndTimeSlot(date, timeSlot);
        Set<Long> busyStylistIds = occupied.stream()
                .filter(b -> b.getStatus() != Booking.BookingStatus.CANCELLED && b.getStatus() != Booking.BookingStatus.NO_SHOW)
                .map(b -> b.getStylist().getId())
                .collect(Collectors.toSet());

        return userRepository.findByRoleAndStatus(User.Role.STYLIST, User.UserStatus.ACTIVE).stream()
                .filter(s -> !busyStylistIds.contains(s.getId()))
                .map(UserService::mapToDto)
                .collect(Collectors.toList());
    }

    public BookingDto create(BookingRequest request) {
        SalonService service = serviceRepository.findById(request.getServiceId()).orElseThrow(() -> new RuntimeException("Service not found"));
        User stylist = userRepository.findById(request.getStylistId()).orElseThrow(() -> new RuntimeException("Stylist not found"));

        List<Booking> existing = bookingRepository.findByDateAndTimeSlot(request.getDate(), request.getTimeSlot());
        boolean stylistBusy = existing.stream()
                .filter(b -> b.getStatus() != Booking.BookingStatus.CANCELLED && b.getStatus() != Booking.BookingStatus.NO_SHOW)
                .anyMatch(b -> b.getStylist().getId().equals(stylist.getId()));
        if (stylistBusy) {
            throw new RuntimeException("This stylist is not available at the selected time. Please choose another time or stylist.");
        }

        User customer = null;
        if (request.getUserId() != null) {
            customer = userRepository.findById(request.getUserId()).orElse(null);
        }

        Booking booking = new Booking();
        booking.setService(service);
        booking.setStylist(stylist);
        booking.setCustomer(customer);
        booking.setDate(request.getDate());
        booking.setTimeSlot(request.getTimeSlot());
        booking.setDuration(service.getDuration());
        booking.setStatus(Booking.BookingStatus.CONFIRMED);
        booking.setCustomerName(request.getCustomerName());
        booking.setCustomerEmail(request.getCustomerEmail());
        booking.setCustomerPhone(request.getCustomerPhone());
        booking.setNotes(request.getNotes());

        booking = bookingRepository.save(booking);
        // Send confirmation email for new bookings (created with CONFIRMED status)
        if (booking.getCustomerEmail() != null && !booking.getCustomerEmail().isBlank()) {
            String serviceName = service.getName();
            String stylistName = stylist.getFirstName() != null && stylist.getLastName() != null
                    ? stylist.getFirstName() + " " + stylist.getLastName() : stylist.getEmail();
            emailService.sendBookingConfirmationEmail(
                    booking.getCustomerEmail(),
                    booking.getCustomerName(),
                    serviceName,
                    stylistName,
                    booking.getDate().toString(),
                    booking.getTimeSlot()
            );
        }
        return toDto(booking);
    }

    public List<BookingDto> getByStylistAndDate(Long stylistId, LocalDate date) {
        User stylist = userRepository.findById(stylistId).orElseThrow();
        return bookingRepository.findByStylistAndDate(stylist, date).stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<BookingDto> getByCustomer(Long customerId) {
        User customer = userRepository.findById(customerId).orElseThrow();
        return bookingRepository.findByCustomer(customer).stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<BookingDto> getAll(LocalDate from, LocalDate to) {
        if (from != null && to != null) {
            return bookingRepository.findByDateBetween(from, to).stream().map(this::toDto).collect(Collectors.toList());
        }
        return bookingRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    public BookingDto getById(Long id) {
        return bookingRepository.findById(id).map(this::toDto).orElseThrow(() -> new RuntimeException("Booking not found"));
    }

    public BookingDto updateStatus(Long id, String status) {
        Booking b = bookingRepository.findById(id).orElseThrow();
        Booking.BookingStatus newStatus = Booking.BookingStatus.valueOf(status.toUpperCase().replace("-", "_"));
        b.setStatus(newStatus);
        b = bookingRepository.save(b);

        if (newStatus == Booking.BookingStatus.CONFIRMED && b.getCustomerEmail() != null && !b.getCustomerEmail().isBlank()) {
            String serviceName = b.getService() != null ? b.getService().getName() : null;
            String stylistName = b.getStylist() != null ? (b.getStylist().getFirstName() != null && b.getStylist().getLastName() != null
                    ? b.getStylist().getFirstName() + " " + b.getStylist().getLastName() : b.getStylist().getEmail()) : null;
            emailService.sendBookingConfirmationEmail(
                    b.getCustomerEmail(),
                    b.getCustomerName(),
                    serviceName,
                    stylistName,
                    b.getDate() != null ? b.getDate().toString() : null,
                    b.getTimeSlot()
            );
        }
        return toDto(b);
    }

    private BookingDto toDto(Booking b) {
        BookingDto dto = new BookingDto();
        dto.setId(b.getId());
        dto.setService(ServiceService.mapToDto(b.getService()));
        dto.setStylist(UserService.mapToDto(b.getStylist()));
        dto.setDate(b.getDate());
        dto.setTimeSlot(b.getTimeSlot());
        dto.setDuration(b.getDuration());
        dto.setStatus(b.getStatus().name().toLowerCase().replace("_", "-"));
        dto.setCustomerName(b.getCustomerName());
        dto.setCustomerEmail(b.getCustomerEmail());
        dto.setCustomerPhone(b.getCustomerPhone());
        dto.setNotes(b.getNotes());
        dto.setCreatedAt(b.getCreatedAt() != null ? b.getCreatedAt().toString() : null);
        return dto;
    }
}
