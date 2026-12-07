package com.example.backend.controller;
import com.example.backend.entity.Tenant;
import com.example.backend.service.TenantService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/tenants")
@CrossOrigin(origins = "http://localhost:4200")
public class TenantController {
    private final TenantService service;
    public TenantController(TenantService service) { this.service = service; }

    @GetMapping public List<Tenant> getAll() { return service.getAll(); }
    @GetMapping("/{id}") public Tenant getById(@PathVariable Long id) { return service.getById(id); }
    @PostMapping public Tenant create(@RequestBody Tenant t) { return service.create(t); }
    @PutMapping("/{id}") public Tenant update(@PathVariable Long id, @RequestBody Tenant t) { return service.update(id, t); }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id) { service.delete(id); }
}
