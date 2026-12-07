package com.example.backend.controller;
import com.example.backend.entity.RentalUnit;
import com.example.backend.service.RentalUnitService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/units")
@CrossOrigin(origins = "http://localhost:4200")
public class RentalUnitController {
    private final RentalUnitService service;
    public RentalUnitController(RentalUnitService service) { this.service = service; }

    @GetMapping public List<RentalUnit> getAll() { return service.getAll(); }
    @GetMapping("/{id}") public RentalUnit getById(@PathVariable Long id) { return service.getById(id); }
    @PostMapping public RentalUnit create(@RequestBody RentalUnit u) { return service.create(u); }
    @PutMapping("/{id}") public RentalUnit update(@PathVariable Long id, @RequestBody RentalUnit u) { return service.update(id, u); }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id) { service.delete(id); }
}
