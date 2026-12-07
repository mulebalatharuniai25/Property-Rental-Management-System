package com.example.backend.controller;

import com.example.backend.entity.RentPayment;
import com.example.backend.repository.RentPaymentRepository;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:4200")
public class RentPaymentController {
    private final RentPaymentRepository repo;

    public RentPaymentController(RentPaymentRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public List<RentPayment> getAll() {
        return repo.findAll();
    }

    @PostMapping
    public RentPayment create(@RequestBody RentPayment payment) {
        if (payment.getPaymentDate() == null) {
            payment.setPaymentDate(LocalDate.now());
        }
        return repo.save(payment);
    }

    @PutMapping("/{id}")
    public RentPayment update(@PathVariable Long id, @RequestBody RentPayment updated) {
        RentPayment existing = repo.findById(id).orElseThrow();
        existing.setReceiptNumber(updated.getReceiptNumber());
        existing.setBillingMonth(updated.getBillingMonth());
        existing.setAmountPaid(updated.getAmountPaid());
        existing.setPaymentDate(updated.getPaymentDate());
        existing.setPaymentMode(updated.getPaymentMode());
        existing.setTransactionRef(updated.getTransactionRef());
        existing.setPaymentStatus(updated.getPaymentStatus());
        return repo.save(existing);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        repo.deleteById(id);
    }
}