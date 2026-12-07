package com.example.backend.controller;
import com.example.backend.entity.MaintenanceRequest;
import com.example.backend.service.MaintenanceRequestService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/maintenance-requests")
@CrossOrigin(origins = "http://localhost:4200")
public class MaintenanceRequestController {
    private final MaintenanceRequestService service;
    public MaintenanceRequestController(MaintenanceRequestService service) { this.service = service; }

    @GetMapping public List<MaintenanceRequest> getAll() { return service.getAll(); }
    @GetMapping("/{id}") public MaintenanceRequest getById(@PathVariable Long id) { return service.getById(id); }
    @PostMapping public MaintenanceRequest create(@RequestBody MaintenanceRequest r) { return service.create(r); }
    @PutMapping("/{id}") public MaintenanceRequest update(@PathVariable Long id, @RequestBody MaintenanceRequest r) { return service.update(id, r); }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id) { service.delete(id); }
}
