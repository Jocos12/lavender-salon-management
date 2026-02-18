package com.lavender.controller;

import com.lavender.dto.InvoiceDto;
import com.lavender.dto.PaymentRequest;
import com.lavender.entity.Transaction;
import com.lavender.service.TransactionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cashier/payments")
public class PaymentController {

    private final TransactionService transactionService;

    public PaymentController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @PostMapping("/process")
    public ResponseEntity<Transaction> processPayment(@Valid @RequestBody PaymentRequest request) {
        return ResponseEntity.ok(transactionService.processPayment(request));
    }

    @GetMapping("/invoice/{invoiceNumber}")
    public ResponseEntity<InvoiceDto> getInvoice(@PathVariable String invoiceNumber) {
        return ResponseEntity.ok(transactionService.getInvoiceByNumber(invoiceNumber));
    }
}
