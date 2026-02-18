package com.lavender.service;

import com.lavender.dto.InvoiceDto;
import com.lavender.dto.PaymentRequest;
import com.lavender.entity.*;
import com.lavender.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final BookingRepository bookingRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final InvoiceRepository invoiceRepository;
    private final StylistCommissionRepository commissionRepository;

    public TransactionService(TransactionRepository transactionRepository,
                              BookingRepository bookingRepository,
                              OrderRepository orderRepository,
                              UserRepository userRepository,
                              InvoiceRepository invoiceRepository,
                              StylistCommissionRepository commissionRepository) {
        this.transactionRepository = transactionRepository;
        this.bookingRepository = bookingRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.invoiceRepository = invoiceRepository;
        this.commissionRepository = commissionRepository;
    }

    public Transaction processPayment(PaymentRequest request) {
        User cashier = request.getCashierId() != null
                ? userRepository.findById(request.getCashierId()).orElse(null)
                : null;

        Transaction t = new Transaction();
        t.setCashier(cashier);
        t.setAmount(request.getAmount());
        t.setPaymentMethod(Transaction.PaymentMethod.valueOf(
                (request.getPaymentMethod() != null ? request.getPaymentMethod() : "CASH").toUpperCase()));

        if (request.getBookingId() != null) {
            Booking booking = bookingRepository.findById(request.getBookingId()).orElseThrow(
                    () -> new RuntimeException("Booking not found"));
            t.setBooking(booking);
            t.setAmount(request.getAmount() != null ? request.getAmount() : booking.getService().getPrice());

            if (booking.getStylist() != null && booking.getStylist().getRole() == User.Role.STYLIST) {
                createStylistCommission(booking, t, cashier);
            }
        }
        if (request.getOrderId() != null) {
            Order order = orderRepository.findById(request.getOrderId()).orElseThrow(
                    () -> new RuntimeException("Order not found"));
            t.setOrder(order);
            t.setAmount(request.getAmount() != null ? request.getAmount() : order.getTotal());
        }

        t = transactionRepository.save(t);

        if (Boolean.TRUE.equals(request.getGenerateInvoice())) {
            generateInvoice(t);
        }
        return t;
    }

    private void createStylistCommission(Booking booking, Transaction transaction, User cashier) {
        User stylist = booking.getStylist();
        Double rate = stylist.getCommissionRate();
        if (rate == null) rate = 15.0;
        Double serviceAmount = booking.getService() != null ? booking.getService().getPrice() : transaction.getAmount();
        Double commissionAmount = serviceAmount * (rate / 100.0);

        StylistCommission sc = new StylistCommission();
        sc.setStylist(stylist);
        sc.setBooking(booking);
        sc.setTransaction(transaction);
        sc.setServiceAmount(serviceAmount);
        sc.setCommissionRate(rate);
        sc.setCommissionAmount(commissionAmount);
        commissionRepository.save(sc);
    }

    public Invoice generateInvoice(Transaction t) {
        Invoice inv = new Invoice();
        inv.setInvoiceNumber("INV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        inv.setTransaction(t);
        inv.setTotalAmount(t.getAmount());
        inv.setTaxAmount(0.0);
        inv.setDiscountAmount(0.0);

        if (t.getBooking() != null) {
            inv.setBooking(t.getBooking());
            inv.setCustomerName(t.getBooking().getCustomerName());
            inv.setCustomerEmail(t.getBooking().getCustomerEmail());
            inv.setCustomerPhone(t.getBooking().getCustomerPhone());
        }
        if (t.getOrder() != null) {
            inv.setOrder(t.getOrder());
            inv.setCustomerName(t.getOrder().getName());
            inv.setCustomerEmail(t.getOrder().getEmail());
            inv.setCustomerPhone(t.getOrder().getPhone());
        }
        return invoiceRepository.save(inv);
    }

    public InvoiceDto getInvoiceByNumber(String number) {
        return invoiceRepository.findByInvoiceNumber(number)
                .map(this::toInvoiceDto)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));
    }

    private InvoiceDto toInvoiceDto(Invoice i) {
        InvoiceDto dto = new InvoiceDto();
        dto.setId(i.getId());
        dto.setInvoiceNumber(i.getInvoiceNumber());
        dto.setCustomerName(i.getCustomerName());
        dto.setCustomerEmail(i.getCustomerEmail());
        dto.setCustomerPhone(i.getCustomerPhone());
        dto.setTotalAmount(i.getTotalAmount());
        dto.setTaxAmount(i.getTaxAmount());
        dto.setDiscountAmount(i.getDiscountAmount());
        dto.setCreatedAt(i.getCreatedAt() != null ? i.getCreatedAt().toString() : null);
        return dto;
    }
}
