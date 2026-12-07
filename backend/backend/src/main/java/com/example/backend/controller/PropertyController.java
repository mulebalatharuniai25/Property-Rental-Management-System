package com.example.backend.controller;
import com.example.backend.entity.Property;
import com.example.backend.service.PropertyService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/properties")
@CrossOrigin(origins = "http://localhost:4200")
public class PropertyController {
    private final PropertyService service;
    public PropertyController(PropertyService service) { this.service = service; }

    @GetMapping public List<Property> getAll() { return service.getAll(); }
    @GetMapping("/{id}") public Property getById(@PathVariable Long id) { return service.getById(id); }
    @PostMapping public Property create(@RequestBody Property p) { return service.create(p); }
    @PutMapping("/{id}") public Property update(@PathVariable Long id, @RequestBody Property p) { return service.update(id, p); }
    @DeleteMapping("/{id}") public void delete(@PathVariable Long id) { service.delete(id); }
}
