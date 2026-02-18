package com.lavender.repository;

import com.lavender.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);

    List<Invoice> findByBooking_Id(Long bookingId);

    List<Invoice> findByOrder_Id(Long orderId);
}
