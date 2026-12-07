package com.example.backend.controller;
import com.example.backend.entity.Lease;
import com.example.backend.service.LeaseService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/leases")
@CrossOrigin(origins = "http://localhost:4200")
public class LeaseController {
    private final LeaseService service;
    public LeaseController(LeaseService service) { this.service = service; }

    @GetMapping public List<Lease> getAll() { return service.getAll(); }
    @GetMapping("/{id}") public Lease getById(@PathVariable Long id) { return service.getById(id); }
    @PostMapping public Lease create(@RequestBody Lease l) { return service.create(l); }
    @PutMapping("/{id}") public Lease update(@PathVariable Long id, @RequestBody Lease l) { return service.update(id, l); }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id) { service.delete(id); }

    @PutMapping("/{id}/renew")
    public Lease renewLease(@PathVariable Long id, @RequestParam(defaultValue = "12") int months) {
        Lease lease = service.getById(id);
        java.time.LocalDate baseDate = (lease.getEndDate() != null && lease.getEndDate().isAfter(java.time.LocalDate.now()))
                ? lease.getEndDate()
                : java.time.LocalDate.now();
        lease.setEndDate(baseDate.plusMonths(months));
        lease.setLeaseStatus("Active");
        return service.update(id, lease);
    }
}